import { Router } from "express";
import { AuditLog } from "../models/AuditLog.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
const auditRoles = ["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER", "SUPER_ADMIN"];
router.use(verifyJWT);
router.use(checkRole(auditRoles));

// Get audit logs
router.get("/", asyncHandler(async (req, res) => {
    const { role } = req.query;
    const query = { schoolId: req.user.schoolId };

    if (role) {
        query.actorRole = role;
    }

    const logs = await AuditLog.find(query).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, logs, "Audit logs retrieved successfully"));
}));

// Create audit log
router.post("/", asyncHandler(async (req, res) => {
    const { actionEvent } = req.body;
    if (!actionEvent) throw new ApiError(400, "Action event details required");

    const log = await AuditLog.create({
        schoolId: req.user.schoolId,
        userId: req.user._id,
        actorName: req.user.name,
        actorRole: req.user.role,
        actionEvent,
        ipAddress: req.ip || "127.0.0.1"
    });

    res.status(201).json(new ApiResponse(201, log, "Audit log recorded"));
}));

export default router;
