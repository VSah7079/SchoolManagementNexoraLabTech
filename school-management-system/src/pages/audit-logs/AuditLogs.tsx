import { useState, useEffect } from "react";
import { ShieldCheck, Search, HelpCircle, Activity, Lock, Users, Sparkles, Loader2, LayoutGrid, List, Clock, Globe } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import api from "../../services/api";

interface AuditLogRecord {
    id: string;
    timestamp: string;
    actorName: string;
    actorRole: string;
    actionEvent: string;
    ipAddress: string;
}

const INITIAL_LOGS: AuditLogRecord[] = [
    { id: "log1", timestamp: "2026-08-16T12:30:15Z", actorName: "Dr. Alok Sen", actorRole: "Director", actionEvent: "Updated global CBSE grading standards configurations", ipAddress: "192.168.1.45" },
    { id: "log2", timestamp: "2026-08-16T11:45:00Z", actorName: "Mrs. Sen", actorRole: "Teacher", actionEvent: "Uploaded Term-1 Chemistry examination grade sheets", ipAddress: "192.168.1.102" },
    { id: "log3", timestamp: "2026-08-16T09:20:10Z", actorName: "Mr. Sharma", actorRole: "Teacher", actionEvent: "Dispatched attendance warnings SMS reminders to Class 10-A parents", ipAddress: "192.168.1.84" },
    { id: "log4", timestamp: "2026-08-15T15:10:22Z", actorName: "Principal Mathur", actorRole: "Principal", actionEvent: "Authorized leave application request for Mr. Kumar", ipAddress: "192.168.1.5" },
    { id: "log5", timestamp: "2026-08-15T10:04:12Z", actorName: "Admin System", actorRole: "Super Admin", actionEvent: "Nightly automated cloud database backup completed successfully", ipAddress: "127.0.0.1" }
];

const ROLES_FILTER = ["Director", "Principal", "Teacher", "Super Admin"];

const getRoleBadgeColor = (role: string) => {
    switch (role.toLowerCase()) {
        case "director":
        case "super admin":
            return "bg-purple-50 border-purple-200 text-purple-700";
        case "principal":
            return "bg-blue-50 border-blue-200 text-blue-700";
        default:
            return "bg-emerald-50 border-emerald-200 text-emerald-700";
    }
};

const AuditLogs = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState<AuditLogRecord[]>(INITIAL_LOGS);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedRole, setSelectedRole] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const res = await api.get("/audit-logs");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: AuditLogRecord[] = res.data.data.map((l: any, idx: number) => ({
                    id: l._id || l.id || `log_${idx}`,
                    timestamp: l.createdAt || new Date().toISOString(),
                    actorName: l.actorName || "System Staff",
                    actorRole: l.actorRole ? l.actorRole.split("_").map((w: string) => w.charAt(0) + w.slice(1).toLowerCase()).join(" ") : "Director",
                    actionEvent: l.actionEvent || "System parameter modified",
                    ipAddress: l.ipAddress || "127.0.0.1"
                }));
                setLogs(mapped);
            }
        } catch (err) {
            console.error("Failed to fetch audit logs", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    // Filter Logic
    const filteredLogs = logs.filter(l => {
        const matchesSearch = l.actorName.toLowerCase().includes(search.toLowerCase()) || 
            l.actionEvent.toLowerCase().includes(search.toLowerCase()) ||
            l.ipAddress.toLowerCase().includes(search.toLowerCase());
        const matchesRole = selectedRole === "all" || l.actorRole === selectedRole;

        return matchesSearch && matchesRole;
    });

    const roleLabel = user?.role ? user.role.split("_").map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(" ") : "Director";

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>{roleLabel}</span>
                <span>/</span>
                <span>System Security</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Audit Journal</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Security Audit Log Journal</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Track real-time administrative actions, system updates, and verify authenticated IP access logs</p>
                    </div>
                </div>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Total Recorded Events</span>
                        <Activity size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{logs.length} <span className="text-xs font-semibold text-slate-500">Events</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Session 2026–27 Record</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Active Authorized Staff</span>
                        <Users size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">4 Roles</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Role-Based Access Control</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Log Integrity</span>
                        <Lock size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">100% Immutable</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Cryptographically Sealed</p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Latest Action</span>
                        <ShieldCheck size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-sm font-black text-slate-800 mt-1.5 truncate">Grading Config Update</p>
                    <p className="text-xs text-slate-400 mt-0.5">By Dr. Alok Sen</p>
                </div>
            </div>

            {/* Search, Filters and View Mode Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search actor name, event description, IP address..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs"
                        />
                    </div>

                    {/* Role Filter */}
                    <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs cursor-pointer"
                    >
                        <option value="all">All Employee Roles</option>
                        {ROLES_FILTER.map(r => (
                            <option key={r} value={r}>{r}</option>
                        ))}
                    </select>
                </div>

                {/* View Switcher */}
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl border border-slate-200 shrink-0 self-end sm:self-auto">
                    <button
                        onClick={() => setViewMode("grid")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "grid"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Card Grid View"
                    >
                        <LayoutGrid size={13} />
                        <span>Cards</span>
                    </button>
                    <button
                        onClick={() => setViewMode("table")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "table"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Table View"
                    >
                        <List size={13} />
                        <span>Table</span>
                    </button>
                </div>
            </div>

            {/* View Content: Grid Cards vs Table */}
            {viewMode === "grid" ? (
                <div>
                    {filteredLogs.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 shadow-sm">
                            <HelpCircle size={36} className="mx-auto text-slate-300 mb-2" />
                            <p className="font-bold text-slate-600">No audit log records matched</p>
                            <p className="text-xs text-slate-400 mt-1">Try resetting search filters.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredLogs.map((l) => (
                                <div
                                    key={l.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-4.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-3.5 hover:border-blue-200 group"
                                >
                                    <div className="space-y-3">
                                        {/* Header */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-extrabold flex items-center justify-center text-xs shrink-0 group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:border-blue-100 transition">
                                                    {l.actorName.charAt(0)}
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-extrabold text-slate-800 text-sm leading-snug truncate">
                                                        {l.actorName}
                                                    </h4>
                                                    <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadgeColor(l.actorRole)}`}>
                                                        {l.actorRole}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 shrink-0 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                                                <Clock size={11} className="text-slate-400" />
                                                {new Date(l.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                                            </span>
                                        </div>

                                        {/* Security Action Event */}
                                        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100">
                                            <p className="text-xs font-semibold text-slate-700 leading-relaxed flex items-start gap-2">
                                                <Activity size={14} className="text-blue-600 shrink-0 mt-0.5" />
                                                <span>{l.actionEvent}</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Footer: Date & IP */}
                                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium text-[11px]">
                                            {new Date(l.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/80">
                                            <Globe size={11} className="text-slate-400" />
                                            {l.ipAddress}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Timestamp</th>
                                    <th className="px-6 py-4">Staff Member</th>
                                    <th className="px-6 py-4">Role Privileges</th>
                                    <th className="px-6 py-4">Security Action Log</th>
                                    <th className="px-6 py-4 text-right">Origin IP</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                                {filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center text-slate-400">
                                            <HelpCircle size={36} className="mx-auto text-slate-300 mb-2" />
                                            <p className="font-bold text-slate-600">No audit log records matched</p>
                                            <p className="text-xs text-slate-400 mt-1">Try resetting search filters.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map((l) => (
                                        <tr key={l.id} className="hover:bg-slate-50/60 transition">
                                            <td className="px-6 py-4 text-xs font-semibold text-slate-500 whitespace-nowrap">
                                                {new Date(l.timestamp).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-slate-800">
                                                {l.actorName}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getRoleBadgeColor(l.actorRole)}`}>
                                                    {l.actorRole}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-700 font-medium text-xs leading-relaxed">
                                                {l.actionEvent}
                                            </td>
                                            <td className="px-6 py-4 text-right font-mono text-xs font-bold text-slate-500">
                                                {l.ipAddress}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 4. BOTTOM OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Immutable System Activity Logging</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Every sensitive administrative event, grade entry, timetable adjustment, and leave authorization is time-stamped with IP verification for security compliance.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Data Protection & Privacy Policy</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Audit journals are archived automatically for 7 years adhering to educational accreditation board and statutory data protection protocols.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditLogs;
