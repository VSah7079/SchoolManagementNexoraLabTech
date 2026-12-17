import { Router } from "express";
import { Notice } from "../models/Notice.js";
import { Message } from "../models/Message.js";
import { User } from "../models/User.js";
import { Event } from "../models/Event.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.use(verifyJWT);

router.get("/messages/contacts", asyncHandler(async (req, res) => {
    const role = req.user.role;
    const allowedRoles = role === "STUDENT" || role === "PARENT"
        ? ["DIRECTOR", "PRINCIPAL", "TEACHER"]
        : ["STUDENT", "PARENT"];
    const contacts = await User.find({
        schoolId: req.user.schoolId,
        status: "ACTIVE",
        role: { $in: allowedRoles },
        _id: { $ne: req.user._id }
    }).select("name role").sort({ name: 1 }).limit(200);
    res.status(200).json(new ApiResponse(200, contacts, "Message contacts retrieved"));
}));

router.get("/messages/:contactId", asyncHandler(async (req, res) => {
    const allowedRoles = ["STUDENT", "PARENT"].includes(req.user.role)
        ? ["DIRECTOR", "PRINCIPAL", "TEACHER"]
        : ["STUDENT", "PARENT"];
    const contact = await User.findOne({
        _id: req.params.contactId,
        schoolId: req.user.schoolId,
        status: "ACTIVE",
        role: { $in: allowedRoles }
    });
    if (!contact) throw new ApiError(404, "Message contact not found");

    const messages = await Message.find({
        schoolId: req.user.schoolId,
        $or: [
            { senderId: req.user._id, recipientId: req.params.contactId },
            { senderId: req.params.contactId, recipientId: req.user._id }
        ]
    }).sort({ createdAt: 1 });

    await Message.updateMany(
        { schoolId: req.user.schoolId, senderId: req.params.contactId, recipientId: req.user._id, status: { $ne: "READ" } },
        { status: "READ" }
    );
    res.status(200).json(new ApiResponse(200, messages, "Conversation retrieved"));
}));

router.post("/messages", asyncHandler(async (req, res) => {
    const { recipientId, text, fileUrl, fileName } = req.body;
    if (!recipientId || (!text?.trim() && !fileUrl)) {
        throw new ApiError(400, "Recipient and message content are required");
    }

    const allowedRoles = ["STUDENT", "PARENT"].includes(req.user.role)
        ? ["DIRECTOR", "PRINCIPAL", "TEACHER"]
        : ["STUDENT", "PARENT"];
    const recipient = await User.findOne({
        _id: recipientId,
        schoolId: req.user.schoolId,
        status: "ACTIVE",
        role: { $in: allowedRoles }
    });
    if (!recipient) throw new ApiError(404, "Message recipient not found");

    const message = await Message.create({
        schoolId: req.user.schoolId,
        senderId: req.user._id,
        recipientId,
        text: text?.trim() || "",
        fileUrl: fileUrl || "",
        fileName: fileName || "",
        status: "SENT"
    });
    res.status(201).json(new ApiResponse(201, message, "Message sent"));
}));

router.get("/events", asyncHandler(async (req, res) => {
    const events = await Event.find({ schoolId: req.user.schoolId, status: "PUBLISHED" })
        .select("-registrations")
        .sort({ date: 1 });
    const registeredEvents = await Event.find({
        schoolId: req.user.schoolId,
        _id: { $in: events.map(event => event._id) },
        registrations: req.user._id
    }).select("_id");
    const registeredIds = new Set(registeredEvents.map(event => event._id.toString()));
    const result = events.map(event => ({ ...event.toObject(), joined: registeredIds.has(event._id.toString()) }));
    res.status(200).json(new ApiResponse(200, result, "Events retrieved"));
}));

router.post("/events", checkRole(["DIRECTOR", "PRINCIPAL", "ADMIN", "TEACHER"]), asyncHandler(async (req, res) => {
    const { title, description, date, time, venue, type } = req.body;
    if (!title || !description || !date || !time || !venue || !type) {
        throw new ApiError(400, "Title, description, date, time, venue, and type are required");
    }
    const event = await Event.create({
        schoolId: req.user.schoolId,
        title: title.trim(),
        description: description.trim(),
        date: new Date(date),
        time: time.trim(),
        venue: venue.trim(),
        type: type.toUpperCase()
    });
    res.status(201).json(new ApiResponse(201, event, "Event published"));
}));

router.post("/events/:eventId/register", asyncHandler(async (req, res) => {
    const event = await Event.findOne({ _id: req.params.eventId, schoolId: req.user.schoolId, status: "PUBLISHED" });
    if (!event) throw new ApiError(404, "Event not found");

    const userId = req.user._id.toString();
    const registered = event.registrations.some(id => id.toString() === userId);
    if (registered) {
        event.registrations = event.registrations.filter(id => id.toString() !== userId);
    } else {
        event.registrations.push(req.user._id);
    }
    await event.save();
    res.status(200).json(new ApiResponse(200, { joined: !registered }, registered ? "Event registration cancelled" : "Event registration confirmed"));
}));

// Get notices
router.get("/notices", asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId || req.headers["x-school-id"];
    if (!schoolId) {
        return res.status(200).json(new ApiResponse(200, [], "No school context"));
    }

    let notices = await Notice.find({ schoolId }).sort({ pinned: -1, publishDate: -1 }).lean();

    // Auto-seed default institutional notices if empty
    if (notices.length === 0) {
        const defaultNotices = [
            {
                schoolId,
                noticeNo: "NOT-2026-081",
                title: "Independence Day Celebrations & Flag Hoisting Protocol",
                content: "Independence Day celebrations will be held on 15th August at the main assembly ground. All students, teachers, and staff members are requested to report in immaculate ceremonial uniform by 7:30 AM sharp. Special cultural programs and sweets distribution will follow.",
                audience: "ALL",
                category: "Event",
                priority: "INFO",
                publishedBy: "Director's Secretariat",
                status: "active",
                pinned: true,
                validUntil: new Date(Date.now() + 10 * 86400000)
            },
            {
                schoolId,
                noticeNo: "NOT-2026-082",
                title: "Mandatory Academic Council & Syllabus Review Meeting",
                content: "A mandatory staff meeting is scheduled for 18th August at 3:00 PM in the Main Seminar Auditorium. Agenda includes Term-1 examination progress analysis, syllabus coverage verification, and student remedial action plans.",
                audience: "TEACHERS",
                category: "Administrative",
                priority: "HIGH",
                publishedBy: "Principal's Office",
                status: "active",
                pinned: true,
                validUntil: new Date(Date.now() + 14 * 86400000)
            },
            {
                schoolId,
                noticeNo: "NOT-2026-083",
                title: "Term-1 Comprehensive Examination Datesheet & Guidelines",
                content: "The official datesheet for Term-1 exams (Class 1 to 12) has been published. Exams will commence from 10th September. Admit cards and syllabus blueprints are available for download in the student and parent portal dashboards.",
                audience: "STUDENTS",
                category: "Academic",
                priority: "INFO",
                publishedBy: "Controller of Examinations",
                status: "active",
                pinned: false,
                validUntil: new Date(Date.now() + 30 * 86400000)
            },
            {
                schoolId,
                noticeNo: "NOT-2026-084",
                title: "Parent-Teacher Interaction Session (PTM-2) Schedule",
                content: "Quarterly Parent-Teacher Meeting is scheduled for Saturday, 29th August. Parents can book dedicated 15-minute slots with class teachers and subject educators directly via the parent portal.",
                audience: "PARENTS",
                category: "Academic",
                priority: "INFO",
                publishedBy: "Dean of Student Affairs",
                status: "active",
                pinned: false,
                validUntil: new Date(Date.now() + 20 * 86400000)
            }
        ];

        notices = await Notice.insertMany(defaultNotices);
    }

    res.status(200).json(new ApiResponse(200, notices, "Notices list retrieved"));
}));

// Create notice
router.post("/notices", checkRole(["DIRECTOR", "PRINCIPAL", "TEACHER"]), asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId || req.headers["x-school-id"];
    const { title, content, audience, category, priority, validUntil, pinned } = req.body;

    if (!title || !content) {
        throw new ApiError(400, "Notice title and content are required");
    }

    const noticeNo = `NOT-2026-${Math.floor(100 + Math.random() * 900)}`;

    const notice = await Notice.create({
        schoolId,
        noticeNo,
        title: title.trim(),
        content: content.trim(),
        audience: (audience || "ALL").toUpperCase(),
        category: category || "Academic",
        priority: (priority || "INFO").toUpperCase(),
        publishedBy: req.user.name || "Director's Office",
        status: "active",
        pinned: !!pinned,
        validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 14 * 86400000)
    });

    res.status(201).json(new ApiResponse(201, notice, "Notice published successfully"));
}));

// Delete notice
router.delete("/notices/:id", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId || req.headers["x-school-id"];
    const notice = await Notice.findOneAndDelete({ _id: req.params.id, schoolId });

    if (!notice) {
        throw new ApiError(404, "Notice circular not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Notice circular deleted successfully"));
}));

// Pin/Unpin notice
router.patch("/notices/:id/pin", checkRole(["DIRECTOR", "PRINCIPAL"]), asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId || req.headers["x-school-id"];
    const notice = await Notice.findOne({ _id: req.params.id, schoolId });

    if (!notice) {
        throw new ApiError(404, "Notice not found");
    }

    notice.pinned = !notice.pinned;
    await notice.save();

    res.status(200).json(new ApiResponse(200, notice, `Notice ${notice.pinned ? "pinned to top" : "unpinned"}`));
}));

// Simulate transport alerts (delays or emergency SOS broadcasts)
router.post("/transport-alert", asyncHandler(async (req, res) => {
    const schoolId = req.user.schoolId || req.headers["x-school-id"];
    const { routeId, alertType, message } = req.body;

    if (!alertType || !message) {
        throw new ApiError(400, "Alert type and alert message are required");
    }

    // Publish high-priority safety alert to the communication feed
    const notice = await Notice.create({
        schoolId,
        noticeNo: `SOS-${Date.now().toString().slice(-4)}`,
        title: alertType === "EMERGENCY" ? `🚨 EMERGENCY SOS: Route ${routeId || "4"}` : `⚠️ Transport Delay: Route ${routeId || "4"}`,
        content: message,
        audience: "ALL",
        category: "Event",
        priority: alertType === "EMERGENCY" ? "HIGH" : "WARNING",
        publishedBy: "Campus Dispatch Controller",
        pinned: true
    });

    res.status(201).json(new ApiResponse(201, {
        broadcastSent: true,
        notice,
        messageText: message
    }, "Transport safety notice broadcasted successfully"));
}));

export default router;
