import { useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from "recharts";
import { FileText, Download, TrendingUp, AlertTriangle, DollarSign, CheckCircle2, ShieldCheck, Sparkles, Receipt } from "lucide-react";
import { toast } from "react-hot-toast";

// Mock financial monthly reporting data
const FINANCIAL_CHART_DATA = [
    { name: "Apr", income: 1750000, expenses: 1350000 },
    { name: "May", income: 1100000, expenses: 1350000 },
    { name: "Jun", income: 1500000, expenses: 1380000 },
    { name: "Jul", income: 1200000, expenses: 1400000 },
    { name: "Aug", income: 1550000, expenses: 1350000 },
    { name: "Sep", income: 950000, expenses: 1360000 }
];

const FinanceReports = () => {
    const [downloading, setDownloading] = useState<string | null>(null);

    const handleExport = (reportType: string, label: string) => {
        setDownloading(reportType);
        toast.loading(`Generating ${label}...`, { duration: 1500 });
        setTimeout(() => {
            setDownloading(null);
            toast.success(`${label} downloaded successfully!`);
        }, 1500);
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Finance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Financial Reports</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <FileText size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Financial Reports</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Examine income statement reports, monthly outgoings patterns, and generate certified financial statements</p>
                    </div>
                </div>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Year-to-Date Revenue</span>
                        <DollarSign size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">₹56.0 Lakhs</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Syncs with logged receipts
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Year-to-Date Expenses</span>
                        <AlertTriangle size={16} className="text-rose-600" />
                    </div>
                    <p className="text-2xl font-black text-rose-700 mt-1">₹41.9 Lakhs</p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Salaries, bills, and upkeep</p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Operating Surplus</span>
                        <TrendingUp size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-blue-700 mt-1">+₹14.1 Lakhs</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Healthy Net Reserve Ratio</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Audit Compliance</span>
                        <ShieldCheck size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">100% Verified</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">CA Certified Ledger</p>
                </div>
            </div>

            {/* 2. CASH FLOW CHARTS (Responsive Recharts) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Monthly Cash Flow (Income vs Outflow)</h3>
                        <p className="text-xs text-slate-400">Comparing gross tuition receipts against institutional overhead and vendor disbursements</p>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full w-fit">
                        Financial Year 2026–27
                    </span>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={FINANCIAL_CHART_DATA} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25}/>
                                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`} />
                            <RechartsTooltip 
                                contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 10, border: "none", fontSize: "12px" }}
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                formatter={(value: any) => [`₹${(value / 100000).toFixed(2)} Lakhs`, ""]}
                            />
                            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px", fontWeight: "600" }} />
                            <Area type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIncome)" name="Gross Receipts (Income)" />
                            <Area type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorExpense)" name="Operational Outgoings (Expenses)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. DOCUMENT EXPORT PANELS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="border-b border-slate-100 pb-3 mb-5">
                    <h3 className="font-bold text-slate-800 text-sm">Official Financial Statement Downloads</h3>
                    <p className="text-xs text-slate-400">Generate certified balance sheets, quarterly fee journals, and expenditure audit statements</p>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {/* PL Statement */}
                    <div className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 bg-slate-50/50 hover:bg-slate-50 transition">
                        <div>
                            <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-3">
                                <FileText size={18} />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">Income & Outflow Statement</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Breakdown of collections against utility bills, faculty payroll, and maintenance outlays.</p>
                        </div>
                        <button
                            onClick={() => handleExport("pl", "Income & Outflow Statement")}
                            disabled={downloading === "pl"}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                            <Download size={14} className="text-blue-600" />
                            <span>{downloading === "pl" ? "Exporting..." : "Download Statement (PDF)"}</span>
                        </button>
                    </div>

                    {/* Collection report */}
                    <div className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 bg-slate-50/50 hover:bg-slate-50 transition">
                        <div>
                            <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-3">
                                <Receipt size={18} />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">Fee Collections Ledger</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Class-wise billing targets, actual receipts totals, and outstanding balances.</p>
                        </div>
                        <button
                            onClick={() => handleExport("collections", "Fee Collections Ledger")}
                            disabled={downloading === "collections"}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                            <Download size={14} className="text-emerald-600" />
                            <span>{downloading === "collections" ? "Exporting..." : "Download Ledger (CSV)"}</span>
                        </button>
                    </div>

                    {/* Expense ledger */}
                    <div className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 bg-slate-50/50 hover:bg-slate-50 transition">
                        <div>
                            <div className="h-9 w-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold mb-3">
                                <ShieldCheck size={18} />
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">Expenditures Audit Dossier</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Categorized expenditures breakdown including vendor checks, repairs, and recurring licenses.</p>
                        </div>
                        <button
                            onClick={() => handleExport("expenses", "Expenditures Audit Dossier")}
                            disabled={downloading === "expenses"}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                            <Download size={14} className="text-purple-600" />
                            <span>{downloading === "expenses" ? "Exporting..." : "Download Audit File (CSV)"}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 4. BOTTOM OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Automated Cash Flow Projections</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Financial dashboards compile tuition installments across all quarters and forecast capital liquidity for recurring institution operations and campus developments.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Statutory Tax & Accounting Compliance</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            All ledger exports conform with standard double-entry accounting standards and are ready for Chartered Accountant (CA) filing and annual general body audits.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinanceReports;
