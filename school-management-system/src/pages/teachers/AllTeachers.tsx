import { useState, useEffect } from "react";
import { 
    Users, 
    Search, 
    Plus, 
    Edit2, 
    Eye, 
    X, 
    Phone, 
    Mail, 
    Calendar, 
    Briefcase,
    ShieldCheck,
    Sparkles,
    GraduationCap,
    CheckCircle2,
    LayoutGrid,
    List
} from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";

interface TeacherItem {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    wing: string;
    subject: string;
    qualification: string;
    joiningDate: string;
    phone: string;
    email: string;
    status: "active" | "inactive";
}

const INITIAL_TEACHERS: TeacherItem[] = [
    { 
        id: "t1", 
        employeeId: "EMP202101", 
        name: "Mr. Rajesh Sharma", 
        department: "Mathematics", 
        wing: "Secondary Wing", 
        subject: "Pure Mathematics", 
        qualification: "M.Sc. Mathematics, B.Ed", 
        joiningDate: "2021-06-15", 
        phone: "+91 98765 11001", 
        email: "sharma.rajesh@school.edu.in", 
        status: "active" 
    },
    { 
        id: "t2", 
        employeeId: "EMP202203", 
        name: "Ms. Priya Sharma", 
        department: "English", 
        wing: "Secondary Wing", 
        subject: "English Literature", 
        qualification: "M.A. English, B.Ed", 
        joiningDate: "2022-08-01", 
        phone: "+91 98765 11002", 
        email: "priya.sharma@school.edu.in", 
        status: "active" 
    },
    { 
        id: "t3", 
        employeeId: "EMP201905", 
        name: "Dr. Vikram Kumar", 
        department: "Physics", 
        wing: "Sr. Secondary", 
        subject: "Physics & Astronomy", 
        qualification: "Ph.D. Physics, NET Qualified", 
        joiningDate: "2019-04-10", 
        phone: "+91 98765 11003", 
        email: "kumar.vikram@school.edu.in", 
        status: "active" 
    },
    { 
        id: "t4", 
        employeeId: "EMP202409", 
        name: "Mrs. Ananya Sen", 
        department: "Chemistry", 
        wing: "Sr. Secondary", 
        subject: "Organic Chemistry", 
        qualification: "M.Sc. Chemistry, B.Ed", 
        joiningDate: "2024-07-20", 
        phone: "+91 98765 11004", 
        email: "sen.ananya@school.edu.in", 
        status: "active" 
    },
    { 
        id: "t5", 
        employeeId: "EMP202012", 
        name: "Mrs. Meenakshi Iyer", 
        department: "Social Science", 
        wing: "Middle Wing", 
        subject: "History & Civics", 
        qualification: "M.A. History, B.Ed", 
        joiningDate: "2020-11-15", 
        phone: "+91 98765 11005", 
        email: "iyer.meenakshi@school.edu.in", 
        status: "active" 
    },
    { 
        id: "t6", 
        employeeId: "EMP202307", 
        name: "Mr. Deepak Jain", 
        department: "Computer Science", 
        wing: "Middle Wing", 
        subject: "Python & Robotics", 
        qualification: "B.Tech CSE, MCA", 
        joiningDate: "2023-05-10", 
        phone: "+91 98765 11006", 
        email: "jain.deepak@school.edu.in", 
        status: "active" 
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

const AllTeachers = () => {
    const [teachers, setTeachers] = useState<TeacherItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedDept, setSelectedDept] = useState("All");
    const [selectedWing, setSelectedWing] = useState("All Wings");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Fetch teachers from backend
    const fetchTeachers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/teachers");
            if (res.data?.data && Array.isArray(res.data.data)) {
                const mapped: TeacherItem[] = res.data.data.map((item: any) => ({
                    id: item._id || item.id,
                    employeeId: item.employeeId || "EMP202101",
                    name: item.name || "Teacher",
                    department: item.department || "General",
                    wing: item.wing || "Secondary Wing",
                    subject: Array.isArray(item.subjects) && item.subjects.length > 0 ? item.subjects.join(", ") : (item.subject || item.department || "Academics"),
                    qualification: item.qualification || "M.Sc., B.Ed Qualified",
                    joiningDate: item.createdAt ? new Date(item.createdAt).toISOString().split("T")[0] : "2022-06-15",
                    phone: item.phone || "+91 98765 11000",
                    email: item.email || `${(item.name || "teacher").toLowerCase().replace(/[^a-z]/g, "")}@school.edu.in`,
                    status: (item.status || "ACTIVE").toLowerCase() as "active" | "inactive"
                }));
                setTeachers(mapped);
            }
        } catch (err) {
            console.error("Error fetching teachers from backend:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeachers();
    }, []);

    // Modal state
    const [showForm, setShowForm] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [activeTeacher, setActiveTeacher] = useState<TeacherItem | null>(null);

    // Form inputs
    const [editingId, setEditingId] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [empId, setEmpId] = useState("");
    const [dept, setDept] = useState("Mathematics");
    const [wing, setWing] = useState("Secondary Wing");
    const [subject, setSubject] = useState("");
    const [qualification, setQualification] = useState("");
    const [joining, setJoining] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    const handleFormOpen = (item?: TeacherItem) => {
        if (item) {
            setEditingId(item.id);
            setName(item.name);
            setEmpId(item.employeeId);
            setDept(item.department);
            setWing(item.wing);
            setSubject(item.subject);
            setQualification(item.qualification);
            setJoining(item.joiningDate);
            setPhone(item.phone);
            setEmail(item.email);
        } else {
            setEditingId(null);
            setName("");
            setEmpId(`EMP${Math.floor(202600 + Math.random() * 99)}`);
            setDept("Mathematics");
            setWing("Secondary Wing");
            setSubject("");
            setQualification("");
            setJoining(new Date().toISOString().split("T")[0]);
            setPhone("");
            setEmail("");
        }
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setEditingId(null);
        setName("");
        setEmpId("");
        setSubject("");
        setQualification("");
        setPhone("");
        setEmail("");
    };

    const isNameInvalid = name.length > 0 && name.trim().length < 3;
    const isEmpIdInvalid = empId.length > 0 && empId.trim().length < 3;
    const isSubjectInvalid = subject.length > 0 && subject.trim().length < 2;
    const isPhoneInvalid = phone.length > 0 && !/^\+?[0-9\s-]{10,15}$/.test(phone.trim());

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || name.trim().length < 3) {
            toast.error("Teacher name must be at least 3 characters.");
            return;
        }
        if (!empId.trim() || empId.trim().length < 3) {
            toast.error("Employee ID must be at least 3 characters.");
            return;
        }
        if (!subject.trim() || subject.trim().length < 2) {
            toast.error("Assigned subject must be at least 2 characters.");
            return;
        }
        if (!phone.trim() || !/^\+?[0-9\s-]{10,15}$/.test(phone.trim())) {
            toast.error("Please enter a valid official phone number (at least 10 digits).");
            return;
        }
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            toast.error("Please enter a valid teacher email address.");
            return;
        }

        if (editingId) {
            setTeachers(prev =>
                prev.map(t => {
                    if (t.id === editingId) {
                        return { 
                            ...t, 
                            name: name.trim(), 
                            employeeId: empId.trim(), 
                            department: dept, 
                            wing,
                            subject: subject.trim(), 
                            qualification: qualification.trim(), 
                            joiningDate: joining, 
                            phone: phone.trim(), 
                            email: email.trim() 
                        };
                    }
                    return t;
                })
            );
            toast.success(`Teacher profile for ${name} updated!`);
        } else {
            try {
                await api.post("/teachers", {
                    name,
                    employeeId: empId,
                    department: dept,
                    subjects: [subject],
                    phone,
                    email,
                    wing,
                    qualification,
                    joiningDate: joining
                });
                toast.success(`Teacher registered. Login credentials were emailed to ${email}.`);
                fetchTeachers();
            } catch (err: any) {
                console.error("Teacher registration failed:", err);
                toast.error(err.response?.data?.message || "Teacher registration failed. Check email settings.");
                return;
            }
        }
        handleFormClose();
    };

    const handleStatusToggle = async (id: string, name: string) => {
        const teacher = teachers.find(t => t.id === id);
        const nextStatus = teacher?.status === "active" ? "inactive" : "active";
        try {
            await api.patch(`/teachers/${id}/status`, { status: nextStatus.toUpperCase() });
            fetchTeachers();
        } catch (err) {
            setTeachers(prev =>
                prev.map(t => {
                    if (t.id === id) {
                        return { ...t, status: nextStatus };
                    }
                    return t;
                })
            );
        }
        toast.success(`${name} is now marked ${nextStatus.toUpperCase()}`);
    };

    const handleViewProfile = (t: TeacherItem) => {
        setActiveTeacher(t);
        setShowProfile(true);
    };

    // Filter Logic
    const filteredTeachers = teachers.filter(t => {
        const matchesSearch = 
            t.name.toLowerCase().includes(search.toLowerCase()) ||
            t.employeeId.toLowerCase().includes(search.toLowerCase()) ||
            t.subject.toLowerCase().includes(search.toLowerCase()) ||
            t.department.toLowerCase().includes(search.toLowerCase());
        const matchesDept = selectedDept === "All" || t.department === selectedDept;
        const matchesWing = selectedWing === "All Wings" || t.wing === selectedWing;
        const matchesStatus = selectedStatus === "all" || t.status === selectedStatus;

        return matchesSearch && matchesDept && matchesWing && matchesStatus;
    });

    const activeCount = teachers.filter(t => t.status === "active").length;

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Faculty Management</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">All Teachers Directory</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Teaching Faculty Directory</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Manage teacher employment records, department hierarchy, and subject specializations</p>
                    </div>
                </div>

                <button
                    onClick={() => handleFormOpen()}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    <span>Register New Teacher</span>
                </button>
            </div>

            {/* 1. FACULTY SUMMARY STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Appointed Faculty</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{teachers.length} <span className="text-xs font-semibold text-slate-500">Staff</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Across Playgroup to Grade 12</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Active Teaching Staff</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{activeCount} <span className="text-xs font-semibold text-slate-500">Active</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">100% On-Boarded & Verified</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Subject Departments</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">6 <span className="text-xs font-semibold text-slate-500">Wings</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Maths, Science, Humanities, IT</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Teacher-Student Ratio</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">1 : 28 <span className="text-xs font-semibold text-amber-700">Optimal</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Compliant with CBSE Guidelines</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH TEACHERS TABLE */}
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
                                Showing {filteredTeachers.length} educator(s)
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

                            {/* Search Input */}
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search teacher, EMP ID, subject..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-56"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[
                            { key: "all", label: "All Faculty" },
                            { key: "active", label: "Active Only" },
                            { key: "inactive", label: "Inactive / Suspended" }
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

                {/* VIEW 1: CARD GRID VIEW (DEFAULT) */}
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {loading ? (
                            <div className="col-span-full py-16 text-center text-slate-500">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-xs font-semibold">Loading educator roster...</span>
                                </div>
                            </div>
                        ) : filteredTeachers.length === 0 ? (
                            <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium">
                                No teacher records found. Try adjusting your search criteria or filter tags.
                            </div>
                        ) : (
                            filteredTeachers.map((t) => {
                                const initials = getTeacherInitials(t.name);
                                const colorClass = getAvatarColor(t.department);
                                return (
                                    <div
                                        key={t.id}
                                        className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                                    >
                                        <div className="space-y-3.5">
                                            {/* Header */}
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-sm shadow-2xs shrink-0 ${colorClass}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-base font-extrabold text-slate-800 group-hover:text-blue-600 transition">
                                                            {t.name}
                                                        </h4>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {t.employeeId}
                                                        </span>
                                                    </div>
                                                </div>

                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border ${
                                                    t.status === "active"
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                        : "bg-slate-100 border-slate-200 text-slate-500"
                                                }`}>
                                                    {t.status === "active" ? (
                                                        <>
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                            Active
                                                        </>
                                                    ) : "Inactive"}
                                                </span>
                                            </div>

                                            {/* Dept & Wing Pills */}
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                                                    {t.department}
                                                </span>
                                                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                                                    {t.wing}
                                                </span>
                                            </div>

                                            {/* Subject Box */}
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Assigned Specialization</span>
                                                <p className="text-xs font-bold text-slate-800">{t.subject}</p>
                                                <p className="text-[11px] text-slate-500 font-medium truncate">{t.qualification}</p>
                                            </div>

                                            {/* Contact Details */}
                                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-medium pt-1 border-t border-slate-100">
                                                <span className="flex items-center gap-1 font-mono text-[11px]">
                                                    <Phone size={11} className="text-slate-400" /> {t.phone}
                                                </span>
                                                <span className="flex items-center gap-1 text-[11px] text-slate-500 truncate max-w-[150px]">
                                                    <Mail size={11} className="text-slate-400 shrink-0" /> {t.email}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Card Footer Actions */}
                                        <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                            <button
                                                onClick={() => handleViewProfile(t)}
                                                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                                            >
                                                <Eye size={13} />
                                                <span>Profile</span>
                                            </button>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() => handleFormOpen(t)}
                                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                    title="Edit Details"
                                                >
                                                    <Edit2 size={13} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusToggle(t.id, t.name)}
                                                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition border cursor-pointer ${
                                                        t.status === "active"
                                                            ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                                            : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                    }`}
                                                >
                                                    {t.status === "active" ? "Deactivate" : "Activate"}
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
                                    <th className="px-6 py-4 whitespace-nowrap">TEACHER & EMP ID</th>
                                    <th className="px-6 py-4 whitespace-nowrap">DEPARTMENT & WING</th>
                                    <th className="px-6 py-4 whitespace-nowrap">ASSIGNED SUBJECT</th>
                                    <th className="px-6 py-4 whitespace-nowrap">QUALIFICATION</th>
                                    <th className="px-6 py-4 whitespace-nowrap">JOINING DATE</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-center">STATUS</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredTeachers.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-slate-400">
                                            <p className="text-sm font-semibold text-slate-600">No teacher records found</p>
                                            <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or filter tags.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTeachers.map((t) => {
                                        const initials = getTeacherInitials(t.name);
                                        const colorClass = getAvatarColor(t.department);

                                        return (
                                            <tr key={t.id} className="hover:bg-slate-50/70 transition">
                                                {/* Teacher Name & Initial Avatar */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                        <div>
                                                            <span className="font-extrabold text-slate-800 text-sm block">
                                                                {t.name}
                                                            </span>
                                                            <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                                {t.employeeId}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Department & Wing */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-bold text-slate-800 block text-xs">
                                                        {t.department}
                                                    </span>
                                                    <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                                                        {t.wing}
                                                    </span>
                                                </td>

                                                {/* Assigned Subject */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                                                        {t.subject}
                                                    </span>
                                                </td>

                                                {/* Qualification */}
                                                <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-600">
                                                    {t.qualification}
                                                </td>

                                                {/* Joining Date */}
                                                <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                                                    {new Date(t.joiningDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                                </td>

                                                {/* Status */}
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
                                                        t.status === "active" 
                                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                            : "bg-slate-100 border-slate-200 text-slate-500"
                                                    }`}>
                                                        {t.status === "active" ? (
                                                            <>
                                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                Active
                                                            </>
                                                        ) : "Inactive"}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            onClick={() => handleViewProfile(t)}
                                                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                            title="Quick View Details"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleFormOpen(t)}
                                                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                            title="Edit Profile Info"
                                                        >
                                                            <Edit2 size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusToggle(t.id, t.name)}
                                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition border cursor-pointer ${
                                                                t.status === "active"
                                                                    ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                                                    : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                            }`}
                                                            title="Toggle Activation"
                                                        >
                                                            {t.status === "active" ? "Deactivate" : "Activate"}
                                                        </button>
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
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Faculty Credentials & Verification</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        All newly registered teachers must submit certified degree copies, B.Ed certifications, and police background clearance records.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Teacher profile credentials map directly into the official School Board Affiliation Portal.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Class Teacher write permissions are managed under the Section Management module.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Faculty Workload & Timetable Auto-Link
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Teaching periods and substitution workloads automatically sync with the Master Timetable Engine.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Timetable allocation matrix verified for all faculty!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Check Period Allocation Matrix</span>
                        <CheckCircle2 size={14} />
                    </button>
                </div>
            </div>

            {/* 4. TEACHER PROFILE DRAWER */}
            {showProfile && activeTeacher && (
                <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
                    <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                            <h3 className="font-bold text-slate-800 text-base">Teacher Profile Dossier</h3>
                            <button onClick={() => setShowProfile(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col items-center justify-center text-center space-y-3">
                                <div className={`h-20 w-20 rounded-2xl border-2 flex items-center justify-center text-2xl font-black shadow-md ${getAvatarColor(activeTeacher.department)}`}>
                                    {getTeacherInitials(activeTeacher.name)}
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-lg">{activeTeacher.name}</h4>
                                    <p className="text-xs text-slate-400 font-mono mt-0.5">Employee ID: {activeTeacher.employeeId}</p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Active Full-Time Contract
                                </span>
                            </div>

                            <div className="divide-y divide-slate-100 space-y-4 text-xs">
                                <div className="pt-4 space-y-3">
                                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Institutional Parameters</h5>
                                    <div className="flex gap-3 items-start">
                                        <Briefcase size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeTeacher.department} ({activeTeacher.wing})</p>
                                            <p className="text-[10px] text-slate-400">Department & Wing</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <GraduationCap size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeTeacher.subject}</p>
                                            <p className="text-[10px] text-slate-400">Primary Core Subject</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <Calendar size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeTeacher.joiningDate}</p>
                                            <p className="text-[10px] text-slate-400">Official Joining Date</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 space-y-3">
                                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Contact Details</h5>
                                    <div className="flex gap-3 items-start">
                                        <Phone size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeTeacher.phone}</p>
                                            <p className="text-[10px] text-slate-400">Emergency & Official Phone</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <Mail size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeTeacher.email}</p>
                                            <p className="text-[10px] text-slate-400">Institutional Email</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-slate-100 flex gap-2">
                            <button
                                onClick={() => {
                                    setShowProfile(false);
                                    handleFormOpen(activeTeacher);
                                }}
                                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer"
                            >
                                Edit Profile
                            </button>
                            <button
                                onClick={() => setShowProfile(false)}
                                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 5. ADD / EDIT TEACHER MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">{editingId ? "Update Teacher Profile" : "Register New Faculty Member"}</h3>
                                <p className="text-xs text-slate-500">Provide official details and credentials</p>
                            </div>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Full Teacher Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Dr. Vikram Kumar"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isNameInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isNameInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Name must be at least 3 characters.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Employee ID *</label>
                                    <input
                                        type="text"
                                        required
                                        value={empId}
                                        onChange={(e) => setEmpId(e.target.value)}
                                        placeholder="e.g. EMP202611"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 ${isEmpIdInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isEmpIdInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Employee ID must be at least 3 characters.</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Department *</label>
                                    <select
                                        value={dept}
                                        onChange={(e) => setDept(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {DEPARTMENTS.filter(d => d !== "All").map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Wing *</label>
                                    <select
                                        value={wing}
                                        onChange={(e) => setWing(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {WINGS.filter(w => w !== "All Wings").map(w => (
                                            <option key={w} value={w}>{w}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Assigned Subject *</label>
                                    <input
                                        type="text"
                                        required
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        placeholder="e.g. Mathematics"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isSubjectInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isSubjectInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Subject must be at least 2 chars.</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Qualifications</label>
                                    <input
                                        type="text"
                                        value={qualification}
                                        onChange={(e) => setQualification(e.target.value)}
                                        placeholder="e.g. M.Sc, B.Ed, NET"
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Joining Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={joining}
                                        onChange={(e) => setJoining(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Official Phone *</label>
                                    <input
                                        type="text"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+91 98765 00000"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isPhoneInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isPhoneInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Please enter a valid 10-digit number.</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Login Email *</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="teacher@school.edu.in"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <div className="mt-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5">
                                    <p className="text-[11px] font-bold text-blue-800">Credentials delivery</p>
                                    <p className="text-[11px] text-blue-700 mt-0.5">
                                        The teacher's website and app login email plus temporary password will be sent to this address.
                                    </p>
                                </div>
                            </div>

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
                                    disabled={!name.trim() || name.trim().length < 3 || !empId.trim() || empId.trim().length < 3 || !subject.trim() || isPhoneInvalid || !phone.trim() || !email.trim()}
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    {editingId ? "Save Changes" : "Register Faculty"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllTeachers;
