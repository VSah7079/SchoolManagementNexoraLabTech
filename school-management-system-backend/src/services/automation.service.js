import { School } from "../models/School.js";
import { Student } from "../models/Student.js";
import { Parent } from "../models/Parent.js";
import { Attendance } from "../models/Attendance.js";
import { Fee } from "../models/Fee.js";
import { LibraryLoan } from "../models/LibraryLoan.js";
import { LeaveRequest } from "../models/LeaveRequest.js";
import { Notification } from "../models/Notification.js";
import { AuditLog } from "../models/AuditLog.js";
import { sendWhatsAppText } from "./whatsapp.service.js";

const DEFAULT_AUTOMATION_SETTINGS = {
    absenteeAlertsEnabled: true,
    absenteeWhatsAppEnabled: false,
    feeReminderEnabled: true,
    feeReminderDaysBefore: 3,
    libraryOverdueAlertEnabled: true,
    dailyDigestEnabled: true,
    subscriptionWatchdogEnabled: true,
    lastFeeReminderDate: "",
    lastLibraryAlertDate: "",
    lastDigestDate: "",
    lastRunSummary: null
};

let schedulerInterval = null;
let startupTimeout = null;
let cycleRunning = false;

export const todayUtcDateStr = (date = new Date()) => date.toISOString().split("T")[0];

export const getSchoolAutomationSettings = (school) => {
    const raw = school?.automationSettings || {};
    return {
        ...DEFAULT_AUTOMATION_SETTINGS,
        ...raw
    };
};

const isWhatsAppConfigured = () => Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
);

const buildRecipientUserIds = (student, parents) => {
    const ids = new Set();
    if (student?.userId) ids.add(String(student.userId));
    for (const parent of parents) {
        if (parent?.userId) ids.add(String(parent.userId));
    }
    return [...ids];
};

const dispatchNotificationsAndWhatsApp = async ({
    schoolId,
    student,
    parents,
    title,
    message,
    type,
    priority,
    link,
    sendWhatsApp = false
}) => {
    const recipientIds = buildRecipientUserIds(student, parents);
    let notificationsCreated = 0;

    if (recipientIds.length > 0) {
        const docs = recipientIds.map((recipientId) => ({
            schoolId,
            recipientId,
            recipientRole: "USER",
            title,
            message,
            type,
            priority,
            link
        }));
        await Notification.insertMany(docs);
        notificationsCreated = docs.length;
    } else {
        await Notification.create({
            schoolId,
            recipientRole: "PARENT",
            title,
            message,
            type,
            priority,
            link
        });
        notificationsCreated = 1;
    }

    let whatsappSent = 0;
    if (sendWhatsApp && isWhatsAppConfigured()) {
        const phones = new Set();
        for (const parent of parents) {
            if (parent?.phone) phones.add(String(parent.phone).trim());
        }
        if (phones.size === 0 && student?.phone) {
            phones.add(String(student.phone).trim());
        }
        for (const phone of phones) {
            try {
                await sendWhatsAppText(phone, `${title}\n\n${message}`);
                whatsappSent += 1;
            } catch (err) {
                console.warn(`Automation WhatsApp skip (${phone}):`, err.message);
            }
        }
    }

    return { notificationsCreated, whatsappSent };
};

export const dispatchAbsenteeAlertsForEntries = async ({ schoolId, dateStr, entries }) => {
    const absentIds = [...new Set(
        (entries || [])
            .filter((entry) => String(entry?.status || "").toUpperCase() === "ABSENT" && entry?.studentId)
            .map((entry) => String(entry.studentId))
    )];

    if (absentIds.length === 0) {
        return { alertsSent: 0, whatsappSent: 0 };
    }

    const school = await School.findById(schoolId).lean();
    if (!school) return { alertsSent: 0, whatsappSent: 0 };

    const settings = getSchoolAutomationSettings(school);
    if (!settings.absenteeAlertsEnabled) {
        return { alertsSent: 0, whatsappSent: 0 };
    }

    const [students, parents] = await Promise.all([
        Student.find({ _id: { $in: absentIds }, schoolId }).lean(),
        Parent.find({ schoolId, children: { $in: absentIds } }).lean()
    ]);

    const dayStart = new Date(`${todayUtcDateStr()}T00:00:00.000Z`);
    const existingToday = await Notification.find({
        schoolId,
        type: "LOW_ATTENDANCE",
        link: "/academics/my-attendance",
        createdAt: { $gte: dayStart }
    }).select("message").lean();
    const alreadyAlerted = new Set(existingToday.map((n) => n.message));

    const parentsByStudent = new Map();
    for (const parent of parents) {
        for (const childId of parent.children || []) {
            const key = String(childId);
            if (!parentsByStudent.has(key)) parentsByStudent.set(key, []);
            parentsByStudent.get(key).push(parent);
        }
    }

    let alertsSent = 0;
    let whatsappSent = 0;

    for (const student of students) {
        const classLabel = [student.className, student.section].filter(Boolean).join(" ");
        const title = `Absent Alert • ${student.name}`;
        const message = `${student.name} (${student.admissionNumber}${classLabel ? ` • ${classLabel}` : ""}) was marked ABSENT on ${dateStr}.`;

        if (alreadyAlerted.has(message)) continue;

        const linkedParents = parentsByStudent.get(String(student._id)) || [];
        const res = await dispatchNotificationsAndWhatsApp({
            schoolId,
            student,
            parents: linkedParents,
            title,
            message,
            type: "LOW_ATTENDANCE",
            priority: "HIGH",
            link: "/academics/my-attendance",
            sendWhatsApp: settings.absenteeWhatsAppEnabled
        });
        alertsSent += res.notificationsCreated;
        whatsappSent += res.whatsappSent;
    }

    return { alertsSent, whatsappSent };
};

export const runFeeDueRemindersForSchool = async (school, { force = false } = {}) => {
    const settings = getSchoolAutomationSettings(school);
    const todayStr = todayUtcDateStr();

    if (!force && (!settings.feeReminderEnabled || settings.lastFeeReminderDate === todayStr)) {
        return { skipped: true, feeRemindersSent: 0 };
    }

    const daysBefore = Math.max(0, Math.min(30, Number(settings.feeReminderDaysBefore ?? 3)));
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() + daysBefore);
    cutoff.setUTCHours(23, 59, 59, 999);

    const fees = await Fee.find({
        schoolId: school._id,
        status: { $ne: "PAID" },
        dueDate: { $lte: cutoff }
    }).populate("studentId").lean();

    if (fees.length === 0) {
        await School.updateOne(
            { _id: school._id },
            { $set: { "automationSettings.lastFeeReminderDate": todayStr } }
        );
        return { skipped: false, feeRemindersSent: 0 };
    }

    const studentIds = fees.map((f) => f.studentId?._id).filter(Boolean);
    const parents = await Parent.find({
        schoolId: school._id,
        children: { $in: studentIds }
    }).lean();

    const parentsByStudent = new Map();
    for (const parent of parents) {
        for (const childId of parent.children || []) {
            const key = String(childId);
            if (!parentsByStudent.has(key)) parentsByStudent.set(key, []);
            parentsByStudent.get(key).push(parent);
        }
    }

    const now = new Date();
    let feeRemindersSent = 0;
    for (const fee of fees) {
        const student = fee.studentId;
        if (!student) continue;
        const balance = Math.max(0, Number(fee.amount || 0) - Number(fee.paidAmount || 0));
        if (balance <= 0) continue;

        const isOverdue = new Date(fee.dueDate) < now;
        const dueLabel = new Date(fee.dueDate).toISOString().split("T")[0];
        const title = isOverdue
            ? `Overdue Fee Reminder • ${fee.title}`
            : `Upcoming Fee Due • ${fee.title}`;
        const message = `${student.name}: ₹${balance.toLocaleString("en-IN")} is ${isOverdue ? "overdue" : "due"} on ${dueLabel}. Pay conveniently via the Nexora portal.`;

        const res = await dispatchNotificationsAndWhatsApp({
            schoolId: school._id,
            student,
            parents: parentsByStudent.get(String(student._id)) || [],
            title,
            message,
            type: "FEE_OVERDUE",
            priority: isOverdue ? "HIGH" : "MEDIUM",
            link: "/finance/pay-fees",
            sendWhatsApp: false
        });
        feeRemindersSent += res.notificationsCreated;
    }

    await School.updateOne(
        { _id: school._id },
        { $set: { "automationSettings.lastFeeReminderDate": todayStr } }
    );

    return { skipped: false, feeRemindersSent };
};

export const runLibraryOverdueAlertsForSchool = async (school, { force = false } = {}) => {
    const settings = getSchoolAutomationSettings(school);
    const todayStr = todayUtcDateStr();

    if (!force && (!settings.libraryOverdueAlertEnabled || settings.lastLibraryAlertDate === todayStr)) {
        return { skipped: true, libraryAlertsSent: 0 };
    }

    const overdueLoans = await LibraryLoan.find({
        schoolId: school._id,
        status: "ISSUED",
        dueAt: { $ne: null, $lt: new Date() }
    })
        .populate("bookId", "title")
        .populate("studentId")
        .lean();

    const studentIds = overdueLoans.map((l) => l.studentId?._id).filter(Boolean);
    const parents = studentIds.length
        ? await Parent.find({ schoolId: school._id, children: { $in: studentIds } }).lean()
        : [];
    const parentsByStudent = new Map();
    for (const parent of parents) {
        for (const childId of parent.children || []) {
            const key = String(childId);
            if (!parentsByStudent.has(key)) parentsByStudent.set(key, []);
            parentsByStudent.get(key).push(parent);
        }
    }

    let libraryAlertsSent = 0;
    for (const loan of overdueLoans) {
        const student = loan.studentId;
        if (!student) continue;
        const bookTitle = loan.bookId?.title || "Library Book";
        const dueLabel = new Date(loan.dueAt).toISOString().split("T")[0];
        const res = await dispatchNotificationsAndWhatsApp({
            schoolId: school._id,
            student,
            parents: parentsByStudent.get(String(student._id)) || [],
            title: `Overdue Book Return • ${bookTitle}`,
            message: `${student.name}: "${bookTitle}" was due for return on ${dueLabel}. Please return it to the school library.`,
            type: "ACADEMICS",
            priority: "MEDIUM",
            link: "/library/my-books",
            sendWhatsApp: false
        });
        libraryAlertsSent += res.notificationsCreated;
    }

    await School.updateOne(
        { _id: school._id },
        { $set: { "automationSettings.lastLibraryAlertDate": todayStr } }
    );

    return { skipped: false, libraryAlertsSent };
};

export const runDailyExecutiveDigestForSchool = async (school, { force = false } = {}) => {
    const settings = getSchoolAutomationSettings(school);
    const todayStr = todayUtcDateStr();

    if (!force && (!settings.dailyDigestEnabled || settings.lastDigestDate === todayStr)) {
        return { skipped: true, digestSent: false };
    }

    const dayStart = new Date(`${todayStr}T00:00:00.000Z`);
    const dayEnd = new Date(dayStart.getTime() + 86400000);

    const [activeStudents, todayLogs, unpaidFees, pendingLeaves] = await Promise.all([
        Student.countDocuments({ schoolId: school._id, status: "ACTIVE" }),
        Attendance.find({ schoolId: school._id, date: { $gte: dayStart, $lt: dayEnd } }).select("status").lean(),
        Fee.countDocuments({ schoolId: school._id, status: { $ne: "PAID" } }),
        LeaveRequest.countDocuments({ schoolId: school._id, status: "PENDING" })
    ]);

    const presentCount = todayLogs.filter((l) => l.status === "PRESENT" || l.status === "LATE").length;
    const attendanceRate = todayLogs.length > 0 ? Math.round((presentCount / todayLogs.length) * 100) : 0;

    await Notification.create({
        schoolId: school._id,
        recipientRole: "DIRECTOR",
        title: `Daily Campus Digest (${todayStr})`,
        message: `${activeStudents} active students • ${todayLogs.length ? `${attendanceRate}% attendance marked` : "Attendance pending"} • ${unpaidFees} unpaid fee invoices • ${pendingLeaves} pending leave approvals.`,
        type: "ANNOUNCEMENT",
        priority: "INFO",
        link: "/analytics"
    });

    await School.updateOne(
        { _id: school._id },
        { $set: { "automationSettings.lastDigestDate": todayStr } }
    );

    return { skipped: false, digestSent: true };
};

export const runSubscriptionWatchdogForSchool = async (school) => {
    const settings = getSchoolAutomationSettings(school);
    if (!settings.subscriptionWatchdogEnabled || !school.subscriptionExpiresAt) {
        return { updated: false };
    }

    const now = new Date();
    if (new Date(school.subscriptionExpiresAt) < now && school.subscriptionStatus !== "PAST_DUE") {
        await School.updateOne(
            { _id: school._id },
            { $set: { subscriptionStatus: "PAST_DUE" } }
        );
        await Notification.create({
            schoolId: school._id,
            recipientRole: "DIRECTOR",
            title: "Subscription Renewal Required",
            message: `Your ${school.subscriptionPlan || "school"} subscription expired on ${new Date(school.subscriptionExpiresAt).toISOString().split("T")[0]}. Renew to keep all features uninterrupted.`,
            type: "SYSTEM_UPGRADE",
            priority: "HIGH",
            link: "/settings/subscription"
        });
        return { updated: true };
    }
    return { updated: false };
};

export const runSchoolAutomations = async (schoolOrId, { scope = "ALL", force = false, actor = null, ipAddress = "system" } = {}) => {
    const school = typeof schoolOrId === "object" && schoolOrId?._id
        ? schoolOrId
        : await School.findById(schoolOrId);

    if (!school) return null;

    const results = {
        scope,
        executedAt: new Date().toISOString(),
        feeRemindersSent: 0,
        libraryAlertsSent: 0,
        digestSent: false,
        subscriptionUpdated: false
    };

    if (scope === "ALL" || scope === "FEE_REMINDERS") {
        const feeRes = await runFeeDueRemindersForSchool(school, { force });
        results.feeRemindersSent = feeRes.feeRemindersSent;
    }

    if (scope === "ALL" || scope === "LIBRARY_OVERDUE") {
        const libRes = await runLibraryOverdueAlertsForSchool(school, { force });
        results.libraryAlertsSent = libRes.libraryAlertsSent;
    }

    if (scope === "ALL" || scope === "DAILY_DIGEST") {
        const digestRes = await runDailyExecutiveDigestForSchool(school, { force });
        results.digestSent = digestRes.digestSent;
    }

    if (scope === "ALL") {
        const subRes = await runSubscriptionWatchdogForSchool(school);
        results.subscriptionUpdated = subRes.updated;
    }

    await School.updateOne(
        { _id: school._id },
        { $set: { "automationSettings.lastRunSummary": results } }
    );

    if (actor) {
        try {
            await AuditLog.create({
                schoolId: school._id,
                userId: actor._id,
                actorName: actor.name || "Director",
                actorRole: actor.role || "DIRECTOR",
                actionEvent: `AUTOMATION_RUN_${scope} (fees:${results.feeRemindersSent}, library:${results.libraryAlertsSent})`,
                ipAddress
            });
        } catch (err) {
            console.warn("Could not log automation audit event:", err.message);
        }
    }

    return results;
};

export const runScheduledAutomationsCycle = async () => {
    if (cycleRunning) return;
    cycleRunning = true;
    try {
        const activeSchools = await School.find({ status: "ACTIVE" }).lean();
        for (const school of activeSchools) {
            await runSchoolAutomations(school, { scope: "ALL", force: false });
        }
    } catch (err) {
        console.warn("Scheduled automation cycle error:", err.message);
    } finally {
        cycleRunning = false;
    }
};

export const startAutomationScheduler = () => {
    if (schedulerInterval) return;

    startupTimeout = setTimeout(() => {
        runScheduledAutomationsCycle();
    }, 15 * 1000);
    startupTimeout.unref();

    schedulerInterval = setInterval(() => {
        runScheduledAutomationsCycle();
    }, 30 * 60 * 1000);
    schedulerInterval.unref();

    console.log("School Auto-Pilot Automation Scheduler started (30m cycle).");
};
