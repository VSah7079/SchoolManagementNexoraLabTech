import { useEffect, useState, type FormEvent } from "react";
import {
    Users2,
    Search,
    Plus,
    Edit2,
    Eye,
    UserX,
    X,
    User,
    Phone,
    Mail,
    Briefcase,
    ShieldCheck,
    Sparkles,
    CheckCircle2,
    LayoutGrid,
    List,
    Loader2,
    Trash2
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

interface LinkedChild {
    _id: string;
    name: string;
    admissionNumber?: string;
    className?: string;
    section?: string;
}

interface ParentItem {
    id: string;
    name: string;
    phone: string;
    email: string;
    occupation: string;
    children: LinkedChild[];
    status: "active" | "inactive";
}

interface BackendParent {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    occupation?: string;
    children?: LinkedChild[];
    status?: string;
}

const getParentInitials = (fullName: string) => {
    const cleanName = fullName.replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, "").trim();
    const parts = cleanName.split(" ").filter(Boolean);
    if (parts.length === 0) return "PR";
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-indigo-50 text-indigo-700 border-indigo-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-pink-50 text-pink-700 border-pink-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    return fallback;
};

const mapBackendParent = (p: BackendParent): ParentItem => ({
    id: p._id,
    name: p.name || "Parent",
    phone: p.phone || "",
    email: p.email || "",
    occupation: p.occupation || "Guardian",
    children: Array.isArray(p.children) ? p.children : [],
    status: p.status === "INACTIVE" ? "inactive" : "active"
});

const AllParents = () => {
    const [parents, setParents] = useState<ParentItem[]>([]);
    const [availableStudents, setAvailableStudents] = useState<LinkedChild[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Modal state
    const [showForm, setShowForm] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [activeParent, setActiveParent] = useState<ParentItem | null>(null);

    // Form inputs
    const [editingId, setEditingId] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [occupation, setOccupation] = useState("");
    const [selectedChildIds, setSelectedChildIds] = useState<string[]>([]);

    const loadParentsAndStudents = async () => {
        try {
            const [parentsRes, studentsRes] = await Promise.all([
                api.get<{ data: BackendParent[] }>("/parents"),
                api.get<{ data: LinkedChild[] }>("/students")
            ]);
            if (Array.isArray(parentsRes.data?.data)) {
                setParents(parentsRes.data.data.map(mapBackendParent));
            }
            if (Array.isArray(studentsRes.data?.data)) {
                setAvailableStudents(studentsRes.data.data);
            }
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to load parents directory"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            api.get<{ data: BackendParent[] }>("/parents"),
            api.get<{ data: LinkedChild[] }>("/students")
        ])
            .then(([parentsRes, studentsRes]) => {
                if (!active) return;
                if (Array.isArray(parentsRes.data?.data)) {
                    setParents(parentsRes.data.data.map(mapBackendParent));
                }
                if (Array.isArray(studentsRes.data?.data)) {
                    setAvailableStudents(studentsRes.data.data);
                }
            })
            .catch((err: unknown) => {
                if (!active) return;
                toast.error(getErrorMessage(err, "Failed to load parents directory"));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setShowForm(false);
                setShowProfile(false);
            }
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, []);

    const handleFormOpen = (item?: ParentItem) => {
        if (item) {
            setEditingId(item.id);
            setName(item.name);
            setPhone(item.phone);
            setEmail(item.email);
            setOccupation(item.occupation);
            setSelectedChildIds(item.children.map((c) => c._id));
        } else {
            setEditingId(null);
            setName("");
            setPhone("");
            setEmail("");
            setOccupation("");
            setSelectedChildIds([]);
        }
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setEditingId(null);
    };

    const toggleChildSelection = (studentId: string) => {
        setSelectedChildIds((prev) =>
            prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
        );
    };

    const handleSave = async (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !phone.trim()) {
            toast.error("Parent name and contact phone are required.");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                name: name.trim(),
                phone: phone.trim(),
                email: email.trim(),
                occupation: occupation.trim() || "Guardian",
                children: selectedChildIds
            };

            if (editingId) {
                const res = await api.patch<{ data: BackendParent }>(`/parents/${editingId}`, payload);
                const updated = mapBackendParent(res.data.data);
                setParents((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
                toast.success(`Updated parent profile for ${updated.name}!`);
            } else {
                const res = await api.post<{ data: BackendParent }>("/parents", payload);
                const created = mapBackendParent(res.data.data);
                setParents((prev) => [created, ...prev]);
                toast.success(`Registered parent ${created.name} successfully!`);
            }
            handleFormClose();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to save parent record"));
        } finally {
            setSaving(false);
        }
    };

    const handleStatusToggle = async (item: ParentItem) => {
        const nextStatusUpper = item.status === "active" ? "INACTIVE" : "ACTIVE";
        try {
            await api.patch(`/parents/${item.id}`, { status: nextStatusUpper });
            setParents((prev) =>
                prev.map((p) =>
                    p.id === item.id ? { ...p, status: nextStatusUpper === "ACTIVE" ? "active" : "inactive" } : p
                )
            );
            toast.success(`Marked ${item.name} as ${nextStatusUpper.toLowerCase()}!`);
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update parent status"));
        }
    };

    const handleDeleteParent = async (item: ParentItem) => {
        if (!window.confirm(`Delete parent profile for ${item.name}?`)) return;
        try {
            await api.delete(`/parents/${item.id}`);
            setParents((prev) => prev.filter((p) => p.id !== item.id));
            toast.success(`Removed ${item.name} from directory`);
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to delete parent record"));
        }
    };

    const handleViewProfile = (item: ParentItem) => {
        setActiveParent(item);
        setShowProfile(true);
    };

    const filteredParents = parents.filter((p) => {
        const q = search.toLowerCase();
        const matchesSearch =
            q === "" ||
            p.name.toLowerCase().includes(q) ||
            p.phone.toLowerCase().includes(q) ||
            p.email.toLowerCase().includes(q) ||
            p.occupation.toLowerCase().includes(q) ||
            p.children.some((child) => child.name.toLowerCase().includes(q));

        const matchesStatus = selectedStatus === "all" || p.status === selectedStatus;
        return matchesSearch && matchesStatus;
    });

    const totalParents = parents.length;
    const activeParents = parents.filter((p) => p.status === "active").length;
    const inactiveParents = parents.filter((p) => p.status === "inactive").length;
    const totalLinkedChildren = parents.reduce((sum, p) => sum + p.children.length, 0);

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl w-full pb-12">
            {/* 1. Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Panel / Parents / All Parents Directory
            </div>

            {/* 2. Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users2 size={24} />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">Parents &amp; Guardians Directory</h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Manage live guardian profiles, occupation info, contact details, and link student wards.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <button
                        onClick={loadParentsAndStudents}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                    >
                        Refresh
                    </button>
                    <button
                        onClick={() => handleFormOpen()}
                        className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition cursor-pointer shadow-sm"
                    >
                        <Plus size={15} />
                        <span>Register Parent</span>
                    </button>
                </div>
            </div>

            {/* 3. Top KPI Summary Banner */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Guardians</p>
                        <p className="text-2xl font-extrabold text-slate-900 tabular-nums">{totalParents}</p>
                        <p className="text-[11px] font-medium text-slate-400">Registered Directory</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
                        <Users2 size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Guardians</p>
                        <p className="text-2xl font-extrabold text-emerald-600 tabular-nums">{activeParents}</p>
                        <p className="text-[11px] font-medium text-emerald-600">Synced with portal</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                        <CheckCircle2 size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Linked Student Wards</p>
                        <p className="text-2xl font-extrabold text-purple-600 tabular-nums">{totalLinkedChildren}</p>
                        <p className="text-[11px] font-medium text-slate-400">Total enrolled children</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100 shrink-0">
                        <Sparkles size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Inactive Accounts</p>
                        <p className="text-2xl font-extrabold text-slate-700 tabular-nums">{inactiveParents}</p>
                        <p className="text-[11px] font-medium text-slate-400">Paused / Archived</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center border border-slate-200 shrink-0">
                        <ShieldCheck size={22} />
                    </div>
                </div>
            </div>

            {/* 4. Filter & View Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="relative flex-1 sm:max-w-md">
                    <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by parent name, phone, email, or child..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active Only</option>
                        <option value="inactive">Inactive Only</option>
                    </select>

                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-1.5 rounded-lg transition cursor-pointer ${
                                viewMode === "grid" ? "bg-white text-blue-600 shadow-2xs" : "text-slate-400 hover:text-slate-700"
                            }`}
                            title="Grid View"
                        >
                            <LayoutGrid size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode("table")}
                            className={`p-1.5 rounded-lg transition cursor-pointer ${
                                viewMode === "table" ? "bg-white text-blue-600 shadow-2xs" : "text-slate-400 hover:text-slate-700"
                            }`}
                            title="Table View"
                        >
                            <List size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* 5. Empty State or Grid / Table View */}
            {filteredParents.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                    <Users2 className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                    <h3 className="text-sm font-bold text-slate-800">No Parent Profiles Found</h3>
                    <p className="text-xs text-slate-500 mt-1">
                        Click "Register Parent" to add a guardian and link their enrolled child.
                    </p>
                </div>
            ) : viewMode === "grid" ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredParents.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4 min-w-0"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2.5">
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                        <div
                                            className={`h-11 w-11 rounded-2xl border font-extrabold text-sm flex items-center justify-center shrink-0 ${getAvatarColor(
                                                p.name
                                            )}`}
                                        >
                                            {getParentInitials(p.name)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-sm text-slate-900 truncate">{p.name}</h3>
                                            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                                                <Briefcase size={11} className="shrink-0" />
                                                <span className="truncate">{p.occupation || "Guardian"}</span>
                                            </span>
                                        </div>
                                    </div>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${
                                            p.status === "active"
                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                : "bg-slate-100 text-slate-600 border border-slate-200"
                                        }`}
                                    >
                                        {p.status}
                                    </span>
                                </div>

                                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Phone size={12} className="text-slate-400 shrink-0" />
                                        <span className="font-mono truncate">{p.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Mail size={12} className="text-slate-400 shrink-0" />
                                        <span className="truncate">{p.email || "No email provided"}</span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">
                                        Linked Student Wards ({p.children.length})
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {p.children.length === 0 ? (
                                            <span className="text-[11px] italic text-slate-400">No students linked yet</span>
                                        ) : (
                                            p.children.map((child) => (
                                                <span
                                                    key={child._id}
                                                    className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-semibold"
                                                >
                                                    {child.name} {child.className ? `(${child.className})` : ""}
                                                </span>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                <button
                                    onClick={() => handleViewProfile(p)}
                                    className="flex-1 min-w-[90px] py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                                >
                                    <Eye size={13} /> View
                                </button>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button
                                        onClick={() => handleFormOpen(p)}
                                        className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 transition cursor-pointer"
                                        title="Edit Parent"
                                    >
                                        <Edit2 size={13} />
                                    </button>
                                    <button
                                        onClick={() => handleStatusToggle(p)}
                                        className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-600 transition cursor-pointer"
                                        title="Toggle Active / Inactive"
                                    >
                                        <UserX size={13} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteParent(p)}
                                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                                        title="Delete Parent"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                                <th className="px-5 py-3.5">Parent Name</th>
                                <th className="px-5 py-3.5">Contact &amp; Email</th>
                                <th className="px-5 py-3.5">Occupation</th>
                                <th className="px-5 py-3.5">Linked Children</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredParents.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/70 transition">
                                    <td className="px-5 py-3.5 font-bold text-slate-900 whitespace-nowrap">{p.name}</td>
                                    <td className="px-5 py-3.5">
                                        <div className="font-mono text-slate-700 whitespace-nowrap">{p.phone}</div>
                                        <div className="text-[11px] text-slate-400 truncate max-w-[180px]">{p.email || "—"}</div>
                                    </td>
                                    <td className="px-5 py-3.5 text-slate-600">{p.occupation || "Guardian"}</td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex flex-wrap gap-1">
                                            {p.children.length === 0 ? (
                                                <span className="text-slate-400 italic">None</span>
                                            ) : (
                                                p.children.map((c) => (
                                                    <span
                                                        key={c._id}
                                                        className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold"
                                                    >
                                                        {c.name}
                                                    </span>
                                                ))
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                                p.status === "active"
                                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                            }`}
                                        >
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                onClick={() => handleViewProfile(p)}
                                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                                                title="View Profile"
                                            >
                                                <Eye size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleFormOpen(p)}
                                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 cursor-pointer"
                                                title="Edit Parent"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleStatusToggle(p)}
                                                className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-600 cursor-pointer"
                                                title="Toggle Status"
                                            >
                                                <UserX size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteParent(p)}
                                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                                                title="Delete Parent"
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

            {/* Modal 1: Register / Edit Parent */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleSave}
                        className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-base sm:text-lg font-black text-slate-900">
                                    {editingId ? "Edit Parent Profile" : "Register Parent / Guardian"}
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">Save details and link enrolled student wards</p>
                            </div>
                            <button
                                type="button"
                                onClick={handleFormClose}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Rajesh Kumar"
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 focus:bg-white focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1">Phone Number *</label>
                                    <input
                                        type="text"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+91 98765 43210"
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 focus:bg-white focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="parent@gmail.com"
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 focus:bg-white focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1">Occupation</label>
                                    <input
                                        type="text"
                                        value={occupation}
                                        onChange={(e) => setOccupation(e.target.value)}
                                        placeholder="e.g. Businessperson / Engineer"
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 focus:bg-white focus:outline-none focus:border-blue-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-600 mb-1.5">
                                    Link Enrolled Students ({selectedChildIds.length} selected)
                                </label>
                                {availableStudents.length === 0 ? (
                                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-400 italic">
                                        No students registered in school yet.
                                    </div>
                                ) : (
                                    <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2 space-y-1">
                                        {availableStudents.map((st) => {
                                            const checked = selectedChildIds.includes(st._id);
                                            return (
                                                <label
                                                    key={st._id}
                                                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer transition ${
                                                        checked ? "bg-blue-50 text-blue-900" : "hover:bg-white"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => toggleChildSelection(st._id)}
                                                            className="h-3.5 w-3.5 rounded text-blue-600"
                                                        />
                                                        <span className="font-bold truncate">{st.name}</span>
                                                    </div>
                                                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                                        {st.className || ""} {st.section ? `- ${st.section}` : ""}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 sm:p-5 border-t border-slate-200 flex items-center justify-end gap-2 bg-slate-50 shrink-0">
                            <button
                                type="button"
                                onClick={handleFormClose}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-black text-white shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                            >
                                {saving ? <Loader2 size={14} className="animate-spin" /> : editingId ? "Save Changes" : "Register Parent"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal 2: Parent Profile View */}
            {showProfile && activeParent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-black text-base shrink-0">
                                    {getParentInitials(activeParent.name)}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-base font-black text-slate-900 truncate">{activeParent.name}</h3>
                                    <p className="text-xs text-slate-500">{activeParent.occupation || "Guardian"}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowProfile(false)}
                                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-5 sm:p-6 space-y-3 text-xs">
                            <div className="flex items-center gap-2 text-slate-700">
                                <Phone size={14} className="text-slate-400" />
                                <span className="font-mono font-bold">{activeParent.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-700">
                                <Mail size={14} className="text-slate-400" />
                                <span className="break-all">{activeParent.email || "Not provided"}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-700">
                                <User size={14} className="text-slate-400" />
                                <span className="uppercase font-bold">{activeParent.status}</span>
                            </div>

                            <div className="pt-3 border-t border-slate-100">
                                <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-2">
                                    Enrolled Wards
                                </span>
                                {activeParent.children.length === 0 ? (
                                    <span className="text-slate-400 italic">No students linked</span>
                                ) : (
                                    <div className="space-y-1.5">
                                        {activeParent.children.map((c) => (
                                            <div key={c._id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                                                <span className="font-bold text-slate-800">{c.name}</span>
                                                <span className="font-mono text-slate-500">
                                                    {c.admissionNumber || ""} {c.className ? `• ${c.className}` : ""}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
                            <button
                                onClick={() => setShowProfile(false)}
                                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 text-xs font-bold cursor-pointer"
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

export default AllParents;
