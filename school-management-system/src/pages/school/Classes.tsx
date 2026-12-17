import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
    FolderOpen,
    Plus,
    Edit2,
    X,
    ShieldCheck,
    Search,
    Layers,
    ArrowUpRight,
    Trash2,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface ClassItem {
    id: string;
    name: string;
    code: string;
    wing: "Pre-Primary" | "Primary" | "Middle" | "Secondary" | "Senior Secondary";
    sections: string[];
    studentsCount: number;
    displayOrder: number;
    status: "active" | "inactive";
}

const INITIAL_CLASSES: ClassItem[] = [
    { id: "c_nur", name: "Nursery", code: "NUR", wing: "Pre-Primary", sections: ["A", "B"], studentsCount: 420, displayOrder: 1, status: "active" },
    { id: "c_lkg", name: "LKG", code: "LKG", wing: "Pre-Primary", sections: ["A", "B", "C"], studentsCount: 410, displayOrder: 2, status: "active" },
    { id: "c_ukg", name: "UKG", code: "UKG", wing: "Pre-Primary", sections: ["A", "B", "C"], studentsCount: 410, displayOrder: 3, status: "active" },
    { id: "c1", name: "Class 1", code: "01", wing: "Primary", sections: ["A", "B", "C", "D"], studentsCount: 520, displayOrder: 4, status: "active" },
    { id: "c2", name: "Class 2", code: "02", wing: "Primary", sections: ["A", "B", "C", "D"], studentsCount: 490, displayOrder: 5, status: "active" },
    { id: "c3", name: "Class 3", code: "03", wing: "Primary", sections: ["A", "B", "C"], studentsCount: 480, displayOrder: 6, status: "active" },
    { id: "c4", name: "Class 4", code: "04", wing: "Primary", sections: ["A", "B", "C", "D"], studentsCount: 500, displayOrder: 7, status: "active" },
    { id: "c5", name: "Class 5", code: "05", wing: "Primary", sections: ["A", "B", "C", "D"], studentsCount: 470, displayOrder: 8, status: "active" },
    { id: "c6", name: "Class 6", code: "06", wing: "Middle", sections: ["A", "B", "C", "D"], studentsCount: 720, displayOrder: 9, status: "active" },
    { id: "c7", name: "Class 7", code: "07", wing: "Middle", sections: ["A", "B", "C", "D"], studentsCount: 700, displayOrder: 10, status: "active" },
    { id: "c8", name: "Class 8", code: "08", wing: "Middle", sections: ["A", "B", "C", "D"], studentsCount: 700, displayOrder: 11, status: "active" },
    { id: "c9", name: "Class 9", code: "09", wing: "Secondary", sections: ["A", "B", "C", "D"], studentsCount: 750, displayOrder: 12, status: "active" },
    { id: "c10", name: "Class 10", code: "10", wing: "Secondary", sections: ["A", "B", "C", "D"], studentsCount: 730, displayOrder: 13, status: "active" },
    { id: "c11", name: "Class 11", code: "11", wing: "Senior Secondary", sections: ["Sci-A", "Sci-B", "Com", "Arts"], studentsCount: 560, displayOrder: 14, status: "active" },
    { id: "c12", name: "Class 12", code: "12", wing: "Senior Secondary", sections: ["Sci-A", "Sci-B", "Com", "Arts"], studentsCount: 560, displayOrder: 15, status: "active" }
];

const WINGS = ["All", "Pre-Primary", "Primary", "Middle", "Secondary", "Senior Secondary"] as const;

interface BackendClassItem {
    _id?: string;
    id?: string;
    name: string;
    code: string;
    wing: ClassItem["wing"];
    sections?: string[];
    studentsCount?: number;
    displayOrder?: number;
    status?: ClassItem["status"];
}

const mapBackendClass = (c: BackendClassItem): ClassItem => ({
    id: c._id || c.id || "",
    name: c.name,
    code: c.code,
    wing: c.wing,
    sections: c.sections || ["A"],
    studentsCount: c.studentsCount || 0,
    displayOrder: c.displayOrder || 1,
    status: c.status || "active"
});

const getClassErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    return fallback;
};

const Classes = () => {
    const [classes, setClasses] = useState<ClassItem[]>(INITIAL_CLASSES);
    const [selectedWing, setSelectedWing] = useState<typeof WINGS[number]>("All");

    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    
    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form inputs
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [wing, setWing] = useState<ClassItem["wing"]>("Primary");
    const [sectionsInput, setSectionsInput] = useState("A, B, C");
    const [order, setOrder] = useState<number>(0);

    const fetchClasses = async () => {
        try {
            const res = await api.get<{ data: BackendClassItem[] }>("/school/classes");
            if (res.data?.data && res.data.data.length > 0) {
                setClasses(res.data.data.map(mapBackendClass));
            }
        } catch (err: unknown) {
            console.error("Failed to load classes:", err);
        }
    };

    useEffect(() => {
        let active = true;
        api.get<{ data: BackendClassItem[] }>("/school/classes")
            .then((res) => {
                if (active && res.data?.data && res.data.data.length > 0) {
                    setClasses(res.data.data.map(mapBackendClass));
                }
            })
            .catch((err: unknown) => {
                console.error("Failed to load classes:", err);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleOpenAdd = () => {
        setEditingId(null);
        setName("");
        setCode("");
        setWing("Primary");
        setSectionsInput("A, B, C");
        setOrder(classes.length + 1);
        setModalOpen(true);
    };

    const handleOpenEdit = (item: ClassItem) => {
        setEditingId(item.id);
        setName(item.name);
        setCode(item.code);
        setWing(item.wing);
        setSectionsInput(item.sections.join(", "));
        setOrder(item.displayOrder);
        setModalOpen(true);
    };

    const handleStatusToggle = async (id: string, classNameStr: string) => {
        const target = classes.find(c => c.id === id);
        if (!target) return;
        const newStatus = target.status === "active" ? "inactive" : "active";
        try {
            await api.put(`/school/classes/${id}`, { status: newStatus });
            setClasses(prev =>
                prev.map(c => c.id === id ? { ...c, status: newStatus } : c)
            );
            toast.success(`${classNameStr} is now ${newStatus.toUpperCase()}`);
        } catch (err: unknown) {
            toast.error(getClassErrorMessage(err, "Failed to update status"));
        }
    };

    const handleDelete = async (id: string, classNameStr: string) => {
        if (!confirm(`Are you sure you want to remove ${classNameStr}?`)) return;
        try {
            await api.delete(`/school/classes/${id}`);
            setClasses(prev => prev.filter(c => c.id !== id));
            toast.error(`${classNameStr} removed from directory.`);
        } catch (err: unknown) {
            toast.error(getClassErrorMessage(err, "Failed to delete class"));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !code.trim()) {
            toast.error("Please provide both class name and code.");
            return;
        }

        const parsedSections = sectionsInput
            .split(",")
            .map(s => s.trim())
            .filter(Boolean);

        try {
            if (editingId) {
                await api.put(`/school/classes/${editingId}`, {
                    name,
                    code,
                    wing,
                    sections: parsedSections.length > 0 ? parsedSections : ["A"],
                    displayOrder: order
                });
                toast.success(`Class ${name} updated successfully!`);
            } else {
                await api.post("/school/classes", {
                    name,
                    code,
                    wing,
                    sections: parsedSections.length > 0 ? parsedSections : ["A"],
                    displayOrder: order || classes.length + 1
                });
                toast.success(`Class ${name} registered successfully!`);
            }
            setModalOpen(false);
            fetchClasses();
        } catch (err: unknown) {
            toast.error(getClassErrorMessage(err, "Failed to save class"));
        }
    };

    // Filter logic
    const filteredClasses = classes
        .filter(c => {
            const matchesWing = selectedWing === "All" || c.wing === selectedWing;
            const matchesSearch =
                c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.code.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesWing && matchesSearch;
        })
        .sort((a, b) => a.displayOrder - b.displayOrder);

    const getWingColor = (wingName: ClassItem["wing"]) => {
        switch (wingName) {
            case "Pre-Primary":
                return "bg-pink-50 text-pink-700 border-pink-200";
            case "Primary":
                return "bg-blue-50 text-blue-700 border-blue-200";
            case "Middle":
                return "bg-purple-50 text-purple-700 border-purple-200";
            case "Secondary":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "Senior Secondary":
                return "bg-amber-50 text-amber-700 border-amber-200";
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
                <span className="text-blue-600 font-bold">Class Management</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <FolderOpen size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Class & Wing Hierarchy</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure core classes, levels, sections and 5-tier institutional structure</p>
                    </div>
                </div>

                <button
                    onClick={handleOpenAdd}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    <span>Add New Class</span>
                </button>
            </div>

            {/* 1. INSTITUTIONAL WING SUMMARY BANNER (TOP) */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                    { name: "Pre-Primary", classes: "Nursery - UKG", count: "1,240", color: "border-pink-200 bg-pink-50/40 text-pink-700" },
                    { name: "Primary Wing", classes: "Class 1 - 5", count: "2,460", color: "border-blue-200 bg-blue-50/40 text-blue-700" },
                    { name: "Middle Wing", classes: "Class 6 - 8", count: "2,120", color: "border-purple-200 bg-purple-50/40 text-purple-700" },
                    { name: "Secondary Wing", classes: "Class 9 - 10", count: "1,480", color: "border-emerald-200 bg-emerald-50/40 text-emerald-700" },
                    { name: "Sr. Secondary", classes: "Class 11 - 12", count: "1,120", color: "border-amber-200 bg-amber-50/40 text-amber-700" }
                ].map((w) => (
                    <div key={w.name} className={`p-4 rounded-2xl border ${w.color} shadow-2xs`}>
                        <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">{w.name}</span>
                        <p className="text-lg font-black text-slate-800 mt-1">{w.count} <span className="text-xs font-semibold text-slate-500">Students</span></p>
                        <p className="text-xs font-medium text-slate-600 mt-0.5">{w.classes}</p>
                    </div>
                ))}
            </div>

            {/* 2. FULL-WIDTH ACTIVE CLASSES DIRECTORY */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Filter & Search Bar */}
                <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <h3 className="font-bold text-slate-800 text-base">Active Classes Directory</h3>
                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredClasses.length} class(es)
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
                                    placeholder="Search class or code..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-52"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Wing Filter Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {WINGS.map((w) => (
                            <button
                                key={w}
                                onClick={() => setSelectedWing(w)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedWing === w
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {w}
                            </button>
                        ))}
                    </div>
                </div>

                {/* VIEW 1: CARD GRID VIEW (DEFAULT) */}
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5 grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                        {filteredClasses.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-slate-400 text-xs font-medium">
                                No classes found matching your search.
                            </div>
                        ) : (
                            filteredClasses.map((c) => (
                                <div 
                                    key={c.id} 
                                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                                >
                                    <div className="space-y-3.5">
                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-lg font-black text-slate-800 group-hover:text-blue-600 transition truncate" title={c.name}>
                                                        {c.name}
                                                    </h4>
                                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                                        #{c.displayOrder}
                                                    </span>
                                                </div>
                                                <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${getWingColor(c.wing)}`}>
                                                    {c.wing}
                                                </span>
                                            </div>

                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border shrink-0 ${
                                                c.status === "active" 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                    : "bg-slate-100 border-slate-200 text-slate-500"
                                            }`}>
                                                {c.status === "active" ? (
                                                    <>
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                                        Active
                                                    </>
                                                ) : "Inactive"}
                                            </span>
                                        </div>

                                        {/* Metrics Box */}
                                        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Class Code</span>
                                                <span className="font-mono font-bold text-slate-700 text-xs">{c.code}</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Enrolled</span>
                                                <span className="font-extrabold text-blue-600 text-xs">{c.studentsCount} Students</span>
                                            </div>
                                        </div>

                                        {/* Sections tag list */}
                                        <div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                                                Assigned Sections ({c.sections.length})
                                            </span>
                                            <div className="flex flex-wrap gap-1.5">
                                                {c.sections.map((sec) => (
                                                    <span key={sec} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs">
                                                        Section {sec}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Footer Actions */}
                                    <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <Link
                                            to={`/school/sections?className=${encodeURIComponent(c.name)}`}
                                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                        >
                                            <span>Sections</span>
                                            <ArrowUpRight size={13} />
                                        </Link>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleOpenEdit(c)}
                                                className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                title="Edit Class Details"
                                            >
                                                <Edit2 size={13} />
                                            </button>
                                            <button
                                                onClick={() => handleStatusToggle(c.id, c.name)}
                                                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition border cursor-pointer ${
                                                    c.status === "active" 
                                                        ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100" 
                                                        : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                }`}
                                            >
                                                {c.status === "active" ? "Deactivate" : "Activate"}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(c.id, c.name)}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                title="Delete Class"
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
                                    <th className="px-6 py-4">CLASS & WING</th>
                                    <th className="px-6 py-4">CLASS CODE</th>
                                    <th className="px-6 py-4">SECTIONS</th>
                                    <th className="px-6 py-4">ENROLLED</th>
                                    <th className="px-6 py-4">STATUS</th>
                                    <th className="px-6 py-4 text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {filteredClasses.map((c) => (
                                    <tr key={c.id} className="hover:bg-slate-50/70 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 whitespace-nowrap">
                                                <span className="font-extrabold text-slate-800 text-sm">{c.name}</span>
                                                <span className="text-[10px] font-bold text-slate-400">#{c.displayOrder}</span>
                                            </div>
                                            <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap ${getWingColor(c.wing)}`}>
                                                {c.wing}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono font-bold text-slate-600 text-xs whitespace-nowrap">{c.code}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {c.sections.map((sec) => (
                                                    <span key={sec} className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap">
                                                        {sec}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-xs font-bold text-slate-800">{c.studentsCount}</span>
                                            <span className="text-[10px] text-slate-400 block">Students</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border whitespace-nowrap ${
                                                c.status === "active" 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                    : "bg-slate-100 border-slate-200 text-slate-500"
                                            }`}>
                                                {c.status === "active" ? (
                                                    <>
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        Active
                                                    </>
                                                ) : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                                                <button
                                                    onClick={() => handleOpenEdit(c)}
                                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                    title="Edit Class Details"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusToggle(c.id, c.name)}
                                                    className={`rounded-lg px-3 py-1 text-xs font-bold transition border cursor-pointer ${
                                                        c.status === "active" 
                                                            ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100" 
                                                            : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                    }`}
                                                >
                                                    {c.status === "active" ? "Deactivate" : "Activate"}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(c.id, c.name)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                    title="Delete Class"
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
                {/* NEP Structure Guide Card */}
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">NEP 2020 5+3+3+4 Compliance</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Classes are categorized across 5 foundational tiers for streamlined timetable scheduling, marksheet formats, and fee slabs.
                    </p>
                    <div className="space-y-1.5 pt-1 text-xs text-slate-600 font-medium">
                        <div className="flex justify-between">
                            <span className="text-pink-700 font-bold">Foundational:</span>
                            <span>Nursery, LKG, UKG</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-blue-700 font-bold">Preparatory:</span>
                            <span>Class 1 to 5</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-purple-700 font-bold">Middle Tier:</span>
                            <span>Class 6 to 8</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-emerald-700 font-bold">Secondary Tier:</span>
                            <span>Class 9 & 10</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-amber-700 font-bold">Senior Sec:</span>
                            <span>Class 11 & 12 (Streams)</span>
                        </div>
                    </div>
                </div>

                {/* Section Management Quick Link */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Layers size={16} className="text-blue-600" />
                                Section Builder
                            </h4>
                            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                                48 Sections
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Configure section capacities, class teacher assignments, and classroom room numbers.
                        </p>
                    </div>
                    <Link
                        to="/academics/timetable"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open Timetable & Sections</span>
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>

            {/* 4. ADD / EDIT CLASS MODAL */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                                    <FolderOpen size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">
                                        {editingId ? "Update Class Details" : "Create New Class"}
                                    </h3>
                                    <p className="text-xs text-slate-500">Configure grade name, wing category and sections</p>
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
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Class / Grade Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Class 10 or Playgroup"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Class Code</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 10 or NUR"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 font-mono focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Display Order</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 13"
                                        value={order || ""}
                                        onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 outline-none transition"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Wing / Category</label>
                                <select
                                    value={wing}
                                    onChange={(e) => setWing(e.target.value as ClassItem["wing"])}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                >
                                    <option value="Pre-Primary">🌸 Pre-Primary (Playgroup, Nursery, LKG, UKG)</option>
                                    <option value="Primary">📘 Primary Wing (Class 1 to 5)</option>
                                    <option value="Middle">🟣 Middle Wing (Class 6 to 8)</option>
                                    <option value="Secondary">🟢 Secondary Wing (Class 9 & 10)</option>
                                    <option value="Senior Secondary">🟠 Senior Secondary (Class 11 & 12)</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Sections (Comma Separated)</label>
                                <input
                                    type="text"
                                    placeholder="e.g. A, B, C, D or Sci-A, Com"
                                    value={sectionsInput}
                                    onChange={(e) => setSectionsInput(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                />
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
                                    {editingId ? "Save Changes" : "Create Class"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Classes;
