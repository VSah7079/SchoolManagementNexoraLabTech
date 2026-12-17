import { Router } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import { School } from "../models/School.js";
import { User } from "../models/User.js";
import { Student } from "../models/Student.js";
import { Teacher } from "../models/Teacher.js";
import { AcademicYear } from "../models/AcademicYear.js";
import { Plan } from "../models/Plan.js";
import { SubscriptionInvoice } from "../models/SubscriptionInvoice.js";
import { PlatformSetting } from "../models/PlatformSetting.js";
import { verifyJWT, checkRole } from "../middlewares/auth.middleware.js";
import { activateSchoolSubscription } from "../utils/subscriptionHelpers.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

const generateSchoolCredentialsPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let token = "";
    for (let i = 0; i < 6; i++) {
        token += chars[crypto.randomInt(chars.length)];
    }
    return `Nxr@${token}`;
};

// Apply auth protection globally to all super admin routes
router.use(verifyJWT);
router.use(checkRole(["SUPER_ADMIN"]));

// ============================================================================
// 1. PLATFORM OVERVIEW & KPI METRICS
// ============================================================================
router.get("/stats", asyncHandler(async (req, res) => {
    const totalSchools = await School.countDocuments();
    const activeSchools = await School.countDocuments({ status: "ACTIVE" });
    const inactiveSchools = await School.countDocuments({ status: "INACTIVE" });
    const pendingSchoolApprovals = await School.countDocuments({ status: "PENDING_APPROVAL" });

    // Expiry check
    const now = new Date();
    const expiredSchools = await School.countDocuments({
        subscriptionExpiresAt: { $lt: now }
    });
    const trialSchools = await School.countDocuments({
        subscriptionStatus: "TRIAL"
    });

    // Plans breakdown
    const plansAggregation = await School.aggregate([
        { $group: { _id: "$subscriptionPlan", count: { $sum: 1 } } }
    ]);
    const plansMap = { FREE: 0, STANDARD: 0, PREMIUM: 0 };
    plansAggregation.forEach(p => {
        if (p._id) plansMap[p._id] = p.count;
    });

    // Users and cross-tenant student/teacher counts
    const totalUsers = await User.countDocuments();
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();

    // Total revenue & pending purchase approval requests
    const [revenueAggregation, pendingApprovals] = await Promise.all([
        SubscriptionInvoice.aggregate([
            { $match: { status: "PAID" } },
            { $group: { _id: null, totalRevenue: { $sum: "$amount" } } }
        ]),
        SubscriptionInvoice.countDocuments({ status: "PENDING_APPROVAL" })
    ]);
    const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

    // Estimate MRR (Monthly Recurring Revenue) dynamically from Plan catalog
    const allPlans = await Plan.find({}).select("slug priceMonthly").lean();
    const planMonthlyPriceMap = { FREE: 0, STANDARD: 4999, PREMIUM: 9999 };
    allPlans.forEach((p) => {
        if (p.slug) {
            planMonthlyPriceMap[p.slug.toUpperCase()] = Number(p.priceMonthly) || 0;
        }
    });

    const activePaidSchools = await School.find({
        status: "ACTIVE",
        subscriptionPlan: { $ne: "FREE" },
        subscriptionExpiresAt: { $gt: now }
    }).select("subscriptionPlan");

    let estimatedMRR = 0;
    activePaidSchools.forEach((s) => {
        const slug = (s.subscriptionPlan || "FREE").toUpperCase();
        estimatedMRR += planMonthlyPriceMap[slug] ?? 0;
    });

    // Recent 5 school registrations
    const recentSchools = await School.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name code subdomain subscriptionPlan subscriptionStatus status createdAt");

    res.status(200).json(new ApiResponse(200, {
        totalSchools,
        activeSchools,
        inactiveSchools,
        pendingSchoolApprovals,
        expiredSchools,
        trialSchools,
        plans: plansMap,
        totalUsers,
        totalStudents,
        totalTeachers,
        totalRevenue,
        estimatedMRR,
        pendingApprovals,
        recentSchools
    }, "Platform statistics retrieved successfully"));
}));

// ============================================================================
// 2. SCHOOLS / TENANTS MANAGEMENT
// ============================================================================

// List all schools with search and filter
router.get("/schools", asyncHandler(async (req, res) => {
    const { search, status, plan } = req.query;
    const filter = {};

    if (status && status !== "ALL") {
        filter.status = status;
    }

    if (plan && plan !== "ALL") {
        filter.subscriptionPlan = plan;
    }

    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { code: { $regex: search, $options: "i" } },
            { subdomain: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } }
        ];
    }

    const schools = await School.find(filter).sort({ createdAt: -1 }).lean();

    // Enrich schools with studentCount, teacherCount, pendingInvoice, and Director user details
    const enrichedSchools = await Promise.all(
        schools.map(async (school) => {
            const [studentCount, teacherCount, directorUser, pendingInvoice] = await Promise.all([
                Student.countDocuments({ schoolId: school._id }),
                Teacher.countDocuments({ schoolId: school._id }),
                User.findOne({ schoolId: school._id, role: "DIRECTOR" }).select("name email phone status"),
                SubscriptionInvoice.findOne({ schoolId: school._id, status: "PENDING_APPROVAL" }).sort({ createdAt: -1 }).lean()
            ]);
            return {
                ...school,
                subdomain: school.subdomain || "",
                subscriptionPlan: school.subscriptionPlan || "FREE",
                requestedPlan: school.requestedPlan || school.subscriptionPlan || "FREE",
                requestedBillingCycle: school.requestedBillingCycle || "YEARLY",
                subscriptionStatus: school.subscriptionStatus || "TRIAL",
                studentCount,
                teacherCount,
                director: directorUser || null,
                pendingInvoice: pendingInvoice || null
            };
        })
    );

    res.status(200).json(new ApiResponse(200, enrichedSchools, "Schools retrieved successfully"));
}));

// Get single school detailed profile
router.get("/schools/:id", asyncHandler(async (req, res) => {
    const school = await School.findById(req.params.id).lean();
    if (!school) {
        throw new ApiError(404, "School not found");
    }

    const [studentCount, teacherCount, director, academicYears, invoices] = await Promise.all([
        Student.countDocuments({ schoolId: school._id }),
        Teacher.countDocuments({ schoolId: school._id }),
        User.findOne({ schoolId: school._id, role: "DIRECTOR" }).select("-password"),
        AcademicYear.find({ schoolId: school._id }).sort({ createdAt: -1 }),
        SubscriptionInvoice.find({ schoolId: school._id }).sort({ createdAt: -1 }).limit(10)
    ]);

    res.status(200).json(new ApiResponse(200, {
        ...school,
        stats: {
            studentCount,
            teacherCount
        },
        director,
        academicYears,
        invoices
    }, "School details retrieved successfully"));
}));

// Create a School Tenant complete with Director user and AcademicYear
router.post("/schools", asyncHandler(async (req, res) => {
    const {
        name,
        subdomain,
        email,
        phone,
        address,
        subscriptionPlan,
        durationDays,
        adminName,
        adminEmail,
        adminPassword
    } = req.body;

    if (!name || !subdomain || !email || !phone || !address) {
        throw new ApiError(400, "School name, subdomain, email, phone, and address are required");
    }

    const cleanSubdomain = subdomain.trim().toLowerCase();
    const subdomainRegex = /^[a-z0-9-]+$/;
    if (!subdomainRegex.test(cleanSubdomain)) {
        throw new ApiError(400, "Subdomain must contain only lowercase letters, numbers, and hyphens");
    }

    const subdomainExists = await School.findOne({ subdomain: cleanSubdomain });
    if (subdomainExists) {
        throw new ApiError(409, "Subdomain already in use by another school");
    }

    // Check admin email and password before creating school
    const targetAdminEmail = (adminEmail || email).trim().toLowerCase();
    const emailExists = await User.findOne({ email: targetAdminEmail });
    if (emailExists) {
        throw new ApiError(409, `An account with email '${targetAdminEmail}' already exists`);
    }

    if (adminPassword && adminPassword.length < 6) {
        throw new ApiError(400, "Admin password must be at least 6 characters long");
    }

    const code = `SCH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const days = parseInt(durationDays) || 30;
    const selectedPlan = (subscriptionPlan || "FREE").trim().toUpperCase();

    // 1. Create School
    const school = await School.create({
        name: name.trim(),
        code,
        subdomain: cleanSubdomain,
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        subscriptionPlan: selectedPlan,
        subscriptionStatus: selectedPlan === "FREE" ? "TRIAL" : "ACTIVE",
        subscriptionExpiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        settings: {
            themeColor: "#3b82f6",
            logoUrl: "",
            customName: name.trim()
        }
    });

    // 2. Create Director Admin User
    const directorName = adminName ? adminName.trim() : `Admin ${name.trim()}`;
    const directorPassword = adminPassword || "SchoolAdmin@123";

    const user = await User.create({
        schoolId: school._id,
        name: directorName,
        email: targetAdminEmail,
        password: directorPassword,
        role: "DIRECTOR",
        phone: phone.trim(),
        status: "ACTIVE"
    });

    // 3. Seed default Academic Year
    const currentYear = new Date().getFullYear();
    await AcademicYear.create({
        schoolId: school._id,
        name: `${currentYear}-${String(currentYear + 1).slice(-2)}`,
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: "ACTIVE"
    });

    // 4. Create initial subscription invoice record using dynamic Plan catalog pricing
    const planDoc = await Plan.findOne({ slug: selectedPlan }).lean();
    const fallbackMonthly = { FREE: 0, STANDARD: 4999, PREMIUM: 9999 };
    const fallbackYearly = { FREE: 0, STANDARD: 49999, PREMIUM: 99999 };
    const initialPrice = planDoc
        ? (days >= 365 ? Number(planDoc.priceYearly) || 0 : Number(planDoc.priceMonthly) || 0)
        : (days >= 365 ? (fallbackYearly[selectedPlan] || 0) : (fallbackMonthly[selectedPlan] || 0));

    await SubscriptionInvoice.create({
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        schoolId: school._id,
        schoolName: school.name,
        plan: selectedPlan,
        amount: initialPrice,
        currency: "INR",
        billingCycle: days >= 365 ? "YEARLY" : "MONTHLY",
        status: "PAID",
        paymentMethod: "OFFLINE",
        transactionId: `INIT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        periodStart: new Date(),
        periodEnd: school.subscriptionExpiresAt,
        notes: `Initial subscription provisioned by Super Admin (${selectedPlan} Plan)`
    });

    res.status(201).json(new ApiResponse(201, {
        school,
        director: {
            name: user.name,
            email: user.email,
            temporaryPassword: directorPassword
        }
    }, "School tenant created and provisioned successfully with Admin access"));
}));

// Update School details (name, email, phone, address, subdomain, customDomain, settings)
router.put("/schools/:id", asyncHandler(async (req, res) => {
    const { name, email, phone, address, subdomain, customDomain, settings } = req.body;
    const school = await School.findById(req.params.id);

    if (!school) {
        throw new ApiError(404, "School not found");
    }

    if (name) school.name = name.trim();
    if (email) school.email = email.trim();
    if (phone) school.phone = phone.trim();
    if (address) school.address = address.trim();
    if (customDomain !== undefined) school.customDomain = customDomain ? customDomain.trim().toLowerCase() : undefined;

    if (subdomain && subdomain.toLowerCase() !== school.subdomain) {
        const cleanSubdomain = subdomain.trim().toLowerCase();
        const exists = await School.findOne({ subdomain: cleanSubdomain, _id: { $ne: school._id } });
        if (exists) {
            throw new ApiError(409, "Subdomain already taken by another school");
        }
        school.subdomain = cleanSubdomain;
    }

    if (settings) {
        school.settings = {
            ...school.settings,
            ...settings
        };
    }

    await school.save();
    res.status(200).json(new ApiResponse(200, school, "School profile updated successfully"));
}));

// Update School Subscription Details
router.put("/schools/:id/subscription", asyncHandler(async (req, res) => {
    const { subscriptionPlan, subscriptionStatus, durationDays, extendDays } = req.body;
    const school = await School.findById(req.params.id);

    if (!school) {
        throw new ApiError(404, "School not found");
    }

    if (subscriptionPlan) school.subscriptionPlan = subscriptionPlan;
    if (subscriptionStatus) school.subscriptionStatus = subscriptionStatus;

    if (durationDays) {
        school.subscriptionExpiresAt = new Date(Date.now() + parseInt(durationDays) * 24 * 60 * 60 * 1000);
    } else if (extendDays) {
        const currentExpiry = new Date(school.subscriptionExpiresAt);
        const baseDate = currentExpiry > new Date() ? currentExpiry : new Date();
        school.subscriptionExpiresAt = new Date(baseDate.getTime() + parseInt(extendDays) * 24 * 60 * 60 * 1000);
    }

    await school.save();

    // Also record subscription update in invoice ledger if requested
    if (req.body.recordInvoice) {
        const { amount, paymentMethod, transactionId } = req.body;
        await SubscriptionInvoice.create({
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            schoolId: school._id,
            schoolName: school.name,
            plan: school.subscriptionPlan,
            amount: Number(amount) || 0,
            currency: "INR",
            billingCycle: "CUSTOM",
            status: "PAID",
            paymentMethod: paymentMethod || "OFFLINE",
            transactionId: transactionId || `MANUAL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
            periodStart: new Date(),
            periodEnd: school.subscriptionExpiresAt,
            notes: "Manual renewal recorded by Super Admin"
        });
    }

    res.status(200).json(new ApiResponse(200, school, "School subscription updated successfully"));
}));

// Approve Pending School Registration & Generate Official School ID / Credentials
router.put("/schools/:id/approve", asyncHandler(async (req, res) => {
    const {
        planSlug,
        billingCycle,
        customPassword,
        customLoginEmail,
        durationDays,
        approvePendingInvoice = true
    } = req.body || {};

    const school = await School.findById(req.params.id);
    if (!school) {
        throw new ApiError(404, "School registration request not found");
    }

    const pendingInvoice = await SubscriptionInvoice.findOne({
        schoolId: school._id,
        status: "PENDING_APPROVAL"
    }).sort({ createdAt: -1 });

    // Generate official School ID if currently a request placeholder
    let officialCode = school.code;
    if (!officialCode || officialCode.startsWith("REQ-")) {
        for (let attempt = 0; attempt < 5; attempt++) {
            const candidate = `SCH-${crypto.randomInt(100000, 999999)}`;
            const duplicate = await School.findOne({ code: candidate, _id: { $ne: school._id } });
            if (!duplicate) {
                officialCode = candidate;
                break;
            }
        }
    }

    const targetPlan = (planSlug || pendingInvoice?.plan || school.requestedPlan || "FREE").trim().toUpperCase();
    const targetCycle = (billingCycle || pendingInvoice?.billingCycle || school.requestedBillingCycle || "YEARLY").toUpperCase();
    const resolvedDays = Number(durationDays) > 0
        ? Number(durationDays)
        : targetPlan === "FREE"
            ? 14
            : targetCycle === "MONTHLY"
                ? 30
                : 365;

    school.code = officialCode;
    school.status = "ACTIVE";
    school.approvedAt = new Date();
    school.rejectionReason = "";
    school.subscriptionPlan = targetPlan;
    school.subscriptionStatus = targetPlan === "FREE" ? "TRIAL" : "ACTIVE";
    school.subscriptionExpiresAt = new Date(Date.now() + resolvedDays * 24 * 60 * 60 * 1000);
    await school.save();

    if (pendingInvoice && approvePendingInvoice !== false) {
        pendingInvoice.status = "PAID";
        pendingInvoice.paidAt = new Date();
        pendingInvoice.approvedBy = req.user?._id;
        await pendingInvoice.save();
    }

    const directorUser = await User.findOne({ schoolId: school._id, role: "DIRECTOR" });
    if (!directorUser) {
        throw new ApiError(404, "Director user record for this school not found");
    }

    if (customLoginEmail && String(customLoginEmail).trim()) {
        const cleanLoginEmail = String(customLoginEmail).trim().toLowerCase();
        if (cleanLoginEmail !== directorUser.email) {
            const taken = await User.findOne({ email: cleanLoginEmail, _id: { $ne: directorUser._id } });
            if (taken) {
                throw new ApiError(409, "That Director login email is already in use by another account");
            }
            directorUser.email = cleanLoginEmail;
        }
    }

    if (customPassword && String(customPassword).trim().length < 6) {
        throw new ApiError(400, "Custom password must be at least 6 characters long");
    }
    const generatedPassword = customPassword && String(customPassword).trim()
        ? String(customPassword).trim()
        : generateSchoolCredentialsPassword();

    directorUser.password = generatedPassword;
    directorUser.status = "ACTIVE";
    await directorUser.save();

    const existingYear = await AcademicYear.findOne({ schoolId: school._id });
    if (!existingYear) {
        const currentYear = new Date().getFullYear();
        await AcademicYear.create({
            schoolId: school._id,
            name: `${currentYear}-${String(currentYear + 1).slice(-2)}`,
            startDate: new Date(),
            endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            status: "ACTIVE"
        });
    }

    res.status(200).json(new ApiResponse(200, {
        school,
        credentials: {
            schoolName: school.name,
            schoolCode: school.code,
            subdomain: school.subdomain,
            loginEmail: directorUser.email,
            generatedPassword,
            plan: school.subscriptionPlan,
            subscriptionStatus: school.subscriptionStatus,
            expiresAt: school.subscriptionExpiresAt
        }
    }, "School approved and official ID & password generated"));
}));

// Reject Pending School Registration
router.put("/schools/:id/reject", asyncHandler(async (req, res) => {
    const { reason } = req.body || {};
    const school = await School.findById(req.params.id);
    if (!school) {
        throw new ApiError(404, "School not found");
    }

    school.status = "REJECTED";
    school.rejectionReason = String(reason || "Declined during verification").trim();
    await school.save();

    await Promise.all([
        User.updateMany({ schoolId: school._id, role: "DIRECTOR" }, { status: "REJECTED" }),
        SubscriptionInvoice.updateMany(
            { schoolId: school._id, status: "PENDING_APPROVAL" },
            { status: "REJECTED", notes: school.rejectionReason }
        )
    ]);

    res.status(200).json(new ApiResponse(200, school, "School registration request rejected"));
}));

// Update School Active/Inactive Status
router.put("/schools/:id/status", asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!status || !["ACTIVE", "INACTIVE", "REJECTED", "PENDING_APPROVAL"].includes(status)) {
        throw new ApiError(400, "Invalid status value");
    }

    const school = await School.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true }
    );

    if (!school) {
        throw new ApiError(404, "School not found");
    }

    res.status(200).json(new ApiResponse(200, school, `School status updated to ${status}`));
}));

// Reset School Director/Admin Password
router.post("/schools/:id/reset-admin-password", asyncHandler(async (req, res) => {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long");
    }

    const directorUser = await User.findOne({ schoolId: req.params.id, role: "DIRECTOR" });
    if (!directorUser) {
        throw new ApiError(404, "Director account for this school not found");
    }

    directorUser.password = newPassword;
    await directorUser.save();

    res.status(200).json(new ApiResponse(200, { email: directorUser.email }, "Director password has been reset successfully"));
}));

// Delete a School Tenant & Cascading Data
router.delete("/schools/:id", asyncHandler(async (req, res) => {
    const school = await School.findByIdAndDelete(req.params.id);
    if (!school) {
        throw new ApiError(404, "School not found");
    }

    // Cascade delete all school-scoped collections registered in Mongoose
    const scopedModels = Object.values(mongoose.models).filter(
        (model) => model?.schema?.path("schoolId")
    );
    await Promise.all([
        ...scopedModels.map((model) => model.deleteMany({ schoolId: school._id })),
        SubscriptionInvoice.deleteMany({ schoolId: school._id })
    ]);

    res.status(200).json(new ApiResponse(200, null, "School tenant and all associated records deleted permanently"));
}));

// ============================================================================
// 3. SAAS SUBSCRIPTION PLANS MANAGEMENT
// ============================================================================

// List all SaaS plans
router.get("/plans", asyncHandler(async (req, res) => {
    const plans = await Plan.find({}).sort({ priceMonthly: 1 }).lean();

    // Enrich with count of schools using each plan
    const enrichedPlans = await Promise.all(
        plans.map(async (p) => {
            const schoolCount = await School.countDocuments({ subscriptionPlan: p.slug });
            return {
                ...p,
                schoolCount
            };
        })
    );

    res.status(200).json(new ApiResponse(200, enrichedPlans, "Subscription plans retrieved successfully"));
}));

// Create a new SaaS plan
router.post("/plans", asyncHandler(async (req, res) => {
    const { name, slug, description, priceMonthly, priceYearly, currency, maxStudents, maxTeachers, maxStorageGB, features, isPopular } = req.body;

    if (!name || !slug) {
        throw new ApiError(400, "Plan name and slug are required");
    }

    const slugUpper = slug.trim().toUpperCase();
    const exists = await Plan.findOne({ slug: slugUpper });
    if (exists) {
        throw new ApiError(409, `Plan with identifier '${slugUpper}' already exists`);
    }

    const plan = await Plan.create({
        name: name.trim(),
        slug: slugUpper,
        description: description || "",
        priceMonthly: Number(priceMonthly) || 0,
        priceYearly: Number(priceYearly) || 0,
        currency: currency || "INR",
        maxStudents: Number(maxStudents) || 500,
        maxTeachers: Number(maxTeachers) || 50,
        maxStorageGB: Number(maxStorageGB) || 10,
        features: Array.isArray(features) ? features : [],
        isPopular: !!isPopular,
        isActive: true
    });

    res.status(201).json(new ApiResponse(201, plan, "Subscription plan created successfully"));
}));

// Update a SaaS plan
router.put("/plans/:id", asyncHandler(async (req, res) => {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    const { name, description, priceMonthly, priceYearly, maxStudents, maxTeachers, maxStorageGB, features, isPopular, isActive } = req.body;

    if (name) plan.name = name.trim();
    if (description !== undefined) plan.description = description;
    if (priceMonthly !== undefined) plan.priceMonthly = Number(priceMonthly);
    if (priceYearly !== undefined) plan.priceYearly = Number(priceYearly);
    if (maxStudents !== undefined) plan.maxStudents = Number(maxStudents);
    if (maxTeachers !== undefined) plan.maxTeachers = Number(maxTeachers);
    if (maxStorageGB !== undefined) plan.maxStorageGB = Number(maxStorageGB);
    if (Array.isArray(features)) plan.features = features;
    if (isPopular !== undefined) plan.isPopular = !!isPopular;
    if (isActive !== undefined) plan.isActive = !!isActive;

    await plan.save();
    res.status(200).json(new ApiResponse(200, plan, "Subscription plan updated successfully"));
}));

// Delete a SaaS plan (if no active schools are enrolled)
router.delete("/plans/:id", asyncHandler(async (req, res) => {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    const count = await School.countDocuments({ subscriptionPlan: plan.slug });
    if (count > 0) {
        throw new ApiError(400, `Cannot delete plan '${plan.name}' because ${count} school(s) are currently subscribed to it. Deactivate it instead.`);
    }

    await Plan.findByIdAndDelete(req.params.id);
    res.status(200).json(new ApiResponse(200, null, "Subscription plan deleted successfully"));
}));

// ============================================================================
// 4. BILLING & INVOICES (PLATFORM REVENUE LEDGER)
// ============================================================================

// List all subscription invoices
router.get("/invoices", asyncHandler(async (req, res) => {
    const { search, status, schoolId } = req.query;
    const filter = {};

    if (status && status !== "ALL") {
        filter.status = status;
    }

    if (schoolId) {
        filter.schoolId = schoolId;
    }

    if (search) {
        filter.$or = [
            { invoiceNumber: { $regex: search, $options: "i" } },
            { schoolName: { $regex: search, $options: "i" } },
            { transactionId: { $regex: search, $options: "i" } }
        ];
    }

    const invoices = await SubscriptionInvoice.find(filter)
        .sort({ createdAt: -1 })
        .populate("schoolId", "name subdomain code subscriptionPlan subscriptionStatus")
        .populate("requestedBy", "name email");

    res.status(200).json(new ApiResponse(200, invoices, "Subscription invoices retrieved successfully"));
}));

// Record manual offline payment/renewal invoice
router.post("/invoices", asyncHandler(async (req, res) => {
    const { schoolId, plan, amount, billingCycle, paymentMethod, transactionId, periodMonths, notes } = req.body;

    if (!schoolId || amount === undefined || amount === null || Number(amount) < 0) {
        throw new ApiError(400, "School and valid amount are required");
    }

    const school = await School.findById(schoolId);
    if (!school) {
        throw new ApiError(404, "School not found");
    }

    const months = parseInt(periodMonths) || (billingCycle === "YEARLY" ? 12 : 1);
    const startDate = new Date();
    const endDate = new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000);

    const invoice = await SubscriptionInvoice.create({
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        schoolId: school._id,
        schoolName: school.name,
        plan: plan || school.subscriptionPlan,
        amount: Number(amount),
        currency: "INR",
        billingCycle: billingCycle || (months >= 12 ? "YEARLY" : "MONTHLY"),
        status: "PAID",
        paymentMethod: paymentMethod || "OFFLINE",
        transactionId: transactionId || `MANUAL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        periodStart: startDate,
        periodEnd: endDate,
        notes: notes || "Recorded manually by Super Admin"
    });

    // Automatically extend school subscription
    if (plan) school.subscriptionPlan = plan;
    school.subscriptionStatus = "ACTIVE";
    school.subscriptionExpiresAt = endDate;
    await school.save();

    res.status(201).json(new ApiResponse(201, invoice, "Invoice recorded and school subscription renewed successfully"));
}));

// Approve a school's pending subscription / upgrade request and activate plan
router.put("/invoices/:id/approve", asyncHandler(async (req, res) => {
    const invoice = await SubscriptionInvoice.findById(req.params.id);
    if (!invoice) {
        throw new ApiError(404, "Purchase request / invoice not found");
    }

    if (invoice.status === "PAID") {
        throw new ApiError(400, "This invoice has already been approved and marked PAID");
    }

    const months = invoice.periodMonths || (invoice.billingCycle === "YEARLY" ? 12 : 1);
    const school = await activateSchoolSubscription(invoice.schoolId, invoice.plan, months);
    if (!school) {
        throw new ApiError(404, "Associated school tenant not found");
    }

    invoice.status = "PAID";
    invoice.reviewedBy = req.user._id;
    invoice.reviewedAt = new Date();
    invoice.periodStart = new Date();
    invoice.periodEnd = school.subscriptionExpiresAt;
    if (req.body?.notes) {
        invoice.notes = `${invoice.notes ? `${invoice.notes} | ` : ""}${req.body.notes}`;
    }
    await invoice.save();

    res.status(200).json(new ApiResponse(200, { invoice, school }, `Approved ${invoice.plan} plan for ${school.name}!`));
}));

// Reject a school's pending purchase / upgrade request
router.put("/invoices/:id/reject", asyncHandler(async (req, res) => {
    const { reason } = req.body;
    const invoice = await SubscriptionInvoice.findById(req.params.id);
    if (!invoice) {
        throw new ApiError(404, "Purchase request / invoice not found");
    }

    if (invoice.status === "PAID") {
        throw new ApiError(400, "Cannot reject an already PAID invoice");
    }

    invoice.status = "REJECTED";
    invoice.rejectionReason = reason ? String(reason).trim() : "Payment reference could not be verified";
    invoice.reviewedBy = req.user._id;
    invoice.reviewedAt = new Date();
    await invoice.save();

    res.status(200).json(new ApiResponse(200, invoice, `Request ${invoice.invoiceNumber} rejected`));
}));

// Update invoice payment status
router.put("/invoices/:id/status", asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!status || !["PAID", "PENDING", "PENDING_APPROVAL", "REJECTED", "FAILED", "CANCELLED"].includes(status)) {
        throw new ApiError(400, "Invalid invoice status");
    }

    const invoice = await SubscriptionInvoice.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true }
    );
    if (!invoice) {
        throw new ApiError(404, "Invoice not found");
    }

    res.status(200).json(new ApiResponse(200, invoice, `Invoice marked as ${status}`));
}));

// ============================================================================
// 5. MASTER PLATFORM USERS DIRECTORY
// ============================================================================

// List all users across the platform
router.get("/users", asyncHandler(async (req, res) => {
    const { search, role, schoolId } = req.query;
    const filter = {};

    if (role && role !== "ALL") {
        filter.role = role;
    }

    if (schoolId && schoolId !== "ALL") {
        filter.schoolId = schoolId;
    }

    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } }
        ];
    }

    const users = await User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .limit(250)
        .populate("schoolId", "name subdomain code");

    res.status(200).json(new ApiResponse(200, users, "Users retrieved successfully"));
}));

// Create an additional Super Admin account
router.post("/users/super-admin", asyncHandler(async (req, res) => {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
        throw new ApiError(400, "Name, email, and password are required");
    }

    const emailClean = email.trim().toLowerCase();
    const exists = await User.findOne({ email: emailClean });
    if (exists) {
        throw new ApiError(409, "A user with this email already exists");
    }

    const newAdmin = await User.create({
        name: name.trim(),
        email: emailClean,
        password,
        phone: phone ? phone.trim() : "",
        role: "SUPER_ADMIN",
        status: "ACTIVE"
    });

    res.status(201).json(new ApiResponse(201, {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role
    }, "Super Admin operator account created successfully"));
}));

// Toggle user status (Active / Inactive)
router.put("/users/:id/status", asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
        throw new ApiError(400, "Invalid status value");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Protect against deactivating the main superadmin
    if (user.role === "SUPER_ADMIN" && user.email === "superadmin@school.com" && status === "INACTIVE") {
        throw new ApiError(403, "Cannot deactivate primary root Super Admin");
    }

    user.status = status;
    await user.save();

    res.status(200).json(new ApiResponse(200, { id: user._id, status: user.status }, `User status updated to ${status}`));
}));

// Reset user password
router.put("/users/:id/reset-password", asyncHandler(async (req, res) => {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json(new ApiResponse(200, null, `Password for ${user.email} updated successfully`));
}));

// ============================================================================
// 6. GLOBAL PLATFORM SETTINGS & BROADCASTS
// ============================================================================

// Get platform settings
router.get("/settings", asyncHandler(async (req, res) => {
    let settings = await PlatformSetting.findOne({ key: "GLOBAL_CONFIG" });
    if (!settings) {
        settings = await PlatformSetting.create({
            key: "GLOBAL_CONFIG",
            platformName: "Nexora Lab Technologies",
            supportEmail: "nexoralabtechnologies@gmail.com",
            supportPhone: "+91 70798 84369"
        });
    }

    res.status(200).json(new ApiResponse(200, settings, "Platform settings retrieved successfully"));
}));

// Update platform settings
router.put("/settings", asyncHandler(async (req, res) => {
    let settings = await PlatformSetting.findOne({ key: "GLOBAL_CONFIG" });
    if (!settings) {
        settings = new PlatformSetting({ key: "GLOBAL_CONFIG" });
    }

    const {
        platformName,
        supportEmail,
        supportPhone,
        websiteUrl,
        maintenanceMode,
        maintenanceMessage,
        broadcastAnnouncement,
        paymentGateway
    } = req.body;

    if (platformName) settings.platformName = platformName.trim();
    if (supportEmail) settings.supportEmail = supportEmail.trim();
    if (supportPhone) settings.supportPhone = supportPhone.trim();
    if (websiteUrl) settings.websiteUrl = websiteUrl.trim();
    if (maintenanceMode !== undefined) settings.maintenanceMode = !!maintenanceMode;
    if (maintenanceMessage) settings.maintenanceMessage = maintenanceMessage;

    if (broadcastAnnouncement) {
        settings.broadcastAnnouncement = {
            ...settings.broadcastAnnouncement,
            ...broadcastAnnouncement,
            updatedAt: new Date()
        };
    }

    if (paymentGateway) {
        settings.paymentGateway = {
            ...settings.paymentGateway,
            ...paymentGateway
        };
    }

    await settings.save();
    res.status(200).json(new ApiResponse(200, settings, "Platform settings updated successfully"));
}));

export default router;
