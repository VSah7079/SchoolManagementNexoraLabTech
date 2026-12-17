import { Router } from "express";
import mongoose from "mongoose";
import { Student } from "../models/Student.js";
import { TransportAssignment } from "../models/TransportAssignment.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
const staffRoles = ["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"];
const assignmentFields = ["routeName", "vehicleNumber", "pickupStop", "dropoffStop", "pickupTime", "dropoffTime"];
const statusTransitions = {
    SCHEDULED: ["ON_THE_WAY", "CANCELLED"],
    ON_THE_WAY: ["PICKED_UP", "DELAYED", "CANCELLED"],
    DELAYED: ["ON_THE_WAY", "PICKED_UP", "CANCELLED"],
    PICKED_UP: ["DROPPED_OFF"],
    DROPPED_OFF: ["SCHEDULED"],
    CANCELLED: ["SCHEDULED"]
};
router.use(verifyJWT);

const getSchoolId = (req) => {
    const schoolId = req.user.schoolId;
    if (!schoolId || !mongoose.isValidObjectId(schoolId)) {
        throw new ApiError(400, "A valid school tenant is required");
    }
    return schoolId;
};

const validateAssignmentFields = (body, required = true) => {
    for (const field of assignmentFields) {
        if (required && (typeof body[field] !== "string" || !body[field].trim())) {
            throw new ApiError(400, `${field} is required`);
        }
        if (!required && body[field] !== undefined && (typeof body[field] !== "string" || !body[field].trim())) {
            throw new ApiError(400, `${field} must be a non-empty string`);
        }
    }
};

router.get("/me", asyncHandler(async (req, res) => {
    if (req.user.role !== "STUDENT") throw new ApiError(403, "Only students can view their transport assignment");
    const schoolId = getSchoolId(req);
    const student = await Student.findOne({ userId: req.user._id, schoolId }).select("_id");
    if (!student) throw new ApiError(404, "Student profile not found for this user");
    const assignment = await TransportAssignment.findOne({ studentId: student._id, schoolId }).lean();
    res.status(200).json(new ApiResponse(200, assignment, "Transport assignment retrieved successfully"));
}));

router.get("/assignments", checkRole(staffRoles), asyncHandler(async (req, res) => {
    const assignments = await TransportAssignment.find({ schoolId: getSchoolId(req) })
        .populate("studentId", "name admissionNumber className section")
        .sort({ createdAt: -1 })
        .lean();
    res.status(200).json(new ApiResponse(200, assignments, "Transport assignments retrieved successfully"));
}));

router.post("/assignments", checkRole(staffRoles), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { studentId } = req.body;
    if (!mongoose.isValidObjectId(studentId)) throw new ApiError(400, "A valid studentId is required");
    validateAssignmentFields(req.body);

    const student = await Student.findOne({ _id: studentId, schoolId });
    if (!student) throw new ApiError(404, "Student record not found");
    const existing = await TransportAssignment.findOne({ schoolId, studentId });
    if (existing) throw new ApiError(409, "Student already has a transport assignment");

    const assignment = await TransportAssignment.create({
        schoolId,
        studentId,
        ...Object.fromEntries(assignmentFields.map((field) => [field, req.body[field]]))
    });
    res.status(201).json(new ApiResponse(201, assignment, "Transport assignment created successfully"));
}));

router.patch("/assignments/:id", checkRole(staffRoles), asyncHandler(async (req, res) => {
    const schoolId = getSchoolId(req);
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid assignment id");

    const assignment = await TransportAssignment.findOne({ _id: id, schoolId });
    if (!assignment) throw new ApiError(404, "Transport assignment not found");
    const updates = {};
    for (const field of assignmentFields) {
        if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    validateAssignmentFields(updates, false);

    if (req.body.status !== undefined) {
        const nextStatus = req.body.status;
        if (!Object.prototype.hasOwnProperty.call(statusTransitions, nextStatus)) {
            throw new ApiError(400, "Invalid transport status");
        }
        if (!statusTransitions[assignment.status].includes(nextStatus)) {
            throw new ApiError(409, `Transport status cannot transition from ${assignment.status} to ${nextStatus}`);
        }
        updates.status = nextStatus;
        updates.statusUpdatedAt = new Date();
    }
    if (req.body.estimatedArrival !== undefined) {
        const eta = req.body.estimatedArrival;
        if (eta !== null && (typeof eta !== "string" || !eta.trim())) {
            throw new ApiError(400, "estimatedArrival must be a non-empty string or null");
        }
        updates.estimatedArrival = eta;
    }
    if (Object.keys(updates).length === 0) throw new ApiError(400, "At least one assignment field is required");

    const filter = { _id: id, schoolId };
    if (req.body.status !== undefined) filter.status = assignment.status;
    const updatedAssignment = await TransportAssignment.findOneAndUpdate(
        filter,
        { $set: updates },
        { new: true, runValidators: true }
    );
    if (!updatedAssignment) throw new ApiError(409, "Transport assignment changed before it could be updated");
    res.status(200).json(new ApiResponse(200, updatedAssignment, "Transport assignment updated successfully"));
}));

export default router;
