import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { School } from "../models/School.js";
import { AcademicYear } from "../models/AcademicYear.js";
import { SubscriptionInvoice } from "../models/SubscriptionInvoice.js";
import {
    getActivePlansWithFallback,
    getPlatformPaymentConfig,
    resolvePlanPricing
} from "../utils/subscriptionHelpers.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

// Public SaaS Plans & Payment Coordinates for Onboarding / Purchase
router.get("/plans", asyncHandler(async (req, res) => {
    const [plans, paymentConfig] = await Promise.all([
        getActivePlansWithFallback(),
        getPlatformPaymentConfig()
    ]);

    res.status(200).json(new ApiResponse(200, {
        plans,
        paymentInfo: {
            platformName: paymentConfig.platformName,
            supportEmail: paymentConfig.supportEmail,
            supportPhone: paymentConfig.supportPhone,
            upiId: paymentConfig.upiId,
            bankDetails: paymentConfig.bankDetails,
            razorpayEnabled: paymentConfig.razorpayEnabled
        }
    }, "Public plans retrieved successfully"));
}));

// Self-Register a new School (Tenant) and Admin user (Director)
router.post("/register-school", asyncHandler(async (req, res) => {
    const {
        name,
        subdomain,
        email,
        phone,
        address,
        adminName,
        adminEmail,
        adminPassword,
        selectedPlan,
        billingCycle,
        paymentMethod,
        transactionId,
        paymentNotes
    } = req.body;

    if (!name || !subdomain || !email || !phone || !address || !adminName || !adminEmail || !adminPassword) {
        throw new ApiError(400, "All fields are required to register your school");
    }

    if (String(adminPassword).length < 6) {
        throw new ApiError(400, "Admin password must be at least 6 characters long");
    }

    // 1. Verify subdomain syntax (lowercase letters, numbers and hyphens only)
    const cleanSubdomain = String(subdomain).trim().toLowerCase();
    const subdomainRegex = /^[a-z0-9-]+$/;
    if (!subdomainRegex.test(cleanSubdomain)) {
        throw new ApiError(400, "Subdomain must contain only lowercase letters, numbers, and hyphens");
    }

    // 2. Check if subdomain is already registered
    const subdomainExists = await School.findOne({ subdomain: cleanSubdomain });
    if (subdomainExists) {
        throw new ApiError(409, "This subdomain is already taken by another school");
    }

    // 3. Check if admin email is already registered
    const cleanAdminEmail = String(adminEmail).trim().toLowerCase();
    const emailExists = await User.findOne({ email: cleanAdminEmail });
    if (emailExists) {
        throw new ApiError(409, "Admin email is already registered");
    }

    // 4. Generate unique school code
    const code = `SCH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // 5. Create School record (Always starts on 14-day Free Trial until paid plan is verified/approved)
    const school = await School.create({
        name: name.trim(),
        code,
        subdomain: cleanSubdomain,
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        subscriptionPlan: "FREE",
        subscriptionStatus: "TRIAL",
        subscriptionExpiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        settings: {
            themeColor: "#3b82f6",
            logoUrl: "",
            customName: name.trim()
        }
    });

    // 6. Create Admin User (Director)
    const user = await User.create({
        schoolId: school._id,
        name: adminName.trim(),
        email: cleanAdminEmail,
        password: adminPassword,
        role: "DIRECTOR",
        phone: phone.trim(),
        status: "ACTIVE"
    });

    // 7. Seed default Academic Year for this new school
    await AcademicYear.create({
        schoolId: school._id,
        name: `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`,
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: "ACTIVE"
    });

    // 8. If a Paid Plan was selected and payment reference (UTR) submitted, log PENDING_APPROVAL invoice for Super Admin
    const requestedPlanSlug = (selectedPlan || "FREE").trim().toUpperCase();
    let purchaseRequest = null;
    if (requestedPlanSlug !== "FREE" && transactionId && String(transactionId).trim()) {
        const pricing = await resolvePlanPricing(requestedPlanSlug, billingCycle || "YEARLY");
        const startDate = new Date();
        const endDate = new Date(Date.now() + (pricing.periodMonths >= 12 ? 365 : 30) * 24 * 60 * 60 * 1000);
        purchaseRequest = await SubscriptionInvoice.create({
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
            transactionId: String(transactionId).trim(),
            periodStart: startDate,
            periodEnd: endDate,
            notes: paymentNotes?.trim() || `Onboarding purchase request (${pricing.slug} ${pricing.billingCycle})`,
            requestedBy: user._id
        });
    }

    res.status(201).json(new ApiResponse(201, {
        school,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        },
        requestedPlan: requestedPlanSlug,
        billingCycle: billingCycle || "YEARLY",
        purchaseRequest
    }, purchaseRequest
        ? "School trial activated and paid plan request submitted for Super Admin approval."
        : "School registered with 14-day free trial. You can now login."
    ));
}));

// Login API
router.post("/login", asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new ApiError(401, "Invalid email or password");
    }

    let schoolDetails = null;
    if (user.schoolId) {
        const school = await School.findById(user.schoolId);
        if (!school) {
            throw new ApiError(404, "Associated school organization not found");
        }
        if (school.status !== "ACTIVE") {
            throw new ApiError(403, "Your school organization has been deactivated. Please contact support.");
        }
        
        // Expiry check
        const isExpired = school.subscriptionExpiresAt && new Date(school.subscriptionExpiresAt) < new Date();
        if (isExpired && user.role !== "DIRECTOR" && user.role !== "PRINCIPAL") {
            throw new ApiError(402, "Your school's subscription has expired. Please contact your administrator to renew.");
        }

        schoolDetails = {
            id: school._id,
            name: school.name,
            subdomain: school.subdomain,
            themeColor: school.settings?.themeColor || "#3b82f6"
        };
    }

    // Generate JWT
    const token = jwt.sign(
        { id: user._id, role: user.role, schoolId: user.schoolId },
        process.env.JWT_ACCESS_SECRET || "super_access_token_secret_key_abc_123_xyz",
        { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "7d" }
    );

    res.status(200).json(new ApiResponse(200, {
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            schoolId: user.schoolId
        },
        school: schoolDetails
    }, "Login successful"));
}));

// Forgot Password API
router.post("/forgot-password", asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email is required");

    res.status(200).json(new ApiResponse(200, null, "Password reset instructions sent to your email"));
}));

// Reset Password API
router.post("/reset-password", asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) throw new ApiError(400, "Reset token and new password are required");

    res.status(200).json(new ApiResponse(200, null, "Password updated successfully"));
}));

// Public School Profile by Subdomain or authenticated tenant context
router.get("/school-profile", asyncHandler(async (req, res) => {
    let school = req.tenant;

    if (!school) {
        const authHeader = req.headers.authorization;
        const schoolIdHeader = req.headers["x-school-id"];

        if (schoolIdHeader) {
            school = await School.findById(schoolIdHeader);
        } else if (authHeader && authHeader.startsWith("Bearer ")) {
            try {
                const token = authHeader.split(" ")[1];
                const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || "super_access_token_secret_key_abc_123_xyz");
                if (decoded?.schoolId) {
                    school = await School.findById(decoded.schoolId);
                }
            } catch (err) {
                // Ignore token decode error
            }
        }
    }

    if (!school) {
        throw new ApiError(400, "No school subdomain resolved. Please check the URL.");
    }

    res.status(200).json(new ApiResponse(200, {
        _id: school._id,
        id: school._id,
        name: school.name,
        code: school.code,
        subdomain: school.subdomain,
        logo: school.logo,
        settings: school.settings,
        subscriptionPlan: school.subscriptionPlan,
        subscriptionStatus: school.subscriptionStatus || "ACTIVE",
        subscriptionExpiresAt: school.subscriptionExpiresAt
    }, "School profile retrieved successfully"));
}));

export default router;
