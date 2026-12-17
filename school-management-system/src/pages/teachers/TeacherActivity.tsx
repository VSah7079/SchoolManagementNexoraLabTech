import { useState } from "react";
import { 
    Activity, 
    Search, 
    CheckCircle2, 
    AlertCircle, 
    Calendar, 
    FileText, 
    Bell, 
    TrendingUp, 
    BookOpen, 
    ShieldCheck, 
    Sparkles, 
    Eye,
    X,
    Clock,
    UserCheck,
    Check,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface TeacherActivityRecord {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    wing: string;
    attendanceRate: number;
    homeworkPublished: number;
    marksSubmitted: number;
    lessonPlansUpdated: number;
    lastActive: string;
    pendingSyllabus: boolean;
    syllabusCovered: number;
    totalSyllabus: number;
    recentAction: string;
}

const INITIAL_ACTIVITIES: TeacherActivityRecord[] = [
    { 
        id: "act1", 
        employeeId: "EMP202101", 
        name: "Mr. Rajesh Sharma", 
        department: "Mathematics", 
        wing: "Secondary Wing", 
        attendanceRate: 100, 
        homeworkPublished: 98, 
        marksSubmitted: 100, 
        lessonPlansUpdated: 95, 
        lastActive: "2026-08-14T16:00:00Z", 
        pendingSyllabus: false,
        syllabusCovered: 19,
        totalSyllabus: 20,
        recentAction: "Published Class 10-A Quadratic Equations Problem Set"
    },
    { 
        id: "act2", 
        employeeId: "EMP202203", 
        name: "Ms. Priya Sharma", 
        department: "English", 
        wing: "Secondary Wing", 
        attendanceRate: 96, 
        homeworkPublished: 92, 
        marksSubmitted: 94, 
        lessonPlansUpdated: 88, 
        lastActive: "2026-08-14T16:45:00Z", 
        pendingSyllabus: false,
        syllabusCovered: 16,
        totalSyllabus: 18,
        recentAction: "Graded Shakespeare Macbeth Essay Submissions"
    },
    { 
        id: "act3", 
        employeeId: "EMP201905", 
        name: "Dr. Vikram Kumar", 
        department: "Physics", 
        wing: "Sr. Secondary", 
        attendanceRate: 91, 
        homeworkPublished: 85, 
        marksSubmitted: 90, 
        lessonPlansUpdated: 76, 
        lastActive: "2026-08-13T20:15:00Z", 
        pendingSyllabus: true,
        syllabusCovered: 12,
        totalSyllabus: 18,
        recentAction: "Logged Electrostatics Virtual Simulation Lab"
    },
    { 
        id: "act4", 
        employeeId: "EMP202409", 
        name: "Mrs. Ananya Sen", 
        department: "Chemistry", 
        wing: "Sr. Secondary", 
        attendanceRate: 94, 
        homeworkPublished: 80, 
        marksSubmitted: 85, 
        lessonPlansUpdated: 70, 
        lastActive: "2026-08-14T14:30:00Z", 
        pendingSyllabus: true,
        syllabusCovered: 11,
        totalSyllabus: 17,
        recentAction: "Submitted Organic Chemistry Chapter 4 Module Notes"
    },
    { 
        id: "act5", 
        employeeId: "EMP202012", 
        name: "Mrs. Meenakshi Iyer", 
        department: "Social Science", 
        wing: "Middle Wing", 
        attendanceRate: 98, 
        homeworkPublished: 95, 
        marksSubmitted: 96, 
        lessonPlansUpdated: 92, 
        lastActive: "2026-08-14T17:10:00Z", 
        pendingSyllabus: false,
        syllabusCovered: 18,
        totalSyllabus: 18,
        recentAction: "Assigned National Movement Timeline Project for Class 8"
    },
    { 
        id: "act6", 
        employeeId: "EMP202307", 
        name: "Mr. Deepak Jain", 
        department: "Computer Science", 
        wing: "Middle Wing", 
        attendanceRate: 97, 
        homeworkPublished: 96, 
        marksSubmitted: 92, 
        lessonPlansUpdated: 90, 
        lastActive: "2026-08-14T15:20:00Z", 
        pendingSyllabus: false,
        syllabusCovered: 15,
        totalSyllabus: 16,
        recentAction: "Updated Python Loop Structures Coding Lab for Class 7"
    }
];

const DEPARTMENTS = ["All", "Mathematics", "Physics", "Chemistry", "English", "Social Science", "Computer Science"];
const WINGS = ["All Wings", "Sr. Secondary", "Secondary Wing", "Middle Wing", "Primary Wing"];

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

const getProgressBarColor = (val: number) => {
    if (val >= 95) return "bg-emerald-500";
    if (val >= 85) return "bg-blue-600";
    if (val >= 75) return "bg-amber-500";
    return "bg-rose-500";
};

const TeacherActivity = () => {
    const [activities, setActivities] = useState<TeacherActivityRecord[]>(INITIAL_ACTIVITIES);
    const [search, setSearch] = useState("");
    const [selectedDept, setSelectedDept] = useState("All");
    const [selectedWing, setSelectedWing] = useState("All Wings");
    const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "PENDING">("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Detail modal
    const [selectedTeacher, setSelectedTeacher] = useState<TeacherActivityRecord | null>(null);

    // Filter Logic
    const filteredActivities = activities.filter(act => {
        const matchesSearch = 
            act.name.toLowerCase().includes(search.toLowerCase()) ||
            act.employeeId.toLowerCase().includes(search.toLowerCase()) ||
            act.department.toLowerCase().includes(search.toLowerCase());
        const matchesDept = selectedDept === "All" || act.department === selectedDept;
        const matchesWing = selectedWing === "All Wings" || act.wing === selectedWing;
        const matchesStatus = 
            statusFilter === "ALL" || 
            (statusFilter === "ACTIVE" && !act.pendingSyllabus) || 
            (statusFilter === "PENDING" && act.pendingSyllabus);

        return matchesSearch && matchesDept && matchesWing && matchesStatus;
    });

    const pendingLessonPlansCount = activities.filter(a => a.pendingSyllabus).length;
    const avgAttendancePublishRate = Math.round(activities.reduce((acc, c) => acc + c.attendanceRate, 0) / activities.length);
    const avgHomeworkRate = Math.round(activities.reduce((acc, c) => acc + c.homeworkPublished, 0) / activities.length);
    const avgMarksRate = Math.round(activities.reduce((acc, c) => acc + c.marksSubmitted, 0) / activities.length);

    const handleSendReminder = (teacher: TeacherActivityRecord) => {
        toast.success(`Digital reminder sent to ${teacher.name} for Lesson Plan / Syllabus upload!`, {
            icon: "🔔"
        });
    };

    const handleMarkVerified = (id: string, name: string) => {
        setActivities(prev =>
            prev.map(a => {
                if (a.id === id) {
                    return { ...a, pendingSyllabus: false };
                }
                return a;
            })
        );
        toast.success(`Syllabus for ${name} marked as Verified & Active!`);
        if (selectedTeacher && selectedTeacher.id === id) {
            setSelectedTeacher(prev => prev ? { ...prev, pendingSyllabus: false } : null);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Faculty Management</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Activity Tracker</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Activity size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Faculty Activity & Delivery Logs</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Track daily student attendance marking, homework publishing, and syllabus completion</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => toast.success("Automated compliance reminder broadcasted to all pending faculty!")}
                        className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 shadow-sm transition cursor-pointer active:scale-95"
                    >
                        <Bell size={15} />
                        <span>Nudge Pending Staff</span>
                    </button>
                </div>
            </div>

            {/* 1. OVERVIEW SUMMARY STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {/* Attendance rate */}
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Attendance Marked</span>
                        <UserCheck size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{avgAttendancePublishRate}%</p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${avgAttendancePublishRate}%` }} />
                    </div>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1.5 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Daily roll-call compliance
                    </p>
                </div>

                {/* Homework Published */}
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Homework Dispatched</span>
                        <BookOpen size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{avgHomeworkRate}%</p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-blue-600" style={{ width: `${avgHomeworkRate}%` }} />
                    </div>
                    <p className="text-[11px] text-blue-700 font-semibold mt-1.5">
                        Live on Student & Parent Portal
                    </p>
                </div>

                {/* Marks Submitted */}
                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Term Marks Uploaded</span>
                        <TrendingUp size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{avgMarksRate}%</p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-purple-600" style={{ width: `${avgMarksRate}%` }} />
                    </div>
                    <p className="text-[11px] text-purple-700 font-semibold mt-1.5">
                        Report Card Generator Ready
                    </p>
                </div>

                {/* Overdue Lesson plans */}
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pending Lesson Plans</span>
                        <AlertCircle size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{pendingLessonPlansCount} <span className="text-xs font-semibold text-slate-500">Teachers</span></p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-amber-500" style={{ width: `${(pendingLessonPlansCount / activities.length) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-amber-700 font-semibold mt-1.5 flex items-center gap-1">
                        <AlertCircle size={12} /> Requires review & approval
                    </p>
                </div>
            </div>

            {/* 2. FULL-WIDTH TEACHER PERFORMANCE INDICES TABLE */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Search and Filters Bar */}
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

                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">WING:</span>
                                <select
                                    value={selectedWing}
                                    onChange={(e) => setSelectedWing(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {WINGS.map(w => (
                                        <option key={w} value={w}>{w}</option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredActivities.length} teacher(s)
                            </span>
                        </div>

                        {/* Search Input & View Switcher */}
                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-64">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search teacher, EMP ID, subject..."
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

                    {/* Status Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[
                            { key: "ALL", label: "All Faculty" },
                            { key: "ACTIVE", label: "Syllabus Active" },
                            { key: "PENDING", label: "Pending Upload / Review" }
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
                        {filteredActivities.length === 0 ? (
                            <div className="py-12 text-center text-slate-400">
                                <p className="text-sm font-semibold text-slate-600">No teacher activity records found</p>
                                <p className="text-xs text-slate-400 mt-1">Try refining search query or filters.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredActivities.map((act) => {
                                    const initials = getTeacherInitials(act.name);
                                    const colorClass = getAvatarColor(act.department);
                                    const syllabusPct = Math.round((act.syllabusCovered / (act.totalSyllabus || 1)) * 100);

                                    return (
                                        <div
                                            key={act.id}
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
                                                                {act.name}
                                                            </h4>
                                                            <p className="font-mono text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                                                                {act.employeeId} • {act.department}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Status Badge */}
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border shrink-0 ${
                                                        !act.pendingSyllabus
                                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                            : "bg-amber-50 border-amber-200 text-amber-700"
                                                    }`}>
                                                        {!act.pendingSyllabus ? (
                                                            <>
                                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                On Schedule
                                                            </>
                                                        ) : (
                                                            <>
                                                                <AlertCircle size={11} className="text-amber-600" />
                                                                Pending Review
                                                            </>
                                                        )}
                                                    </span>
                                                </div>

                                                {/* Wing Pill */}
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[11px]">
                                                        {act.wing}
                                                    </span>
                                                    <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                                                        <Clock size={11} className="text-slate-400" />
                                                        {act.lastActive}
                                                    </span>
                                                </div>

                                                {/* Operational Metrics 4-Grid */}
                                                <div className="grid grid-cols-2 gap-2 text-xs">
                                                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Attendance</span>
                                                        <span className="font-extrabold text-slate-800 text-sm">{act.attendanceRate}%</span>
                                                    </div>
                                                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Homeworks</span>
                                                        <span className="font-extrabold text-slate-800 text-sm">{act.homeworkPublished} <span className="text-[10px] font-normal text-slate-400">Tasks</span></span>
                                                    </div>
                                                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Marks Log</span>
                                                        <span className="font-extrabold text-slate-800 text-sm">{act.marksSubmitted} <span className="text-[10px] font-normal text-slate-400">Rows</span></span>
                                                    </div>
                                                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Lesson Plans</span>
                                                        <span className="font-extrabold text-slate-800 text-sm">{act.lessonPlansUpdated} <span className="text-[10px] font-normal text-slate-400">Units</span></span>
                                                    </div>
                                                </div>

                                                {/* Syllabus Covered Bar */}
                                                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1.5">
                                                    <div className="flex items-center justify-between text-[11px]">
                                                        <span className="text-slate-500 font-medium">Syllabus Coverage</span>
                                                        <span className="font-bold text-slate-800">
                                                            {act.syllabusCovered}/{act.totalSyllabus} Units ({syllabusPct}%)
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-1.5 rounded-full ${getProgressBarColor(syllabusPct)}`}
                                                            style={{ width: `${Math.min(syllabusPct, 100)}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Recent Activity Line */}
                                                <p className="text-[11px] text-slate-500 italic bg-blue-50/40 p-2 rounded-lg border border-blue-100/60 truncate">
                                                    Action: {act.recentAction}
                                                </p>
                                            </div>

                                            {/* Footer Actions */}
                                            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                                                <button
                                                    onClick={() => setSelectedTeacher(act)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Eye size={13} />
                                                    <span>Dossier</span>
                                                </button>

                                                {act.pendingSyllabus ? (
                                                    <button
                                                        onClick={() => handleSendReminder(act)}
                                                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold transition cursor-pointer shadow-2xs"
                                                    >
                                                        <Bell size={12} />
                                                        <span>Nudge</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => toast.success(`${act.name} curriculum progress is fully verified!`)}
                                                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold cursor-default"
                                                    >
                                                        <Check size={12} />
                                                        <span>Verified</span>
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
                                <th className="px-6 py-4 whitespace-nowrap">DEPARTMENT & WING</th>
                                <th className="px-6 py-4 whitespace-nowrap">ATTENDANCE MARKED</th>
                                <th className="px-6 py-4 whitespace-nowrap">HOMEWORK PUBLISHED</th>
                                <th className="px-6 py-4 whitespace-nowrap">MARKS SUBMITTED</th>
                                <th className="px-6 py-4 whitespace-nowrap">LESSON PLANS</th>
                                <th className="px-6 py-4 whitespace-nowrap">LAST ACTIVE</th>
                                <th className="px-6 py-4 whitespace-nowrap text-center">SYLLABUS STATUS</th>
                                <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredActivities.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-semibold text-slate-600">No teacher activity records found</p>
                                        <p className="text-xs text-slate-400 mt-1">Try refining search query or filters.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredActivities.map((act) => {
                                    const initials = getTeacherInitials(act.name);
                                    const colorClass = getAvatarColor(act.department);

                                    return (
                                        <tr key={act.id} className="hover:bg-slate-50/70 transition">
                                            {/* Teacher Name & Initial Avatar */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-extrabold text-slate-800 text-sm block">
                                                            {act.name}
                                                        </span>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {act.employeeId}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Department & Wing */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-bold text-slate-800 block text-xs">
                                                    {act.department}
                                                </span>
                                                <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                                                    {act.wing}
                                                </span>
                                            </td>

                                            {/* Attendance Marked */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-3 text-xs">
                                                        <span className="font-bold text-slate-800">{act.attendanceRate}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${getProgressBarColor(act.attendanceRate)}`} 
                                                            style={{ width: `${act.attendanceRate}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Homework Published */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-3 text-xs">
                                                        <span className="font-bold text-slate-800">{act.homeworkPublished}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${getProgressBarColor(act.homeworkPublished)}`} 
                                                            style={{ width: `${act.homeworkPublished}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Marks Submitted */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-3 text-xs">
                                                        <span className="font-bold text-slate-800">{act.marksSubmitted}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${getProgressBarColor(act.marksSubmitted)}`} 
                                                            style={{ width: `${act.marksSubmitted}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Lesson Plans */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-3 text-xs">
                                                        <span className="font-bold text-slate-800">{act.lessonPlansUpdated}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${getProgressBarColor(act.lessonPlansUpdated)}`} 
                                                            style={{ width: `${act.lessonPlansUpdated}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Last Active Timestamp */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 text-slate-600 font-medium text-xs">
                                                    <Calendar size={13} className="text-slate-400" />
                                                    <span>
                                                        {new Date(act.lastActive).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, {new Date(act.lastActive).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Syllabus Status */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {act.pendingSyllabus ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 whitespace-nowrap">
                                                        <FileText size={12} className="text-amber-600" />
                                                        Pending Upload
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                                                        <CheckCircle2 size={12} className="text-emerald-600" />
                                                        Syllabus Active
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setSelectedTeacher(act)}
                                                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                        title="View Activity Details"
                                                    >
                                                        <Eye size={14} />
                                                    </button>

                                                    {act.pendingSyllabus ? (
                                                        <button
                                                            onClick={() => handleSendReminder(act)}
                                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold transition cursor-pointer"
                                                            title="Send Upload Reminder"
                                                        >
                                                            <Bell size={12} />
                                                            <span>Nudge</span>
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => toast.success(`${act.name} curriculum progress is fully verified!`)}
                                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold cursor-default"
                                                        >
                                                            <Check size={12} />
                                                            <span>Verified</span>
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

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {/* Card 1: CBSE & NEP Compliance */}
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Faculty Delivery & Curriculum Mandate</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Teachers are mandated to submit weekly lesson plans and publish student assignments by 05:00 PM daily.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Daily morning attendance must be finalized by 08:30 AM before period 1 starts.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Term marks submissions unlock batch report card generation for the examination cell.</span>
                        </li>
                    </ul>
                </div>

                {/* Card 2: Automated Notification System */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Smart Nudge & Reminder Dispatcher
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                WhatsApp & SMS Active
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Auto-alerts are triggered to teachers whose lesson plans or term marks are pending 48 hours prior to deadline.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Automated Nudge Schedule checked: Next daily run at 05:30 PM.")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Check Automated Nudge Queue</span>
                        <Clock size={14} />
                    </button>
                </div>
            </div>

            {/* 4. TEACHER ACTIVITY DETAIL MODAL */}
            {selectedTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-3">
                                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-sm ${getAvatarColor(selectedTeacher.department)}`}>
                                    {getTeacherInitials(selectedTeacher.name)}
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 text-base">{selectedTeacher.name}</h3>
                                    <p className="text-xs text-slate-500">{selectedTeacher.department} • {selectedTeacher.wing} ({selectedTeacher.employeeId})</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedTeacher(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Metrics Breakdown */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Daily Attendance Marked</span>
                                <span className="text-base font-black text-slate-800">{selectedTeacher.attendanceRate}%</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Homework Dispatch</span>
                                <span className="text-base font-black text-slate-800">{selectedTeacher.homeworkPublished}%</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Term Marks Upload</span>
                                <span className="text-base font-black text-slate-800">{selectedTeacher.marksSubmitted}%</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase block">Lesson Plan Completion</span>
                                <span className="text-base font-black text-slate-800">{selectedTeacher.lessonPlansUpdated}%</span>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1.5">
                            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Latest Logged Action</span>
                            <p className="text-xs font-semibold text-slate-800">{selectedTeacher.recentAction}</p>
                            <p className="text-[10px] text-slate-400">
                                Logged on {new Date(selectedTeacher.lastActive).toLocaleString("en-IN")}
                            </p>
                        </div>

                        {/* Syllabus Coverage */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold text-slate-700">
                                <span>Syllabus Coverage ({selectedTeacher.syllabusCovered}/{selectedTeacher.totalSyllabus} Chapters)</span>
                                <span>{Math.round((selectedTeacher.syllabusCovered / selectedTeacher.totalSyllabus) * 100)}%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                    className="h-2 rounded-full bg-blue-600" 
                                    style={{ width: `${(selectedTeacher.syllabusCovered / selectedTeacher.totalSyllabus) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Modal Action Buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                            {selectedTeacher.pendingSyllabus && (
                                <button
                                    onClick={() => handleMarkVerified(selectedTeacher.id, selectedTeacher.name)}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer"
                                >
                                    <CheckCircle2 size={14} />
                                    <span>Approve & Verify Syllabus</span>
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedTeacher(null)}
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

export default TeacherActivity;
