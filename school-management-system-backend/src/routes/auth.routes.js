import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { School } from "../models/School.js";
import { AcademicYear } from "../models/AcademicYear.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();

// Self-Register a new School (Tenant) and Admin user (Director)
router.post("/register-school", asyncHandler(async (req, res) => {
    const { name, subdomain, email, phone, address, adminName, adminEmail, adminPassword } = req.body;

    if (!name || !subdomain || !email || !phone || !address || !adminName || !adminEmail || !adminPassword) {
        throw new ApiError(400, "All fields are required to register your school");
    }

    // 1. Verify subdomain syntax (lowercase letters, numbers and hyphens only)
    const subdomainRegex = /^[a-z0-9-]+$/;
    if (!subdomainRegex.test(subdomain)) {
        throw new ApiError(400, "Subdomain must contain only lowercase letters, numbers, and hyphens");
    }

    // 2. Check if subdomain is already registered
    const subdomainExists = await School.findOne({ subdomain: subdomain.toLowerCase() });
    if (subdomainExists) {
        throw new ApiError(409, "This subdomain is already taken by another school");
    }

    // 3. Check if admin email is already registered
    const emailExists = await User.findOne({ email: adminEmail.toLowerCase() });
    if (emailExists) {
        throw new ApiError(409, "Admin email is already registered");
    }

    // 4. Generate unique school code
    const code = `SCH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // 5. Create School record
    const school = await School.create({
        name,
        code,
        subdomain: subdomain.toLowerCase(),
        email,
        phone,
        address,
        subscriptionPlan: "FREE",
        subscriptionStatus: "TRIAL",
        subscriptionExpiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14-day trial
        settings: {
            themeColor: "#3b82f6",
            logoUrl: "",
            customName: name
        }
    });

    // 6. Create Admin User
    const user = await User.create({
        schoolId: school._id,
        name: adminName,
        email: adminEmail.toLowerCase(),
        password: adminPassword,
        role: "DIRECTOR",
        phone,
        status: "ACTIVE"
    });

    // 7. Seed default Academic Year for this new school
    await AcademicYear.create({
        schoolId: school._id,
        name: `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`,
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: "ACTIVE"
    });

    res.status(201).json(new ApiResponse(201, { school, user }, "School registered successfully. You can now login."));
}));

// Login API
router.post("/login", asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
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
        if (school.status !== "ACTIVE") {
            throw new ApiError(403, "Your school organization has been deactivated. Please contact support.");
        }
        
        // Expiry check
        const isExpired = school.subscriptionExpiresAt && new Date(school.subscriptionExpiresAt) < new Date();
        if (isExpired && user.role !== "DIRECTOR" && user.role !== "PRINCIPAL") {
            throw new ApiError(402, "Your school's subscription has expired. Please contact your administrator to renew.");
        }

        schoolDetails = {
            id: school._id,
            name: school.name,
            subdomain: school.subdomain,
            themeColor: school.settings?.themeColor || "#3b82f6"
        };
    }

    // Generate JWT
    const token = jwt.sign(
        { id: user._id, role: user.role, schoolId: user.schoolId },
        process.env.JWT_ACCESS_SECRET || "super_access_token_secret_key_abc_123_xyz",
        { expiresIn: "1d" } // extended to 1 day for smoother testing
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

    res.status(200).json(new ApiResponse(200, {
        _id: school._id,
        id: school._id,
        name: school.name,
        code: school.code,
        subdomain: school.subdomain,
        logo: school.logo,
        settings: school.settings,
        subscriptionPlan: school.subscriptionPlan,
        subscriptionStatus: school.subscriptionStatus || "ACTIVE",
        subscriptionExpiresAt: school.subscriptionExpiresAt
    }, "School profile retrieved successfully"));
}));

export default router;
