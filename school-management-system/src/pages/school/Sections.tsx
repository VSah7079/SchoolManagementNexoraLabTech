import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
    Layers,
    Plus,
    Edit2,
    User,
    X,
    ShieldCheck,
    Search,
    Trash2,
    ArrowUpRight,
    DoorOpen,
    Users,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface SectionItem {
    id: string;
    classId?: string;
    className: string;
    name: string;
    classTeacher: string;
    roomNumber: string;
    capacity: number;
    enrolled: number;
    status: "active" | "inactive";
}

const Sections = () => {
    const [sections, setSections] = useState<SectionItem[]>([]);
    const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    
    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form inputs
    const [classId, setClassId] = useState("");
    const [formClassName, setFormClassName] = useState("");
    const [name, setName] = useState("");
    const [teacher, setTeacher] = useState("");
    const [room, setRoom] = useState("");
    const [capacity, setCapacity] = useState<number>(45);

    const fetchClassesAndSections = async () => {
        try {
            const [clsRes, secRes] = await Promise.all([
                api.get<{ data: { _id?: string; id?: string; name: string }[] }>("/school/classes"),
                api.get<{ data: SectionItem[] }>("/school/sections")
            ]);
            if (clsRes.data?.data) {
                setClasses(clsRes.data.data.map((c) => ({
                    id: c._id || c.id || "",
                    name: c.name
                })));
            }
            if (secRes.data?.data) {
                setSections(secRes.data.data);
            }
        } catch (err: unknown) {
            console.error("Failed to load sections", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            api.get<{ data: { _id?: string; id?: string; name: string }[] }>("/school/classes"),
            api.get<{ data: SectionItem[] }>("/school/sections")
        ])
            .then(([clsRes, secRes]) => {
                if (!active) return;
                if (clsRes.data?.data) {
                    setClasses(clsRes.data.data.map((c) => ({
                        id: c._id || c.id || "",
                        name: c.name
                    })));
                }
                if (secRes.data?.data) {
                    setSections(secRes.data.data);
                }
            })
            .catch((err: unknown) => {
                console.error("Failed to load sections", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleOpenAdd = () => {
        setEditingId(null);
        const defaultCls = classes[0]?.name || "Class 1";
        const defaultClsId = classes[0]?.id || "";
        setFormClassName(defaultCls);
        setClassId(defaultClsId);
        setName("");
        setTeacher("");
        setRoom("");
        setCapacity(45);
        setModalOpen(true);
    };

    const handleOpenEdit = (item: SectionItem) => {
        setEditingId(item.id);
        setFormClassName(item.className);
        setClassId(item.classId || "");
        setName(item.name);
        setTeacher(item.classTeacher);
        setRoom(item.roomNumber);
        setCapacity(item.capacity);
        setModalOpen(true);
    };

    const handleStatusToggle = async (id: string, secName: string) => {
        try {
            const res = await api.patch(`/school/sections/${id}/status`);
            const updated = res.data?.data;
            setSections(prev =>
                prev.map(s => {
                    if (s.id === id) {
                        const newStatus = updated?.status || (s.status === "active" ? "inactive" : "active");
                        return { ...s, status: newStatus };
                    }
                    return s;
                })
            );
            toast.success(`Section ${secName} status updated!`);
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to update status";
            toast.error(msg);
        }
    };

    const handleDelete = async (id: string, secName: string) => {
        if (!confirm(`Are you sure you want to remove section ${secName}?`)) return;
        try {
            await api.delete(`/school/sections/${id}`);
            setSections(prev => prev.filter(s => s.id !== id));
            toast.success(`Section ${secName} removed.`);
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to remove section";
            toast.error(msg);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error("Please fill in section name.");
            return;
        }

        try {
            if (editingId) {
                const res = await api.put(`/school/sections/${editingId}`, {
                    name: name.trim(),
                    classTeacher: teacher.trim(),
                    roomNumber: room.trim(),
                    capacity
                });
                const updated = res.data?.data;
                setSections(prev =>
                    prev.map(s => {
                        if (s.id === editingId) {
                            return {
                                ...s,
                                name: updated?.name || name.trim(),
                                classTeacher: updated?.classTeacher || teacher.trim(),
                                roomNumber: updated?.roomNumber || room.trim(),
                                capacity: updated?.capacity || capacity
                            };
                        }
                        return s;
                    })
                );
                toast.success(`Section ${formClassName}-${name} updated successfully!`);
            } else {
                const res = await api.post("/school/sections", {
                    classId,
                    className: formClassName,
                    name: name.trim(),
                    classTeacher: teacher.trim(),
                    roomNumber: room.trim(),
                    capacity
                });
                const newItem = res.data?.data;
                setSections(prev => [...prev, {
                    id: newItem?._id || newItem?.id || `s_${Date.now()}`,
                    classId: newItem?.classId || classId,
                    className: newItem?.className || formClassName,
                    name: newItem?.name || name.trim(),
                    classTeacher: newItem?.classTeacher || teacher.trim(),
                    roomNumber: newItem?.roomNumber || room.trim(),
                    capacity: newItem?.capacity || capacity,
                    enrolled: 0,
                    status: "active"
                }]);
                toast.success(`New Section ${formClassName}-${name} created!`);
            }
            setModalOpen(false);
            void fetchClassesAndSections();
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to save section";
            toast.error(msg);
        }
    };

    const filteredSections = sections.filter(s => {
        const matchesClass = selectedClass === "all" || s.classId === selectedClass || s.className === selectedClass;
        const matchesSearch =
            s.className.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.classTeacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.roomNumber.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesClass && matchesSearch;
    });

    const totalStudents = sections.reduce((acc, s) => acc + s.enrolled, 0);
    const totalCapacity = sections.reduce((acc, s) => acc + s.capacity, 0);

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>School Governance</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Section Management</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Layers size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Section Management</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Configure class sections, assign teachers, and allocate rooms</p>
                    </div>
                </div>

                <button
                    onClick={handleOpenAdd}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    <span>Add New Section</span>
                </button>
            </div>

            {/* 1. SECTIONS SUMMARY BANNER (TOP) */}
            <div className="grid gap-3 sm:grid-cols-3">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Active Sections</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{sections.length} <span className="text-xs font-semibold text-slate-500">Units</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Across Playgroup to 12th Senior Sec</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Total Seat Utilization</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{totalStudents} <span className="text-xs font-semibold text-slate-500">/ {totalCapacity}</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">{((totalStudents / (totalCapacity || 1)) * 100).toFixed(1)}% Capacity Filled</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Class Teacher Coverage</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">100% <span className="text-xs font-semibold text-purple-600">Assigned</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Every section has a designated mentor</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH REGISTERED SECTIONS (CARD & TABLE VIEWS) */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Filter & Search Bar */}
                <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">CLASS:</span>
                            <select
                                value={selectedClass}
                                onChange={(e) => setSelectedClass(e.target.value)}
                                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                            >
                                <option value="all">All Classes</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredSections.length} section(s)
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
                                placeholder="Search section, teacher, room..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-56"
                            />
                        </div>
                    </div>
                </div>

                {/* VIEW 1: CARD GRID VIEW (DEFAULT) */}
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5 grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                        {loading ? (
                            <div className="col-span-full py-16 text-center text-slate-500">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-xs font-semibold">Loading sections from database...</span>
                                </div>
                            </div>
                        ) : filteredSections.length === 0 ? (
                            <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium">
                                No sections found. Click "+ Add Section" above to configure your first section.
                            </div>
                        ) : (
                            filteredSections.map((s) => {
                                const occupancyPct = Math.round((s.enrolled / (s.capacity || 1)) * 100);
                                return (
                                    <div
                                        key={s.id}
                                        className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                                    >
                                        <div className="space-y-3.5">
                                            {/* Header: Class & Section + Status */}
                                            <div className="flex items-start justify-between gap-2.5">
                                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                    <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-black text-sm shadow-2xs group-hover:bg-blue-600 group-hover:text-white transition shrink-0">
                                                        {s.name}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="text-sm sm:text-base font-extrabold text-slate-800 group-hover:text-blue-600 transition truncate" title={`${s.className} - Section ${s.name}`}>
                                                            {s.className} - Section {s.name}
                                                        </h4>
                                                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 font-medium whitespace-nowrap">
                                                            <DoorOpen size={12} className="text-slate-400 shrink-0" /> Room {s.roomNumber}
                                                        </span>
                                                    </div>
                                                </div>

                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border shrink-0 ${
                                                    s.status === "active"
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                        : "bg-slate-100 border-slate-200 text-slate-500"
                                                }`}>
                                                    {s.status === "active" ? (
                                                        <>
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                                            Active
                                                        </>
                                                    ) : "Inactive"}
                                                </span>
                                            </div>

                                            {/* Teacher Details */}
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                                                <div className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                                                    <User size={15} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Class Teacher</span>
                                                    <p className="text-xs font-bold text-slate-800 truncate">{s.classTeacher}</p>
                                                </div>
                                            </div>

                                            {/* Occupancy Progress */}
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between text-xs font-bold">
                                                    <span className="text-slate-600">Seat Occupancy</span>
                                                    <span className={occupancyPct > 90 ? "text-amber-600" : "text-blue-600"}>
                                                        {s.enrolled} / {s.capacity} ({occupancyPct}%)
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-100">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-300 ${
                                                            occupancyPct > 90 ? "bg-amber-500" : "bg-blue-600"
                                                        }`}
                                                        style={{ width: `${Math.min(100, occupancyPct)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card Footer Actions */}
                                        <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                                            <Link
                                                to={`/students/all?className=${encodeURIComponent(s.className)}&section=${encodeURIComponent(s.name)}`}
                                                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group/btn"
                                            >
                                                <span>Students</span>
                                                <ArrowUpRight size={13} className="transition group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                                            </Link>

                                            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                                <button
                                                    onClick={() => handleOpenEdit(s)}
                                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                    title="Edit Section Details"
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
                                                    onClick={() => handleDelete(s.id, `${s.className}-${s.name}`)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                    title="Delete Section"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                ) : (
                    /* VIEW 2: TABLE VIEW */
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">CLASS & SECTION</th>
                                    <th className="px-6 py-4">CLASS TEACHER</th>
                                    <th className="px-6 py-4">ROOM</th>
                                    <th className="px-6 py-4">OCCUPANCY</th>
                                    <th className="px-6 py-4">STATUS</th>
                                    <th className="px-6 py-4 text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-12 text-slate-500">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                                <span className="text-xs font-semibold">Loading sections from database...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredSections.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-12 text-slate-400 text-xs font-medium">
                                            No sections found. Click "+ Add Section" above to configure your first section.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredSections.map((s) => (
                                        <tr key={s.id} className="hover:bg-slate-50/70 transition">
                                            {/* Class & Section */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 whitespace-nowrap">
                                                    <span className="font-extrabold text-slate-800 text-sm">{s.className}</span>
                                                    <span className="h-6 px-2 rounded-md bg-blue-50 text-blue-700 font-black text-xs flex items-center justify-center border border-blue-100">
                                                        {s.name}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Class Teacher */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                    <User size={15} className="text-slate-400 shrink-0" />
                                                    <span className="text-xs font-bold text-slate-700">{s.classTeacher}</span>
                                                </div>
                                            </td>

                                            {/* Room Number */}
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1 font-mono font-bold text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md whitespace-nowrap">
                                                    <DoorOpen size={13} className="text-slate-400" />
                                                    {s.roomNumber}
                                                </span>
                                            </td>

                                            {/* Occupancy Progress */}
                                            <td className="px-6 py-4">
                                                <div className="space-y-1 min-w-[140px] max-w-[180px]">
                                                    <div className="flex justify-between text-xs font-bold text-slate-700 whitespace-nowrap">
                                                        <span>{s.enrolled} Enrolled</span>
                                                        <span className="text-slate-400 font-normal">Max {s.capacity}</span>
                                                    </div>
                                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-2 rounded-full ${
                                                                (s.enrolled / s.capacity) > 0.9 ? "bg-amber-500" : "bg-blue-600"
                                                            }`}
                                                            style={{ width: `${Math.min(100, (s.enrolled / s.capacity) * 100)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Status Badge */}
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border whitespace-nowrap ${
                                                    s.status === "active" 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                        : "bg-slate-100 border-slate-200 text-slate-500"
                                                }`}>
                                                    {s.status === "active" ? (
                                                        <>
                                                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                                            Active
                                                        </>
                                                    ) : "Inactive"}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                                                    <button
                                                        onClick={() => handleOpenEdit(s)}
                                                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                        title="Edit Section Details"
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
                                                        onClick={() => handleDelete(s.id, `${s.className}-${s.name}`)}
                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                        title="Delete Section"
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
                {/* Card 1: Room Allocation Policy */}
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Room Allocation Policy</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Each classroom room number is mapped to the smart timetable scheduler to automatically prevent facility scheduling collisions.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Designated class teachers receive primary attendance register write access.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Max capacity restricts overflow during online parent admission confirmations.</span>
                        </li>
                    </ul>
                </div>

                {/* Card 2: Student ID Card Studio */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Users size={16} className="text-purple-600" />
                                Student ID Card Studio
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Auto-Sync
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Print identity cards for all students in newly configured sections with 1-click batch generator.
                        </p>
                    </div>
                    <Link
                        to="/students/id-cards"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Open ID Card Studio</span>
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>

            {/* 4. ADD / EDIT SECTION MODAL */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-md my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-600 text-white">
                                    <Layers size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm sm:text-base">
                                        {editingId ? "Update Section Details" : "Create New Section"}
                                    </h3>
                                    <p className="text-[11px] text-slate-400">Configure class level, teacher assignment, and room number</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Target Class</label>
                                <select
                                    value={formClassName}
                                    onChange={(e) => {
                                        setFormClassName(e.target.value);
                                        const found = classes.find(c => c.name === e.target.value);
                                        if (found) setClassId(found.id);
                                    }}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white font-bold"
                                >
                                    {classes.map(c => (
                                        <option key={c.id} value={c.name}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Section Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. A or Sci-A"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Room Number</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 201 or LAB-1"
                                        value={room}
                                        onChange={(e) => setRoom(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-800 font-mono focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Class Teacher</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Ms. Priya Sharma"
                                    value={teacher}
                                    onChange={(e) => setTeacher(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Max Student Capacity</label>
                                <input
                                    type="number"
                                    placeholder="e.g. 45"
                                    value={capacity || ""}
                                    onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                    required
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
                                    {editingId ? "Save Changes" : "Create Section"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sections;
