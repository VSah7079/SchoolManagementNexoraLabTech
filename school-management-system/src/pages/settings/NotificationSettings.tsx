import { useState } from "react";
import { 
    BellRing, 
    CheckCircle, 
    ShieldCheck, 
    Mail, 
    MessageSquare, 
    Smartphone, 
    Save, 
    Users, 
    DollarSign, 
    AlertCircle, 
    UserCheck,
    Send,
    ArrowUpRight
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";

interface ToggleItem {
    id: string;
    label: string;
    description: string;
    category: "FINANCE" | "ATTENDANCE" | "ACADEMICS" | "LEAVE" | "SECURITY";
    email: boolean;
    sms: boolean;
    push: boolean;
    whatsapp: boolean;
}

const INITIAL_NOTIFS: ToggleItem[] = [
    { 
        id: "nt1", 
        label: "Outstanding Fee & Installment Reminders", 
        description: "Automated alert dispatch to guardians 3 days before term installment deadlines and for overdue invoices", 
        category: "FINANCE",
        email: true, 
        sms: true, 
        push: true,
        whatsapp: true
    },
    { 
        id: "nt2", 
        label: "Low Attendance & Absentee Warning Flags", 
        description: "Instant notification dispatched when student present rate falls below 75% or unexcused absence is logged", 
        category: "ATTENDANCE",
        email: true, 
        sms: true, 
        push: true,
        whatsapp: false
    },
    { 
        id: "nt3", 
        label: "Faculty & Staff Leave Application Submissions", 
        description: "Notify Director and Principal when medical, casual, or duty leave requests are submitted by teachers", 
        category: "LEAVE",
        email: true, 
        sms: false, 
        push: true,
        whatsapp: true
    },
    { 
        id: "nt4", 
        label: "CBSE Examination Marks & Result Publishing", 
        description: "Broadcast consolidated marksheet cards and report card release notices to students and parents", 
        category: "ACADEMICS",
        email: true, 
        sms: false, 
        push: true,
        whatsapp: true
    },
    { 
        id: "nt5", 
        label: "Emergency Weather Closures & Flash Bulletins", 
        description: "High-priority SMS and WhatsApp broadcast overriding user DND preferences during extreme weather advisories", 
        category: "SECURITY",
        email: true, 
        sms: true, 
        push: true,
        whatsapp: true
    }
];

const NotificationSettings = () => {
    const { user } = useAuth();
    const isReadOnly = user?.role === "STUDENT" || user?.role === "PARENT";
    const [configs, setConfigs] = useState<ToggleItem[]>(INITIAL_NOTIFS);

    const handleToggle = (index: number, key: "email" | "sms" | "push" | "whatsapp") => {
        if (isReadOnly) return;
        setConfigs(prev =>
            prev.map((item, idx) => {
                if (idx === index) {
                    return { ...item, [key]: !item[key] };
                }
                return item;
            })
        );
    };

    const handleSave = () => {
        if (isReadOnly) return;
        toast.success("Institutional notification triggers and gateway channels saved!");
    };

    // Stats
    const totalTriggers = configs.length;
    const whatsappActive = configs.filter(c => c.whatsapp).length;
    const smsActive = configs.filter(c => c.sms).length;
    const emailActive = configs.filter(c => c.email).length;

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>System Settings</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Broadcast & Notification Rules</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <BellRing size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Notification Triggers & Gateways</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure multi-channel SMS broadcasts, WhatsApp templates, and mobile push alerts</p>
                    </div>
                </div>

                {!isReadOnly && (
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                    >
                        <Save size={16} />
                        <span>Save Broadcast Rules</span>
                    </button>
                )}
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Active Rules</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <BellRing size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{totalTriggers}</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Configured system workflows</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">WhatsApp Delivery</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <MessageSquare size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{whatsappActive} Triggers</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Meta API active</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">SMS Gateways</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <Smartphone size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">{smsActive} Triggers</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">High priority delivery</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Email Broadcasts</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <Mail size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">{emailActive} Triggers</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">HTML digest templates</p>
                </div>
            </div>

            {/* 2. CONFIGURATION MATRIX */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="border-b border-slate-100 p-5 flex items-center justify-between">
                    <div>
                        <h3 className="font-extrabold text-slate-800 text-base">Channel Trigger Matrix</h3>
                        <p className="text-xs text-slate-500">Enable or disable delivery channels per operational trigger</p>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
                        Multi-Channel Broadcast Engine
                    </span>
                </div>

                <div className="divide-y divide-slate-100 p-2 sm:p-5 space-y-2">
                    {configs.map((config, idx) => (
                        <div key={config.id} className="p-4 rounded-xl hover:bg-slate-50/80 transition flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div className="space-y-1">
                                <h4 className="font-extrabold text-slate-900 text-sm">{config.label}</h4>
                                <p className="text-xs text-slate-500 leading-relaxed max-w-xl">{config.description}</p>
                            </div>

                            {/* Switches triggers */}
                            <div className="flex flex-wrap items-center gap-4 sm:gap-6 self-start lg:self-center shrink-0">
                                {/* WhatsApp */}
                                <label className="flex items-center gap-2 cursor-pointer select-none bg-emerald-50/60 px-3 py-1.5 rounded-xl border border-emerald-100">
                                    <input
                                        type="checkbox"
                                        checked={config.whatsapp}
                                        disabled={isReadOnly}
                                        onChange={() => handleToggle(idx, "whatsapp")}
                                        className="h-4 w-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer disabled:opacity-60"
                                    />
                                    <span className="text-xs font-bold text-emerald-800">WhatsApp</span>
                                </label>

                                {/* SMS */}
                                <label className="flex items-center gap-2 cursor-pointer select-none bg-amber-50/60 px-3 py-1.5 rounded-xl border border-amber-100">
                                    <input
                                        type="checkbox"
                                        checked={config.sms}
                                        disabled={isReadOnly}
                                        onChange={() => handleToggle(idx, "sms")}
                                        className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500 cursor-pointer disabled:opacity-60"
                                    />
                                    <span className="text-xs font-bold text-amber-800">SMS</span>
                                </label>

                                {/* Push App */}
                                <label className="flex items-center gap-2 cursor-pointer select-none bg-blue-50/60 px-3 py-1.5 rounded-xl border border-blue-100">
                                    <input
                                        type="checkbox"
                                        checked={config.push}
                                        disabled={isReadOnly}
                                        onChange={() => handleToggle(idx, "push")}
                                        className="h-4 w-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500 cursor-pointer disabled:opacity-60"
                                    />
                                    <span className="text-xs font-bold text-blue-800">Push App</span>
                                </label>

                                {/* Email */}
                                <label className="flex items-center gap-2 cursor-pointer select-none bg-purple-50/60 px-3 py-1.5 rounded-xl border border-purple-100">
                                    <input
                                        type="checkbox"
                                        checked={config.email}
                                        disabled={isReadOnly}
                                        onChange={() => handleToggle(idx, "email")}
                                        className="h-4 w-4 rounded border-purple-300 text-purple-600 focus:ring-purple-500 cursor-pointer disabled:opacity-60"
                                    />
                                    <span className="text-xs font-bold text-purple-800">Email</span>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">TRAI & DLT Compliance Safeguards</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        SMS and WhatsApp template broadcasts comply with government educational entity regulations and feature standard institutional sender IDs.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Critical alerts ignore night-time DND windows for security advisories.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Delivery receipts and bounce logs are archived for 12 months.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Send size={16} className="text-emerald-600" />
                                Test Notification Dispatch
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Live Simulator
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Send a test multi-channel notification ping to verify WhatsApp, SMS, and Push notifications connectivity on your device.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Test notification ping dispatched to Director's phone!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Send Test Dispatch Ping</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotificationSettings;
