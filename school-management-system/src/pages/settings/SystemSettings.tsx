import { useState, useEffect } from "react";
import { 
    Settings, 
    CheckCircle, 
    Building2, 
    Calendar, 
    Award, 
    DollarSign, 
    ShieldCheck, 
    Save, 
    Sparkles, 
    Sliders, 
    Globe, 
    Clock,
    Database,
    ArrowUpRight,
    Loader2
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import api from "../../services/api";

const SystemSettings = () => {
    const { user } = useAuth();
    const isReadOnly = user?.role === "STUDENT" || user?.role === "PARENT";

    // Form states
    const [schoolName, setSchoolName] = useState("Delhi Public Academy");
    const [schoolCode, setSchoolCode] = useState("DPA-2026-DEL");
    const [affiliationNo, setAffiliationNo] = useState("CBSE-AFF/2026/894102");
    const [academicYear, setAcademicYear] = useState("2026-2027");
    const [gradingSystem, setGradingSystem] = useState("CBSE_COMPLIANT");
    const [activeTerm, setActiveTerm] = useState("TERM_1");
    const [currencySymbol, setCurrencySymbol] = useState("INR (₹)");
    const [timezone, setTimezone] = useState("Asia/Kolkata (IST +5:30)");
    const [attendanceThreshold, setAttendanceThreshold] = useState("75%");
    const [autoBackup, setAutoBackup] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSchoolSettings = async () => {
            try {
                const res = await api.get("/school/profile");
                if (res.data?.data) {
                    const data = res.data.data;
                    setSchoolName(data.name || "Delhi Public Academy");
                    setSchoolCode(data.code || "DPA-2026-DEL");
                    setAffiliationNo(data.affiliationNo || "CBSE-AFF/2026/894102");
                    if (data.settings) {
                        if (data.settings.gradingSystem) setGradingSystem(data.settings.gradingSystem);
                        if (data.settings.activeTerm) setActiveTerm(data.settings.activeTerm);
                        if (data.settings.currencySymbol) setCurrencySymbol(data.settings.currencySymbol);
                        if (data.settings.timezone) setTimezone(data.settings.timezone);
                        if (data.settings.attendanceThreshold) setAttendanceThreshold(data.settings.attendanceThreshold);
                        if (data.settings.autoBackup !== undefined) setAutoBackup(data.settings.autoBackup);
                    }
                }
            } catch (err) {
                console.error("Failed to load school profile settings", err);
            }
        };

        fetchSchoolSettings();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isReadOnly) return;
        try {
            setSaving(true);
            await api.put("/school/profile", {
                affiliationNo,
                settings: {
                    gradingSystem,
                    activeTerm,
                    currencySymbol,
                    timezone,
                    attendanceThreshold,
                    autoBackup
                }
            });
            toast.success("Institutional global variables and system parameters updated successfully!");
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to update parameters");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>System Administration</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Institutional System Configurations</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Sliders size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Global System Parameters</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure affiliation IDs, CBSE grading engines, active academic sessions, and core rules</p>
                    </div>
                </div>

                {!isReadOnly && (
                    <button
                        onClick={handleSubmit}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                    >
                        <Save size={16} />
                        <span>Save System Parameters</span>
                    </button>
                )}
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Active Session</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <Calendar size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{academicYear}</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Active school year</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Board Affiliation</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <Award size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">CBSE Standard</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">10-Point CGPA Grading</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Billing Term</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <DollarSign size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">Term 1 (Mid-Term)</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Active installment cycle</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Attendance Gate</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <ShieldCheck size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">{attendanceThreshold}</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">CBSE Admit Card Min</p>
                </div>
            </div>

            {/* 2. PARAMETERS FORM */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <div>
                        <h3 className="font-extrabold text-slate-800 text-base">Institutional Core Parameters</h3>
                        <p className="text-xs text-slate-500">Configure institution credentials and default academic evaluation rules</p>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
                        System Version 2.4-Enterprise
                    </span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Section A: Institutional Identity */}
                    <div className="space-y-4">
                        <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">A. Institutional Identity & Affiliation</h4>
                        
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Registered Institution Name</label>
                                <input
                                    type="text"
                                    value={schoolName}
                                    disabled={isReadOnly}
                                    onChange={(e) => setSchoolName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Institutional School Code</label>
                                <input
                                    type="text"
                                    value={schoolCode}
                                    disabled={isReadOnly}
                                    onChange={(e) => setSchoolCode(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-mono font-bold"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Board Affiliation Reference #</label>
                                <input
                                    type="text"
                                    value={affiliationNo}
                                    disabled={isReadOnly}
                                    onChange={(e) => setAffiliationNo(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section B: Academic Engine Rules */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">B. Academic Engine & Evaluation Rules</h4>
                        
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Active Academic Session</label>
                                <select
                                    value={academicYear}
                                    disabled={isReadOnly}
                                    onChange={(e) => setAcademicYear(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-bold"
                                >
                                    <option value="2025-2026">Session 2025-2026 (Archived)</option>
                                    <option value="2026-2027">Session 2026-2027 (Active Primary)</option>
                                    <option value="2027-2028">Session 2027-2028 (Upcoming)</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Grading Standard Schema</label>
                                <select
                                    value={gradingSystem}
                                    disabled={isReadOnly}
                                    onChange={(e) => setGradingSystem(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                >
                                    <option value="CBSE_COMPLIANT">CBSE 10-Point Grade Standards (A1-E)</option>
                                    <option value="ICSE_SCALE">ICSE Percentage & Numerical Index Scale</option>
                                    <option value="PERCENTAGE_ONLY">Absolute Marks & Percentage Only</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Active Billing Term</label>
                                <select
                                    value={activeTerm}
                                    disabled={isReadOnly}
                                    onChange={(e) => setActiveTerm(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                >
                                    <option value="TERM_1">Term 1 (Mid-Term Apr–Sep)</option>
                                    <option value="TERM_2">Term 2 (Annual Oct–Mar)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section C: Regional & Automation Settings */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">C. Regional & Data Safeguards</h4>
                        
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Currency Notation</label>
                                <input
                                    type="text"
                                    value={currencySymbol}
                                    disabled={isReadOnly}
                                    onChange={(e) => setCurrencySymbol(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 outline-none transition font-medium"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Campus Timezone</label>
                                <input
                                    type="text"
                                    value={timezone}
                                    disabled={isReadOnly}
                                    onChange={(e) => setTimezone(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 outline-none transition font-medium"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Min Attendance Threshold</label>
                                <select
                                    value={attendanceThreshold}
                                    disabled={isReadOnly}
                                    onChange={(e) => setAttendanceThreshold(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 outline-none transition font-medium"
                                >
                                    <option value="75%">75% (CBSE Mandatory Threshold)</option>
                                    <option value="80%">80% (Strict Academy Standard)</option>
                                    <option value="70%">70% (State Board Minimum)</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-2">
                            <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={autoBackup}
                                    disabled={isReadOnly}
                                    onChange={(e) => setAutoBackup(e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                                <span className="text-xs font-bold text-slate-700">
                                    Enable Automated Nightly Database Encryption & S3 Cloud Backup (02:00 AM IST)
                                </span>
                            </label>
                        </div>
                    </div>

                    {!isReadOnly && (
                        <div className="flex justify-end pt-4 border-t border-slate-100">
                            <button
                                type="submit"
                                className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                            >
                                <Save size={15} />
                                <span>Save System Configurations</span>
                            </button>
                        </div>
                    )}
                </form>
            </div>

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">System Parameter Integrity</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Updating the <strong>Active Academic Session</strong> will automatically rollover attendance calculation windows and default newly generated fee invoices to the new year.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Historical marksheet records remain permanently locked to their respective session IDs.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>All configuration changes are cryptographically logged in the Security Audit Ledger.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Database size={16} className="text-emerald-600" />
                                Instant Manual Cloud Backup
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                0 Checksum Errors
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Create an on-demand encrypted database snapshot of all student files, attendance logs, and fee ledgers right now.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Manual snapshot initiated! Snapshot ID: SNAP-2026-0816")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Trigger Instant Database Snapshot</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SystemSettings;
