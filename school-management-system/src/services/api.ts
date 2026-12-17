import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

const getSubdomainName = (): string => {
    const hostname = window.location.hostname;
    const parts = hostname.split(".");
    if (parts.length >= 3) {
        const first = parts[0].toLowerCase();
        if (first !== "www" && first !== "localhost" && first !== "127") {
            return first;
        }
    }
    const superAdminSubdomain = localStorage.getItem("superadmin_school_subdomain");
    if (superAdminSubdomain) {
        return superAdminSubdomain;
    }
    return localStorage.getItem("tenantSubdomain") || "";
};

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const subdomain = getSubdomainName();
        if (subdomain) {
            config.headers["X-Tenant-Subdomain"] = subdomain;
        }

        const superAdminSchoolId = localStorage.getItem("superadmin_school_id");
        if (superAdminSchoolId) {
            config.headers["X-School-Id"] = superAdminSchoolId;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = error.config?.url || "";
        const isLoginRequest = requestUrl.includes("/auth/login");

        if (error.response?.status === 401 && !isLoginRequest) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("superadmin_school_id");
            localStorage.removeItem("superadmin_school_subdomain");
            if (window.location.pathname !== "/login") {
                window.location.href = "/login?expired=1";
            }
        }

        if (error.response?.status === 402) {
            const userStr = localStorage.getItem("user");
            if (userStr) {
                try {
                    const user = JSON.parse(userStr);
                    if (user.role === "DIRECTOR" || user.role === "PRINCIPAL") {
                        if (window.location.pathname !== "/settings/subscription") {
                            window.location.href = "/settings/subscription";
                        }
                        return Promise.reject(error);
                    }
                } catch {
                    // Ignore malformed user JSON
                }
            }
            window.location.href = "/subscription-expired";
        }

        return Promise.reject(error);
    }
);

export default api;