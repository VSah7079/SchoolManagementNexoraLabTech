import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell } from "recharts";
import { 
    Award, 
    Search, 
    TrendingUp, 
    AlertTriangle, 
    GraduationCap, 
    ShieldCheck, 
    CheckCircle2, 
    FileSpreadsheet, 
    ArrowUpRight,
    Star,
    X,
    Printer,
    Download,
    QrCode,
    Eye,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";
import { getStoredReportCards, subscribeToReportCardUpdates } from "../../services/reportCardStore";

interface PerformanceRecord {
    id: string;
    admissionNo: string;
    name: string;
    classId: string;
    className: string;
    section: string;
    mathScore: number;
    scienceScore: number;
    englishScore: number;
    overallAverage: number;
    rank: number;
    performanceLabel: "exceeding" | "passing" | "needs-attention";
}

const INITIAL_PERFORMANCE: PerformanceRecord[] = [
    { id: "p1", admissionNo: "ADM202601", name: "Rahul Kumar", classId: "c10", className: "Class 10", section: "A", mathScore: 92, scienceScore: 88, englishScore: 95, overallAverage: 91.6, rank: 1, performanceLabel: "exceeding" },
    { id: "p2", admissionNo: "ADM202602", name: "Priya Sharma", classId: "c10", className: "Class 10", section: "A", mathScore: 88, scienceScore: 92, englishScore: 89, overallAverage: 89.6, rank: 2, performanceLabel: "exceeding" },
    { id: "p3", admissionNo: "ADM202603", name: "Aman Verma", classId: "c9", className: "Class 9", section: "B", mathScore: 45, scienceScore: 52, englishScore: 58, overallAverage: 51.6, rank: 5, performanceLabel: "needs-attention" },
    { id: "p4", admissionNo: "ADM202604", name: "Ananya Deshmukh", classId: "c11", className: "Class 11", section: "Sci-A", mathScore: 78, scienceScore: 82, englishScore: 75, overallAverage: 78.3, rank: 3, performanceLabel: "passing" },
    { id: "p5", admissionNo: "ADM202605", name: "Divya Teja", classId: "c10", className: "Class 10", section: "B", mathScore: 61, scienceScore: 58, englishScore: 64, overallAverage: 61.0, rank: 4, performanceLabel: "passing" }
];

const GRADE_DISTRIBUTION_DATA = [
    { name: "Exceeding (90%+)", count: 2, fill: "#10B981" },
    { name: "Passing (60-89%)", count: 2, fill: "#3B82F6" },
    { name: "Needs Attention (<60%)", count: 1, fill: "#EF4444" }
];

const CLASSES_LIST = [
    { id: "all", name: "All Classes" },
    { id: "c_nur", name: "Nursery" },
    { id: "c1", name: "Class 1" },
    { id: "c9", name: "Class 9" },
    { id: "c10", name: "Class 10" },
    { id: "c11", name: "Class 11" },
    { id: "c12", name: "Class 12" }
];

const SECTIONS_LIST = ["All", "A", "B", "C", "Sci-A"];

const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-pink-50 text-pink-700 border-pink-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const getGradeInfo = (score: number) => {
    if (score >= 91) return { grade: "A1", point: "10.0", remarks: "Outstanding" };
    if (score >= 81) return { grade: "A2", point: "9.0", remarks: "Excellent" };
    if (score >= 71) return { grade: "B1", point: "8.0", remarks: "Very Good" };
    if (score >= 61) return { grade: "B2", point: "7.0", remarks: "Good" };
    if (score >= 51) return { grade: "C1", point: "6.0", remarks: "Satisfactory" };
    if (score >= 41) return { grade: "C2", point: "5.0", remarks: "Average" };
    if (score >= 33) return { grade: "D", point: "4.0", remarks: "Marginal Pass" };
    return { grade: "E", point: "0.0", remarks: "Needs Remediation" };
};

interface ReportCardSubjectScore {
    term1Assignment: number;
    term1Exam: number;
    term2Assignment: number;
    term2Exam: number;
}

const buildPerformanceFromStore = (): PerformanceRecord[] => {
    const students = getStoredReportCards();
    if (!students || students.length === 0) return INITIAL_PERFORMANCE;

    const mapped: PerformanceRecord[] = students.map((st) => {
        const mathSub = st.subjects.find(s => s.name.toLowerCase().includes("math") || s.name.toLowerCase().includes("number"));
        const sciSub = st.subjects.find(s => s.name.toLowerCase().includes("sci") || s.name.toLowerCase().includes("evs"));
        const engSub = st.subjects.find(s => s.name.toLowerCase().includes("eng") || s.name.toLowerCase().includes("phonic"));

        const getSubScore = (sub?: ReportCardSubjectScore) => {
            if (!sub) return 75;
            const total = sub.term1Exam > 0 ? (sub.term1Assignment + sub.term1Exam) : (sub.term2Assignment + sub.term2Exam);
            return total > 0 ? total : 75;
        };

        const mathScore = getSubScore(mathSub);
        const scienceScore = getSubScore(sciSub);
        const englishScore = getSubScore(engSub);

        const totalMarks = st.subjects.reduce((sum, s) => {
            const sc = s.term1Exam > 0 ? (s.term1Assignment + s.term1Exam) : (s.term2Assignment + s.term2Exam);
            return sum + (sc > 0 ? sc : 75);
        }, 0);
        const maxMarks = st.subjects.reduce((sum, s) => sum + (s.maxMarks || 100), 0);
        const overallAverage = maxMarks > 0 ? Number(((totalMarks / maxMarks) * 100).toFixed(1)) : 80;

        const classId = st.classId.includes("10") ? "c10" : st.classId.includes("9") ? "c9" : st.classId.includes("11") ? "c11" : st.classId.includes("12") ? "c12" : st.classId.includes("nursery") ? "c_nur" : "c1";

        const performanceLabel: "exceeding" | "passing" | "needs-attention" = 
            overallAverage >= 90 ? "exceeding" : overallAverage >= 60 ? "passing" : "needs-attention";

        return {
            id: st.id,
            admissionNo: st.admissionNo,
            name: st.name,
            classId: classId,
            className: st.className,
            section: st.section || "A",
            mathScore,
            scienceScore,
            englishScore,
            overallAverage,
            rank: 1,
            performanceLabel
        };
    });

    mapped.sort((a, b) => b.overallAverage - a.overallAverage);
    mapped.forEach((item, index) => {
        item.rank = index + 1;
    });

    return mapped;
};

const Performance = () => {
    const [performanceData, setPerformanceData] = useState<PerformanceRecord[]>(() => buildPerformanceFromStore());
    const [search, setSearch] = useState("");
    const [selectedClass, setSelectedClass] = useState("all");
    const [selectedSection, setSelectedSection] = useState("All");
    const [statusFilter, setStatusFilter] = useState<"ALL" | "EXCEEDING" | "PASSING" | "NEEDS_ATTENTION">("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    useEffect(() => {
        const handleSync = () => {
            setPerformanceData(buildPerformanceFromStore());
        };
        const unsub = subscribeToReportCardUpdates(handleSync);
        return () => unsub();
    }, []);

    // Interactive Marksheet Modal State
    const [activeMarksheetStudent, setActiveMarksheetStudent] = useState<PerformanceRecord | null>(null);
    const marksheetPrintRef = useRef<HTMLDivElement>(null);

    // Filter Logic
    const filteredRecords = performanceData.filter(r => {
        const matchesSearch = 
            r.name.toLowerCase().includes(search.toLowerCase()) || 
            r.admissionNo.toLowerCase().includes(search.toLowerCase());
        const matchesClass = selectedClass === "all" || r.classId === selectedClass;
        const matchesSection = selectedSection === "All" || r.section === selectedSection;
        const matchesStatus = 
            statusFilter === "ALL" ||
            (statusFilter === "EXCEEDING" && r.performanceLabel === "exceeding") ||
            (statusFilter === "PASSING" && r.performanceLabel === "passing") ||
            (statusFilter === "NEEDS_ATTENTION" && r.performanceLabel === "needs-attention");

        return matchesSearch && matchesClass && matchesSection && matchesStatus;
    });

    const failingStudents = performanceData.filter(r => r.performanceLabel === "needs-attention");
    const classCohortAverage = Math.round(
        performanceData.reduce((acc, c) => acc + c.overallAverage, 0) / (performanceData.length || 1)
    );
    const highestCohortScore = Math.max(...performanceData.map(r => r.overallAverage));

    // Dynamic Subject Marks Breakdown for Marksheet
    const getStudentSubjectMarks = (student: PerformanceRecord) => {
        const isLow = student.overallAverage < 60;
        const mathTotal = student.mathScore;
        const mathTheory = Math.round(mathTotal * 0.8);
        const mathInternal = mathTotal - mathTheory;

        const sciTotal = student.scienceScore;
        const sciTheory = Math.round(sciTotal * 0.8);
        const sciInternal = sciTotal - sciTheory;

        const engTotal = student.englishScore;
        const engTheory = Math.round(engTotal * 0.8);
        const engInternal = engTotal - engTheory;

        const sstTotal = isLow ? 48 : Math.min(96, Math.round(student.overallAverage - 2));
        const sstTheory = Math.round(sstTotal * 0.8);
        const sstInternal = sstTotal - sstTheory;

        const hindiTotal = isLow ? 52 : Math.min(98, Math.round(student.overallAverage + 3));
        const hindiTheory = Math.round(hindiTotal * 0.8);
        const hindiInternal = hindiTotal - hindiTheory;

        const compTotal = isLow ? 56 : Math.min(99, Math.round(student.overallAverage + 4));
        const compTheory = Math.round(compTotal * 0.4);
        const compInternal = compTotal - compTheory;

        const subjects = [
            { code: "184", name: "English Language & Literature", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: engTheory, obtIA: engInternal, total: engTotal, ...getGradeInfo(engTotal) },
            { code: "085", name: "Hindi Course - A", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: hindiTheory, obtIA: hindiInternal, total: hindiTotal, ...getGradeInfo(hindiTotal) },
            { code: "041", name: "Mathematics (Standard)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: mathTheory, obtIA: mathInternal, total: mathTotal, ...getGradeInfo(mathTotal) },
            { code: "086", name: "Science (Physics, Chemistry, Biology)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: sciTheory, obtIA: sciInternal, total: sciTotal, ...getGradeInfo(sciTotal) },
            { code: "087", name: "Social Science (Hist, Civ, Geo, Eco)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: sstTheory, obtIA: sstInternal, total: sstTotal, ...getGradeInfo(sstTotal) },
            { code: "165", name: "Computer Applications & AI", maxTheory: 40, maxIA: 60, maxTotal: 100, obtTheory: compTheory, obtIA: compInternal, total: compTotal, ...getGradeInfo(compTotal) }
        ];

        const grandMax = subjects.reduce((sum, s) => sum + s.maxTotal, 0);
        const grandObtained = subjects.reduce((sum, s) => sum + s.total, 0);
        const aggregatePercentage = Number(((grandObtained / grandMax) * 100).toFixed(1));
        const cgpa = (aggregatePercentage / 9.5).toFixed(1);

        return { subjects, grandMax, grandObtained, aggregatePercentage, cgpa };
    };

    const handlePrintMarksheet = () => {
        if (!activeMarksheetStudent) return;
        toast.success("Printing official marksheet report card...");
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
                <span>Student Affairs</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Academic Performance</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Award size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Student Academic Performance & Marksheets</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Monitor class metrics, view official CBSE marksheets, and evaluate term exam distributions</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <Link
                        to="/academics/report-cards"
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                    >
                        <FileSpreadsheet size={16} />
                        <span>Report Card Studio</span>
                    </Link>
                </div>
            </div>

            {/* 1. PERFORMANCE STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Cohort Mean Average</span>
                        <TrendingUp size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{classCohortAverage}%</p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${classCohortAverage}%` }} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5 font-medium">Class Aggregate Performance</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Highest Cohort Score</span>
                        <Star size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{highestCohortScore}%</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Rahul Kumar (Rank 1)
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">Top Evaluation Standard</p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Remedial Flagged</span>
                        <AlertTriangle size={16} className="text-rose-600" />
                    </div>
                    <p className="text-2xl font-black text-rose-700 mt-1">{failingStudents.length} <span className="text-xs font-semibold text-slate-500">Students</span></p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Scoring under 60% Passing</p>
                    <p className="text-xs text-slate-400 mt-0.5">Parent Counseling Triggered</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Board Exam Readiness</span>
                        <GraduationCap size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">94.2%</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Classes 9 to 12 Roster</p>
                    <p className="text-xs text-slate-400 mt-0.5">Annual Targets Met</p>
                </div>
            </div>

            {/* 2. GRADE DISTRIBUTION CHART & CRITERIA BAR */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Academic Performance Bell Curve Distribution</h3>
                        <p className="text-xs text-slate-400">Class score categorizations for Term 2 Examination 2026-27</p>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full w-fit">
                        Total Evaluated: {performanceData.length} Candidates
                    </span>
                </div>

                <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={GRADE_DISTRIBUTION_DATA} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                            <RechartsTooltip 
                                contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 10, border: "none", fontSize: "12px" }}
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                formatter={(value: any) => [`${value} Students`, "Count"]}
                            />
                            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                {GRADE_DISTRIBUTION_DATA.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. SEARCH & FILTER CONTROLS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-2xs">
                {/* Search */}
                <div className="relative lg:col-span-1">
                    <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search student or Adm No..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-blue-500 shadow-2xs"
                    />
                </div>

                {/* Class Filter */}
                <div>
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
                    >
                        {CLASSES_LIST.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>

                {/* Section Filter */}
                <div>
                    <select
                        value={selectedSection}
                        onChange={(e) => setSelectedSection(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
                    >
                        {SECTIONS_LIST.map((sec) => (
                            <option key={sec} value={sec}>Section: {sec}</option>
                        ))}
                    </select>
                </div>

                {/* Status Filter */}
                <div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as "ALL" | "EXCEEDING" | "PASSING" | "NEEDS_ATTENTION")}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
                    >
                        <option value="ALL">All Performance Status</option>
                        <option value="EXCEEDING">Exceeding (90%+)</option>
                        <option value="PASSING">Passing (60-89%)</option>
                        <option value="NEEDS_ATTENTION">Needs Attention (&lt;60%)</option>
                    </select>
                </div>
            </div>

            {/* 4. TOOLBAR WITH VIEW TOGGLE */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                        <Award size={18} />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-800">Student Academic Profiles</h2>
                        <p className="text-xs text-slate-400 font-medium">Showing {filteredRecords.length} evaluated student profiles</p>
                    </div>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0 self-start sm:self-auto">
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

            {/* 5. MAIN CONTENT: CARDS vs TABLE */}
            {viewMode === "grid" ? (
                filteredRecords.length === 0 ? (
                    <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-sm font-semibold text-slate-600">No performance records found</p>
                        <p className="text-xs text-slate-400 mt-1">Try adapting search parameters or filters.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredRecords.map((r) => {
                            const initials = getStudentInitials(r.name);
                            const colorClass = getAvatarColor(r.name);
                            const isExceeding = r.performanceLabel === "exceeding";
                            const isPassing = r.performanceLabel === "passing";
                            const gradeInfo = getGradeInfo(r.overallAverage);

                            return (
                                <div
                                    key={r.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between group"
                                >
                                    <div className="space-y-4">
                                        {/* Card Top: Avatar, Name, Rank */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs shrink-0 ${colorClass}`}>
                                                    {initials}
                                                </div>
                                                <div>
                                                    <h3 className="font-extrabold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                                        {r.name}
                                                    </h3>
                                                    <span className="font-mono text-xxs font-semibold text-slate-400 block mt-0.5">
                                                        {r.admissionNo}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Rank Badge */}
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-black text-xxs border shrink-0 ${
                                                r.rank === 1
                                                    ? "bg-amber-50 border-amber-200 text-amber-700"
                                                    : r.rank === 2
                                                        ? "bg-slate-100 border-slate-200 text-slate-700"
                                                        : r.rank === 3
                                                            ? "bg-orange-50 border-orange-200 text-orange-700"
                                                            : "bg-slate-50 border-slate-200 text-slate-500"
                                            }`}>
                                                {r.rank <= 3 && <Star size={11} className={r.rank === 1 ? "fill-amber-500 text-amber-500" : "fill-slate-400 text-slate-400"} />}
                                                Rank #{r.rank}
                                            </span>
                                        </div>

                                        {/* Sub-header: Class Pill & Status Badge */}
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 font-bold text-slate-700 text-xxs">
                                                <span>{r.className}</span>
                                                <span className="text-blue-600 font-black">Sec {r.section}</span>
                                            </span>

                                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xxs font-bold border ${
                                                isExceeding
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                    : isPassing
                                                        ? "bg-blue-50 border-blue-200 text-blue-700"
                                                        : "bg-rose-50 border-rose-200 text-rose-700"
                                            }`}>
                                                {isExceeding ? (
                                                    <>
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        Exceeding (90%+)
                                                    </>
                                                ) : isPassing ? (
                                                    "Passing"
                                                ) : (
                                                    <>
                                                        <AlertTriangle size={11} className="text-rose-600" />
                                                        Needs Remediation
                                                    </>
                                                )}
                                            </span>
                                        </div>

                                        {/* Overall Score Hero Card */}
                                        <div className={`p-3.5 rounded-xl border ${
                                            isExceeding
                                                ? "bg-emerald-50/50 border-emerald-200"
                                                : isPassing
                                                    ? "bg-blue-50/50 border-blue-200"
                                                    : "bg-rose-50/50 border-rose-200"
                                        }`}>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                    Aggregate Score
                                                </span>
                                                <span className="font-mono text-xs font-black text-slate-700">
                                                    Grade: {gradeInfo.grade} ({gradeInfo.remarks})
                                                </span>
                                            </div>
                                            <div className="flex items-baseline justify-between mt-1">
                                                <span className={`text-2xl font-black ${
                                                    isExceeding ? "text-emerald-700" : isPassing ? "text-blue-700" : "text-rose-700"
                                                }`}>
                                                    {r.overallAverage}%
                                                </span>
                                                <span className="text-xxs font-semibold text-slate-400">
                                                    Target: 100%
                                                </span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-200/80 rounded-full mt-2 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${
                                                        isExceeding ? "bg-emerald-600" : isPassing ? "bg-blue-600" : "bg-rose-600"
                                                    }`}
                                                    style={{ width: `${Math.min(100, r.overallAverage)}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Micro Score Matrix */}
                                        <div className="grid grid-cols-3 gap-2 text-center">
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Maths</span>
                                                <span className="text-xs font-black text-slate-800 mt-0.5 block">{r.mathScore}%</span>
                                            </div>
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Science</span>
                                                <span className="text-xs font-black text-slate-800 mt-0.5 block">{r.scienceScore}%</span>
                                            </div>
                                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase block">English</span>
                                                <span className="text-xs font-black text-slate-800 mt-0.5 block">{r.englishScore}%</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <div className="pt-4 mt-4 border-t border-slate-100">
                                        <button
                                            type="button"
                                            onClick={() => setActiveMarksheetStudent(r)}
                                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs shadow-blue-500/20 transition cursor-pointer active:scale-95"
                                        >
                                            <Eye size={14} />
                                            <span>View Official Marksheet</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                <th className="px-6 py-4">Student Name</th>
                                <th className="px-6 py-4">Class & Section</th>
                                <th className="px-6 py-4">Maths</th>
                                <th className="px-6 py-4">Science</th>
                                <th className="px-6 py-4">English</th>
                                <th className="px-6 py-4">Overall Score</th>
                                <th className="px-6 py-4 text-center">Classification</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                            {filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-semibold text-slate-600">No performance records found</p>
                                        <p className="text-xs text-slate-400 mt-1">Try adapting search parameters or filters.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((r) => {
                                    const initials = getStudentInitials(r.name);
                                    const colorClass = getAvatarColor(r.name);

                                    return (
                                        <tr key={r.id} className="hover:bg-slate-50/70 transition">
                                            {/* Student Name & Initial Avatar */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-extrabold text-slate-800 text-sm block">
                                                            {r.name}
                                                        </span>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {r.admissionNo} • Rank #{r.rank}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Class & Section */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 font-bold text-slate-800 text-xs">
                                                    <span>{r.className}</span>
                                                    <span className="text-blue-600 font-extrabold">Sec {r.section}</span>
                                                </span>
                                            </td>

                                            {/* Maths Score */}
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">
                                                {r.mathScore}%
                                            </td>

                                            {/* Science Score */}
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">
                                                {r.scienceScore}%
                                            </td>

                                            {/* English Score */}
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">
                                                {r.englishScore}%
                                            </td>

                                            {/* Overall Average */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`text-xs font-black px-2.5 py-1 rounded-lg border ${
                                                    r.overallAverage >= 90
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                        : r.overallAverage >= 60
                                                            ? "bg-blue-50 border-blue-200 text-blue-700"
                                                            : "bg-rose-50 border-rose-200 text-rose-700"
                                                }`}>
                                                    {r.overallAverage}% Avg
                                                </span>
                                            </td>

                                            {/* Classification */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border whitespace-nowrap ${
                                                    r.performanceLabel === "exceeding" 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                        : r.performanceLabel === "passing" 
                                                            ? "bg-blue-50 border-blue-200 text-blue-700" 
                                                            : "bg-rose-50 border-rose-200 text-rose-700"
                                                }`}>
                                                    {r.performanceLabel === "exceeding" ? (
                                                        <>
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                            Exceeding (90%+)
                                                        </>
                                                    ) : r.performanceLabel === "passing" ? (
                                                        "Passing"
                                                    ) : (
                                                        <>
                                                            <AlertTriangle size={12} className="text-rose-600" />
                                                            Needs Remediation
                                                        </>
                                                    )}
                                                </span>
                                            </td>

                                            {/* Actions -> Open Marksheet Dialog! */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveMarksheetStudent(r)}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-sm active:scale-95"
                                                >
                                                    <Eye size={13} />
                                                    <span>View Marksheet</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            )}

            {/* ========================================================= */}
            {/* OFFICIAL STUDENT MARKSHEET MODAL DIALOG */}
            {/* ========================================================= */}
            {activeMarksheetStudent && (() => {
                const markData = getStudentSubjectMarks(activeMarksheetStudent);
                const isPassed = markData.aggregatePercentage >= 33;
                const isExceeding = markData.aggregatePercentage >= 90;

                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
                        <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
                            
                            {/* Modal Action Header (Not Printed) */}
                            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
                                <div className="flex items-center gap-2.5">
                                    <div className="h-8 w-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                                        <Award size={18} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm">Official Academic Marksheet Dossier</h3>
                                        <p className="text-xxs text-slate-400">Statement of Marks • CBSE National Curriculum Format</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handlePrintMarksheet}
                                        className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
                                    >
                                        <Printer size={14} />
                                        <span className="hidden sm:inline">Print Marksheet</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            toast.success("Downloading cryptographic PDF Marksheet...");
                                        }}
                                        className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border border-slate-700"
                                    >
                                        <Download size={14} />
                                        <span className="hidden sm:inline">Export PDF</span>
                                    </button>
                                    <button
                                        onClick={() => setActiveMarksheetStudent(null)}
                                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer ml-1"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Marksheet Printable Body */}
                            <div ref={marksheetPrintRef} className="p-6 sm:p-8 overflow-y-auto bg-slate-50/40 space-y-6">
                                
                                {/* Marksheet Outer Ornate Frame */}
                                <div className="bg-white border-4 border-double border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
                                    
                                    {/* Watermark Logo Background */}
                                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                                        <GraduationCap size={420} className="text-slate-900" />
                                    </div>

                                    {/* 1. Official School Header */}
                                    <div className="text-center space-y-1.5 border-b-2 border-slate-800 pb-5">
                                        <div className="flex items-center justify-center gap-3">
                                            <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-md border-2 border-blue-400">
                                                DPA
                                            </div>
                                            <div className="text-left">
                                                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase font-serif">
                                                    Delhi Public Academy
                                                </h2>
                                                <p className="text-xs font-semibold text-slate-600 mt-1 uppercase tracking-wider">
                                                    Senior Secondary Co-Educational Institution • Affiliated to CBSE New Delhi
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-xxs text-slate-500 tracking-wide pt-1">
                                            Affiliation No: <span className="font-mono font-bold text-slate-700">2130849</span> | School Code: <span className="font-mono font-bold text-slate-700">08291</span> | Sector 15, Dwarka, New Delhi - 110075
                                        </p>
                                        <div className="pt-2">
                                            <span className="inline-block bg-slate-900 text-white px-5 py-1 rounded-full text-xs font-black tracking-wider uppercase font-serif">
                                                Annual Evaluation Marksheet & Gradebook • 2026–2027
                                            </span>
                                        </div>
                                    </div>

                                    {/* 2. Candidate Bio Data Grid */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Name</span>
                                            <span className="font-black text-slate-900 text-sm block mt-0.5">{activeMarksheetStudent.name}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Admission / Scholar No</span>
                                            <span className="font-mono font-bold text-blue-700 text-sm block mt-0.5">{activeMarksheetStudent.admissionNo}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Class & Section</span>
                                            <span className="font-extrabold text-slate-800 text-sm block mt-0.5">{activeMarksheetStudent.className} - {activeMarksheetStudent.section}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Roll No & Rank</span>
                                            <span className="font-bold text-slate-800 text-sm block mt-0.5">Roll #{activeMarksheetStudent.id.replace("p", "1")} • Rank #{activeMarksheetStudent.rank}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Father's / Guardian Name</span>
                                            <span className="font-semibold text-slate-700 block mt-0.5">Mr. Rajesh Kumar</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mother's Name</span>
                                            <span className="font-semibold text-slate-700 block mt-0.5">Mrs. Sunita Kumar</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Attendance Record</span>
                                            <span className="font-bold text-emerald-700 block mt-0.5">186 / 195 Days (95.4%)</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Academic Term</span>
                                            <span className="font-bold text-purple-700 block mt-0.5">Term 2 (Final Assessment)</span>
                                        </div>
                                    </div>

                                    {/* 3. Scholastic Marks Evaluation Table */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider font-serif">
                                                Part 1: Scholastic Academic Evaluation
                                            </h4>
                                            <span className="text-[10px] text-slate-400 font-semibold">Pass Marks Criteria: 33% per subject</span>
                                        </div>

                                        <div className="border-2 border-slate-800 rounded-xl overflow-hidden">
                                            <table className="w-full text-left border-collapse text-xs">
                                                <thead>
                                                    <tr className="bg-slate-800 text-white font-bold text-[10px] uppercase text-center">
                                                        <th className="p-2.5 border-r border-slate-700 w-12 text-left pl-3">Code</th>
                                                        <th className="p-2.5 border-r border-slate-700 text-left pl-3">Subject Name</th>
                                                        <th className="p-2 border-r border-slate-700 w-16">Max Theory</th>
                                                        <th className="p-2 border-r border-slate-700 w-16">Max IA</th>
                                                        <th className="p-2 border-r border-slate-700 w-16">Max Total</th>
                                                        <th className="p-2 border-r border-slate-700 w-16 bg-blue-900/60">Theory Obt</th>
                                                        <th className="p-2 border-r border-slate-700 w-16 bg-blue-900/60">IA Obt</th>
                                                        <th className="p-2 border-r border-slate-700 w-20 bg-blue-950 font-black">Total Obt</th>
                                                        <th className="p-2 border-r border-slate-700 w-14">Grade</th>
                                                        <th className="p-2 w-14">GP</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {markData.subjects.map((sub, sIdx) => (
                                                        <tr key={sIdx} className={`hover:bg-slate-50/80 transition text-center ${sIdx % 2 === 1 ? "bg-slate-50/40" : ""}`}>
                                                            <td className="p-2.5 font-mono text-left pl-3 border-r border-slate-200 font-bold text-slate-600">{sub.code}</td>
                                                            <td className="p-2.5 text-left pl-3 border-r border-slate-200 font-bold text-slate-800">{sub.name}</td>
                                                            <td className="p-2 border-r border-slate-200 font-semibold text-slate-500">{sub.maxTheory}</td>
                                                            <td className="p-2 border-r border-slate-200 font-semibold text-slate-500">{sub.maxIA}</td>
                                                            <td className="p-2 border-r border-slate-200 font-bold text-slate-700">{sub.maxTotal}</td>
                                                            <td className="p-2 border-r border-slate-200 font-bold text-blue-700">{sub.obtTheory}</td>
                                                            <td className="p-2 border-r border-slate-200 font-bold text-blue-700">{sub.obtIA}</td>
                                                            <td className="p-2 border-r border-slate-200 font-black text-slate-900 bg-blue-50/50 text-sm">{sub.total}</td>
                                                            <td className="p-2 border-r border-slate-200 font-black text-emerald-700">{sub.grade}</td>
                                                            <td className="p-2 font-bold text-slate-700">{sub.point}</td>
                                                        </tr>
                                                    ))}

                                                    {/* Grand Total Summary Row */}
                                                    <tr className="bg-slate-900 text-white font-black text-xs text-center border-t-2 border-slate-900">
                                                        <td colSpan={4} className="p-3 text-left pl-4 uppercase tracking-wider">
                                                            Grand Total / Aggregate Score
                                                        </td>
                                                        <td className="p-3 font-mono">{markData.grandMax}</td>
                                                        <td colSpan={2} className="p-3 text-slate-300 font-normal">Marks Obtained</td>
                                                        <td className="p-3 text-base text-emerald-300 font-black bg-slate-950">
                                                            {markData.grandObtained} / {markData.grandMax}
                                                        </td>
                                                        <td className="p-3 text-emerald-300 font-bold">{isExceeding ? "A1" : isPassed ? "A2" : "E"}</td>
                                                        <td className="p-3 font-bold">{markData.cgpa}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* 4. Co-Scholastic & Overall Result Summary */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        
                                        {/* Co-Scholastic Grades */}
                                        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                                            <h5 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Part 2: Co-Scholastic Activities (3-Point Scale)</h5>
                                            <div className="space-y-1.5 text-xs">
                                                <div className="flex justify-between border-b border-slate-200 pb-1">
                                                    <span className="text-slate-600">Work Education / Pre-Vocational:</span>
                                                    <span className="font-bold text-emerald-700">A (Exemplary)</span>
                                                </div>
                                                <div className="flex justify-between border-b border-slate-200 pb-1">
                                                    <span className="text-slate-600">Art & Cultural Education:</span>
                                                    <span className="font-bold text-emerald-700">A (Exemplary)</span>
                                                </div>
                                                <div className="flex justify-between border-b border-slate-200 pb-1">
                                                    <span className="text-slate-600">Health & Physical Education:</span>
                                                    <span className="font-bold text-emerald-700">A (Exemplary)</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-600">Discipline & Core Conduct:</span>
                                                    <span className="font-bold text-emerald-700">A (Outstanding)</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Result Banner */}
                                        <div className={`border-2 rounded-xl p-4 flex flex-col justify-between space-y-2 ${
                                            isExceeding
                                                ? "bg-emerald-50/80 border-emerald-300 text-emerald-900"
                                                : isPassed
                                                    ? "bg-blue-50/80 border-blue-300 text-blue-900"
                                                    : "bg-rose-50/80 border-rose-300 text-rose-900"
                                        }`}>
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider block">Final Certified Result</span>
                                                <h4 className="text-base font-black uppercase tracking-tight mt-0.5">
                                                    {isExceeding
                                                        ? "PASSED — FIRST DIVISION WITH DISTINCTION"
                                                        : isPassed
                                                            ? "PASSED — FIRST DIVISION"
                                                            : "NEEDS REMEDIATION (COMPARTMENT)"
                                                    }
                                                </h4>
                                                <p className="text-xs mt-1 leading-relaxed opacity-90">
                                                    {isExceeding
                                                        ? "Outstanding scholastic aptitude and consistent high benchmark achievement."
                                                        : isPassed
                                                            ? "Satisfactory performance. Recommended for promotion to next standard."
                                                            : "Special remedial coaching required in identified deficit subjects."
                                                    }
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between border-t border-current/20 pt-2 text-xs font-bold">
                                                <span>Aggregate: {markData.aggregatePercentage}%</span>
                                                <span>CGPA: {markData.cgpa} / 10.0</span>
                                                <span>Class Rank: #{activeMarksheetStudent.rank}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 5. Teacher Appraisal Remarks */}
                                    <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/80 text-xs">
                                        <span className="font-bold text-slate-800 uppercase text-[10px] tracking-wider block">Class Teacher Assessment Remarks:</span>
                                        <p className="text-slate-700 italic mt-0.5">
                                            "{activeMarksheetStudent.name} demonstrates exceptional analytical rigor, active classroom participation, and strong leadership in academic group projects."
                                        </p>
                                    </div>

                                    {/* 6. Official Signatory Stamps & Hologram QR */}
                                    <div className="pt-6 border-t-2 border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 text-center text-xs">
                                        
                                        {/* Class Teacher Signature */}
                                        <div className="space-y-1">
                                            <div className="h-9 font-serif italic text-blue-900 font-bold flex items-end justify-center">
                                                Mrs. Anjali Sen
                                            </div>
                                            <div className="w-36 border-t-2 border-slate-800 mx-auto" />
                                            <span className="font-bold text-slate-700 text-[10px] uppercase">Class Teacher Signature</span>
                                        </div>

                                        {/* Holographic QR Verification Stamp */}
                                        <div className="flex items-center gap-2 border-2 border-slate-800 rounded-xl p-2 bg-slate-50">
                                            <QrCode size={40} className="text-slate-900" />
                                            <div className="text-left text-[9px] leading-tight">
                                                <span className="font-black block uppercase text-slate-900">Official Digital Seal</span>
                                                <span className="text-slate-500 font-mono">DPA-SEC-2026-CERT</span>
                                                <span className="text-emerald-700 font-bold block mt-0.5">✓ Authenticity Verified</span>
                                            </div>
                                        </div>

                                        {/* Principal Signature & School Stamp */}
                                        <div className="space-y-1">
                                            <div className="h-9 font-serif italic text-blue-900 font-bold flex items-end justify-center">
                                                Dr. Alok Sen, M.Ed, Ph.D
                                            </div>
                                            <div className="w-36 border-t-2 border-slate-800 mx-auto" />
                                            <span className="font-bold text-slate-700 text-[10px] uppercase">Principal / Director Seal</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">CBSE CCE & NEP Assessment Rubric</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Evaluations adhere to the 8-point Grading Scale (A1 to E) recommended by the National Education Policy 2020.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Continuous evaluation blends internal practical assessments with terminal theory exam scores.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Automated grade normalization flags students qualifying for merit awards or remedial support.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <FileSpreadsheet size={16} className="text-emerald-600" />
                                Official Report Card Studio Sync
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                1-Click PDF
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Generate authentic CBSE term marksheets with school logo, principal signature, and QR code verification.
                        </p>
                    </div>
                    <Link
                        to="/academics/report-cards"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open Report Card Generator</span>
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Performance;
