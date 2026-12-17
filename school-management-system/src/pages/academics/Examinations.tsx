import { useState } from "react";
import { Link } from "react-router-dom";
import { 
    Award, 
    Plus, 
    X, 
    Trash2, 
    Clock, 
    ShieldCheck, 
    CheckCircle2, 
    FileText, 
    ArrowUpRight,
    Search,
    LayoutGrid,
    List,
    Calendar
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import StudentExams from "./StudentExams";
import toast from "react-hot-toast";

interface ExamRecord {
    id: string;
    title: string;
    classId: string;
    className: string;
    startDate: string;
    endDate: string;
    durationDays: number;
    status: "ACTIVE" | "COMPLETED" | "UPCOMING";
}

const INITIAL_EXAMS: ExamRecord[] = [
    { id: "exm1", title: "Unit Test 1 (Formative)", classId: "c2", className: "Class 10", startDate: "2026-05-10", endDate: "2026-05-15", durationDays: 5, status: "COMPLETED" },
    { id: "exm2", title: "Half-Yearly Terminal Examination", classId: "c2", className: "Class 10", startDate: "2026-09-12", endDate: "2026-09-22", durationDays: 10, status: "ACTIVE" },
    { id: "exm3", title: "Pre-Board Mock Assessment", classId: "c3", className: "Class 11", startDate: "2026-12-05", endDate: "2026-12-15", durationDays: 10, status: "UPCOMING" },
    { id: "exm4", title: "Senior Secondary Board Prelims", classId: "c4", className: "Class 12", startDate: "2027-01-10", endDate: "2027-01-22", durationDays: 12, status: "UPCOMING" }
];

const CLASSES_LIST = [
    { id: "all", name: "All Classes" },
    { id: "c1", name: "Class 9" },
    { id: "c2", name: "Class 10" },
    { id: "c3", name: "Class 11" },
    { id: "c4", name: "Class 12" }
];

const Examinations = () => {
    const { user } = useAuth();
    const role = user?.role || "DIRECTOR";

    const [exams, setExams] = useState<ExamRecord[]>(INITIAL_EXAMS);
    const [search, setSearch] = useState("");
    const [selectedClass, setSelectedClass] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [showForm, setShowForm] = useState(false);

    if (role === "STUDENT" || role === "PARENT") {
        return <StudentExams />;
    }

    // Form inputs
    const [title, setTitle] = useState("");
    const [classId, setClassId] = useState("c2");
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [status, setStatus] = useState<"ACTIVE" | "COMPLETED" | "UPCOMING">("UPCOMING");

    const handleFormOpen = () => {
        setTitle("");
        setClassId("c2");
        setStart(new Date().toISOString().split("T")[0]);
        setEnd(new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0]);
        setStatus("UPCOMING");
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || title.trim().length < 3) {
            toast.error("Examination title must be at least 3 characters long.");
            return;
        }

        if (!start || !end) {
            toast.error("Please specify both examination start and end dates.");
            return;
        }

        if (new Date(end).getTime() < new Date(start).getTime()) {
            toast.error("Examination End Date cannot be earlier than Start Date!");
            return;
        }

        const targetClass = CLASSES_LIST.find(c => c.id === classId);
        const className = targetClass && targetClass.id !== "all" ? targetClass.name : "Class 10";

        const newExam: ExamRecord = {
            id: `exm${Date.now()}`,
            title: title.trim(),
            classId,
            className,
            startDate: start,
            endDate: end,
            durationDays: Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24)) + 1),
            status
        };

        setExams(prev => [newExam, ...prev]);
        toast.success(`Exam schedule "${title}" successfully scheduled!`);
        handleFormClose();
    };

    const handleDelete = (id: string, examTitle: string) => {
        setExams(prev => prev.filter(e => e.id !== id));
        toast.error(`Exam "${examTitle}" deleted.`);
    };

    const getStatusBadge = (s: string) => {
        switch (s) {
            case "COMPLETED":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 whitespace-nowrap">
                        <CheckCircle2 size={12} className="text-slate-400" />
                        Completed
                    </span>
                );
            case "ACTIVE":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        In Progress
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 whitespace-nowrap">
                        <Clock size={12} className="text-amber-600" />
                        Upcoming
                    </span>
                );
        }
    };

    const roleTitle = role.charAt(0) + role.slice(1).toLowerCase();

    const filteredExams = exams.filter(e => {
        const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.className.toLowerCase().includes(search.toLowerCase());
        const matchesClass = selectedClass === "all" || e.classId === selectedClass;
        const matchesStatus = selectedStatus === "all" || e.status === selectedStatus;
        return matchesSearch && matchesClass && matchesStatus;
    });

    const activeCount = exams.filter(e => e.status === "ACTIVE").length;
    const upcomingCount = exams.filter(e => e.status === "UPCOMING").length;

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>{roleTitle}</span>
                <span>/</span>
                <span>Academic Control</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Examination Schedule</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Award size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Examinations & Term Assessments</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure exam timetables, admit card schedules, and marksheet publishing windows</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <Link
                        to="/academics/report-cards"
                        className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer shadow-2xs"
                    >
                        <FileText size={15} className="text-purple-600" />
                        <span>Report Card Studio</span>
                    </Link>

                    <button
                        onClick={handleFormOpen}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                    >
                        <Plus size={16} />
                        <span>Schedule New Exam</span>
                    </button>
                </div>
            </div>

            {/* 1. EXAM STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Live Running Exams</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{activeCount} <span className="text-xs font-semibold text-slate-500">Active</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Invigilation roster operational</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Upcoming Assessment Terms</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{upcomingCount} <span className="text-xs font-semibold text-slate-500">Scheduled</span></p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Admit cards available 7 days prior</p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Passing Threshold Rule</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">33% <span className="text-xs font-semibold text-blue-600">Standard</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Theory + Practical combined</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Report Card Sync</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">100% <span className="text-xs font-semibold text-purple-600">Ready</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Automated marksheet population</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH SCHEDULED EXAMS TABLE */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Search & Filters */}
                <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">CLASS:</span>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => setSelectedClass(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {CLASSES_LIST.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredExams.length} exam session(s)
                            </span>
                        </div>

                        {/* Search Input & View Switcher */}
                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-64">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search exam title or class..."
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
                            { key: "all", label: "All Examinations" },
                            { key: "ACTIVE", label: "Live Active" },
                            { key: "UPCOMING", label: "Upcoming" },
                            { key: "COMPLETED", label: "Completed" }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setSelectedStatus(tab.key)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedStatus === tab.key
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
                        {filteredExams.length === 0 ? (
                            <div className="py-12 text-center text-slate-400">
                                <Award size={36} className="mx-auto mb-2 text-slate-300 opacity-60" />
                                <p className="text-sm font-semibold text-slate-600">No examination sessions found</p>
                                <p className="text-xs text-slate-400 mt-1">Try adjusting search or status filters.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredExams.map((e) => (
                                    <div
                                        key={e.id}
                                        className="rounded-2xl border border-slate-200 bg-white p-4.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:border-blue-200 group relative"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                                                        <Award size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-extrabold text-slate-800 text-sm leading-snug line-clamp-1">
                                                            {e.title}
                                                        </h4>
                                                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 font-bold text-[11px]">
                                                            {e.className}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="shrink-0">
                                                    {getStatusBadge(e.status)}
                                                </div>
                                            </div>

                                            {/* Timeline & Duration */}
                                            <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1.5">
                                                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                                                    <Calendar size={13} className="text-blue-500 shrink-0" />
                                                    <span>
                                                        {new Date(e.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – {new Date(e.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px]">
                                                    <span className="text-slate-500 font-medium flex items-center gap-1">
                                                        <Clock size={12} className="text-amber-500" /> Assessment Span
                                                    </span>
                                                    <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                                                        {e.durationDays} Working Days
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Bottom Action Footer */}
                                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                                            <span className="text-[11px] font-semibold text-slate-400">
                                                Standard Marking Rules
                                            </span>
                                            <button
                                                onClick={() => handleDelete(e.id, e.title)}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                title="Delete Schedule"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4 whitespace-nowrap">EXAMINATION TITLE</th>
                                    <th className="px-6 py-4 whitespace-nowrap">TARGET CLASS</th>
                                    <th className="px-6 py-4 whitespace-nowrap">TIMELINE (START - END)</th>
                                    <th className="px-6 py-4 whitespace-nowrap">DURATION</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-center">STATUS</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredExams.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-400">
                                            <p className="text-sm font-semibold text-slate-600">No examination sessions found</p>
                                            <p className="text-xs text-slate-400 mt-1">Try adjusting search or status filters.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredExams.map((e) => (
                                        <tr key={e.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-6 py-4 whitespace-nowrap font-extrabold text-slate-800 text-sm">
                                                {e.title}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-700">
                                                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                                                    {e.className}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-slate-600 font-medium">
                                                {new Date(e.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – {new Date(e.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                                                {e.durationDays} Working Days
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {getStatusBadge(e.status)}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => handleDelete(e.id, e.title)}
                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                        title="Delete Schedule"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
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
                        <h4 className="font-bold text-slate-800 text-sm">CBSE Exam Conduct Guidelines</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Examinations must follow strict seating arrangements and invigilation protocols aligned with CBSE board bye-laws.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Question papers are digitally watermarked and stored in cryptographic vaults until test day.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Teacher marks submission deadlines are set to 72 hours post examination completion.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Award size={16} className="text-purple-600" />
                                Admit Card & Hall Ticket Generator
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Auto-Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Generate batch roll numbers and print official student examination hall tickets with barcode seating verification.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Admit cards for active session generated & dispatched to student portal!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Batch Generate Admit Cards</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 4. ADD EXAM MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">Schedule New Examination</h3>
                                <p className="text-xs text-slate-500">Define term name, target classes, and dates</p>
                            </div>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Exam Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Half-Yearly Terminal Examination"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Target Class *</label>
                                    <select
                                        value={classId}
                                        onChange={(e) => setClassId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {CLASSES_LIST.filter(c => c.id !== "all").map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Status</label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as "ACTIVE" | "COMPLETED" | "UPCOMING")}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        <option value="UPCOMING">Upcoming</option>
                                        <option value="ACTIVE">Active / In Progress</option>
                                        <option value="COMPLETED">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Start Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={start}
                                        onChange={(e) => setStart(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">End Date *</label>
                                    <input
                                        type="date"
                                        required
                                        min={start}
                                        value={end}
                                        onChange={(e) => setEnd(e.target.value)}
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                            start && end && new Date(end).getTime() < new Date(start).getTime()
                                                ? "border-rose-500 bg-rose-50 text-rose-800"
                                                : "border-slate-300"
                                        }`}
                                    />
                                </div>
                            </div>

                            {start && end && new Date(end).getTime() < new Date(start).getTime() && (
                                <p className="text-xs text-rose-600 font-bold bg-rose-50 p-2 rounded-lg border border-rose-200">
                                    ⚠️ Validation Error: End Date cannot be earlier than Start Date.
                                </p>
                            )}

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
                                    disabled={!title.trim() || !start || !end || new Date(end).getTime() < new Date(start).getTime()}
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    Schedule Exam
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Examinations;
