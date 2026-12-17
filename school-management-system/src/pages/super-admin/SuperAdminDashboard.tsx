import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
    Building2, Users, CreditCard, Sparkles, Plus,
    RefreshCw, Trash2, CheckCircle, XCircle, Calendar,
    Edit2, Loader2, ArrowRightLeft, Eye, Layers, Settings,
    Key, Megaphone, Search,
    Check, ExternalLink, Clock, Lock,
    AlertTriangle, TrendingUp, BarChart3,
    UserCheck, ShieldCheck, Globe, Copy, CheckCheck,
    X, AlertCircle, LayoutGrid, List
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

// ============================================================================
// ENVIRONMENT & ERROR HELPERS
// ============================================================================

const PAAS_HOSTS = [
    "vercel.app",
    "netlify.app",
    "onrender.com",
    "pages.dev",
    "github.io",
    "railway.app",
    "herokuapp.com",
    "web.app",
    "firebaseapp.com"
];

const isPaaSHost = (host: string): boolean =>
    PAAS_HOSTS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));

const isLocalDevHost = (host: string): boolean =>
    host === "localhost" || host === "127.0.0.1" || host.endsWith(".lvh.me");

const getTenantRootSuffix = (): string => {
    if (typeof window === "undefined") return ".lvh.me";
    const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
    if (isLocalDevHost(host)) return ".lvh.me";
    if (isPaaSHost(host)) return ` (${host})`;
    return `.${host}`;
};

const getTenantDisplayHost = (subdomain?: string | null): string => {
    const clean = (subdomain || "").trim().toLowerCase();
    if (!clean) return "Not assigned";
    if (typeof window === "undefined") return `${clean}.lvh.me`;
    const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
    if (isLocalDevHost(host)) return `${clean}.lvh.me`;
    if (isPaaSHost(host)) return `${host} / ${clean}`;
    return `${clean}.${host}`;
};

const getTenantUrl = (subdomain?: string | null): string => {
    const clean = (subdomain || "").trim().toLowerCase();
    if (typeof window === "undefined") return clean ? `http://${clean}.lvh.me:5173` : "";
    const { protocol, hostname, port, origin } = window.location;
    if (!clean) return origin;
    const cleanHost = hostname.toLowerCase().replace(/^www\./, "");
    if (isLocalDevHost(cleanHost)) {
        return `${protocol}//${clean}.lvh.me${port ? `:${port}` : ""}`;
    }
    if (isPaaSHost(cleanHost)) {
        return `${origin}/login`;
    }
    return `${protocol}//${clean}.${cleanHost}${port ? `:${port}` : ""}`;
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    if (err instanceof Error && err.message) return err.message;
    return fallback;
};

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface School {
    _id: string;
    name: string;
    code: string;
    subdomain: string;
    customDomain?: string;
    email: string;
    phone: string;
    address: string;
    status: "PENDING_APPROVAL" | "ACTIVE" | "INACTIVE" | "REJECTED";
    subscriptionPlan: string;
    requestedPlan?: string;
    requestedBillingCycle?: string;
    subscriptionStatus: "PENDING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "TRIAL";
    subscriptionExpiresAt: string;
    studentCount?: number;
    teacherCount?: number;
    director?: { name: string; email: string; phone?: string; status?: string } | null;
    pendingInvoice?: SubscriptionInvoice | null;
    rejectionReason?: string;
    createdAt?: string;
}

interface GeneratedCredentials {
    schoolName: string;
    schoolCode: string;
    subdomain: string;
    loginEmail: string;
    generatedPassword: string;
    plan: string;
    subscriptionStatus: string;
    expiresAt: string;
}

interface PlatformStats {
    totalSchools: number;
    activeSchools: number;
    inactiveSchools: number;
    pendingSchoolApprovals?: number;
    expiredSchools: number;
    trialSchools: number;
    plans: {
        FREE: number;
        STANDARD: number;
        PREMIUM: number;
        [key: string]: number;
    };
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    totalRevenue: number;
    estimatedMRR: number;
    recentSchools: {
        _id: string;
        name: string;
        code: string;
        subdomain: string;
        subscriptionPlan: string;
        subscriptionStatus: string;
        status: string;
        createdAt: string;
    }[];
}

interface Plan {
    _id: string;
    name: string;
    slug: string;
    description: string;
    priceMonthly: number;
    priceYearly: number;
    currency: string;
    maxStudents: number;
    maxTeachers: number;
    maxStorageGB: number;
    features: string[];
    isPopular: boolean;
    isActive: boolean;
    schoolCount?: number;
}

interface SubscriptionInvoice {
    _id: string;
    invoiceNumber: string;
    schoolId: { _id: string; name: string; subdomain: string; code: string } | string;
    schoolName: string;
    plan: string;
    amount: number;
    currency: string;
    billingCycle: string;
    periodMonths?: number;
    status: "PAID" | "PENDING" | "PENDING_APPROVAL" | "REJECTED" | "FAILED" | "CANCELLED";
    paymentMethod: string;
    transactionId: string;
    periodStart: string;
    periodEnd: string;
    notes?: string;
    rejectionReason?: string;
    requestedBy?: { name: string; email: string } | null;
    createdAt: string;
}

interface PlatformUser {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    status: "ACTIVE" | "INACTIVE";
    schoolId?: { _id: string; name: string; subdomain: string } | null;
    createdAt: string;
}

interface PlatformSettings {
    platformName: string;
    supportEmail: string;
    supportPhone: string;
    websiteUrl?: string;
    maintenanceMode: boolean;
    maintenanceMessage: string;
    broadcastAnnouncement: {
        active: boolean;
        title: string;
        message: string;
        type: "INFO" | "WARNING" | "ALERT";
        updatedAt?: string;
    };
    paymentGateway: {
        provider: string;
        testMode: boolean;
        keyId: string;
        upiId?: string;
        bankDetails?: string;
    };
}

export default function SuperAdminDashboard() {
    const [searchParams, setSearchParams] = useSearchParams();
    const currentTab = searchParams.get("tab") || "overview";

    // Global loading & errors
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    // Active Impersonation State Check
    const activeImpersonation = localStorage.getItem("superadmin_school_id");
    const activeSubdomain = localStorage.getItem("superadmin_school_subdomain");

    // Primary State
    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [schools, setSchools] = useState<School[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [invoices, setInvoices] = useState<SubscriptionInvoice[]>([]);
    const [users, setUsers] = useState<PlatformUser[]>([]);

    // Filter states for School list
    const [schoolSearch, setSchoolSearch] = useState("");
    const [schoolStatusFilter, setSchoolStatusFilter] = useState("ALL");
    const [schoolPlanFilter, setSchoolPlanFilter] = useState("ALL");
    const [schoolSort, setSchoolSort] = useState("NEWEST");
    const [schoolViewMode, setSchoolViewMode] = useState<"grid" | "table">("table");

    // Filter states for User list
    const [userSearch, setUserSearch] = useState("");
    const [userRoleFilter, setUserRoleFilter] = useState("ALL");
    const [userStatusFilter, setUserStatusFilter] = useState("ALL");

    // Filter states for Invoices list
    const [invoiceSearch, setInvoiceSearch] = useState("");
    const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("ALL");

    // Modals
    const [showCreateSchoolModal, setShowCreateSchoolModal] = useState(false);
    const [showSchoolDetailsModal, setShowSchoolDetailsModal] = useState<School | null>(null);
    const [showEditSchoolModal, setShowEditSchoolModal] = useState<School | null>(null);
    const [showRenewModal, setShowRenewModal] = useState<School | null>(null);
    const [showResetDirectorPasswordModal, setShowResetDirectorPasswordModal] = useState<School | null>(null);
    const [showResetUserPasswordModal, setShowResetUserPasswordModal] = useState<PlatformUser | null>(null);
    const [showCreatePlanModal, setShowCreatePlanModal] = useState(false);
    const [showEditPlanModal, setShowEditPlanModal] = useState<Plan | null>(null);
    const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false);
    const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
    const [showApproveSchoolModal, setShowApproveSchoolModal] = useState<School | null>(null);
    const [approveForm, setApproveForm] = useState({
        planSlug: "FREE",
        billingCycle: "YEARLY",
        customLoginEmail: "",
        customPassword: "",
        approvePendingInvoice: true
    });
    const [approvingSchool, setApprovingSchool] = useState(false);
    const [generatedCredentials, setGeneratedCredentials] = useState<GeneratedCredentials | null>(null);
    const [updatingInvoiceId, setUpdatingInvoiceId] = useState<string | null>(null);

    // Custom Danger / Confirmation Dialog State
    const [confirmModal, setConfirmModal] = useState<{
        open: boolean;
        title: string;
        message: string;
        confirmText: string;
        danger?: boolean;
        onConfirm: () => void;
    }>({
        open: false,
        title: "",
        message: "",
        confirmText: "Confirm",
        danger: true,
        onConfirm: () => {}
    });

    // Clipboard copy tracker
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const copyToClipboard = (text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(key);
        toast.success("Copied to clipboard!");
        setTimeout(() => setCopiedKey(null), 2000);
    };

    // Forms
    const [createSchoolForm, setCreateSchoolForm] = useState({
        name: "",
        subdomain: "",
        email: "",
        phone: "",
        address: "Campus Main Address",
        subscriptionPlan: "STANDARD",
        durationDays: "365",
        adminName: "",
        adminEmail: "",
        adminPassword: ""
    });
    const [creatingSchool, setCreatingSchool] = useState(false);

    const [editSchoolForm, setEditSchoolForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        subdomain: "",
        customDomain: ""
    });
    const [updatingSchool, setUpdatingSchool] = useState(false);

    const [renewForm, setRenewForm] = useState({
        subscriptionPlan: "STANDARD",
        subscriptionStatus: "ACTIVE",
        durationDays: "365",
        recordInvoice: true,
        amount: 49999,
        paymentMethod: "UPI"
    });
    const [renewing, setRenewing] = useState(false);

    const [resetPasswordVal, setResetPasswordVal] = useState("");
    const [resettingPassword, setResettingPassword] = useState(false);

    const [userResetPasswordVal, setUserResetPasswordVal] = useState("");
    const [resettingUserPassword, setResettingUserPassword] = useState(false);

    const [planForm, setPlanForm] = useState<{
        name: string;
        slug: string;
        description: string;
        priceMonthly: number;
        priceYearly: number;
        maxStudents: number;
        maxTeachers: number;
        maxStorageGB: number;
        featuresText: string;
        isPopular: boolean;
    }>({
        name: "",
        slug: "",
        description: "",
        priceMonthly: 0,
        priceYearly: 0,
        maxStudents: 500,
        maxTeachers: 50,
        maxStorageGB: 10,
        featuresText: "Student & Staff Management\nAttendance Tracking\nFee Receipts\nReport Cards",
        isPopular: false
    });
    const [submittingPlan, setSubmittingPlan] = useState(false);

    const [offlinePaymentForm, setOfflinePaymentForm] = useState({
        schoolId: "",
        plan: "STANDARD",
        amount: 49999,
        billingCycle: "YEARLY",
        paymentMethod: "UPI",
        transactionId: "",
        periodMonths: "12",
        notes: ""
    });
    const [recordingPayment, setRecordingPayment] = useState(false);

    const [adminForm, setAdminForm] = useState({
        name: "",
        email: "",
        password: "",
        phone: ""
    });
    const [creatingAdmin, setCreatingAdmin] = useState(false);

    const [settingsForm, setSettingsForm] = useState<PlatformSettings | null>(null);
    const [savingSettings, setSavingSettings] = useState(false);

    // ============================================================================
    // DATA FETCHING
    // ============================================================================

    const applyPlatformPayload = (
        statsData: PlatformStats,
        schoolsData: School[],
        plansData: Plan[],
        invoicesData: SubscriptionInvoice[],
        usersData: PlatformUser[],
        settingsData: PlatformSettings
    ) => {
        setStats(statsData);
        setSchools(schoolsData);
        setPlans(plansData);
        setInvoices(invoicesData);
        setUsers(usersData);
        setSettingsForm(settingsData);
        setError("");
    };

    const requestAllPlatformData = async () => {
        const [statsRes, schoolsRes, plansRes, invoicesRes, usersRes, settingsRes] = await Promise.all([
            api.get<{ data: PlatformStats }>("/super-admin/stats"),
            api.get<{ data: School[] }>("/super-admin/schools"),
            api.get<{ data: Plan[] }>("/super-admin/plans"),
            api.get<{ data: SubscriptionInvoice[] }>("/super-admin/invoices"),
            api.get<{ data: PlatformUser[] }>("/super-admin/users"),
            api.get<{ data: PlatformSettings }>("/super-admin/settings")
        ]);
        return {
            stats: statsRes.data.data,
            schools: schoolsRes.data.data,
            plans: plansRes.data.data,
            invoices: invoicesRes.data.data,
            users: usersRes.data.data,
            settings: settingsRes.data.data
        };
    };

    const fetchAllData = async (isManualRefresh = false) => {
        if (isManualRefresh) setRefreshing(true);
        try {
            const payload = await requestAllPlatformData();
            applyPlatformPayload(
                payload.stats,
                payload.schools,
                payload.plans,
                payload.invoices,
                payload.users,
                payload.settings
            );

            if (isManualRefresh) {
                toast.success("Platform data refreshed successfully!");
            }
        } catch (err: unknown) {
            console.error("Super Admin fetch error:", err);
            const msg = getErrorMessage(err, "Failed to load SaaS platform data.");
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        let active = true;
        requestAllPlatformData()
            .then((payload) => {
                if (!active) return;
                setStats(payload.stats);
                setSchools(payload.schools);
                setPlans(payload.plans);
                setInvoices(payload.invoices);
                setUsers(payload.users);
                setSettingsForm(payload.settings);
                setError("");
            })
            .catch((err: unknown) => {
                if (!active) return;
                console.error("Super Admin fetch error:", err);
                const msg = getErrorMessage(err, "Failed to load SaaS platform data.");
                setError(msg);
                toast.error(msg);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            if (confirmModal.open) {
                setConfirmModal((prev) => ({ ...prev, open: false }));
            } else if (generatedCredentials) {
                setGeneratedCredentials(null);
            } else if (showApproveSchoolModal) {
                setShowApproveSchoolModal(null);
            } else if (showResetUserPasswordModal) {
                setShowResetUserPasswordModal(null);
                setUserResetPasswordVal("");
            } else if (showResetDirectorPasswordModal) {
                setShowResetDirectorPasswordModal(null);
                setResetPasswordVal("");
            } else if (showCreateAdminModal) {
                setShowCreateAdminModal(false);
            } else if (showRecordPaymentModal) {
                setShowRecordPaymentModal(false);
            } else if (showCreatePlanModal || showEditPlanModal) {
                setShowCreatePlanModal(false);
                setShowEditPlanModal(null);
            } else if (showRenewModal) {
                setShowRenewModal(null);
            } else if (showEditSchoolModal) {
                setShowEditSchoolModal(null);
            } else if (showSchoolDetailsModal) {
                setShowSchoolDetailsModal(null);
            } else if (showCreateSchoolModal) {
                setShowCreateSchoolModal(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [
        confirmModal.open,
        generatedCredentials,
        showApproveSchoolModal,
        showResetUserPasswordModal,
        showResetDirectorPasswordModal,
        showCreateAdminModal,
        showRecordPaymentModal,
        showCreatePlanModal,
        showEditPlanModal,
        showRenewModal,
        showEditSchoolModal,
        showSchoolDetailsModal,
        showCreateSchoolModal
    ]);

    const dynamicPlanOptions = useMemo(() => {
        const defaults = [
            { slug: "FREE", label: "FREE (Trial / Basic)" },
            { slug: "STANDARD", label: "STANDARD (Growth)" },
            { slug: "PREMIUM", label: "PREMIUM (Enterprise)" }
        ];
        if (!plans.length) return defaults;

        const seen = new Set<string>();
        const activePlans = plans
            .filter((p) => p.isActive !== false && p.slug)
            .map((p) => {
                const slug = p.slug.toUpperCase();
                seen.add(slug);
                return {
                    slug,
                    label: `${slug} (${p.name})`
                };
            });

        defaults.forEach((d) => {
            if (!seen.has(d.slug)) {
                activePlans.push(d);
            }
        });
        return activePlans;
    }, [plans]);

    const setTab = (tabName: string) => {
        setSearchParams({ tab: tabName });
    };

    // Calculate dynamic pricing helper based on active plans
    const getPlanPrice = (planSlug: string, isYearly = true): number => {
        const found = plans.find(p => p.slug === planSlug);
        if (found) {
            return isYearly ? found.priceYearly : found.priceMonthly;
        }
        if (planSlug === "PREMIUM") return isYearly ? 99999 : 9999;
        if (planSlug === "STANDARD") return isYearly ? 49999 : 4999;
        return 0;
    };

    const formatExpiryDate = (dateStr?: string) => {
        if (!dateStr) return "Lifetime";
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? "Lifetime" : d.toLocaleDateString();
    };

    const checkIsExpired = (dateStr?: string) => {
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? false : d < new Date();
    };

    // ============================================================================
    // SCHOOL MANAGEMENT HANDLERS
    // ============================================================================

    const handleCreateSchool = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingSchool(true);
        try {
            await api.post("/super-admin/schools", createSchoolForm);
            toast.success("School tenant & Director account provisioned successfully!");
            setShowCreateSchoolModal(false);
            setCreateSchoolForm({
                name: "",
                subdomain: "",
                email: "",
                phone: "",
                address: "Campus Main Address",
                subscriptionPlan: "STANDARD",
                durationDays: "365",
                adminName: "",
                adminEmail: "",
                adminPassword: ""
            });
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to create school tenant"));
        } finally {
            setCreatingSchool(false);
        }
    };

    const handleOpenEditSchool = (school: School) => {
        setShowEditSchoolModal(school);
        setEditSchoolForm({
            name: school.name,
            email: school.email,
            phone: school.phone,
            address: school.address,
            subdomain: school.subdomain,
            customDomain: school.customDomain || ""
        });
    };

    const handleSaveEditSchool = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!showEditSchoolModal) return;
        setUpdatingSchool(true);
        try {
            const res = await api.put<{ data: School }>(`/super-admin/schools/${showEditSchoolModal._id}`, editSchoolForm);
            setSchools(schools.map(s => s._id === showEditSchoolModal._id ? { ...s, ...res.data.data } : s));
            toast.success("School profile updated successfully!");
            setShowEditSchoolModal(null);
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update school profile"));
        } finally {
            setUpdatingSchool(false);
        }
    };

    const handleToggleStatus = async (id: string, currentStatus: string) => {
        const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        try {
            await api.put(`/super-admin/schools/${id}/status`, { status: nextStatus });
            setSchools(schools.map(s => s._id === id ? { ...s, status: nextStatus } as School : s));
            toast.success(`School is now ${nextStatus === "ACTIVE" ? "Activated" : "Deactivated"}`);
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update school status"));
        }
    };

    const handleOpenRenew = (school: School) => {
        setShowRenewModal(school);
        const autoAmount = getPlanPrice(school.subscriptionPlan, true);
        setRenewForm({
            subscriptionPlan: school.subscriptionPlan,
            subscriptionStatus: school.subscriptionStatus === "PAST_DUE" ? "ACTIVE" : school.subscriptionStatus,
            durationDays: "365",
            recordInvoice: true,
            amount: autoAmount,
            paymentMethod: "UPI"
        });
    };

    const handleSaveRenew = async () => {
        if (!showRenewModal) return;
        setRenewing(true);
        try {
            const response = await api.put<{ data: School }>(
                `/super-admin/schools/${showRenewModal._id}/subscription`,
                renewForm
            );
            const updated = response.data.data;
            setSchools(schools.map(s => s._id === showRenewModal._id ? { ...s, ...updated } : s));
            toast.success(`Subscription updated for ${showRenewModal.name}!`);
            setShowRenewModal(null);
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to renew subscription"));
        } finally {
            setRenewing(false);
        }
    };

    const handleResetDirectorPassword = async () => {
        if (!showResetDirectorPasswordModal || !resetPasswordVal) return;
        setResettingPassword(true);
        try {
            await api.post(`/super-admin/schools/${showResetDirectorPasswordModal._id}/reset-admin-password`, {
                newPassword: resetPasswordVal
            });
            toast.success(`Director password updated for ${showResetDirectorPasswordModal.name}!`);
            setShowResetDirectorPasswordModal(null);
            setResetPasswordVal("");
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to reset password"));
        } finally {
            setResettingPassword(false);
        }
    };

    const promptDeleteSchool = (school: School) => {
        setConfirmModal({
            open: true,
            title: `Permanently Delete '${school.name}'?`,
            message: `This will permanently delete school tenant '${school.name}' (${getTenantDisplayHost(school.subdomain)}), all student enrollments, teacher staff, and user logins. This action CANNOT be reversed.`,
            confirmText: "Delete School Tenant",
            danger: true,
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, open: false }));
                try {
                    await api.delete(`/super-admin/schools/${school._id}`);
                    setSchools(schools.filter(s => s._id !== school._id));
                    toast.success(`School '${school.name}' permanently deleted`);
                    fetchAllData();
                } catch (err: unknown) {
                    toast.error(getErrorMessage(err, "Failed to delete school"));
                }
            }
        });
    };

    // Impersonate / Enter School Workspace
    const handleEnterSchoolWorkspace = (school: School) => {
        localStorage.setItem("superadmin_school_id", school._id);
        localStorage.setItem("superadmin_school_subdomain", school.subdomain);
        localStorage.setItem("tenantSubdomain", school.subdomain);
        toast.success(`Switching to workspace: ${school.name}...`);
        setTimeout(() => {
            window.location.href = "/dashboard";
        }, 500);
    };

    const handleClearImpersonation = () => {
        localStorage.removeItem("superadmin_school_id");
        localStorage.removeItem("superadmin_school_subdomain");
        localStorage.removeItem("tenantSubdomain");
        toast.success("Impersonation session cleared");
        window.location.reload();
    };

    // ============================================================================
    // PLAN MANAGEMENT HANDLERS
    // ============================================================================

    const handleSavePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingPlan(true);
        try {
            const featuresArray = planForm.featuresText
                .split("\n")
                .map(f => f.trim())
                .filter(Boolean);

            if (showEditPlanModal) {
                await api.put(`/super-admin/plans/${showEditPlanModal._id}`, {
                    ...planForm,
                    features: featuresArray
                });
                toast.success("Subscription plan updated successfully!");
                setShowEditPlanModal(null);
            } else {
                await api.post("/super-admin/plans", {
                    ...planForm,
                    features: featuresArray
                });
                toast.success("New subscription plan published successfully!");
                setShowCreatePlanModal(false);
            }
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to save plan"));
        } finally {
            setSubmittingPlan(false);
        }
    };

    const handleOpenEditPlan = (plan: Plan) => {
        setShowEditPlanModal(plan);
        setPlanForm({
            name: plan.name,
            slug: plan.slug,
            description: plan.description,
            priceMonthly: plan.priceMonthly,
            priceYearly: plan.priceYearly,
            maxStudents: plan.maxStudents,
            maxTeachers: plan.maxTeachers,
            maxStorageGB: plan.maxStorageGB,
            featuresText: plan.features.join("\n"),
            isPopular: plan.isPopular
        });
    };

    const promptDeletePlan = (plan: Plan) => {
        setConfirmModal({
            open: true,
            title: `Delete Plan '${plan.name}'?`,
            message: `Are you sure you want to delete the plan package '${plan.name}'? Existing schools on this plan will not be broken, but new schools cannot select it.`,
            confirmText: "Delete Plan",
            danger: true,
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, open: false }));
                try {
                    await api.delete(`/super-admin/plans/${plan._id}`);
                    toast.success(`Plan '${plan.name}' removed`);
                    fetchAllData();
                } catch (err: unknown) {
                    toast.error(getErrorMessage(err, "Failed to delete plan"));
                }
            }
        });
    };

    // ============================================================================
    // BILLING & RECORD OFFLINE PAYMENT
    // ============================================================================

    const handleRecordPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setRecordingPayment(true);
        try {
            await api.post("/super-admin/invoices", offlinePaymentForm);
            toast.success("Payment recorded and school subscription renewed!");
            setShowRecordPaymentModal(false);
            setOfflinePaymentForm({
                schoolId: "",
                plan: "STANDARD",
                amount: 49999,
                billingCycle: "YEARLY",
                paymentMethod: "UPI",
                transactionId: "",
                periodMonths: "12",
                notes: ""
            });
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to record payment"));
        } finally {
            setRecordingPayment(false);
        }
    };

    const handleUpdateInvoiceStatus = async (
        invoiceId: string,
        status: SubscriptionInvoice["status"]
    ) => {
        setUpdatingInvoiceId(invoiceId);
        try {
            await api.put(`/super-admin/invoices/${invoiceId}/status`, { status });
            setInvoices((prev) =>
                prev.map((inv) => (inv._id === invoiceId ? { ...inv, status } : inv))
            );
            toast.success(`Invoice marked as ${status}`);
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update invoice status"));
        } finally {
            setUpdatingInvoiceId(null);
        }
    };

    const handleApproveInvoice = async (inv: SubscriptionInvoice) => {
        setUpdatingInvoiceId(inv._id);
        try {
            await api.put(`/super-admin/invoices/${inv._id}/approve`, {});
            toast.success(`Approved ${inv.plan} plan for ${inv.schoolName}!`);
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to approve request"));
        } finally {
            setUpdatingInvoiceId(null);
        }
    };

    const promptRejectInvoice = (inv: SubscriptionInvoice) => {
        setConfirmModal({
            open: true,
            title: `Reject Request ${inv.invoiceNumber}?`,
            message: `Reject plan upgrade request for '${inv.schoolName}' (${inv.plan} • ₹${inv.amount.toLocaleString("en-IN")} • UTR: ${inv.transactionId})?`,
            confirmText: "Reject Request",
            danger: true,
            onConfirm: async () => {
                setConfirmModal((prev) => ({ ...prev, open: false }));
                setUpdatingInvoiceId(inv._id);
                try {
                    await api.put(`/super-admin/invoices/${inv._id}/reject`, {
                        reason: "Transaction reference could not be verified by Super Admin"
                    });
                    toast.success(`Rejected request ${inv.invoiceNumber}`);
                    fetchAllData();
                } catch (err: unknown) {
                    toast.error(getErrorMessage(err, "Failed to reject request"));
                } finally {
                    setUpdatingInvoiceId(null);
                }
            }
        });
    };

    const pendingApprovalInvoices = useMemo(
        () => invoices.filter((inv) => inv.status === "PENDING_APPROVAL"),
        [invoices]
    );

    const pendingSchoolRequests = useMemo(
        () => schools.filter((s) => s.status === "PENDING_APPROVAL"),
        [schools]
    );

    const handleOpenApproveSchoolModal = (school: School) => {
        const preferredPlan = (school.pendingInvoice?.plan || school.requestedPlan || school.subscriptionPlan || "FREE").toUpperCase();
        const preferredCycle = (school.pendingInvoice?.billingCycle || school.requestedBillingCycle || "YEARLY").toUpperCase();
        setApproveForm({
            planSlug: preferredPlan,
            billingCycle: preferredCycle,
            customLoginEmail: school.director?.email || "",
            customPassword: "",
            approvePendingInvoice: true
        });
        setShowApproveSchoolModal(school);
    };

    const handleApproveSchoolSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!showApproveSchoolModal) return;
        if (approveForm.customPassword.trim() && approveForm.customPassword.trim().length < 6) {
            toast.error("Custom password must be at least 6 characters long");
            return;
        }
        setApprovingSchool(true);
        try {
            const res = await api.put<{ data: { credentials: GeneratedCredentials } }>(
                `/super-admin/schools/${showApproveSchoolModal._id}/approve`,
                {
                    planSlug: approveForm.planSlug,
                    billingCycle: approveForm.billingCycle,
                    customLoginEmail: approveForm.customLoginEmail.trim() || undefined,
                    customPassword: approveForm.customPassword.trim() || undefined,
                    approvePendingInvoice: approveForm.approvePendingInvoice
                }
            );
            toast.success(`Approved ${showApproveSchoolModal.name} and generated credentials!`);
            setShowApproveSchoolModal(null);
            if (res.data?.data?.credentials) {
                setGeneratedCredentials(res.data.data.credentials);
            }
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to approve school registration"));
        } finally {
            setApprovingSchool(false);
        }
    };

    const handleRejectSchoolRequest = (school: School) => {
        setConfirmModal({
            open: true,
            title: `Reject Registration for '${school.name}'?`,
            message: `This will reject the school onboarding request (${school.code}) and keep Director login disabled.`,
            confirmText: "Reject Registration",
            danger: true,
            onConfirm: async () => {
                setConfirmModal((prev) => ({ ...prev, open: false }));
                try {
                    await api.put(`/super-admin/schools/${school._id}/reject`, {
                        reason: "Declined by Super Admin during verification"
                    });
                    toast.success(`Rejected request for ${school.name}`);
                    fetchAllData();
                } catch (err: unknown) {
                    toast.error(getErrorMessage(err, "Failed to reject registration"));
                }
            }
        });
    };

    // ============================================================================
    // USER MANAGEMENT & ADD ADMIN
    // ============================================================================

    const handleCreateSuperAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingAdmin(true);
        try {
            await api.post("/super-admin/users/super-admin", adminForm);
            toast.success("New Super Admin operator account registered!");
            setShowCreateAdminModal(false);
            setAdminForm({ name: "", email: "", password: "", phone: "" });
            fetchAllData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to create Super Admin"));
        } finally {
            setCreatingAdmin(false);
        }
    };

    const handleToggleUserStatus = async (user: PlatformUser) => {
        const nextStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        try {
            await api.put(`/super-admin/users/${user._id}/status`, { status: nextStatus });
            setUsers(users.map(u => u._id === user._id ? { ...u, status: nextStatus } : u));
            toast.success(`User account status: ${nextStatus}`);
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update user status"));
        }
    };

    const handleResetUserPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!showResetUserPasswordModal || userResetPasswordVal.length < 6) {
            toast.error("Password must be at least 6 characters long");
            return;
        }
        setResettingUserPassword(true);
        try {
            await api.put(`/super-admin/users/${showResetUserPasswordModal._id}/reset-password`, {
                newPassword: userResetPasswordVal
            });
            toast.success(`Password updated for ${showResetUserPasswordModal.email}`);
            setShowResetUserPasswordModal(null);
            setUserResetPasswordVal("");
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to reset user password"));
        } finally {
            setResettingUserPassword(false);
        }
    };

    // ============================================================================
    // GLOBAL SETTINGS & BROADCASTS
    // ============================================================================

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!settingsForm) return;
        setSavingSettings(true);
        try {
            await api.put("/super-admin/settings", settingsForm);
            toast.success("Platform settings and broadcast banner updated!");
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to save settings"));
        } finally {
            setSavingSettings(false);
        }
    };

    // ============================================================================
    // FILTERED & SORTED DATA
    // ============================================================================

    const filteredSchools = useMemo(() => {
        const result = schools.filter(s => {
            const matchesSearch = schoolSearch === "" ||
                s.name.toLowerCase().includes(schoolSearch.toLowerCase()) ||
                s.subdomain.toLowerCase().includes(schoolSearch.toLowerCase()) ||
                s.code.toLowerCase().includes(schoolSearch.toLowerCase()) ||
                s.email.toLowerCase().includes(schoolSearch.toLowerCase()) ||
                (s.director?.name && s.director.name.toLowerCase().includes(schoolSearch.toLowerCase()));

            const isExpired = checkIsExpired(s.subscriptionExpiresAt);
            let matchesStatus = true;
            if (schoolStatusFilter === "ACTIVE") matchesStatus = s.status === "ACTIVE" && !isExpired;
            else if (schoolStatusFilter === "PENDING_APPROVAL") matchesStatus = s.status === "PENDING_APPROVAL";
            else if (schoolStatusFilter === "REJECTED") matchesStatus = s.status === "REJECTED";
            else if (schoolStatusFilter === "INACTIVE") matchesStatus = s.status === "INACTIVE";
            else if (schoolStatusFilter === "EXPIRED") matchesStatus = isExpired;
            else if (schoolStatusFilter === "TRIAL") matchesStatus = s.subscriptionStatus === "TRIAL";

            const matchesPlan = schoolPlanFilter === "ALL" || s.subscriptionPlan === schoolPlanFilter;

            return matchesSearch && matchesStatus && matchesPlan;
        });

        // Sorting
        result.sort((a, b) => {
            if (schoolSort === "NAME") return a.name.localeCompare(b.name);
            if (schoolSort === "STUDENTS") return (b.studentCount || 0) - (a.studentCount || 0);
            if (schoolSort === "EXPIRY") return new Date(a.subscriptionExpiresAt).getTime() - new Date(b.subscriptionExpiresAt).getTime();
            // Default: NEWEST
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });

        return result;
    }, [schools, schoolSearch, schoolStatusFilter, schoolPlanFilter, schoolSort]);

    const filteredUsers = useMemo(() => {
        return users.filter(u => {
            const matchesSearch = userSearch === "" ||
                u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                (u.phone && u.phone.includes(userSearch));

            const matchesRole = userRoleFilter === "ALL" || u.role === userRoleFilter;
            const matchesStatus = userStatusFilter === "ALL" || u.status === userStatusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, userSearch, userRoleFilter, userStatusFilter]);

    const filteredInvoices = useMemo(() => {
        return invoices.filter(inv => {
            const matchesSearch = invoiceSearch === "" ||
                inv.invoiceNumber.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
                inv.schoolName.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
                inv.transactionId.toLowerCase().includes(invoiceSearch.toLowerCase());

            const matchesStatus = invoiceStatusFilter === "ALL" || inv.status === invoiceStatusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [invoices, invoiceSearch, invoiceStatusFilter]);

    if (loading) {
        return (
            <div className="flex min-h-[75vh] flex-col items-center justify-center bg-slate-50 gap-4 p-6 text-center">
                <div className="relative flex items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/30 animate-pulse">
                        <Sparkles className="h-8 w-8" />
                    </div>
                    <Loader2 className="h-20 w-20 animate-spin text-blue-600 absolute -inset-2 opacity-50" />
                </div>
                <h3 className="text-lg font-black text-slate-800 tracking-tight mt-2">Loading SaaS Platform Center...</h3>
                <p className="text-xs text-slate-400 max-w-sm">
                    Connecting to multi-tenant clusters, aggregating platform ledgers, and synchronizing tenant status.
                </p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-full overflow-x-clip bg-slate-50/70 text-slate-800 font-sans pb-16 space-y-5">
            {/* Active Impersonation Top Banner */}
            {activeImpersonation && (
                <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white px-4 py-3 rounded-2xl shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-semibold">
                    <div className="flex items-start sm:items-center gap-2 min-w-0">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 sm:mt-0 animate-bounce" />
                        <span className="break-words min-w-0">
                            Active Workspace Session in memory: <strong className="underline underline-offset-2 break-all">{getTenantDisplayHost(activeSubdomain || "school")}</strong>
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                            href="/dashboard"
                            className="bg-white text-orange-700 hover:bg-orange-50 px-3 py-1.5 rounded-xl text-xxs font-black transition uppercase tracking-wider flex items-center gap-1 shadow-sm"
                        >
                            Return to School &rarr;
                        </a>
                        <button
                            onClick={handleClearImpersonation}
                            className="bg-orange-700/60 hover:bg-orange-800 text-white px-3 py-1.5 rounded-xl text-xxs font-bold transition cursor-pointer"
                        >
                            Clear
                        </button>
                    </div>
                </div>
            )}

            {/* Platform Master Header */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-4 sm:p-6 md:p-8 text-white shadow-xl shadow-slate-900/10 border border-slate-700/40">
                {/* Background ambient glow circles */}
                <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 sm:gap-5">
                    <div className="min-w-0">
                        <div className="flex items-start sm:items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/30">
                                <Sparkles className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-lg sm:text-xl md:text-2xl font-black tracking-tight text-white">
                                        SaaS Platform Control Center
                                    </h1>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30 shrink-0">
                                        Multi-Tenant
                                    </span>
                                </div>
                                <p className="text-xs text-slate-300/80 font-normal mt-1 leading-relaxed">
                                    Full orchestration: provision school tenants, configure subscription plans, inspect billing, and manage platform operators.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Header Action Buttons */}
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
                        <button
                            onClick={() => fetchAllData(true)}
                            disabled={refreshing}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 px-3.5 py-2.5 sm:py-2 text-xs font-bold text-slate-200 transition active:scale-95 cursor-pointer backdrop-blur-xs disabled:opacity-50"
                            title="Refresh live multi-tenant state"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${refreshing ? "animate-spin text-blue-400" : ""}`} />
                            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
                        </button>
                        <button
                            onClick={() => setShowRecordPaymentModal(true)}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/40 px-3.5 py-2.5 sm:py-2 text-xs font-bold text-indigo-200 transition active:scale-95 cursor-pointer backdrop-blur-xs"
                        >
                            <CreditCard className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                            <span>Record Payment</span>
                        </button>
                        <button
                            onClick={() => setShowCreateSchoolModal(true)}
                            className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-4 py-2.5 sm:py-2 text-xs font-black text-white shadow-lg shadow-blue-600/30 transition active:scale-95 cursor-pointer"
                        >
                            <Plus className="h-4 w-4 shrink-0" />
                            <span>Provision School</span>
                        </button>
                    </div>
                </div>

                {/* Platform Ticker Bar */}
                <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-slate-300 tabular-nums">
                    <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block truncate">Total Tenants</span>
                        <span className="text-sm sm:text-lg font-black text-white block truncate">{stats?.totalSchools || 0} Schools</span>
                    </div>
                    <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block truncate">Monthly Recurring (MRR)</span>
                        <span className="text-sm sm:text-lg font-black text-emerald-400 block truncate">₹{(stats?.estimatedMRR || 0).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block truncate">Active Students</span>
                        <span className="text-sm sm:text-lg font-black text-blue-300 block truncate">{(stats?.totalStudents || 0).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block truncate">Active Status</span>
                        <span className="text-sm sm:text-lg font-black text-emerald-300 flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                            <span className="truncate">Online 100%</span>
                        </span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                        <span>{error}</span>
                    </div>
                    <button onClick={() => fetchAllData(true)} className="underline hover:text-rose-900 cursor-pointer">
                        Retry
                    </button>
                </div>
            )}

            {/* Navigation Tabs Bar - Modern Scrollable Pill Style */}
            <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-1.5 shadow-sm overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1 min-w-max">
                    {[
                        { id: "overview", label: "Overview & Analytics", count: null, icon: BarChart3 },
                        { id: "schools", label: "School Tenants", count: schools.length, alertCount: pendingSchoolRequests.length, icon: Building2 },
                        { id: "plans", label: "SaaS Plans", count: plans.length, icon: Layers },
                        { id: "billing", label: "Billing & Ledger", count: invoices.length, alertCount: pendingApprovalInvoices.length, icon: CreditCard },
                        { id: "users", label: "Platform Users", count: users.length, icon: Users },
                        { id: "settings", label: "System & Broadcasts", count: null, icon: Settings }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const isActive = currentTab === tab.id;
                        const pendingAlert = "alertCount" in tab && tab.alertCount ? tab.alertCount : 0;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setTab(tab.id)}
                                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                                    isActive
                                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                                }`}
                            >
                                <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                                <span>{tab.label}</span>
                                {pendingAlert > 0 ? (
                                    <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white animate-pulse">
                                        {pendingAlert} Pending
                                    </span>
                                ) : tab.count !== null ? (
                                    <span
                                        className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                                            isActive
                                                ? "bg-white/20 text-white"
                                                : "bg-slate-100 text-slate-500"
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                ) : null}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ============================================================================
                TAB 1: OVERVIEW & ANALYTICS
               ============================================================================ */}
            {currentTab === "overview" && (
                <div className="space-y-6 animate-fadeIn">
                    {pendingSchoolRequests.length > 0 && (
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                            <div className="flex items-start gap-3">
                                <div className="h-10 w-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                                    <Clock className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-amber-950">
                                        {pendingSchoolRequests.length} Pending School Registration Request{pendingSchoolRequests.length > 1 ? "s" : ""}
                                    </h3>
                                    <p className="text-xs text-amber-900 mt-0.5">
                                        New schools are awaiting approval to generate their official School ID, Login ID, and Password.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setTab("schools")}
                                className="rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-black text-white shadow-xs transition cursor-pointer shrink-0"
                            >
                                Review &amp; Approve Queue
                            </button>
                        </div>
                    )}
                    {/* Primary KPI Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                        {/* Card 1: Total Schools */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition relative overflow-hidden group flex flex-col justify-between">
                            <div className="absolute top-0 right-0 h-24 w-24 bg-blue-500/5 rounded-full -mr-8 -mt-8 pointer-events-none group-hover:scale-110 transition" />
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider truncate">
                                        School Tenants
                                    </span>
                                    <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                                        <Building2 className="h-5 w-5" />
                                    </span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tabular-nums">{stats?.totalSchools || 0}</h3>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-3 pt-3 border-t border-slate-100 text-[11px] font-bold tabular-nums">
                                <span className="text-emerald-600 flex items-center gap-1">
                                    <CheckCircle className="h-3.5 w-3.5 shrink-0" /> {stats?.activeSchools || 0} Active
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-amber-600 flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 shrink-0" /> {stats?.trialSchools || 0} Trial
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-rose-600 flex items-center gap-1">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {stats?.expiredSchools || 0} Expired
                                </span>
                            </div>
                        </div>

                        {/* Card 2: Estimated MRR */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition relative overflow-hidden group flex flex-col justify-between">
                            <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full -mr-8 -mt-8 pointer-events-none group-hover:scale-110 transition" />
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider truncate">
                                        Estimated Monthly MRR
                                    </span>
                                    <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                                        <TrendingUp className="h-5 w-5" />
                                    </span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tabular-nums">
                                    ₹{(stats?.estimatedMRR || 0).toLocaleString("en-IN")}
                                </h3>
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                                <span>Platform Total Ledger:</span>
                                <span className="font-bold text-slate-800">₹{(stats?.totalRevenue || 0).toLocaleString("en-IN")}</span>
                            </div>
                        </div>

                        {/* Card 3: Platform Students */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition relative overflow-hidden group flex flex-col justify-between">
                            <div className="absolute top-0 right-0 h-24 w-24 bg-purple-500/5 rounded-full -mr-8 -mt-8 pointer-events-none group-hover:scale-110 transition" />
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider truncate">
                                        Platform Students
                                    </span>
                                    <span className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0">
                                        <Users className="h-5 w-5" />
                                    </span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tabular-nums">
                                    {(stats?.totalStudents || 0).toLocaleString("en-IN")}
                                </h3>
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                                <span>Teaching Faculty:</span>
                                <span className="font-bold text-purple-700">{(stats?.totalTeachers || 0).toLocaleString("en-IN")} Teachers</span>
                            </div>
                        </div>

                        {/* Card 4: Platform Users */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition relative overflow-hidden group flex flex-col justify-between">
                            <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full -mr-8 -mt-8 pointer-events-none group-hover:scale-110 transition" />
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider truncate">
                                        Total Auth Accounts
                                    </span>
                                    <span className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                                        <UserCheck className="h-5 w-5" />
                                    </span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tabular-nums">
                                    {(stats?.totalUsers || 0).toLocaleString("en-IN")}
                                </h3>
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500 flex flex-wrap items-center justify-between gap-2">
                                <span>Multi-Tenant Auth:</span>
                                <span className="font-bold text-emerald-600 flex items-center gap-1">
                                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" /> JWT Secure
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Breakdown & Quick Links Row */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        {/* Subscription Tier Distribution */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-indigo-600" />
                                    Subscription Tier Distribution
                                </h4>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live</span>
                            </div>

                            <div className="space-y-3.5 pt-2">
                                {/* PREMIUM */}
                                <div>
                                    <div className="flex justify-between text-xs font-bold mb-1.5">
                                        <span className="text-slate-700 flex items-center gap-1.5">
                                            <span className="h-2 w-2 rounded-full bg-purple-600" /> Enterprise Premium
                                        </span>
                                        <span className="text-purple-700 font-extrabold">{stats?.plans?.PREMIUM || 0} Schools</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full transition-all duration-500"
                                            style={{
                                                width: `${stats?.totalSchools ? ((stats.plans.PREMIUM || 0) / stats.totalSchools) * 100 : 0}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* STANDARD */}
                                <div>
                                    <div className="flex justify-between text-xs font-bold mb-1.5">
                                        <span className="text-slate-700 flex items-center gap-1.5">
                                            <span className="h-2 w-2 rounded-full bg-blue-600" /> Growth Standard
                                        </span>
                                        <span className="text-blue-700 font-extrabold">{stats?.plans?.STANDARD || 0} Schools</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500"
                                            style={{
                                                width: `${stats?.totalSchools ? ((stats.plans.STANDARD || 0) / stats.totalSchools) * 100 : 0}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* FREE / TRIAL */}
                                <div>
                                    <div className="flex justify-between text-xs font-bold mb-1.5">
                                        <span className="text-slate-700 flex items-center gap-1.5">
                                            <span className="h-2 w-2 rounded-full bg-amber-500" /> Free / 14-Day Trial
                                        </span>
                                        <span className="text-amber-700 font-extrabold tabular-nums">{stats?.plans?.FREE || 0} Schools</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-500"
                                            style={{
                                                width: `${stats?.totalSchools ? ((stats.plans.FREE || 0) / stats.totalSchools) * 100 : 0}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Dynamic Custom Plans (if any beyond FREE/STANDARD/PREMIUM) */}
                                {Object.entries(stats?.plans || {})
                                    .filter(([slug]) => !["FREE", "STANDARD", "PREMIUM"].includes(slug))
                                    .map(([slug, count]) => (
                                        <div key={slug}>
                                            <div className="flex justify-between text-xs font-bold mb-1.5">
                                                <span className="text-slate-700 flex items-center gap-1.5">
                                                    <span className="h-2 w-2 rounded-full bg-emerald-600" /> {slug}
                                                </span>
                                                <span className="text-emerald-700 font-extrabold tabular-nums">{count} Schools</span>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${stats?.totalSchools ? (count / stats.totalSchools) * 100 : 0}%`
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                                <span className="text-slate-500">
                                    Expired: <b className="text-rose-600">{stats?.expiredSchools || 0}</b>
                                </span>
                                <button
                                    onClick={() => setTab("schools")}
                                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                                >
                                    Manage Tenants &rarr;
                                </button>
                            </div>
                        </div>

                        {/* Recent Provisioned Schools Feed */}
                        <div className="xl:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0">
                                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                                        <Building2 className="h-4 w-4 text-blue-600 shrink-0" />
                                        <span className="truncate">Recently Provisioned School Tenants</span>
                                    </h4>
                                    <p className="text-[11px] text-slate-400 mt-0.5">Quick access to the newest onboarded institutions</p>
                                </div>
                                <button
                                    onClick={() => setTab("schools")}
                                    className="text-xs font-bold text-blue-600 hover:underline cursor-pointer shrink-0"
                                >
                                    View All ({schools.length}) &rarr;
                                </button>
                            </div>

                            <div className="divide-y divide-slate-100">
                                {schools.slice(0, 5).map((school) => {
                                    const isExpired = checkIsExpired(school.subscriptionExpiresAt);
                                    return (
                                        <div key={school._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 rounded-xl px-2.5 transition">
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-sm shrink-0">
                                                    {school.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <h5 className="font-bold text-xs text-slate-900 flex flex-wrap items-center gap-1.5 min-w-0">
                                                        <span className="truncate">{school.name}</span>
                                                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 font-bold shrink-0">
                                                            {school.code}
                                                        </span>
                                                    </h5>
                                                    <p className="text-[11px] font-mono mt-0.5 flex items-center gap-1 min-w-0">
                                                        {school.subdomain ? (
                                                            <>
                                                                <span className="text-blue-600 truncate">{getTenantDisplayHost(school.subdomain)}</span>
                                                                <button
                                                                    onClick={() => copyToClipboard(getTenantUrl(school.subdomain), school._id)}
                                                                    className="text-slate-400 hover:text-blue-600 cursor-pointer shrink-0"
                                                                    title="Copy Tenant URL"
                                                                >
                                                                    {copiedKey === school._id ? <CheckCheck className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <span className="text-slate-400 italic font-sans">Subdomain not set</span>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                        school.subscriptionPlan === "PREMIUM"
                                                            ? "bg-purple-50 text-purple-700 border border-purple-200"
                                                            : school.subscriptionPlan === "STANDARD"
                                                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                                                            : "bg-slate-100 text-slate-700 border border-slate-200"
                                                    }`}
                                                >
                                                    {school.subscriptionPlan || "FREE"}
                                                </span>

                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                        isExpired
                                                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                            : school.status === "ACTIVE"
                                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                            : "bg-slate-100 text-slate-600"
                                                    }`}
                                                >
                                                    {isExpired ? "EXPIRED" : school.status}
                                                </span>

                                                <button
                                                    onClick={() => handleEnterSchoolWorkspace(school)}
                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-bold transition cursor-pointer"
                                                    title="Impersonate & login into this school workspace"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    <span>Inspect</span>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}

                                {schools.length === 0 && (
                                    <div className="py-8 text-center text-slate-400 text-xs font-medium">
                                        No school organizations registered yet.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================================
                TAB 2: SCHOOL TENANTS MANAGEMENT
               ============================================================================ */}
            {currentTab === "schools" && (
                <div className="space-y-4 animate-fadeIn">
                    {/* Pending School Onboarding Requests Queue */}
                    {pendingSchoolRequests.length > 0 && (
                        <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50/40 border border-amber-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="h-9 w-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                                        <Clock className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-black text-slate-900">
                                            Pending School Registration Requests ({pendingSchoolRequests.length})
                                        </h3>
                                        <p className="text-xs text-slate-600">
                                            Approve to activate workspace and generate official School Code, Director Login ID &amp; Password.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                {pendingSchoolRequests.map((reqSchool) => (
                                    <div
                                        key={reqSchool._id}
                                        className="bg-white border border-amber-200/80 rounded-xl p-4 flex flex-col justify-between gap-3 shadow-2xs"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className="font-black text-sm text-slate-900">{reqSchool.name}</h4>
                                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px] font-bold">
                                                        {reqSchool.code}
                                                    </span>
                                                </div>
                                                <p className="font-mono text-[11px] text-blue-600 mt-0.5 truncate">
                                                    {getTenantDisplayHost(reqSchool.subdomain)}
                                                </p>
                                            </div>
                                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black uppercase">
                                                {reqSchool.requestedPlan || reqSchool.subscriptionPlan || "FREE"} • {reqSchool.requestedBillingCycle || "YEARLY"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                                            <div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Director</span>
                                                <span className="font-bold text-slate-800">{reqSchool.director?.name || "N/A"}</span>
                                                <div className="text-[11px] text-slate-500 truncate">{reqSchool.director?.email}</div>
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase block">School Contact</span>
                                                <span className="font-semibold text-slate-700">{reqSchool.phone}</span>
                                                <div className="text-[11px] text-slate-500 truncate">{reqSchool.email}</div>
                                            </div>
                                        </div>

                                        {reqSchool.pendingInvoice && (
                                            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                                                <span>
                                                    UTR/Ref: <strong className="font-mono">{reqSchool.pendingInvoice.transactionId}</strong> ({reqSchool.pendingInvoice.paymentMethod})
                                                </span>
                                                <span className="font-black">₹{reqSchool.pendingInvoice.amount.toLocaleString("en-IN")}</span>
                                            </div>
                                        )}

                                        <div className="flex items-center justify-end gap-2 pt-1">
                                            <button
                                                onClick={() => handleRejectSchoolRequest(reqSchool)}
                                                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                onClick={() => handleOpenApproveSchoolModal(reqSchool)}
                                                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition cursor-pointer flex items-center gap-1.5"
                                            >
                                                <Key className="h-3.5 w-3.5" /> Approve &amp; Generate ID/Pass
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
                        <div className="relative flex-1 xl:max-w-sm">
                            <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by school, subdomain, code, email, or director..."
                                value={schoolSearch}
                                onChange={(e) => setSchoolSearch(e.target.value)}
                                className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-8 py-2.5 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                            />
                            {schoolSearch && (
                                <button
                                    onClick={() => setSchoolSearch("")}
                                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                                >
                                    &times;
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                            {/* Plan Filter */}
                            <select
                                value={schoolPlanFilter}
                                onChange={(e) => setSchoolPlanFilter(e.target.value)}
                                className="w-full sm:w-auto rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Plans</option>
                                {dynamicPlanOptions.map((p) => (
                                    <option key={p.slug} value={p.slug}>
                                        {p.slug}
                                    </option>
                                ))}
                            </select>

                            {/* Status Filter */}
                            <select
                                value={schoolStatusFilter}
                                onChange={(e) => setSchoolStatusFilter(e.target.value)}
                                className="w-full sm:w-auto rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Status</option>
                                <option value="PENDING_APPROVAL">Pending Approval</option>
                                <option value="ACTIVE">Active</option>
                                <option value="TRIAL">In Trial</option>
                                <option value="EXPIRED">Expired</option>
                                <option value="INACTIVE">Deactivated</option>
                                <option value="REJECTED">Rejected</option>
                            </select>

                            {/* Sort Filter */}
                            <select
                                value={schoolSort}
                                onChange={(e) => setSchoolSort(e.target.value)}
                                className="w-full sm:w-auto rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                            >
                                <option value="NEWEST">Newest First</option>
                                <option value="NAME">Name (A-Z)</option>
                                <option value="STUDENTS">Most Students</option>
                                <option value="EXPIRY">Expiring Soon</option>
                            </select>

                            {/* Grid / Table Toggle */}
                            <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 justify-self-end sm:justify-self-auto">
                                <button
                                    onClick={() => setSchoolViewMode("table")}
                                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                                        schoolViewMode === "table" ? "bg-white text-blue-600 shadow-xs" : "text-slate-400 hover:text-slate-700"
                                    }`}
                                    title="Table View"
                                >
                                    <List className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setSchoolViewMode("grid")}
                                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                                        schoolViewMode === "grid" ? "bg-white text-blue-600 shadow-xs" : "text-slate-400 hover:text-slate-700"
                                    }`}
                                    title="Card Grid View"
                                >
                                    <LayoutGrid className="h-4 w-4" />
                                </button>
                            </div>

                            <button
                                onClick={() => setShowCreateSchoolModal(true)}
                                className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer shrink-0 sm:ml-auto xl:ml-0"
                            >
                                <Plus className="h-3.5 w-3.5" /> Provision School
                            </button>
                        </div>
                    </div>

                    {/* Results count indicator */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 px-1">
                        <span>Showing <b>{filteredSchools.length}</b> of {schools.length} total institutions</span>
                        {(schoolSearch || schoolStatusFilter !== "ALL" || schoolPlanFilter !== "ALL") && (
                            <button
                                onClick={() => {
                                    setSchoolSearch("");
                                    setSchoolStatusFilter("ALL");
                                    setSchoolPlanFilter("ALL");
                                }}
                                className="text-blue-600 hover:underline cursor-pointer"
                            >
                                Reset Filters
                            </button>
                        )}
                    </div>

                    {/* Desktop Table View */}
                    {schoolViewMode === "table" && (
                        <div className="hidden xl:block bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-x-auto">
                            <table className="w-full min-w-[1060px] text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/80 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                                        <th className="px-4 py-3.5">School Details</th>
                                        <th className="px-4 py-3.5">Subdomain & URL</th>
                                        <th className="px-4 py-3.5">Director Account</th>
                                        <th className="px-4 py-3.5">Enrolled Metrics</th>
                                        <th className="px-4 py-3.5">Subscription Tier</th>
                                        <th className="px-4 py-3.5">Status</th>
                                        <th className="px-4 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    {filteredSchools.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-14 text-center text-slate-400 font-medium">
                                                <Building2 className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                                                No school organizations match the selected criteria.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredSchools.map((school) => {
                                            const isExpired = checkIsExpired(school.subscriptionExpiresAt);
                                            const planLabel = school.subscriptionPlan || "FREE";
                                            const subStatusLabel = isExpired ? "EXPIRED" : (school.subscriptionStatus || "TRIAL");
                                            return (
                                                <tr key={school._id} className="hover:bg-slate-50/60 transition group">
                                                    <td className="px-4 py-3.5 align-middle">
                                                        <div className="font-black text-slate-900 group-hover:text-blue-600 transition">
                                                            {school.name}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 font-mono mt-1 flex items-center gap-2 whitespace-nowrap">
                                                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold shrink-0">
                                                                {school.code}
                                                            </span>
                                                            <span className="shrink-0">{school.phone}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 align-middle">
                                                        {school.subdomain ? (
                                                            <div className="flex items-center gap-1.5 font-mono text-xs text-blue-600 font-semibold whitespace-nowrap">
                                                                <span>{getTenantDisplayHost(school.subdomain)}</span>
                                                                <button
                                                                    onClick={() => copyToClipboard(getTenantUrl(school.subdomain), `sub-${school._id}`)}
                                                                    className="text-slate-400 hover:text-blue-600 cursor-pointer shrink-0"
                                                                    title="Copy Tenant URL"
                                                                >
                                                                    {copiedKey === `sub-${school._id}` ? <CheckCheck className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400 italic whitespace-nowrap">No subdomain assigned</span>
                                                        )}
                                                        <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[210px]">{school.email}</div>
                                                    </td>
                                                    <td className="px-4 py-3.5 align-middle">
                                                        {school.director ? (
                                                            <div>
                                                                <div className="font-bold text-slate-800 whitespace-nowrap">{school.director.name}</div>
                                                                <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{school.director.email}</div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400 italic whitespace-nowrap">No Director Linked</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                                                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 tabular-nums">
                                                            <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700">
                                                                🎓 {school.studentCount || 0}
                                                            </span>
                                                            <span className="px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700">
                                                                👨‍🏫 {school.teacherCount || 0}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                                                        <div className="flex items-center gap-1.5">
                                                            <span
                                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                                                                    planLabel === "PREMIUM"
                                                                        ? "bg-purple-50 text-purple-700 border border-purple-200"
                                                                        : planLabel === "STANDARD"
                                                                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                                                                        : "bg-slate-100 text-slate-700 border border-slate-200"
                                                                }`}
                                                            >
                                                                {planLabel}
                                                            </span>
                                                            <span
                                                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                                                                    isExpired
                                                                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                }`}
                                                            >
                                                                {subStatusLabel}
                                                            </span>
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 font-medium tabular-nums">
                                                            <Calendar className="h-3 w-3 shrink-0" />
                                                            Expires: {formatExpiryDate(school.subscriptionExpiresAt)}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                                                        {school.status === "PENDING_APPROVAL" ? (
                                                            <button
                                                                onClick={() => handleOpenApproveSchoolModal(school)}
                                                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
                                                            >
                                                                <Clock className="h-3 w-3" /> Pending Approval
                                                            </button>
                                                        ) : school.status === "REJECTED" ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                                                <XCircle className="h-3 w-3" /> Rejected
                                                            </span>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleToggleStatus(school._id, school.status)}
                                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                                                                    school.status === "ACTIVE"
                                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                                                        : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                                                                }`}
                                                            >
                                                                {school.status === "ACTIVE" ? (
                                                                    <>
                                                                        <CheckCircle className="h-3 w-3" /> Active
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <XCircle className="h-3 w-3" /> Inactive
                                                                    </>
                                                                )}
                                                            </button>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5 align-middle text-right whitespace-nowrap">
                                                        <div className="inline-flex items-center justify-end gap-1">
                                                            <button
                                                                onClick={() => handleEnterSchoolWorkspace(school)}
                                                                className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600 transition cursor-pointer bg-blue-50"
                                                                title="Enter School Workspace (Impersonate)"
                                                            >
                                                                <Eye className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => setShowSchoolDetailsModal(school)}
                                                                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition cursor-pointer"
                                                                title="View Details"
                                                            >
                                                                <ExternalLink className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenEditSchool(school)}
                                                                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition cursor-pointer"
                                                                title="Edit School Profile"
                                                            >
                                                                <Edit2 className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenRenew(school)}
                                                                className="p-1.5 hover:bg-purple-100 rounded-lg text-purple-600 transition cursor-pointer bg-purple-50"
                                                                title="Renew / Modify Subscription"
                                                            >
                                                                <ArrowRightLeft className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => setShowResetDirectorPasswordModal(school)}
                                                                className="p-1.5 hover:bg-amber-100 rounded-lg text-amber-600 transition cursor-pointer bg-amber-50"
                                                                title="Reset Director Password"
                                                            >
                                                                <Key className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => promptDeleteSchool(school)}
                                                                className="p-1.5 hover:bg-rose-100 rounded-lg text-rose-600 transition cursor-pointer bg-rose-50"
                                                                title="Permanently Delete School"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Mobile & Tablet Responsive Cards (Or Grid View on Desktop) */}
                    <div className={`${schoolViewMode === "table" ? "xl:hidden" : ""} grid grid-cols-1 md:grid-cols-2 ${schoolViewMode === "grid" ? "xl:grid-cols-3" : ""} gap-4`}>
                        {filteredSchools.length === 0 ? (
                            <div className="col-span-full bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400">
                                <Building2 className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                                No school tenants match your search or filter.
                            </div>
                        ) : (
                            filteredSchools.map((school) => {
                                const isExpired = checkIsExpired(school.subscriptionExpiresAt);
                                return (
                                    <div
                                        key={school._id}
                                        className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4 min-w-0"
                                    >
                                        <div className="min-w-0">
                                            {/* Card Header */}
                                            <div className="flex items-start justify-between gap-2.5">
                                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                                    <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
                                                        {school.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="font-black text-sm text-slate-900 leading-tight truncate">
                                                            {school.name}
                                                        </h4>
                                                        <div className="flex items-center gap-1.5 font-mono text-[11px] mt-0.5 min-w-0">
                                                            {school.subdomain ? (
                                                                <>
                                                                    <span className="text-blue-600 truncate">{getTenantDisplayHost(school.subdomain)}</span>
                                                                    <button
                                                                        onClick={() => copyToClipboard(getTenantUrl(school.subdomain), `card-${school._id}`)}
                                                                        className="text-slate-400 hover:text-blue-600 cursor-pointer shrink-0"
                                                                        title="Copy Tenant URL"
                                                                    >
                                                                        {copiedKey === `card-${school._id}` ? <CheckCheck className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <span className="text-slate-400 italic font-sans">No subdomain assigned</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {school.status === "PENDING_APPROVAL" ? (
                                                    <button
                                                        onClick={() => handleOpenApproveSchoolModal(school)}
                                                        className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 shrink-0 cursor-pointer"
                                                    >
                                                        PENDING
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleToggleStatus(school._id, school.status)}
                                                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider transition shrink-0 cursor-pointer ${
                                                            school.status === "ACTIVE"
                                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                : "bg-rose-50 text-rose-700 border border-rose-200"
                                                        }`}
                                                    >
                                                        {school.status}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Meta pills */}
                                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                        (school.subscriptionPlan || "FREE") === "PREMIUM"
                                                            ? "bg-purple-50 text-purple-700 border border-purple-200"
                                                            : (school.subscriptionPlan || "FREE") === "STANDARD"
                                                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                                                            : "bg-slate-100 text-slate-700 border border-slate-200"
                                                    }`}
                                                >
                                                    {school.subscriptionPlan || "FREE"}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                        isExpired
                                                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    }`}
                                                >
                                                    {isExpired ? "EXPIRED" : (school.subscriptionStatus || "TRIAL")}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-mono">
                                                    ID: {school.code}
                                                </span>
                                            </div>

                                            {/* Metrics & Info */}
                                            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                                                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Students</span>
                                                    <span className="font-black text-slate-800 text-sm">🎓 {school.studentCount || 0}</span>
                                                </div>
                                                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Teachers</span>
                                                    <span className="font-black text-slate-800 text-sm">👨‍🏫 {school.teacherCount || 0}</span>
                                                </div>
                                            </div>

                                            {school.director && (
                                                <div className="mt-3 text-xs text-slate-600 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-2 min-w-0">
                                                    <div className="min-w-0 flex-1">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Director</span>
                                                        <span className="font-bold text-slate-800 block truncate">{school.director.name}</span>
                                                    </div>
                                                    <span className="text-[10px] text-slate-400 truncate max-w-[130px] shrink-0">{school.director.email}</span>
                                                </div>
                                            )}

                                            <div className="mt-3 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                                                <span className="flex items-center gap-1 shrink-0">
                                                    <Calendar className="h-3 w-3 shrink-0" />
                                                    Expires: {formatExpiryDate(school.subscriptionExpiresAt)}
                                                </span>
                                                <span className="text-slate-400 truncate max-w-[140px]">{school.phone}</span>
                                            </div>
                                        </div>

                                        {/* Card Actions Bottom Bar */}
                                        <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                                            <button
                                                onClick={() => handleEnterSchoolWorkspace(school)}
                                                className="flex-1 min-w-[110px] py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                                            >
                                                <Eye className="h-3.5 w-3.5 shrink-0" />
                                                <span>Workspace</span>
                                            </button>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => handleOpenRenew(school)}
                                                    className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 transition cursor-pointer"
                                                    title="Renew Subscription"
                                                >
                                                    <ArrowRightLeft className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => setShowResetDirectorPasswordModal(school)}
                                                    className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
                                                    title="Reset Director Password"
                                                >
                                                    <Key className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleOpenEditSchool(school)}
                                                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                                                    title="Edit Profile"
                                                >
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => promptDeleteSchool(school)}
                                                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                                                    title="Delete School"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* ============================================================================
                TAB 3: SUBSCRIPTION PLANS & PRICING
               ============================================================================ */}
            {currentTab === "plans" && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                        <div className="min-w-0">
                            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
                                <Layers className="h-4 w-4 text-blue-600 shrink-0" />
                                <span>SaaS Multi-Tenant Pricing Architecture</span>
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                Define student capacity quotas, cloud storage limits, annual billing rates, and module privileges.
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setShowCreatePlanModal(true);
                                setPlanForm({
                                    name: "",
                                    slug: "",
                                    description: "",
                                    priceMonthly: 0,
                                    priceYearly: 0,
                                    maxStudents: 500,
                                    maxTeachers: 50,
                                    maxStorageGB: 10,
                                    featuresText: "Student & Staff Management\nAttendance Tracking\nFee Receipts\nReport Cards",
                                    isPopular: false
                                });
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer shrink-0 w-full sm:w-auto"
                        >
                            <Plus className="h-4 w-4" /> Add New Tier
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                        {plans.map((plan) => (
                            <div
                                key={plan._id}
                                className={`rounded-3xl border bg-white p-5 sm:p-6 md:p-7 shadow-xs flex flex-col justify-between transition hover:shadow-lg relative min-w-0 ${
                                    plan.isPopular
                                        ? "border-blue-500 ring-2 ring-blue-500/20 shadow-blue-500/5"
                                        : "border-slate-200/80"
                                }`}
                            >
                                {plan.isPopular && (
                                    <span className="absolute -top-3 right-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-[10px] font-black text-white uppercase tracking-widest shadow-md">
                                        ★ Most Popular
                                    </span>
                                )}

                                <div className="min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <h4 className="font-black text-lg sm:text-xl text-slate-900 tracking-tight truncate">{plan.name}</h4>
                                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mt-0.5 truncate">
                                                {plan.slug}
                                            </span>
                                        </div>
                                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-200/80 shrink-0 tabular-nums">
                                            {plan.schoolCount || 0} Schools
                                        </span>
                                    </div>

                                    <p className="text-xs text-slate-500 mt-2.5 min-h-[36px]">{plan.description}</p>

                                    {/* Price Box */}
                                    <div className="mt-5 pt-4 border-t border-slate-200/70">
                                        <div className="flex items-baseline gap-1 tabular-nums">
                                            <span className="text-3xl font-black text-slate-900">
                                                ₹{plan.priceMonthly.toLocaleString("en-IN")}
                                            </span>
                                            <span className="text-xs text-slate-400 font-medium">/ month</span>
                                        </div>
                                        <div className="text-[11px] text-slate-400 font-medium mt-1 tabular-nums">
                                            or <b>₹{plan.priceYearly.toLocaleString("en-IN")}</b> billed annually
                                        </div>
                                    </div>

                                    {/* Plan Quotas Card */}
                                    <div className="grid grid-cols-3 gap-2 py-3 px-2 rounded-2xl bg-slate-50 border border-slate-200/70 mt-5 text-center tabular-nums">
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Students</span>
                                            <span className="text-xs font-black text-slate-800">{plan.maxStudents}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Teachers</span>
                                            <span className="text-xs font-black text-slate-800">{plan.maxTeachers}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Cloud</span>
                                            <span className="text-xs font-black text-slate-800">{plan.maxStorageGB} GB</span>
                                        </div>
                                    </div>

                                    {/* Features Checklist */}
                                    <div className="mt-5 space-y-2.5">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                                            Included Modules
                                        </span>
                                        {plan.features.map((f, i) => (
                                            <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                                                <span className="h-4 w-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check className="h-3 w-3 stroke-[3]" />
                                                </span>
                                                <span className="min-w-0 break-words leading-relaxed">{f}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-7 pt-4 border-t border-slate-200/70 flex items-center justify-end gap-2">
                                    <button
                                        onClick={() => handleOpenEditPlan(plan)}
                                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                                    >
                                        <Edit2 className="h-3.5 w-3.5" /> Edit
                                    </button>
                                    <button
                                        onClick={() => promptDeletePlan(plan)}
                                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-rose-100 bg-rose-50/50 hover:bg-rose-100 text-xs font-bold text-rose-600 transition cursor-pointer"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" /> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ============================================================================
                TAB 4: BILLING & INVOICES LEDGER
               ============================================================================ */}
            {currentTab === "billing" && (
                <div className="space-y-4 animate-fadeIn">
                    {/* Pending Plan Purchase / Upgrade Approval Queue */}
                    {pendingApprovalInvoices.length > 0 && (
                        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                                        <Clock className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-black text-amber-950">
                                            Pending Plan Purchase &amp; Upgrade Requests ({pendingApprovalInvoices.length})
                                        </h3>
                                        <p className="text-[11px] text-amber-800">
                                            Verify UTR / transaction reference and approve to immediately activate the school plan.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {pendingApprovalInvoices.map((reqInv) => (
                                    <div
                                        key={reqInv._id}
                                        className="bg-white rounded-xl border border-amber-200/80 p-4 flex flex-col justify-between gap-3 shadow-2xs"
                                    >
                                        <div className="flex items-start justify-between gap-2 min-w-0">
                                            <div className="min-w-0 flex-1">
                                                <div className="text-xs font-black text-slate-900 truncate">{reqInv.schoolName}</div>
                                                <div className="text-[11px] font-mono text-slate-500 mt-0.5 truncate">
                                                    {reqInv.invoiceNumber} • UTR: <strong className="text-blue-700">{reqInv.transactionId}</strong>
                                                </div>
                                                {reqInv.requestedBy && (
                                                    <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                                                        Submitted by {reqInv.requestedBy.name} ({reqInv.requestedBy.email})
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="text-sm font-black text-slate-900 tabular-nums">
                                                    ₹{reqInv.amount.toLocaleString("en-IN")}
                                                </div>
                                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-200">
                                                    {reqInv.plan} • {reqInv.billingCycle}
                                                </span>
                                            </div>
                                        </div>

                                        {reqInv.notes && (
                                            <p className="text-[11px] text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 break-words">
                                                {reqInv.notes}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                            <button
                                                type="button"
                                                disabled={updatingInvoiceId === reqInv._id}
                                                onClick={() => promptRejectInvoice(reqInv)}
                                                className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                type="button"
                                                disabled={updatingInvoiceId === reqInv._id}
                                                onClick={() => handleApproveInvoice(reqInv)}
                                                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                                            >
                                                {updatingInvoiceId === reqInv._id ? (
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                ) : (
                                                    <CheckCircle className="h-3.5 w-3.5" />
                                                )}
                                                <span>Approve &amp; Activate</span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Invoice Filter Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
                        <div className="relative flex-1 xl:max-w-md">
                            <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by invoice #, school, or transaction ID..."
                                value={invoiceSearch}
                                onChange={(e) => setInvoiceSearch(e.target.value)}
                                className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
                            <select
                                value={invoiceStatusFilter}
                                onChange={(e) => setInvoiceStatusFilter(e.target.value)}
                                className="w-full sm:w-auto rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Invoices</option>
                                <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
                                <option value="PAID">PAID</option>
                                <option value="PENDING">PENDING</option>
                                <option value="REJECTED">REJECTED</option>
                                <option value="FAILED">FAILED</option>
                                <option value="CANCELLED">CANCELLED</option>
                            </select>

                            <button
                                onClick={() => setShowRecordPaymentModal(true)}
                                className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-4 py-2 text-xs font-black text-white shadow-md shadow-indigo-600/20 transition cursor-pointer shrink-0"
                            >
                                <CreditCard className="h-3.5 w-3.5" /> Record Payment
                            </button>
                        </div>
                    </div>

                    {/* Desktop Invoice Table */}
                    <div className="hidden xl:block bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-x-auto">
                        <table className="w-full min-w-[920px] text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                                    <th className="px-5 py-3.5">Invoice #</th>
                                    <th className="px-5 py-3.5">School Tenant</th>
                                    <th className="px-5 py-3.5">Plan / Cycle</th>
                                    <th className="px-5 py-3.5">Amount</th>
                                    <th className="px-5 py-3.5">Payment Method</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredInvoices.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-14 text-center text-slate-400 font-medium">
                                            <CreditCard className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                                            No billing transactions recorded matching query.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredInvoices.map((inv) => (
                                        <tr key={inv._id} className="hover:bg-slate-50/60 transition">
                                            <td className="px-5 py-4 font-mono font-bold text-slate-900">
                                                <div className="flex items-center gap-1.5">
                                                    <span>{inv.invoiceNumber}</span>
                                                    <button
                                                        onClick={() => copyToClipboard(inv.invoiceNumber, inv._id)}
                                                        className="text-slate-400 hover:text-blue-600 cursor-pointer"
                                                    >
                                                        {copiedKey === inv._id ? <CheckCheck className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="font-black text-slate-900">{inv.schoolName}</div>
                                                <div className="text-[11px] text-slate-400">{inv.notes}</div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="font-bold text-slate-800">{inv.plan}</span>
                                                <span className="text-[10px] text-slate-400 font-semibold block">{inv.billingCycle}</span>
                                            </td>
                                            <td className="px-5 py-4 font-black text-slate-900 text-sm tabular-nums">
                                                ₹{inv.amount.toLocaleString("en-IN")}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                                                    {inv.paymentMethod}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{inv.transactionId}</span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                            inv.status === "PAID"
                                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                : inv.status === "FAILED" || inv.status === "REJECTED"
                                                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                                : inv.status === "CANCELLED"
                                                                ? "bg-slate-100 text-slate-600 border border-slate-200"
                                                                : "bg-amber-50 text-amber-700 border border-amber-200"
                                                        }`}
                                                    >
                                                        {inv.status.replace("_", " ")}
                                                    </span>
                                                    {inv.status === "PENDING_APPROVAL" ? (
                                                        <button
                                                            type="button"
                                                            disabled={updatingInvoiceId === inv._id}
                                                            onClick={() => handleApproveInvoice(inv)}
                                                            className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[10px] font-black transition cursor-pointer disabled:opacity-50"
                                                        >
                                                            Approve
                                                        </button>
                                                    ) : (
                                                        <select
                                                            value={inv.status}
                                                            disabled={updatingInvoiceId === inv._id}
                                                            onChange={(e) =>
                                                                handleUpdateInvoiceStatus(
                                                                    inv._id,
                                                                    e.target.value as SubscriptionInvoice["status"]
                                                                )
                                                            }
                                                            aria-label={`Change status for ${inv.invoiceNumber}`}
                                                            className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600 focus:outline-none cursor-pointer disabled:opacity-50"
                                                        >
                                                            <option value="PAID">PAID</option>
                                                            <option value="PENDING">PENDING</option>
                                                            <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
                                                            <option value="REJECTED">REJECTED</option>
                                                            <option value="FAILED">FAILED</option>
                                                            <option value="CANCELLED">CANCELLED</option>
                                                        </select>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-right text-slate-500 text-[11px]">
                                                {new Date(inv.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet Invoice Cards */}
                    <div className="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredInvoices.length === 0 ? (
                            <div className="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
                                No invoice records found.
                            </div>
                        ) : (
                            filteredInvoices.map((inv) => (
                                <div key={inv._id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <span className="font-mono text-xs font-black text-slate-900 block truncate">{inv.invoiceNumber}</span>
                                            <span className="text-xs font-bold text-slate-700 block truncate">{inv.schoolName}</span>
                                        </div>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                                                inv.status === "PAID"
                                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    : inv.status === "FAILED" || inv.status === "REJECTED"
                                                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                    : inv.status === "CANCELLED"
                                                    ? "bg-slate-100 text-slate-600 border border-slate-200"
                                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                            }`}
                                        >
                                            {inv.status.replace("_", " ")}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-end justify-between gap-2 pt-2 border-t border-slate-100">
                                        <div className="min-w-0 flex-1">
                                            <span className="text-[10px] text-slate-400 font-bold uppercase block truncate">{inv.plan} • {inv.billingCycle}</span>
                                            <span className="text-xs text-slate-500 font-mono block truncate">{inv.paymentMethod} • {inv.transactionId}</span>
                                        </div>
                                        <span className="text-lg font-black text-slate-900 tabular-nums shrink-0">₹{inv.amount.toLocaleString("en-IN")}</span>
                                    </div>

                                    <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                        <span className="truncate max-w-[200px]">{inv.notes || "Recorded transaction"}</span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <select
                                                value={inv.status}
                                                disabled={updatingInvoiceId === inv._id}
                                                onChange={(e) =>
                                                    handleUpdateInvoiceStatus(
                                                        inv._id,
                                                        e.target.value as SubscriptionInvoice["status"]
                                                    )
                                                }
                                                aria-label={`Change status for ${inv.invoiceNumber}`}
                                                className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600 focus:outline-none cursor-pointer disabled:opacity-50"
                                            >
                                                <option value="PAID">PAID</option>
                                                <option value="PENDING">PENDING</option>
                                                <option value="PENDING_APPROVAL">PENDING APPROVAL</option>
                                                <option value="REJECTED">REJECTED</option>
                                                <option value="FAILED">FAILED</option>
                                                <option value="CANCELLED">CANCELLED</option>
                                            </select>
                                            <span className="tabular-nums">{new Date(inv.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* ============================================================================
                TAB 5: PLATFORM MASTER USERS
               ============================================================================ */}
            {currentTab === "users" && (
                <div className="space-y-4 animate-fadeIn">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
                        <div className="relative flex-1 xl:max-w-md">
                            <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, or phone..."
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                            />
                        </div>

                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                            <select
                                value={userRoleFilter}
                                onChange={(e) => setUserRoleFilter(e.target.value)}
                                className="w-full sm:w-auto rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Roles</option>
                                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                                <option value="DIRECTOR">DIRECTOR</option>
                                <option value="PRINCIPAL">PRINCIPAL</option>
                                <option value="TEACHER">TEACHER</option>
                                <option value="STUDENT">STUDENT</option>
                                <option value="PARENT">PARENT</option>
                            </select>

                            <select
                                value={userStatusFilter}
                                onChange={(e) => setUserStatusFilter(e.target.value)}
                                className="w-full sm:w-auto rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>

                            <button
                                onClick={() => setShowCreateAdminModal(true)}
                                className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer shrink-0 sm:ml-auto xl:ml-0"
                            >
                                <ShieldCheck className="h-3.5 w-3.5" /> Add Super Admin
                            </button>
                        </div>
                    </div>

                    {/* Desktop Users Table */}
                    <div className="hidden xl:block bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                                    <th className="px-5 py-3.5">User Identity</th>
                                    <th className="px-5 py-3.5">Access Role</th>
                                    <th className="px-5 py-3.5">School Affiliation</th>
                                    <th className="px-5 py-3.5">Account Status</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-14 text-center text-slate-400 font-medium">
                                            No user accounts match the criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((u) => (
                                        <tr key={u._id} className="hover:bg-slate-50/60 transition">
                                            <td className="px-5 py-4">
                                                <div className="font-black text-slate-900">{u.name}</div>
                                                <div className="text-[11px] text-slate-400">{u.email} {u.phone ? `• ${u.phone}` : ""}</div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                        u.role === "SUPER_ADMIN"
                                                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                            : u.role === "DIRECTOR"
                                                            ? "bg-purple-50 text-purple-700 border border-purple-200"
                                                            : u.role === "PRINCIPAL"
                                                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                                                            : "bg-slate-100 text-slate-700"
                                                    }`}
                                                >
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                {u.schoolId && typeof u.schoolId === "object" ? (
                                                    <div>
                                                        <span className="font-bold text-slate-800">{u.schoolId.name}</span>
                                                        <span className="text-[10px] text-blue-600 font-mono block">{getTenantDisplayHost(u.schoolId.subdomain)}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400 text-[11px] font-medium italic">Global Platform Admin</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                                        u.status === "ACTIVE"
                                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                            : "bg-rose-50 text-rose-700 border border-rose-200"
                                                    }`}
                                                >
                                                    {u.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                {u.email !== "superadmin@school.com" ? (
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            onClick={() => {
                                                                setShowResetUserPasswordModal(u);
                                                                setUserResetPasswordVal("");
                                                            }}
                                                            className="p-1.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                                                            title="Reset User Password"
                                                        >
                                                            <Key className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleUserStatus(u)}
                                                            className={`px-3 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer border ${
                                                                u.status === "ACTIVE"
                                                                    ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                                                    : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                            }`}
                                                        >
                                                            {u.status === "ACTIVE" ? "Deactivate" : "Activate"}
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Primary Admin</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet User Cards */}
                    <div className="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredUsers.length === 0 ? (
                            <div className="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
                                No users found.
                            </div>
                        ) : (
                            filteredUsers.map((u) => (
                                <div key={u._id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3 min-w-0">
                                    <div className="flex items-start justify-between gap-2.5">
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                            <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-700 text-sm shrink-0">
                                                {u.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h5 className="font-black text-xs text-slate-900 truncate">{u.name}</h5>
                                                <span className="text-[10px] text-slate-400 block truncate">{u.email}</span>
                                            </div>
                                        </div>

                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                                                u.role === "SUPER_ADMIN"
                                                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                                                    : "bg-purple-50 text-purple-700 border border-purple-200"
                                            }`}
                                        >
                                            {u.role}
                                        </span>
                                    </div>

                                    <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <span className="truncate">
                                            {u.schoolId && typeof u.schoolId === "object" ? u.schoolId.name : "Platform Global"}
                                        </span>
                                        {u.email !== "superadmin@school.com" && (
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    onClick={() => {
                                                        setShowResetUserPasswordModal(u);
                                                        setUserResetPasswordVal("");
                                                    }}
                                                    className="p-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                                                    title="Reset User Password"
                                                >
                                                    <Key className="h-3 w-3" />
                                                </button>
                                                <button
                                                    onClick={() => handleToggleUserStatus(u)}
                                                    className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                                                        u.status === "ACTIVE" ? "border-rose-200 text-rose-700" : "border-emerald-200 text-emerald-700"
                                                    }`}
                                                >
                                                    {u.status === "ACTIVE" ? "Deactivate" : "Activate"}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* ============================================================================
                TAB 6: SAAS SETTINGS & SYSTEM BROADCASTS
               ============================================================================ */}
            {currentTab === "settings" && settingsForm && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fadeIn">
                    {/* Platform Identity */}
                    <form onSubmit={handleSaveSettings} className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4 min-w-0">
                        <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-3 min-w-0">
                            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                                <Globe className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <h3 className="font-black text-slate-900 text-sm truncate">Platform Identity & Contact</h3>
                                <p className="text-[11px] text-slate-400">Controls branding and global support coordinates</p>
                            </div>
                        </div>

                        <div className="space-y-3.5">
                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Platform Brand Title
                                </label>
                                <input
                                    type="text"
                                    value={settingsForm.platformName}
                                    onChange={(e) => setSettingsForm({ ...settingsForm, platformName: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Support Email
                                    </label>
                                    <input
                                        type="email"
                                        value={settingsForm.supportEmail}
                                        onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Support Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={settingsForm.supportPhone}
                                        onChange={(e) => setSettingsForm({ ...settingsForm, supportPhone: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                            </div>

                            {/* Payment Collection Details for Schools */}
                            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                                <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                                    <CreditCard className="h-4 w-4 text-blue-600" /> Payment Collection (UPI / Bank Transfer)
                                </span>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Collection UPI ID
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. nexoralab@okicici"
                                        value={settingsForm.paymentGateway?.upiId || ""}
                                        onChange={(e) =>
                                            setSettingsForm({
                                                ...settingsForm,
                                                paymentGateway: {
                                                    ...settingsForm.paymentGateway,
                                                    upiId: e.target.value
                                                }
                                            })
                                        }
                                        className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Bank Transfer Details (Shown on Upgrade Checkout)
                                    </label>
                                    <textarea
                                        rows={2}
                                        placeholder="Account Name, Bank Name, Account Number, IFSC..."
                                        value={settingsForm.paymentGateway?.bankDetails || ""}
                                        onChange={(e) =>
                                            setSettingsForm({
                                                ...settingsForm,
                                                paymentGateway: {
                                                    ...settingsForm.paymentGateway,
                                                    bankDetails: e.target.value
                                                }
                                            })
                                        }
                                        className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            {/* Maintenance Switch */}
                            <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-2 mt-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                                        <AlertTriangle className="h-4 w-4 text-amber-600" /> Platform Maintenance Mode
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={settingsForm.maintenanceMode}
                                        onChange={(e) => setSettingsForm({ ...settingsForm, maintenanceMode: e.target.checked })}
                                        className="h-4 w-4 rounded text-blue-600 cursor-pointer"
                                    />
                                </div>
                                <p className="text-[11px] text-slate-500">
                                    When enabled, non-superadmin users will see an operational maintenance screen.
                                </p>
                                {settingsForm.maintenanceMode && (
                                    <input
                                        type="text"
                                        value={settingsForm.maintenanceMessage}
                                        onChange={(e) => setSettingsForm({ ...settingsForm, maintenanceMessage: e.target.value })}
                                        placeholder="Notice message for schools..."
                                        className="w-full rounded-xl bg-white border border-amber-300 px-3 py-2 text-xs focus:outline-none"
                                    />
                                )}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-200/70 flex justify-end">
                            <button
                                type="submit"
                                disabled={savingSettings}
                                className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {savingSettings ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Identity Changes"}
                            </button>
                        </div>
                    </form>

                    {/* Broadcast Banner Editor */}
                    <form onSubmit={handleSaveSettings} className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4 min-w-0">
                        <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-3 min-w-0">
                            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                                <Megaphone className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <h3 className="font-black text-slate-900 text-sm truncate">System-Wide Broadcast Announcement</h3>
                                <p className="text-[11px] text-slate-400">Pushes top notification banner across all school dashboards</p>
                            </div>
                        </div>

                        <div className="space-y-3.5">
                            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-800">Publish Live Broadcast Banner</span>
                                <input
                                    type="checkbox"
                                    checked={settingsForm.broadcastAnnouncement.active}
                                    onChange={(e) => setSettingsForm({
                                        ...settingsForm,
                                        broadcastAnnouncement: { ...settingsForm.broadcastAnnouncement, active: e.target.checked }
                                    })}
                                    className="h-4 w-4 rounded text-blue-600 cursor-pointer"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Announcement Title
                                </label>
                                <input
                                    type="text"
                                    value={settingsForm.broadcastAnnouncement.title}
                                    onChange={(e) => setSettingsForm({
                                        ...settingsForm,
                                        broadcastAnnouncement: { ...settingsForm.broadcastAnnouncement, title: e.target.value }
                                    })}
                                    placeholder="e.g. Scheduled Upgrades Tonight 11:00 PM"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Detailed Message Content
                                </label>
                                <textarea
                                    rows={3}
                                    value={settingsForm.broadcastAnnouncement.message}
                                    onChange={(e) => setSettingsForm({
                                        ...settingsForm,
                                        broadcastAnnouncement: { ...settingsForm.broadcastAnnouncement, message: e.target.value }
                                    })}
                                    placeholder="Message displayed to all Directors and Staff members..."
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Alert Severity Level
                                </label>
                                <select
                                    value={settingsForm.broadcastAnnouncement.type}
                                    onChange={(e) => setSettingsForm({
                                        ...settingsForm,
                                        broadcastAnnouncement: {
                                            ...settingsForm.broadcastAnnouncement,
                                            type: e.target.value as PlatformSettings["broadcastAnnouncement"]["type"]
                                        }
                                    })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                                >
                                    <option value="INFO">Info (Blue Notice)</option>
                                    <option value="WARNING">Warning (Amber Alert)</option>
                                    <option value="ALERT">Critical (Rose Alert)</option>
                                </select>
                            </div>

                            {/* Live Preview of Banner */}
                            {settingsForm.broadcastAnnouncement.active && (
                                <div className="mt-4 pt-3 border-t border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Live Banner Preview</span>
                                    <div
                                        className={`p-3 rounded-2xl text-xs font-semibold flex items-start gap-2 border ${
                                            settingsForm.broadcastAnnouncement.type === "ALERT"
                                                ? "bg-rose-50 border-rose-200 text-rose-800"
                                                : settingsForm.broadcastAnnouncement.type === "WARNING"
                                                ? "bg-amber-50 border-amber-200 text-amber-800"
                                                : "bg-blue-50 border-blue-200 text-blue-800"
                                        }`}
                                    >
                                        <Megaphone className="h-4 w-4 shrink-0 mt-0.5" />
                                        <div className="min-w-0 flex-1">
                                            <div className="font-black break-words">{settingsForm.broadcastAnnouncement.title || "Announcement Title"}</div>
                                            <div className="text-[11px] opacity-90 mt-0.5 break-words">{settingsForm.broadcastAnnouncement.message || "Message details..."}</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-4 border-t border-slate-200/70 flex justify-end">
                            <button
                                type="submit"
                                disabled={savingSettings}
                                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-black text-white shadow-md shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {savingSettings ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Publish Broadcast"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 1: CREATE SCHOOL TENANT WIZARD
               ============================================================================ */}
            {showCreateSchoolModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleCreateSchool}
                        className="w-full max-w-xl max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        {/* Sticky Modal Header */}
                        <div className="p-5 sm:p-6 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                                    <Building2 className="h-5 w-5 text-blue-600" />
                                    Provision New School Tenant
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Automates subdomain creation, director account setup, and academic session
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateSchoolModal(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Scrollable Body */}
                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        School Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. St. Xavier International"
                                        value={createSchoolForm.name}
                                        onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, name: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Subdomain * (e.g. stxavier)
                                    </label>
                                    <div className="flex items-center">
                                        <input
                                            type="text"
                                            required
                                            placeholder="subdomain"
                                            value={createSchoolForm.subdomain}
                                            onChange={(e) =>
                                                setCreateSchoolForm({
                                                    ...createSchoolForm,
                                                    subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                                                })
                                            }
                                            className="w-full rounded-l-xl bg-slate-50 border border-r-0 border-slate-200 px-3 py-2 text-xs font-mono focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                        />
                                        <span className="rounded-r-xl bg-slate-100 border border-slate-200 px-2.5 py-2 text-[11px] font-mono text-slate-500 whitespace-nowrap">
                                            {getTenantRootSuffix()}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Official Contact Email *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="contact@school.edu"
                                        value={createSchoolForm.email}
                                        onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, email: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Official Phone *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="+91 98765 43210"
                                        value={createSchoolForm.phone}
                                        onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, phone: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Campus Address *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Sector 12, City, State"
                                    value={createSchoolForm.address}
                                    onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, address: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            {/* Plan Selection */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-200/70">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Initial Plan
                                    </label>
                                    <select
                                        value={createSchoolForm.subscriptionPlan}
                                        onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, subscriptionPlan: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
                                    >
                                        {dynamicPlanOptions.map((p) => (
                                            <option key={p.slug} value={p.slug}>
                                                {p.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Validity Duration (Days)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        value={createSchoolForm.durationDays}
                                        onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, durationDays: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Director Initial Credentials */}
                            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-3 mt-2">
                                <span className="text-xs font-black text-blue-900 flex items-center gap-1.5">
                                    <Lock className="h-3.5 w-3.5" /> Initial School Admin (Director) Login Credentials
                                </span>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Admin Name</label>
                                        <input
                                            type="text"
                                            placeholder="Principal Name"
                                            value={createSchoolForm.adminName}
                                            onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, adminName: e.target.value })}
                                            className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Admin Email</label>
                                        <input
                                            type="email"
                                            placeholder="admin@school.com"
                                            value={createSchoolForm.adminEmail}
                                            onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, adminEmail: e.target.value })}
                                            className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Password</label>
                                        <input
                                            type="text"
                                            placeholder="Min 6 chars"
                                            value={createSchoolForm.adminPassword}
                                            onChange={(e) => setCreateSchoolForm({ ...createSchoolForm, adminPassword: e.target.value })}
                                            className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Footer */}
                        <div className="p-4 sm:p-5 border-t border-slate-200/70 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
                            <button
                                type="button"
                                onClick={() => setShowCreateSchoolModal(false)}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={creatingSchool}
                                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                            >
                                {creatingSchool ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Provision School Tenant"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 2: SCHOOL DETAILS DRAWER / MODAL
               ============================================================================ */}
            {showSchoolDetailsModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-5 sm:p-6 border-b border-slate-200/70 flex items-start justify-between gap-3 shrink-0 bg-white">
                            <div className="min-w-0 flex-1">
                                <h3 className="text-base sm:text-lg font-black text-slate-900 break-words">{showSchoolDetailsModal.name}</h3>
                                <p className="text-xs font-mono font-bold text-blue-600 mt-0.5 break-all">
                                    {getTenantDisplayHost(showSchoolDetailsModal.subdomain)}
                                </p>
                            </div>
                            <button
                                onClick={() => setShowSchoolDetailsModal(null)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer shrink-0"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
                                <div>
                                    <span className="text-[10px] text-slate-400 block font-black uppercase">Enrolled Students</span>
                                    <span className="text-xl font-black text-slate-900 tabular-nums">{showSchoolDetailsModal.studentCount || 0}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 block font-black uppercase">Teachers & Faculty</span>
                                    <span className="text-xl font-black text-slate-900 tabular-nums">{showSchoolDetailsModal.teacherCount || 0}</span>
                                </div>
                            </div>

                            <div className="space-y-1 pt-2 divide-y divide-slate-100">
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-slate-400 shrink-0">School Code:</span>
                                    <span className="font-mono font-bold text-slate-800 text-right break-all">{showSchoolDetailsModal.code}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-slate-400 shrink-0">Official Email:</span>
                                    <span className="font-bold text-slate-800 text-right break-all">{showSchoolDetailsModal.email}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-slate-400 shrink-0">Phone:</span>
                                    <span className="font-bold text-slate-800 text-right">{showSchoolDetailsModal.phone}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-slate-400 shrink-0">Campus Address:</span>
                                    <span className="font-semibold text-slate-800 text-right break-words max-w-[65%]">{showSchoolDetailsModal.address}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-slate-400 shrink-0">Subscription Plan:</span>
                                    <span className="font-black text-purple-700 text-right">{showSchoolDetailsModal.subscriptionPlan}</span>
                                </div>
                                <div className="flex justify-between gap-3 py-2">
                                    <span className="text-slate-400 shrink-0">Validity End Date:</span>
                                    <span className="font-bold text-slate-800 text-right tabular-nums">
                                        {new Date(showSchoolDetailsModal.subscriptionExpiresAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>

                            {showSchoolDetailsModal.director && (
                                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 mt-3 min-w-0">
                                    <span className="text-[10px] font-black text-blue-900 uppercase tracking-wider block mb-1">
                                        Director Account
                                    </span>
                                    <div className="font-black text-slate-900 truncate">{showSchoolDetailsModal.director.name}</div>
                                    <div className="text-[11px] text-slate-500 break-all">{showSchoolDetailsModal.director.email}</div>
                                </div>
                            )}
                        </div>

                        <div className="p-4 sm:p-5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-slate-50">
                            <button
                                onClick={() => handleEnterSchoolWorkspace(showSchoolDetailsModal)}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer"
                            >
                                <Eye className="h-3.5 w-3.5" /> Login As Admin
                            </button>
                            <button
                                onClick={() => setShowSchoolDetailsModal(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================================
                MODAL 3: EDIT SCHOOL METADATA
               ============================================================================ */}
            {showEditSchoolModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleSaveEditSchool}
                        className="w-full max-w-md max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-5 sm:p-6 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900">Edit School Profile</h3>
                                <p className="text-xs text-slate-400 mt-0.5">Tenant: {showEditSchoolModal.name}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowEditSchoolModal(null)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    School Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editSchoolForm.name}
                                    onChange={(e) => setEditSchoolForm({ ...editSchoolForm, name: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Subdomain
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editSchoolForm.subdomain}
                                        onChange={(e) => setEditSchoolForm({ ...editSchoolForm, subdomain: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Custom Domain
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="school.edu.in"
                                        value={editSchoolForm.customDomain}
                                        onChange={(e) => setEditSchoolForm({ ...editSchoolForm, customDomain: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={editSchoolForm.email}
                                        onChange={(e) => setEditSchoolForm({ ...editSchoolForm, email: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Phone
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editSchoolForm.phone}
                                        onChange={(e) => setEditSchoolForm({ ...editSchoolForm, phone: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Campus Address
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editSchoolForm.address}
                                    onChange={(e) => setEditSchoolForm({ ...editSchoolForm, address: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>
                        </div>

                        <div className="p-4 sm:p-5 border-t border-slate-200/70 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
                            <button
                                type="button"
                                onClick={() => setShowEditSchoolModal(null)}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={updatingSchool}
                                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {updatingSchool ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 4: RENEW / UPDATE SUBSCRIPTION
               ============================================================================ */}
            {showRenewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <div className="w-full max-w-md max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-5 sm:p-6 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <ArrowRightLeft className="h-4 w-4 text-purple-600" />
                                    Extend Subscription Tenure
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">Tenant: {showRenewModal.name}</p>
                            </div>
                            <button
                                onClick={() => setShowRenewModal(null)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Target Subscription Tier
                                </label>
                                <select
                                    value={renewForm.subscriptionPlan}
                                    onChange={(e) => {
                                        const nextPlan = e.target.value;
                                        const newPrice = getPlanPrice(nextPlan, renewForm.durationDays === "365");
                                        setRenewForm({
                                            ...renewForm,
                                            subscriptionPlan: nextPlan,
                                            amount: newPrice
                                        });
                                    }}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
                                >
                                    {dynamicPlanOptions.map((p) => (
                                        <option key={p.slug} value={p.slug}>
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Subscription Status
                                    </label>
                                    <select
                                        value={renewForm.subscriptionStatus}
                                        onChange={(e) =>
                                            setRenewForm({
                                                ...renewForm,
                                                subscriptionStatus: e.target.value as School["subscriptionStatus"]
                                            })
                                        }
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
                                    >
                                        <option value="ACTIVE">ACTIVE</option>
                                        <option value="TRIAL">TRIAL</option>
                                        <option value="PAST_DUE">PAST_DUE</option>
                                        <option value="CANCELED">CANCELED</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Duration Period
                                    </label>
                                    <select
                                        value={renewForm.durationDays}
                                        onChange={(e) => {
                                            const days = e.target.value;
                                            const isYear = days === "365";
                                            const autoAmt = getPlanPrice(renewForm.subscriptionPlan, isYear);
                                            setRenewForm({ ...renewForm, durationDays: days, amount: autoAmt });
                                        }}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
                                    >
                                        <option value="14">14 Days (Trial)</option>
                                        <option value="30">30 Days (1 Month)</option>
                                        <option value="90">90 Days (3 Months)</option>
                                        <option value="180">180 Days (6 Months)</option>
                                        <option value="365">365 Days (1 Year)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Record Invoice */}
                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 mt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={renewForm.recordInvoice}
                                        onChange={(e) => setRenewForm({ ...renewForm, recordInvoice: e.target.checked })}
                                        className="h-4 w-4 rounded text-blue-600"
                                    />
                                    <span className="text-xs font-bold text-slate-800">Record in Billing Ledger</span>
                                </label>
                                {renewForm.recordInvoice && (
                                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase">Amount (₹)</label>
                                            <input
                                                type="number"
                                                value={renewForm.amount}
                                                onChange={(e) => setRenewForm({ ...renewForm, amount: Number(e.target.value) })}
                                                className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase">Payment Mode</label>
                                            <select
                                                value={renewForm.paymentMethod}
                                                onChange={(e) => setRenewForm({ ...renewForm, paymentMethod: e.target.value })}
                                                className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold cursor-pointer"
                                            >
                                                <option value="UPI">UPI</option>
                                                <option value="BANK_TRANSFER">Bank Wire / NEFT</option>
                                                <option value="CARD">Credit/Debit Card</option>
                                                <option value="CHEQUE">Cheque</option>
                                                <option value="CASH">Cash</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 sm:p-5 border-t border-slate-200/70 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
                            <button
                                onClick={() => setShowRenewModal(null)}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveRenew}
                                disabled={renewing}
                                className="rounded-xl bg-purple-600 hover:bg-purple-700 px-5 py-2 text-xs font-black text-white shadow-md shadow-purple-600/20 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                            >
                                {renewing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Subscription"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================================
                MODAL 5: RESET DIRECTOR PASSWORD
               ============================================================================ */}
            {showResetDirectorPasswordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <div className="w-full max-w-sm flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-5 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <Key className="h-4 w-4 text-amber-600" /> Reset Director Password
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">School: {showResetDirectorPasswordModal.name}</p>
                            </div>
                            <button
                                onClick={() => {
                                    setShowResetDirectorPasswordModal(null);
                                    setResetPasswordVal("");
                                }}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3">
                            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                New Temporary Password
                            </label>
                            <input
                                type="text"
                                placeholder="Enter min 6 chars password"
                                value={resetPasswordVal}
                                onChange={(e) => setResetPasswordVal(e.target.value)}
                                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition font-mono"
                            />
                        </div>

                        <div className="p-4 border-t border-slate-200/70 flex items-center justify-end gap-2 shrink-0 bg-slate-50">
                            <button
                                onClick={() => {
                                    setShowResetDirectorPasswordModal(null);
                                    setResetPasswordVal("");
                                }}
                                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleResetDirectorPassword}
                                disabled={resettingPassword || !resetPasswordVal}
                                className="rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-black text-white shadow-md shadow-amber-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {resettingPassword ? <Loader2 className="h-3 w-3 animate-spin" /> : "Update Password"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================================
                MODAL 6: CREATE / EDIT SAAS PLAN
               ============================================================================ */}
            {(showCreatePlanModal || showEditPlanModal) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleSavePlan}
                        className="w-full max-w-md max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-5 sm:p-6 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-blue-600" />
                                    {showEditPlanModal ? `Edit Plan: ${showEditPlanModal.name}` : "Create SaaS Tier"}
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">Configure pricing, limits, and feature permissions</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowCreatePlanModal(false);
                                    setShowEditPlanModal(null);
                                }}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Plan Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Enterprise Plus"
                                        value={planForm.name}
                                        onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Slug Code
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        disabled={!!showEditPlanModal}
                                        placeholder="e.g. ENTERPRISE"
                                        value={planForm.slug}
                                        onChange={(e) => setPlanForm({ ...planForm, slug: e.target.value.toUpperCase() })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono uppercase focus:bg-white focus:outline-none focus:border-blue-600 transition disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    placeholder="Tier summary..."
                                    value={planForm.description}
                                    onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Monthly (₹)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        value={planForm.priceMonthly}
                                        onChange={(e) => setPlanForm({ ...planForm, priceMonthly: Number(e.target.value) })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Yearly (₹)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        value={planForm.priceYearly}
                                        onChange={(e) => setPlanForm({ ...planForm, priceYearly: Number(e.target.value) })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xs:grid-cols-3 gap-2">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Students</label>
                                    <input
                                        type="number"
                                        value={planForm.maxStudents}
                                        onChange={(e) => setPlanForm({ ...planForm, maxStudents: Number(e.target.value) })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Teachers</label>
                                    <input
                                        type="number"
                                        value={planForm.maxTeachers}
                                        onChange={(e) => setPlanForm({ ...planForm, maxTeachers: Number(e.target.value) })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Storage (GB)</label>
                                    <input
                                        type="number"
                                        value={planForm.maxStorageGB}
                                        onChange={(e) => setPlanForm({ ...planForm, maxStorageGB: Number(e.target.value) })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Features (One per line)
                                </label>
                                <textarea
                                    rows={4}
                                    value={planForm.featuresText}
                                    onChange={(e) => setPlanForm({ ...planForm, featuresText: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-sans focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={planForm.isPopular}
                                    onChange={(e) => setPlanForm({ ...planForm, isPopular: e.target.checked })}
                                    className="h-4 w-4 rounded text-blue-600"
                                />
                                <span className="text-xs font-bold text-slate-800">Highlight as "Most Popular"</span>
                            </label>
                        </div>

                        <div className="p-4 sm:p-5 border-t border-slate-200/70 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowCreatePlanModal(false);
                                    setShowEditPlanModal(null);
                                }}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submittingPlan}
                                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-black text-white shadow-md shadow-blue-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {submittingPlan ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Plan"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 7: RECORD OFFLINE PAYMENT
               ============================================================================ */}
            {showRecordPaymentModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleRecordPayment}
                        className="w-full max-w-md max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-5 sm:p-6 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <CreditCard className="h-4 w-4 text-indigo-600" /> Record Offline Payment
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Record wire transfer, UPI, or cheque & renew subscription
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowRecordPaymentModal(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Target School Institution *
                                </label>
                                <select
                                    required
                                    value={offlinePaymentForm.schoolId}
                                    onChange={(e) => setOfflinePaymentForm({ ...offlinePaymentForm, schoolId: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
                                >
                                    <option value="">-- Choose School Tenant --</option>
                                    {schools.map((s) => (
                                        <option key={s._id} value={s._id}>
                                            {s.name} ({getTenantDisplayHost(s.subdomain)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Plan Package
                                    </label>
                                    <select
                                        value={offlinePaymentForm.plan}
                                        onChange={(e) => {
                                            const nextPlan = e.target.value;
                                            const autoAmt = getPlanPrice(nextPlan, offlinePaymentForm.periodMonths === "12");
                                            setOfflinePaymentForm({
                                                ...offlinePaymentForm,
                                                plan: nextPlan,
                                                amount: autoAmt
                                            });
                                        }}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold cursor-pointer"
                                    >
                                        {dynamicPlanOptions
                                            .filter((p) => p.slug !== "FREE")
                                            .map((p) => (
                                                <option key={p.slug} value={p.slug}>
                                                    {p.label}
                                                </option>
                                            ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Amount (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        value={offlinePaymentForm.amount}
                                        onChange={(e) =>
                                            setOfflinePaymentForm({ ...offlinePaymentForm, amount: Number(e.target.value) })
                                        }
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Payment Method
                                    </label>
                                    <select
                                        value={offlinePaymentForm.paymentMethod}
                                        onChange={(e) =>
                                            setOfflinePaymentForm({ ...offlinePaymentForm, paymentMethod: e.target.value })
                                        }
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold cursor-pointer"
                                    >
                                        <option value="UPI">UPI Transfer</option>
                                        <option value="BANK_TRANSFER">Bank Wire / NEFT</option>
                                        <option value="CARD">Credit/Debit Card</option>
                                        <option value="CHEQUE">Cheque</option>
                                        <option value="CASH">Cash</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Validity (Months)
                                    </label>
                                    <select
                                        value={offlinePaymentForm.periodMonths}
                                        onChange={(e) => {
                                            const m = e.target.value;
                                            const autoAmt = getPlanPrice(offlinePaymentForm.plan, m === "12");
                                            setOfflinePaymentForm({
                                                ...offlinePaymentForm,
                                                periodMonths: m,
                                                amount: autoAmt
                                            });
                                        }}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold cursor-pointer"
                                    >
                                        <option value="1">1 Month</option>
                                        <option value="3">3 Months</option>
                                        <option value="6">6 Months</option>
                                        <option value="12">12 Months (1 Year)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Transaction Ref #
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. UPI-99887766 or NEFT-12345"
                                    value={offlinePaymentForm.transactionId}
                                    onChange={(e) =>
                                        setOfflinePaymentForm({ ...offlinePaymentForm, transactionId: e.target.value })
                                    }
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Notes
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Corporate bank transfer verified"
                                    value={offlinePaymentForm.notes}
                                    onChange={(e) => setOfflinePaymentForm({ ...offlinePaymentForm, notes: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs"
                                />
                            </div>
                        </div>

                        <div className="p-4 sm:p-5 border-t border-slate-200/70 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
                            <button
                                type="button"
                                onClick={() => setShowRecordPaymentModal(false)}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={recordingPayment}
                                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-black text-white shadow-md shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {recordingPayment ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Record & Extend School"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 8: CREATE ADDITIONAL SUPER ADMIN
               ============================================================================ */}
            {showCreateAdminModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleCreateSuperAdmin}
                        className="w-full max-w-sm flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-5 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <ShieldCheck className="h-4 w-4 text-rose-600" />
                                    New Super Admin Operator
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">Full multi-tenant operational credentials</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateAdminModal(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3">
                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Operator Full Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Platform Operator"
                                    value={adminForm.name}
                                    onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="operator@platform.com"
                                    value={adminForm.email}
                                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    placeholder="Min 6 characters"
                                    value={adminForm.password}
                                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Phone (Optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="+91..."
                                    value={adminForm.phone}
                                    onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition"
                                />
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-200/70 flex items-center justify-end gap-2 shrink-0 bg-slate-50">
                            <button
                                type="button"
                                onClick={() => setShowCreateAdminModal(false)}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={creatingAdmin}
                                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-black text-white shadow-md shadow-rose-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {creatingAdmin ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Create Super Admin"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 9: DANGER / CONFIRMATION DIALOG (Replaces raw window.confirm)
               ============================================================================ */}
            {confirmModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
                    <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-4">
                        <div className="flex items-start gap-3.5">
                            <div
                                className={`p-3 rounded-2xl shrink-0 ${
                                    confirmModal.danger ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"
                                }`}
                            >
                                <AlertTriangle className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-slate-900 leading-snug">{confirmModal.title}</h3>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{confirmModal.message}</p>
                            </div>
                        </div>

                        <div className="pt-3 border-t border-slate-200/70 flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={() => setConfirmModal(prev => ({ ...prev, open: false }))}
                                className="rounded-xl border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmModal.onConfirm}
                                className={`rounded-xl px-4 py-2 text-xs font-black text-white shadow-md transition cursor-pointer ${
                                    confirmModal.danger
                                        ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/20"
                                        : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                                }`}
                            >
                                {confirmModal.confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================================
                MODAL 10: RESET PLATFORM USER PASSWORD
               ============================================================================ */}
            {showResetUserPasswordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleResetUserPassword}
                        className="w-full max-w-sm flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-5 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-white">
                            <div>
                                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <Key className="h-4 w-4 text-amber-600" /> Reset User Password
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[230px]">
                                    {showResetUserPasswordModal.name} ({showResetUserPasswordModal.email})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowResetUserPasswordModal(null);
                                    setUserResetPasswordVal("");
                                }}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3">
                            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                New Password (Min 6 Characters)
                            </label>
                            <input
                                type="text"
                                required
                                minLength={6}
                                placeholder="Enter new temporary password"
                                value={userResetPasswordVal}
                                onChange={(e) => setUserResetPasswordVal(e.target.value)}
                                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs focus:bg-white focus:outline-none focus:border-blue-600 transition font-mono"
                            />
                        </div>

                        <div className="p-4 border-t border-slate-200/70 flex items-center justify-end gap-2 shrink-0 bg-slate-50">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowResetUserPasswordModal(null);
                                    setUserResetPasswordVal("");
                                }}
                                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={resettingUserPassword || userResetPasswordVal.length < 6}
                                className="rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-black text-white shadow-md shadow-amber-600/20 transition cursor-pointer disabled:opacity-50"
                            >
                                {resettingUserPassword ? <Loader2 className="h-3 w-3 animate-spin" /> : "Update Password"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 11: APPROVE PENDING SCHOOL & GENERATE CREDENTIALS
               ============================================================================ */}
            {showApproveSchoolModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
                    <form
                        onSubmit={handleApproveSchoolSubmit}
                        className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="p-6 border-b border-slate-200/70 flex items-center justify-between shrink-0 bg-emerald-50/40">
                            <div>
                                <h3 className="text-lg font-black text-slate-900">Approve School &amp; Generate Credentials</h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {showApproveSchoolModal.name} ({getTenantDisplayHost(showApproveSchoolModal.subdomain)})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowApproveSchoolModal(null)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Approved Plan
                                    </label>
                                    <select
                                        value={approveForm.planSlug}
                                        onChange={(e) => setApproveForm({ ...approveForm, planSlug: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-800"
                                    >
                                        {dynamicPlanOptions.map((p) => (
                                            <option key={p.slug} value={p.slug}>{p.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                        Billing Cycle
                                    </label>
                                    <select
                                        value={approveForm.billingCycle}
                                        onChange={(e) => setApproveForm({ ...approveForm, billingCycle: e.target.value })}
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-800"
                                    >
                                        <option value="YEARLY">Yearly (365 Days)</option>
                                        <option value="MONTHLY">Monthly (30 Days)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Director Login ID (Email)
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={approveForm.customLoginEmail}
                                    onChange={(e) => setApproveForm({ ...approveForm, customLoginEmail: e.target.value })}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs font-mono text-slate-800"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                                    Password (Leave blank to auto-generate)
                                </label>
                                <input
                                    type="text"
                                    value={approveForm.customPassword}
                                    onChange={(e) => setApproveForm({ ...approveForm, customPassword: e.target.value })}
                                    placeholder="Auto-generated e.g. Nxr@8K4m2P if left blank"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs font-mono text-slate-800"
                                />
                            </div>

                            {showApproveSchoolModal.pendingInvoice && (
                                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={approveForm.approvePendingInvoice}
                                        onChange={(e) => setApproveForm({ ...approveForm, approvePendingInvoice: e.target.checked })}
                                        className="mt-0.5 h-4 w-4 rounded text-indigo-600"
                                    />
                                    <span>
                                        Also mark attached invoice <strong>{showApproveSchoolModal.pendingInvoice.invoiceNumber}</strong> (UTR:{" "}
                                        <span className="font-mono">{showApproveSchoolModal.pendingInvoice.transactionId}</span>) as <strong>PAID</strong>.
                                    </span>
                                </label>
                            )}
                        </div>

                        <div className="p-4 border-t border-slate-200/70 flex items-center justify-end gap-2 bg-slate-50 shrink-0">
                            <button
                                type="button"
                                onClick={() => setShowApproveSchoolModal(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={approvingSchool}
                                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-black text-white shadow-md transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                            >
                                {approvingSchool ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Key className="h-3.5 w-3.5" />}
                                Approve &amp; Generate Credentials
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ============================================================================
                MODAL 12: GENERATED SCHOOL CREDENTIALS SUMMARY
               ============================================================================ */}
            {generatedCredentials && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
                    <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
                        <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                                    <CheckCircle className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black">School Approved &amp; Activated</h3>
                                    <p className="text-xs text-emerald-100">{generatedCredentials.schoolName}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setGeneratedCredentials(null)}
                                className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-3 text-xs">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                                <span className="text-slate-500 font-bold uppercase text-[10px]">Official School ID</span>
                                <span className="font-mono font-black text-slate-900">{generatedCredentials.schoolCode}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                                <span className="text-slate-500 font-bold uppercase text-[10px] shrink-0">Portal URL</span>
                                <span className="font-mono font-bold text-indigo-700 truncate">
                                    {getTenantUrl(generatedCredentials.subdomain)}/login
                                </span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                                <span className="text-slate-500 font-bold uppercase text-[10px] shrink-0">Director Login ID</span>
                                <span className="font-mono font-bold text-slate-900 truncate">{generatedCredentials.loginEmail}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                                <span className="text-amber-800 font-bold uppercase text-[10px] shrink-0">Generated Password</span>
                                <span className="font-mono font-black text-sm text-amber-950 select-all">
                                    {generatedCredentials.generatedPassword}
                                </span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                                Copy and share these login credentials securely with the School Director. They can change the password later or request a reset anytime.
                            </p>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    const credsText = [
                                        `School: ${generatedCredentials.schoolName}`,
                                        `School ID: ${generatedCredentials.schoolCode}`,
                                        `Login URL: ${getTenantUrl(generatedCredentials.subdomain)}/login`,
                                        `Login ID: ${generatedCredentials.loginEmail}`,
                                        `Password: ${generatedCredentials.generatedPassword}`,
                                        `Plan: ${generatedCredentials.plan} (${generatedCredentials.subscriptionStatus})`
                                    ].join("\n");
                                    copyToClipboard(credsText, "generated-creds");
                                    toast.success("Credentials copied to clipboard!");
                                }}
                                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-black text-white shadow-xs transition cursor-pointer flex items-center gap-1.5"
                            >
                                <Copy className="h-3.5 w-3.5" />
                                {copiedKey === "generated-creds" ? "Copied!" : "Copy Credentials"}
                            </button>
                            <button
                                type="button"
                                onClick={() => setGeneratedCredentials(null)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
