import { Router } from "express";
import { School } from "../models/School.js";
import { Student } from "../models/Student.js";
import { Teacher } from "../models/Teacher.js";
import { Attendance } from "../models/Attendance.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { provisionOrResetPortalUser, dispatchPortalCredentials } from "../utils/credentialHelpers.js";

const router = Router();
router.use(verifyJWT);

// A teacher may only work with the classes/sections the director assigned.
const teacherClassScope = async (req) => {
    if (req.user.role !== "TEACHER") return [];
    const teacher = await Teacher.findOne({
        userId: req.user._id,
        schoolId: req.user.schoolId
    }).select("assignedClasses");
    return (teacher?.assignedClasses || []).filter((entry) => entry?.className);
};

// Get logged-in student profile
router.get("/profile/me", asyncHandler(async (req, res) => {
    const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
    if (!student) {
        throw new ApiError(404, "Student profile not found for this user");
    }
    res.status(200).json(new ApiResponse(200, student, "Student profile retrieved successfully"));
}));

// Get all students
router.get("/", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"]), asyncHandler(async (req, res) => {
    const { className, search } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (className) {
        query.className = className;
    }
    if (search) {
        query.name = { $regex: search, $options: "i" };
    }

    if (req.user.role === "TEACHER") {
        const scopes = await teacherClassScope(req);
        if (scopes.length > 0) {
            query.$or = scopes.map((scope) => ({
                className: scope.className,
                ...(scope.section ? { section: scope.section } : {})
            }));
        }
    }

    const students = await Student.find(query)
        .populate("userId", "email status")
        .sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, students, "Students retrieved successfully"));
}));

// Create a student
router.post("/", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { name, admissionNumber, gender, dateOfBirth, className, section, fatherName, motherName, phone, email, rollNumber } = req.body;

    if (!name || !admissionNumber || !gender || !dateOfBirth || !className || !section || !fatherName || !motherName || !phone) {
        throw new ApiError(400, "All student fields are required");
    }

    const exists = await Student.findOne({ schoolId: req.user.schoolId, admissionNumber });
    if (exists) {
        throw new ApiError(409, "Admission number already registered in this school");
    }

    const student = await Student.create({
        schoolId: req.user.schoolId,
        name,
        admissionNumber,
        gender,
        dateOfBirth,
        className,
        section,
        fatherName,
        motherName,
        phone,
        email: email ? String(email).trim().toLowerCase() : "",
        rollNumber: rollNumber ? String(rollNumber).trim() : ""
    });

    res.status(201).json(new ApiResponse(201, student, "Student registered successfully"));
}));

// Update student profile details / class & section assignment
router.patch("/:studentId", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { studentId } = req.params;
    const { name, admissionNumber, gender, dateOfBirth, className, section, fatherName, motherName, phone, email, rollNumber } = req.body;

    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (admissionNumber !== undefined) update.admissionNumber = String(admissionNumber).trim();
    if (gender !== undefined) update.gender = String(gender).toUpperCase();
    if (dateOfBirth !== undefined) update.dateOfBirth = dateOfBirth;
    if (className !== undefined) update.className = String(className).trim();
    if (section !== undefined) update.section = String(section).trim();
    if (fatherName !== undefined) update.fatherName = String(fatherName).trim();
    if (motherName !== undefined) update.motherName = String(motherName).trim();
    if (phone !== undefined) update.phone = String(phone).trim();
    if (email !== undefined) update.email = String(email).trim().toLowerCase();
    if (rollNumber !== undefined) update.rollNumber = String(rollNumber).trim();

    const student = await Student.findOneAndUpdate(
        { _id: studentId, schoolId: req.user.schoolId },
        update,
        { new: true }
    ).populate("userId", "email status");

    if (!student) throw new ApiError(404, "Student record not found");

    res.status(200).json(new ApiResponse(200, student, "Student profile updated successfully"));
}));

// Generate or Reset Student Login ID & Password and send to email
router.post("/:studentId/generate-credentials", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { studentId } = req.params;
    const { loginEmail, customPassword, sendEmail = true } = req.body || {};

    const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
    if (!student) throw new ApiError(404, "Student record not found");

    const targetEmail = (loginEmail || student.email || "").trim().toLowerCase();
    const { user, loginEmail: resolvedEmail, plainPassword } = await provisionOrResetPortalUser({
        schoolId: req.user.schoolId,
        existingUserId: student.userId,
        name: student.name,
        email: targetEmail,
        phone: student.phone,
        role: "STUDENT",
        customPassword,
        prefix: "Std"
    });

    student.userId = user._id;
    student.email = resolvedEmail;
    await student.save();

    const delivery = await dispatchPortalCredentials({
        schoolId: req.user.schoolId,
        email: resolvedEmail,
        recipientName: student.name,
        roleLabel: "Student",
        plainPassword,
        sendEmail,
        extraDetails: [
            `Admission No: ${student.admissionNumber}`,
            `Assigned Class: ${student.className} - Section ${student.section}`,
            student.rollNumber ? `Roll Number: ${student.rollNumber}` : ""
        ]
    });

    const populated = await Student.findById(student._id).populate("userId", "email status");
    res.status(200).json(new ApiResponse(200, {
        student: populated,
        ...delivery
    }, delivery.emailSent
        ? `Student credentials generated and emailed to ${resolvedEmail}`
        : "Student credentials generated successfully"));
}));

// Update student status
router.patch("/:studentId/status", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const { studentId } = req.params;
    const { status } = req.body;

    if (!status || !["ACTIVE", "INACTIVE", "SUSPENDED"].includes(status)) {
        throw new ApiError(400, "Invalid status parameter");
    }

    const student = await Student.findOneAndUpdate(
        { _id: studentId, schoolId: req.user.schoolId },
        { status },
        { new: true }
    );

    if (!student) throw new ApiError(404, "Student record not found");

    res.status(200).json(new ApiResponse(200, student, "Student status updated successfully"));
}));

// Get student attendance logs
router.get("/:studentId/attendance", asyncHandler(async (req, res) => {
    const { studentId } = req.params;
    const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
    if (!student) throw new ApiError(404, "Student record not found");

    const isManagement = ["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"].includes(req.user.role);
    if (!isManagement && String(student.userId) !== String(req.user._id)) {
        throw new ApiError(403, "You do not have permission to view this attendance");
    }

    const logs = await Attendance.find({ schoolId: req.user.schoolId, studentId }).sort({ date: -1 });
    res.status(200).json(new ApiResponse(200, logs, "Attendance logs retrieved"));
}));

// Log student attendance
router.post("/:studentId/attendance", asyncHandler(async (req, res) => {
    const { studentId } = req.params;
    const { date, status } = req.body;

    if (!date || !status || !["PRESENT", "ABSENT", "LATE", "LEAVE"].includes(status)) {
        throw new ApiError(400, "Date and valid status are required");
    }
    if (!["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"].includes(req.user.role)) {
        throw new ApiError(403, "Only school staff can record attendance");
    }

    const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
    if (!student) throw new ApiError(404, "Student record not found");

    if (req.user.role === "TEACHER") {
        const scopes = await teacherClassScope(req);
        if (scopes.length > 0) {
            const allowed = scopes.some((scope) =>
                scope.className === student.className &&
                (!scope.section || scope.section === student.section)
            );
            if (!allowed) {
                throw new ApiError(403, "This student is outside your assigned classes");
            }
        }
    }

    const attendance = await Attendance.findOneAndUpdate(
        { schoolId: req.user.schoolId, studentId, date: new Date(date) },
        { schoolId: req.user.schoolId, status },
        { new: true, upsert: true }
    );

    res.status(200).json(new ApiResponse(200, attendance, "Attendance logged successfully"));
}));

// Simulate RFID/Biometric smart gate checks and issue parent alerts
router.post("/simulate-rfid-scan", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"]), asyncHandler(async (req, res) => {
    const rawCode = typeof req.body.admissionNo === "string" ? req.body.admissionNo.trim() : "";
    const admissionNo = rawCode.replace(/^NEXORA-STUDENT:/i, "").trim();
    const { gateMode = "ENTRY", timestamp } = req.body;

    if (!admissionNo) {
        throw new ApiError(400, "Admission number or student QR code is required");
    }

    const [student, school] = await Promise.all([
        Student.findOne({ schoolId: req.user.schoolId, admissionNumber: admissionNo }),
        School.findById(req.user.schoolId).select("name").lean()
    ]);
    if (!student) {
        throw new ApiError(404, "Student with this admission number not registered");
    }

    const schoolName = school?.name || "Nexora School";
    const todayStr = new Date().toISOString().split("T")[0];
    const today = new Date(todayStr);

    // Save attendance in DB as PRESENT
    const attendance = await Attendance.findOneAndUpdate(
        { schoolId: req.user.schoolId, studentId: student._id, date: today },
        { schoolId: req.user.schoolId, status: "PRESENT" },
        { new: true, upsert: true }
    );

    const formattedTime = timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let alertMessage = "";

    if (gateMode === "ENTRY") {
        alertMessage = `*WARD ENTRY SAFETY ALERT*\n\nDear Parent/Guardian,\n\nThis is to notify you that your child *${student.name}* (Adm: ${student.admissionNumber}) has safely checked in at the school *ENTRY GATE* at *${formattedTime}*.\n\nAttendance: marked as *PRESENT*.\n\n*${schoolName}*`;
    } else {
        alertMessage = `*WARD EXIT SAFETY ALERT*\n\nDear Parent/Guardian,\n\nThis is to notify you that your child *${student.name}* (Adm: ${student.admissionNumber}) has checked out and departed through the school *EXIT GATE* at *${formattedTime}*.\n\nHave a safe journey home!\n\n*${schoolName}*`;
    }

    res.status(200).json(new ApiResponse(200, {
        scanLogged: true,
        studentName: student.name,
        admissionNo: student.admissionNumber,
        gateMode,
        time: formattedTime,
        messageText: alertMessage,
        attendance
    }, "Smart Gate RFID scan logged and reconciled"));
}));

export default router;
