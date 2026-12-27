import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu, Search, User, LogOut, Settings, HelpCircle, ChevronDown, CheckCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import GlobalSearch from "../modals/GlobalSearch";
import { useTenant, resolveSchoolAssetUrl, formatSchoolAddress } from "../../context/TenantProvider";
import api from "../../services/api";

interface HeaderNotification {
    _id?: string;
    id?: string;
    read?: boolean;
    type?: string;
    title: string;
    message?: string;
    link?: string;
    createdAt?: string;
}

interface HeaderProps {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    setMobileOpen: (open: boolean) => void;
}

const Header = ({ collapsed, setCollapsed, setMobileOpen }: HeaderProps) => {
    const { user, logout } = useAuth();
    const { tenant } = useTenant();
    const navigate = useNavigate();
    const [searchOpen, setSearchOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);

    const role = user?.role || "";

    const isSuperAdminViewingSchool = role === "SUPER_ADMIN" && localStorage.getItem("superadmin_school_id");

    const handleExitSchoolView = () => {
        localStorage.removeItem("superadmin_school_id");
        localStorage.removeItem("superadmin_school_subdomain");
        localStorage.removeItem("tenantSubdomain");
        window.location.href = "/super-admin";
    };

    const [liveNotifications, setLiveNotifications] = useState<HeaderNotification[]>([]);

    useEffect(() => {
        let active = true;
        const loadNotifications = () => {
            api.get<{ data: HeaderNotification[] }>("/notifications")
                .then((res) => {
                    if (active && res.data?.data && Array.isArray(res.data.data)) {
                        setLiveNotifications(res.data.data);
                    }
                })
                .catch((err: unknown) => {
                    console.warn("Could not fetch notifications:", err);
                });
        };

        loadNotifications();
        const interval = setInterval(loadNotifications, 45000);
        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    const unreadCount = liveNotifications.filter((n) => !n.read).length;

    const handleNotificationClick = async (notif: HeaderNotification) => {
        setNotificationsOpen(false);
        if (!notif.read && notif._id) {
            try {
                await api.patch(`/notifications/${notif._id}/read`);
                setLiveNotifications((prev) =>
                    prev.map((n) => (n._id === notif._id ? { ...n, read: true } : n))
                );
            } catch (e) {
                console.warn("Failed to mark notification as read", e);
            }
        }
        if (notif.link) {
            navigate(notif.link);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await api.patch("/notifications/read-all");
            setLiveNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        } catch (e) {
            console.warn("Failed to mark all as read", e);
        }
    };

    const getNotificationIcon = (type?: string) => {
        switch (type) {
            case "FEE_OVERDUE":
            case "FEE_PAID":
                return "💳";
            case "LOW_ATTENDANCE":
                return "⚠️";
            case "LEAVE_REQUEST":
                return "📋";
            case "ACADEMICS":
                return "🎓";
            case "SYSTEM_UPGRADE":
                return "⚡";
            default:
                return "🔔";
        }
    };

    const profileRef = useRef<HTMLDivElement>(null);
    const notificationsRef = useRef<HTMLDivElement>(null);

    // Close dropdowns on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setProfileOpen(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
                setNotificationsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Setup global key listener for Ctrl+K
    useEffect(() => {
        const handleGlobalKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen(true);
            }
        };
        window.addEventListener("keydown", handleGlobalKey);
        return () => window.removeEventListener("keydown", handleGlobalKey);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-6 shadow-sm sticky top-0 z-30">
            {/* Left Section */}
            <div className="flex flex-1 items-center gap-2 sm:gap-3 min-w-0 pr-2">
                {/* Mobile Drawer Trigger */}
                <button
                    onClick={() => setMobileOpen(true)}
                    className="rounded-lg p-1.5 sm:p-2 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer shrink-0"
                    aria-label="Open menu"
                >
                    <Menu size={20} className="sm:w-[22px] sm:h-[22px]" />
                </button>

                {/* Desktop Collapse Toggle */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:block cursor-pointer shrink-0"
                    aria-label="Toggle sidebar"
                >
                    <Menu size={22} />
                </button>

                {(() => {
                    const headerLogo = resolveSchoolAssetUrl(tenant?.logo || tenant?.settings?.logoUrl);
                    const headerAddr = formatSchoolAddress(tenant);
                    const subMeta = [
                        isSuperAdminViewingSchool
                            ? "Super Admin Mode"
                            : tenant
                            ? `${user?.role?.replace("_", " ")} Portal`
                            : "Platform Control Console",
                        headerAddr,
                    ]
                        .filter(Boolean)
                        .join(" • ");
                    return (
                        <div className="flex items-center gap-2.5 flex-1 min-w-0 sm:flex-none sm:max-w-md">
                            {tenant && (
                                headerLogo ? (
                                    <img
                                        src={headerLogo}
                                        alt={tenant.name}
                                        className="h-8 w-8 rounded-lg object-contain border border-slate-200 bg-slate-50 p-0.5 shrink-0"
                                    />
                                ) : (
                                    <span
                                        className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                                        style={{ backgroundColor: tenant.settings?.themeColor || "#2563eb" }}
                                    >
                                        {tenant.name.charAt(0).toUpperCase()}
                                    </span>
                                )
                            )}
                            <div className="flex flex-col min-w-0">
                                <span className="text-xs sm:text-sm font-extrabold text-slate-800 leading-tight truncate">
                                    {tenant ? tenant.name : "Nexora Lab Technologies"}
                                </span>
                                <span className="text-[10px] sm:text-xs font-medium text-slate-500 mt-0.5 truncate">
                                    {subMeta}
                                </span>
                            </div>
                        </div>
                    );
                })()}

                {isSuperAdminViewingSchool && (
                    <div className="ml-1 sm:ml-2 flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] sm:text-xs font-bold shadow-2xs shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                        <span className="hidden sm:inline">Super Admin Mode</span>
                        <button
                            onClick={handleExitSchoolView}
                            className="ml-0.5 sm:ml-1.5 px-1.5 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-extrabold transition cursor-pointer text-[10px]"
                        >
                            Exit
                        </button>
                    </div>
                )}
            </div>

            {/* Center Section: Search shortcut */}
            <div className="hidden w-full max-w-sm lg:max-w-md xl:block mx-4">
                <button
                    onClick={() => setSearchOpen(true)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100/50 hover:border-slate-300 py-2 pl-3 pr-4 text-left text-sm text-slate-400 outline-none transition cursor-pointer"
                >
                    <div className="flex items-center gap-2 min-w-0">
                        <Search size={18} className="text-slate-400 shrink-0" />
                        <span className="truncate">Search students, teachers, alerts...</span>
                    </div>
                    <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xxs font-semibold text-slate-400 shadow-sm shrink-0">
                        Ctrl K
                    </span>
                </button>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                {/* Search icon for mobile/tablet screen */}
                <button
                    onClick={() => setSearchOpen(true)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 xl:hidden cursor-pointer"
                    aria-label="Search"
                >
                    <Search size={20} />
                </button>

                {/* Notifications Dropdown */}
                <div ref={notificationsRef} className="relative">
                    <button
                        onClick={() => setNotificationsOpen(!notificationsOpen)}
                        className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 cursor-pointer transition"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
                                {unreadCount > 9 ? "9+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {notificationsOpen && (
                        <div className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-80 sm:w-96 sm:max-w-none rounded-xl border border-slate-200 bg-white shadow-xl py-2 z-50 animate-fadeIn">
                            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-800 text-sm">Notifications & Alerts</span>
                                    {unreadCount > 0 && (
                                        <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-xxs font-bold text-red-600">
                                            {unreadCount} Unread
                                        </span>
                                    )}
                                </div>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAllRead}
                                        className="flex items-center gap-1 text-xxs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                                    >
                                        <CheckCheck size={12} />
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                                {liveNotifications.map((notif) => (
                                    <div
                                        key={notif._id || notif.id}
                                        onClick={() => handleNotificationClick(notif)}
                                        className={`flex gap-3 px-4 py-3 hover:bg-slate-50 text-left transition cursor-pointer ${
                                            !notif.read ? "bg-blue-50/40" : ""
                                        }`}
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-slate-200 text-sm shadow-2xs">
                                            {getNotificationIcon(notif.type)}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-1">
                                                <p className={`text-xs font-semibold truncate ${!notif.read ? "text-slate-900 font-bold" : "text-slate-700"}`}>
                                                    {notif.title}
                                                </p>
                                                {!notif.read && (
                                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600"></span>
                                                )}
                                            </div>
                                            <p className="text-xxs text-slate-500 mt-0.5 line-clamp-2">{notif.message}</p>
                                            {notif.createdAt && (
                                                <span className="text-[10px] text-slate-400 mt-1 block">
                                                    {new Date(notif.createdAt).toLocaleDateString("en-IN", {
                                                        day: "numeric",
                                                        month: "short"
                                                    })}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {liveNotifications.length === 0 && (
                                    <div className="px-4 py-6 text-center text-xs text-slate-400">
                                        No notifications found
                                    </div>
                                )}
                            </div>
                            <div className="border-t border-slate-100 px-4 pt-2.5 pb-1 text-center">
                                <Link
                                    to="/notifications"
                                    onClick={() => setNotificationsOpen(false)}
                                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                                >
                                    View all notifications →
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile Dropdown */}
                <div ref={profileRef} className="relative">
                    <button
                        onClick={() => setProfileOpen(!profileOpen)}
                        className="flex items-center gap-2 rounded-lg hover:bg-slate-100 p-1 transition cursor-pointer"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-bold uppercase shadow-sm">
                            {user?.name?.charAt(0) || "D"}
                        </div>
                        <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                            {/* User details */}
                            <div className="border-b border-slate-100 px-4 py-2.5">
                                <p className="text-sm font-bold text-slate-800 truncate">{user?.name || "User Account"}</p>
                                <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email || "user@school.com"}</p>
                                <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xxs font-semibold text-blue-600 border border-blue-100 mt-2 uppercase tracking-wide">
                                    {role ? role.replace("_", " ") : "Loading..."}
                                </span>
                            </div>

                            {/* Dropdown Options */}
                            <div className="py-1">
                                <Link
                                    to="/settings/profile"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                                >
                                    <User size={16} />
                                    <span>My Profile</span>
                                </Link>
                                {(role === "DIRECTOR" || role === "PRINCIPAL" || role === "SUPER_ADMIN") && (
                                    <Link
                                        to="/settings/profile"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                                    >
                                        <Settings size={16} />
                                        <span>Settings</span>
                                    </Link>
                                )}
                                <a
                                    href="#help"
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                                >
                                    <HelpCircle size={16} />
                                    <span>Help Support</span>
                                </a>
                            </div>

                            {/* Logout Action */}
                            <div className="border-t border-slate-100 pt-1">
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
                                >
                                    <LogOut size={16} />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Global Search Dialog Modal Overlay */}
            {searchOpen && <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
        </header>
    );
};

export default Header;