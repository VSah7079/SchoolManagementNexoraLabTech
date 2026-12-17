import { Router } from "express";
import { Fee } from "../models/Fee.js";
import { Payment } from "../models/Payment.js";
import { Expense } from "../models/Expense.js";
import { School } from "../models/School.js";
import { Student } from "../models/Student.js";
import { Teacher } from "../models/Teacher.js";
import { SubscriptionInvoice } from "../models/SubscriptionInvoice.js";
import {
    activateSchoolSubscription,
    getActivePlansWithFallback,
    getPlatformPaymentConfig,
    resolvePlanPricing
} from "../utils/subscriptionHelpers.js";
import { Parent } from "../models/Parent.js";
import { Notification } from "../models/Notification.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendWhatsAppText } from "../services/whatsapp.service.js";
import Razorpay from "razorpay";
import crypto from "crypto";

const router = Router();
router.use(verifyJWT);

const getRazorpayClient = () => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new ApiError(503, "Razorpay is not configured");
    }

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

const authorizeFeePayer = async (fee, user) => {
    if (!["STUDENT", "PARENT"].includes(user.role)) {
        throw new ApiError(403, "Only the student or their parent can pay this fee");
    }

    const student = await Student.findOne({
        _id: fee.studentId,
        schoolId: user.schoolId
    });
    if (!student) throw new ApiError(404, "Student record not found");

    if (user.role === "STUDENT" && String(student.userId) !== String(user._id)) {
        throw new ApiError(403, "You do not have permission to pay this fee");
    }

    if (user.role === "PARENT") {
        const parent = await Parent.findOne({
            userId: user._id,
            schoolId: user.schoolId,
            children: fee.studentId
        });
        if (!parent) throw new ApiError(403, "You do not have permission to pay this fee");
    }

    return student;
};

// Get fees
router.get("/fees", asyncHandler(async (req, res) => {
    const { studentId, status } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (studentId) {
        query.studentId = studentId;
    } else if (req.user.role === "STUDENT") {
        const studentProfile = await Student.findOne({ schoolId: req.user.schoolId, userId: req.user._id });
        if (studentProfile) {
            query.studentId = studentProfile._id;
        }
    } else if (req.user.role === "PARENT") {
        const parentProfile = await Parent.findOne({ schoolId: req.user.schoolId, userId: req.user._id });
        if (parentProfile && parentProfile.children && parentProfile.children.length > 0) {
            query.studentId = { $in: parentProfile.children };
        }
    }

    if (status) {
        query.status = status.toUpperCase();
    }

    const fees = await Fee.find(query)
        .populate("studentId", "name admissionNumber className section fatherName")
        .sort({ dueDate: 1 });

    res.status(200).json(new ApiResponse(200, fees, "Fees ledger retrieved"));
}));

// Create student fee
router.post("/fees", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { studentId, title, amount, dueDate } = req.body;

    if (!studentId || !title || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !dueDate) {
        throw new ApiError(400, "Student ID, fee title, amount, and due date are required");
    }

    const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
    if (!student) throw new ApiError(404, "Student record not found");

    const fee = await Fee.create({
        schoolId: req.user.schoolId,
        studentId,
        title,
        amount: Number(amount),
        dueDate: new Date(dueDate)
    });

    res.status(201).json(new ApiResponse(201, fee, "Student fee record created"));
}));

// Record payment
router.post("/payments", asyncHandler(async (req, res) => {
    const { studentId: reqStudentId, feeId, amount, paymentMethod, transactionId } = req.body;

    if (!feeId || !amount || !paymentMethod) {
        throw new ApiError(400, "Fee ID, amount, and payment method are required");
    }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        throw new ApiError(400, "Payment amount must be a positive number");
    }

    const fee = await Fee.findOne({ _id: feeId, schoolId: req.user.schoolId });
    if (!fee) throw new ApiError(404, "Target fee record not found");

    const targetStudentId = reqStudentId || fee.studentId;
    if (String(targetStudentId) !== String(fee.studentId)) {
        throw new ApiError(400, "Payment student does not match the fee record");
    }

    if (["STUDENT", "PARENT"].includes(req.user.role)) {
        const student = await Student.findOne({ _id: fee.studentId, schoolId: req.user.schoolId });
        const ownsStudent = String(student?.userId) === String(req.user._id);
        const parent = req.user.role === "PARENT"
            ? await Parent.findOne({ userId: req.user._id, schoolId: req.user.schoolId, children: fee.studentId })
            : null;
        if (!ownsStudent && !parent) {
            throw new ApiError(403, "You do not have permission to pay this fee");
        }
    } else if (!["DIRECTOR", "PRINCIPAL"].includes(req.user.role)) {
        throw new ApiError(403, "You do not have permission to record this payment");
    }

    if (Number(amount) > fee.amount - fee.paidAmount) {
        throw new ApiError(400, "Payment amount exceeds the outstanding balance");
    }

    const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const payment = await Payment.create({
        schoolId: req.user.schoolId,
        studentId: targetStudentId,
        feeId,
        receiptNumber,
        amount: Number(amount),
        paymentMethod: paymentMethod.toUpperCase(),
        transactionId: transactionId || `TXN-${Date.now()}`
    });

    // Update fee paid balance
    fee.paidAmount = (fee.paidAmount || 0) + Number(amount);
    if (fee.paidAmount >= fee.amount) {
        fee.status = "PAID";
    } else if (fee.paidAmount > 0) {
        fee.status = "PARTIALLY_PAID";
    }
    await fee.save();

    // Populate payment response
    await payment.populate("studentId", "name admissionNumber className section fatherName phone");
    await payment.populate("feeId", "title amount dueDate");

    // Create fee payment alert notification
    try {
        await Notification.create({
            schoolId: req.user.schoolId,
            title: `Fee Payment Received - ${receiptNumber}`,
            message: `Payment of ₹${Number(amount).toLocaleString("en-IN")} via ${paymentMethod} confirmed for ${fee.title}.`,
            type: "FEE_PAID",
            priority: "INFO",
            link: "/finance/receipts",
            recipientRole: "ALL"
        });
    } catch (e) {
        console.warn("Could not dispatch fee paid notification:", e);
    }

    res.status(201).json(new ApiResponse(201, { payment, fee }, "Payment recorded successfully"));
}));

router.post("/payments/order", asyncHandler(async (req, res) => {
    const { feeId, amount } = req.body;
    if (!feeId || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        throw new ApiError(400, "Fee ID and a positive amount are required");
    }

    const fee = await Fee.findOne({ _id: feeId, schoolId: req.user.schoolId });
    if (!fee) throw new ApiError(404, "Target fee record not found");

    const outstanding = fee.amount - fee.paidAmount;
    if (Number(amount) > outstanding) {
        throw new ApiError(400, "Order amount exceeds the outstanding balance");
    }

    const student = await authorizeFeePayer(fee, req.user);

    const order = await getRazorpayClient().orders.create({
        amount: Math.round(Number(amount) * 100),
        currency: "INR",
        receipt: `fee-${fee._id.toString()}-${Date.now()}`,
        notes: {
            schoolId: req.user.schoolId.toString(),
            feeId: fee._id.toString(),
            studentId: student._id.toString()
        }
    });

    res.status(201).json(new ApiResponse(201, {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        feeId: fee._id,
        studentId: student._id
    }, "Razorpay order created"));
}));

router.post("/payments/verify", asyncHandler(async (req, res) => {
    const {
        feeId,
        amount,
        paymentMethod = "ONLINE",
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
    } = req.body;

    if (!feeId || !amount || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        throw new ApiError(400, "Razorpay payment verification fields are required");
    }

    const razorpay = getRazorpayClient();
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

    if (expectedSignature.length !== String(razorpaySignature).length || !crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(razorpaySignature)
    )) {
        throw new ApiError(400, "Invalid Razorpay payment signature");
    }

    const fee = await Fee.findOne({ _id: feeId, schoolId: req.user.schoolId });
    if (!fee) throw new ApiError(404, "Target fee record not found");

    const student = await authorizeFeePayer(fee, req.user);
    const [order, razorpayPayment] = await Promise.all([
        razorpay.orders.fetch(razorpayOrderId),
        razorpay.payments.fetch(razorpayPaymentId)
    ]);
    const orderNotes = order.notes || {};
    if (
        order.id !== razorpayOrderId ||
        orderNotes.schoolId !== String(req.user.schoolId) ||
        orderNotes.feeId !== String(fee._id) ||
        orderNotes.studentId !== String(student._id)
    ) {
        throw new ApiError(400, "Razorpay order does not match this fee");
    }

    const paymentAmountPaise = Number(order.amount);
    if (
        order.status !== "paid" ||
        razorpayPayment.status !== "captured" ||
        razorpayPayment.order_id !== razorpayOrderId ||
        razorpayPayment.currency !== "INR" ||
        Number(razorpayPayment.amount) !== paymentAmountPaise ||
        !Number.isSafeInteger(paymentAmountPaise) ||
        paymentAmountPaise <= 0 ||
        Math.round(Number(amount) * 100) !== paymentAmountPaise
    ) {
        throw new ApiError(400, "Razorpay payment amount or status is invalid");
    }

    const existingPayment = await Payment.findOne({
        schoolId: req.user.schoolId,
        razorpayPaymentId
    });
    if (existingPayment) {
        return res.status(200).json(new ApiResponse(200, existingPayment, "Razorpay payment was already recorded"));
    }

    const paymentAmount = paymentAmountPaise / 100;
    if (paymentAmount > fee.amount - fee.paidAmount) {
        throw new ApiError(400, "Invalid payment amount");
    }

    const payment = await Payment.create({
        schoolId: req.user.schoolId,
        studentId: fee.studentId,
        feeId,
        receiptNumber: `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
        amount: paymentAmount,
        paymentMethod: String(paymentMethod).toUpperCase(),
        transactionId: razorpayPaymentId,
        razorpayOrderId,
        razorpayPaymentId
    });

    fee.paidAmount += paymentAmount;
    fee.status = fee.paidAmount >= fee.amount
        ? "PAID"
        : fee.paidAmount > 0
            ? "PARTIALLY_PAID"
            : "UNPAID";
    await fee.save();

    res.status(201).json(new ApiResponse(201, { payment, fee }, "Razorpay payment verified and recorded"));
}));

// Get payments
router.get("/payments", asyncHandler(async (req, res) => {
    const { studentId } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (studentId) {
        query.studentId = studentId;
    } else if (req.user.role === "STUDENT") {
        const studentProfile = await Student.findOne({ schoolId: req.user.schoolId, userId: req.user._id });
        if (studentProfile) {
            query.studentId = studentProfile._id;
        }
    } else if (req.user.role === "PARENT") {
        const parentProfile = await Parent.findOne({ schoolId: req.user.schoolId, userId: req.user._id });
        if (parentProfile && parentProfile.children && parentProfile.children.length > 0) {
            query.studentId = { $in: parentProfile.children };
        }
    }

    const payments = await Payment.find(query)
        .populate("studentId", "name admissionNumber className section fatherName phone")
        .populate("feeId", "title amount dueDate")
        .sort({ paymentDate: -1 });

    res.status(200).json(new ApiResponse(200, payments, "Payment logs retrieved"));
}));

// Create expense
router.post("/expenses", asyncHandler(async (req, res) => {
    const { title, category, amount, date, description } = req.body;

    if (!title || !category || !amount) {
        throw new ApiError(400, "Expense title, category, and amount are required");
    }

    const expense = await Expense.create({
        schoolId: req.user.schoolId,
        title,
        category,
        amount,
        date: date ? new Date(date) : undefined,
        description
    });

    res.status(201).json(new ApiResponse(201, expense, "Expense logged successfully"));
}));

// Get expenses
router.get("/expenses", asyncHandler(async (req, res) => {
    const expenses = await Expense.find({ schoolId: req.user.schoolId }).sort({ date: -1 });
    res.status(200).json(new ApiResponse(200, expenses, "Expenditure log retrieved"));
}));

// Simulate sending WhatsApp reminder with UPI link
router.post("/send-whatsapp-reminder", asyncHandler(async (req, res) => {
    const { studentName, admissionNo, outstandingAmount, dueDate, phone } = req.body;

    if (!studentName || !outstandingAmount || !dueDate) {
        throw new ApiError(400, "Student details, amount, and due date are required");
    }

    const formattedDate = new Date(dueDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    if (!phone) {
        throw new ApiError(400, "Parent phone number is required");
    }

    const upiLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/finance/pay?adm=${encodeURIComponent(admissionNo || "")}&amt=${encodeURIComponent(outstandingAmount)}&name=${encodeURIComponent(studentName)}`;

    const message = `*Dear Parent/Guardian*,\n\nThis is a friendly reminder from *ABC Public School* regarding the outstanding fee of *₹${outstandingAmount.toLocaleString("en-IN")}* for your ward *${studentName}* (Adm: ${admissionNo}), which was due on *${formattedDate}*.\n\nPlease clear the balance promptly to avoid warnings. You can pay instantly via GPay, PhonePe, Paytm, or Card by clicking this secure UPI checkout link:\n🔗 ${upiLink}\n\nThank you,\nAdministration Office`;

    const providerResponse = await sendWhatsAppText(phone, message);

    res.status(200).json(new ApiResponse(200, {
        messageSent: true,
        recipient: phone,
        checkoutUrl: upiLink,
        providerMessageId: providerResponse.messages?.[0]?.id || null
    }, "WhatsApp reminder sent successfully"));
}));

// Simulate UPI Payment confirmation and webhook auto-reconciliation
router.post("/reconcile-upi-payment", asyncHandler(async (req, res) => {
    const { studentName, admissionNo, amount, paymentMethod } = req.body;

    if (!studentName || !amount) {
        throw new ApiError(400, "Student name and amount are required for reconciliation");
    }

    const receiptNo = `REC-${Date.now()}`;
    
    // Build simulated WhatsApp receipt confirmation
    const message = `*PAYMENT SUCCESS CONFIRMATION*\n\nDear Parent/Guardian,\n\nWe have successfully received payment of *₹${Number(amount).toLocaleString("en-IN")}* via *${paymentMethod || "UPI"}* for *${studentName}* (${admissionNo}).\n\n*Receipt Details:*\n- Receipt No: ${receiptNo}\n- Date: ${new Date().toLocaleDateString("en-IN")}\n- Status: PAID & RECONCILED\n\nA PDF copy of the official signed receipt has been saved to your parent portal. Thank you for your payment.\n\n*ABC Public School*`;

    res.status(200).json(new ApiResponse(200, {
        reconciled: true,
        receiptNo,
        messageText: message,
        paymentDetails: {
            studentName,
            admissionNo,
            amount,
            receiptNo,
            paymentMethod: paymentMethod || "UPI"
        }
    }, "Transaction settled and reconciled with ledger"));
}));

// School Subscription Overview: Real plans, quotas, payment options & invoice history
router.get("/subscription-overview", asyncHandler(async (req, res) => {
    if (!req.user.schoolId) {
        throw new ApiError(400, "User is not associated with any school tenant");
    }

    const [school, plans, invoices, studentCount, teacherCount, paymentConfig] = await Promise.all([
        School.findById(req.user.schoolId).lean(),
        getActivePlansWithFallback(),
        SubscriptionInvoice.find({ schoolId: req.user.schoolId }).sort({ createdAt: -1 }).lean(),
        Student.countDocuments({ schoolId: req.user.schoolId }),
        Teacher.countDocuments({ schoolId: req.user.schoolId }),
        getPlatformPaymentConfig()
    ]);

    if (!school) {
        throw new ApiError(404, "School tenant not found");
    }

    const activePlanDoc = plans.find((p) => p.slug === (school.subscriptionPlan || "FREE").toUpperCase());

    res.status(200).json(new ApiResponse(200, {
        school: {
            _id: school._id,
            name: school.name,
            code: school.code,
            subdomain: school.subdomain,
            subscriptionPlan: school.subscriptionPlan || "FREE",
            subscriptionStatus: school.subscriptionStatus || "TRIAL",
            subscriptionExpiresAt: school.subscriptionExpiresAt,
            settings: school.settings
        },
        usage: {
            studentCount,
            teacherCount,
            maxStudents: activePlanDoc?.maxStudents ?? 100,
            maxTeachers: activePlanDoc?.maxTeachers ?? 15
        },
        plans,
        invoices,
        paymentInfo: {
            platformName: paymentConfig.platformName,
            supportEmail: paymentConfig.supportEmail,
            supportPhone: paymentConfig.supportPhone,
            upiId: paymentConfig.upiId,
            bankDetails: paymentConfig.bankDetails,
            razorpayEnabled: paymentConfig.razorpayEnabled
        }
    }, "Subscription overview retrieved"));
}));

// Create Razorpay Order for Real Online Plan Upgrade / Renewal
router.post("/subscription/create-order", asyncHandler(async (req, res) => {
    if (!req.user.schoolId) {
        throw new ApiError(400, "User is not associated with any school tenant");
    }
    if (!["DIRECTOR", "PRINCIPAL", "SUPER_ADMIN"].includes(req.user.role)) {
        throw new ApiError(403, "Only the school director or principal can purchase subscriptions");
    }

    const { planSlug, billingCycle = "YEARLY" } = req.body;
    const pricing = await resolvePlanPricing(planSlug, billingCycle);
    if (pricing.amount <= 0) {
        throw new ApiError(400, "Selected plan has zero amount and does not require checkout");
    }

    const paymentConfig = await getPlatformPaymentConfig();
    if (!paymentConfig.razorpayEnabled) {
        throw new ApiError(400, "Online Razorpay checkout is not configured yet. Please submit a UPI / Bank Transfer request instead.");
    }

    const razorpay = new Razorpay({
        key_id: paymentConfig.razorpayKeyId,
        key_secret: paymentConfig.razorpayKeySecret
    });

    const order = await razorpay.orders.create({
        amount: Math.round(pricing.amount * 100),
        currency: "INR",
        receipt: `sub-${String(req.user.schoolId).slice(-8)}-${Date.now().toString().slice(-6)}`,
        notes: {
            schoolId: String(req.user.schoolId),
            planSlug: pricing.slug,
            billingCycle: pricing.billingCycle,
            periodMonths: String(pricing.periodMonths)
        }
    });

    res.status(201).json(new ApiResponse(201, {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: paymentConfig.razorpayKeyId,
        planSlug: pricing.slug,
        planName: pricing.name,
        billingCycle: pricing.billingCycle,
        periodMonths: pricing.periodMonths
    }, "Razorpay subscription order created"));
}));

// Verify Razorpay Signature & Auto-Activate School Plan
router.post("/subscription/verify-payment", asyncHandler(async (req, res) => {
    if (!req.user.schoolId) {
        throw new ApiError(400, "User is not associated with any school tenant");
    }
    if (!["DIRECTOR", "PRINCIPAL", "SUPER_ADMIN"].includes(req.user.role)) {
        throw new ApiError(403, "Only the school director or principal can verify subscriptions");
    }

    const {
        planSlug,
        billingCycle = "YEARLY",
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
    } = req.body;

    if (!planSlug || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        throw new ApiError(400, "Missing Razorpay payment verification details");
    }

    const paymentConfig = await getPlatformPaymentConfig();
    if (!paymentConfig.razorpayEnabled) {
        throw new ApiError(503, "Razorpay gateway is not configured");
    }

    const expectedSignature = crypto
        .createHmac("sha256", paymentConfig.razorpayKeySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

    if (
        expectedSignature.length !== String(razorpaySignature).length ||
        !crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(String(razorpaySignature)))
    ) {
        throw new ApiError(400, "Invalid payment signature");
    }

    const existingInvoice = await SubscriptionInvoice.findOne({ transactionId: razorpayPaymentId });
    if (existingInvoice) {
        throw new ApiError(409, "This payment has already been processed");
    }

    const pricing = await resolvePlanPricing(planSlug, billingCycle);
    const school = await activateSchoolSubscription(req.user.schoolId, pricing.slug, pricing.periodMonths);
    if (!school) {
        throw new ApiError(404, "School not found");
    }

    const invoice = await SubscriptionInvoice.create({
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        schoolId: school._id,
        schoolName: school.name,
        plan: pricing.slug,
        amount: pricing.amount,
        currency: "INR",
        billingCycle: pricing.billingCycle,
        periodMonths: pricing.periodMonths,
        status: "PAID",
        paymentMethod: "RAZORPAY",
        transactionId: razorpayPaymentId,
        periodStart: new Date(),
        periodEnd: school.subscriptionExpiresAt,
        notes: `Online Razorpay checkout (${pricing.slug} - ${pricing.billingCycle})`,
        requestedBy: req.user._id
    });

    res.status(200).json(new ApiResponse(200, { school, invoice }, "Payment verified and subscription activated!"));
}));

// Submit Manual UPI / Bank Transfer Upgrade Request (Goes to Super Admin Approval Queue)
router.post("/subscription/request-upgrade", asyncHandler(async (req, res) => {
    if (!req.user.schoolId) {
        throw new ApiError(400, "User is not associated with any school tenant");
    }
    if (!["DIRECTOR", "PRINCIPAL", "SUPER_ADMIN"].includes(req.user.role)) {
        throw new ApiError(403, "Only the school director or principal can submit upgrade requests");
    }

    const { planSlug, billingCycle = "YEARLY", paymentMethod = "UPI", transactionId, notes } = req.body;
    if (!planSlug || !transactionId || !String(transactionId).trim()) {
        throw new ApiError(400, "Plan selection and Transaction Reference / UTR number are required");
    }

    const cleanTx = String(transactionId).trim();
    const pricing = await resolvePlanPricing(planSlug, billingCycle);
    if (pricing.amount <= 0) {
        throw new ApiError(400, "Free plan does not require payment verification");
    }

    const school = await School.findById(req.user.schoolId);
    if (!school) {
        throw new ApiError(404, "School not found");
    }

    const duplicatePending = await SubscriptionInvoice.findOne({
        schoolId: school._id,
        transactionId: cleanTx,
        status: "PENDING_APPROVAL"
    });
    if (duplicatePending) {
        throw new ApiError(409, "A request with this transaction reference is already pending Super Admin review");
    }

    const startDate = new Date();
    const endDate = new Date(Date.now() + (pricing.periodMonths >= 12 ? 365 : 30) * 24 * 60 * 60 * 1000);

    const invoice = await SubscriptionInvoice.create({
        invoiceNumber: `REQ-${Date.now().toString().slice(-6)}`,
        schoolId: school._id,
        schoolName: school.name,
        plan: pricing.slug,
        amount: pricing.amount,
        currency: "INR",
        billingCycle: pricing.billingCycle,
        periodMonths: pricing.periodMonths,
        status: "PENDING_APPROVAL",
        paymentMethod: ["UPI", "BANK_TRANSFER", "CHEQUE", "CASH"].includes(paymentMethod) ? paymentMethod : "UPI",
        transactionId: cleanTx,
        periodStart: startDate,
        periodEnd: endDate,
        notes: notes?.trim() || `${pricing.slug} (${pricing.billingCycle}) upgrade request submitted by ${req.user.name}`,
        requestedBy: req.user._id
    });

    res.status(201).json(new ApiResponse(201, invoice, "Upgrade request submitted! Super Admin will verify your transaction reference and activate the plan."));
}));

export default router;
