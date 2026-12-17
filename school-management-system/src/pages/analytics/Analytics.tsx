import { useState } from "react";
import { 
    ResponsiveContainer, 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip as RechartsTooltip, 
    LineChart, 
    Line, 
    Legend,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from "recharts";
import { 
    BarChart3, 
    TrendingUp, 
    DollarSign, 
    Users, 
    Award, 
    ShieldCheck, 
    GraduationCap, 
    CheckCircle2, 
    Calendar, 
    Clock, 
    ArrowUpRight, 
    Download, 
    Filter,
    Activity
} from "lucide-react";
import toast from "react-hot-toast";

// Mock global school metrics data
const MONTHLY_ATTENDANCE_TREND = [
    { month: "Apr", students: 95.2, teachers: 96.8, target: 92.0 },
    { month: "May", students: 94.0, teachers: 97.0, target: 92.0 },
    { month: "Jun", students: 92.5, teachers: 95.5, target: 92.0 },
    { month: "Jul", students: 94.8, teachers: 96.2, target: 92.0 },
    { month: "Aug", students: 95.6, teachers: 96.9, target: 92.0 },
    { month: "Sep", students: 96.4, teachers: 97.4, target: 92.0 }
];

const REVENUE_VS_EXPENSES = [
    { term: "Term 1 (Apr-Jul)", revenue: 2450000, expenses: 1450000, surplus: 1000000 },
    { term: "Term 2 (Aug-Nov)", revenue: 2850000, expenses: 1520000, surplus: 1330000 },
    { term: "Term 3 (Dec-Mar)", revenue: 1950000, expenses: 1380000, surplus: 570000 }
];

const WING_PERFORMANCE_DATA = [
    { wing: "Pre-Primary", avgScore: 92.4, attendance: 95.8, studentCount: 1240 },
    { wing: "Primary Wing", avgScore: 88.6, attendance: 96.2, studentCount: 2460 },
    { wing: "Middle Wing", avgScore: 84.2, attendance: 94.5, studentCount: 2120 },
    { wing: "Secondary Wing", avgScore: 82.5, attendance: 93.8, studentCount: 1480 },
    { wing: "Sr. Secondary", avgScore: 86.8, attendance: 95.1, studentCount: 1120 }
];

const GRADE_DISTRIBUTION = [
    { name: "A1 (91-100%)", value: 38, fill: "#10B981" },
    { name: "A2 (81-90%)", value: 32, fill: "#3B82F6" },
    { name: "B1 (71-80%)", value: 18, fill: "#8B5CF6" },
    { name: "B2 (61-70%)", value: 8, fill: "#F59E0B" },
    { name: "C & Below (<60%)", value: 4, fill: "#EF4444" }
];

const Analytics = () => {
    const [activeTab, setActiveTab] = useState<"attendance" | "finance" | "academic" | "wings">("attendance");
    const [timeframe, setTimeframe] = useState("Academic Year 2026-27");

    const handleExportReport = () => {
        toast.success("Generating executive Board & Director analytics briefing report (PDF)...");
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Institutional Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Executive Analytics & KPI Center</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <BarChart3 size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Analytics & Performance Dashboard</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Cross-departmental telemetry, financial cashflows, board exam outcomes, and attendance insights</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                    <select
                        value={timeframe}
                        onChange={(e) => setTimeframe(e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="Academic Year 2026-27">Session 2026-27 (Current)</option>
                        <option value="Academic Year 2025-26">Session 2025-26 (Past)</option>
                    </select>

                    <button
                        onClick={handleExportReport}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                    >
                        <Download size={15} />
                        <span>Export Briefing</span>
                    </button>
                </div>
            </div>

            {/* 1. TOP 4 EXECUTIVE KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Campus Attendance Index</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <Users size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">95.6%</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5 flex items-center gap-1">
                        <TrendingUp size={12} /> +1.8% vs last academic month
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Fee Collection Efficiency</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <DollarSign size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">87.4%</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">₹72.5L collected this term</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">CBSE Board Distinction Rate</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <Award size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">70.0%</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Scored A1 / A2 (&gt;80%)</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Active Enrollment</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <GraduationCap size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">8,420</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Across 15 core class levels</p>
                </div>
            </div>

            {/* 2. ANALYTICS VIEW TABS */}
            <div className="flex border-b border-slate-200 bg-white px-2 rounded-xl shadow-xs">
                {[
                    { id: "attendance", label: "Attendance & Punctuality Trends", icon: Users },
                    { id: "finance", label: "Financial Surplus & Outflow", icon: DollarSign },
                    { id: "academic", label: "Grade Distributions & Outcomes", icon: Award },
                    { id: "wings", label: "5-Tier Wing Comparison", icon: Activity }
                ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 cursor-pointer transition ${
                                activeTab === tab.id
                                    ? "border-blue-600 text-blue-600"
                                    : "border-transparent text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            <Icon size={15} />
                            <span className="hidden sm:inline">{tab.label}</span>
                            <span className="sm:hidden">{tab.id}</span>
                        </button>
                    );
                })}
            </div>

            {/* 3. DYNAMIC CHARTS BOARD */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
                {activeTab === "attendance" && (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-base">Monthly Institutional Attendance Comparison (%)</h3>
                                <p className="text-xs text-slate-500">Comparing student vs faculty presence against CBSE 92% benchmark</p>
                            </div>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                                Target Met: 100% Months
                            </span>
                        </div>

                        <div className="h-[320px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={MONTHLY_ATTENDANCE_TREND} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="studentGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="teacherGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                    <YAxis domain={[90, 100]} stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                                    <RechartsTooltip 
                                        contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: "12px", fontWeight: "bold" }}
                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                        formatter={(val: any) => [`${val}%`, "Attendance Rate"]}
                                    />
                                    <Legend verticalAlign="top" height={36} iconType="circle" />
                                    <Area type="monotone" dataKey="students" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#studentGrad)" name="Student Attendance" />
                                    <Area type="monotone" dataKey="teachers" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#teacherGrad)" name="Faculty Attendance" />
                                    <Line type="monotone" dataKey="target" stroke="#EF4444" strokeWidth={2} strokeDasharray="4 4" name="Minimum Benchmark (92%)" dot={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === "finance" && (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-base">Term Revenue vs Operating Outflows (₹ INR)</h3>
                                <p className="text-xs text-slate-500">Gross fee collections compared against monthly payroll and campus utilities</p>
                            </div>
                            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                                Total Surplus: ₹29.0 Lakhs
                            </span>
                        </div>

                        <div className="h-[320px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={REVENUE_VS_EXPENSES} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="term" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                    <YAxis 
                                        stroke="#64748B" 
                                        fontSize={11} 
                                        tickLine={false} 
                                        axisLine={false}
                                        tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`}
                                    />
                                    <RechartsTooltip 
                                        contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: "12px", fontWeight: "bold" }}
                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                        formatter={(val: any) => [`₹${(val / 100000).toFixed(2)} Lakhs`, "Amount"]}
                                    />
                                    <Legend verticalAlign="top" height={36} iconType="circle" />
                                    <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} name="Fee Receipts (Income)" maxBarSize={45} />
                                    <Bar dataKey="expenses" fill="#EF4444" radius={[8, 8, 0, 0]} name="Operating Costs (Outflow)" maxBarSize={45} />
                                    <Bar dataKey="surplus" fill="#3B82F6" radius={[8, 8, 0, 0]} name="Net Operating Surplus" maxBarSize={45} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === "academic" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
                        <div className="space-y-3">
                            <h3 className="font-extrabold text-slate-800 text-base">CBSE Grade Distribution Breakdown</h3>
                            <p className="text-xs text-slate-500">Overall student score distribution in the recent Term-1 Examination cycle</p>
                            
                            <div className="space-y-2 pt-2">
                                {GRADE_DISTRIBUTION.map((g) => (
                                    <div key={g.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: g.fill }} />
                                            <span className="font-bold text-slate-700">{g.name}</span>
                                        </div>
                                        <span className="font-black text-slate-900">{g.value}% of Cohort</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="h-[280px] w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={GRADE_DISTRIBUTION}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65}
                                        outerRadius={95}
                                        paddingAngle={4}
                                        dataKey="value"
                                    >
                                        {GRADE_DISTRIBUTION.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip 
                                        contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: "12px", fontWeight: "bold" }}
                                        formatter={(value) => [`${value}%`, "Proportion"]}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === "wings" && (
                    <div className="space-y-4">
                        <h3 className="font-extrabold text-slate-800 text-base">5-Tier Institutional Wing Telemetry</h3>
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        <th className="px-5 py-3">WING CLUSTER</th>
                                        <th className="px-5 py-3">STUDENT STRENGTH</th>
                                        <th className="px-5 py-3">AVG EXAM SCORE</th>
                                        <th className="px-5 py-3">ATTENDANCE RATE</th>
                                        <th className="px-5 py-3 text-right">HEALTH STATUS</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                    {WING_PERFORMANCE_DATA.map((w) => (
                                        <tr key={w.wing} className="hover:bg-slate-50/70 transition">
                                            <td className="px-5 py-3.5 font-extrabold text-slate-800 text-xs">{w.wing}</td>
                                            <td className="px-5 py-3.5 text-xs font-bold text-slate-600">{w.studentCount.toLocaleString()} Students</td>
                                            <td className="px-5 py-3.5 text-xs font-bold text-blue-600">{w.avgScore}%</td>
                                            <td className="px-5 py-3.5 text-xs font-bold text-emerald-600">{w.attendance}%</td>
                                            <td className="px-5 py-3.5 text-right">
                                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                                    <CheckCircle2 size={12} />
                                                    Optimal
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Automated Real-Time Telemetry</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Data models automatically ingest metrics from RFID attendance readers, UPI fees gateways, and digital exam result sheets every hour.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Historical benchmarks are preserved for mandatory CBSE affiliation inspections.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Director role has end-to-end read and export permissions across all institutional wings.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Calendar size={16} className="text-purple-600" />
                                Scheduled Executive Audit Pack
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Monthly Cron Active
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Automated executive summary PDF is dispatched to the Board of Trustees and Director on the 1st of every calendar month.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Sample Board Audit Pack sent to Director's inbox!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Dispatch Test Audit Report to Inbox</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
