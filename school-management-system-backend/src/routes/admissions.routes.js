import { Router } from "express";
import { Admission } from "../models/Admission.js";
import { Student } from "../models/Student.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendWhatsAppText } from "../services/whatsapp.service.js";

const router = Router();
router.use(verifyJWT);

// Get admissions list
router.get("/", asyncHandler(async (req, res) => {
    const admissions = await Admission.find({ schoolId: req.user.schoolId });
    res.status(200).json(new ApiResponse(200, admissions, "Admissions records retrieved"));
}));

// Log lead enquiry
router.post("/", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { studentName, parentName, phone, interestedClass } = req.body;

    if (!studentName || !parentName || !phone || !interestedClass) {
        throw new ApiError(400, "All contact parameters are required");
    }

    const applicationNumber = `ADM-APP-${Date.now()}`;
    const admission = await Admission.create({
        schoolId: req.user.schoolId,
        applicationNumber,
        studentName,
        parentName,
        phone,
        interestedClass
    });

    res.status(201).json(new ApiResponse(201, admission, "Admission inquiry logged"));
}));

// Update lead status
router.patch("/:admissionId/status", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { admissionId } = req.params;
    const { status, testScore, interviewStatus } = req.body;

    const update = {};
    if (status) update.status = status;
    if (testScore !== undefined) update.testScore = testScore;
    if (interviewStatus) update.interviewStatus = interviewStatus;

    const admission = await Admission.findOneAndUpdate(
        { _id: admissionId, schoolId: req.user.schoolId },
        update,
        { new: true }
    );

    if (!admission) throw new ApiError(404, "Admission inquiry not found");

    res.status(200).json(new ApiResponse(200, admission, "Admission stage updated"));
}));

// Convert Admission to active Student
router.post("/:admissionId/convert", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { admissionId } = req.params;
    const { section, gender, dateOfBirth, motherName } = req.body;

    if (!section || !gender || !dateOfBirth || !motherName) {
        throw new ApiError(400, "Section, gender, date of birth, and mother name are required");
    }

    const admission = await Admission.findOne({ _id: admissionId, schoolId: req.user.schoolId });
    if (!admission) throw new ApiError(404, "Admission record not found");
    if (admission.status === "CONFIRMED") {
        throw new ApiError(400, "Admission has already been converted to student");
    }

    // Create student
    const student = await Student.create({
        schoolId: req.user.schoolId,
        admissionNumber: admission.applicationNumber,
        name: admission.studentName,
        gender,
        dateOfBirth: new Date(dateOfBirth),
        className: admission.interestedClass,
        section,
        fatherName: admission.parentName,
        motherName,
        phone: admission.phone
    });

    admission.status = "CONFIRMED";
    await admission.save();

    res.status(201).json(new ApiResponse(201, { student, admission }, "Admission converted to student registered successfully"));
}));

// Simulate automated WhatsApp nurture chatbot responses and state triggers
router.post("/simulate-nurture-message", asyncHandler(async (req, res) => {
    const { admissionId, parentName, studentName, responseOption } = req.body;

    if (!parentName || !studentName) {
        throw new ApiError(400, "Parent name and student name are required");
    }

    let responseMessage = "";
    let statusUpdate = "ENQUIRY";

    if (responseOption === "1") {
        responseMessage = `*ABC PUBLIC SCHOOL Prospectus Assistant*\n\nHere is our school prospectus and detailed syllabus booklet for the academic session 2026-27:\n📎 *ABC_School_Prospectus.pdf* (2.4 MB)\n\nLet me know if you would like to view details of our transport services or lab amenities!`;
        statusUpdate = "APPLICATION";
    } else if (responseOption === "2") {
        responseMessage = `*ABC PUBLIC SCHOOL Fee Structure*\n\nHere is the annual/term breakdown of scholastic fees for *${studentName}*:\n- Tuition Fees: ₹8,000 / month\n- Activity & Lab Charges: ₹1,500 / term\n- Development Fee: ₹5,000 / year\n\n_Note: We offer a 10% discount on upfront one-time annual payments._`;
        statusUpdate = "APPLICATION";
    } else if (responseOption === "3") {
        responseMessage = `*School Tour & Meeting Scheduler*\n\nThank you for choosing to visit our campus! We have scheduled a personalized school tour and counseling session for *${parentName}* and *${studentName}* on *Saturday at 10:00 AM*.\n\nOur counseling desk will message you with the tour details. Have a wonderful day!`;
        statusUpdate = "VERIFIED";
    } else {
        responseMessage = `*ABC PUBLIC SCHOOL Virtual Counseling Bot*\n\nNamaste *${parentName}*! Thank you for inquiring about admission details for *${studentName}*. I am the school's virtual assistant.\n\nHow can I help you today? Please choose one of the following:\n1. Download School Brochure 📄\n2. View Fee Structure 💰\n3. Schedule School Tour & Meeting 🏫\n\n_Please reply with 1, 2, or 3._`;
        statusUpdate = "ENQUIRY";
    }

    let admission = null;
    if (admissionId) {
        try {
            admission = await Admission.findByIdAndUpdate(
                admissionId,
                { status: statusUpdate },
                { new: true }
            );
        } catch (e) {
            // Safe fallback for mockup IDs
        }
    }

    const phone = admission?.phone || req.body.phone;
    const providerResponse = await sendWhatsAppText(phone, responseMessage);

    res.status(200).json(new ApiResponse(200, {
        nurtured: true,
        status: statusUpdate,
        admission,
        providerMessageId: providerResponse.messages?.[0]?.id || null
    }, "Admission WhatsApp message sent"));
}));

export default router;
