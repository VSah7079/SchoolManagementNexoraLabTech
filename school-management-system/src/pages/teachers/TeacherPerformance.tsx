import { useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell } from "recharts";
import { 
    Award, 
    Search, 
    Star, 
    AlertTriangle, 
    TrendingUp, 
    ShieldCheck, 
    GraduationCap, 
    CheckCircle2,
    Eye,
    X,
    Sparkles,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface TeacherPerformanceRecord {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    wing: string;
    subject: string;
    classCohort: string;
    syllabusCompletionRate: number;
    feedbackRating: number; // Max 5.0
    studentClassAverage: number; // Max 100%
    status: "excellent" | "satisfactory" | "needs-improvement";
    topSkill: string;
}

const INITIAL_PERFORMANCE: TeacherPerformanceRecord[] = [
    { 
        id: "tp1", 
        employeeId: "EMP202101", 
        name: "Mr. Rajesh Sharma", 
        department: "Mathematics", 
        wing: "Secondary Wing", 
        subject: "Pure Mathematics", 
        classCohort: "Class 10-A", 
        syllabusCompletionRate: 95, 
        feedbackRating: 4.9, 
        studentClassAverage: 91.6, 
        status: "excellent",
        topSkill: "Olympiad & Board Problem Solving"
    },
    { 
        id: "tp2", 
        employeeId: "EMP202203", 
        name: "Ms. Priya Sharma", 
        department: "English", 
        wing: "Secondary Wing", 
        subject: "English Literature", 
        classCohort: "Class 10-B", 
        syllabusCompletionRate: 90, 
        feedbackRating: 4.7, 
        studentClassAverage: 84.2, 
        status: "excellent",
        topSkill: "Debate Coaching & Critical Writing"
    },
    { 
        id: "tp3", 
        employeeId: "EMP201905", 
        name: "Dr. Vikram Kumar", 
        department: "Physics", 
        wing: "Sr. Secondary", 
        subject: "Physics & Astronomy", 
        classCohort: "Class 11-Sci", 
        syllabusCompletionRate: 78, 
        feedbackRating: 4.2, 
        studentClassAverage: 76.5, 
        status: "satisfactory",
        topSkill: "Hands-on Practical Demonstrations"
    },
    { 
        id: "tp4", 
        employeeId: "EMP202409", 
        name: "Mrs. Ananya Sen", 
        department: "Chemistry", 
        wing: "Sr. Secondary", 
        subject: "Organic Chemistry", 
        classCohort: "Class 12-Sci", 
        syllabusCompletionRate: 68, 
        feedbackRating: 3.9, 
        studentClassAverage: 62.4, 
        status: "needs-improvement",
        topSkill: "Organic Synthesis Lab Safety"
    },
    { 
        id: "tp5", 
        employeeId: "EMP202012", 
        name: "Mrs. Meenakshi Iyer", 
        department: "Social Science", 
        wing: "Middle Wing", 
        subject: "History & Civics", 
        classCohort: "Class 8-A", 
        syllabusCompletionRate: 94, 
        feedbackRating: 4.8, 
        studentClassAverage: 88.0, 
        status: "excellent",
        topSkill: "Interactive Historical Roleplay"
    },
    { 
        id: "tp6", 
        employeeId: "EMP202307", 
        name: "Mr. Deepak Jain", 
        department: "Computer Science", 
        wing: "Middle Wing", 
        subject: "Python & Robotics", 
        classCohort: "Class 7-B", 
        syllabusCompletionRate: 92, 
        feedbackRating: 4.8, 
        studentClassAverage: 86.5, 
        status: "excellent",
        topSkill: "Algorithmic Logic & Web Development"
    }
];

const PERFORMANCE_SUMMARY_DATA = [
    { name: "Excellent (4.5+ Rating)", count: 4, fill: "#10B981" },
    { name: "Satisfactory (4.0-4.4)", count: 1, fill: "#3B82F6" },
    { name: "Needs Improvement (<4.0)", count: 1, fill: "#EF4444" }
];

const DEPARTMENTS = ["All", "Mathematics", "Physics", "Chemistry", "English", "Social Science", "Computer Science"];

// Helper to compute initials from title + full name
const getTeacherInitials = (fullName: string) => {
    const clean = fullName.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Prof\.)\s+/i, "").trim();
    const parts = clean.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (dept: string) => {
    switch (dept) {
        case "Mathematics": return "bg-blue-50 text-blue-700 border-blue-200";
        case "English": return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "Physics": return "bg-purple-50 text-purple-700 border-purple-200";
        case "Chemistry": return "bg-amber-50 text-amber-700 border-amber-200";
        case "Social Science": return "bg-rose-50 text-rose-700 border-rose-200";
        case "Computer Science": return "bg-cyan-50 text-cyan-700 border-cyan-200";
        default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
};

const TeacherPerformance = () => {
    const [performanceRecords] = useState<TeacherPerformanceRecord[]>(INITIAL_PERFORMANCE);
    const [search, setSearch] = useState("");
    const [selectedDept, setSelectedDept] = useState("All");
    const [statusFilter, setStatusFilter] = useState<"ALL" | "EXCELLENT" | "SATISFACTORY" | "NEEDS_IMPROVEMENT">("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Modal
    const [selectedRecord, setSelectedRecord] = useState<TeacherPerformanceRecord | null>(null);

    // Filter Logic
    const filteredRecords = performanceRecords.filter(r => {
        const matchesSearch = 
            r.name.toLowerCase().includes(search.toLowerCase()) || 
            r.employeeId.toLowerCase().includes(search.toLowerCase()) ||
            r.subject.toLowerCase().includes(search.toLowerCase());
        const matchesDept = selectedDept === "All" || r.department === selectedDept;
        const matchesStatus = 
            statusFilter === "ALL" ||
            (statusFilter === "EXCELLENT" && r.status === "excellent") ||
            (statusFilter === "SATISFACTORY" && r.status === "satisfactory") ||
            (statusFilter === "NEEDS_IMPROVEMENT" && r.status === "needs-improvement");

        return matchesSearch && matchesDept && matchesStatus;
    });

    const flaggedStaff = performanceRecords.filter(r => r.status === "needs-improvement");
    const averageSyllabusCoverage = Math.round(
        performanceRecords.reduce((acc, c) => acc + c.syllabusCompletionRate, 0) / (performanceRecords.length || 1)
    );
    const averageFeedbackRating = (
        performanceRecords.reduce((acc, c) => acc + c.feedbackRating, 0) / (performanceRecords.length || 1)
    ).toFixed(1);

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Faculty Management</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Performance Analytics</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Award size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Faculty Performance Analytics</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Monitor academic delivery benchmarks, syllabus coverage rates, and student class averages</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => toast.success("Academic Performance Appraisal Dossier exported!")}
                        className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 shadow-sm transition cursor-pointer active:scale-95"
                    >
                        <Sparkles size={15} />
                        <span>Appraisal Summary Dossier</span>
                    </button>
                </div>
            </div>

            {/* 1. PERFORMANCE OVERVIEW STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {/* Syllabus Coverage */}
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Avg Syllabus Coverage</span>
                        <GraduationCap size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{averageSyllabusCoverage}%</p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-blue-600" style={{ width: `${averageSyllabusCoverage}%` }} />
                    </div>
                    <p className="text-[11px] text-blue-700 font-semibold mt-1.5">
                        Aligned with Term 1 CBSE Timeline
                    </p>
                </div>

                {/* Feedback rating */}
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Student/Parent Rating</span>
                        <Star size={16} className="text-amber-500 fill-amber-400" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1 flex items-center gap-1.5">
                        {averageFeedbackRating} <span className="text-xs font-semibold text-slate-500">/ 5.0</span>
                    </p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-amber-500" style={{ width: `${(parseFloat(averageFeedbackRating) / 5) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-amber-700 font-semibold mt-1.5">
                        Based on quarterly feedback surveys
                    </p>
                </div>

                {/* Flagged Staff */}
                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Needs Evaluation</span>
                        <AlertTriangle size={16} className="text-rose-600" />
                    </div>
                    <p className="text-2xl font-black text-rose-700 mt-1">{flaggedStaff.length} <span className="text-xs font-semibold text-slate-500">Staff</span></p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-rose-500" style={{ width: `${(flaggedStaff.length / performanceRecords.length) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-rose-700 font-semibold mt-1.5 flex items-center gap-1">
                        <AlertTriangle size={12} /> Target syllabus support needed
                    </p>
                </div>

                {/* Total Evaluated */}
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">High Performers (4.5+)</span>
                        <CheckCircle2 size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">
                        {performanceRecords.filter(r => r.status === "excellent").length} <span className="text-xs font-semibold text-slate-500">/ {performanceRecords.length} Staff</span>
                    </p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${(performanceRecords.filter(r => r.status === "excellent").length / performanceRecords.length) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1.5">
                        Eligible for annual institutional award
                    </p>
                </div>
            </div>

            {/* 2. CHARTS & EVALUATIVE CRITERIA ROW */}
            <div className="grid gap-5 lg:grid-cols-3">
                {/* Teacher Rating Bar Chart */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                        <div>
                            <h3 className="font-bold text-slate-800 text-sm">Faculty Appraisal & Rating Distribution</h3>
                            <p className="text-xs text-slate-500">Institutional breakdown of teacher performance tiers</p>
                        </div>
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                            Active Session
                        </span>
                    </div>

                    <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={PERFORMANCE_SUMMARY_DATA} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                                <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis type="category" dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} width={150} />
                                <RechartsTooltip 
                                    contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 12, border: "none", fontSize: 12 }}
                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                    formatter={(value: any) => [`${value} Teachers`, "Count"]}
                                />
                                <Bar dataKey="count" radius={[0, 8, 8, 0]} maxBarSize={26}>
                                    {PERFORMANCE_SUMMARY_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Evaluative Criteria Breakdown */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 mb-3">Evaluative Weightage</h3>
                        <div className="space-y-3.5">
                            <div className="space-y-1">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-slate-600">Student Academic Exam Results</span>
                                    <span className="text-blue-700 font-bold">40% Weight</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-1.5 rounded-full bg-blue-600" style={{ width: "40%" }} />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-slate-600">Syllabus & Lesson Plan Delivery</span>
                                    <span className="text-purple-700 font-bold">30% Weight</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-1.5 rounded-full bg-purple-600" style={{ width: "30%" }} />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-slate-600">Parent & Student Feedback Surveys</span>
                                    <span className="text-emerald-700 font-bold">30% Weight</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: "30%" }} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-2.5">
                        Annual increment and teacher excellence awards calculated automatically.
                    </p>
                </div>
            </div>

            {/* 3. FULL-WIDTH TEACHER PERFORMANCE LOGS TABLE */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Search & Filters */}
                <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">DEPT:</span>
                                <select
                                    value={selectedDept}
                                    onChange={(e) => setSelectedDept(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {DEPARTMENTS.map(d => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredRecords.length} educator(s)
                            </span>
                        </div>

                        {/* Search Input & View Switcher */}
                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-64">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search teacher, subject, EMP ID..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                                />
                            </div>

                            {/* View Switcher */}
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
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
                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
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

                    {/* Status Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[
                            { key: "ALL", label: "All Faculty" },
                            { key: "EXCELLENT", label: "Excellent (4.5+ Rating)" },
                            { key: "SATISFACTORY", label: "Satisfactory" },
                            { key: "NEEDS_IMPROVEMENT", label: "Needs Evaluation" }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setStatusFilter(tab.key as typeof statusFilter)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    statusFilter === tab.key
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* View Content: Grid Cards vs Table */}
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5">
                        {filteredRecords.length === 0 ? (
                            <div className="py-12 text-center text-slate-400">
                                <p className="text-sm font-semibold text-slate-600">No performance records found</p>
                                <p className="text-xs text-slate-400 mt-1">Change search terms or department filter.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredRecords.map((r) => {
                                    const initials = getTeacherInitials(r.name);
                                    const colorClass = getAvatarColor(r.department);

                                    return (
                                        <div
                                            key={r.id}
                                            className="rounded-2xl border border-slate-200 bg-white p-4.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:border-blue-200 group relative"
                                        >
                                            <div className="space-y-3.5">
                                                {/* Header: Teacher Avatar, Name, Dept & Status */}
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs shrink-0 group-hover:scale-105 transition ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <h4 className="font-extrabold text-slate-800 text-sm leading-snug truncate">
                                                                {r.name}
                                                            </h4>
                                                            <p className="font-mono text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                                                                {r.employeeId} • {r.department}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Status Tier Badge */}
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border shrink-0 ${
                                                        r.status === "excellent" 
                                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                            : r.status === "satisfactory" 
                                                                ? "bg-blue-50 border-blue-200 text-blue-700" 
                                                                : "bg-rose-50 border-rose-200 text-rose-700"
                                                    }`}>
                                                        {r.status === "excellent" ? (
                                                            <>
                                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                Excellent
                                                            </>
                                                        ) : r.status === "satisfactory" ? (
                                                            "Satisfactory"
                                                        ) : (
                                                            <>
                                                                <AlertTriangle size={11} className="text-rose-600" />
                                                                Needs Review
                                                            </>
                                                        )}
                                                    </span>
                                                </div>

                                                {/* Subject & Cohort */}
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 font-bold text-xs">
                                                        {r.subject}
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[11px]">
                                                        {r.classCohort}
                                                    </span>
                                                </div>

                                                {/* Performance Metrics Box */}
                                                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
                                                    {/* Syllabus Progress */}
                                                    <div className="space-y-1">
                                                        <div className="flex items-center justify-between text-[11px]">
                                                            <span className="text-slate-500 font-medium">Syllabus Covered</span>
                                                            <span className="font-bold text-slate-800">{r.syllabusCompletionRate}%</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-1.5 rounded-full ${
                                                                    r.syllabusCompletionRate >= 85 ? "bg-emerald-500" : r.syllabusCompletionRate >= 70 ? "bg-blue-500" : "bg-rose-500"
                                                                }`}
                                                                style={{ width: `${Math.min(r.syllabusCompletionRate, 100)}%` }}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Class Avg & Rating */}
                                                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-200/60 text-xs">
                                                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                                                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Class Avg</span>
                                                            <span className="text-sm font-extrabold text-slate-800">{r.studentClassAverage}%</span>
                                                        </div>
                                                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                                                            <span className="text-[10px] text-slate-400 font-bold uppercase block">Feedback</span>
                                                            <span className="text-sm font-extrabold text-amber-600 flex items-center gap-1">
                                                                <Star size={13} className="fill-amber-400 text-amber-500" />
                                                                {r.feedbackRating.toFixed(1)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Footer Actions */}
                                            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                                                <button
                                                    onClick={() => setSelectedRecord(r)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Eye size={13} />
                                                    <span>Dossier</span>
                                                </button>

                                                {r.status === "needs-improvement" ? (
                                                    <button
                                                        onClick={() => toast.success(`Special mentorship & curriculum counseling scheduled with ${r.name}`)}
                                                        className="rounded-xl px-3 py-1.5 text-xs font-bold transition border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer shadow-2xs"
                                                    >
                                                        Schedule Review
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => toast.success(`Commendation letter issued for ${r.name}!`)}
                                                        className="rounded-xl px-3 py-1.5 text-xs font-bold transition border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs"
                                                    >
                                                        Commend
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <th className="px-6 py-4 whitespace-nowrap">TEACHER</th>
                                <th className="px-6 py-4 whitespace-nowrap">SUBJECT & COHORT</th>
                                <th className="px-6 py-4 whitespace-nowrap">SYLLABUS COVERAGE</th>
                                <th className="px-6 py-4 whitespace-nowrap">CLASS EXAM AVERAGE</th>
                                <th className="px-6 py-4 whitespace-nowrap">STUDENT/PARENT REVIEW</th>
                                <th className="px-6 py-4 whitespace-nowrap text-center">STATUS TIER</th>
                                <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-semibold text-slate-600">No performance records found</p>
                                        <p className="text-xs text-slate-400 mt-1">Change search terms or department filter.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((r) => {
                                    const initials = getTeacherInitials(r.name);
                                    const colorClass = getAvatarColor(r.department);

                                    return (
                                        <tr key={r.id} className="hover:bg-slate-50/70 transition">
                                            {/* Teacher Name & Initial Avatar */}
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
                                                            {r.employeeId} • {r.department}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Subject & Cohort */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-bold text-slate-800 block text-xs">
                                                    {r.subject}
                                                </span>
                                                <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                                                    {r.classCohort} ({r.wing})
                                                </span>
                                            </td>

                                            {/* Syllabus Completion */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-3 text-xs">
                                                        <span className={`font-bold ${r.syllabusCompletionRate < 75 ? "text-amber-600" : "text-slate-800"}`}>
                                                            {r.syllabusCompletionRate}%
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${r.syllabusCompletionRate < 75 ? "bg-amber-500" : "bg-emerald-500"}`} 
                                                            style={{ width: `${r.syllabusCompletionRate}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Class Exam Average */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                                    r.studentClassAverage >= 85 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                        : r.studentClassAverage >= 70 
                                                            ? "bg-blue-50 border-blue-200 text-blue-700" 
                                                            : "bg-rose-50 border-rose-200 text-rose-700"
                                                }`}>
                                                    {r.studentClassAverage}% Class Avg
                                                </span>
                                            </td>

                                            {/* Parent/Student Review */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-extrabold text-slate-800 text-xs">{r.feedbackRating}</span>
                                                    <div className="flex text-amber-400">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star 
                                                                key={i} 
                                                                size={12} 
                                                                className={i < Math.floor(r.feedbackRating) ? "fill-amber-400 text-amber-400" : "text-slate-200 fill-slate-200"} 
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Status Tier */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border whitespace-nowrap ${
                                                    r.status === "excellent" 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                        : r.status === "satisfactory" 
                                                            ? "bg-blue-50 border-blue-200 text-blue-700" 
                                                            : "bg-rose-50 border-rose-200 text-rose-700"
                                                }`}>
                                                    {r.status === "excellent" ? (
                                                        <>
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                            Excellent Output
                                                        </>
                                                    ) : r.status === "satisfactory" ? (
                                                        "Satisfactory"
                                                    ) : (
                                                        <>
                                                            <AlertTriangle size={12} className="text-rose-600" />
                                                            Needs Evaluation
                                                        </>
                                                    )}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setSelectedRecord(r)}
                                                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                        title="View Appraisal Details"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                    {r.status === "needs-improvement" ? (
                                                        <button
                                                            onClick={() => toast.success(`Special mentorship & curriculum counseling scheduled with ${r.name}`)}
                                                            className="rounded-lg px-2.5 py-1 text-xs font-bold transition border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                                                        >
                                                            Schedule Review
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => toast.success(`Commendation letter issued for ${r.name}!`)}
                                                            className="rounded-lg px-2.5 py-1 text-xs font-bold transition border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer"
                                                        >
                                                            Commend
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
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
                        <h4 className="font-bold text-slate-800 text-sm">Academic Excellence & Faculty Review</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Evaluations occur quarterly to maintain CBSE accreditation benchmarks and curriculum delivery standards.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Teachers maintaining 4.5+ ratings receive annual institutional merit recognition.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Faculty with syllabus delays &lt;75% receive department head mentorship and co-teaching support.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <TrendingUp size={16} className="text-emerald-600" />
                                Student Outcome Linkage Engine
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                AI Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Student marks in periodic unit tests are mapped against lesson plan completion to predict board exam performance.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("AI Predictive Analytics Dossier generated!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Generate Outcome Prediction Report</span>
                        <Sparkles size={14} />
                    </button>
                </div>
            </div>

            {/* 5. APPRAISAL DETAIL MODAL */}
            {selectedRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-3">
                                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-sm ${getAvatarColor(selectedRecord.department)}`}>
                                    {getTeacherInitials(selectedRecord.name)}
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 text-base">{selectedRecord.name}</h3>
                                    <p className="text-xs text-slate-500">{selectedRecord.subject} • {selectedRecord.classCohort} ({selectedRecord.employeeId})</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedRecord(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Breakdown */}
                        <div className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Syllabus Completion</span>
                                    <span className="text-base font-black text-slate-800">{selectedRecord.syllabusCompletionRate}%</span>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Student Class Avg</span>
                                    <span className="text-base font-black text-emerald-600">{selectedRecord.studentClassAverage}%</span>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100 space-y-1">
                                <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Specialized Pedagogical Strength</span>
                                <p className="text-xs font-bold text-slate-800">
                                    {selectedRecord.topSkill}
                                </p>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button
                                onClick={() => setSelectedRecord(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherPerformance;
