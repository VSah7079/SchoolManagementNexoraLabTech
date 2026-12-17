export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    phone?: string;
    schoolName?: string;
    schoolId?: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    refreshToken?: string;
    user: User;
    school?: {
        subdomain: string;
        name: string;
    };
}

export interface ForgotPasswordPayload {
    email: string;
}

export interface ResetPasswordPayload {
    token: string;
    password: string;
}