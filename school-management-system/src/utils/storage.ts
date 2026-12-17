const TOKEN_KEY = "token";
const USER_KEY = "user";

export const storage = {
    getToken: (): string | null => {
        return localStorage.getItem(TOKEN_KEY);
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
    },
};