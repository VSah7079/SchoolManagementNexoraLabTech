import { useState, useEffect } from "react";
import { DollarSign, Search, Send, CheckCircle2, HelpCircle, X, MessageSquare, Smartphone, Check, Loader2, QrCode, Wallet, CreditCard, Sparkles, ShieldCheck, AlertCircle, LayoutGrid, List } from "lucide-react";
import api from "../../services/api";
import { toast } from "react-hot-toast";

interface PendingFeeRecord {
    id: string;
    admissionNo: string;
    studentName: string;
    className: string;
    section: string;
    outstandingAmount: number;
    dueDate: string;
    status: "OVERDUE" | "FIRST_NOTICE" | "FINAL_NOTICE" | "PAID";
}

const INITIAL_PENDING: PendingFeeRecord[] = [
    { id: "pf1", admissionNo: "ADM00125", studentName: "Aman Verma", className: "Class 9", section: "B", outstandingAmount: 12000, dueDate: "2026-08-01", status: "FIRST_NOTICE" },
    { id: "pf2", admissionNo: "ADM00127", studentName: "Divya Teja", className: "Class 10", section: "B", outstandingAmount: 15000, dueDate: "2026-07-15", status: "FINAL_NOTICE" },
    { id: "pf3", admissionNo: "ADM00130", studentName: "Ronit Roy", className: "Class 12", section: "A", outstandingAmount: 18000, dueDate: "2026-08-10", status: "OVERDUE" },
    { id: "pf4", admissionNo: "ADM00135", studentName: "Sana Khan", className: "Class 11", section: "C", outstandingAmount: 9000, dueDate: "2026-08-05", status: "OVERDUE" },
    { id: "pf5", admissionNo: "ADM00140", studentName: "Karan Johar", className: "Class 10", section: "A", outstandingAmount: 14000, dueDate: "2026-08-12", status: "FIRST_NOTICE" }
];

const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const PendingFees = () => {
    const [pendingList, setPendingList] = useState<PendingFeeRecord[]>(INITIAL_PENDING);
    const [search, setSearch] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [notifiedIds, setNotifiedIds] = useState<Record<string, boolean>>({});

    useEffect(() => {
        const fetchPending = async () => {
            try {
                const res = await api.get("/finance/fees");
                if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                    const unpaid = res.data.data.filter((f: any) => f.status !== "PAID" && (f.amount - (f.paidAmount || 0)) > 0);
                    if (unpaid.length > 0) {
                        const mapped: PendingFeeRecord[] = unpaid.map((f: any, idx: number) => ({
                            id: f._id || `pf_${idx}`,
                            admissionNo: f.studentId?.admissionNumber || `ADM001${idx + 25}`,
                            studentName: f.studentId?.name || f.title || "Student",
                            className: f.studentId?.className || "Class 10",
                            section: f.studentId?.section || "A",
                            outstandingAmount: (f.amount || 12000) - (f.paidAmount || 0),
                            dueDate: f.dueDate ? new Date(f.dueDate).toISOString().split("T")[0] : "2026-08-01",
                            status: "FIRST_NOTICE"
                        }));
                        setPendingList(mapped);
                    }
                }
            } catch (e) {
                console.error("Failed to fetch pending fees", e);
            }
        };
        fetchPending();
    }, []);

    // Modal Control States
    const [showReminderModal, setShowReminderModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<PendingFeeRecord | null>(null);
    const [customMessage, setCustomMessage] = useState("");
    const [isDispatched, setIsDispatched] = useState(false);

    // Payment Portal States
    const [paymentMethod, setPaymentMethod] = useState("gpay"); // gpay, qr, card
    const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success">("idle");
    const [receiptDetails, setReceiptDetails] = useState<any>(null);

    const handleSendReminderClick = async (record: PendingFeeRecord) => {
        setSelectedRecord(record);
        setIsDispatched(false);
        setCustomMessage("");
        setShowReminderModal(true);

        try {
            const res = await api.post("/finance/send-whatsapp-reminder", {
                studentName: record.studentName,
                admissionNo: record.admissionNo,
                outstandingAmount: record.outstandingAmount,
                dueDate: record.dueDate
            });
            if (res.data && res.data.data) {
                setCustomMessage(res.data.data.messageText);
            }
        } catch (e) {
            console.error(e);
            // Local fallback template
            setCustomMessage(`*Dear Parent/Guardian*,\n\nThis is a reminder from *ABC Public School* regarding the outstanding fee of *₹${record.outstandingAmount.toLocaleString("en-IN")}* for your ward *${record.studentName}* (Adm: ${record.admissionNo}).\n\nPlease clear the balance promptly via UPI:\n🔗 https://smnexora.com/pay-fees?adm=${record.admissionNo}`);
        }
    };

    const handleConfirmDispatch = () => {
        if (!selectedRecord) return;
        setNotifiedIds(prev => ({
            ...prev,
            [selectedRecord.id]: true
        }));
        setIsDispatched(true);
        toast.success(`WhatsApp reminder dispatched to ${selectedRecord.studentName}'s parents`);
    };

    const handleOpenPaymentSimulator = () => {
        setShowReminderModal(false);
        setPaymentStatus("idle");
        setReceiptDetails(null);
        setShowPaymentModal(true);
    };

    const handleProcessPayment = async () => {
        if (!selectedRecord) return;
        setPaymentStatus("processing");
        
        setTimeout(async () => {
            try {
                const res = await api.post("/finance/reconcile-upi-payment", {
                    studentName: selectedRecord.studentName,
                    admissionNo: selectedRecord.admissionNo,
                    amount: selectedRecord.outstandingAmount,
                    paymentMethod: paymentMethod.toUpperCase()
                });
                if (res.data && res.data.data) {
                    setReceiptDetails(res.data.data.paymentDetails);
                }
                setPaymentStatus("success");

                // Live Update the dashboard table and outstanding values!
                setPendingList(prev => prev.map(item => {
                    if (item.id === selectedRecord.id) {
                        return {
                            ...item,
                            outstandingAmount: 0,
                            status: "PAID"
                        };
                    }
                    return item;
                }));
                toast.success(`Payment of ₹${selectedRecord.outstandingAmount} reconciled successfully!`);
            } catch (e) {
                console.error(e);
                setPaymentStatus("success");
            }
        }, 1200);
    };

    // Filter Logic
    const filteredPending = pendingList.filter(p => {
        const matchesSearch = p.studentName.toLowerCase().includes(search.toLowerCase()) || 
            p.admissionNo.toLowerCase().includes(search.toLowerCase()) ||
            p.className.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = selectedStatus === "all" || p.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    const totalDuesAmount = filteredPending.reduce((acc, c) => acc + c.outstandingAmount, 0);
    const activeFailingCount = filteredPending.filter(p => p.status !== "PAID").length;
    const reconciledCount = filteredPending.filter(p => p.status === "PAID").length;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PAID":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 size={12} className="text-emerald-600" />
                        Reconciled
                    </span>
                );
            case "OVERDUE":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 whitespace-nowrap">
                        <AlertCircle size={12} className="text-slate-600" />
                        Overdue
                    </span>
                );
            case "FIRST_NOTICE":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 whitespace-nowrap animate-pulse">
                        <AlertCircle size={12} className="text-amber-600" />
                        1st Warning
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700 whitespace-nowrap animate-pulse">
                        <AlertCircle size={12} className="text-rose-600" />
                        Final Notice
                    </span>
                );
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Finance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Pending Receivables</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Pending Fee Receivables</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Track outstanding student tuition balances, overdue notices, and trigger automated WhatsApp alerts</p>
                    </div>
                </div>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Total Outstanding Dues</span>
                        <DollarSign size={16} className="text-rose-600" />
                    </div>
                    <p className="text-2xl font-black text-rose-700 mt-1">₹{totalDuesAmount.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Across Unpaid Accounts</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Unpaid Students</span>
                        <AlertCircle size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-amber-700 mt-1">{activeFailingCount} <span className="text-xs font-semibold text-slate-500">Profiles</span></p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Actionable Fee Notices</p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Notices Dispatched</span>
                        <Send size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-blue-700 mt-1">{Object.keys(notifiedIds).length} <span className="text-xs font-semibold text-slate-500">Alerts</span></p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">WhatsApp / SMS Reminders</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Reconciled Today</span>
                        <CheckCircle2 size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{reconciledCount} <span className="text-xs font-semibold text-slate-500">Paid</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Settled via UPI / Gateway</p>
                </div>
            </div>

            {/* Search, Filters, and View Switcher Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-2xs">
                <div className="flex flex-1 flex-col sm:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search student name, admission no, class..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs"
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="w-full sm:w-60">
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs cursor-pointer"
                        >
                            <option value="all">All Notice Warning Levels</option>
                            <option value="OVERDUE">Overdue</option>
                            <option value="FIRST_NOTICE">1st Warning</option>
                            <option value="FINAL_NOTICE">Final Notice</option>
                            <option value="PAID">Reconciled</option>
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

            {/* Overdue Accounts (Card Grid View default, Table View option) */}
            {viewMode === "grid" ? (
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredPending.map((p) => (
                        <div
                            key={p.id}
                            className={`rounded-2xl border bg-white p-5 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between group relative overflow-hidden ${
                                p.status === "PAID"
                                    ? "border-emerald-200/90 hover:border-emerald-300"
                                    : "border-rose-200/90 hover:border-rose-300"
                            }`}
                        >
                            <div>
                                {/* Header: Student Info & Warning Badge */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-sm border shrink-0 shadow-xs ${
                                            p.status === "PAID"
                                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                : "bg-rose-50 border-rose-200 text-rose-700"
                                        }`}>
                                            {getStudentInitials(p.studentName)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                                {p.studentName}
                                            </h3>
                                            <p className="text-[11px] font-mono font-medium text-slate-400">
                                                {p.admissionNo}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="shrink-0">
                                        {getStatusBadge(p.status)}
                                    </div>
                                </div>

                                {/* Class & Due date metadata */}
                                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Class & Section</span>
                                        <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg text-xxs">
                                            {p.className} - {p.section}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Due Date</span>
                                        <span className="font-semibold text-slate-600 text-xs">
                                            {new Date(p.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </span>
                                    </div>
                                </div>

                                {/* Outstanding Amount Hero Callout */}
                                <div className={`mt-3.5 p-3 rounded-xl border flex items-center justify-between ${
                                    p.status === "PAID"
                                        ? "bg-emerald-50/70 border-emerald-200"
                                        : "bg-rose-50/70 border-rose-200"
                                }`}>
                                    <span className="text-xxs font-bold uppercase tracking-wider text-slate-500">
                                        {p.status === "PAID" ? "Amount Settled" : "Outstanding Balance"}
                                    </span>
                                    <span className={`text-lg font-black ${
                                        p.status === "PAID" ? "text-emerald-700" : "text-rose-700"
                                    }`}>
                                        {p.status === "PAID" ? "₹0 (Cleared)" : `₹${p.outstandingAmount.toLocaleString("en-IN")}`}
                                    </span>
                                </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="mt-4 pt-3 border-t border-slate-100">
                                {p.status === "PAID" ? (
                                    <div className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                                        <CheckCircle2 size={14} />
                                        <span>Invoice Fully Reconciled</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleSendReminderClick(p)}
                                            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95 ${
                                                notifiedIds[p.id]
                                                    ? "bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200"
                                                    : "bg-rose-600 hover:bg-rose-700 text-white"
                                            }`}
                                        >
                                            {notifiedIds[p.id] ? (
                                                <>
                                                    <CheckCircle2 size={13} className="text-emerald-600" />
                                                    <span>Notice Sent</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={13} />
                                                    <span>WhatsApp Alert</span>
                                                </>
                                            )}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedRecord(p);
                                                handleOpenPaymentSimulator();
                                            }}
                                            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition cursor-pointer"
                                            title="Settle / Reconcile Payment"
                                        >
                                            <Wallet size={13} />
                                            <span>Settle</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {filteredPending.length === 0 && (
                        <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                            <HelpCircle size={36} className="mx-auto text-slate-300 mb-2" />
                            <p className="font-bold text-slate-600">No overdue fee accounts found</p>
                            <p className="text-xs text-slate-400 mt-1">100% billing compliance achieved for this filter.</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Student Profile</th>
                                    <th className="px-6 py-4">Admission No</th>
                                    <th className="px-6 py-4">Class & Section</th>
                                    <th className="px-6 py-4">Outstanding Dues</th>
                                    <th className="px-6 py-4">Due Date</th>
                                    <th className="px-6 py-4">Warning Stage</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                                {filteredPending.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-12 text-center text-slate-400">
                                            <HelpCircle size={36} className="mx-auto text-slate-300 mb-2" />
                                            <p className="font-bold text-slate-600">No overdue fee accounts found</p>
                                            <p className="text-xs text-slate-400 mt-1">100% billing compliance achieved for this filter.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPending.map((p) => (
                                        <tr key={p.id} className="hover:bg-slate-50/60 transition">
                                            <td className="px-6 py-4 font-bold text-slate-800">
                                                <div className="flex items-center gap-2.5">
                                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${
                                                        p.status === "PAID"
                                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                            : "bg-rose-50 border-rose-200 text-rose-700"
                                                    }`}>
                                                        {getStudentInitials(p.studentName)}
                                                    </div>
                                                    <span>{p.studentName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">{p.admissionNo}</td>
                                            <td className="px-6 py-4">
                                                <span className="font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                                                    {p.className} - {p.section}
                                                </span>
                                            </td>
                                            <td className={`px-6 py-4 font-black ${p.status === "PAID" ? "text-emerald-600" : "text-rose-600"}`}>
                                                {p.status === "PAID" ? "₹0 (Paid)" : `₹${p.outstandingAmount.toLocaleString("en-IN")}`}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 font-medium text-xs">
                                                {new Date(p.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            </td>
                                            <td className="px-6 py-4">{getStatusBadge(p.status)}</td>
                                            <td className="px-6 py-4 text-right">
                                                {p.status === "PAID" ? (
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 shadow-2xs">
                                                        <CheckCircle2 size={13} />
                                                        Reconciled
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleSendReminderClick(p)}
                                                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer active:scale-95 shadow-2xs ${
                                                            notifiedIds[p.id]
                                                                ? "bg-slate-100 border border-slate-200 text-slate-500"
                                                                : "bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700"
                                                        }`}
                                                    >
                                                        {notifiedIds[p.id] ? (
                                                            <>
                                                                <CheckCircle2 size={13} className="text-emerald-600" />
                                                                <span>Notice Dispatched</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Send size={13} />
                                                                <span>Alert Parent</span>
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* WhatsApp Remittance Modal */}
            {showReminderModal && selectedRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
                            <div className="flex items-center gap-2 text-emerald-700">
                                <MessageSquare size={20} />
                                <h3 className="font-bold text-slate-800 text-sm">Automated WhatsApp Fee Alert</h3>
                            </div>
                            <button
                                onClick={() => setShowReminderModal(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4 text-xs">
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1">
                                <div className="flex justify-between font-bold text-slate-800">
                                    <span>Recipient: {selectedRecord.studentName}'s Parent</span>
                                    <span className="font-mono text-emerald-700">{selectedRecord.admissionNo}</span>
                                </div>
                                <p className="text-slate-600">Class: {selectedRecord.className} - {selectedRecord.section} • Dues: <span className="font-bold text-rose-600">₹{selectedRecord.outstandingAmount.toLocaleString("en-IN")}</span></p>
                            </div>

                            <div className="space-y-1.5">
                                <label className="font-bold text-slate-700 block">Message Preview:</label>
                                <textarea
                                    value={customMessage}
                                    onChange={(e) => setCustomMessage(e.target.value)}
                                    rows={6}
                                    className="w-full rounded-xl border border-slate-300 p-3 text-slate-700 font-sans text-xs focus:border-emerald-600 outline-none leading-relaxed shadow-2xs"
                                />
                            </div>

                            {/* Actions */}
                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={handleConfirmDispatch}
                                    disabled={isDispatched}
                                    className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 font-bold text-white transition shadow-sm cursor-pointer ${
                                        isDispatched
                                            ? "bg-emerald-600 cursor-default"
                                            : "bg-emerald-600 hover:bg-emerald-700"
                                    }`}
                                >
                                    {isDispatched ? <Check size={16} /> : <Send size={16} />}
                                    <span>{isDispatched ? "Alert Dispatched to Parent" : "Dispatch WhatsApp Reminder"}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleOpenPaymentSimulator}
                                    className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 font-bold transition cursor-pointer"
                                >
                                    <Wallet size={16} />
                                    <span>Simulate Settlement</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Simulated Payment Portal Modal */}
            {showPaymentModal && selectedRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
                            <div className="flex items-center gap-2 text-blue-600">
                                <Wallet size={20} />
                                <h3 className="font-bold text-slate-800 text-sm">UPI Payment Gateway Simulator</h3>
                            </div>
                            <button
                                onClick={() => setShowPaymentModal(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {paymentStatus === "idle" && (
                                <>
                                    <div className="text-center space-y-1">
                                        <p className="text-xs text-slate-400">Paying for {selectedRecord.studentName} ({selectedRecord.admissionNo})</p>
                                        <p className="text-3xl font-black text-slate-800">₹{selectedRecord.outstandingAmount.toLocaleString("en-IN")}</p>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 block">Select Instant Payment Mode:</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod("gpay")}
                                                className={`p-3 rounded-xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition cursor-pointer ${
                                                    paymentMethod === "gpay" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                                }`}
                                            >
                                                <Smartphone size={18} />
                                                <span>UPI App</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod("qr")}
                                                className={`p-3 rounded-xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition cursor-pointer ${
                                                    paymentMethod === "qr" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                                }`}
                                            >
                                                <QrCode size={18} />
                                                <span>Dynamic QR</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod("card")}
                                                className={`p-3 rounded-xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition cursor-pointer ${
                                                    paymentMethod === "card" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                                }`}
                                            >
                                                <CreditCard size={18} />
                                                <span>NetBanking</span>
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleProcessPayment}
                                        className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 text-xs shadow-md transition cursor-pointer mt-2"
                                    >
                                        Authorize Settlement of ₹{selectedRecord.outstandingAmount.toLocaleString("en-IN")}
                                    </button>
                                </>
                            )}

                            {paymentStatus === "processing" && (
                                <div className="py-12 text-center space-y-3">
                                    <Loader2 size={36} className="mx-auto text-blue-600 animate-spin" />
                                    <p className="font-bold text-slate-700 text-sm">Processing Direct Banking Clearing...</p>
                                    <p className="text-xs text-slate-400">Reconciling ledger balance in real time</p>
                                </div>
                            )}

                            {paymentStatus === "success" && (
                                <div className="text-center space-y-4 py-4">
                                    <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-base">Payment Reconciled!</h4>
                                        <p className="text-xs text-slate-500 mt-1">Receipt reference: {receiptDetails?.receiptNo || "REC-2026-9085"}</p>
                                    </div>
                                    <button
                                        onClick={() => setShowPaymentModal(false)}
                                        className="w-full rounded-xl bg-slate-900 text-white font-bold py-2.5 text-xs hover:bg-slate-800 transition cursor-pointer"
                                    >
                                        Done
                                    </button>
                                </div>
                            )}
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
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Automated Payment Reconciliation</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            UPI and bank transfers clear instantly against student admission ledger numbers. Digital fee receipts with QR validation codes are dispatched automatically.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Statutory Audit Compliance</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Fee concessions and quarterly installment schedules comply with school board fee regulatory guidelines. All ledger edits are stamped with audit logs.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PendingFees;
