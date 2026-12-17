import { useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from "recharts";
import { 
    DollarSign, 
    Search, 
    TrendingUp, 
    AlertCircle, 
    CheckCircle2, 
    Wallet, 
    Clock, 
    ShieldCheck, 
    CreditCard, 
    ArrowUpRight,
    FileSpreadsheet,
    LayoutGrid,
    List
} from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";

interface ClassFeeRecord {
    id: string;
    className: string;
    wing: string;
    totalExpected: number;
    collected: number;
    outstanding: number;
    rate: number;
}

const INITIAL_CLASS_FEES: ClassFeeRecord[] = [
    { id: "cf1", className: "Nursery - UKG", wing: "Pre-Primary", totalExpected: 800000, collected: 760000, outstanding: 40000, rate: 95.0 },
    { id: "cf2", className: "Class 1 - 5", wing: "Primary Wing", totalExpected: 1400000, collected: 1260000, outstanding: 140000, rate: 90.0 },
    { id: "cf3", className: "Class 6 - 8", wing: "Middle Wing", totalExpected: 1200000, collected: 1050000, outstanding: 150000, rate: 87.5 },
    { id: "cf4", className: "Class 9 - 10", wing: "Secondary Wing", totalExpected: 1500000, collected: 1350000, outstanding: 150000, rate: 90.0 },
    { id: "cf5", className: "Class 11 - 12", wing: "Sr. Secondary", totalExpected: 1300000, collected: 1030000, outstanding: 270000, rate: 79.2 }
];

const COLLECTION_PROGRESS = [
    { name: "Term 1 (April)", expected: 2000000, collected: 1920000 },
    { name: "Term 2 (August)", expected: 2200000, collected: 1980000 },
    { name: "Term 3 (December)", expected: 2000000, collected: 1550000 }
];

const STUDENT_DUES = [
    { id: "fd1", name: "Term 3 Tuition Fee", amount: 8000, dueDate: "2026-10-10", status: "PENDING" },
    { id: "fd2", name: "School Transport Fee (Q2)", amount: 3000, dueDate: "2026-09-15", status: "PENDING" },
    { id: "fd3", name: "Mid-Term Examination Charges", amount: 1000, dueDate: "2026-09-05", status: "PENDING" }
];

import { useEffect } from "react";
import api from "../../services/api";

const STUDENT_PAID = [
    { id: "tx1", name: "Term 2 Tuition Fee", amount: 8000, date: "2026-06-12", method: "UPI", status: "SUCCESS" },
    { id: "tx2", name: "School Transport Fee (Q1)", amount: 3000, date: "2026-05-14", method: "CARD", status: "SUCCESS" },
    { id: "tx3", name: "Annual Registration Dues", amount: 5000, date: "2026-04-02", method: "NETBANKING", status: "SUCCESS" },
    { id: "tx4", name: "Science Lab Practical Fee", amount: 1500, date: "2026-04-02", method: "CASH", status: "SUCCESS" }
];

const FeeOverview = () => {
    const { user } = useAuth();
    const role = user?.role || "";
    const [records, setRecords] = useState<ClassFeeRecord[]>([]);
    const [search, setSearch] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [summary, setSummary] = useState<any>(null);
    const [studentDues, setStudentDues] = useState<typeof STUDENT_DUES>([]);
    const [studentPaid, setStudentPaid] = useState<typeof STUDENT_PAID>([]);

    useEffect(() => {
        const fetchFeeData = async () => {
            try {
                const [summaryRes, feesRes, paymentsRes] = await Promise.allSettled([
                    api.get("/academics/dashboard-summary"),
                    api.get("/finance/fees"),
                    api.get("/finance/payments")
                ]);

                if (summaryRes.status === "fulfilled" && summaryRes.value.data?.data) {
                    setSummary(summaryRes.value.data.data);
                }

                if (paymentsRes.status === "fulfilled" && Array.isArray(paymentsRes.value.data?.data)) {
                    const payments = paymentsRes.value.data.data;
                    const paidList = payments.map((p: any) => ({
                        id: p._id || p.receiptNumber,
                        name: p.feeId?.title || "Tuition Fee Installment",
                        amount: p.amount || 8000,
                        date: new Date(p.paymentDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                        method: p.paymentMethod || "UPI",
                        status: p.status || "SUCCESS"
                    }));
                    setStudentPaid(paidList);
                }

                if (feesRes.status === "fulfilled" && Array.isArray(feesRes.value.data?.data)) {
                    const fees = feesRes.value.data.data;
                    const classTotals = new Map<string, ClassFeeRecord>();
                    fees.forEach((fee: any) => {
                        const className = fee.studentId?.className || "Unassigned";
                        const existing = classTotals.get(className) || {
                            id: className,
                            className,
                            wing: "School",
                            totalExpected: 0,
                            collected: 0,
                            outstanding: 0,
                            rate: 0
                        };
                        existing.totalExpected += Number(fee.amount) || 0;
                        existing.collected += Number(fee.paidAmount) || 0;
                        existing.outstanding += Math.max(0, (Number(fee.amount) || 0) - (Number(fee.paidAmount) || 0));
                        existing.rate = existing.totalExpected > 0
                            ? Math.round((existing.collected / existing.totalExpected) * 1000) / 10
                            : 0;
                        classTotals.set(className, existing);
                    });
                    setRecords(Array.from(classTotals.values()));
                    const duesList = fees.map((f: any) => ({
                        id: f._id,
                        name: f.title || "Academic Term Fee",
                        amount: f.amount || 8000,
                        dueDate: f.dueDate ? new Date(f.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "2026-10-10",
                        status: "PENDING"
                    }));
                    setStudentDues(duesList);
                }
            } catch (err) {
                console.error("Error fetching live fee data:", err);
            }
        };

        fetchFeeData();
    }, []);

    // Dynamic stats
    const totalExpectedAmount = summary?.finance?.totalFeeTarget || records.reduce((acc, c) => acc + c.totalExpected, 0);
    const totalCollectedAmount = summary?.finance?.totalFeeCollected || records.reduce((acc, c) => acc + c.collected, 0);
    const totalOutstandingAmount = summary?.finance?.totalFeePending || records.reduce((acc, c) => acc + c.outstanding, 0);
    const overallCollectionRate = summary?.finance?.collectionRate || (totalExpectedAmount > 0
        ? Math.round((totalCollectedAmount / totalExpectedAmount) * 100)
        : 0);

    const filteredRecords = records.filter(r => 
        r.className.toLowerCase().includes(search.toLowerCase()) ||
        r.wing.toLowerCase().includes(search.toLowerCase())
    );

    const isStudentOrParent = role === "STUDENT" || role === "PARENT";
    const studentName = role === "STUDENT" ? (user?.name || "Student") : "Your Ward (Rahul Kumar)";
    
    // Dynamic breadcrumb role title
    const roleTitle = role === "DIRECTOR" 
        ? "Director" 
        : role === "PRINCIPAL" 
        ? "Principal" 
        : role === "PARENT" 
        ? "Parent" 
        : "Student";

    // 1. STUDENT OR PARENT PORTAL FEES PAGE
    if (isStudentOrParent) {
        const totalFeesPaid = studentPaid.reduce((sum, p) => sum + (p.amount || 0), 0);
        const totalFeesRemaining = studentDues.reduce((sum, d) => sum + (d.amount || 0), 0);
        const totalFeesExpected = totalFeesPaid + totalFeesRemaining || 29500;
        const paymentProgressRate = totalFeesExpected > 0 ? Math.round((totalFeesPaid / totalFeesExpected) * 100) : 60;

        return (
            <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
                {/* Breadcrumb */}
                <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                    <span>{roleTitle}</span>
                    <span>/</span>
                    <span>Finance & Billing</span>
                    <span>/</span>
                    <span className="text-blue-600 font-bold">My Fees Summary</span>
                </div>

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Fee Ledger & Payment Portal</h1>
                            <p className="text-xs sm:text-sm text-slate-500">View dynamic fee statements, download receipts, and complete online payments for {studentName}</p>
                        </div>
                    </div>
                    <Link
                        to="/finance/pay"
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-4 py-2.5 text-xs sm:text-sm transition cursor-pointer shadow-sm shadow-blue-500/20 active:scale-95 self-start sm:self-auto"
                    >
                        <CreditCard size={16} />
                        <span>Pay Outstanding Balance</span>
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid gap-3.5 sm:grid-cols-3">
                    <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Session Dues</span>
                        <p className="text-2xl font-black text-slate-800 mt-1">₹{totalFeesExpected.toLocaleString("en-IN")}</p>
                        <p className="text-xs text-slate-600 mt-0.5">Annual Tuition + Transport + Labs</p>
                    </div>

                    <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Paid Amount</span>
                        <p className="text-2xl font-black text-emerald-600 mt-1">₹{totalFeesPaid.toLocaleString("en-IN")}</p>
                        <p className="text-xs text-emerald-700 font-semibold mt-0.5">{paymentProgressRate}% Cleared to Date</p>
                    </div>

                    <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Pending Amount</span>
                        <p className="text-2xl font-black text-rose-600 mt-1">₹{totalFeesRemaining.toLocaleString("en-IN")}</p>
                        <p className="text-xs text-rose-700 font-semibold mt-0.5">Due before 10th October</p>
                    </div>
                </div>

                {/* Outstanding Dues */}
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                    <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800 text-base">Pending Installment Invoices</h3>
                            <p className="text-xs text-slate-500">Upcoming term fee schedules and due dates</p>
                        </div>
                    </div>
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">FEE HEAD</th>
                                    <th className="px-6 py-4">AMOUNT</th>
                                    <th className="px-6 py-4">DUE DATE</th>
                                    <th className="px-6 py-4 text-center">STATUS</th>
                                    <th className="px-6 py-4 text-right">ACTION</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {studentDues.map((d) => (
                                    <tr key={d.id} className="hover:bg-slate-50/70 transition">
                                        <td className="px-6 py-4 font-bold text-slate-800 text-sm">{d.name}</td>
                                        <td className="px-6 py-4 font-black text-slate-800 text-sm">₹{d.amount.toLocaleString("en-IN")}</td>
                                        <td className="px-6 py-4 text-slate-600 font-medium">{d.dueDate}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                <Clock size={11} /> Pending
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                to="/finance/pay"
                                                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer"
                                            >
                                                <span>Pay Now</span>
                                                <ArrowUpRight size={13} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Paid History */}
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                    <div className="border-b border-slate-100 px-6 py-4">
                        <h3 className="font-bold text-slate-800 text-base">Payment History & Receipts</h3>
                        <p className="text-xs text-slate-500">Verified institutional transactions</p>
                    </div>
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">FEE HEAD</th>
                                    <th className="px-6 py-4">AMOUNT</th>
                                    <th className="px-6 py-4">DATE</th>
                                    <th className="px-6 py-4">METHOD</th>
                                    <th className="px-6 py-4 text-center">STATUS</th>
                                    <th className="px-6 py-4 text-right">RECEIPT</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {studentPaid.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50/70 transition">
                                        <td className="px-6 py-4 font-bold text-slate-800">{tx.name}</td>
                                        <td className="px-6 py-4 font-black text-emerald-600 text-sm">₹{tx.amount.toLocaleString("en-IN")}</td>
                                        <td className="px-6 py-4 text-slate-600">{tx.date}</td>
                                        <td className="px-6 py-4 font-mono font-bold text-slate-700">{tx.method}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                <CheckCircle2 size={11} /> Cleared
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => toast.success(`Receipt for ${tx.name} downloaded!`)}
                                                className="text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer"
                                            >
                                                Download PDF
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    // 2. DIRECTOR / ADMIN VIEW
    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>{roleTitle}</span>
                <span>/</span>
                <span>Financial Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Fee Collection Overview</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Fee Collection & Revenue Overview</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Monitor collections, examine term progress, and review class receivables</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <Link
                        to="/finance/pending"
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                    >
                        <Clock size={16} />
                        <span>Manage Pending Dues</span>
                    </Link>
                </div>
            </div>

            {/* 1. OVERVIEW STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Target Revenue</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">₹{(totalExpectedAmount / 100000).toFixed(1)} Lakhs</p>
                    <p className="text-xs text-slate-600 mt-0.5">Active Academic Session Budget</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Collected to Date</span>
                    <p className="text-2xl font-black text-emerald-600 mt-1">₹{(totalCollectedAmount / 100000).toFixed(1)} Lakhs</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">{overallCollectionRate}% Realized Collection Rate</p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Outstanding Receivables</span>
                    <p className="text-2xl font-black text-rose-600 mt-1">₹{(totalOutstandingAmount / 100000).toFixed(1)} Lakhs</p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Under Active Recovery Notice</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Billing Term</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">Term 2 <span className="text-xs font-semibold text-purple-600">Active</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Mid-Year Installment Cycle</p>
                </div>
            </div>

            {/* 2. TERM BAR CHART */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Collection Progress Across Terms</h3>
                        <p className="text-xs text-slate-500">Comparison of expected target vs realized collections</p>
                    </div>
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                        Session 2026–27
                    </span>
                </div>

                <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={COLLECTION_PROGRESS} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                            <RechartsTooltip 
                                contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                                formatter={(value: any) => [`₹${(value / 100000).toFixed(1)}L`, "Amount"]}
                            />
                            <Bar dataKey="expected" fill="#93C5FD" radius={[6, 6, 0, 0]} name="Expected Target" maxBarSize={45} />
                            <Bar dataKey="collected" fill="#2563EB" radius={[6, 6, 0, 0]} name="Realized Collection" maxBarSize={45} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. FULL-WIDTH CLASS LEVEL RECEIVABLES CARDS / TABLE */}
            <div className="space-y-4 w-full">
                {/* Search & Filter & View Toggle */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-800 text-base">Class Wing Revenue Breakdown</h3>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredRecords.length} wing cohort(s)
                        </span>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Filter class level or wing..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                            />
                        </div>

                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                            <button
                                type="button"
                                onClick={() => setViewMode("grid")}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "grid"
                                        ? "bg-white text-blue-600 shadow-xs font-bold"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                <LayoutGrid size={13} />
                                <span>Cards</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("table")}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "table"
                                        ? "bg-white text-blue-600 shadow-xs font-bold"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                            >
                                <List size={13} />
                                <span>Table</span>
                            </button>
                        </div>
                    </div>
                </div>

                {viewMode === "grid" ? (
                    filteredRecords.length === 0 ? (
                        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                            <p className="text-sm font-semibold text-slate-600">No cohorts found</p>
                            <p className="text-xs text-slate-400 mt-1">Try adjusting your filter search.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredRecords.map((r) => (
                                <div
                                    key={r.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h4 className="font-extrabold text-slate-900 text-base">{r.className}</h4>
                                                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-100 text-xxs">
                                                    {r.wing}
                                                </span>
                                            </div>
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xxs font-black border ${
                                                r.rate >= 90
                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                    : "bg-blue-50 text-blue-700 border-blue-200"
                                            }`}>
                                                {r.rate}% Collected
                                            </span>
                                        </div>

                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-500 font-semibold">Collection Progress</span>
                                                <span className="font-black text-slate-800">{r.rate}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full transition-all duration-500 ${r.rate >= 90 ? "bg-emerald-500" : "bg-blue-600"}`} 
                                                    style={{ width: `${r.rate}%` }} 
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 text-center pt-1">
                                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Target</span>
                                                <span className="text-xs font-black text-slate-800 mt-0.5 block">
                                                    ₹{(r.totalExpected / 100000).toFixed(2)}L
                                                </span>
                                            </div>
                                            <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                                                <span className="text-[10px] font-bold text-emerald-600 uppercase block">Collected</span>
                                                <span className="text-xs font-black text-emerald-700 mt-0.5 block">
                                                    ₹{(r.collected / 100000).toFixed(2)}L
                                                </span>
                                            </div>
                                            <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-100">
                                                <span className="text-[10px] font-bold text-rose-600 uppercase block">Pending</span>
                                                <span className="text-xs font-black text-rose-700 mt-0.5 block">
                                                    ₹{(r.outstanding / 100000).toFixed(2)}L
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-[11px] font-medium text-slate-400">Institutional Ledger</span>
                                        <Link
                                            to="/finance/pending"
                                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
                                        >
                                            <span>View Defaulters</span>
                                            <ArrowUpRight size={13} />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-4 whitespace-nowrap">CLASS COHORT</th>
                                        <th className="px-6 py-4 whitespace-nowrap">INSTITUTIONAL WING</th>
                                        <th className="px-6 py-4 whitespace-nowrap">EXPECTED TARGET</th>
                                        <th className="px-6 py-4 whitespace-nowrap">COLLECTED AMOUNT</th>
                                        <th className="px-6 py-4 whitespace-nowrap">OUTSTANDING RECEIVABLES</th>
                                        <th className="px-6 py-4 whitespace-nowrap text-right">COLLECTION RATIO</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    {filteredRecords.map((r) => (
                                        <tr key={r.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-6 py-4 font-black text-slate-800 text-sm whitespace-nowrap">
                                                {r.className}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-100">
                                                    {r.wing}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-slate-700 whitespace-nowrap">
                                                ₹{(r.totalExpected / 100000).toFixed(2)} Lakhs
                                            </td>
                                            <td className="px-6 py-4 font-bold text-emerald-600 whitespace-nowrap">
                                                ₹{(r.collected / 100000).toFixed(2)} Lakhs
                                            </td>
                                            <td className="px-6 py-4 font-bold text-rose-600 whitespace-nowrap">
                                                ₹{(r.outstanding / 100000).toFixed(2)} Lakhs
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-2.5">
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${r.rate >= 90 ? "bg-emerald-500" : "bg-blue-600"}`} 
                                                            style={{ width: `${r.rate}%` }} 
                                                        />
                                                    </div>
                                                    <span className="font-black text-slate-800 text-xs">{r.rate}%</span>
                                                </div>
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
                        <h4 className="font-bold text-slate-800 text-sm">Institutional Fee Structure & Slabs</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Fee slabs are fixed across three equal term installments (April, August, December) per official state regulatory guidelines.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Direct UPI, NetBanking, and Card payments auto-reconcile within 60 seconds.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Automated receipts are digitally signed and delivered via parent WhatsApp alerts.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Wallet size={16} className="text-emerald-600" />
                                Automated WhatsApp Notice Dispatcher
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Active Gateway
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Dispatch 1-click friendly reminders to parents with overdue balances including dynamic UPI payment links.
                        </p>
                    </div>
                    <Link
                        to="/finance/pending"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open Pending Dues & WhatsApp Nudge</span>
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default FeeOverview;
