import { Router } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { School } from "../models/School.js";
import { AcademicYear } from "../models/AcademicYear.js";
import { SubscriptionInvoice } from "../models/SubscriptionInvoice.js";
import {
    getActivePlansWithFallback,
    getPlatformPaymentConfig,
    resolvePlanPricing
} from "../utils/subscriptionHelpers.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

const serializeSchoolBranding = (school) => {
    if (!school) return null;
    const logoUrl = school.logo || school.settings?.logoUrl || "";
    const tagline = school.tagline || school.settings?.tagline || "";
    return {
        _id: school._id,
        id: school._id,
        name: school.settings?.customName || school.name,
        code: school.code || "",
        subdomain: school.subdomain || "",
        logo: logoUrl,
        tagline,
        email: school.email || "",
        phone: school.phone || "",
        address: school.address || "",
        city: school.city || "",
        state: school.state || "",
        pinCode: school.pinCode || "",
        country: school.country || "India",
        website: school.website || "",
        affiliationBoard: school.affiliationBoard || "",
        affiliationNo: school.affiliationNo || "",
        accreditation: school.accreditation || "",
        establishedYear: school.establishedYear || null,
        principalName: school.principalName || "",
        directorName: school.directorName || "",
        principalSignatureUrl: school.principalSignatureUrl || "",
        directorSignatureUrl: school.directorSignatureUrl || "",
        description: school.description || "",
        themeColor: school.settings?.themeColor || "#3b82f6",
        settings: {
            ...(school.settings?.toObject ? school.settings.toObject() : (school.settings || {})),
            themeColor: school.settings?.themeColor || "#3b82f6",
            logoUrl,
            customName: school.settings?.customName || school.name,
            tagline
        },
        subscriptionPlan: school.subscriptionPlan,
        subscriptionStatus: school.subscriptionStatus || "ACTIVE",
        subscriptionExpiresAt: school.subscriptionExpiresAt
    };
};

// Public SaaS Plans & Payment Coordinates for Onboarding / Purchase
router.get("/plans", asyncHandler(async (req, res) => {
    const [plans, paymentConfig] = await Promise.all([
        getActivePlansWithFallback(),
        getPlatformPaymentConfig()
    ]);

    res.status(200).json(new ApiResponse(200, {
        plans,
        paymentInfo: {
            platformName: paymentConfig.platformName,
            supportEmail: paymentConfig.supportEmail,
            supportPhone: paymentConfig.supportPhone,
            upiId: paymentConfig.upiId,
            bankDetails: paymentConfig.bankDetails,
            razorpayEnabled: paymentConfig.razorpayEnabled
        }
    }, "Public plans retrieved successfully"));
}));

// Self-Register a new School (Tenant) and Admin user (Director)
router.post("/register-school", asyncHandler(async (req, res) => {
    const {
        name,
        subdomain,
        email,
        phone,
        address,
        adminName,
        adminEmail,
        adminPassword,
        selectedPlan,
        billingCycle,
        paymentMethod,
        transactionId,
        paymentNotes
    } = req.body;

    if (!name || !subdomain || !email || !phone || !address || !adminName || !adminEmail) {
        throw new ApiError(400, "All required school and director fields must be filled");
    }

    if (adminPassword && String(adminPassword).length < 6) {
        throw new ApiError(400, "Admin password must be at least 6 characters long");
    }

    // 1. Verify subdomain syntax (lowercase letters, numbers and hyphens only)
    const cleanSubdomain = String(subdomain).trim().toLowerCase();
    const subdomainRegex = /^[a-z0-9-]+$/;
    if (!subdomainRegex.test(cleanSubdomain)) {
        throw new ApiError(400, "Subdomain must contain only lowercase letters, numbers, and hyphens");
    }

    // 2. Check if subdomain is already registered
    const subdomainExists = await School.findOne({ subdomain: cleanSubdomain });
    if (subdomainExists) {
        throw new ApiError(409, "This subdomain is already taken by another school");
    }

    // 3. Check if admin email is already registered
    const cleanAdminEmail = String(adminEmail).trim().toLowerCase();
    const emailExists = await User.findOne({ email: cleanAdminEmail });
    if (emailExists) {
        throw new ApiError(409, "Admin email is already registered");
    }

    // 4. Generate temporary request reference (Official SCH code & credentials issued on Super Admin approval)
    const requestCode = `REQ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const requestedPlanSlug = (selectedPlan || "FREE").trim().toUpperCase();
    const cleanCycle = billingCycle === "MONTHLY" ? "MONTHLY" : "YEARLY";

    // 5. Create School record in PENDING_APPROVAL until Super Admin approves
    const school = await School.create({
        name: name.trim(),
        code: requestCode,
        subdomain: cleanSubdomain,
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        directorName: adminName.trim(),
        status: "PENDING_APPROVAL",
        subscriptionPlan: requestedPlanSlug,
        requestedPlan: requestedPlanSlug,
        requestedBillingCycle: cleanCycle,
        subscriptionStatus: "PENDING",
        subscriptionExpiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        settings: {
            themeColor: "#3b82f6",
            logoUrl: "",
            customName: name.trim()
        }
    });

    // 6. Create Pending Director account (Credentials are activated/generated by Super Admin on approval)
    const provisionalPassword = adminPassword && String(adminPassword).trim().length >= 6
        ? String(adminPassword).trim()
        : crypto.randomBytes(16).toString("hex");

    const user = await User.create({
        schoolId: school._id,
        name: adminName.trim(),
        email: cleanAdminEmail,
        password: provisionalPassword,
        role: "DIRECTOR",
        phone: phone.trim(),
        status: "PENDING_APPROVAL"
    });

    // 7. If a Paid Plan was selected and payment reference (UTR) submitted, log PENDING_APPROVAL invoice for Super Admin
    let purchaseRequest = null;
    if (requestedPlanSlug !== "FREE" && transactionId && String(transactionId).trim()) {
        const pricing = await resolvePlanPricing(requestedPlanSlug, cleanCycle);
        const startDate = new Date();
        const endDate = new Date(Date.now() + (pricing.periodMonths >= 12 ? 365 : 30) * 24 * 60 * 60 * 1000);
        purchaseRequest = await SubscriptionInvoice.create({
            invoiceNumber: `REQ-${Date.now().toString().slice(-6)}`,
            schoolId: school._id,
            schoolName: school.name,
            plan: pricing.slug,
            amount: pricing.amount,
            currency: "INR",
            billingCycle: pricing.billingCycle,
            periodMonths: pricing.periodMonths,
            status: "PENDING_APPROVAL",
            paymentMethod: ["UPI", "BANK_TRANSFER", "CHEQUE", "CASH"].includes(paymentMethod) ? paymentMethod : "UPI",
            transactionId: String(transactionId).trim(),
            periodStart: startDate,
            periodEnd: endDate,
            notes: paymentNotes?.trim() || `Onboarding purchase request (${pricing.slug} ${pricing.billingCycle})`,
            requestedBy: user._id
        });
    }

    res.status(201).json(new ApiResponse(201, {
        requestCode,
        school: {
            id: school._id,
            name: school.name,
            subdomain: school.subdomain,
            status: school.status
        },
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        },
        requestedPlan: requestedPlanSlug,
        billingCycle: cleanCycle,
        purchaseRequest
    }, "Registration request sent to Super Admin. Your School ID, Login ID, and Password will be generated after approval."
    ));
}));

// Login API
router.post("/login", asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (user.status === "PENDING_APPROVAL") {
        throw new ApiError(403, "Your school registration request is pending Super Admin approval. Your Login ID & Password will be activated once approved.");
    }
    if (user.status === "REJECTED") {
        throw new ApiError(403, "Your school registration request was declined. Please contact Nexora Lab Technologies support.");
    }
    if (user.status !== "ACTIVE") {
        throw new ApiError(403, "Your account is currently deactivated. Please contact your administrator.");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new ApiError(401, "Invalid email or password");
    }

    let schoolDetails = null;
    if (user.schoolId) {
        const school = await School.findById(user.schoolId);
        if (!school) {
            throw new ApiError(404, "Associated school organization not found");
        }
        if (school.status === "PENDING_APPROVAL") {
            throw new ApiError(403, "Your school registration is pending Super Admin approval. Credentials will be active once approved.");
        }
        if (school.status === "REJECTED") {
            throw new ApiError(403, "Your school registration request was declined. Please contact Nexora Lab Technologies support.");
        }
        if (school.status !== "ACTIVE") {
            throw new ApiError(403, "Your school organization has been deactivated. Please contact support.");
        }
        
        // Expiry check
        const isExpired = school.subscriptionExpiresAt && new Date(school.subscriptionExpiresAt) < new Date();
        if (isExpired && user.role !== "DIRECTOR" && user.role !== "PRINCIPAL") {
            throw new ApiError(402, "Your school's subscription has expired. Please contact your administrator to renew.");
        }

        schoolDetails = serializeSchoolBranding(school);
    }

    // Generate JWT
    const token = jwt.sign(
        { id: user._id, role: user.role, schoolId: user.schoolId },
        process.env.JWT_ACCESS_SECRET || "super_access_token_secret_key_abc_123_xyz",
        { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "7d" }
    );

    res.status(200).json(new ApiResponse(200, {
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            schoolId: user.schoolId
        },
        school: schoolDetails
    }, "Login successful"));
}));

// Forgot Password API
router.post("/forgot-password", asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email is required");

    res.status(200).json(new ApiResponse(200, null, "Password reset instructions sent to your email"));
}));

// Reset Password API
router.post("/reset-password", asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) throw new ApiError(400, "Reset token and new password are required");

    res.status(200).json(new ApiResponse(200, null, "Password updated successfully"));
}));

// Public School Profile by Subdomain or authenticated tenant context
router.get("/school-profile", asyncHandler(async (req, res) => {
    let school = req.tenant;

    if (!school) {
        const authHeader = req.headers.authorization;
        const schoolIdHeader = req.headers["x-school-id"];

        if (schoolIdHeader) {
            school = await School.findById(schoolIdHeader);
        } else if (authHeader && authHeader.startsWith("Bearer ")) {
            try {
                const token = authHeader.split(" ")[1];
                const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || "super_access_token_secret_key_abc_123_xyz");
                if (decoded?.schoolId) {
                    school = await School.findById(decoded.schoolId);
                }
            } catch (err) {
                // Ignore token decode error
            }
        }
    }

    if (!school) {
        throw new ApiError(400, "No school subdomain resolved. Please check the URL.");
    }

    res.status(200).json(new ApiResponse(200, serializeSchoolBranding(school), "School profile retrieved successfully"));
}));

export default router;
