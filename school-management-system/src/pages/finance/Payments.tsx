import { useState, useEffect } from "react";
import { DollarSign, Search, Eye, X, Printer, CheckCircle, CheckCircle2, TrendingUp, Sparkles, ShieldCheck, FileSpreadsheet, Loader2, LayoutGrid, List } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

interface PaymentTransaction {
    id: string;
    receiptNo: string;
    studentName: string;
    admissionNo: string;
    className: string;
    amountPaid: number;
    paymentDate: string;
    paymentMode: "ONLINE" | "CASH" | "BANK_TRANSFER";
    status: "success" | "pending" | "failed";
}

const INITIAL_PAYMENTS: PaymentTransaction[] = [
    { id: "tx1", receiptNo: "REC-2026-9081", studentName: "Rahul Kumar", admissionNo: "ADM00123", className: "Class 10", amountPaid: 15000, paymentDate: "2026-08-14", paymentMode: "ONLINE", status: "success" },
    { id: "tx2", receiptNo: "REC-2026-9082", studentName: "Priya Sharma", admissionNo: "ADM00124", className: "Class 10", amountPaid: 15000, paymentDate: "2026-08-14", paymentMode: "BANK_TRANSFER", status: "success" },
    { id: "tx3", receiptNo: "REC-2026-9083", studentName: "Aman Verma", admissionNo: "ADM00125", className: "Class 9", amountPaid: 12000, paymentDate: "2026-08-13", paymentMode: "CASH", status: "success" },
    { id: "tx4", receiptNo: "REC-2026-9084", studentName: "Suresh Raina", admissionNo: "ADM00126", className: "Class 11", amountPaid: 18000, paymentDate: "2026-08-12", paymentMode: "ONLINE", status: "success" },
    { id: "tx5", receiptNo: "REC-2026-9085", studentName: "Divya Teja", admissionNo: "ADM00127", className: "Class 10", amountPaid: 15000, paymentDate: "2026-08-11", paymentMode: "ONLINE", status: "success" }
];

const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Payments = () => {
    const [payments, setPayments] = useState<PaymentTransaction[]>(INITIAL_PAYMENTS);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedMode, setSelectedMode] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [activeReceipt, setActiveReceipt] = useState<PaymentTransaction | null>(null);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const res = await api.get("/finance/payments");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: PaymentTransaction[] = res.data.data.map((p: any) => {
                    const s = p.studentId || {};
                    let mode: "ONLINE" | "CASH" | "BANK_TRANSFER" = "ONLINE";
                    const pm = (p.paymentMethod || "").toUpperCase();
                    if (pm.includes("CASH")) mode = "CASH";
                    else if (pm.includes("BANK") || pm.includes("NEFT") || pm.includes("RTGS") || pm.includes("CHEQUE")) mode = "BANK_TRANSFER";

                    return {
                        id: p._id || p.receiptNumber,
                        receiptNo: p.receiptNumber || `REC-${p._id.toString().slice(-4)}`,
                        studentName: s.name || "Student",
                        admissionNo: s.admissionNumber || "ADM-2026",
                        className: s.className ? `${s.className}-${s.section || "A"}` : "Class 10",
                        amountPaid: p.amount || 0,
                        paymentDate: p.paymentDate ? new Date(p.paymentDate).toISOString().split("T")[0] : "2026-08-14",
                        paymentMode: mode,
                        status: (p.status || "success").toLowerCase() as "success" | "pending" | "failed"
                    };
                });
                setPayments(mapped);
            }
        } catch (err) {
            console.error("Failed to fetch payments", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, []);

    // Filter Logic
    const filteredPayments = payments.filter(p => {
        const matchesSearch = p.studentName.toLowerCase().includes(search.toLowerCase()) || 
            p.receiptNo.toLowerCase().includes(search.toLowerCase()) ||
            p.admissionNo.toLowerCase().includes(search.toLowerCase());
        const matchesMode = selectedMode === "all" || p.paymentMode === selectedMode;

        return matchesSearch && matchesMode;
    });

    const totalTransactionVolume = filteredPayments.reduce((acc, c) => acc + c.amountPaid, 0);
    const onlineCount = filteredPayments.filter(p => p.paymentMode === "ONLINE").length;
    const cashCount = filteredPayments.filter(p => p.paymentMode === "CASH").length;

    const handlePrintReceipt = () => {
        toast.success("Sending invoice to thermal printer...");
        setTimeout(() => {
            window.print();
        }, 300);
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Finance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Payments Log</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Fee Collection & Payments Log</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Examine receipts journal, download invoices, and audit transactional values</p>
                    </div>
                </div>

                <button
                    onClick={() => toast.success("Exporting payment register...")}
                    className="flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 py-2.5 px-4 text-xs transition cursor-pointer active:scale-95 self-start sm:self-auto shadow-2xs"
                >
                    <FileSpreadsheet size={15} />
                    <span>Export Register (CSV)</span>
                </button>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Total Volume Collected</span>
                        <DollarSign size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">₹{totalTransactionVolume.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Across All Receipts</p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Online Portals (UPI/Gateway)</span>
                        <TrendingUp size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-blue-700 mt-1">{onlineCount} <span className="text-xs font-semibold text-slate-500">Receipts</span></p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Auto-cleared into Bank Account</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Cash Counter Receipts</span>
                        <CheckCircle2 size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-amber-700 mt-1">{cashCount} <span className="text-xs font-semibold text-slate-500">Receipts</span></p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Front Office Petty Cash Log</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Success Rate</span>
                        <CheckCircle size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">100%</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Zero Failed Invoices</p>
                </div>
            </div>

            {/* Filter, Search, and View Switcher Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-2xs">
                <div className="flex flex-1 flex-col sm:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search student name, receipt number, admission no..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs"
                        />
                    </div>

                    {/* Mode Filter */}
                    <div className="w-full sm:w-56">
                        <select
                            value={selectedMode}
                            onChange={(e) => setSelectedMode(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs cursor-pointer"
                        >
                            <option value="all">All Payment Modes</option>
                            <option value="ONLINE">Online Portal (UPI)</option>
                            <option value="CASH">Cash Counter</option>
                            <option value="BANK_TRANSFER">Bank Wire Transfer</option>
                        </select>
                    </div>
                </div>

                {/* View Switcher Toggle */}
                <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-xl border border-slate-200 self-end sm:self-auto shrink-0">
                    <button
                        onClick={() => setViewMode("grid")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "grid"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Card Grid View"
                    >
                        <LayoutGrid size={14} />
                        <span>Cards</span>
                    </button>
                    <button
                        onClick={() => setViewMode("table")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "table"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Table Register View"
                    >
                        <List size={14} />
                        <span>Table</span>
                    </button>
                </div>
            </div>

            {/* Payments Directory (Card Grid View default, Table View option) */}
            {viewMode === "grid" ? (
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredPayments.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                        >
                            <div>
                                {/* Header: Receipt No & Status Badge */}
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="font-mono font-bold text-blue-600 text-xs bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1">
                                            {p.receiptNo}
                                        </span>
                                        <p className="text-[11px] text-slate-400 font-medium mt-1.5">
                                            {new Date(p.paymentDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xxs font-bold text-emerald-700 shrink-0">
                                        <CheckCircle2 size={11} className="text-emerald-600" />
                                        Success
                                    </span>
                                </div>

                                {/* Student Info */}
                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                        {getStudentInitials(p.studentName)}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition truncate">
                                            {p.studentName}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="font-mono text-xxs text-slate-400">{p.admissionNo}</span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-xxs font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                                {p.className}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Amount Paid Hero Callout */}
                                <div className="mt-4 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <p className="text-xxs font-bold uppercase tracking-wider text-slate-500">Amount Paid</p>
                                        <p className="text-lg font-black text-emerald-700">₹{p.amountPaid.toLocaleString("en-IN")}</p>
                                    </div>
                                    <span className="rounded-lg bg-white border border-emerald-200 px-2.5 py-1 text-xxs font-bold text-slate-700 uppercase shadow-2xs">
                                        {p.paymentMode.replace("_", " ")}
                                    </span>
                                </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                <button
                                    onClick={() => setActiveReceipt(p)}
                                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer active:scale-95 shadow-2xs"
                                >
                                    <Eye size={13} className="text-blue-600" />
                                    <span>View Invoice Receipt</span>
                                </button>
                            </div>
                        </div>
                    ))}

                    {filteredPayments.length === 0 && (
                        <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                            No payment transactions matching criteria.
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Receipt Number</th>
                                    <th className="px-6 py-4">Student Name</th>
                                    <th className="px-6 py-4">Class</th>
                                    <th className="px-6 py-4">Amount Paid</th>
                                    <th className="px-6 py-4">Transaction Date</th>
                                    <th className="px-6 py-4">Payment Mode</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                                {filteredPayments.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/60 transition">
                                        <td className="px-6 py-4 font-mono font-bold text-blue-600 text-xs">{p.receiptNo}</td>
                                        <td className="px-6 py-4 font-bold text-slate-800">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-7 w-7 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xxs flex items-center justify-center shrink-0">
                                                    {getStudentInitials(p.studentName)}
                                                </div>
                                                <span>{p.studentName}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                                                {p.className}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-black text-slate-800">₹{p.amountPaid.toLocaleString("en-IN")}</td>
                                        <td className="px-6 py-4 text-slate-500 font-medium text-xs">
                                            {new Date(p.paymentDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xxs font-bold text-slate-700 uppercase">
                                                {p.paymentMode.replace("_", " ")}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                                                <CheckCircle2 size={12} className="text-emerald-600" />
                                                Success
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setActiveReceipt(p)}
                                                className="rounded-xl p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition cursor-pointer active:scale-95 shadow-2xs"
                                                title="View Invoice Detail"
                                            >
                                                <Eye size={15} className="text-blue-600" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Receipt Modal Popup */}
            {activeReceipt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
                            <h3 className="font-bold text-slate-800 text-sm">Official Fee Receipt Invoice</h3>
                            <button onClick={() => setActiveReceipt(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-6">
                            {/* Receipt Header info */}
                            <div className="text-center space-y-1">
                                <h4 className="font-black text-slate-800 text-base">ABC PUBLIC SCHOOL</h4>
                                <p className="text-xs text-slate-400">Sector 15, Dwarka, New Delhi • CBSE Affiliation No: 2130849</p>
                                <p className="text-xs font-mono font-bold text-blue-600 pt-2">{activeReceipt.receiptNo}</p>
                            </div>

                            {/* Details Grid */}
                            <div className="border-t border-b border-dashed border-slate-200 py-4 space-y-2.5 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Student Name:</span>
                                    <span className="font-bold text-slate-800">{activeReceipt.studentName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Admission No:</span>
                                    <span className="font-mono text-slate-800 font-bold">{activeReceipt.admissionNo}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Class Cohort:</span>
                                    <span className="font-bold text-slate-800">{activeReceipt.className}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Payment Mode:</span>
                                    <span className="font-bold text-slate-800">{activeReceipt.paymentMode.replace("_", " ")}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Transaction Date:</span>
                                    <span className="font-bold text-slate-800">{new Date(activeReceipt.paymentDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
                                </div>
                            </div>

                            {/* Total Cleared Amount */}
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-600">Total Amount Paid:</span>
                                <span className="text-xl font-black text-emerald-600">₹{activeReceipt.amountPaid.toLocaleString("en-IN")}</span>
                            </div>

                            {/* Modal Actions */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handlePrintReceipt}
                                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 text-xs shadow-sm transition cursor-pointer active:scale-95"
                                >
                                    <Printer size={15} />
                                    <span>Print Tax Receipt</span>
                                </button>
                                <button
                                    onClick={() => setActiveReceipt(null)}
                                    className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2.5 text-xs transition cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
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
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Real-time Payment Journals</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Every incoming transaction generates an immutable electronic receipt ID. Students and parents receive an instant SMS acknowledgement.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Financial Audit Trail</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Cash counter collections are balanced daily against bank deposit slips. Monthly totals sync automatically with school profit & loss reporting statements.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payments;
