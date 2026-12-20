import { Router } from "express";
import mongoose from "mongoose";
import { Certificate } from "../models/Certificate.js";
import { Student } from "../models/Student.js";
import { Parent } from "../models/Parent.js";
import { AuditLog } from "../models/AuditLog.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
const managementRoles = ["DIRECTOR", "PRINCIPAL", "ADMIN"];
const staffRoles = [...managementRoles, "TEACHER"];
const validTypes = ["BONAFIDE", "CHARACTER", "TRANSFER", "FEE_CLEARANCE", "MERIT"];

router.use(verifyJWT);

const getSchoolId = (req) => {
    const schoolId = req.user.schoolId;
    if (!schoolId || !mongoose.isValidObjectId(schoolId)) {
        throw new ApiError(400, "A valid school tenant is required");
    }
    return schoolId;
};

const generateCertificateNumber = async (schoolId) => {
    const year = new Date().getFullYear();
    const count = await Certificate.countDocuments({
        schoolId,
        certificateNumber: { $exists: true, $ne: null }
    });
    const suffix = String(count + 1).padStart(4, "0");
    const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
    return `CERT-${year}-${suffix}-${rand}`;
};

router.get("/", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const query = { schoolId };

    if (req.user.role === "STUDENT") {
        const student = await Student.findOne({ userId: req.user._id, schoolId }).select("_id");
        if (!student) throw new ApiError(404, "Student profile not found");
        query.studentId = student._id;
    } else if (req.user.role === "PARENT") {
        const parent = await Parent.findOne({ userId: req.user._id, schoolId }).select("children");
        if (!parent) throw new ApiError(404, "Parent profile not found");
        const children = Array.isArray(parent.children) ? parent.children : [];
        if (children.length === 0) {
            return res.status(200).json(new ApiResponse(200, [], "No certificates found"));
        }
        const requestedStudentId = typeof req.query.studentId === "string" ? req.query.studentId.trim() : "";
        if (requestedStudentId) {
            const owns = children.some((c) => String(c) === requestedStudentId);
            if (!owns) throw new ApiError(403, "Not authorized for the requested student");
            query.studentId = requestedStudentId;
        } else {
            query.studentId = { $in: children };
        }
    } else if (!staffRoles.includes(req.user.role)) {
        throw new ApiError(403, "Access denied");
    } else if (typeof req.query.studentId === "string" && mongoose.isValidObjectId(req.query.studentId)) {
        query.studentId = req.query.studentId;
    }

    if (typeof req.query.status === "string" && ["PENDING", "ISSUED", "REJECTED"].includes(req.query.status.toUpperCase())) {
        query.status = req.query.status.toUpperCase();
    }

    const certificates = await Certificate.find(query)
        .populate("studentId", "name admissionNumber className section fatherName motherName dateOfBirth rollNumber")
        .sort({ createdAt: -1 })
        .lean();

    res.status(200).json(new ApiResponse(200, certificates, "Certificates retrieved successfully"));
}));

router.post("/", asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const type = typeof req.body.type === "string" ? req.body.type.trim().toUpperCase() : "";
    const purpose = typeof req.body.purpose === "string" ? req.body.purpose.trim() : "";
    const urgent = Boolean(req.body.urgent);

    if (!validTypes.includes(type)) {
        throw new ApiError(400, "Valid certificate type is required (BONAFIDE, CHARACTER, TRANSFER, FEE_CLEARANCE, MERIT)");
    }
    if (!purpose) {
        throw new ApiError(400, "Purpose is required");
    }

    let studentId = null;
    if (req.user.role === "STUDENT") {
        const student = await Student.findOne({ userId: req.user._id, schoolId }).select("_id");
        if (!student) throw new ApiError(404, "Student profile not found");
        studentId = student._id;
    } else if (req.user.role === "PARENT") {
        const parent = await Parent.findOne({ userId: req.user._id, schoolId }).select("children");
        if (!parent) throw new ApiError(404, "Parent profile not found");
        const children = Array.isArray(parent.children) ? parent.children : [];
        const requestedId = typeof req.body.studentId === "string" ? req.body.studentId.trim() : "";
        if (requestedId) {
            const owns = children.some((c) => String(c) === requestedId);
            if (!owns) throw new ApiError(403, "Not authorized for the requested student");
            studentId = requestedId;
        } else if (children.length > 0) {
            studentId = children[0];
        } else {
            throw new ApiError(400, "No linked student found");
        }
    } else if (managementRoles.includes(req.user.role)) {
        const requestedId = typeof req.body.studentId === "string" ? req.body.studentId.trim() : "";
        if (!mongoose.isValidObjectId(requestedId)) {
            throw new ApiError(400, "Valid studentId is required");
        }
        const student = await Student.findOne({ _id: requestedId, schoolId }).select("_id");
        if (!student) throw new ApiError(404, "Student record not found");
        studentId = student._id;
    } else {
        throw new ApiError(403, "Only students, parents, or school management can request certificates");
    }

    const autoIssue = managementRoles.includes(req.user.role) && req.body.autoIssue !== false;
    const payload = {
        schoolId,
        studentId,
        requestedBy: req.user._id,
        type,
        purpose,
        urgent,
        status: autoIssue ? "ISSUED" : "PENDING",
        remarks: typeof req.body.remarks === "string" ? req.body.remarks.trim() : ""
    };

    if (autoIssue) {
        payload.certificateNumber = await generateCertificateNumber(schoolId);
        payload.issuedBy = req.user.name;
        payload.issuedAt = new Date();
    }

    const created = await Certificate.create(payload);
    const populated = await Certificate.findById(created._id)
        .populate("studentId", "name admissionNumber className section fatherName motherName dateOfBirth rollNumber")
        .lean();

    if (autoIssue) {
        await AuditLog.create({
            schoolId,
            userId: req.user._id,
            actorName: req.user.name,
            actorRole: req.user.role,
            actionEvent: `Issued ${type} certificate (${payload.certificateNumber}) for ${populated?.studentId?.name || "student"}`,
            ipAddress: req.ip || "127.0.0.1"
        });
    }

    res.status(201).json(new ApiResponse(201, populated, autoIssue ? "Certificate issued successfully" : "Certificate request submitted"));
}));

router.patch("/:id/status", checkRole(managementRoles), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid certificate id");

    const nextStatus = typeof req.body.status === "string" ? req.body.status.trim().toUpperCase() : "";
    if (!["ISSUED", "REJECTED"].includes(nextStatus)) {
        throw new ApiError(400, "Status must be ISSUED or REJECTED");
    }

    const existing = await Certificate.findOne({ _id: id, schoolId });
    if (!existing) throw new ApiError(404, "Certificate not found");

    existing.status = nextStatus;
    if (typeof req.body.remarks === "string") {
        existing.remarks = req.body.remarks.trim();
    }
    if (nextStatus === "ISSUED") {
        if (!existing.certificateNumber) {
            existing.certificateNumber = await generateCertificateNumber(schoolId);
        }
        existing.issuedBy = req.user.name;
        existing.issuedAt = new Date();
    }

    await existing.save();
    const updated = await Certificate.findById(existing._id)
        .populate("studentId", "name admissionNumber className section fatherName motherName dateOfBirth rollNumber")
        .lean();

    await AuditLog.create({
        schoolId,
        userId: req.user._id,
        actorName: req.user.name,
        actorRole: req.user.role,
        actionEvent: `${nextStatus === "ISSUED" ? "Approved & issued" : "Rejected"} ${existing.type} certificate for ${updated?.studentId?.name || "student"}`,
        ipAddress: req.ip || "127.0.0.1"
    });

    res.status(200).json(new ApiResponse(200, updated, `Certificate ${nextStatus.toLowerCase()} successfully`));
}));

export default router;
