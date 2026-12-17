import { Router } from "express";
import { Notification } from "../models/Notification.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.use(verifyJWT);

// Get all notifications for current user/role/school
router.get("/", asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId;
    if (!schoolId) {
        return res.status(200).json(new ApiResponse(200, [], "No school associated with user"));
    }

    const query = {
        schoolId,
        $or: [
            { recipientId: req.user._id },
            { recipientRole: "ALL" },
            { recipientRole: req.user.role },
            { recipientRole: { $exists: false } }
        ]
    };

    let notifications = await Notification.find(query).sort({ createdAt: -1 });

    // Seed default notifications if none exist for this school yet
    if (notifications.length === 0) {
        const defaultNotifs = [
            {
                schoolId,
                title: "Faculty Leave Application Pending Sanction",
                message: "Dr. Vikram Kumar (Head of Science / PGT) has submitted a 2-day Medical Casual Leave request. Requires authorization.",
                type: "LEAVE_REQUEST",
                priority: "HIGH",
                link: "/student-services/leave",
                recipientRole: "ALL"
            },
            {
                schoolId,
                title: "Class 9-B Low Cohort Attendance Warning",
                message: "Class 9-B average attendance rate dropped below the 75% threshold this week. Guardian SMS dispatch triggered.",
                type: "LOW_ATTENDANCE",
                priority: "HIGH",
                link: "/students/attendance",
                recipientRole: "ALL"
            },
            {
                schoolId,
                title: "Term-3 Fee Collections Target Reached",
                message: "Term-3 gross collection volume surpassed ₹42.50 Lakhs (85% target threshold) following online UPI reconciliation.",
                type: "FEE_OVERDUE",
                priority: "INFO",
                link: "/finance/fees",
                recipientRole: "ALL"
            },
            {
                schoolId,
                title: "Academic Session 2026-27 Registration Open",
                message: "New admission portal is live and accepting applications for Nursery to Class 11.",
                type: "ACADEMICS",
                priority: "INFO",
                link: "/admissions/applications",
                recipientRole: "ALL"
            }
        ];
        notifications = await Notification.insertMany(defaultNotifs);
    }

    res.status(200).json(new ApiResponse(200, notifications, "Notifications retrieved"));
}));

// Create notification
router.post("/", asyncHandler(async (req, res) => {
    const { title, message, type, priority, link, recipientRole, recipientId } = req.body;

    if (!title || !message) {
        throw new ApiError(400, "Title and message are required");
    }

    const notification = await Notification.create({
        schoolId: req.user.schoolId,
        title,
        message,
        type: type || "GENERAL",
        priority: priority || "INFO",
        link: link || "",
        recipientRole: recipientRole || "ALL",
        recipientId: recipientId || undefined
    });

    res.status(201).json(new ApiResponse(201, notification, "Notification created successfully"));
}));

// Mark as read
router.patch("/:notificationId/read", asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, schoolId: req.user.schoolId },
        { read: true },
        { new: true }
    );

    if (!notification) throw new ApiError(404, "Notification not found");

    res.status(200).json(new ApiResponse(200, notification, "Notification marked as read"));
}));

// Mark all as read
router.patch("/read-all", asyncHandler(async (req, res) => {
    await Notification.updateMany(
        { schoolId: req.user.schoolId, read: false },
        { read: true }
    );
    res.status(200).json(new ApiResponse(200, null, "All notifications marked as read"));
}));

// Delete notification
router.delete("/:notificationId", asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndDelete({ _id: notificationId, schoolId: req.user.schoolId });
    if (!notification) throw new ApiError(404, "Notification not found");

    res.status(200).json(new ApiResponse(200, null, "Notification deleted successfully"));
}));

export default router;
