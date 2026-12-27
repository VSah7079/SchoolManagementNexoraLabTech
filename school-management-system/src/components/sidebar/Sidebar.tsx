import { useState, type ComponentType } from "react";
import { NavLink, useLocation } from "react-router-dom";
import * as Icons from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { SIDEBAR_ITEMS, type SidebarItem } from "../../constants/sidebar";
import { useTenant, resolveSchoolAssetUrl, formatSchoolAddress } from "../../context/TenantProvider";
import logoImg from "../../assets/nexora-logo.png";

interface SidebarProps {
    collapsed: boolean;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
}

const Sidebar = ({ collapsed, mobileOpen, setMobileOpen }: SidebarProps) => {
    const location = useLocation();
    const { user } = useAuth();
    const { tenant } = useTenant();
    const role = user?.role || "";

    const hasAccess = (item: SidebarItem) => {
        if (role === "SUPER_ADMIN") {
            const hasSelectedSchool = !!localStorage.getItem("superadmin_school_id");
            if (!hasSelectedSchool) {
                return (item.roles && item.roles.includes("SUPER_ADMIN")) || item.id === "notifications";
            }
            return true;
        }

        // 1. Static role restriction check
        if (item.roles && !item.roles.includes(role)) {
            return false;
        }

        // 2. Check dynamic privilege matrix check (only for staff/management roles like PRINCIPAL, TEACHER)
        if (item.permissionKey && ["PRINCIPAL", "TEACHER"].includes(role)) {
            const savedMatrix = localStorage.getItem("portal_roles_permissions");
            const rolesPermissions = savedMatrix ? JSON.parse(savedMatrix) : [
                { roleName: "Director", manageProfile: true, manageFinances: true, manageAcademics: true, viewLogs: true },
                { roleName: "Principal", manageProfile: true, manageFinances: false, manageAcademics: true, viewLogs: true },
                { roleName: "Teacher", manageProfile: false, manageFinances: false, manageAcademics: true, viewLogs: false },
                { roleName: "Student", manageProfile: false, manageFinances: false, manageAcademics: false, viewLogs: false }
            ];

            const matrixRoleName = role.charAt(0) + role.slice(1).toLowerCase();
            type RolePermissionRow = { roleName: string } & Partial<Record<NonNullable<SidebarItem["permissionKey"]>, boolean>>;
            const roleConfig = (rolesPermissions as RolePermissionRow[]).find(
                (r) => r.roleName.toLowerCase() === matrixRoleName.toLowerCase()
            );

            if (roleConfig && !roleConfig[item.permissionKey]) {
                return false;
            }
        }

        return true;
    };

    const filteredItems = SIDEBAR_ITEMS.filter(hasAccess).map((item) => {
        const mappedItem = { ...item };

        if (role === "PARENT") {
            if (mappedItem.id === "academics" && mappedItem.children) {
                mappedItem.children = mappedItem.children.map(child => {
                    if (child.id === "my-report-card") return { ...child, title: "Child's Report Card" };
                    if (child.id === "my-attendance") return { ...child, title: "Child's Attendance" };
                    if (child.id === "timetable") return { ...child, title: "Child's Timetable" };
                    if (child.id === "exams") return { ...child, title: "Child's Exams" };
                    if (child.id === "homework") return { ...child, title: "Child's Homework" };
                    if (child.id === "assignments") return { ...child, title: "Child's Assignments" };
                    if (child.id === "subjects") return { ...child, title: "Child's Subjects" };
                    if (child.id === "results") return { ...child, title: "Child's Results" };
                    if (child.id === "study-materials") return { ...child, title: "Child's Study Materials" };
                    return child;
                });
            }
            if (mappedItem.id === "transport" && mappedItem.children) {
                mappedItem.children = mappedItem.children.map(child => {
                    if (child.id === "my-bus") return { ...child, title: "Child's Bus" };
                    if (child.id === "bus-tracking") return { ...child, title: "Child's Bus Tracking" };
                    return child;
                });
            }
            if (mappedItem.id === "student-services" && mappedItem.children) {
                mappedItem.children = mappedItem.children.map(child => {
                    if (child.id === "leave-application") return { ...child, title: "Apply Child's Leave" };
                    if (child.id === "documents") return { ...child, title: "Child's Documents" };
                    if (child.id === "certificates") return { ...child, title: "Child's Certificates" };
                    return child;
                });
            }
        }

        if (mappedItem.children) {
            return {
                ...mappedItem,
                children: mappedItem.children.filter(hasAccess),
            };
        }
        return mappedItem;
    });

    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(() => {
        // Automatically expand the menu containing the active sub-route on load
        const initial: Record<string, boolean> = {};
        filteredItems.forEach((item) => {
            if (item.children) {
                const isActiveChild = item.children.some(
                    (child) => child.path && location.pathname === child.path
                );
                if (isActiveChild) {
                    initial[item.id] = true;
                }
            }
        });
        return initial;
    });

    const toggleSubmenu = (id: string) => {
        setExpandedMenus((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const renderIcon = (name: string, size = 20) => {
        const IconComponent = (Icons as Record<string, unknown>)[name] as ComponentType<{ size?: number }> | undefined;
        return IconComponent ? <IconComponent size={size} /> : null;
    };

    const renderSidebarItem = (item: SidebarItem) => {
        const hasChildren = item.children && item.children.length > 0;
        const isExpanded = expandedMenus[item.id];
        
        // Check if this item or any of its children is currently active
        const currentFullPath = `${location.pathname}${location.search}`;
        const isActive = item.path 
            ? (item.path.includes("?") 
                ? (currentFullPath === item.path || (location.pathname === "/super-admin" && (!location.search || location.search === "") && item.path === "/super-admin?tab=overview"))
                : location.pathname === item.path)
            : item.children?.some(child => child.path && location.pathname === child.path);

        if (hasChildren) {
            return (
                <div key={item.id} className="space-y-1">
                    <button
                        onClick={() => toggleSubmenu(item.id)}
                        className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                            isActive
                                ? "text-slate-900 bg-slate-100 font-semibold"
                                : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                        }`}
                        title={collapsed ? item.title : undefined}
                    >
                        <div className="flex items-center gap-3">
                            <span className={isActive ? "text-blue-500" : ""}>
                                {renderIcon(item.icon)}
                            </span>
                            <span className={collapsed ? "lg:hidden truncate" : "truncate"}>{item.title}</span>
                        </div>
                        <span className={collapsed ? "lg:hidden" : ""}>
                            {isExpanded ? (
                                <Icons.ChevronDown size={16} />
                            ) : (
                                <Icons.ChevronRight size={16} />
                            )}
                        </span>
                    </button>
                    
                    {/* Collapsible Submenu */}
                    {isExpanded && (
                        <div className={`pl-9 space-y-1 mt-1 border-l border-slate-200 ml-5 ${collapsed ? "lg:hidden" : ""}`}>
                            {item.children?.map((child) => {
                                const isChildActive = child.path && location.pathname === child.path;
                                return (
                                    <NavLink
                                        key={child.id}
                                        to={child.path || "/"}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                            isChildActive
                                                ? "text-blue-600 font-semibold"
                                                : "text-slate-500 hover:text-slate-800 hover:translate-x-0.5"
                                        }`}
                                    >
                                        {child.icon && renderIcon(child.icon, 16)}
                                        <span className="truncate">{child.title}</span>
                                    </NavLink>
                                );
                            })}
                        </div>
                    )}
                </div>
            );
        }

        // Direct page link
        return (
            <NavLink
                key={item.id}
                to={item.path || "/"}
                onClick={() => setMobileOpen(false)}
                className={() =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                            ? "text-blue-600 bg-blue-50/70 font-semibold"
                            : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                    }`
                }
                title={collapsed ? item.title : undefined}
            >
                <div className="flex items-center gap-3">
                    <span className={isActive ? "text-blue-600" : ""}>
                        {renderIcon(item.icon)}
                    </span>
                    <span className={collapsed ? "lg:hidden truncate" : "truncate"}>{item.title}</span>
                </div>
            </NavLink>
        );
    };

    const sidebarClass = `fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-white text-slate-800 transition-all duration-300 border-r border-slate-200/80 w-64 ${
        collapsed ? "lg:w-20" : "lg:w-64"
    } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`;

    const schoolLogoUrl = resolveSchoolAssetUrl(tenant?.logo || tenant?.settings?.logoUrl);
    const schoolAddressText = formatSchoolAddress(tenant);
    const themeColor = tenant?.settings?.themeColor || "#2563eb";

    return (
        <>
            {/* Mobile Overlay Backdrop */}
            {mobileOpen && (
                <div 
                    className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside className={sidebarClass}>
                <div className="py-4 flex flex-col gap-2.5 px-4 border-b border-slate-200 w-full">
                    {tenant ? (
                        <div className="flex items-center gap-3 overflow-hidden w-full">
                            {schoolLogoUrl ? (
                                <img
                                    src={schoolLogoUrl}
                                    alt={`${tenant.name} Logo`}
                                    className="h-11 w-11 shrink-0 rounded-xl object-contain bg-slate-50 p-1 border border-slate-200 shadow-2xs"
                                />
                            ) : (
                                <div
                                    className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl text-white font-black text-lg shadow-sm"
                                    style={{ backgroundColor: themeColor }}
                                >
                                    {(tenant.name || "S").charAt(0).toUpperCase()}
                                </div>
                            )}
                            {!collapsed && (
                                <div className="min-w-0 flex-1">
                                    <span className="font-black text-xs text-slate-900 block truncate leading-tight">
                                        {tenant.name}
                                    </span>
                                    {tenant.tagline ? (
                                        <span className="text-[10px] text-slate-500 font-medium block truncate mt-0.5">
                                            {tenant.tagline}
                                        </span>
                                    ) : null}
                                    <span
                                        className="text-[9px] font-extrabold block mt-0.5 uppercase tracking-wider truncate"
                                        style={{ color: themeColor }}
                                    >
                                        {role.replace("_", " ")} Portal
                                    </span>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 overflow-hidden w-full">
                            <div className={`flex items-center justify-center w-full bg-slate-50 py-2 px-3 rounded-xl border border-slate-100 ${collapsed ? "lg:hidden" : ""}`}>
                                <img 
                                    src={logoImg} 
                                    alt="Nexora Logo" 
                                    className="h-14 w-auto object-contain max-w-full" 
                                />
                            </div>
                            <div className={`h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white font-extrabold text-lg shadow-md shadow-blue-500/20 hidden ${collapsed ? "lg:flex" : ""}`}>
                                N
                            </div>
                        </div>
                    )}
                    {tenant && !collapsed && (schoolAddressText || tenant.code) && (
                        <div className="px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-lg space-y-0.5">
                            {schoolAddressText && (
                                <span className="text-[10px] text-slate-600 font-medium block line-clamp-2 leading-snug">
                                    {schoolAddressText}
                                </span>
                            )}
                            {(tenant.code || tenant.phone) && (
                                <span className="text-[9px] text-slate-400 font-semibold block truncate">
                                    {[tenant.code ? `ID: ${tenant.code}` : "", tenant.phone || ""].filter(Boolean).join(" • ")}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Sidebar Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin scrollbar-thumb-slate-800">
                    {filteredItems.map((item) => renderSidebarItem(item))}
                </nav>

                {/* Quick info footer */}
                <div className={`border-t border-slate-200/60 p-4 bg-slate-50/50 ${collapsed ? "lg:hidden" : ""}`}>
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center font-bold text-blue-600 border border-blue-100 shadow-inner uppercase">
                            {user?.name ? user.name.charAt(0) : "U"}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-xs font-semibold text-slate-800 truncate max-w-[150px]">{user?.name || "User Account"}</span>
                            <span className="text-xxs text-slate-500 truncate max-w-[150px]">Academic Yr: 2026-27</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;