import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
    Book,
    Plus,
    Edit2,
    X,
    ShieldCheck,
    Search,
    Trash2,
    ArrowUpRight,
    FileSpreadsheet,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface SubjectItem {
    id: string;
    classId: string;
    className: string;
    name: string;
    code: string;
    type: "THEORY" | "PRACTICAL" | "BOTH";
    maxMarks: number;
    passingMarks: number;
    status: "active" | "inactive";
}

const INITIAL_SUBJECTS: SubjectItem[] = [
    { id: "sb1", classId: "c9", className: "Class 9", name: "Mathematics", code: "MATH-09", type: "THEORY", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb2", classId: "c9", className: "Class 9", name: "Physics & Chemistry Practical", code: "PHY-PRAC-09", type: "PRACTICAL", maxMarks: 50, passingMarks: 17, status: "active" },
    { id: "sb3", classId: "c9", className: "Class 9", name: "English Language & Literature", code: "ENG-09", type: "BOTH", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb4", classId: "c10", className: "Class 10", name: "Mathematics (Standard/Basic)", code: "MATH-10", type: "THEORY", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb5", classId: "c10", className: "Class 10", name: "Science & Lab Work", code: "SCI-10", type: "BOTH", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb6", classId: "c10", className: "Class 10", name: "Social Science", code: "SST-10", type: "THEORY", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb7", classId: "c11", className: "Class 11", name: "Computer Science & Python", code: "CS-11", type: "BOTH", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb8", classId: "c11", className: "Class 11", name: "Physics (Core)", code: "PHY-11", type: "BOTH", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb9", classId: "c12", className: "Class 12", name: "Chemistry & Lab", code: "CHEM-12", type: "BOTH", maxMarks: 100, passingMarks: 33, status: "active" },
    { id: "sb10", classId: "c12", className: "Class 12", name: "Accountancy & Taxation", code: "ACC-12", type: "THEORY", maxMarks: 100, passingMarks: 33, status: "active" }
];

const CLASSES_LIST = [
    { id: "all", name: "All Classes" },
    { id: "c9", name: "Class 9" },
    { id: "c10", name: "Class 10" },
    { id: "c11", name: "Class 11" },
    { id: "c12", name: "Class 12" }
];

const Subjects = () => {
    const [subjects, setSubjects] = useState<SubjectItem[]>(INITIAL_SUBJECTS);
    const [classList, setClassList] = useState<{ id: string; name: string }[]>(CLASSES_LIST);
    const [selectedClass, setSelectedClass] = useState("all");
    const [selectedType, setSelectedType] = useState<string>("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingSubjects, setLoadingSubjects] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    
    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form inputs
    const [classId, setClassId] = useState("all");
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [type, setType] = useState<"THEORY" | "PRACTICAL" | "BOTH">("THEORY");
    const [maxMarks, setMaxMarks] = useState<number>(100);
    const [passingMarks, setPassingMarks] = useState<number>(33);

interface BackendSubjectItem {
    _id?: string;
    id?: string;
    className?: string;
    name: string;
    code: string;
    type?: SubjectItem["type"];
    maxMarks?: number;
    passingMarks?: number;
    status?: SubjectItem["status"];
}

const getSubErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    return fallback;
};

    const fetchClassesAndSubjects = async () => {
        try {
            const [classesRes, subjectsRes] = await Promise.all([
                api.get<{ data: { name: string }[] }>("/school/classes"),
                api.get<{ data: BackendSubjectItem[] }>("/school/subjects")
            ]);

            if (classesRes.data?.data && classesRes.data.data.length > 0) {
                const dynamicClasses = [
                    { id: "all", name: "All Classes" },
                    ...classesRes.data.data.map((c) => ({
                        id: c.name,
                        name: c.name
                    }))
                ];
                setClassList(dynamicClasses);
            }

            if (subjectsRes.data?.data && subjectsRes.data.data.length > 0) {
                setSubjects(subjectsRes.data.data.map((s) => ({
                    id: s._id || s.id || "",
                    classId: s.className || "Class 9",
                    className: s.className || "Class 9",
                    name: s.name,
                    code: s.code,
                    type: s.type || "THEORY",
                    maxMarks: s.maxMarks || 100,
                    passingMarks: s.passingMarks || 33,
                    status: s.status || "active"
                })));
            }
        } catch (err: unknown) {
            console.error("Failed to load subjects:", err);
        } finally {
            setLoadingSubjects(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            api.get<{ data: { name: string }[] }>("/school/classes"),
            api.get<{ data: BackendSubjectItem[] }>("/school/subjects")
        ])
            .then(([classesRes, subjectsRes]) => {
                if (!active) return;
                if (classesRes.data?.data && classesRes.data.data.length > 0) {
                    setClassList([
                        { id: "all", name: "All Classes" },
                        ...classesRes.data.data.map((c) => ({
                            id: c.name,
                            name: c.name
                        }))
                    ]);
                }
                if (subjectsRes.data?.data && subjectsRes.data.data.length > 0) {
                    setSubjects(subjectsRes.data.data.map((s) => ({
                        id: s._id || s.id || "",
                        classId: s.className || "Class 9",
                        className: s.className || "Class 9",
                        name: s.name,
                        code: s.code,
                        type: s.type || "THEORY",
                        maxMarks: s.maxMarks || 100,
                        passingMarks: s.passingMarks || 33,
                        status: s.status || "active"
                    })));
                }
            })
            .catch((err: unknown) => {
                console.error("Failed to load subjects:", err);
            })
            .finally(() => {
                if (active) setLoadingSubjects(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleOpenAdd = () => {
        setEditingId(null);
        setClassId(classList[1]?.name || "Class 9");
        setName("");
        setCode("");
        setType("THEORY");
        setMaxMarks(100);
        setPassingMarks(33);
        setModalOpen(true);
    };

    const handleOpenEdit = (item: SubjectItem) => {
        setEditingId(item.id);
        setClassId(item.className);
        setName(item.name);
        setCode(item.code);
        setType(item.type);
        setMaxMarks(item.maxMarks);
        setPassingMarks(item.passingMarks);
        setModalOpen(true);
    };

    const handleStatusToggle = async (id: string, subName: string) => {
        const target = subjects.find(s => s.id === id);
        if (!target) return;
        const newStatus = target.status === "active" ? "inactive" : "active";
        try {
            await api.put(`/school/subjects/${id}`, { status: newStatus });
            setSubjects(prev =>
                prev.map(s => s.id === id ? { ...s, status: newStatus } : s)
            );
            toast.success(`Subject ${subName} is now ${newStatus.toUpperCase()}`);
        } catch (err: unknown) {
            toast.error(getSubErrorMessage(err, "Failed to update status"));
        }
    };

    const handleDelete = async (id: string, subName: string) => {
        if (!confirm(`Are you sure you want to remove subject ${subName}?`)) return;
        try {
            await api.delete(`/school/subjects/${id}`);
            setSubjects(prev => prev.filter(s => s.id !== id));
            toast.error(`Subject ${subName} removed.`);
        } catch (err: unknown) {
            toast.error(getSubErrorMessage(err, "Failed to delete subject"));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !code.trim() || !maxMarks || !passingMarks) {
            toast.error("Please fill in all subject details.");
            return;
        }

        const className = classId === "all" ? (classList[1]?.name || "Class 9") : classId;

        try {
            if (editingId) {
                await api.put(`/school/subjects/${editingId}`, {
                    className,
                    name,
                    code,
                    type,
                    maxMarks,
                    passingMarks
                });
                toast.success(`Subject ${name} updated successfully!`);
            } else {
                await api.post("/school/subjects", {
                    className,
                    name,
                    code,
                    type,
                    maxMarks,
                    passingMarks
                });
                toast.success(`New Subject ${name} registered successfully!`);
            }
            setModalOpen(false);
            fetchClassesAndSubjects();
        } catch (err: unknown) {
            toast.error(getSubErrorMessage(err, "Failed to save subject"));
        }
    };

    const filteredSubjects = subjects.filter(s => {
        const matchesClass = selectedClass === "all" || s.classId === selectedClass;
        const matchesType = selectedType === "ALL" || s.type === selectedType;
        const matchesSearch =
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.className.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesClass && matchesType && matchesSearch;
    });

    const getTypeBadge = (t: SubjectItem["type"]) => {
        switch (t) {
            case "THEORY":
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">Theory</span>;
            case "PRACTICAL":
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap">Practical & Lab</span>;
            case "BOTH":
                return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">Theory + Practical</span>;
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
                <span className="text-blue-600 font-bold">Subject Management</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Book size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Curriculum & Subject Roster</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure academic subjects, assessment formats, practicals, and passing thresholds</p>
                    </div>
                </div>

                <button
                    onClick={handleOpenAdd}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    <span>Add New Subject</span>
                </button>
            </div>

            {/* 1. SUBJECTS SUMMARY BANNER (TOP) */}
            <div className="grid gap-3 sm:grid-cols-3">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Registered Subjects</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{subjects.length} <span className="text-xs font-semibold text-slate-500">Courses</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Aligned with CBSE & State Board Syllabus</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Practicals & STEM Labs</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{subjects.filter(s => s.type !== "THEORY").length} <span className="text-xs font-semibold text-purple-600">Lab Subjects</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Equipped with internal assessment metrics</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Standard Passing Benchmark</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">33% <span className="text-xs font-semibold text-emerald-600">Pass Rule</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Automated marksheet grading compliant</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH SUBJECTS DIRECTORY (CARD & TABLE VIEWS) */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Filters & Search */}
                <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">CLASS:</span>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => setSelectedClass(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {CLASSES_LIST.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredSubjects.length} subject(s)
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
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

                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search subject or code..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-56"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Subject Type Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {[
                            { key: "ALL", label: "All Types" },
                            { key: "THEORY", label: "Theory Only" },
                            { key: "PRACTICAL", label: "Practicals & Labs" },
                            { key: "BOTH", label: "Theory + Practicals" }
                        ].map((t) => (
                            <button
                                key={t.key}
                                onClick={() => setSelectedType(t.key)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedType === t.key
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* VIEW 1: CARD GRID VIEW (DEFAULT) */}
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5 grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                        {loadingSubjects ? (
                            <div className="col-span-full py-16 text-center text-slate-500">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-xs font-semibold">Loading subjects...</span>
                                </div>
                            </div>
                        ) : filteredSubjects.length === 0 ? (
                            <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium">
                                No subjects found matching your filters.
                            </div>
                        ) : (
                            filteredSubjects.map((s) => (
                                <div
                                    key={s.id}
                                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                                >
                                    <div className="space-y-3.5">
                                        {/* Header */}
                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-100 shrink-0">
                                                        {s.className}
                                                    </span>
                                                    <span className="font-mono text-xs font-semibold text-slate-400 truncate">
                                                        {s.code}
                                                    </span>
                                                </div>
                                                <h4 className="text-base font-extrabold text-slate-800 group-hover:text-blue-600 transition mt-1 truncate" title={s.name}>
                                                    {s.name}
                                                </h4>
                                            </div>

                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border shrink-0 ${
                                                s.status === "active"
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                    : "bg-slate-100 border-slate-200 text-slate-500"
                                            }`}>
                                                {s.status === "active" ? (
                                                    <>
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        Active
                                                    </>
                                                ) : "Inactive"}
                                            </span>
                                        </div>

                                        {/* Type Badge */}
                                        <div>
                                            {getTypeBadge(s.type)}
                                        </div>

                                        {/* Grading Benchmark Box */}
                                        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Maximum Marks</span>
                                                <span className="font-extrabold text-slate-800 text-sm">{s.maxMarks} Marks</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Passing Marks</span>
                                                <span className="font-extrabold text-emerald-600 text-sm">
                                                    {s.passingMarks} ({Math.round((s.passingMarks / s.maxMarks) * 100)}%)
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Footer Actions */}
                                    <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-semibold text-slate-400">
                                            Curriculum Course
                                        </span>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleOpenEdit(s)}
                                                className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                title="Edit Subject Details"
                                            >
                                                <Edit2 size={13} />
                                            </button>
                                            <button
                                                onClick={() => handleStatusToggle(s.id, s.name)}
                                                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition border cursor-pointer ${
                                                    s.status === "active"
                                                        ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                                        : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                }`}
                                            >
                                                {s.status === "active" ? "Deactivate" : "Activate"}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(s.id, s.name)}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                title="Delete Subject"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    /* VIEW 2: TABLE VIEW */
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">SUBJECT & CODE</th>
                                    <th className="px-6 py-4">CLASS</th>
                                    <th className="px-6 py-4">TYPE</th>
                                    <th className="px-6 py-4">GRADING (MAX / PASS)</th>
                                    <th className="px-6 py-4">STATUS</th>
                                    <th className="px-6 py-4 text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {filteredSubjects.map((s) => (
                                    <tr key={s.id} className="hover:bg-slate-50/70 transition">
                                        <td className="px-6 py-4">
                                            <div className="whitespace-nowrap">
                                                <span className="font-extrabold text-slate-800 text-sm block">{s.name}</span>
                                                <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5 block">{s.code}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-700 text-xs whitespace-nowrap">{s.className}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{getTypeBadge(s.type)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-bold text-slate-800 text-xs">{s.maxMarks}</span>
                                            <span className="text-xs text-slate-400 font-medium"> / Pass: </span>
                                            <span className="font-bold text-emerald-600 text-xs">{s.passingMarks}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
                                                s.status === "active" 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                    : "bg-slate-100 border-slate-200 text-slate-500"
                                            }`}>
                                                {s.status === "active" ? (
                                                    <>
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        Active
                                                    </>
                                                ) : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => handleOpenEdit(s)}
                                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                    title="Edit Subject Details"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusToggle(s.id, s.name)}
                                                    className={`rounded-lg px-3 py-1 text-xs font-bold transition border cursor-pointer ${
                                                        s.status === "active" 
                                                            ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100" 
                                                            : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                    }`}
                                                >
                                                    {s.status === "active" ? "Deactivate" : "Activate"}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(s.id, s.name)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                    title="Delete Subject"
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
                )}
            </div>

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Curriculum & Grading Rules</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Maximum and passing marks dynamically dictate exam marksheets, board transcripts, and grade point averages (GPA).
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>33% minimum score rule applies automatically across all core theory exams.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Practical subjects generate dedicated internal assessment rubrics.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <FileSpreadsheet size={16} className="text-emerald-600" />
                                Report Card Generator
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Generate official Board-format marksheets populated with these configured subjects and grade scales.
                        </p>
                    </div>
                    <Link
                        to="/academics/report-cards"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open Report Cards</span>
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>

            {/* 4. ADD / EDIT SUBJECT MODAL */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                                    <Book size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">
                                        {editingId ? "Update Subject Details" : "Register New Subject"}
                                    </h3>
                                    <p className="text-xs text-slate-500">Configure curriculum subject, format, and passing marks</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Target Class</label>
                                <select
                                    value={classId}
                                    onChange={(e) => setClassId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                >
                                    {CLASSES_LIST.filter(c => c.id !== "all").map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Subject Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Mathematics or Computer Science"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Subject Code</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. MATH-10"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 font-mono focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Subject Format</label>
                                    <select
                                        value={type}
                                        onChange={(e) => setType(e.target.value as SubjectItem["type"])}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                    >
                                        <option value="THEORY">Theory</option>
                                        <option value="PRACTICAL">Practical / Lab</option>
                                        <option value="BOTH">Theory + Practical</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Max Marks</label>
                                    <input
                                        type="number"
                                        value={maxMarks || ""}
                                        onChange={(e) => setMaxMarks(parseInt(e.target.value) || 0)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 outline-none transition"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Passing Marks</label>
                                    <input
                                        type="number"
                                        value={passingMarks || ""}
                                        onChange={(e) => setPassingMarks(parseInt(e.target.value) || 0)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 outline-none transition"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                                >
                                    {editingId ? "Save Changes" : "Register Subject"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Subjects;
