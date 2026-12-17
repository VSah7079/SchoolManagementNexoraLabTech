/* eslint-disable react-refresh/only-export-components */
import {
    createContext,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import type { User } from "../types/auth";
import { storage } from "../utils/storage";

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface Props {
    children: ReactNode;
}

export const AuthProvider = ({ children }: Props) => {
    const [token, setToken] = useState<string | null>(storage.getToken());

    const [user, setUser] = useState<User | null>(() =>
        storage.getToken() ? storage.getUser<User>() : null
    );

    const login = (newToken: string, newUser: User) => {
        storage.setToken(newToken);
        storage.setUser(newUser);

        setToken(newToken);
        setUser(newUser);
    };

    const logout = () => {
        storage.clear();

        setToken(null);
        setUser(null);
    };

    const value = useMemo<AuthContextType>(
        () => ({
            user,
            token,
            isAuthenticated: Boolean(token),
            login,
            logout,
        }),
        [user, token]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
};