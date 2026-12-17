export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: "/auth/login",
        LOGOUT: "/auth/logout",
        PROFILE: "/auth/me",
        REFRESH_TOKEN: "/auth/refresh-token",
        CHANGE_PASSWORD: "/auth/change-password",
        FORGOT_PASSWORD: "/auth/forgot-password",
        RESET_PASSWORD: "/auth/reset-password",
    },

    STUDENTS: {
        LIST: "/students",
        CREATE: "/students",
        DETAILS: (id: string) => `/students/${id}`,
        UPDATE: (id: string) => `/students/${id}`,
        DELETE: (id: string) => `/students/${id}`,
    },

    TEACHERS: {
        LIST: "/teachers",
        CREATE: "/teachers",
        DETAILS: (id: string) => `/teachers/${id}`,
        UPDATE: (id: string) => `/teachers/${id}`,
        DELETE: (id: string) => `/teachers/${id}`,
    },

    ACADEMICS: {
        CLASSES: "/academics/classes",
        SUBJECTS: "/academics/subjects",
        SECTIONS: "/academics/sections",
        TIMETABLE: "/academics/timetable",
    },

    FINANCE: {
        FEES: "/finance/fees",
        PAYMENTS: "/finance/payments",
        EXPENSES: "/finance/expenses",
    },

    REPORTS: {
        DASHBOARD: "/reports/dashboard",
        STUDENTS: "/reports/students",
        FINANCE: "/reports/finance",
    },

    SETTINGS: {
        GENERAL: "/settings/general",
        USERS: "/settings/users",
        ROLES: "/settings/roles",
    },
} as const;