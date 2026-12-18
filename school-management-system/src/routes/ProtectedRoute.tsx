import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

interface ProtectedRouteProps {
    allowedRoles?: string[];
    permissionKey?: "manageProfile" | "manageFinances" | "manageAcademics" | "viewLogs";
}

const ProtectedRoute = ({ allowedRoles, permissionKey }: ProtectedRouteProps) => {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (user && user.role !== "SUPER_ADMIN" && user.role !== "DIRECTOR") {
        // 1. Check static role restrictions if provided
        if (allowedRoles && !allowedRoles.includes(user.role)) {
            return <Navigate to="/dashboard" replace />;
        }

        // 2. Check dynamic permission matrix restrictions (only for staff/management roles)
        if (permissionKey && ["PRINCIPAL", "TEACHER"].includes(user.role)) {
            const savedMatrix = localStorage.getItem("portal_roles_permissions");
            const rolesPermissions = savedMatrix ? JSON.parse(savedMatrix) : [
                { roleName: "Director", manageProfile: true, manageFinances: true, manageAcademics: true, viewLogs: true },
                { roleName: "Principal", manageProfile: true, manageFinances: false, manageAcademics: true, viewLogs: true },
                { roleName: "Teacher", manageProfile: false, manageFinances: false, manageAcademics: true, viewLogs: false },
                { roleName: "Student", manageProfile: false, manageFinances: false, manageAcademics: false, viewLogs: false }
            ];

            const matrixRoleName = user.role.charAt(0) + user.role.slice(1).toLowerCase();
            type RolePermissionRow = { roleName: string } & Partial<Record<NonNullable<ProtectedRouteProps["permissionKey"]>, boolean>>;
            const roleConfig = (rolesPermissions as RolePermissionRow[]).find(
                (r) => r.roleName.toLowerCase() === matrixRoleName.toLowerCase()
            );

            if (roleConfig && !roleConfig[permissionKey]) {
                return <Navigate to="/dashboard" replace />;
            }
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;