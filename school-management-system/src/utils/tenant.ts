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
