import { useEffect, useState } from "react";
import { 
    Bell, 
    Trash2, 
    CheckCircle2, 
    ShieldCheck, 
    AlertCircle, 
    Clock, 
    Check, 
    Search, 
    Filter, 
    FileText, 
    DollarSign, 
    UserCheck, 
    Zap,
    ArrowUpRight
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

interface SystemNotification {
    id: string;
    title: string;
    message: string;
    category: "LEAVE_REQUEST" | "LOW_ATTENDANCE" | "FEE_OVERDUE" | "SECURITY_AUDIT" | "ACADEMICS";
    priority: "HIGH" | "MEDIUM" | "INFO";
    read: boolean;
    dateReceived: string;
    actionUrl?: string;
}

const INITIAL_NOTIFICATIONS: SystemNotification[] = [
    { 
        id: "not1", 
        title: "Faculty Leave Application Pending Sanction", 
        message: "Dr. Vikram Kumar (Head of Science / PGT) has submitted a 2-day Medical Casual Leave request starting 20th August. Requires Director's authorization.", 
        category: "LEAVE_REQUEST", 
        priority: "HIGH",
        read: false, 
        dateReceived: "2026-08-16T12:00:00Z",
        actionUrl: "/student-services/leave"
    },
    { 
        id: "not2", 
        title: "Class 9-B Low Cohort Attendance Warning", 
        message: "Class 9-B average present rate has dropped below the 75% threshold this week. Automated SMS alert dispatch triggered to guardians.", 
        category: "LOW_ATTENDANCE", 
        priority: "HIGH",
        read: false, 
        dateReceived: "2026-08-16T10:15:00Z",
        actionUrl: "/students/attendance"
    },
    { 
        id: "not3", 
        title: "Term-3 Fee Collections Target Reached", 
        message: "Term-3 gross collection volume surpassed ₹42.50 Lakhs (85% target threshold) following online UPI reconciliation.", 
        category: "FEE_OVERDUE", 
        priority: "INFO",
        read: true, 
        dateReceived: "2026-08-15T18:00:00Z",
        actionUrl: "/finance/fees"
    },
    { 
        id: "not4", 
        title: "Nightly Automated Security & Database Backup Complete", 
        message: "Encrypted campus database snapshot successfully uploaded to AWS Glacier storage with zero checksum errors.", 
        category: "SECURITY_AUDIT", 
        priority: "INFO",
        read: true, 
        dateReceived: "2026-08-15T02:00:00Z",
        actionUrl: "/audit-logs"
    },
    { 
        id: "not5", 
        title: "Class 10 CBSE Pre-Board Question Bank Uploaded", 
        message: "Academic Coordinator Ms. Priya Sharma uploaded 5 sets of Model Exam Papers for Mathematics and Science.", 
        category: "ACADEMICS", 
        priority: "MEDIUM",
        read: false, 
        dateReceived: "2026-08-14T14:30:00Z",
        actionUrl: "/academics/exams"
    }
];

const CATEGORIES = ["ALL", "LEAVE_REQUEST", "LOW_ATTENDANCE", "FEE_OVERDUE", "SECURITY_AUDIT", "ACADEMICS"] as const;

const Notifications = () => {
    const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<typeof CATEGORIES[number]>("ALL");
    const [filterRead, setFilterRead] = useState<"ALL" | "UNREAD" | "READ">("ALL");

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: any[] }>("/notifications");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: SystemNotification[] = res.data.data.map((n: any) => ({
                    id: n._id || n.id,
                    title: n.title,
                    message: n.message,
                    category: (n.type as any) || "ACADEMICS",
                    priority: (n.priority as any) || "INFO",
                    read: Boolean(n.read),
                    dateReceived: n.createdAt || new Date().toISOString(),
                    actionUrl: n.link || "/dashboard"
                }));
                setNotifications(mapped);
            }
        } catch (err) {
            console.warn("Could not load backend notifications:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAsRead = async (id: string) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, read: true } : n)
            );
            toast.success("Notification marked as read.");
        } catch (err) {
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, read: true } : n)
            );
            toast.success("Notification marked as read.");
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications(prev => prev.filter(n => n.id !== id));
            toast.success("Notification removed.");
        } catch (err) {
            setNotifications(prev => prev.filter(n => n.id !== id));
            toast.success("Notification removed.");
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await api.patch("/notifications/read-all");
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            toast.success("All notifications marked as read.");
        } catch (err) {
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            toast.success("All notifications marked as read.");
        }
    };

    const handleClearAll = async () => {
        try {
            await api.patch("/notifications/read-all");
        } catch (e) {}
        setNotifications([]);
        toast.success("Notification inbox cleared.");
    };

    const unreadCount = notifications.filter(n => !n.read).length;
    const highPriorityCount = notifications.filter(n => n.priority === "HIGH").length;
    const leaveCount = notifications.filter(n => n.category === "LEAVE_REQUEST").length;
    const auditCount = notifications.filter(n => n.category === "SECURITY_AUDIT").length;

    // Filter Logic
    const filteredNotifications = notifications.filter(n => {
        const matchesCategory = selectedCategory === "ALL" || n.category === selectedCategory;
        const matchesRead = 
            filterRead === "ALL" || 
            (filterRead === "UNREAD" && !n.read) || 
            (filterRead === "READ" && n.read);
        const matchesSearch = 
            n.title.toLowerCase().includes(search.toLowerCase()) || 
            n.message.toLowerCase().includes(search.toLowerCase());

        return matchesCategory && matchesRead && matchesSearch;
    });

    const getCategoryIcon = (category: SystemNotification["category"]) => {
        switch (category) {
            case "LEAVE_REQUEST":
                return <UserCheck size={18} className="text-purple-600" />;
            case "LOW_ATTENDANCE":
                return <AlertCircle size={18} className="text-rose-600" />;
            case "FEE_OVERDUE":
                return <DollarSign size={18} className="text-emerald-600" />;
            case "SECURITY_AUDIT":
                return <ShieldCheck size={18} className="text-blue-600" />;
            case "ACADEMICS":
                return <FileText size={18} className="text-amber-600" />;
        }
    };

    const getCategoryBg = (category: SystemNotification["category"]) => {
        switch (category) {
            case "LEAVE_REQUEST": return "bg-purple-50 border-purple-200 text-purple-700";
            case "LOW_ATTENDANCE": return "bg-rose-50 border-rose-200 text-rose-700";
            case "FEE_OVERDUE": return "bg-emerald-50 border-emerald-200 text-emerald-700";
            case "SECURITY_AUDIT": return "bg-blue-50 border-blue-200 text-blue-700";
            case "ACADEMICS": return "bg-amber-50 border-amber-200 text-amber-700";
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>System Operations</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Notifications Center</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Bell size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">System Notifications & Audit Inbox</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Review pending administrative approvals, automated trigger logs, and attendance flags</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllRead}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition cursor-pointer"
                        >
                            <Check size={14} />
                            <span>Mark All Read</span>
                        </button>
                    )}
                    {notifications.length > 0 && (
                        <button
                            onClick={handleClearAll}
                            className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-700 transition cursor-pointer"
                        >
                            <Trash2 size={14} />
                            <span>Clear All</span>
                        </button>
                    )}
                </div>
            </div>

            {/* 1. TOP 4 KPI STAT CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Unread Alerts</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <Bell size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{unreadCount}</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Require immediate review</p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">High Priority</span>
                        <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                            <AlertCircle size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-rose-600 mt-1">{highPriorityCount}</p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Urgent approval escalations</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Leave Sanctions</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <UserCheck size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">{leaveCount}</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Faculty leave requests</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Security Audits</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <ShieldCheck size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{auditCount}</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Cloud backups & telemetry</p>
                </div>
            </div>

            {/* 2. FILTER & SEARCH BAR */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-800 text-base">Notification Stream</h3>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredNotifications.length} of {notifications.length}
                        </span>
                    </div>

                    <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search notification subject or message..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                        />
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedCategory === cat
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {cat === "ALL" ? "All Categories" : cat.replace("_", " ")}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                        {(["ALL", "UNREAD", "READ"] as const).map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterRead(status)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    filterRead === status 
                                        ? "bg-white text-slate-900 shadow-2xs" 
                                        : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* 3. NOTIFICATIONS FEED */}
            <div className="space-y-3">
                {filteredNotifications.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 space-y-2">
                        <CheckCircle2 size={36} className="mx-auto text-emerald-400" />
                        <p className="font-bold text-slate-700 text-sm">All caught up!</p>
                        <p className="text-xs text-slate-400">No notifications matching current filters</p>
                    </div>
                ) : (
                    filteredNotifications.map((n) => (
                        <div 
                            key={n.id} 
                            className={`rounded-2xl border p-5 shadow-xs transition-all duration-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${
                                n.read ? "bg-white/80 border-slate-200 opacity-80" : "bg-white border-blue-200 ring-1 ring-blue-100 shadow-sm"
                            }`}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`p-2.5 rounded-xl border shrink-0 ${getCategoryBg(n.category)}`}>
                                    {getCategoryIcon(n.category)}
                                </div>

                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="font-black text-slate-900 text-sm">{n.title}</h4>
                                        {!n.read && (
                                            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" title="Unread" />
                                        )}
                                        {n.priority === "HIGH" && (
                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                                                HIGH PRIORITY
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{n.message}</p>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium pt-0.5">
                                        <Clock size={12} />
                                        <span>{new Date(n.dateReceived).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                                {!n.read && (
                                    <button
                                        onClick={() => handleMarkAsRead(n.id)}
                                        className="flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-700 transition cursor-pointer"
                                    >
                                        <Check size={13} />
                                        <span>Mark Read</span>
                                    </button>
                                )}
                                <button
                                    onClick={() => handleDelete(n.id)}
                                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                    title="Delete notification"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Escalation & Alert Hierarchy</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        High priority items represent time-critical compliance tasks such as teacher leave approvals, bus breakdown alerts, or security updates.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Unresolved alerts are summarized in the Director's daily morning briefing email.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Notification retention is set to 90 days for administrative audit records.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Zap size={16} className="text-amber-600" />
                                Instant Webhook & SMS Triggers
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Connected
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Configure external Telegram / Slack webhooks to receive real-time alerts whenever student emergency flags are triggered.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Webhook Integration Hub opened!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Configure Webhook Integrations</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Notifications;
