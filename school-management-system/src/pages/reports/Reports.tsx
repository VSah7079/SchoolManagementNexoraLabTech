import { useState } from "react";
import { 
    FileBarChart, 
    Download, 
    FileText, 
    DollarSign, 
    Award, 
    Users, 
    ShieldCheck, 
    Calendar, 
    Search, 
    CheckCircle2, 
    FileSpreadsheet, 
    Layers, 
    ArrowUpRight,
    Sparkles,
    Filter
} from "lucide-react";
import toast from "react-hot-toast";

interface ReportCatalogItem {
    id: string;
    code: string;
    title: string;
    description: string;
    category: "FINANCE" | "ACADEMICS" | "ADMISSIONS" | "ATTENDANCE" | "OPERATIONS";
    formats: ("PDF" | "CSV" | "XLSX")[];
    fileSize: string;
    lastGenerated: string;
    frequency: "Daily" | "Weekly" | "Monthly" | "Term-End";
}

const REPORT_CATALOG: ReportCatalogItem[] = [
    {
        id: "rep_fin_1",
        code: "FIN-R01",
        title: "Income vs Operating Expenditure Statement",
        description: "Comprehensive profit & loss summary balancing student tuition receipts against staff payroll, utilities, and campus maintenance outflows.",
        category: "FINANCE",
        formats: ["PDF", "XLSX"],
        fileSize: "2.4 MB",
        lastGenerated: "Today, 09:30 AM",
        frequency: "Monthly"
    },
    {
        id: "rep_fin_2",
        code: "FIN-R02",
        title: "Outstanding Fee Defaulters & Receivables Ledger",
        description: "Class-wise breakdown of student payment pending balances, overdue days, installment details, and guardian contact numbers.",
        category: "FINANCE",
        formats: ["PDF", "CSV", "XLSX"],
        fileSize: "1.8 MB",
        lastGenerated: "Yesterday",
        frequency: "Weekly"
    },
    {
        id: "rep_acad_1",
        code: "ACD-R01",
        title: "CBSE Curriculum & Syllabus Coverage Audit",
        description: "Subject-wise completion rates logged by faculty across all 15 class grades, highlighting remedial action chapters and practical lab statuses.",
        category: "ACADEMICS",
        formats: ["PDF", "XLSX"],
        fileSize: "3.1 MB",
        lastGenerated: "12 Aug 2026",
        frequency: "Weekly"
    },
    {
        id: "rep_acad_2",
        code: "ACD-R02",
        title: "Term-1 Consolidated Marksheet & Merit Register",
        description: "Master mark distribution register containing individual student marks, subject averages, CGPA calculations, and co-scholastic grading.",
        category: "ACADEMICS",
        formats: ["PDF", "XLSX"],
        fileSize: "4.5 MB",
        lastGenerated: "10 Aug 2026",
        frequency: "Term-End"
    },
    {
        id: "rep_adm_1",
        code: "ADM-R01",
        title: "Admissions CRM Pipeline & Lead Conversion Audit",
        description: "Detailed pipeline audit tracking prospective student leads from website enquiries through entrance exams to finalized enrollment payments.",
        category: "ADMISSIONS",
        formats: ["PDF", "CSV"],
        fileSize: "1.2 MB",
        lastGenerated: "Today, 11:00 AM",
        frequency: "Daily"
    },
    {
        id: "rep_att_1",
        code: "ATT-R01",
        title: "Institutional Daily Attendance & RFID Turnstile Log",
        description: "Automated biometric and turnstile log recording student punch timings, bus arrival logs, and staff check-in records.",
        category: "ATTENDANCE",
        formats: ["PDF", "CSV"],
        fileSize: "2.9 MB",
        lastGenerated: "Today, 08:30 AM",
        frequency: "Daily"
    }
];

const CATEGORIES = ["ALL", "FINANCE", "ACADEMICS", "ADMISSIONS", "ATTENDANCE"] as const;

const Reports = () => {
    const [reports] = useState<ReportCatalogItem[]>(REPORT_CATALOG);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<typeof CATEGORIES[number]>("ALL");
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    const handleExport = (report: ReportCatalogItem, format: string) => {
        setDownloadingId(`${report.id}_${format}`);
        toast.loading(`Compiling ${report.title} (${format})...`, { id: "export-toast" });

        setTimeout(() => {
            setDownloadingId(null);
            toast.success(`Downloaded: ${report.title}.${format.toLowerCase()}`, { id: "export-toast" });
        }, 1200);
    };

    const filteredReports = reports.filter(r => {
        const matchesCategory = selectedCategory === "ALL" || r.category === selectedCategory;
        const matchesSearch = 
            r.title.toLowerCase().includes(search.toLowerCase()) ||
            r.description.toLowerCase().includes(search.toLowerCase()) ||
            r.code.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const getCategoryBadge = (cat: ReportCatalogItem["category"]) => {
        switch (cat) {
            case "FINANCE":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Financial</span>;
            case "ACADEMICS":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">Academics</span>;
            case "ADMISSIONS":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">Admissions CRM</span>;
            case "ATTENDANCE":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">Attendance</span>;
            default:
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">Operations</span>;
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Audit & Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Unified Reports Center</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <FileBarChart size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Unified Reports Center</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Generate, compile, and download formal PDF and CSV statements across all school operations</p>
                    </div>
                </div>

                <button
                    onClick={() => toast.success("Batch export wizard triggered! Downloading all monthly statements...")}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Download size={16} />
                    <span>Download Complete School Pack (ZIP)</span>
                </button>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Report Schemas</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <FileSpreadsheet size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">24</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Automated document formats</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Financial Ledgers</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <DollarSign size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">100%</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Reconciled for current term</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">CBSE Marksheets</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <Award size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">8,420</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Individual report cards ready</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Compliance Status</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <ShieldCheck size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">Verified</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">CBSE & State Board ready</p>
                </div>
            </div>

            {/* 2. FILTER & SEARCH BAR */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-800 text-base">Standard Statement Catalog</h3>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredReports.length} statement module(s)
                        </span>
                    </div>

                    <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search statement name, code or keyword..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                        />
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                    {CATEGORIES.map((cat) => (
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

            {/* 3. REPORTS GRID CARDS */}
            <div className="grid gap-4 md:grid-cols-2">
                {filteredReports.map((rep) => (
                    <div 
                        key={rep.id} 
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                                        {rep.code}
                                    </span>
                                    {getCategoryBadge(rep.category)}
                                </div>
                                <span className="text-[11px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
                                    {rep.frequency}
                                </span>
                            </div>

                            <div>
                                <h3 className="font-extrabold text-slate-800 text-base">{rep.title}</h3>
                                <p className="text-xs text-slate-500 leading-relaxed mt-1.5 text-justify">
                                    {rep.description}
                                </p>
                            </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="text-slate-400">
                                <span>Size: <strong>{rep.fileSize}</strong></span>
                                <span className="mx-1.5">•</span>
                                <span>Updated: <strong>{rep.lastGenerated}</strong></span>
                            </div>

                            <div className="flex items-center gap-1.5">
                                {rep.formats.map((fmt) => (
                                    <button
                                        key={fmt}
                                        onClick={() => handleExport(rep, fmt)}
                                        disabled={downloadingId === `${rep.id}_${fmt}`}
                                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs border border-slate-200 transition cursor-pointer"
                                    >
                                        <Download size={13} />
                                        <span>{fmt}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Automated Digital Seals & Signatures</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        All compiled PDF statements automatically append the Director's institutional digital seal and secure QR validation certificate.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Directly verifiable by education boards and external regulatory inspectors.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Instant download links are preserved in secure cloud storage for 7 years.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Layers size={16} className="text-purple-600" />
                                Custom Query & Report Builder
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Pro
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Need a custom multi-table export? Build custom SQL datasets linking student fees, attendance, and CBSE grades with custom column filters.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Custom Dataset Report Builder initialized!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open Custom Dataset Builder</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reports;
