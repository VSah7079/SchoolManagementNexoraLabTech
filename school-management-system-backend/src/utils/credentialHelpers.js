import crypto from "crypto";
import { User } from "../models/User.js";
import { School } from "../models/School.js";
import { buildTenantLoginUrl, isSmtpConfigured, sendPortalCredentialsEmail } from "../services/email.service.js";
import ApiError from "./ApiError.js";

const READABLE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

export const generateReadablePassword = (prefix = "Nxr") => {
    let token = "";
    for (let i = 0; i < 6; i++) {
        token += READABLE_CHARS[crypto.randomInt(READABLE_CHARS.length)];
    }
    return `${prefix}@${token}`;
};

export const provisionOrResetPortalUser = async ({
    schoolId,
    existingUserId,
    name,
    email,
    phone = "",
    role,
    customPassword,
    prefix = "Nxr"
}) => {
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
        throw new ApiError(400, "A valid email address is required to generate Login ID & send credentials");
    }

    const trimmedCustom = typeof customPassword === "string" ? customPassword.trim() : "";
    if (trimmedCustom && trimmedCustom.length < 6) {
        throw new ApiError(400, "Custom password must be at least 6 characters long");
    }

    const plainPassword = trimmedCustom || generateReadablePassword(prefix);

    let user = null;
    if (existingUserId) {
        user = await User.findById(existingUserId);
    }

    if (user) {
        if (user.schoolId && String(user.schoolId) !== String(schoolId)) {
            throw new ApiError(403, "User belongs to another school organization");
        }
        if (user.email !== cleanEmail) {
            const conflict = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
            if (conflict) {
                throw new ApiError(409, "That login email is already in use by another account");
            }
            user.email = cleanEmail;
        }
        if (name) user.name = String(name).trim();
        if (phone) user.phone = String(phone).trim();
        user.password = plainPassword;
        user.status = "ACTIVE";
        await user.save();
    } else {
        const emailConflict = await User.findOne({ email: cleanEmail });
        if (emailConflict) {
            throw new ApiError(409, "That login email is already registered to another user account");
        }

        user = await User.create({
            schoolId,
            name: String(name || "User").trim(),
            email: cleanEmail,
            phone: String(phone || "").trim(),
            password: plainPassword,
            role,
            status: "ACTIVE"
        });
    }

    return { user, loginEmail: cleanEmail, plainPassword };
};

export const dispatchPortalCredentials = async ({
    schoolId,
    email,
    recipientName,
    roleLabel,
    plainPassword,
    extraDetails = [],
    sendEmail = true
}) => {
    const school = await School.findById(schoolId).select("name code subdomain").lean();
    if (!school) {
        throw new ApiError(404, "School organization not found");
    }

    const loginUrl = buildTenantLoginUrl(school.subdomain);
    let emailSent = false;
    let emailWarning = "";

    if (sendEmail) {
        if (!isSmtpConfigured()) {
            emailWarning = "SMTP email server is not configured on the backend (.env SMTP_HOST/USER/PASS). Copy & share these credentials manually.";
        } else {
            try {
                await sendPortalCredentialsEmail({
                    email,
                    recipientName,
                    roleLabel,
                    temporaryPassword: plainPassword,
                    schoolName: school.name,
                    schoolCode: school.code,
                    subdomain: school.subdomain,
                    extraDetails
                });
                emailSent = true;
            } catch (err) {
                emailWarning = `Credentials saved, but email dispatch failed (${err?.message || "SMTP error"}). Share credentials manually.`;
            }
        }
    }

    return {
        credentials: {
            schoolName: school.name,
            schoolCode: school.code,
            loginUrl,
            loginEmail: email,
            password: plainPassword,
            role: roleLabel
        },
        emailSent,
        emailWarning
    };
};
