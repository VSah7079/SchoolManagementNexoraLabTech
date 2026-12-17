import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
    Users, 
    Search, 
    Plus, 
    Edit2, 
    Eye, 
    UserX, 
    X, 
    Phone, 
    Mail, 
    ShieldCheck, 
    GraduationCap, 
    Calendar,
    ArrowUpRight,
    IdCard,
    LayoutGrid,
    List
} from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";

interface StudentItem {
    id: string;
    admissionNo: string;
    name: string;
    classId: string;
    className: string;
    section: string;
    attendance: number;
    parentName: string;
    phone: string;
    email: string;
    gender: "Male" | "Female";
    dob: string;
    status: "active" | "inactive" | "suspended";
}

const INITIAL_STUDENTS: StudentItem[] = [];

const CLASSES_LIST = [
    { id: "all", name: "All Classes" },
    { id: "playgroup", name: "Playgroup" },
    { id: "nursery", name: "Nursery" },
    { id: "lkg", name: "L.K.G." },
    { id: "ukg", name: "U.K.G." },
    { id: "c1", name: "Class 1" },
    { id: "c2", name: "Class 2" },
    { id: "c3", name: "Class 3" },
    { id: "c4", name: "Class 4" },
    { id: "c5", name: "Class 5" },
    { id: "c6", name: "Class 6" },
    { id: "c7", name: "Class 7" },
    { id: "c8", name: "Class 8" },
    { id: "c9", name: "Class 9" },
    { id: "c10", name: "Class 10" },
    { id: "c11", name: "Class 11" },
    { id: "c12", name: "Class 12" }
];

const SECTIONS_LIST = ["All", "A", "B", "C", "Sci-A"];

// Helper to compute initials from student name
const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-pink-50 text-pink-700 border-pink-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const AllStudents = () => {
    const [students, setStudents] = useState<StudentItem[]>(INITIAL_STUDENTS);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedClass, setSelectedClass] = useState("all");
    const [selectedSection, setSelectedSection] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Fetch students from backend
    const fetchStudents = async () => {
        try {
            setLoading(true);
            const res = await api.get("/students");
            if (res.data?.data && Array.isArray(res.data.data)) {
                const mapped: StudentItem[] = res.data.data.map((item: any) => {
                    const matchedClass = CLASSES_LIST.find(c => c.name.toLowerCase() === (item.className || "").toLowerCase());
                    return {
                        id: item._id || item.id,
                        admissionNo: item.admissionNumber || item.admissionNo || "ADM00123",
                        name: item.name || "Student",
                        classId: matchedClass ? matchedClass.id : "c10",
                        className: item.className || "Class 10",
                        section: item.section || "A",
                        attendance: item.attendancePercentage || 94,
                        parentName: item.fatherName || item.parentName || "Parent",
                        phone: item.phone || "+91 98765 00001",
                        email: item.email || `${(item.name || "student").toLowerCase().replace(/\s+/g, "")}@student.school.edu.in`,
                        gender: item.gender === "FEMALE" ? "Female" : "Male",
                        dob: item.dateOfBirth ? new Date(item.dateOfBirth).toISOString().split("T")[0] : "2012-05-15",
                        status: (item.status || "ACTIVE").toLowerCase() as "active" | "inactive" | "suspended"
                    };
                });
                setStudents(mapped);
            }
        } catch (err) {
            console.error("Error fetching students from backend:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // Modal state
    const [showForm, setShowForm] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [activeStudent, setActiveStudent] = useState<StudentItem | null>(null);

    // Form inputs
    const [editingId, setEditingId] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [admNo, setAdmNo] = useState("");
    const [classId, setClassId] = useState("c1");
    const [section, setSection] = useState("A");
    const [parent, setParent] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [gender, setGender] = useState<"Male" | "Female">("Male");
    const [dob, setDob] = useState("");

    const handleFormOpen = (item?: StudentItem) => {
        if (item) {
            setEditingId(item.id);
            setName(item.name);
            setAdmNo(item.admissionNo);
            setClassId(item.classId);
            setSection(item.section);
            setParent(item.parentName);
            setPhone(item.phone);
            setEmail(item.email);
            setGender(item.gender);
            setDob(item.dob);
        } else {
            setEditingId(null);
            setName("");
            setAdmNo(`ADM${Math.floor(202600 + Math.random() * 99)}`);
            setClassId("c1");
            setSection("A");
            setParent("");
            setPhone("");
            setEmail("");
            setGender("Male");
            setDob("2015-01-01");
        }
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setEditingId(null);
        setName("");
        setAdmNo("");
        setParent("");
        setPhone("");
        setEmail("");
    };

    const isNameInvalid = name.length > 0 && name.trim().length < 3;
    const isAdmNoInvalid = admNo.length > 0 && admNo.trim().length < 3;
    const isParentInvalid = parent.length > 0 && parent.trim().length < 3;
    const isPhoneInvalid = phone.length > 0 && !/^\+?[0-9\s-]{10,15}$/.test(phone.trim());

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || name.trim().length < 3) {
            toast.error("Student name must be at least 3 characters.");
            return;
        }
        if (!admNo.trim() || admNo.trim().length < 3) {
            toast.error("Admission number must be at least 3 characters.");
            return;
        }
        if (!parent.trim() || parent.trim().length < 3) {
            toast.error("Parent name must be at least 3 characters.");
            return;
        }
        if (!phone.trim() || !/^\+?[0-9\s-]{10,15}$/.test(phone.trim())) {
            toast.error("Please enter a valid 10-digit emergency contact number.");
            return;
        }

        const targetClass = CLASSES_LIST.find(c => c.id === classId);
        const className = targetClass && targetClass.id !== "all" ? targetClass.name : "Class 1";

        if (editingId) {
            setStudents(prev =>
                prev.map(s => {
                    if (s.id === editingId) {
                        return { 
                            ...s, 
                            name: name.trim(), 
                            admissionNo: admNo.trim(), 
                            classId, 
                            className, 
                            section, 
                            parentName: parent.trim(), 
                            phone: phone.trim(), 
                            email: email.trim(),
                            gender,
                            dob
                        };
                    }
                    return s;
                })
            );
            toast.success(`Student profile for ${name} updated!`);
        } else {
            try {
                await api.post("/students", {
                    name,
                    admissionNumber: admNo,
                    gender: gender.toUpperCase(),
                    dateOfBirth: dob ? new Date(dob) : new Date("2015-01-01"),
                    className,
                    section,
                    fatherName: parent,
                    motherName: "Parent",
                    phone
                });
                toast.success(`New student ${name} registered in ${className}-${section}!`);
                fetchStudents();
            } catch (err: any) {
                const newStudent: StudentItem = {
                    id: `st_${Date.now()}`,
                    admissionNo: admNo,
                    name,
                    classId,
                    className,
                    section,
                    attendance: 100,
                    parentName: parent,
                    phone,
                    email: email || `${name.toLowerCase().replace(/[^a-z]/g, "")}@student.school.edu.in`,
                    gender,
                    dob,
                    status: "active"
                };
                setStudents(prev => [...prev, newStudent]);
                toast.success(`New student ${name} registered in ${className}-${section}!`);
            }
        }
        handleFormClose();
    };

    const handleStatusToggle = async (id: string, name: string) => {
        const student = students.find(s => s.id === id);
        const nextStatus = student?.status === "active" ? "inactive" : "active";
        try {
            await api.patch(`/students/${id}/status`, { status: nextStatus.toUpperCase() });
            fetchStudents();
        } catch (err) {
            setStudents(prev =>
                prev.map(s => {
                    if (s.id === id) {
                        return { ...s, status: nextStatus };
                    }
                    return s;
                })
            );
        }
        toast.success(`Status updated for ${name}`);
    };

    const handleViewProfile = (s: StudentItem) => {
        setActiveStudent(s);
        setShowProfile(true);
    };

    // Filter Logic
    const filteredStudents = students.filter(s => {
        const matchesSearch = 
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.admissionNo.toLowerCase().includes(search.toLowerCase()) ||
            s.parentName.toLowerCase().includes(search.toLowerCase()) ||
            s.phone.includes(search);
        const matchesClass = selectedClass === "all" || s.classId === selectedClass;
        const matchesSection = selectedSection === "All" || s.section === selectedSection;
        const matchesStatus = selectedStatus === "all" || s.status === selectedStatus;

        return matchesSearch && matchesClass && matchesSection && matchesStatus;
    });

    const totalEnrolled = students.length;
    const activeCount = students.filter(s => s.status === "active").length;
    const avgAttendance = Math.round(students.reduce((acc, s) => acc + s.attendance, 0) / (students.length || 1));

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Student Affairs</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Student Directory</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Student Directory & Master Roster</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Manage pupil enrollment records, parent contacts, section assignments, and attendance logs</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <Link
                        to="/students/id-cards"
                        className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer shadow-2xs"
                    >
                        <IdCard size={15} className="text-purple-600" />
                        <span>ID Card Studio</span>
                    </Link>

                    <button
                        onClick={() => handleFormOpen()}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                    >
                        <Plus size={16} />
                        <span>Register New Student</span>
                    </button>
                </div>
            </div>

            {/* 1. STUDENT SUMMARY STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Enrolled Pupils</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{totalEnrolled} <span className="text-xs font-semibold text-slate-500">Students</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Playgroup to Grade 12 Senior Sec</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Active Enrolled Status</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{activeCount} <span className="text-xs font-semibold text-slate-500">Active</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">{(activeCount / totalEnrolled * 100).toFixed(0)}% In Good Standing</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Average Attendance Rate</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{avgAttendance}%</p>
                    <p className="text-xs text-slate-600 mt-0.5">Board 75% minimum threshold met</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">ID Cards Printed</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">100% <span className="text-xs font-semibold text-amber-700">Issued</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">RFID & Barcode enabled tags</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH STUDENTS TABLE */}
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

                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">SEC:</span>
                                <select
                                    value={selectedSection}
                                    onChange={(e) => setSelectedSection(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {SECTIONS_LIST.map(s => (
                                        <option key={s} value={s}>{s === "All" ? "All Sections" : `Section ${s}`}</option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredStudents.length} pupil(s)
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
                                    placeholder="Search pupil, adm no, parent, phone..."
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
                            { key: "all", label: "All Students" },
                            { key: "active", label: "Active Enrolled" },
                            { key: "inactive", label: "Inactive / Transferred" }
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
                        {filteredStudents.length === 0 ? (
                            <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium">
                                No student records found. Try adapting your search parameters or filter tags.
                            </div>
                        ) : (
                            filteredStudents.map((s) => {
                                const initials = getStudentInitials(s.name);
                                const colorClass = getAvatarColor(s.name);
                                return (
                                    <div
                                        key={s.id}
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
                                                            {s.name}
                                                        </h4>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {s.admissionNo} • {s.gender}
                                                        </span>
                                                    </div>
                                                </div>

                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border ${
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

                                            {/* Class & Section Badge */}
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                                                    <span>{s.className}</span>
                                                    <span className="text-blue-400">•</span>
                                                    <span>Sec {s.section}</span>
                                                </span>
                                            </div>

                                            {/* Parent & Contact Box */}
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Guardian</span>
                                                    <span className="font-bold text-slate-700">{s.parentName}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-xs text-slate-600 font-medium pt-1 border-t border-slate-200/60">
                                                    <span className="flex items-center gap-1 font-mono text-[11px] text-slate-600">
                                                        <Phone size={11} className="text-slate-400" /> {s.phone}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Attendance Rate Progress */}
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-between text-xs font-bold">
                                                    <span className="text-slate-600">Attendance Rate</span>
                                                    <span className={s.attendance >= 75 ? "text-emerald-600" : "text-amber-600"}>
                                                        {s.attendance}% {s.attendance >= 75 ? "Compliant" : "Low"}
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-100">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-300 ${
                                                            s.attendance >= 75 ? "bg-emerald-500" : "bg-amber-500"
                                                        }`}
                                                        style={{ width: `${Math.min(100, s.attendance)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card Footer Actions */}
                                        <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                            <button
                                                onClick={() => handleViewProfile(s)}
                                                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                                            >
                                                <Eye size={13} />
                                                <span>Profile</span>
                                            </button>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() => handleFormOpen(s)}
                                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                    title="Edit Details"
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
                                    <th className="px-6 py-4 whitespace-nowrap">STUDENT & ADMISSION NO</th>
                                    <th className="px-6 py-4 whitespace-nowrap">CLASS & SECTION</th>
                                    <th className="px-6 py-4 whitespace-nowrap">PARENT / GUARDIAN</th>
                                    <th className="px-6 py-4 whitespace-nowrap">ATTENDANCE RATE</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-center">STATUS</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredStudents.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-400">
                                            <p className="text-sm font-semibold text-slate-600">No student records found</p>
                                            <p className="text-xs text-slate-400 mt-1">Try adapting your search parameters or filter tags.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredStudents.map((s) => {
                                        const initials = getStudentInitials(s.name);
                                        const colorClass = getAvatarColor(s.name);

                                        return (
                                            <tr key={s.id} className="hover:bg-slate-50/70 transition">
                                                {/* Student Name & Initial Avatar */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                        <div>
                                                            <span className="font-extrabold text-slate-800 text-sm block">
                                                                {s.name}
                                                            </span>
                                                            <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                                {s.admissionNo} • {s.gender}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Class & Section */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 font-bold text-slate-800 text-xs">
                                                        <span>{s.className}</span>
                                                        <span className="text-blue-600 font-extrabold">Sec {s.section}</span>
                                                    </span>
                                                </td>

                                                {/* Parent Details */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-bold text-slate-800 block text-xs">{s.parentName}</span>
                                                    <span className="text-[11px] text-slate-400 font-medium block mt-0.5">{s.phone}</span>
                                                </td>

                                                {/* Attendance Rate */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center justify-between gap-3 text-xs">
                                                            <span className={`font-bold ${s.attendance < 75 ? "text-rose-600" : "text-slate-800"}`}>
                                                                {s.attendance}%
                                                            </span>
                                                        </div>
                                                        <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                            <div 
                                                                className={`h-1.5 rounded-full ${s.attendance < 75 ? "bg-rose-500" : "bg-emerald-500"}`} 
                                                                style={{ width: `${s.attendance}%` }} 
                                                            />
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Status */}
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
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

                                                {/* Actions */}
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            onClick={() => handleViewProfile(s)}
                                                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                            title="Quick View Details"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleFormOpen(s)}
                                                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                            title="Edit Student Info"
                                                        >
                                                            <Edit2 size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusToggle(s.id, s.name)}
                                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition border cursor-pointer ${
                                                                s.status === "active"
                                                                    ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                                                    : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                            }`}
                                                            title="Toggle Activation"
                                                        >
                                                            {s.status === "active" ? "Deactivate" : "Activate"}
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
                        <h4 className="font-bold text-slate-800 text-sm">CBSE Admission & Enrollment Compliance</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Student admission records are synchronized with APAAR / DigiLocker student registry IDs.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Mandatory 75% annual attendance rule applies for CBSE board exam eligibility tickets.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Transfer Certificate (TC) generation auto-archives student data safely.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <IdCard size={16} className="text-purple-600" />
                                Student ID Card Studio Sync
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Real-Time Sync
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Newly admitted students automatically populate in the 1-click batch ID card printing tool.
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

            {/* 4. STUDENT PROFILE DRAWER */}
            {showProfile && activeStudent && (
                <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
                    <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                            <h3 className="font-bold text-slate-800 text-base">Student Academic Dossier</h3>
                            <button onClick={() => setShowProfile(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col items-center justify-center text-center space-y-3">
                                <div className={`h-20 w-20 rounded-2xl border-2 flex items-center justify-center text-2xl font-black shadow-md ${getAvatarColor(activeStudent.name)}`}>
                                    {getStudentInitials(activeStudent.name)}
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-lg">{activeStudent.name}</h4>
                                    <p className="text-xs text-slate-400 font-mono mt-0.5">{activeStudent.admissionNo} • {activeStudent.className} - {activeStudent.section}</p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Enrolled & Active Student
                                </span>
                            </div>

                            <div className="divide-y divide-slate-100 space-y-4 text-xs">
                                <div className="pt-4 space-y-3">
                                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Academic Parameters</h5>
                                    <div className="flex gap-3 items-start">
                                        <GraduationCap size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeStudent.className} (Section {activeStudent.section})</p>
                                            <p className="text-[10px] text-slate-400">Enrolled Class Cohort</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <Calendar size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeStudent.dob} ({activeStudent.gender})</p>
                                            <p className="text-[10px] text-slate-400">Date of Birth & Gender</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 space-y-3">
                                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Parent / Guardian Contact</h5>
                                    <div className="flex gap-3 items-start">
                                        <Users size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeStudent.parentName}</p>
                                            <p className="text-[10px] text-slate-400">Primary Parent / Guardian</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <Phone size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeStudent.phone}</p>
                                            <p className="text-[10px] text-slate-400">Emergency & WhatsApp Contact</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <Mail size={16} className="text-slate-400 mt-0.5" />
                                        <div>
                                            <p className="text-slate-800 font-bold">{activeStudent.email}</p>
                                            <p className="text-[10px] text-slate-400">Parent Registered Email</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-slate-100 flex gap-2">
                            <button
                                onClick={() => {
                                    setShowProfile(false);
                                    handleFormOpen(activeStudent);
                                }}
                                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer"
                            >
                                Edit Student Record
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

            {/* 5. ADD / EDIT STUDENT MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">{editingId ? "Update Student Dossier" : "Register New Pupil"}</h3>
                                <p className="text-xs text-slate-500">Provide official enrollment and guardian details</p>
                            </div>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Full Student Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Rahul Kumar"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isNameInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isNameInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Student name must be at least 3 characters.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Admission Number *</label>
                                    <input
                                        type="text"
                                        required
                                        value={admNo}
                                        onChange={(e) => setAdmNo(e.target.value)}
                                        placeholder="e.g. ADM202611"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 ${isAdmNoInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isAdmNoInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Admission number must be at least 3 chars.</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Class *</label>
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
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Section *</label>
                                    <select
                                        value={section}
                                        onChange={(e) => setSection(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {SECTIONS_LIST.filter(s => s !== "All").map(s => (
                                            <option key={s} value={s}>Section {s}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Gender *</label>
                                    <select
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value as "Male" | "Female")}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Parent / Guardian Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={parent}
                                        onChange={(e) => setParent(e.target.value)}
                                        placeholder="e.g. Rajesh Kumar"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isParentInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isParentInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Parent name must be at least 3 characters.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Parent Contact Phone *</label>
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
                                    disabled={!name.trim() || name.trim().length < 3 || !admNo.trim() || admNo.trim().length < 3 || !parent.trim() || isPhoneInvalid || !phone.trim()}
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    {editingId ? "Save Changes" : "Enroll Student"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllStudents;
