const TOKEN_KEY = "token";
const USER_KEY = "user";

export const isTokenExpired = (token: string): boolean => {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    try {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
        const payload = JSON.parse(atob(padded));
        if (typeof payload?.exp === "number") {
            return payload.exp <= Math.floor(Date.now() / 1000) + 30;
        }
        return false;
    } catch {
        return true;
    }
};

export const storage = {
    getToken: (): string | null => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) return null;
        if (isTokenExpired(token)) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            localStorage.removeItem("superadmin_school_id");
            localStorage.removeItem("superadmin_school_subdomain");
            return null;
        }
        return token;
    },

    setToken: (token: string) => {
        localStorage.setItem(TOKEN_KEY, token);
    },

    removeToken: () => {
        localStorage.removeItem(TOKEN_KEY);
    },

    getUser: <T>() => {
        const user = localStorage.getItem(USER_KEY);

        if (!user) return null;

        try {
            const parsed = JSON.parse(user);
            if (parsed && (parsed.name === "Dr. Alok Sen" || parsed.name === "Alok Sen")) {
                parsed.name = "Director Vijay Kumar";
                localStorage.setItem(USER_KEY, JSON.stringify(parsed));
            }
            return parsed as T;
        } catch {
            return null;
        }
    },

    setUser: <T>(user: T) => {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    removeUser: () => {
        localStorage.removeItem(USER_KEY);
    },

    clear: () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem("tenantSubdomain");
        localStorage.removeItem("superadmin_school_id");
        localStorage.removeItem("superadmin_school_subdomain");
    },
};