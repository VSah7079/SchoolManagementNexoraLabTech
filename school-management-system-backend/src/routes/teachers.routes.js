import { Router } from "express";
import { Teacher } from "../models/Teacher.js";
import { Student } from "../models/Student.js";
import { Parent } from "../models/Parent.js";
import { User } from "../models/User.js";
import { School } from "../models/School.js";
import { LeaveRequest } from "../models/LeaveRequest.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendTeacherCredentials } from "../services/email.service.js";
import { provisionOrResetPortalUser, dispatchPortalCredentials } from "../utils/credentialHelpers.js";
import crypto from "crypto";

const router = Router();
router.use(verifyJWT);

// Get logged-in teacher profile with assigned classes
router.get("/profile/me", asyncHandler(async (req, res) => {
    const query = { schoolId: req.user.schoolId };
    let teacher = await Teacher.findOne({ ...query, userId: req.user._id }).lean();
    if (!teacher && req.user.email) {
        teacher = await Teacher.findOne({
            ...query,
            email: String(req.user.email).trim().toLowerCase()
        }).lean();
    }
    if (!teacher) {
        throw new ApiError(404, "Teacher profile not found for this user");
    }
    res.status(200).json(new ApiResponse(200, teacher, "Teacher profile retrieved successfully"));
}));

// Get all teachers
router.get("/", asyncHandler(async (req, res) => {
    const { search } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (search) {
        query.name = { $regex: search, $options: "i" };
    }

    const teachers = await Teacher.find(query)
        .populate("userId", "email status")
        .sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, teachers, "Teachers retrieved successfully"));
}));

// Normalise the class access list sent by the director dashboard.
const normalizeAssignedClasses = (value) => {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    const result = [];
    for (const raw of value) {
        if (!raw || typeof raw !== "object") continue;
        const className = typeof raw.className === "string" ? raw.className.trim() : "";
        if (!className) continue;
        const section = typeof raw.section === "string" ? raw.section.trim() : "";
        const subject = typeof raw.subject === "string" ? raw.subject.trim() : "";
        const key = `${className}|${section}|${subject}`.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({ className, section, subject });
    }
    return result;
};

// Create a teacher together with their login account
router.post("/", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN"]), asyncHandler(async (req, res) => {
    const { name, employeeId, department, subjects, phone, email, wing, qualification, joiningDate, password, designation, assignedClasses } = req.body;

    if (!name || !employeeId || !department || !phone || !email) {
        throw new ApiError(400, "Name, employee ID, department, phone, and email are required");
    }

    const exists = await Teacher.findOne({ schoolId: req.user.schoolId, employeeId });
    if (exists) {
        throw new ApiError(409, "Employee ID already exists");
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
        throw new ApiError(409, "This email is already registered");
    }

    const chosenPassword = typeof password === "string" ? password.trim() : "";
    if (chosenPassword && chosenPassword.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters");
    }
    const loginPassword = chosenPassword || crypto.randomBytes(9).toString("base64url");
    const subjectList = Array.isArray(subjects)
        ? subjects.map((subject) => String(subject).trim()).filter(Boolean)
        : typeof subjects === "string"
            ? subjects.split(",").map((subject) => subject.trim()).filter(Boolean)
            : [];
    const school = await School.findById(req.user.schoolId).select("name");
    if (!school) throw new ApiError(404, "School organization not found");

    let user;
    let teacher;
    try {
        user = await User.create({
            schoolId: req.user.schoolId,
            name: name.trim(),
            email: normalizedEmail,
            password: loginPassword,
            role: "TEACHER",
            phone: phone.trim(),
            status: "ACTIVE"
        });

        teacher = await Teacher.create({
            schoolId: req.user.schoolId,
            userId: user._id,
            name: name.trim(),
            employeeId: employeeId.trim(),
            department: department.trim(),
            subjects: subjectList,
            phone: phone.trim(),
            email: normalizedEmail,
            designation: typeof designation === "string" ? designation.trim() : "",
            wing: wing || "",
            qualification: qualification || "",
            assignedClasses: normalizeAssignedClasses(assignedClasses),
            joiningDate: joiningDate ? new Date(joiningDate) : undefined
        });
    } catch (error) {
        if (teacher) await Teacher.deleteOne({ _id: teacher._id });
        if (user) await User.deleteOne({ _id: user._id });
        throw new ApiError(503, `Teacher account could not be created: ${error.message}`);
    }

    // The account is already usable, so a missing mail server must not roll it
    // back. The director still receives the credentials in the API response.
    let credentialsSent = false;
    let emailWarning = "";
    try {
        await sendTeacherCredentials({
            email: normalizedEmail,
            teacherName: name.trim(),
            temporaryPassword: loginPassword,
            schoolName: school.name
        });
        credentialsSent = true;
    } catch (error) {
        emailWarning = "Teacher account created, but the credentials email could not be sent. Share the login details manually.";
    }

    res.status(201).json(new ApiResponse(201, {
        teacher,
        login: { email: normalizedEmail, password: loginPassword },
        credentialsSent,
        emailWarning
    }, credentialsSent
        ? "Teacher registered and login credentials emailed successfully"
        : "Teacher registered. Share the login credentials manually."));
}));

// Update teacher profile details & assigned classes/sections
router.patch("/:teacherId", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { teacherId } = req.params;
    const { name, employeeId, department, subjects, phone, email, wing, qualification, designation, assignedClasses } = req.body;

    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (employeeId !== undefined) update.employeeId = String(employeeId).trim();
    if (department !== undefined) update.department = String(department).trim();
    if (Array.isArray(subjects)) update.subjects = subjects;
    if (phone !== undefined) update.phone = String(phone).trim();
    if (email !== undefined) update.email = String(email).trim().toLowerCase();
    if (wing !== undefined) update.wing = String(wing).trim();
    if (qualification !== undefined) update.qualification = String(qualification).trim();
    if (designation !== undefined) update.designation = String(designation).trim();
    if (assignedClasses !== undefined) update.assignedClasses = normalizeAssignedClasses(assignedClasses);

    const teacher = await Teacher.findOneAndUpdate(
        { _id: teacherId, schoolId: req.user.schoolId },
        update,
        { new: true }
    ).populate("userId", "email status");

    if (!teacher) throw new ApiError(404, "Teacher record not found");

    res.status(200).json(new ApiResponse(200, teacher, "Teacher profile updated successfully"));
}));

// Generate or Reset Teacher Login ID & Password and send to their email
router.post("/:teacherId/generate-credentials", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "SUPER_ADMIN"]), asyncHandler(async (req, res) => {
    const { teacherId } = req.params;
    const { loginEmail, customPassword, sendEmail = true } = req.body || {};

    const teacher = await Teacher.findOne({ _id: teacherId, schoolId: req.user.schoolId });
    if (!teacher) throw new ApiError(404, "Teacher record not found");

    const targetEmail = (loginEmail || teacher.email || "").trim().toLowerCase();
    const { user, loginEmail: resolvedEmail, plainPassword } = await provisionOrResetPortalUser({
        schoolId: req.user.schoolId,
        existingUserId: teacher.userId,
        name: teacher.name,
        email: targetEmail,
        phone: teacher.phone,
        role: "TEACHER",
        customPassword,
        prefix: "Tch"
    });

    teacher.userId = user._id;
    teacher.email = resolvedEmail;
    await teacher.save();

    const assignedSummary = (teacher.assignedClasses || [])
        .map((c) => `${c.className}${c.section ? `-${c.section}` : ""}${c.subject ? ` (${c.subject})` : ""}`)
        .join(", ");

    const delivery = await dispatchPortalCredentials({
        schoolId: req.user.schoolId,
        email: resolvedEmail,
        recipientName: teacher.name,
        roleLabel: "Teacher",
        plainPassword,
        sendEmail,
        extraDetails: [
            `Employee ID: ${teacher.employeeId}`,
            teacher.department ? `Department: ${teacher.department}` : "",
            assignedSummary ? `Assigned Classes: ${assignedSummary}` : ""
        ]
    });

    const populated = await Teacher.findById(teacher._id).populate("userId", "email status");
    res.status(200).json(new ApiResponse(200, {
        teacher: populated,
        ...delivery
    }, delivery.emailSent
        ? `Teacher credentials generated and emailed to ${resolvedEmail}`
        : "Teacher credentials generated successfully"));
}));

// Update teacher status
router.patch("/:teacherId/status", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN"]), asyncHandler(async (req, res) => {
    const { teacherId } = req.params;
    const { status } = req.body;

    if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
        throw new ApiError(400, "Invalid status choice");
    }

    const teacher = await Teacher.findOneAndUpdate(
        { _id: teacherId, schoolId: req.user.schoolId },
        { status },
        { new: true }
    );

    if (!teacher) throw new ApiError(404, "Teacher record not found");

    res.status(200).json(new ApiResponse(200, teacher, "Teacher status updated"));
}));

// Get all leave requests
router.get("/leaves", asyncHandler(async (req, res) => {
    const { applicantType, status } = req.query;
    const query = { schoolId: req.user.schoolId };
    if (["DIRECTOR", "PRINCIPAL", "ADMIN", "SUPER_ADMIN"].includes(req.user.role)) {
        if (applicantType) query.applicantType = applicantType;
    } else if (req.user.role === "TEACHER") {
        const teacher = await Teacher.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!teacher) {
            return res.status(200).json(new ApiResponse(200, [], "No teacher profile found"));
        }
        query.teacherId = teacher._id;
        query.applicantType = "TEACHER";
    } else if (req.user.role === "STUDENT") {
        const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!student) {
            return res.status(200).json(new ApiResponse(200, [], "No student profile found"));
        }
        query.studentId = student._id;
        query.applicantType = "STUDENT";
    } else if (req.user.role === "PARENT") {
        const parent = await Parent.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!parent || parent.children.length === 0) {
            return res.status(200).json(new ApiResponse(200, [], "No child profiles found"));
        }
        query.studentId = { $in: parent.children };
        query.applicantType = "STUDENT";
    } else {
        throw new ApiError(403, "You do not have access to leave requests");
    }
    if (status) query.status = status;

    const leaves = await LeaveRequest.find(query).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, leaves, "Leave requests retrieved"));
}));

// Submit leave request
router.post("/leaves", asyncHandler(async (req, res) => {
    const { studentId, leaveType, startDate, endDate, reason, contactPhone } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const trimmedReason = typeof reason === "string" ? reason.trim() : "";
    if (!startDate || !endDate || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end < start || !trimmedReason) {
        throw new ApiError(400, "Start date, end date, and reason are required");
    }

    const leaveData = {
        schoolId: req.user.schoolId,
        leaveType: typeof leaveType === "string" && leaveType.trim() ? leaveType.trim() : "Casual Leave",
        startDate: start,
        endDate: end,
        durationDays: Math.floor((Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000) + 1,
        reason: trimmedReason,
        contactPhone: typeof contactPhone === "string" ? contactPhone.trim() : ""
    };

    if (req.user.role === "TEACHER") {
        const teacher = await Teacher.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!teacher) throw new ApiError(404, "Teacher profile not found");
        Object.assign(leaveData, {
            applicantType: "TEACHER",
            teacherId: teacher._id,
            applicantName: teacher.name,
            teacherName: teacher.name,
            department: teacher.department
        });
    } else if (req.user.role === "STUDENT") {
        const student = await Student.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        if (!student) throw new ApiError(404, "Student profile not found");
        Object.assign(leaveData, {
            applicantType: "STUDENT",
            studentId: student._id,
            applicantName: student.name,
            studentName: student.name,
            admissionNo: student.admissionNumber,
            classSection: `${student.className} ${student.section}`
        });
    } else if (req.user.role === "PARENT") {
        if (!studentId) throw new ApiError(400, "Select a linked child for the leave request");
        const parent = await Parent.findOne({ userId: req.user._id, schoolId: req.user.schoolId });
        const isLinkedChild = parent?.children.some(childId => childId.toString() === studentId.toString());
        if (!isLinkedChild) throw new ApiError(403, "You can only request leave for your linked child");
        const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
        if (!student) throw new ApiError(404, "Student profile not found");
        Object.assign(leaveData, {
            applicantType: "STUDENT",
            studentId: student._id,
            applicantName: student.name,
            studentName: student.name,
            admissionNo: student.admissionNumber,
            classSection: `${student.className} ${student.section}`
        });
    } else {
        throw new ApiError(403, "Only teachers, students, or parents can submit leave requests");
    }

    const leave = await LeaveRequest.create(leaveData);

    res.status(201).json(new ApiResponse(201, leave, "Leave request submitted successfully"));
}));

// Update leave request status (Approve/Reject)
router.patch("/leaves/:leaveId/status", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN"]), asyncHandler(async (req, res) => {
    const { leaveId } = req.params;
    const { status, remarks } = req.body;

    if (!status || !["PENDING", "APPROVED", "REJECTED"].includes(status)) {
        throw new ApiError(400, "Invalid status choice");
    }

    const update = { status };
    if (remarks) update.remarks = remarks;
    update.approvedBy = req.user.name;
    update.approvedOn = new Date();

    const leave = await LeaveRequest.findOneAndUpdate(
        { _id: leaveId, schoolId: req.user.schoolId },
        update,
        { new: true }
    );

    if (!leave) throw new ApiError(404, "Leave request not found");

    res.status(200).json(new ApiResponse(200, leave, `Leave request ${status.toLowerCase()} successfully`));
}));

export default router;
