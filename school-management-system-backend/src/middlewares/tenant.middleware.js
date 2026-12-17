import { isIP } from "node:net";
import { School } from "../models/School.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const resolveTenant = asyncHandler(async (req, res, next) => {
    // 1. Get subdomain from header or hostname
    let subdomain = req.headers["x-tenant-subdomain"];

    const hostname = req.hostname;
    if (!subdomain && !isIP(hostname)) {
        const parts = hostname.split(".");
        
        // If it has a subdomain (e.g., schoola.lvh.me)
        if (parts.length >= 3) {
            subdomain = parts[0].toLowerCase();
        }
    }

    // 2. Ignore default platform domain calls or localhost root calls
    if (!subdomain || subdomain === "www" || subdomain === "localhost" || subdomain === "127") {
        return next();
    }

    // 3. Lookup the School/Tenant
    const school = await School.findOne({ subdomain: subdomain.toLowerCase() });
    if (!school) {
        throw new ApiError(404, `School tenant with subdomain '${subdomain}' not found`);
    }

    // 4. Validate active status
    if (school.status !== "ACTIVE") {
        throw new ApiError(403, "This school organization has been deactivated. Please contact support.");
    }

    // 5. Validate subscription status & expiry
    const isExpired = school.subscriptionExpiresAt && new Date(school.subscriptionExpiresAt) < new Date();
    
    // Bypass subscription blocking for public auth requests and mock checkout routes
    const isBypassRoute = req.path.startsWith("/api/v1/auth/") || req.path.endsWith("/subscription-mock-checkout");
    if (isExpired && !isBypassRoute) {
        throw new ApiError(402, "Subscription expired. Please renew your subscription to reactivate access.");
    }

    // 6. Attach to request context
    req.tenant = school;
    req.tenantId = school._id;

    next();
});
