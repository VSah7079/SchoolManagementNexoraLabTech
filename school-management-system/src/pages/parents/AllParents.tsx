import { useState } from "react";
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
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface ParentItem {
    id: string;
    name: string;
    phone: string;
    email: string;
    occupation: string;
    children: string[]; // Names of children
    status: "active" | "inactive";
}

const INITIAL_PARENTS: ParentItem[] = [
    { id: "pr1", name: "Rajesh Kumar", phone: "+91 98765 00200", email: "parent@school.com", occupation: "Businessperson", children: ["Rahul Kumar"], status: "active" },
    { id: "pr2", name: "Anil Sharma", phone: "+91 98765 00002", email: "anil.sharma@gmail.com", occupation: "Software Engineer", children: ["Priya Sharma"], status: "active" },
    { id: "pr3", name: "Sanjay Verma", phone: "+91 98765 00003", email: "sanjay.verma@yahoo.com", occupation: "Doctor", children: ["Aman Verma"], status: "active" },
    { id: "pr4", name: "Karan Raina", phone: "+91 98765 00004", email: "karan.raina@gmail.com", occupation: "Bank Manager", children: ["Suresh Raina"], status: "active" },
    { id: "pr5", name: "Murthy Teja", phone: "+91 98765 00005", email: "murthy.teja@rediffmail.com", occupation: "Professor", children: ["Divya Teja"], status: "inactive" },
    { id: "pr6", name: "Meenakshi Sen", phone: "+91 98765 22002", email: "meena.sen@gmail.com", occupation: "Architect", children: ["Sana Sen"], status: "active" }
];

const getParentInitials = (fullName: string) => {
    const cleanName = fullName.replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, "").trim();
    const parts = cleanName.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-indigo-50 text-indigo-700 border-indigo-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const AllParents = () => {
    const [parents, setParents] = useState<ParentItem[]>(INITIAL_PARENTS);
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
    const [childrenInput, setChildrenInput] = useState("");

    const handleFormOpen = (item?: ParentItem) => {
        if (item) {
            setEditingId(item.id);
            setName(item.name);
            setPhone(item.phone);
            setEmail(item.email);
            setOccupation(item.occupation);
            setChildrenInput(item.children.join(", "));
        } else {
            setEditingId(null);
            setName("");
            setPhone("");
            setEmail("");
            setOccupation("");
            setChildrenInput("");
        }
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setEditingId(null);
        setName("");
        setPhone("");
        setEmail("");
        setOccupation("");
        setChildrenInput("");
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !phone) return;

        const childrenList = childrenInput
            ? childrenInput.split(",").map(c => c.trim()).filter(Boolean)
            : [];

        if (editingId) {
            setParents(prev =>
                prev.map(p => {
                    if (p.id === editingId) {
                        return { 
                            ...p, 
                            name, 
                            phone, 
                            email, 
                            occupation, 
                            children: childrenList 
                        };
                    }
                    return p;
                })
            );
            toast.success(`Updated parent details for ${name}!`);
        } else {
            const newItem: ParentItem = {
                id: `pr${Date.now()}`,
                name,
                phone,
                email,
                occupation,
                children: childrenList,
                status: "active"
            };
            setParents(prev => [...prev, newItem]);
            toast.success(`Registered parent ${name} successfully!`);
        }
        handleFormClose();
    };

    const handleStatusToggle = (id: string) => {
        setParents(prev =>
            prev.map(p => {
                if (p.id === id) {
                    const nextStatus = p.status === "active" ? "inactive" : "active";
                    toast.success(`Marked ${p.name} as ${nextStatus}!`);
                    return { ...p, status: nextStatus };
                }
                return p;
            })
        );
    };

    const handleViewProfile = (item: ParentItem) => {
        setActiveParent(item);
        setShowProfile(true);
    };

    // Filter Logic
    const filteredParents = parents.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.phone.toLowerCase().includes(search.toLowerCase()) ||
            p.email.toLowerCase().includes(search.toLowerCase()) ||
            p.children.some(child => child.toLowerCase().includes(search.toLowerCase()));
        
        const matchesStatus = selectedStatus === "all" || p.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // KPI stats
    const totalParents = parents.length;
    const activeParents = parents.filter(p => p.status === "active").length;
    const inactiveParents = parents.filter(p => p.status === "inactive").length;
    const totalLinkedChildren = parents.reduce((sum, p) => sum + p.children.length, 0);

    return (
        <div className="space-y-6 max-w-7xl w-full">
            {/* 1. Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Panel / Parents / All Parents Directory
            </div>

            {/* 2. Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users2 size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Parents & Guardians Directory</h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Manage parent profiles, occupation information, contact details, and link student wards.
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => handleFormOpen()}
                    className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition cursor-pointer shadow-sm self-start sm:self-auto"
                >
                    <Plus size={15} />
                    <span>Register Parent</span>
                </button>
            </div>

            {/* 3. Top KPI Summary Banner */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Guardians</p>
                        <p className="text-2xl font-extrabold text-slate-900">{totalParents}</p>
                        <p className="text-[11px] font-medium text-slate-400">Registered Directory</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                        <Users2 size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Portal Logins</p>
                        <p className="text-2xl font-extrabold text-emerald-600">{activeParents}</p>
                        <p className="text-[11px] font-medium text-emerald-700">Mobile App Synced</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                        <CheckCircle2 size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Linked Student Wards</p>
                        <p className="text-2xl font-extrabold text-indigo-600">{totalLinkedChildren}</p>
                        <p className="text-[11px] font-medium text-indigo-700">Enrolled Students</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                        <User size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Inactive Accounts</p>
                        <p className="text-2xl font-extrabold text-amber-600">{inactiveParents}</p>
                        <p className="text-[11px] font-medium text-amber-700">Pending Verification</p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                        <UserX size={22} />
                    </div>
                </div>
            </div>

            {/* 4. Search, Filters, and View Switcher Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex flex-1 flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search parents by name, phone, email, or student ward..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-blue-600 shadow-2xs"
                        />
                    </div>

                    <div className="w-full sm:w-48">
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-600 shadow-2xs cursor-pointer"
                        >
                            <option value="all">All Statuses</option>
                            <option value="active">Active Accounts</option>
                            <option value="inactive">Inactive Accounts</option>
                        </select>
                    </div>
                </div>

                {/* View Switcher Toggle */}
                <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-xl border border-slate-200 self-end sm:self-auto shrink-0">
                    <button
                        onClick={() => setViewMode("grid")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "grid"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Card Grid View"
                    >
                        <LayoutGrid size={14} />
                        <span>Cards</span>
                    </button>
                    <button
                        onClick={() => setViewMode("table")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "table"
                                ? "bg-white text-blue-600 shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Table Register View"
                    >
                        <List size={14} />
                        <span>Table</span>
                    </button>
                </div>
            </div>

            {/* 5. Directory Container (Card Grid View default, Table View option) */}
            {viewMode === "grid" ? (
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredParents.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                        >
                            <div>
                                {/* Header: Avatar, Name, ID & Status Badge */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-sm border shrink-0 shadow-xs ${getAvatarColor(p.name)}`}>
                                            {getParentInitials(p.name)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                                {p.name}
                                            </h3>
                                            <p className="text-[11px] text-slate-400 font-mono">ID: {p.id}</p>
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xxs font-bold border shrink-0 ${
                                        p.status === "active"
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                            : "bg-slate-100 border-slate-200 text-slate-500"
                                    }`}>
                                        {p.status === "active" ? <CheckCircle2 size={10} /> : <UserX size={10} />}
                                        {p.status === "active" ? "Active" : "Inactive"}
                                    </span>
                                </div>

                                {/* Occupation & Contact details */}
                                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Briefcase size={12} className="text-slate-400" /> Occupation
                                        </span>
                                        <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg text-xxs font-semibold">
                                            {p.occupation || "General"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Phone size={12} className="text-slate-400" /> Phone
                                        </span>
                                        <span className="font-semibold text-slate-700 text-xs">
                                            {p.phone}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Mail size={12} className="text-slate-400" /> Email
                                        </span>
                                        <span className="font-medium text-slate-600 text-xs truncate max-w-[170px]" title={p.email}>
                                            {p.email}
                                        </span>
                                    </div>
                                </div>

                                {/* Linked Student Wards */}
                                <div className="mt-4 pt-3 border-t border-slate-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                            <User size={11} className="text-slate-400" /> Linked Wards
                                        </span>
                                        <span className="text-xxs font-semibold text-slate-400">
                                            {p.children.length} ward{p.children.length !== 1 ? "s" : ""}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {p.children.map((child, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-flex items-center rounded-lg bg-blue-50 px-2 py-1 text-xxs font-bold text-blue-700 border border-blue-100"
                                            >
                                                {child}
                                            </span>
                                        ))}
                                        {p.children.length === 0 && (
                                            <span className="text-slate-400 text-xxs italic">No children registered</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                <button
                                    onClick={() => handleViewProfile(p)}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                                >
                                    <Eye size={13} />
                                    <span>Profile</span>
                                </button>
                                <button
                                    onClick={() => handleFormOpen(p)}
                                    className="flex items-center justify-center p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 transition cursor-pointer"
                                    title="Edit Parent Details"
                                >
                                    <Edit2 size={13} />
                                </button>
                                <button
                                    onClick={() => handleStatusToggle(p.id)}
                                    className={`flex items-center justify-center p-2 rounded-xl transition cursor-pointer ${
                                        p.status === "active"
                                            ? "bg-amber-50 hover:bg-amber-100 text-amber-700"
                                            : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                    }`}
                                    title={p.status === "active" ? "Deactivate Parent" : "Activate Parent"}
                                >
                                    {p.status === "active" ? <UserX size={13} /> : <CheckCircle2 size={13} />}
                                </button>
                            </div>
                        </div>
                    ))}

                    {filteredParents.length === 0 && (
                        <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                            No guardians matching the selected filter criteria.
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-5 py-3.5">Guardian Info</th>
                                    <th className="px-5 py-3.5">Contact Details</th>
                                    <th className="px-5 py-3.5">Occupation</th>
                                    <th className="px-5 py-3.5">Linked Wards</th>
                                    <th className="px-5 py-3.5">Account Status</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                                {filteredParents.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/60 transition">
                                        <td className="px-5 py-3.5 font-bold text-slate-900 flex items-center gap-2.5">
                                            <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs border shrink-0 ${getAvatarColor(p.name)}`}>
                                                {getParentInitials(p.name)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{p.name}</p>
                                                <p className="text-[10px] text-slate-400 font-mono">ID: {p.id}</p>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-slate-700 flex items-center gap-1"><Phone size={11} className="text-slate-400" /> {p.phone}</p>
                                            <p className="text-xxs text-slate-400 mt-0.5 flex items-center gap-1"><Mail size={11} className="text-slate-400" /> {p.email}</p>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600 font-medium">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xxs font-semibold">
                                                {p.occupation || "General"}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex flex-wrap gap-1">
                                                {p.children.map((child, idx) => (
                                                    <span key={idx} className="inline-flex items-center rounded-lg bg-blue-50 px-2 py-0.5 text-xxs font-bold text-blue-700 border border-blue-100">
                                                        {child}
                                                    </span>
                                                ))}
                                                {p.children.length === 0 && (
                                                    <span className="text-slate-400 text-xxs italic">No children linked</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xxs font-bold border ${
                                                p.status === "active" 
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                    : "bg-slate-100 border-slate-200 text-slate-500"
                                            }`}>
                                                {p.status === "active" ? <CheckCircle2 size={10} /> : <UserX size={10} />}
                                                {p.status === "active" ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => handleViewProfile(p)}
                                                    className="rounded-lg p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                                                    title="Quick View Details"
                                                >
                                                    <Eye size={13} />
                                                </button>
                                                <button
                                                    onClick={() => handleFormOpen(p)}
                                                    className="rounded-lg p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 transition cursor-pointer"
                                                    title="Edit Parent Info"
                                                >
                                                    <Edit2 size={13} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusToggle(p.id)}
                                                    className="rounded-lg p-1.5 bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-500 transition cursor-pointer"
                                                    title="Toggle Active/Inactive"
                                                >
                                                    <UserX size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 6. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Parent Portal Security & Mobile App Access Protocol</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Parents registered in this directory receive automated one-time credentials for fee payments, report card downloads, and live bus tracking.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Multiple children under the same family are unified under a single parent account.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Emergency SMS alerts are sent strictly to the verified mobile phone listed in this directory.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Automated Parent Broadcast Gateway
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                WhatsApp Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Broadcast circulars, upcoming exam schedules, and holiday announcements directly to parent WhatsApp numbers with delivery receipts.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Parent broadcast gateway verified and active!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Check Parent Communication Health</span>
                    </button>
                </div>
            </div>

            {/* Profile Drawer Side-Overlay */}
            {showProfile && activeParent && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
                    <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                            <h3 className="font-bold text-slate-900 text-base">Quick Profile Details</h3>
                            <button onClick={() => setShowProfile(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col items-center justify-center text-center space-y-3">
                                <div className={`h-20 w-20 rounded-2xl flex items-center justify-center text-2xl font-extrabold border ${getAvatarColor(activeParent.name)}`}>
                                    {getParentInitials(activeParent.name)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-lg">{activeParent.name}</h4>
                                    <p className="text-xs text-slate-400">Guardian Account • ID: {activeParent.id}</p>
                                </div>
                            </div>

                            <div className="divide-y divide-slate-100 space-y-4 text-xs">
                                <div className="pt-4 space-y-3">
                                    <h5 className="font-bold text-slate-400 uppercase tracking-wider text-xxs">Contact Details</h5>
                                    <div className="flex gap-3 items-center">
                                        <Phone size={15} className="text-slate-400" />
                                        <p className="text-slate-800 font-semibold">{activeParent.phone}</p>
                                    </div>
                                    <div className="flex gap-3 items-center">
                                        <Mail size={15} className="text-slate-400" />
                                        <p className="text-slate-800 font-semibold truncate">{activeParent.email || "No email added"}</p>
                                    </div>
                                </div>

                                <div className="pt-4 space-y-3">
                                    <h5 className="font-bold text-slate-400 uppercase tracking-wider text-xxs">Professional Details</h5>
                                    <div className="flex gap-3 items-center">
                                        <Briefcase size={15} className="text-slate-400" />
                                        <p className="text-slate-800 font-semibold">{activeParent.occupation || "Not Specified"}</p>
                                    </div>
                                </div>

                                <div className="pt-4 space-y-3">
                                    <h5 className="font-bold text-slate-400 uppercase tracking-wider text-xxs">Linked Student Wards</h5>
                                    <div className="flex flex-col gap-2">
                                        {activeParent.children.map((child, idx) => (
                                            <div key={idx} className="flex gap-2 items-center bg-blue-50/60 p-2.5 rounded-xl border border-blue-100">
                                                <User size={14} className="text-blue-600" />
                                                <span className="font-bold text-slate-800">{child}</span>
                                            </div>
                                        ))}
                                        {activeParent.children.length === 0 && (
                                            <p className="text-slate-400 text-xs italic">No child profiles linked yet.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add / Edit Parent Modal Overlay */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden space-y-4 p-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-900 text-base">
                                {editingId ? "Update Parent Profile" : "Register New Parent"}
                            </h3>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Full Name *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Rajesh Kumar"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none"
                                    required
                                />
                            </div>
                            <div className="grid gap-3 grid-cols-2">
                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Phone Number *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. +91 98765 00200"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="e.g. parent@school.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Occupation</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Businessperson / Software Engineer"
                                    value={occupation}
                                    onChange={(e) => setOccupation(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Linked Children (Comma Separated)</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Rahul Kumar, Priya Sharma"
                                    value={childrenInput}
                                    onChange={(e) => setChildrenInput(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none"
                                />
                            </div>
                            <div className="flex gap-2 pt-4 border-t border-slate-100 justify-end">
                                <button
                                    type="button"
                                    onClick={handleFormClose}
                                    className="rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-bold text-white transition cursor-pointer shadow-sm"
                                >
                                    Save Guardian
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllParents;
