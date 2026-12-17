import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new ApiError(401, "Authorization Bearer token is missing");
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || "super_access_token_secret_key_abc_123_xyz");
        
        // Find user in DB
        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            throw new ApiError(401, "User not found or session has expired");
        }

        req.user = user;
        
        // If SUPER_ADMIN, check for x-school-id header to set context
        if (user.role === "SUPER_ADMIN") {
            const adminSchoolId = req.headers["x-school-id"];
            if (adminSchoolId) {
                req.user.schoolId = adminSchoolId;
            }
        }

        next();
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        const isExpired = error instanceof Error && error.name === "TokenExpiredError";
        throw new ApiError(
            401,
            isExpired
                ? "Your session has expired. Please sign in again."
                : "Invalid session token. Please sign in again."
        );
    }
});

// Role checking guard helper
export const checkRole = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!req.user || (!allowedRoles.includes(req.user.role) && req.user.role !== "SUPER_ADMIN")) {
            throw new ApiError(403, "You do not have access privileges to complete this action");
        }
        next();
    };
};
