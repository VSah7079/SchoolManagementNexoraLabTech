import api from "./api";
import { API_ENDPOINTS } from "../constants/api";
import type {
    User,
    LoginPayload,
    LoginResponse,
    ForgotPasswordPayload,
    ResetPasswordPayload,
} from "../types/auth";

export type {
    User,
    LoginPayload,
    LoginResponse,
    ForgotPasswordPayload,
    ResetPasswordPayload,
};

export const login = async (
    payload: LoginPayload
): Promise<LoginResponse> => {
    const response = await api.post<{ data: LoginResponse }>(
        API_ENDPOINTS.AUTH.LOGIN,
        payload
    );

    return response.data.data;
};

export const logout = async (): Promise<void> => {
    await api.post(API_ENDPOINTS.AUTH.LOGOUT);
};

export const forgotPassword = async (
    payload: ForgotPasswordPayload
): Promise<void> => {
    await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
};

export const resetPassword = async (
    payload: ResetPasswordPayload
): Promise<void> => {
    await api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload);
};