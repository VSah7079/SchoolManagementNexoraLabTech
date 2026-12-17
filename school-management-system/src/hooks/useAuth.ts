import { useAuth as useAuthContext } from "../context/AuthContext";

const useAuth = () => {
    const auth = useAuthContext();

    return {
        user: auth.user,
        token: auth.token,
        isAuthenticated: auth.isAuthenticated,
        login: auth.login,
        logout: auth.logout,
    };
};

export default useAuth;