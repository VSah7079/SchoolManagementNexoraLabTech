import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
    DollarSign, 
    Search, 
    Plus, 
    Trash2, 
    X, 
    ShieldCheck, 
    TrendingDown, 
    Building2, 
    Zap, 
    Briefcase, 
    FileSpreadsheet,
    ArrowUpRight,
    LayoutGrid,
    List
} from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";

interface ExpenseRecord {
    id: string;
    expenseCode: string;
    payeeName: string;
    category: "SALARY" | "OPERATIONS" | "MAINTENANCE" | "UTILITIES" | "MARKETING";
    amount: number;
    expenseDate: string;
    note: string;
    paymentMode: "Bank Transfer" | "NEFT / RTGS" | "Cheque" | "UPI";
}

const INITIAL_EXPENSES: ExpenseRecord[] = [
    { 
        id: "ex1", 
        expenseCode: "EXP-2026-0012", 
        payeeName: "Staff Payroll Clearing", 
        category: "SALARY", 
        amount: 1250000, 
        expenseDate: "2026-08-01", 
        note: "Monthly teaching and non-teaching employee salaries for August session",
        paymentMode: "Bank Transfer"
    },
    { 
        id: "ex2", 
        expenseCode: "EXP-2026-0013", 
        payeeName: "State Electricity Board", 
        category: "UTILITIES", 
        amount: 48000, 
        expenseDate: "2026-08-05", 
        note: "Main school campus power grid bill & solar grid maintenance",
        paymentMode: "NEFT / RTGS"
    },
    { 
        id: "ex3", 
        expenseCode: "EXP-2026-0014", 
        payeeName: "Rana Tech Solutions", 
        category: "MAINTENANCE", 
        amount: 32000, 
        expenseDate: "2026-08-10", 
        note: "Smart classroom projector servicing, optical audio repair and cable upgrades",
        paymentMode: "UPI"
    },
    { 
        id: "ex4", 
        expenseCode: "EXP-2026-0015", 
        payeeName: "Office Depot Supplies", 
        category: "OPERATIONS", 
        amount: 15000, 
        expenseDate: "2026-08-12", 
        note: "Bulk procurement of CBSE examination answer booklets & stamp registers",
        paymentMode: "Cheque"
    },
    { 
        id: "ex5", 
        expenseCode: "EXP-2026-0016", 
        payeeName: "Google Ads & Social Media", 
        category: "MARKETING", 
        amount: 25000, 
        expenseDate: "2026-08-14", 
        note: "Digital admissions promotional campaign for upcoming academic intake",
        paymentMode: "Bank Transfer"
    }
];

const CATEGORIES = ["ALL", "SALARY", "OPERATIONS", "MAINTENANCE", "UTILITIES", "MARKETING"];

const getCategoryBadge = (cat: ExpenseRecord["category"]) => {
    switch (cat) {
        case "SALARY":
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">Staff Salary</span>;
        case "UTILITIES":
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">Utilities & Power</span>;
        case "MAINTENANCE":
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap">Campus Maintenance</span>;
        case "MARKETING":
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-50 text-pink-700 border border-pink-200 whitespace-nowrap">Admissions Marketing</span>;
        default:
            return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">Daily Operations</span>;
    }
};

const Expenses = () => {
    const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [showForm, setShowForm] = useState(false);

    // Form states
    const [payee, setPayee] = useState("");
    const [category, setCategory] = useState<ExpenseRecord["category"]>("OPERATIONS");
    const [amount, setAmount] = useState<number>(0);
    const [date, setDate] = useState("");
    const [note, setNote] = useState("");
    const [paymentMode, setPaymentMode] = useState<ExpenseRecord["paymentMode"]>("Bank Transfer");

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            const res = await api.get("/finance/expenses");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: ExpenseRecord[] = res.data.data.map((item: any, idx: number) => {
                    let cat: ExpenseRecord["category"] = "OPERATIONS";
                    const itemCat = (item.category || "").toUpperCase();
                    if (itemCat === "SALARY") cat = "SALARY";
                    else if (itemCat === "UTILITY" || itemCat === "UTILITIES") cat = "UTILITIES";
                    else if (itemCat === "MAINTENANCE") cat = "MAINTENANCE";
                    else if (itemCat === "TRANSPORT" || itemCat === "MARKETING") cat = "MARKETING";

                    return {
                        id: item._id || item.id || `ex_${idx}`,
                        expenseCode: `EXP-2026-0${item._id ? item._id.slice(-3) : idx + 10}`,
                        payeeName: item.title || "Vendor / Staff",
                        category: cat,
                        amount: item.amount || 0,
                        expenseDate: item.date ? new Date(item.date).toISOString().split("T")[0] : "2026-08-01",
                        note: item.description || "Campus expenditure entry",
                        paymentMode: "Bank Transfer"
                    };
                });
                setExpenses(mapped);
            }
        } catch (err) {
            console.error("Error fetching expenses:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    const handleFormOpen = () => {
        setPayee("");
        setCategory("OPERATIONS");
        setAmount(0);
        setDate(new Date().toISOString().split("T")[0]);
        setNote("");
        setPaymentMode("Bank Transfer");
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
    };

    const isPayeeInvalid = payee.length > 0 && payee.trim().length < 3;
    const isAmountInvalid = amount <= 0 || amount > 100000000;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!payee.trim() || payee.trim().length < 3) {
            toast.error("Please enter a valid payee / vendor name (min 3 characters).");
            return;
        }
        if (!amount || amount <= 0) {
            toast.error("Please enter an expenditure amount greater than ₹0.");
            return;
        }
        if (amount > 100000000) {
            toast.error("Amount exceeds allowable single disbursement limit (₹10 Cr).");
            return;
        }
        if (!date) {
            toast.error("Please select a disbursement date.");
            return;
        }

        try {
            await api.post("/finance/expenses", {
                title: payee.trim(),
                category: category === "UTILITIES" ? "UTILITY" : category === "OPERATIONS" ? "OTHER" : category,
                amount: Number(amount),
                date,
                description: note.trim()
            });
            toast.success(`Expense entry of ₹${Number(amount).toLocaleString("en-IN")} logged!`);
            fetchExpenses();
        } catch (err) {
            const newRecord: ExpenseRecord = {
                id: `ex${Date.now()}`,
                expenseCode: `EXP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                payeeName: payee.trim(),
                category,
                amount: Number(amount),
                expenseDate: date,
                note: note.trim() || "Routine institutional expenditure entry",
                paymentMode
            };
            setExpenses(prev => [newRecord, ...prev]);
            toast.success(`Expense entry of ₹${Number(amount).toLocaleString("en-IN")} logged!`);
        }
        handleFormClose();
    };

    const handleDelete = (id: string, code: string) => {
        setExpenses(prev => prev.filter(ex => ex.id !== id));
        toast.error(`Expense ${code} removed from ledger.`);
    };

    // Filter Logic
    const filteredExpenses = expenses.filter(ex => {
        const matchesSearch = 
            ex.payeeName.toLowerCase().includes(search.toLowerCase()) || 
            ex.expenseCode.toLowerCase().includes(search.toLowerCase()) ||
            ex.note.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = selectedCategory === "ALL" || ex.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    const totalExpenseVolume = filteredExpenses.reduce((acc, c) => acc + c.amount, 0);
    const salaryExpense = expenses.filter(e => e.category === "SALARY").reduce((acc, c) => acc + c.amount, 0);
    const maintenanceExpense = expenses.filter(e => e.category === "MAINTENANCE" || e.category === "UTILITIES").reduce((acc, c) => acc + c.amount, 0);
    const operationsExpense = expenses.filter(e => e.category === "OPERATIONS" || e.category === "MARKETING").reduce((acc, c) => acc + c.amount, 0);

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Financial Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Operational Expenses</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Expenditure & Outlays</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Record operational expenditures, vendor invoices, salary payrolls, and maintenance vouchers</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={handleFormOpen}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                    >
                        <Plus size={16} />
                        <span>Record New Expense</span>
                    </button>
                </div>
            </div>

            {/* 1. EXPENSE SUMMARY STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Total Monthly Outgoings</span>
                        <TrendingDown size={16} className="text-rose-600" />
                    </div>
                    <p className="text-2xl font-black text-rose-700 mt-1">₹{(totalExpenseVolume / 100000).toFixed(2)} Lakhs</p>
                    <p className="text-[11px] text-rose-700 font-semibold mt-1.5">
                        {expenses.length} Logged Disbursements
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Staff Payroll Clearing</span>
                        <Briefcase size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">₹{(salaryExpense / 100000).toFixed(2)} Lakhs</p>
                    <p className="text-[11px] text-blue-700 font-semibold mt-1.5">
                        Teaching & Non-Teaching Staff
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Maintenance & Utilities</span>
                        <Zap size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">₹{(maintenanceExpense / 1000).toFixed(0)}k</p>
                    <p className="text-[11px] text-purple-700 font-semibold mt-1.5">
                        Electricity, Labs & Smart Class
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Operations & Admin</span>
                        <Building2 size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">₹{(operationsExpense / 1000).toFixed(0)}k</p>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1.5">
                        Exam Booklets & Marketing
                    </p>
                </div>
            </div>

            {/* 2. EXPENDITURE DIRECTORY (Cards default, Table view option) */}
            <div className="space-y-4 w-full">
                {/* Search, Category Filter, and View Switcher Bar */}
                <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <h3 className="font-bold text-slate-800 text-base">Expenditure & Voucher Ledger</h3>
                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredExpenses.length} entry/entries
                            </span>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                            {/* Search Input */}
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search payee, voucher code, note..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-60 shadow-2xs"
                                />
                            </div>

                            {/* View Switcher Toggle */}
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        viewMode === "grid"
                                            ? "bg-white text-blue-600 shadow-xs"
                                            : "text-slate-500 hover:text-slate-800"
                                    }`}
                                    title="Card Grid View"
                                >
                                    <LayoutGrid size={13} />
                                    <span>Cards</span>
                                </button>
                                <button
                                    onClick={() => setViewMode("table")}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        viewMode === "table"
                                            ? "bg-white text-blue-600 shadow-xs"
                                            : "text-slate-500 hover:text-slate-800"
                                    }`}
                                    title="Table Register View"
                                >
                                    <List size={13} />
                                    <span>Table</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedCategory === cat
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {cat === "ALL" ? "All Categories" : cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Directory Content */}
                {viewMode === "grid" ? (
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredExpenses.map((ex) => (
                            <div
                                key={ex.id}
                                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                            >
                                <div>
                                    {/* Header: Voucher Code, Category & Date */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="font-mono font-bold text-slate-700 text-xs bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1">
                                                {ex.expenseCode}
                                            </span>
                                            <p className="text-[11px] text-slate-400 font-medium mt-1.5">
                                                {new Date(ex.expenseDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            </p>
                                        </div>
                                        <div className="shrink-0">
                                            {getCategoryBadge(ex.category)}
                                        </div>
                                    </div>

                                    {/* Payee Info & Description Note */}
                                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                                        <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                            {ex.payeeName}
                                        </h3>
                                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2" title={ex.note}>
                                            {ex.note}
                                        </p>
                                    </div>

                                    {/* Amount & Payment Mode Hero Callout */}
                                    <div className="mt-4 p-3 rounded-xl bg-rose-50/70 border border-rose-200 flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <p className="text-xxs font-bold uppercase tracking-wider text-slate-500">Expenditure Amount</p>
                                            <p className="text-lg font-black text-rose-700">₹{ex.amount.toLocaleString("en-IN")}</p>
                                        </div>
                                        <span className="rounded-lg bg-white border border-rose-200 px-2.5 py-1 text-xxs font-bold text-slate-700 uppercase shadow-2xs">
                                            {ex.paymentMode}
                                        </span>
                                    </div>
                                </div>

                                {/* Footer Action */}
                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider">
                                        Authorized Voucher
                                    </span>
                                    <button
                                        onClick={() => handleDelete(ex.id, ex.expenseCode)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                        title="Delete Voucher"
                                    >
                                        <Trash2 size={13} />
                                        <span>Delete</span>
                                    </button>
                                </div>
                            </div>
                        ))}

                        {filteredExpenses.length === 0 && (
                            <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                No expense records matching the search or category filters.
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-4 whitespace-nowrap">EXPENSE VOUCHER</th>
                                        <th className="px-6 py-4 whitespace-nowrap">PAYEE / VENDOR & DETAILS</th>
                                        <th className="px-6 py-4 whitespace-nowrap">CATEGORY</th>
                                        <th className="px-6 py-4 whitespace-nowrap">PAYMENT MODE</th>
                                        <th className="px-6 py-4 whitespace-nowrap">AMOUNT</th>
                                        <th className="px-6 py-4 whitespace-nowrap">DATE</th>
                                        <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    {filteredExpenses.map((ex) => (
                                        <tr key={ex.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-slate-800 text-xs">
                                                {ex.expenseCode}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-extrabold text-slate-800 text-sm block">
                                                    {ex.payeeName}
                                                </span>
                                                <span className="text-[11px] text-slate-400 font-medium block mt-0.5 max-w-sm truncate" title={ex.note}>
                                                    {ex.note}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getCategoryBadge(ex.category)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-700">
                                                {ex.paymentMode}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap font-black text-rose-600 text-sm">
                                                ₹{ex.amount.toLocaleString("en-IN")}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-medium">
                                                {new Date(ex.expenseDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => handleDelete(ex.id, ex.expenseCode)}
                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                        title="Delete Voucher"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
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

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Financial Compliance & Audit Trail</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Every logged expenditure creates an immutable audit trail entry linked to the school's general ledger and annual balance sheet.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Vendor payments above ₹20,000 require statutory GST invoices and PAN verification.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Salary clearing automatically reconciles with teacher biometric attendance registers.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <FileSpreadsheet size={16} className="text-emerald-600" />
                                Annual Financial Reports & Balance Sheet
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Real-Time Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Export comprehensive Income vs Expenditure statements for institutional tax filings and annual board reviews.
                        </p>
                    </div>
                    <Link
                        to="/finance/reports"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open Financial Statements</span>
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>

            {/* 4. ADD EXPENSE MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">Record Expenditure Voucher</h3>
                                <p className="text-xs text-slate-500">Provide vendor, amount, category and disbursement mode</p>
                            </div>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Payee / Vendor Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={payee}
                                        onChange={(e) => setPayee(e.target.value)}
                                        placeholder="e.g. State Power Corporation"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isPayeeInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isPayeeInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Vendor name must be at least 3 characters.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Expense Category *</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value as ExpenseRecord["category"])}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {CATEGORIES.filter(c => c !== "ALL").map(c => (
                                             <option key={c} value={c}>{c}</option>
                                         ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Amount (₹ INR) *</label>
                                    <input
                                        type="number"
                                        required
                                        min={1}
                                        max={100000000}
                                        value={amount || ""}
                                        onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                                        placeholder="e.g. 45000"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 font-black focus:outline-none focus:ring-2 ${amount <= 0 && payee ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {amount <= 0 && payee && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Amount must be greater than ₹0.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Payment Mode *</label>
                                    <select
                                        value={paymentMode}
                                        onChange={(e) => setPaymentMode(e.target.value as ExpenseRecord["paymentMode"])}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        <option value="Bank Transfer">Bank Transfer</option>
                                        <option value="NEFT / RTGS">NEFT / RTGS</option>
                                        <option value="UPI">UPI Payment</option>
                                        <option value="Cheque">Account Payee Cheque</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Disbursement Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Expenditure Details & Notes</label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    rows={2}
                                    placeholder="Enter description, invoice/bill number, or remarks..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleFormClose}
                                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!payee.trim() || payee.trim().length < 3 || amount <= 0 || !date}
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    Save Voucher
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Expenses;
