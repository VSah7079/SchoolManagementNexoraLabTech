import { useState } from "react";
import { 
    ResponsiveContainer, 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip as RechartsTooltip, 
    Cell,
    AreaChart,
    Area,
    Legend
} from "recharts";
import { 
    FileText, 
    Download, 
    TrendingUp, 
    Users, 
    UserCheck, 
    CheckCircle2, 
    ShieldCheck, 
    Sparkles, 
    ArrowUpRight, 
    Check,
    Calendar
} from "lucide-react";
import toast from "react-hot-toast";

// 1. Funnel Pipeline Data
const PIPELINE_CHART_DATA = [
    { name: "1. Enquiries", count: 420, fill: "#3B82F6", subtext: "100% Leads" },
    { name: "2. Applications", count: 312, fill: "#60A5FA", subtext: "74.3% Conversion" },
    { name: "3. Exam & Interview", count: 265, fill: "#818CF8", subtext: "84.9% Appeared" },
    { name: "4. Board Approved", count: 220, fill: "#93C5FD", subtext: "83.0% Qualified" },
    { name: "5. Confirmed Intake", count: 184, fill: "#10B981", subtext: "83.6% Enrolled" }
];

// 2. Grade-wise Intake vs Capacity Quota Data
const GRADE_DISTRIBUTION_DATA = [
    { grade: "Nursery / KG", capacity: 40, applied: 65, enrolled: 38 },
    { grade: "Class 1", capacity: 50, applied: 78, enrolled: 48 },
    { grade: "Class 6", capacity: 45, applied: 62, enrolled: 42 },
    { grade: "Class 9", capacity: 50, applied: 84, enrolled: 49 },
    { grade: "Class 11 (Sci)", capacity: 40, applied: 58, enrolled: 36 },
    { grade: "Class 11 (Comm)", capacity: 35, applied: 45, enrolled: 31 }
];

// 3. Monthly Trend Data
const MONTHLY_TREND_DATA = [
    { month: "Jan", enquiries: 35, applications: 20, confirmed: 10 },
    { month: "Feb", enquiries: 55, applications: 40, confirmed: 25 },
    { month: "Mar", enquiries: 95, applications: 75, confirmed: 45 },
    { month: "Apr", enquiries: 110, applications: 85, confirmed: 52 },
    { month: "May", enquiries: 65, applications: 48, confirmed: 28 },
    { month: "Jun", enquiries: 35, applications: 24, confirmed: 14 },
    { month: "Jul", enquiries: 15, applications: 12, confirmed: 6 },
    { month: "Aug", enquiries: 10, applications: 8, confirmed: 4 }
];

// 4. Lead Source Attribution
const LEAD_SOURCES = [
    { source: "Online Portal & Website", percentage: 38, leads: 160, color: "bg-blue-500" },
    { source: "Parent Referrals & Alumni", percentage: 29, leads: 122, color: "bg-emerald-500" },
    { source: "Social Media Campaigns", percentage: 18, leads: 76, color: "bg-purple-500" },
    { source: "Campus Walk-ins & Expo", percentage: 15, leads: 62, color: "bg-amber-500" }
];

const AdmissionReports = () => {
    const [downloading, setDownloading] = useState<string | null>(null);
    const [selectedSession, setSelectedSession] = useState("2026-2027");
    const [selectedPeriod, setSelectedPeriod] = useState("Full Year");

    const handleExport = (reportType: string, filename: string) => {
        setDownloading(reportType);
        setTimeout(() => {
            setDownloading(null);
            toast.success(`Successfully downloaded ${filename}!`);
        }, 1200);
    };

    const handleExportAuditPack = () => {
        setDownloading("audit-pack");
        setTimeout(() => {
            setDownloading(null);
            toast.success("Complete Admissions Audit Pack (ZIP) exported!");
        }, 1500);
    };

    return (
        <div className="space-y-6 max-w-7xl w-full">
            {/* 1. Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Director / Admissions / Admission Reports & Intelligence
            </div>

            {/* 2. Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <FileText size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Admissions Pipeline Reports & Intelligence</h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Examine enquiries conversion rates, cohort drop-off stages, grade-wise quota utilization, and export statutory audit files.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Academic Session Selector */}
                    <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs">
                        <Calendar size={13} className="text-slate-400" />
                        <select
                            value={selectedSession}
                            onChange={(e) => setSelectedSession(e.target.value)}
                            className="text-xs font-bold text-slate-700 bg-transparent outline-none cursor-pointer"
                        >
                            <option value="2026-2027">Session 2026-27 (Active)</option>
                            <option value="2025-2026">Session 2025-26</option>
                        </select>
                    </div>

                    {/* Period Selector */}
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        {["Full Year", "Q1/Q2 Peak", "Last 30 Days"].map((period) => (
                            <button
                                key={period}
                                onClick={() => setSelectedPeriod(period)}
                                className={`px-2.5 py-1 rounded-lg text-xxs font-bold transition cursor-pointer ${
                                    selectedPeriod === period ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                {period}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleExportAuditPack}
                        disabled={downloading === "audit-pack"}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-sm"
                    >
                        <Download size={14} />
                        <span>{downloading === "audit-pack" ? "Generating..." : "Export Full Audit Pack"}</span>
                    </button>
                </div>
            </div>

            {/* 3. Pipeline Stats KPI Summary Banner */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Enquiries */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enquiries</p>
                        <p className="text-2xl font-extrabold text-slate-900">420</p>
                        <p className="text-[11px] font-bold text-blue-600 flex items-center gap-1">
                            <TrendingUp size={12} /> +18.4% YoY Inquiries
                        </p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                        <Users size={22} />
                    </div>
                </div>

                {/* Applications */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Application Folders</p>
                        <p className="text-2xl font-extrabold text-slate-900">312</p>
                        <p className="text-[11px] font-bold text-slate-600">74.3% Enquiry-to-App Rate</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                        <FileText size={22} />
                    </div>
                </div>

                {/* Approved */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Board Approved</p>
                        <p className="text-2xl font-extrabold text-slate-900">220</p>
                        <p className="text-[11px] font-bold text-slate-600">70.5% Screening Clearance</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                        <UserCheck size={22} />
                    </div>
                </div>

                {/* Confirmed */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirmed Intake</p>
                        <p className="text-2xl font-extrabold text-emerald-600">184</p>
                        <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 size={12} /> 92.0% Total Seat Target
                        </p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                        <Check size={22} />
                    </div>
                </div>
            </div>

            {/* 4. Top Analytics Grid (Funnel + Grade Distribution) */}
            <div className="grid gap-6 lg:grid-cols-12">
                {/* Funnel Conversion Chart */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">Admissions Pipeline Stage Flow</h3>
                                <p className="text-xxs text-slate-400 mt-0.5">Drop-off and retention across critical milestone stages</p>
                            </div>
                            <span className="text-xxs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                43.8% Overall Conversion
                            </span>
                        </div>
                        <div className="h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={PIPELINE_CHART_DATA} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                    <RechartsTooltip 
                                        contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                        formatter={(value: any, _: any, item: any) => [
                                            `${value} Candidates (${item.payload.subtext})`,
                                            "Count"
                                        ]}
                                    />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={45}>
                                        {PIPELINE_CHART_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="grid grid-cols-5 gap-1 pt-3 border-t border-slate-100 text-center">
                        {PIPELINE_CHART_DATA.map((d, i) => (
                            <div key={i} className="p-1 rounded-lg bg-slate-50">
                                <p className="text-[10px] font-bold text-slate-500 truncate">{d.name.replace(/^\d+\.\s*/, "")}</p>
                                <p className="text-xs font-extrabold text-slate-800">{d.count}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Grade-Wise Quota vs Intake Distribution */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">Grade-Wise Intake vs Quota Allocation</h3>
                                <p className="text-xxs text-slate-400 mt-0.5">Compare total applications vs confirmed enrolments</p>
                            </div>
                            <span className="text-xxs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                                6 Key Cohorts
                            </span>
                        </div>
                        <div className="h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={GRADE_DISTRIBUTION_DATA} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="grade" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                    <RechartsTooltip 
                                        contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                                    <Bar dataKey="applied" name="Applications" fill="#93C5FD" radius={[4, 4, 0, 0]} maxBarSize={20} />
                                    <Bar dataKey="enrolled" name="Enrolled Students" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={20} />
                                    <Bar dataKey="capacity" name="Intake Capacity" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xxs font-medium text-slate-500">
                        <span>Intake Capacity: 250 Total Seats</span>
                        <span className="font-bold text-emerald-700">73.6% Aggregate Class Filling Rate</span>
                    </div>
                </div>
            </div>

            {/* 5. Monthly Trend & Lead Attribution */}
            <div className="grid gap-6 lg:grid-cols-12">
                {/* Monthly Surges Area Chart */}
                <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                        <div>
                            <h3 className="font-bold text-slate-900 text-sm">Monthly Admission Flow Velocity</h3>
                            <p className="text-xxs text-slate-400 mt-0.5">Seasonal surge pattern across Academic Session lifecycle</p>
                        </div>
                        <span className="text-xxs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                            Peak Surge: Mar - Apr
                        </span>
                    </div>
                    <div className="h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={MONTHLY_TREND_DATA} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="colorEnquiries" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorConfirmed" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                <RechartsTooltip 
                                    contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                                />
                                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                                <Area type="monotone" dataKey="enquiries" name="Enquiries Inflow" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorEnquiries)" />
                                <Area type="monotone" dataKey="confirmed" name="Enrolments Confirmed" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorConfirmed)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Lead Source Distribution */}
                <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 mb-4">
                            Acquisition Channel Attribution
                        </h3>
                        <div className="space-y-3.5">
                            {LEAD_SOURCES.map((source, idx) => (
                                <div key={idx} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-slate-800">{source.source}</span>
                                        <span className="font-mono font-bold text-slate-600">{source.percentage}% ({source.leads})</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${source.color}`} 
                                            style={{ width: `${source.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xxs text-slate-500 mt-4 leading-relaxed">
                        Digital portals generate the highest volume of inquiries, while Parent Referrals yield the highest conversion rate (62%).
                    </div>
                </div>
            </div>

            {/* 6. Document Export Reports Center (3 Columns) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="font-bold text-slate-900 text-sm">Downloadable Compliance & Statutory Reports</h3>
                        <p className="text-xxs text-slate-400 mt-0.5">Export certified admission registers for board affiliation and internal audits</p>
                    </div>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-3">
                    {/* CRM Pipeline */}
                    <div className="rounded-2xl border border-slate-200 p-4.5 flex flex-col justify-between space-y-4 hover:border-blue-200 hover:shadow-xs transition bg-slate-50/40">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                    CSV / EXCEL
                                </span>
                                <span className="text-xxs font-mono text-slate-400">420 Rows</span>
                            </div>
                            <h4 className="font-bold text-slate-900 text-xs">CRM Enquiries Pipeline Register</h4>
                            <p className="text-xxs text-slate-500 mt-1 leading-relaxed">
                                Complete line list of lead inquiries, follow-up logs, contact details, parent preferences, and conversion stages.
                            </p>
                        </div>
                        <button
                            onClick={() => handleExport("crm", "Admissions_CRM_Enquiries_2026.csv")}
                            disabled={downloading === "crm"}
                            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xxs font-bold border border-slate-200 transition cursor-pointer shadow-2xs"
                        >
                            <Download size={13} />
                            <span>{downloading === "crm" ? "Exporting CSV..." : "Download CSV Pipeline"}</span>
                        </button>
                    </div>

                    {/* Applications Summary */}
                    <div className="rounded-2xl border border-slate-200 p-4.5 flex flex-col justify-between space-y-4 hover:border-blue-200 hover:shadow-xs transition bg-slate-50/40">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                    PDF REPORT
                                </span>
                                <span className="text-xxs font-mono text-slate-400">312 Folders</span>
                            </div>
                            <h4 className="font-bold text-slate-900 text-xs">Entrance Test & Merit Register</h4>
                            <p className="text-xxs text-slate-500 mt-1 leading-relaxed">
                                Admission entrance examination scores, interview cleared lists, cut-off ranks, and committee approval minutes.
                            </p>
                        </div>
                        <button
                            onClick={() => handleExport("applications", "Entrance_Exam_Merit_2026.pdf")}
                            disabled={downloading === "applications"}
                            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xxs font-bold border border-slate-200 transition cursor-pointer shadow-2xs"
                        >
                            <Download size={13} />
                            <span>{downloading === "applications" ? "Exporting PDF..." : "Download Merit PDF"}</span>
                        </button>
                    </div>

                    {/* Enrolled Roster */}
                    <div className="rounded-2xl border border-slate-200 p-4.5 flex flex-col justify-between space-y-4 hover:border-blue-200 hover:shadow-xs transition bg-slate-50/40">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                    OFFICIAL AUDIT PDF
                                </span>
                                <span className="text-xxs font-mono text-slate-400">184 Enrolled</span>
                            </div>
                            <h4 className="font-bold text-slate-900 text-xs">Enrollment Fee Clearance Sheet</h4>
                            <p className="text-xxs text-slate-500 mt-1 leading-relaxed">
                                Final master roll register of approved candidates with verified registration fees, section allocations, and roll numbers.
                            </p>
                        </div>
                        <button
                            onClick={() => handleExport("enrollments", "Final_Enrolment_Register_2026.pdf")}
                            disabled={downloading === "enrollments"}
                            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xxs font-bold border border-slate-200 transition cursor-pointer shadow-2xs"
                        >
                            <Download size={13} />
                            <span>{downloading === "enrollments" ? "Exporting PDF..." : "Download Enrolment PDF"}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 7. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Director Admissions Audit & Statutory Board Compliance Protocol</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Statutory board guidelines mandate that 100% of admitted student dossiers maintain verified age proofs and transfer certificates.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Annual admissions audit records must be securely archived for a minimum 5-year inspection cycle.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Fee receipt clearances reconcile automatically against the institution ledger.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Automated Intake Forecasting & Seat Planner
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                AI Capacity Prediction
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Predict class strength saturation and forecast teacher-student ratio bottlenecks for upcoming academic terms.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("AI Intake Projection: Class 9 and Class 11 Science will reach 100% capacity within 14 days.")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Run AI Capacity Projection</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdmissionReports;
