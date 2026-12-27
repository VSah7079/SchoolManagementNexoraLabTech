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

const cleanStr = (value, fallback = "") =>
    value === undefined || value === null ? fallback : String(value).trim();

const validateAadhar = (value, label) => {
    const clean = cleanStr(value).replace(/\s+/g, "");
    if (!clean) return "";
    if (!/^\d{12}$/.test(clean)) {
        throw new ApiError(400, `${label} must be a valid 12-digit Aadhar number`);
    }
    return clean;
};

// Get admissions list
router.get("/", asyncHandler(async (req, res) => {
    const admissions = await Admission.find({ schoolId: req.user.schoolId }).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, admissions, "Admissions records retrieved"));
}));

// Log comprehensive admission enquiry / application form
router.post("/", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const body = req.body || {};
    const studentName = cleanStr(body.studentName || body.applicantName);
    const parentName = cleanStr(body.parentName || body.fatherName);
    const phone = cleanStr(body.phone);
    const interestedClass = cleanStr(body.interestedClass || body.gradeLevel);

    if (!studentName || !parentName || !phone || !interestedClass) {
        throw new ApiError(400, "Student name, parent/guardian name, phone, and target class are required");
    }

    const genderRaw = cleanStr(body.gender, "OTHER").toUpperCase();
    const gender = ["MALE", "FEMALE", "OTHER"].includes(genderRaw) ? genderRaw : "OTHER";

    let parsedDob = null;
    if (body.dateOfBirth) {
        const d = new Date(body.dateOfBirth);
        if (Number.isNaN(d.getTime())) {
            throw new ApiError(400, "Invalid date of birth format");
        }
        parsedDob = d;
    }

    const aadharNumber = validateAadhar(body.aadharNumber, "Student Aadhar number");
    const guardianAadharNumber = validateAadhar(body.guardianAadharNumber, "Guardian Aadhar number");

    const requestedStatus = cleanStr(body.status, "ENQUIRY").toUpperCase();
    const status = ["ENQUIRY", "APPLICATION", "VERIFIED", "APPROVED"].includes(requestedStatus)
        ? requestedStatus
        : "ENQUIRY";

    const applicationNumber = `ADM-APP-${Date.now()}`;
    const admission = await Admission.create({
        schoolId: req.user.schoolId,
        applicationNumber,
        studentName,
        gender,
        dateOfBirth: parsedDob,
        bloodGroup: cleanStr(body.bloodGroup),
        category: cleanStr(body.category),
        aadharNumber,
        previousSchool: cleanStr(body.previousSchool),
        interestedClass,
        parentName,
        motherName: cleanStr(body.motherName),
        guardianName: cleanStr(body.guardianName) || parentName,
        guardianRelation: cleanStr(body.guardianRelation, "Father"),
        guardianOccupation: cleanStr(body.guardianOccupation),
        guardianAadharNumber,
        phone,
        alternatePhone: cleanStr(body.alternatePhone),
        email: cleanStr(body.email).toLowerCase(),
        address: cleanStr(body.address),
        city: cleanStr(body.city),
        state: cleanStr(body.state),
        pinCode: cleanStr(body.pinCode),
        studentPhotoUrl: cleanStr(body.studentPhotoUrl),
        studentAadharUrl: cleanStr(body.studentAadharUrl),
        guardianAadharUrl: cleanStr(body.guardianAadharUrl),
        birthCertificateUrl: cleanStr(body.birthCertificateUrl),
        transferCertificateUrl: cleanStr(body.transferCertificateUrl),
        notes: cleanStr(body.notes),
        status,
        testScore: body.testScore !== undefined && body.testScore !== null && body.testScore !== ""
            ? Number(body.testScore)
            : null
    });

    res.status(201).json(new ApiResponse(201, admission, "Admission application saved successfully"));
}));

// Update lead / application details
router.put("/:admissionId", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { admissionId } = req.params;
    const body = req.body || {};

    const existing = await Admission.findOne({ _id: admissionId, schoolId: req.user.schoolId });
    if (!existing) throw new ApiError(404, "Admission record not found");

    if (body.aadharNumber !== undefined) {
        existing.aadharNumber = validateAadhar(body.aadharNumber, "Student Aadhar number");
    }
    if (body.guardianAadharNumber !== undefined) {
        existing.guardianAadharNumber = validateAadhar(body.guardianAadharNumber, "Guardian Aadhar number");
    }

    const textFields = [
        "studentName", "bloodGroup", "category", "previousSchool", "interestedClass",
        "parentName", "motherName", "guardianName", "guardianRelation", "guardianOccupation",
        "phone", "alternatePhone", "address", "city", "state", "pinCode",
        "studentPhotoUrl", "studentAadharUrl", "guardianAadharUrl",
        "birthCertificateUrl", "transferCertificateUrl", "notes"
    ];
    for (const field of textFields) {
        if (body[field] !== undefined) {
            existing[field] = cleanStr(body[field]);
        }
    }
    if (body.email !== undefined) {
        existing.email = cleanStr(body.email).toLowerCase();
    }
    if (body.gender !== undefined) {
        const g = cleanStr(body.gender).toUpperCase();
        if (["MALE", "FEMALE", "OTHER"].includes(g)) existing.gender = g;
    }
    if (body.dateOfBirth) {
        const d = new Date(body.dateOfBirth);
        if (!Number.isNaN(d.getTime())) existing.dateOfBirth = d;
    }

    await existing.save();
    res.status(200).json(new ApiResponse(200, existing, "Admission details updated"));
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

// Convert Admission to active Student (carries over photo, Aadhar & guardian info)
router.post("/:admissionId/convert", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { admissionId } = req.params;
    const body = req.body || {};

    const admission = await Admission.findOne({ _id: admissionId, schoolId: req.user.schoolId });
    if (!admission) throw new ApiError(404, "Admission record not found");
    if (admission.status === "CONFIRMED") {
        throw new ApiError(400, "Admission has already been converted to student");
    }

    const section = cleanStr(body.section);
    const gender = cleanStr(body.gender || admission.gender || "OTHER").toUpperCase();
    const dob = body.dateOfBirth ? new Date(body.dateOfBirth) : admission.dateOfBirth;
    const motherName = cleanStr(body.motherName || admission.motherName);

    if (!section || !["MALE", "FEMALE", "OTHER"].includes(gender) || !dob || Number.isNaN(dob.getTime()) || !motherName) {
        throw new ApiError(400, "Section, gender, valid date of birth, and mother name are required");
    }

    const fullAddress = [admission.address, admission.city, admission.state, admission.pinCode]
        .filter(Boolean)
        .join(", ");

    const student = await Student.create({
        schoolId: req.user.schoolId,
        admissionNumber: admission.applicationNumber,
        name: admission.studentName,
        gender,
        dateOfBirth: dob,
        className: admission.interestedClass,
        section,
        fatherName: admission.parentName,
        motherName,
        phone: admission.phone,
        alternatePhone: admission.alternatePhone || "",
        email: admission.email || "",
        photoUrl: admission.studentPhotoUrl || "",
        aadharNumber: admission.aadharNumber || "",
        aadharDocumentUrl: admission.studentAadharUrl || "",
        guardianName: admission.guardianName || admission.parentName,
        guardianRelation: admission.guardianRelation || "Father",
        guardianOccupation: admission.guardianOccupation || "",
        guardianAadharNumber: admission.guardianAadharNumber || "",
        guardianAadharUrl: admission.guardianAadharUrl || "",
        address: fullAddress,
        bloodGroup: admission.bloodGroup || "",
        category: admission.category || "",
        previousSchool: admission.previousSchool || ""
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
        } catch {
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
