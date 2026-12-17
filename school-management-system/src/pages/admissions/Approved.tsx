import { useState } from "react";
import { 
    Users, 
    Search, 
    CheckSquare, 
    Phone, 
    Mail, 
    FileText, 
    CheckCircle2, 
    Clock, 
    AlertCircle, 
    Download, 
    ShieldCheck, 
    Sparkles, 
    ArrowUpRight, 
    X, 
    UserCheck,
    GraduationCap,
    Send,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface ApprovedRecord {
    id: string;
    applicationNo: string;
    studentName: string;
    parentName: string;
    gradeLevel: string;
    section?: string;
    rollNo?: string;
    phone: string;
    email: string;
    testScore: number;
    feeStatus: "PAID" | "PENDING";
    feeAmount: number;
    enrolledStatus: "ENROLLED" | "CONFIRMED_AWAITING_FEE";
    approvalDate: string;
    documentsVerified: boolean;
}

const INITIAL_APPROVED: ApprovedRecord[] = [
    { 
        id: "apv1", 
        applicationNo: "APP-2026-082", 
        studentName: "Sana Sen", 
        parentName: "Meenakshi Sen", 
        gradeLevel: "Class 10", 
        section: "Section A",
        rollNo: "2026-10A-018",
        phone: "+91 98765 22002", 
        email: "meena.sen@gmail.com", 
        testScore: 88,
        feeStatus: "PAID", 
        feeAmount: 45000,
        enrolledStatus: "ENROLLED",
        approvalDate: "2026-08-14",
        documentsVerified: true
    },
    { 
        id: "apv2", 
        applicationNo: "APP-2026-081", 
        studentName: "Aarav Gupta", 
        parentName: "Rajesh Gupta", 
        gradeLevel: "Class 9", 
        section: "Unassigned",
        rollNo: "-",
        phone: "+91 98765 22001", 
        email: "rajesh.gupta@gmail.com", 
        testScore: 82,
        feeStatus: "PENDING", 
        feeAmount: 42000,
        enrolledStatus: "CONFIRMED_AWAITING_FEE",
        approvalDate: "2026-08-15",
        documentsVerified: true
    },
    { 
        id: "apv3", 
        applicationNo: "APP-2026-084", 
        studentName: "Ananya Nair", 
        parentName: "Sunil Nair", 
        gradeLevel: "Class 1", 
        section: "Section B",
        rollNo: "2026-01B-006",
        phone: "+91 98765 22004", 
        email: "sunil.nair@gmail.com", 
        testScore: 94,
        feeStatus: "PAID", 
        feeAmount: 38000,
        enrolledStatus: "ENROLLED",
        approvalDate: "2026-08-10",
        documentsVerified: true
    },
    { 
        id: "apv4", 
        applicationNo: "APP-2026-085", 
        studentName: "Dia Malhotra", 
        parentName: "Karan Malhotra", 
        gradeLevel: "Class 11", 
        section: "Section Science",
        rollNo: "2026-11S-024",
        phone: "+91 98765 22003", 
        email: "karan.m@gmail.com", 
        testScore: 79,
        feeStatus: "PAID", 
        feeAmount: 52000,
        enrolledStatus: "ENROLLED",
        approvalDate: "2026-08-11",
        documentsVerified: true
    },
    { 
        id: "apv5", 
        applicationNo: "APP-2026-088", 
        studentName: "Rohan Varma", 
        parentName: "Sanjay Varma", 
        gradeLevel: "Class 9", 
        section: "Unassigned",
        rollNo: "-",
        phone: "+91 98765 22009", 
        email: "sanjay.v@gmail.com", 
        testScore: 85,
        feeStatus: "PENDING", 
        feeAmount: 42000,
        enrolledStatus: "CONFIRMED_AWAITING_FEE",
        approvalDate: "2026-08-16",
        documentsVerified: true
    },
    { 
        id: "apv6", 
        applicationNo: "APP-2026-090", 
        studentName: "Pooja Sharma", 
        parentName: "Anil Sharma", 
        gradeLevel: "Class 12", 
        section: "Section Commerce",
        rollNo: "2026-12C-012",
        phone: "+91 98765 22012", 
        email: "anil.sharma@gmail.com", 
        testScore: 91,
        feeStatus: "PAID", 
        feeAmount: 54000,
        enrolledStatus: "ENROLLED",
        approvalDate: "2026-08-09",
        documentsVerified: true
    }
];

const GRADES = ["All Grades", "Class 1", "Class 9", "Class 10", "Class 11", "Class 12"];

const getStudentInitials = (fullName: string) => {
    const cleanName = fullName.replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, "").trim();
    const parts = cleanName.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-indigo-50 text-indigo-700 border-indigo-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const Approved = () => {
    const [approvedList, setApprovedList] = useState<ApprovedRecord[]>(INITIAL_APPROVED);
    const [search, setSearch] = useState("");
    const [selectedGrade, setSelectedGrade] = useState("All Grades");
    const [feeFilter, setFeeFilter] = useState<"ALL" | "PAID" | "PENDING">("ALL");
    const [statusFilter, setStatusFilter] = useState<"ALL" | "ENROLLED" | "AWAITING">("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Modal States
    const [enrolModalRecord, setEnrolModalRecord] = useState<ApprovedRecord | null>(null);
    const [selectedSection, setSelectedSection] = useState("Section A");
    const [assignedRollNo, setAssignedRollNo] = useState("");
    const [dossierRecord, setDossierRecord] = useState<ApprovedRecord | null>(null);

    // Filter Logic
    const filteredApproved = approvedList.filter(app => {
        const matchesSearch = 
            app.studentName.toLowerCase().includes(search.toLowerCase()) || 
            app.parentName.toLowerCase().includes(search.toLowerCase()) ||
            app.applicationNo.toLowerCase().includes(search.toLowerCase()) ||
            app.phone.includes(search);
        
        const matchesGrade = selectedGrade === "All Grades" || app.gradeLevel === selectedGrade;
        const matchesFee = feeFilter === "ALL" || app.feeStatus === feeFilter;
        const matchesStatus = 
            statusFilter === "ALL" || 
            (statusFilter === "ENROLLED" && app.enrolledStatus === "ENROLLED") ||
            (statusFilter === "AWAITING" && app.enrolledStatus === "CONFIRMED_AWAITING_FEE");

        return matchesSearch && matchesGrade && matchesFee && matchesStatus;
    });

    // KPI Summary Calculations
    const totalApproved = approvedList.length;
    const totalEnrolled = approvedList.filter(a => a.enrolledStatus === "ENROLLED").length;
    const totalFeePending = approvedList.filter(a => a.feeStatus === "PENDING").length;
    const totalRevenueCollected = approvedList
        .filter(a => a.feeStatus === "PAID")
        .reduce((sum, a) => sum + a.feeAmount, 0);

    const openEnrolModal = (app: ApprovedRecord) => {
        setEnrolModalRecord(app);
        const sectionLetter = "A";
        setSelectedSection(`Section ${sectionLetter}`);
        const gradeNum = app.gradeLevel.replace(/\D/g, "") || "01";
        const randomNum = Math.floor(10 + Math.random() * 80);
        setAssignedRollNo(`2026-${gradeNum.padStart(2, "0")}${sectionLetter}-${randomNum}`);
    };

    const handleConfirmEnrolment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!enrolModalRecord) return;

        setApprovedList(prev =>
            prev.map(app => {
                if (app.id === enrolModalRecord.id) {
                    return { 
                        ...app, 
                        feeStatus: "PAID", 
                        enrolledStatus: "ENROLLED",
                        section: selectedSection,
                        rollNo: assignedRollNo || `2026-ROLL-${Math.floor(100 + Math.random() * 900)}`
                    };
                }
                return app;
            })
        );
        toast.success(`Enrolment finalized for ${enrolModalRecord.studentName}! Roll No: ${assignedRollNo}`);
        setEnrolModalRecord(null);
    };

    const handleQuickFeeReminder = (app: ApprovedRecord) => {
        toast.success(`Fee notification & payment link dispatched via WhatsApp to ${app.parentName} (${app.phone})`);
    };

    const handleExportRoster = () => {
        toast.success("Approved admission roster exported to Excel (.xlsx)");
    };

    return (
        <div className="space-y-6 max-w-7xl w-full">
            {/* 1. Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Director / Admissions / Approved Admissions
            </div>

            {/* 2. Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Approved Admissions & Enrolment Registry</h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Track approved applicant cohorts, manage section and roll number allocations, verify fee receipts, and finalize active enrolment.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={handleExportRoster}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition cursor-pointer shadow-2xs"
                    >
                        <Download size={14} className="text-slate-500" />
                        <span>Export Enrolment Roster</span>
                    </button>
                    <button
                        onClick={() => toast.success("Batch fee clearance reminder broadcasted to all pending parents!")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-sm"
                    >
                        <Send size={14} />
                        <span>Broadcast Fee Links</span>
                    </button>
                </div>
            </div>

            {/* 3. Top KPI Summary Banners */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved Cohort</p>
                        <p className="text-2xl font-extrabold text-slate-900">{totalApproved}</p>
                        <p className="text-[11px] font-medium text-slate-400">Board Authorized</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                        <UserCheck size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Enrolments Confirmed</p>
                        <p className="text-2xl font-extrabold text-emerald-600">{totalEnrolled}</p>
                        <p className="text-[11px] font-medium text-emerald-700">Roll Numbers Assigned</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                        <CheckCircle2 size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Awaiting Fee Clearance</p>
                        <p className="text-2xl font-extrabold text-amber-600">{totalFeePending}</p>
                        <p className="text-[11px] font-medium text-amber-700">Pending Installment</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                        <Clock size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Admission Revenue</p>
                        <p className="text-2xl font-extrabold text-indigo-600">₹{(totalRevenueCollected / 1000).toFixed(1)}k</p>
                        <p className="text-[11px] font-medium text-indigo-700">Receipts Verified</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                        <GraduationCap size={22} />
                    </div>
                </div>
            </div>

            {/* 4. Filter and Search Bar */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    {/* Search Input */}
                    <div className="relative lg:col-span-4">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search student, parent, App ID or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition shadow-2xs"
                        />
                    </div>

                    {/* Grade Selector */}
                    <div className="lg:col-span-3">
                        <select
                            value={selectedGrade}
                            onChange={(e) => setSelectedGrade(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition shadow-2xs cursor-pointer"
                        >
                            {GRADES.map(g => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                    </div>

                    {/* Fee Filter Pills */}
                    <div className="lg:col-span-3 flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                        <button
                            onClick={() => setFeeFilter("ALL")}
                            className={`flex-1 py-1 text-center rounded-lg text-xxs font-bold transition cursor-pointer ${
                                feeFilter === "ALL" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            All Fees
                        </button>
                        <button
                            onClick={() => setFeeFilter("PAID")}
                            className={`flex-1 py-1 text-center rounded-lg text-xxs font-bold transition cursor-pointer ${
                                feeFilter === "PAID" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            Paid
                        </button>
                        <button
                            onClick={() => setFeeFilter("PENDING")}
                            className={`flex-1 py-1 text-center rounded-lg text-xxs font-bold transition cursor-pointer ${
                                feeFilter === "PENDING" ? "bg-amber-600 text-white" : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            Pending
                        </button>
                    </div>

                    {/* Counter and View Switcher */}
                    <div className="lg:col-span-2 flex items-center justify-end gap-2">
                        <span className="hidden sm:inline-block text-xs font-bold text-slate-700 bg-white px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                            {filteredApproved.length}
                        </span>
                        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "grid"
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900"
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
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                                title="Table Register View"
                            >
                                <List size={13} />
                                <span>Table</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Secondary Status Filter Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
                    <div className="flex items-center gap-2">
                        <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Enrolment Filter:</span>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => setStatusFilter("ALL")}
                                className={`px-2.5 py-1 rounded-lg text-xxs font-bold transition cursor-pointer ${
                                    statusFilter === "ALL" ? "bg-blue-600 text-white shadow-2xs" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                }`}
                            >
                                All Cohorts
                            </button>
                            <button
                                onClick={() => setStatusFilter("ENROLLED")}
                                className={`px-2.5 py-1 rounded-lg text-xxs font-bold transition cursor-pointer ${
                                    statusFilter === "ENROLLED" ? "bg-emerald-600 text-white shadow-2xs" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                }`}
                            >
                                Fully Enrolled ({approvedList.filter(a => a.enrolledStatus === "ENROLLED").length})
                            </button>
                            <button
                                onClick={() => setStatusFilter("AWAITING")}
                                className={`px-2.5 py-1 rounded-lg text-xxs font-bold transition cursor-pointer ${
                                    statusFilter === "AWAITING" ? "bg-amber-600 text-white shadow-2xs" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                }`}
                            >
                                Awaiting Fees ({approvedList.filter(a => a.enrolledStatus === "CONFIRMED_AWAITING_FEE").length})
                            </button>
                        </div>
                    </div>

                    {(search || selectedGrade !== "All Grades" || feeFilter !== "ALL" || statusFilter !== "ALL") && (
                        <button
                            onClick={() => {
                                setSearch("");
                                setSelectedGrade("All Grades");
                                setFeeFilter("ALL");
                                setStatusFilter("ALL");
                            }}
                            className="text-xxs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer underline"
                        >
                            Reset all filters
                        </button>
                    )}
                </div>
            </div>

            {/* 5. Approved Roster (Cards default, Table view option) */}
            {viewMode === "grid" ? (
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredApproved.map((app) => (
                        <div
                            key={app.id}
                            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                        >
                            <div>
                                {/* Header: Avatar, Name, App No & Enrolment Badge */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-xs border shrink-0 shadow-2xs ${getAvatarColor(app.studentName)}`}>
                                            {getStudentInitials(app.studentName)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                                {app.studentName}
                                            </h3>
                                            <p className="font-mono text-[11px] font-semibold text-slate-400">
                                                {app.applicationNo}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xxs font-bold border shrink-0 ${
                                        app.enrolledStatus === "ENROLLED"
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                            : "bg-amber-50 border-amber-200 text-amber-700"
                                    }`}>
                                        {app.enrolledStatus === "ENROLLED" ? (
                                            <>
                                                <CheckCircle2 size={10} />
                                                <span>Active Student</span>
                                            </>
                                        ) : (
                                            <>
                                                <Clock size={10} />
                                                <span>Awaiting Fees</span>
                                            </>
                                        )}
                                    </span>
                                </div>

                                {/* Grade, Section, Roll No metadata */}
                                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Class / Wing</span>
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-lg text-xxs">
                                                {app.gradeLevel}
                                            </span>
                                            {app.section && app.section !== "Unassigned" && (
                                                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg text-xxs border border-blue-100">
                                                    {app.section}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Roll Number</span>
                                        <span className="font-mono font-semibold text-slate-600 text-xs">
                                            {app.rollNo && app.rollNo !== "-" ? app.rollNo : "Not Assigned"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Parent Contact</span>
                                        <span className="font-semibold text-slate-700 text-xs truncate max-w-[170px]" title={`${app.parentName} (${app.phone})`}>
                                            {app.parentName}
                                        </span>
                                    </div>
                                </div>

                                {/* Fee & Test Score Hero Box */}
                                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-xxs font-bold uppercase tracking-wider text-slate-500">
                                            Entrance Score
                                        </span>
                                        <span className="font-black text-slate-800 text-xs">
                                            {app.testScore}%
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
                                        <span className="text-xxs font-bold text-slate-500">Admission Fee</span>
                                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xxs font-bold border ${
                                            app.feeStatus === "PAID"
                                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                : "bg-red-50 border-red-200 text-red-700"
                                        }`}>
                                            {app.feeStatus === "PAID" ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                                            <span>{app.feeStatus === "PAID" ? `Paid (₹${app.feeAmount.toLocaleString()})` : `Pending (₹${app.feeAmount.toLocaleString()})`}</span>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                                {app.enrolledStatus !== "ENROLLED" ? (
                                    <>
                                        <button
                                            onClick={() => openEnrolModal(app)}
                                            className="flex-1 rounded-xl flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-xs font-bold cursor-pointer transition shadow-2xs whitespace-nowrap"
                                        >
                                            <CheckSquare size={13} />
                                            <span>Assign Roll & Enrol</span>
                                        </button>
                                        <button
                                            onClick={() => handleQuickFeeReminder(app)}
                                            title="Send WhatsApp Fee Reminder"
                                            className="rounded-xl flex items-center justify-center bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 p-2 text-xs font-bold cursor-pointer transition"
                                        >
                                            <Send size={13} />
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setDossierRecord(app)}
                                        className="w-full rounded-xl flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 text-xs font-bold cursor-pointer transition whitespace-nowrap"
                                    >
                                        <FileText size={13} />
                                        <span>View Complete Dossier</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}

                    {filteredApproved.length === 0 && (
                        <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                            <AlertCircle size={36} className="mx-auto text-slate-300 mb-2" />
                            <p className="font-bold text-slate-700 text-sm">No approved student profiles match your filter</p>
                            <p className="text-xs text-slate-400 mt-1">Try broadening your search keywords or resetting active filters.</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                <th className="px-5 py-3.5">Student Profile</th>
                                <th className="px-5 py-3.5">Grade & Section</th>
                                <th className="px-5 py-3.5">Parent / Contact</th>
                                <th className="px-5 py-3.5">Test Score</th>
                                <th className="px-5 py-3.5">Fee Clearance</th>
                                <th className="px-5 py-3.5">Enrolment State</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                            {filteredApproved.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center text-slate-400">
                                        <AlertCircle size={36} className="mx-auto text-slate-300 mb-2" />
                                        <p className="font-bold text-slate-700 text-sm">No approved student profiles match your filter</p>
                                        <p className="text-xs text-slate-400 mt-1">Try broadening your search keywords or resetting active filters.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredApproved.map((app) => (
                                    <tr key={app.id} className="hover:bg-slate-50/70 transition">
                                        {/* Student Profile & Initial Avatar */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs border shrink-0 ${getAvatarColor(app.studentName)}`}>
                                                    {getStudentInitials(app.studentName)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-xs">{app.studentName}</p>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <span className="text-[10px] font-mono font-semibold text-slate-400">{app.applicationNo}</span>
                                                        {app.rollNo && app.rollNo !== "-" && (
                                                            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">
                                                                Roll: {app.rollNo}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Grade & Section */}
                                        <td className="px-5 py-4">
                                            <p className="font-bold text-slate-800">{app.gradeLevel}</p>
                                            <p className="text-xxs font-semibold text-slate-400 mt-0.5">
                                                {app.section || "Unallocated Section"}
                                            </p>
                                        </td>

                                        {/* Parent Contact */}
                                        <td className="px-5 py-4">
                                            <p className="font-bold text-slate-800">{app.parentName}</p>
                                            <div className="flex items-center gap-2 mt-0.5 text-xxs text-slate-500 font-medium">
                                                <span className="flex items-center gap-1"><Phone size={11} className="text-slate-400" /> {app.phone}</span>
                                            </div>
                                        </td>

                                        {/* Test Score */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full ${app.testScore >= 80 ? "bg-emerald-500" : "bg-blue-500"}`} 
                                                        style={{ width: `${app.testScore}%` }}
                                                    />
                                                </div>
                                                <span className="font-bold text-slate-800 text-xs">{app.testScore}%</span>
                                            </div>
                                        </td>

                                        {/* Fee Clearance */}
                                        <td className="px-5 py-4">
                                            <div className="space-y-0.5">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xxs font-bold border whitespace-nowrap ${
                                                    app.feeStatus === "PAID" 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                        : "bg-red-50 border-red-200 text-red-700"
                                                }`}>
                                                    {app.feeStatus === "PAID" ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                                                    <span>{app.feeStatus === "PAID" ? "PAID (₹" + app.feeAmount.toLocaleString() + ")" : "PENDING (₹" + app.feeAmount.toLocaleString() + ")"}</span>
                                                </span>
                                            </div>
                                        </td>

                                        {/* Enrolment State */}
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xxs font-bold border whitespace-nowrap ${
                                                app.enrolledStatus === "ENROLLED" 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                    : "bg-amber-50 border-amber-200 text-amber-700"
                                            }`}>
                                                {app.enrolledStatus === "ENROLLED" ? (
                                                    <>
                                                        <CheckCircle2 size={11} />
                                                        <span>Active Student</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock size={11} />
                                                        <span>Awaiting Fees</span>
                                                    </>
                                                )}
                                            </span>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {app.enrolledStatus !== "ENROLLED" ? (
                                                    <>
                                                        <button
                                                            onClick={() => openEnrolModal(app)}
                                                            className="rounded-xl flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xxs font-bold cursor-pointer transition shadow-2xs whitespace-nowrap"
                                                        >
                                                            <CheckSquare size={12} />
                                                            <span>Assign Roll & Enrol</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleQuickFeeReminder(app)}
                                                            title="Send WhatsApp Fee Reminder"
                                                            className="rounded-xl flex items-center justify-center bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 p-1.5 text-xxs font-bold cursor-pointer transition"
                                                        >
                                                            <Send size={12} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        onClick={() => setDossierRecord(app)}
                                                        className="rounded-xl flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 text-xxs font-bold cursor-pointer transition whitespace-nowrap"
                                                    >
                                                        <FileText size={12} />
                                                        <span>View Dossier</span>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

            {/* 6. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Director Admission Registry & Roll Allocation Protocol</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Approved candidates require clearance of admission fees prior to automatic roll number issuance and section mapping.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Assigned roll numbers follow the academic standard format: <span className="font-mono font-bold text-slate-700">2026-[Grade][Section]-[Roll]</span>.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Upon enrolment, student credentials are automatically generated for the Student Portal and Attendance Matrix.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Automated ERP Student Sync Gateway
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Realtime Sync Active
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Verify newly enrolled student entries across the active Student Master Register, Bus Transport allocations, and Library catalogs.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("All 184 enrolled student records synced across Finance, Transport & Academic modules!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Verify Master Student Sync</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 7. ENROLMENT & ROLL NO ALLOCATION MODAL */}
            {enrolModalRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">Finalize Enrolment & Assign Roll No</h3>
                                <p className="text-xs text-slate-500">Candidate: {enrolModalRecord.studentName} ({enrolModalRecord.gradeLevel})</p>
                            </div>
                            <button onClick={() => setEnrolModalRecord(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleConfirmEnrolment} className="space-y-4">
                            <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1.5 text-xs text-slate-700">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Parent Name:</span>
                                    <span className="font-bold text-slate-800">{enrolModalRecord.parentName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Application Number:</span>
                                    <span className="font-mono font-bold text-blue-700">{enrolModalRecord.applicationNo}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Admission Fee Due:</span>
                                    <span className="font-bold text-emerald-700">₹{enrolModalRecord.feeAmount.toLocaleString()} (Marked as Paid)</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Select Section *</label>
                                    <select
                                        value={selectedSection}
                                        onChange={(e) => {
                                            const sec = e.target.value;
                                            setSelectedSection(sec);
                                            const letter = sec.replace("Section ", "");
                                            const gradeNum = enrolModalRecord.gradeLevel.replace(/\D/g, "") || "01";
                                            const randomNum = Math.floor(10 + Math.random() * 80);
                                            setAssignedRollNo(`2026-${gradeNum.padStart(2, "0")}${letter}-${randomNum}`);
                                        }}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        <option value="Section A">Section A</option>
                                        <option value="Section B">Section B</option>
                                        <option value="Section C">Section C</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Generated Roll Number *</label>
                                    <input
                                        type="text"
                                        required
                                        value={assignedRollNo}
                                        onChange={(e) => setAssignedRollNo(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setEnrolModalRecord(null)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
                                >
                                    <CheckSquare size={14} />
                                    <span>Confirm Active Enrolment</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 8. STUDENT DOSSIER SUMMARY MODAL */}
            {dossierRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-xs border ${getAvatarColor(dossierRecord.studentName)}`}>
                                    {getStudentInitials(dossierRecord.studentName)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 text-base">{dossierRecord.studentName}</h3>
                                    <p className="text-xs text-slate-400 font-mono">{dossierRecord.applicationNo} • {dossierRecord.gradeLevel}</p>
                                </div>
                            </div>
                            <button onClick={() => setDossierRecord(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                <div>
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Roll Number</span>
                                    <span className="font-mono font-bold text-blue-700 text-sm">{dossierRecord.rollNo}</span>
                                </div>
                                <div>
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Section Mapping</span>
                                    <span className="font-bold text-slate-800 text-sm">{dossierRecord.section}</span>
                                </div>
                                <div>
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Guardian Name</span>
                                    <span className="font-bold text-slate-800">{dossierRecord.parentName}</span>
                                </div>
                                <div>
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Contact Phone</span>
                                    <span className="font-semibold text-slate-700 flex items-center gap-1"><Phone size={11} /> {dossierRecord.phone}</span>
                                </div>
                                <div>
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                                    <span className="font-semibold text-slate-700 flex items-center gap-1"><Mail size={11} /> {dossierRecord.email}</span>
                                </div>
                                <div>
                                    <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Entrance Merit</span>
                                    <span className="font-bold text-emerald-700">{dossierRecord.testScore}% (Passed)</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Verified Document Archive</span>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-[11px] flex items-center justify-center gap-1">
                                        <CheckCircle2 size={12} /> Birth Certificate
                                    </div>
                                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-[11px] flex items-center justify-center gap-1">
                                        <CheckCircle2 size={12} /> Transfer Cert
                                    </div>
                                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-[11px] flex items-center justify-center gap-1">
                                        <CheckCircle2 size={12} /> Past Marksheet
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
                            <button
                                onClick={() => setDossierRecord(null)}
                                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                            >
                                Close Dossier
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Approved;
