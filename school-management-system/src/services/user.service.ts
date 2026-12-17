import api from "./api";
import { API_ENDPOINTS } from "../constants/api";
import type { User } from "../types/auth";

export const getCurrentUser = async (): Promise<User> => {
    const response = await api.get<{ data: User }>(
        API_ENDPOINTS.AUTH.PROFILE
    );

    return response.data.data;
};

export const updateProfile = async (
    payload: Partial<User>
): Promise<User> => {
    const response = await api.put<{ data: User }>(
        API_ENDPOINTS.AUTH.PROFILE,
        payload
    );

    return response.data.data;
};