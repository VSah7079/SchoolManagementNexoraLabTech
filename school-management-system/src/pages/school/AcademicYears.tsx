import { useState, useEffect } from "react";
import api from "../../services/api";
import {
    Calendar,
    Plus,
    CheckCircle2,
    Clock,
    X,
    Trash2,
    ShieldCheck,
    Layers,
    Check,
    ArrowUpRight,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface TermInfo {
    name: string;
    start: string;
    end: string;
}

interface AcademicYear {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    status: "active" | "completed" | "upcoming" | "archived";
    termType: string;
    terms: TermInfo[];
    enrolledStudents?: number;
}

const INITIAL_YEARS: AcademicYear[] = [
    {
        id: "ay1",
        name: "2025-26",
        startDate: "2025-04-01",
        endDate: "2026-03-31",
        status: "completed",
        termType: "2 Terms (CBSE Standard)",
        terms: [
            { name: "Term 1", start: "Apr 2025", end: "Sep 2025" },
            { name: "Term 2", start: "Oct 2025", end: "Mar 2026" }
        ],
        enrolledStudents: 7490
    },
    {
        id: "ay2",
        name: "2026-27",
        startDate: "2026-04-01",
        endDate: "2027-03-31",
        status: "active",
        termType: "2 Terms (CBSE Standard)",
        terms: [
            { name: "Term 1 (Mid-Term)", start: "Apr 2026", end: "Sep 2026" },
            { name: "Term 2 (Annual)", start: "Oct 2026", end: "Mar 2027" }
        ],
        enrolledStudents: 8420
    },
    {
        id: "ay3",
        name: "2027-28",
        startDate: "2027-04-01",
        endDate: "2028-03-31",
        status: "upcoming",
        termType: "2 Terms (CBSE Standard)",
        terms: [
            { name: "Term 1", start: "Apr 2027", end: "Sep 2027" },
            { name: "Term 2", start: "Oct 2027", end: "Mar 2028" }
        ],
        enrolledStudents: 0
    }
];

interface BackendAcademicYear {
    _id?: string;
    id?: string;
    name: string;
    startDate: string;
    endDate: string;
    status?: string;
    termType?: string;
    terms?: TermInfo[];
    enrolledStudents?: number;
}

const mapBackendYear = (y: BackendAcademicYear): AcademicYear => ({
    id: y._id || y.id || "",
    name: y.name,
    startDate: y.startDate,
    endDate: y.endDate,
    status: (y.status || "upcoming").toLowerCase() as AcademicYear["status"],
    termType: y.termType || "2 Terms (CBSE Standard)",
    terms: y.terms || [
        { name: "Term 1 (Mid-Term)", start: "Apr", end: "Sep" },
        { name: "Term 2 (Annual)", start: "Oct", end: "Mar" }
    ],
    enrolledStudents: y.enrolledStudents || 0
});

const getYearErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    return fallback;
};

const AcademicYears = () => {
    const [years, setYears] = useState<AcademicYear[]>(INITIAL_YEARS);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [newName, setNewName] = useState("");
    const [newStart, setNewStart] = useState("");
    const [newEnd, setNewEnd] = useState("");
    const [newTermModel, setNewTermModel] = useState("2 Terms (CBSE / State)");

    const [makeActiveNew, setMakeActiveNew] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    const fetchAcademicYears = async () => {
        try {
            const res = await api.get<{ data: BackendAcademicYear[] }>("/school/academic-years");
            if (res.data?.data && res.data.data.length > 0) {
                setYears(res.data.data.map(mapBackendYear));
            }
        } catch (err: unknown) {
            console.error("Failed to load academic years:", err);
        }
    };

    useEffect(() => {
        let active = true;
        api.get<{ data: BackendAcademicYear[] }>("/school/academic-years")
            .then((res) => {
                if (active && res.data?.data && res.data.data.length > 0) {
                    setYears(res.data.data.map(mapBackendYear));
                }
            })
            .catch((err: unknown) => {
                console.error("Failed to load academic years:", err);
            });
        return () => {
            active = false;
        };
    }, []);

    // Currently active year
    const activeYear = years.find((y) => y.status === "active") || years[0] || INITIAL_YEARS[1];

    const handleSetActive = async (id: string, name: string) => {
        try {
            await api.put(`/school/academic-years/${id}/active`);
            setYears(prev =>
                prev.map(year => {
                    if (year.id === id) {
                        return { ...year, status: "active" };
                    }
                    if (year.status === "active") {
                        return { ...year, status: "completed" };
                    }
                    return year;
                })
            );
            toast.success(`Academic Session ${name} is now the primary active session!`);
            fetchAcademicYears();
        } catch (err: unknown) {
            toast.error(getYearErrorMessage(err, "Failed to switch active session"));
        }
    };

    const handleDelete = (id: string, name: string) => {
        setYears(prev => prev.filter(y => y.id !== id));
        toast.error(`Session ${name} removed.`);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim() || !newStart || !newEnd) {
            toast.error("Please fill in session name and dates.");
            return;
        }

        try {
            await api.post("/school/academic-years", {
                name: newName,
                startDate: newStart,
                endDate: newEnd,
                makeActive: makeActiveNew
            });
            toast.success(`Academic Session ${newName} registered successfully!`);
            setNewName("");
            setNewStart("");
            setNewEnd("");
            setMakeActiveNew(false);
            setAddModalOpen(false);
            fetchAcademicYears();
        } catch (err: unknown) {
            toast.error(getYearErrorMessage(err, "Failed to register academic year"));
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "active":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-xs font-bold text-emerald-700 shadow-xs whitespace-nowrap">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        Active Session
                    </span>
                );
            case "completed":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 whitespace-nowrap">
                        <Check size={13} className="text-slate-500" />
                        Completed
                    </span>
                );
            case "upcoming":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 whitespace-nowrap">
                        <Clock size={13} className="text-amber-600" />
                        Upcoming
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 whitespace-nowrap">
                        Archived
                    </span>
                );
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>School Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Academic Years</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Academic Years & Sessions</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure academic terms, duration timelines, and active institutional sessions</p>
                    </div>
                </div>

                <button
                    onClick={() => setAddModalOpen(true)}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    <span>Add New Session</span>
                </button>
            </div>

            {/* 1. CURRENT ACTIVE SESSION HERO CARD */}
            {activeYear && (
                <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
                    
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Current Primary Session
                                </span>
                                <span className="text-xs text-slate-300 font-medium">
                                    Affiliation: CBSE / State Board
                                </span>
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                                Academic Year {activeYear.name}
                                <CheckCircle2 size={24} className="text-emerald-400" />
                            </h2>

                            <p className="text-xs sm:text-sm text-slate-300/90 max-w-xl">
                                Active from <strong>{new Date(activeYear.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong> until <strong>{new Date(activeYear.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong>.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 text-center min-w-[120px] backdrop-blur-md">
                                <span className="text-[10px] text-slate-400 font-bold uppercase block">Enrolled Students</span>
                                <span className="text-lg font-black text-emerald-300 mt-0.5 block">{activeYear.enrolledStudents?.toLocaleString() || "8,420"}</span>
                            </div>
                            <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 text-center min-w-[120px] backdrop-blur-md">
                                <span className="text-[10px] text-slate-400 font-bold uppercase block">Term Model</span>
                                <span className="text-xs font-bold text-blue-300 mt-1 block">2 Terms (Annual)</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. FULL-WIDTH REGISTERED SESSIONS (CARDS & TABLE VIEWS) */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className="font-bold text-slate-800 text-base">Registered Academic Sessions</h3>
                        <p className="text-xs text-slate-500">Complete timeline and term lifecycle management</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                            {years.length} Sessions Configured
                        </span>

                        {/* View Switcher: Cards vs Table */}
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "grid"
                                        ? "bg-white text-blue-600 shadow-xs"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                                title="Card View"
                            >
                                <LayoutGrid size={14} />
                                <span>Cards</span>
                            </button>
                            <button
                                onClick={() => setViewMode("table")}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "table"
                                        ? "bg-white text-blue-600 shadow-xs"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                                title="Table View"
                            >
                                <List size={14} />
                                <span>Table</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* VIEW 1: CARD GRID VIEW (DEFAULT) */}
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5 grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                        {years.map((y) => (
                            <div
                                key={y.id}
                                className={`rounded-2xl border p-5 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between group relative overflow-hidden ${
                                    y.status === "active"
                                        ? "border-emerald-300 ring-1 ring-emerald-200 bg-gradient-to-br from-emerald-50/30 via-white to-white"
                                        : "border-slate-200/90 bg-white hover:border-blue-300"
                                }`}
                            >
                                <div className="space-y-3.5">
                                    {/* Header */}
                                    <div className="flex items-start justify-between gap-2.5">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-lg font-black text-slate-800 group-hover:text-blue-600 transition truncate" title={`Session ${y.name}`}>
                                                    Session {y.name}
                                                </h4>
                                                {y.status === "active" && (
                                                    <span className="text-emerald-500 shrink-0" title="Active school session">
                                                        <CheckCircle2 size={18} />
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-xs text-slate-500 font-medium mt-0.5 block truncate">
                                                {y.termType}
                                            </span>
                                        </div>

                                        <div className="shrink-0">
                                            {getStatusBadge(y.status)}
                                        </div>
                                    </div>

                                    {/* Date Range Box */}
                                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Session Span</span>
                                            <span className="font-bold text-slate-700">12 Months</span>
                                        </div>
                                        <p className="text-xs font-bold text-slate-800">
                                            {new Date(y.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            {" → "}
                                            {new Date(y.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </p>
                                    </div>

                                    {/* Enrolled Students & Terms */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Enrolled Students</span>
                                            <span className="font-extrabold text-blue-600">
                                                {y.enrolledStudents ? y.enrolledStudents.toLocaleString("en-IN") : "0"} Students
                                            </span>
                                        </div>

                                        {/* Term Breakdown Pills */}
                                        <div className="flex flex-wrap gap-1.5">
                                            {y.terms.map((t, idx) => (
                                                <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200">
                                                    {t.name} ({t.start} - {t.end})
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions Footer */}
                                <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-semibold text-slate-400">
                                        Academic Year
                                    </span>

                                    <div className="flex items-center gap-1.5">
                                        {y.status === "upcoming" && (
                                            <button
                                                onClick={() => handleSetActive(y.id, y.name)}
                                                className="rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 transition cursor-pointer shadow-xs"
                                            >
                                                Set as Active
                                            </button>
                                        )}
                                        {y.status !== "active" && (
                                            <button
                                                onClick={() => handleDelete(y.id, y.name)}
                                                className="rounded-xl p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                title="Delete Session"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* VIEW 2: TABLE VIEW */
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">SESSION NAME</th>
                                    <th className="px-6 py-4">START DATE</th>
                                    <th className="px-6 py-4">END DATE</th>
                                    <th className="px-6 py-4">STATUS</th>
                                    <th className="px-6 py-4 text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {years.map((y) => (
                                    <tr key={y.id} className="hover:bg-slate-50/70 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 whitespace-nowrap">
                                                <span className="font-extrabold text-slate-800 text-sm">{y.name}</span>
                                                {y.status === "active" && (
                                                    <span className="text-emerald-500" title="Active school session">
                                                        <CheckCircle2 size={16} />
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-xs text-slate-400 block mt-0.5">{y.termType}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-700 font-semibold text-xs whitespace-nowrap">
                                            {new Date(y.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </td>
                                        <td className="px-6 py-4 text-slate-700 font-semibold text-xs whitespace-nowrap">
                                            {new Date(y.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(y.status)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                                                {y.status === "upcoming" && (
                                                    <button
                                                        onClick={() => handleSetActive(y.id, y.name)}
                                                        className="rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700 transition cursor-pointer shadow-xs"
                                                    >
                                                        Activate
                                                    </button>
                                                )}
                                                {y.status !== "active" && (
                                                    <button
                                                        onClick={() => handleDelete(y.id, y.name)}
                                                        className="rounded-xl p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                        title="Delete Session"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {/* Primary Rule Card */}
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Institutional Session Rule</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Only <strong>one academic session</strong> can be active across the institution at any given time.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Activating a new session automatically rolls over attendance and archives current records.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Fee structures and report card marksheets default to the active session.</span>
                        </li>
                    </ul>
                </div>

                {/* Quick Promotion / Rollover Tool Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Layers size={16} className="text-purple-600" />
                                Student Rollover Engine
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Ready
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Promote passed students from Class 1–11 to their next subsequent grade for Session 2027–28.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Student Promotion & Batch Rollover Wizard initialized!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Launch Rollover Wizard</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 4. ADD SESSION MODAL */}
            {addModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                                    <Calendar size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">Create New Academic Session</h3>
                                    <p className="text-xs text-slate-500">Define academic timeline, term model and activation rules</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setAddModalOpen(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Session Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 2028-29"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Start Date</label>
                                    <input
                                        type="date"
                                        value={newStart}
                                        onChange={(e) => setNewStart(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">End Date</label>
                                    <input
                                        type="date"
                                        value={newEnd}
                                        onChange={(e) => setNewEnd(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Term Structure Model</label>
                                <select
                                    value={newTermModel}
                                    onChange={(e) => setNewTermModel(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                >
                                    <option value="2 Terms (CBSE / State)">2 Terms (Term 1 & Term 2 - CBSE Standard)</option>
                                    <option value="3 Terms (ICSE / Trimester)">3 Terms (Trimester Model)</option>
                                    <option value="4 Quarters (Quarterly Cycle)">4 Quarters (Quarter 1 to Quarter 4)</option>
                                </select>
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-xl bg-slate-50 border border-slate-200">
                                <input
                                    type="checkbox"
                                    checked={makeActiveNew}
                                    onChange={(e) => setMakeActiveNew(e.target.checked)}
                                    className="h-4 w-4 rounded text-blue-600"
                                />
                                <span className="text-xs font-bold text-slate-700">Make this the primary Active Academic Session immediately</span>
                            </label>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setAddModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                                >
                                    Save & Register Session
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AcademicYears;
