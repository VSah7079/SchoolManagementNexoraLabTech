import { isIP } from "node:net";
import { School } from "../models/School.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const PAAS_ROOT_DOMAINS = [
    "vercel.app",
    "netlify.app",
    "onrender.com",
    "pages.dev",
    "github.io",
    "railway.app",
    "herokuapp.com",
    "web.app",
    "firebaseapp.com"
];

const SECOND_LEVEL_CCTLD = new Set(["co", "org", "edu", "ac", "gov", "net", "com"]);

const extractHostSubdomain = (hostname) => {
    if (!hostname || isIP(hostname)) return null;
    const host = hostname.toLowerCase();
    if (host === "localhost") return null;

    const parts = host.split(".");
    if (host.endsWith(".lvh.me")) {
        return parts.length >= 3 && parts[0] !== "www" ? parts[0] : null;
    }
    if (PAAS_ROOT_DOMAINS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))) {
        return parts.length >= 4 && parts[0] !== "www" ? parts[0] : null;
    }
    if (parts.length === 3 && SECOND_LEVEL_CCTLD.has(parts[1])) {
        return null;
    }
    if (parts.length >= 3) {
        const first = parts[0];
        if (first !== "www" && first !== "api" && first !== "localhost" && first !== "127") {
            return first;
        }
    }
    return null;
};

export const resolveTenant = asyncHandler(async (req, res, next) => {
    // 1. Get subdomain from header or hostname
    let subdomain = req.headers["x-tenant-subdomain"];

    if (!subdomain) {
        subdomain = extractHostSubdomain(req.hostname);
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
    
    // Bypass subscription blocking for public auth requests and director subscription renewal endpoints
    const isBypassRoute = req.path.startsWith("/api/v1/auth/") || req.path.includes("/finance/subscription");
    if (isExpired && !isBypassRoute) {
        throw new ApiError(402, "Subscription expired. Please renew your subscription to reactivate access.");
    }

    // 6. Attach to request context
    req.tenant = school;
    req.tenantId = school._id;

    next();
});
