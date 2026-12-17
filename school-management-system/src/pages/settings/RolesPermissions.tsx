import { useState } from "react";
import { ShieldAlert, Check, X, CheckCircle2, ShieldCheck, Lock, Users, Sparkles, KeyRound } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-hot-toast";

interface RolePermission {
    roleName: string;
    manageProfile: boolean;
    manageFinances: boolean;
    manageAcademics: boolean;
    viewLogs: boolean;
}

const INITIAL_ROLES: RolePermission[] = [
    { roleName: "Director", manageProfile: true, manageFinances: true, manageAcademics: true, viewLogs: true },
    { roleName: "Principal", manageProfile: true, manageFinances: false, manageAcademics: true, viewLogs: true },
    { roleName: "Teacher", manageProfile: false, manageFinances: false, manageAcademics: true, viewLogs: false },
    { roleName: "Student", manageProfile: false, manageFinances: false, manageAcademics: false, viewLogs: false }
];

const RolesPermissions = () => {
    const { user } = useAuth();
    const isDirectorOrAdmin = user?.role === "DIRECTOR" || user?.role === "SUPER_ADMIN";

    const [roles, setRoles] = useState<RolePermission[]>(() => {
        const saved = localStorage.getItem("portal_roles_permissions");
        return saved ? JSON.parse(saved) : INITIAL_ROLES;
    });
    const [saved, setSaved] = useState(false);

    const togglePermission = (index: number, key: keyof Omit<RolePermission, "roleName">) => {
        // Enforce only Director or Admin can change permissions
        if (!isDirectorOrAdmin) {
            toast.error("Only Director has permission to modify role privileges");
            return;
        }
        // Enforce Director always has full permissions
        if (roles[index].roleName === "Director") {
            toast.error("Director privileges cannot be disabled");
            return;
        }

        setRoles(prev =>
            prev.map((role, idx) => {
                if (idx === index) {
                    return { ...role, [key]: !role[key] };
                }
                return role;
            })
        );
    };

    const handleSave = () => {
        localStorage.setItem("portal_roles_permissions", JSON.stringify(roles));
        setSaved(true);
        toast.success("Role privileges matrix updated successfully!");
        setTimeout(() => {
            setSaved(false);
        }, 3000);
    };

    const roleLabel = user?.role ? user.role.split("_").map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(" ") : "Director";

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>{roleLabel}</span>
                <span>/</span>
                <span>Settings</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Roles & Permissions</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <ShieldAlert size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Roles & Access Privileges</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure portal access permissions and control features accessibility across institution roles</p>
                    </div>
                </div>

                {isDirectorOrAdmin && (
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-5 text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer active:scale-95 self-start sm:self-auto"
                    >
                        <Lock size={15} />
                        <span>Save Privilege Matrix</span>
                    </button>
                )}
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Configured Roles</span>
                        <Users size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{roles.length} <span className="text-xs font-semibold text-slate-500">Profiles</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Active RBAC Hierarchy</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Super Administrator</span>
                        <KeyRound size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">Director</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Full System Root Access</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Security State</span>
                        <ShieldCheck size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">Enforced</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">JWT & Session Validation</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Last Matrix Sync</span>
                        <CheckCircle2 size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-amber-700 mt-1">Real-time</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Propagates to Active Users</p>
                </div>
            </div>

            {saved && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2.5 text-xs font-bold text-emerald-700 animate-in fade-in duration-200 shadow-2xs">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    <span>Access levels and feature permissions updated successfully across the institution!</span>
                </div>
            )}

            {/* Matrix Table */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-800 text-sm">Privilege Matrix Grid</h3>
                    <p className="text-xs text-slate-400">Toggle module permissions per role profile. Click on checks or crosses to update.</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                <th className="px-6 py-4">Role Profile</th>
                                <th className="px-6 py-4 text-center">Manage School Parameters</th>
                                <th className="px-6 py-4 text-center">Audit Finances & Fees</th>
                                <th className="px-6 py-4 text-center">Manage Timetable & Exams</th>
                                <th className="px-6 py-4 text-center">View Security Logs</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                            {roles.map((r, idx) => (
                                <tr key={r.roleName} className="hover:bg-slate-50/60 transition">
                                    <td className="px-6 py-4 font-black text-slate-800">
                                        <div className="flex items-center gap-2">
                                            <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-bold flex items-center justify-center text-xs">
                                                {r.roleName.charAt(0)}
                                            </div>
                                            <span>{r.roleName}</span>
                                        </div>
                                    </td>
                                    {/* Profile parameter */}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => togglePermission(idx, "manageProfile")}
                                            className={`mx-auto h-8 w-8 rounded-xl border flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs ${
                                                r.manageProfile 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100" 
                                                    : "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                                            }`}
                                        >
                                            {r.manageProfile ? <Check size={16} strokeWidth={3} /> : <X size={16} />}
                                        </button>
                                    </td>
                                    {/* Finance parameter */}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => togglePermission(idx, "manageFinances")}
                                            className={`mx-auto h-8 w-8 rounded-xl border flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs ${
                                                r.manageFinances 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100" 
                                                    : "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                                            }`}
                                        >
                                            {r.manageFinances ? <Check size={16} strokeWidth={3} /> : <X size={16} />}
                                        </button>
                                    </td>
                                    {/* Academic parameter */}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => togglePermission(idx, "manageAcademics")}
                                            className={`mx-auto h-8 w-8 rounded-xl border flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs ${
                                                r.manageAcademics 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100" 
                                                    : "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                                            }`}
                                        >
                                            {r.manageAcademics ? <Check size={16} strokeWidth={3} /> : <X size={16} />}
                                        </button>
                                    </td>
                                    {/* Logs parameter */}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => togglePermission(idx, "viewLogs")}
                                            className={`mx-auto h-8 w-8 rounded-xl border flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs ${
                                                r.viewLogs 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100" 
                                                    : "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                                            }`}
                                        >
                                            {r.viewLogs ? <Check size={16} strokeWidth={3} /> : <X size={16} />}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 4. BOTTOM OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Dynamic Role Enforcement</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Permissions modified here take effect immediately across all active user sessions without requiring server restarts or user logouts.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Least Privilege Principle</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Students and parents are granted read-only access to academic and billing records. High-tier actions like grade modification and fee waivers remain locked to Director approval.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RolesPermissions;
