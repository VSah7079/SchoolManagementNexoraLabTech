import { Router } from "express";
import { School } from "../models/School.js";
import { Fee } from "../models/Fee.js";
import { LibraryLoan } from "../models/LibraryLoan.js";
import { LeaveRequest } from "../models/LeaveRequest.js";
import { Notification } from "../models/Notification.js";
import { AuditLog } from "../models/AuditLog.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isSmtpConfigured } from "../services/email.service.js";
import {
    getSchoolAutomationSettings,
    runSchoolAutomations,
    todayUtcDateStr
} from "../services/automation.service.js";

const router = Router();
router.use(verifyJWT);

router.get("/settings", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN"]), asyncHandler(async (req, res) => {
    const school = await School.findById(req.user.schoolId).lean();
    if (!school) throw new ApiError(404, "School not found");

    const settings = getSchoolAutomationSettings(school);
    const now = new Date();
    const upcomingCutoff = new Date(now);
    upcomingCutoff.setUTCDate(upcomingCutoff.getUTCDate() + Number(settings.feeReminderDaysBefore ?? 3));
    const dayStart = new Date(`${todayUtcDateStr()}T00:00:00.000Z`);

    const [
        overdueFeesCount,
        upcomingFeesCount,
        overdueLoansCount,
        pendingLeavesCount,
        absenteeAlertsToday,
        recentLogs
    ] = await Promise.all([
        Fee.countDocuments({ schoolId: req.user.schoolId, status: { $ne: "PAID" }, dueDate: { $lt: now } }),
        Fee.countDocuments({ schoolId: req.user.schoolId, status: { $ne: "PAID" }, dueDate: { $gte: now, $lte: upcomingCutoff } }),
        LibraryLoan.countDocuments({ schoolId: req.user.schoolId, status: "ISSUED", dueAt: { $ne: null, $lt: now } }),
        LeaveRequest.countDocuments({ schoolId: req.user.schoolId, status: "PENDING" }),
        Notification.countDocuments({ schoolId: req.user.schoolId, type: "LOW_ATTENDANCE", createdAt: { $gte: dayStart } }),
        AuditLog.find({ schoolId: req.user.schoolId, actionEvent: { $regex: /^AUTOMATION_/ } })
            .sort({ createdAt: -1 })
            .limit(8)
            .lean()
    ]);

    res.status(200).json(new ApiResponse(200, {
        settings,
        summary: {
            overdueFeesCount,
            upcomingFeesCount,
            overdueLoansCount,
            pendingLeavesCount,
            absenteeAlertsToday,
            whatsappConfigured: Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
            smtpConfigured: isSmtpConfigured()
        },
        recentLogs
    }, "Automation settings retrieved"));
}));

router.put("/settings", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const school = await School.findById(req.user.schoolId);
    if (!school) throw new ApiError(404, "School not found");

    const current = getSchoolAutomationSettings(school);
    const body = req.body || {};

    const updated = {
        ...current,
        ...(typeof body.absenteeAlertsEnabled === "boolean" && { absenteeAlertsEnabled: body.absenteeAlertsEnabled }),
        ...(typeof body.absenteeWhatsAppEnabled === "boolean" && { absenteeWhatsAppEnabled: body.absenteeWhatsAppEnabled }),
        ...(typeof body.feeReminderEnabled === "boolean" && { feeReminderEnabled: body.feeReminderEnabled }),
        ...(body.feeReminderDaysBefore !== undefined && {
            feeReminderDaysBefore: Math.max(0, Math.min(30, Number(body.feeReminderDaysBefore) || 0))
        }),
        ...(typeof body.libraryOverdueAlertEnabled === "boolean" && { libraryOverdueAlertEnabled: body.libraryOverdueAlertEnabled }),
        ...(typeof body.dailyDigestEnabled === "boolean" && { dailyDigestEnabled: body.dailyDigestEnabled }),
        ...(typeof body.subscriptionWatchdogEnabled === "boolean" && { subscriptionWatchdogEnabled: body.subscriptionWatchdogEnabled })
    };

    school.automationSettings = updated;
    await school.save();

    await AuditLog.create({
        schoolId: req.user.schoolId,
        userId: req.user._id,
        actorName: req.user.name || "Director",
        actorRole: req.user.role,
        actionEvent: "AUTOMATION_SETTINGS_UPDATED",
        ipAddress: req.ip || "0.0.0.0"
    }).catch(() => {});

    res.status(200).json(new ApiResponse(200, updated, "Automation settings saved"));
}));

router.post("/run-now", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const scope = String(req.body?.scope || "ALL").toUpperCase();
    if (!["ALL", "FEE_REMINDERS", "LIBRARY_OVERDUE", "DAILY_DIGEST"].includes(scope)) {
        throw new ApiError(400, "Invalid automation scope");
    }

    const result = await runSchoolAutomations(req.user.schoolId, {
        scope,
        force: true,
        actor: req.user,
        ipAddress: req.ip || "0.0.0.0"
    });
    if (!result) throw new ApiError(404, "School not found");

    res.status(200).json(new ApiResponse(200, result, "Automation cycle executed successfully"));
}));

export default router;
