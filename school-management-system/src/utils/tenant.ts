const PAAS_ROOT_DOMAINS = [
    "vercel.app",
    "netlify.app",
    "onrender.com",
    "pages.dev",
    "github.io",
    "railway.app",
    "herokuapp.com",
    "web.app",
    "firebaseapp.com",
];

const SECOND_LEVEL_CCTLD = new Set(["co", "org", "edu", "ac", "gov", "net", "com"]);

export const extractHostSubdomain = (hostname: string): string | null => {
    const host = hostname.toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
        return null;
    }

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

export const isPaaSHost = (hostname: string): boolean => {
    const host = hostname.toLowerCase();
    return PAAS_ROOT_DOMAINS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
};

export const isLocalDevHost = (hostname: string): boolean => {
    const host = hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host.endsWith(".lvh.me");
};

export const getTenantRootSuffix = (): string => {
    if (typeof window === "undefined") return ".lvh.me";
    const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
    if (isLocalDevHost(host)) return ".lvh.me";
    if (isPaaSHost(host)) return ` (${host})`;
    return `.${host}`;
};

export const getTenantDisplayHost = (subdomain?: string | null): string => {
    const clean = (subdomain || "").trim().toLowerCase();
    if (!clean) return "Not assigned";
    if (typeof window === "undefined") return `${clean}.lvh.me`;
    const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
    if (isLocalDevHost(host)) return `${clean}.lvh.me`;
    if (isPaaSHost(host)) return `${host} / ${clean}`;
    return `${clean}.${host}`;
};

export const getTenantUrl = (subdomain?: string | null): string => {
    const clean = (subdomain || "").trim().toLowerCase();
    if (typeof window === "undefined") return clean ? `http://${clean}.lvh.me:5173` : "";
    const { protocol, hostname, port, origin } = window.location;
    if (!clean) return origin;
    const cleanHost = hostname.toLowerCase().replace(/^www\./, "");
    if (isLocalDevHost(cleanHost)) {
        return `${protocol}//${clean}.lvh.me${port ? `:${port}` : ""}`;
    }
    if (isPaaSHost(cleanHost)) {
        return `${origin}/login`;
    }
    return `${protocol}//${clean}.${cleanHost}${port ? `:${port}` : ""}`;
};
