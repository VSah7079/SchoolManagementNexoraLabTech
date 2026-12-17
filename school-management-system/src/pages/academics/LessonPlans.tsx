import { useState } from "react";
import { BookOpen, Search, HelpCircle, AlertTriangle, CheckCircle2, Sparkles, ShieldCheck, TrendingUp, LayoutGrid, List } from "lucide-react";

interface SyllabusProgress {
    id: string;
    className: string;
    classId: string;
    subjectName: string;
    teacherName: string;
    chaptersCompleted: number;
    totalChapters: number;
    completionRate: number;
    status: "ON_TRACK" | "DELAYED";
}

const INITIAL_PROGRESS: SyllabusProgress[] = [
    { id: "sp1", className: "Class 10 - A", classId: "c2", subjectName: "Mathematics", teacherName: "Mr. Sharma", chaptersCompleted: 10, totalChapters: 12, completionRate: 83.3, status: "ON_TRACK" },
    { id: "sp2", className: "Class 10 - A", classId: "c2", subjectName: "Physics", teacherName: "Mr. Kumar", chaptersCompleted: 8, totalChapters: 12, completionRate: 66.6, status: "DELAYED" },
    { id: "sp3", className: "Class 10 - A", classId: "c2", subjectName: "Chemistry", teacherName: "Mrs. Sen", chaptersCompleted: 9, totalChapters: 11, completionRate: 81.8, status: "ON_TRACK" },
    { id: "sp4", className: "Class 9 - B", classId: "c1", subjectName: "English Literature", teacherName: "Ms. Priya", chaptersCompleted: 8, totalChapters: 10, completionRate: 80.0, status: "ON_TRACK" },
    { id: "sp5", className: "Class 11 - A", classId: "c3", subjectName: "Computer Science", teacherName: "Mrs. Dutta", chaptersCompleted: 6, totalChapters: 10, completionRate: 60.0, status: "DELAYED" },
    { id: "sp6", className: "Class 12 - A", classId: "c4", subjectName: "Biology", teacherName: "Dr. Alok Sen", chaptersCompleted: 11, totalChapters: 12, completionRate: 91.6, status: "ON_TRACK" }
];

const CLASSES_LIST = [
    { id: "all", name: "All Cohort Classes" },
    { id: "c1", name: "Class 9" },
    { id: "c2", name: "Class 10" },
    { id: "c3", name: "Class 11" },
    { id: "c4", name: "Class 12" }
];

const getInitials = (name: string) => {
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const LessonPlans = () => {
    const [progressList] = useState<SyllabusProgress[]>(INITIAL_PROGRESS);
    const [search, setSearch] = useState("");
    const [selectedClass, setSelectedClass] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Filter Logic
    const filteredProgress = progressList.filter(p => {
        const matchesSearch = p.subjectName.toLowerCase().includes(search.toLowerCase()) ||
            p.teacherName.toLowerCase().includes(search.toLowerCase());
        const matchesClass = selectedClass === "all" || p.classId === selectedClass;

        return matchesSearch && matchesClass;
    });

    const totalSubjects = progressList.length;
    const onTrackCount = progressList.filter(p => p.status === "ON_TRACK").length;
    const delayedCount = progressList.filter(p => p.status === "DELAYED").length;
    const avgCompletion = (progressList.reduce((acc, c) => acc + c.completionRate, 0) / (totalSubjects || 1)).toFixed(1);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "ON_TRACK":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 size={12} className="text-emerald-600" />
                        On Track
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700 whitespace-nowrap animate-pulse">
                        <AlertTriangle size={12} className="text-rose-600" />
                        Delayed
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
                <span>Academics</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Syllabus Progress</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Syllabus & Lesson Delivery</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Monitor academic delivery benchmarks, syllabus coverage rates, and class delivery status</p>
                    </div>
                </div>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Total Subjects Tracked</span>
                        <BookOpen size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{totalSubjects} <span className="text-xs font-semibold text-slate-500">Curricula</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Term 1 Active Monitoring</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">On Schedule</span>
                        <CheckCircle2 size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{onTrackCount} <span className="text-xs font-semibold text-slate-500">Subjects</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Meeting Monthly Milestones</p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Delayed Syllabus</span>
                        <AlertTriangle size={16} className="text-rose-600" />
                    </div>
                    <p className="text-2xl font-black text-rose-700 mt-1">{delayedCount} <span className="text-xs font-semibold text-slate-500">Subjects</span></p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Remedial Plans Recommended</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Average Completion</span>
                        <TrendingUp size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-purple-700 mt-1">{avgCompletion}%</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Across All Grade Levels</p>
                </div>
            </div>

            {/* Alert banner if there are delays */}
            {delayedCount > 0 && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 flex items-center gap-3">
                    <AlertTriangle size={20} className="text-rose-600 shrink-0" />
                    <p className="text-xs text-rose-800 font-semibold leading-relaxed">
                        <span className="font-bold">{delayedCount} subjects</span> are currently flagged as lagging behind standard term timelines. Heads of Department have been scheduled for review check-ins.
                    </p>
                </div>
            )}

            {/* Search, Filters and View Mode Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by subject name or teacher..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs"
                        />
                    </div>

                    {/* Class Filter */}
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs cursor-pointer"
                    >
                        {CLASSES_LIST.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>

                {/* View Switcher */}
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl border border-slate-200 shrink-0 self-end sm:self-auto">
                    <button
                        onClick={() => setViewMode("grid")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "grid"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Card Grid View"
                    >
                        <LayoutGrid size={13} />
                        <span>Cards</span>
                    </button>
                    <button
                        onClick={() => setViewMode("table")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "table"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Table View"
                    >
                        <List size={13} />
                        <span>Table</span>
                    </button>
                </div>
            </div>

            {/* View Content: Grid Cards vs Table */}
            {viewMode === "grid" ? (
                <div>
                    {filteredProgress.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 shadow-sm">
                            <HelpCircle size={36} className="mx-auto text-slate-300 mb-2" />
                            <p className="font-bold text-slate-600">No subject progress records found</p>
                            <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or class filter.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredProgress.map((p) => (
                                <div
                                    key={p.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-4.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:border-blue-200 group"
                                >
                                    <div className="space-y-3">
                                        {/* Card Header */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 font-black flex items-center justify-center text-xs shrink-0 group-hover:scale-105 transition">
                                                    {p.subjectName.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="font-extrabold text-slate-800 text-sm leading-snug line-clamp-1">
                                                        {p.subjectName}
                                                    </h4>
                                                    <span className="inline-block mt-0.5 font-bold text-slate-600 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-md text-[11px]">
                                                        {p.className}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="shrink-0">
                                                {getStatusBadge(p.status)}
                                            </div>
                                        </div>

                                        {/* Faculty Info */}
                                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100">
                                            <div className="h-6 w-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                                                {getInitials(p.teacherName)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] uppercase font-bold text-slate-400 leading-none">FACULTY IN-CHARGE</p>
                                                <p className="text-xs font-bold text-slate-700 truncate">{p.teacherName}</p>
                                            </div>
                                        </div>

                                        {/* Progress Bar & Chapters Count */}
                                        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-slate-500">
                                                    Chapters Covered
                                                </span>
                                                <span className="font-bold text-slate-800">
                                                    {p.chaptersCompleted} / {p.totalChapters} <span className="text-[10px] font-normal text-slate-400">Chapters</span>
                                                </span>
                                            </div>

                                            <div className="h-2 w-full bg-slate-200/70 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-2 rounded-full transition-all duration-500 ${p.status === "DELAYED" ? "bg-rose-500" : "bg-emerald-500"}`}
                                                    style={{ width: `${Math.min(p.completionRate, 100)}%` }}
                                                ></div>
                                            </div>

                                            <div className="flex items-center justify-between text-[11px] pt-0.5">
                                                <span className="text-slate-400 font-medium">Completion Index</span>
                                                <span className={`font-black ${p.status === "DELAYED" ? "text-rose-600" : "text-emerald-700"}`}>
                                                    {p.completionRate}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Footer Note */}
                                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                                        <span className="text-slate-500 font-medium flex items-center gap-1">
                                            {p.status === "ON_TRACK" ? (
                                                <CheckCircle2 size={13} className="text-emerald-500" />
                                            ) : (
                                                <AlertTriangle size={13} className="text-rose-500" />
                                            )}
                                            {p.status === "ON_TRACK" ? "Pacing on schedule" : "Check-in required"}
                                        </span>
                                        <span className="text-slate-400 font-semibold">
                                            Term 2026
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Subject Name</th>
                                    <th className="px-6 py-4">Class Cohort</th>
                                    <th className="px-6 py-4">Subject Faculty</th>
                                    <th className="px-6 py-4">Chapters Completed</th>
                                    <th className="px-6 py-4">Completion Index</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                                {filteredProgress.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-slate-400">
                                            <HelpCircle size={36} className="mx-auto text-slate-300 mb-2" />
                                            <p className="font-bold text-slate-600">No subject progress records found</p>
                                            <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or class filter.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProgress.map((p) => (
                                        <tr key={p.id} className="hover:bg-slate-50/60 transition">
                                            <td className="px-6 py-4 font-bold text-slate-800">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="h-8 w-8 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs shrink-0">
                                                        {p.subjectName.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <span>{p.subjectName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                                                    {p.className}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-7 w-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xxs flex items-center justify-center">
                                                        {getInitials(p.teacherName)}
                                                    </div>
                                                    <span className="font-medium text-slate-700">{p.teacherName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-slate-600">
                                                {p.chaptersCompleted} / {p.totalChapters} <span className="text-slate-400 text-xs font-normal">Chapters</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-2 w-28 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                                                        <div
                                                            className={`h-2 rounded-full transition-all duration-300 ${p.status === "DELAYED" ? "bg-rose-500" : "bg-emerald-500"}`}
                                                            style={{ width: `${Math.min(p.completionRate, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className={`text-xs font-bold ${p.status === "DELAYED" ? "text-rose-600" : "text-slate-800"}`}>
                                                        {p.completionRate}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {getStatusBadge(p.status)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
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
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Dynamic Syllabus Tracking</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Lesson completion logs are synced directly with weekly teacher diary submissions. Chapters are marked complete once verified through periodic assessments.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Board Curriculum Compliance</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            All subject progressions are mapped against CBSE annual academic calendar timelines to ensure full syllabus completion at least 30 days before board exams.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LessonPlans;
