import { Plan } from "../models/Plan.js";
import { PlatformSetting } from "../models/PlatformSetting.js";
import { School } from "../models/School.js";

export const DEFAULT_PLAN_PRICES = {
    FREE: { name: "Free 14-Day Trial", priceMonthly: 0, priceYearly: 0 },
    STANDARD: { name: "Standard School", priceMonthly: 4999, priceYearly: 47988 },
    PREMIUM: { name: "Premium Institutional", priceMonthly: 9999, priceYearly: 95988 }
};

export async function getActivePlansWithFallback() {
    const dbPlans = await Plan.find({ isActive: { $ne: false } }).sort({ priceMonthly: 1 }).lean();
    if (dbPlans.length > 0) {
        return dbPlans;
    }

    return [
        {
            _id: "default-free",
            name: DEFAULT_PLAN_PRICES.FREE.name,
            slug: "FREE",
            description: "Evaluate core modules risk-free with up to 100 student profiles for 14 days.",
            priceMonthly: 0,
            priceYearly: 0,
            currency: "INR",
            maxStudents: 100,
            maxTeachers: 15,
            maxStorageGB: 2,
            features: ["14-Day Full Evaluation", "Student & Staff Directory", "Attendance & Notices"],
            isPopular: false,
            isActive: true
        },
        {
            _id: "default-standard",
            name: DEFAULT_PLAN_PRICES.STANDARD.name,
            slug: "STANDARD",
            description: "Complete campus automation for single-branch schools and academies.",
            priceMonthly: DEFAULT_PLAN_PRICES.STANDARD.priceMonthly,
            priceYearly: DEFAULT_PLAN_PRICES.STANDARD.priceYearly,
            currency: "INR",
            maxStudents: 1500,
            maxTeachers: 100,
            maxStorageGB: 25,
            features: [
                "Up to 1,500 Active Students",
                "Fees & Automated Receipts",
                "CBSE Report Card Studio",
                "Attendance & Parent Portal"
            ],
            isPopular: true,
            isActive: true
        },
        {
            _id: "default-premium",
            name: DEFAULT_PLAN_PRICES.PREMIUM.name,
            slug: "PREMIUM",
            description: "Unlimited multi-campus ERP with transport tracking, library, and priority SLA.",
            priceMonthly: DEFAULT_PLAN_PRICES.PREMIUM.priceMonthly,
            priceYearly: DEFAULT_PLAN_PRICES.PREMIUM.priceYearly,
            currency: "INR",
            maxStudents: 10000,
            maxTeachers: 500,
            maxStorageGB: 100,
            features: [
                "Unlimited Student & Staff Profiles",
                "Transport Route & Tracking",
                "Library, Homework & Timetables",
                "Priority Onboarding & Support"
            ],
            isPopular: false,
            isActive: true
        }
    ];
}

export async function resolvePlanPricing(planSlug, billingCycle = "YEARLY") {
    const cleanSlug = (planSlug || "FREE").trim().toUpperCase();
    const cycle = billingCycle === "MONTHLY" ? "MONTHLY" : "YEARLY";
    const periodMonths = cycle === "MONTHLY" ? 1 : 12;

    const planDoc = await Plan.findOne({ slug: cleanSlug }).lean();
    if (planDoc) {
        return {
            slug: planDoc.slug,
            name: planDoc.name,
            billingCycle: cycle,
            periodMonths,
            amount: cycle === "MONTHLY" ? Number(planDoc.priceMonthly) || 0 : Number(planDoc.priceYearly) || 0
        };
    }

    const fallback = DEFAULT_PLAN_PRICES[cleanSlug] || DEFAULT_PLAN_PRICES.STANDARD;
    return {
        slug: cleanSlug,
        name: fallback.name,
        billingCycle: cycle,
        periodMonths,
        amount: cycle === "MONTHLY" ? fallback.priceMonthly : fallback.priceYearly
    };
}

export async function getPlatformPaymentConfig() {
    const settings = await PlatformSetting.findOne({ key: "GLOBAL_CONFIG" }).lean();
    const envKeyId = process.env.RAZORPAY_KEY_ID || "";
    const envKeySecret = process.env.RAZORPAY_KEY_SECRET || "";

    const dbKeyId = settings?.paymentGateway?.keyId && settings.paymentGateway.keyId !== "rzp_test_mock_12345"
        ? settings.paymentGateway.keyId
        : "";
    const dbKeySecret = settings?.paymentGateway?.keySecret || "";

    const keyId = envKeyId || dbKeyId;
    const keySecret = envKeySecret || dbKeySecret;
    const razorpayEnabled = Boolean(keyId && keySecret);

    return {
        platformName: settings?.platformName || "Nexora Lab Technologies",
        supportEmail: settings?.supportEmail || "nexoralabtechnologies@gmail.com",
        supportPhone: settings?.supportPhone || "+91 70798 84369",
        upiId: settings?.paymentGateway?.upiId || "",
        bankDetails: settings?.paymentGateway?.bankDetails || "",
        razorpayEnabled,
        razorpayKeyId: razorpayEnabled ? keyId : "",
        razorpayKeySecret: razorpayEnabled ? keySecret : ""
    };
}

export async function activateSchoolSubscription(schoolId, planSlug, periodMonths = 12) {
    const school = await School.findById(schoolId);
    if (!school) return null;

    const cleanSlug = (planSlug || school.subscriptionPlan || "STANDARD").trim().toUpperCase();
    const months = Math.max(1, parseInt(periodMonths, 10) || 12);
    const daysToAdd = months >= 12 ? Math.round(months / 12) * 365 : months * 30;

    const now = new Date();
    const currentExpiry = school.subscriptionExpiresAt ? new Date(school.subscriptionExpiresAt) : now;
    const baseDate = currentExpiry > now && school.subscriptionStatus === "ACTIVE" ? currentExpiry : now;

    school.subscriptionPlan = cleanSlug;
    school.subscriptionStatus = "ACTIVE";
    school.subscriptionExpiresAt = new Date(baseDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    await school.save();

    return school;
}
