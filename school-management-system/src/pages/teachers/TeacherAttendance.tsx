import { useState } from "react";
import { 
    CheckSquare, 
    Check, 
    X, 
    Search, 
    Calendar, 
    Clock, 
    ShieldCheck, 
    UserCheck, 
    AlertCircle, 
    Fingerprint, 
    Eye,
    CheckCircle2,
    FileSpreadsheet,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";

interface TeacherAttendanceRecord {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    designation: string;
    presentDays: number;
    totalDays: number;
    attendanceRate: number;
    casualLeaves: number;
    sickLeaves: number;
    todayStatus: "present" | "on_leave" | "half_day" | "late";
    checkInTime: string;
}

interface LeaveRequest {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    type: "Casual Leave" | "Sick Leave" | "Duty Leave" | "Maternity Leave";
    duration: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: "pending" | "approved" | "rejected";
}

const INITIAL_ATTENDANCE: TeacherAttendanceRecord[] = [
    { 
        id: "ta1", 
        employeeId: "EMP202101", 
        name: "Mr. Rajesh Sharma", 
        department: "Mathematics", 
        designation: "Sr. PGT Maths", 
        presentDays: 24, 
        totalDays: 24, 
        attendanceRate: 100, 
        casualLeaves: 0, 
        sickLeaves: 0,
        todayStatus: "present",
        checkInTime: "08:12 AM"
    },
    { 
        id: "ta2", 
        employeeId: "EMP202203", 
        name: "Ms. Priya Sharma", 
        department: "English", 
        designation: "TGT English", 
        presentDays: 23, 
        totalDays: 24, 
        attendanceRate: 95.8, 
        casualLeaves: 1, 
        sickLeaves: 0,
        todayStatus: "present",
        checkInTime: "08:20 AM"
    },
    { 
        id: "ta3", 
        employeeId: "EMP201905", 
        name: "Dr. Vikram Kumar", 
        department: "Physics", 
        designation: "Head of Science / PGT", 
        presentDays: 22, 
        totalDays: 24, 
        attendanceRate: 91.6, 
        casualLeaves: 1, 
        sickLeaves: 1,
        todayStatus: "on_leave",
        checkInTime: "--"
    },
    { 
        id: "ta4", 
        employeeId: "EMP202409", 
        name: "Mrs. Ananya Sen", 
        department: "Chemistry", 
        designation: "PGT Chemistry", 
        presentDays: 22, 
        totalDays: 24, 
        attendanceRate: 91.6, 
        casualLeaves: 2, 
        sickLeaves: 0,
        todayStatus: "on_leave",
        checkInTime: "--"
    },
    { 
        id: "ta5", 
        employeeId: "EMP202012", 
        name: "Mrs. Meenakshi Iyer", 
        department: "Social Science", 
        designation: "TGT Social Studies", 
        presentDays: 24, 
        totalDays: 24, 
        attendanceRate: 100, 
        casualLeaves: 0, 
        sickLeaves: 0,
        todayStatus: "present",
        checkInTime: "08:05 AM"
    },
    { 
        id: "ta6", 
        employeeId: "EMP202307", 
        name: "Mr. Deepak Jain", 
        department: "Computer Science", 
        designation: "IT & CS Mentor", 
        presentDays: 23, 
        totalDays: 24, 
        attendanceRate: 95.8, 
        casualLeaves: 1, 
        sickLeaves: 0,
        todayStatus: "present",
        checkInTime: "08:18 AM"
    }
];

const INITIAL_LEAVES: LeaveRequest[] = [
    { 
        id: "l1", 
        employeeId: "EMP201905", 
        name: "Dr. Vikram Kumar", 
        department: "Physics", 
        type: "Casual Leave", 
        duration: "2 Days", 
        startDate: "2026-08-20", 
        endDate: "2026-08-21", 
        reason: "Family medical consultation in hometown", 
        status: "pending" 
    },
    { 
        id: "l2", 
        employeeId: "EMP202409", 
        name: "Mrs. Ananya Sen", 
        department: "Chemistry", 
        type: "Sick Leave", 
        duration: "1 Day", 
        startDate: "2026-08-18", 
        endDate: "2026-08-18", 
        reason: "Severe migraine and ophthalmologist examination", 
        status: "pending" 
    }
];

const DEPARTMENTS = ["All", "Mathematics", "Physics", "Chemistry", "English", "Social Science", "Computer Science"];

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

const TeacherAttendance = () => {
    const [records, setRecords] = useState<TeacherAttendanceRecord[]>(INITIAL_ATTENDANCE);
    const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
    const [search, setSearch] = useState("");
    const [selectedDept, setSelectedDept] = useState("All");
    const [statusFilter, setStatusFilter] = useState<"ALL" | "PRESENT" | "ON_LEAVE">("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Detail modal
    const [selectedRecord, setSelectedRecord] = useState<TeacherAttendanceRecord | null>(null);

    // Filter logic
    const filteredRecords = records.filter(r => {
        const matchesSearch = 
            r.name.toLowerCase().includes(search.toLowerCase()) ||
            r.employeeId.toLowerCase().includes(search.toLowerCase()) ||
            r.department.toLowerCase().includes(search.toLowerCase());
        const matchesDept = selectedDept === "All" || r.department === selectedDept;
        const matchesStatus = 
            statusFilter === "ALL" ||
            (statusFilter === "PRESENT" && r.todayStatus === "present") ||
            (statusFilter === "ON_LEAVE" && r.todayStatus === "on_leave");

        return matchesSearch && matchesDept && matchesStatus;
    });

    const handleLeaveAction = (id: string, action: "approved" | "rejected", teacherName: string) => {
        setLeaves(prev =>
            prev.map(l => {
                if (l.id === id) {
                    return { ...l, status: action };
                }
                return l;
            })
        );
        if (action === "approved") {
            toast.success(`Leave request for ${teacherName} APPROVED!`);
        } else {
            toast.error(`Leave request for ${teacherName} REJECTED.`);
        }
    };

    const handleToggleTodayStatus = (id: string, name: string) => {
        setRecords(prev =>
            prev.map(r => {
                if (r.id === id) {
                    const newStatus: TeacherAttendanceRecord["todayStatus"] = r.todayStatus === "present" ? "on_leave" : "present";
                    const newCheckIn = newStatus === "present" ? "08:30 AM" : "--";
                    toast.success(`${name} marked as ${newStatus === "present" ? "PRESENT" : "ON LEAVE"} for today.`);
                    return { ...r, todayStatus: newStatus, checkInTime: newCheckIn };
                }
                return r;
            })
        );
    };

    const pendingLeaves = leaves.filter(l => l.status === "pending");
    const presentTodayCount = records.filter(r => r.todayStatus === "present").length;
    const onLeaveTodayCount = records.filter(r => r.todayStatus === "on_leave").length;
    const overallStaffPresence = Math.round(
        (records.reduce((acc, c) => acc + c.attendanceRate, 0) / (records.length || 1))
    );

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Faculty Management</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Attendance & Leaves</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <CheckSquare size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Staff Attendance & Leave Manager</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Track biometric check-in logs, monthly presence benchmarks, and authorize teacher leaves</p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => toast.success("Biometric biometric hardware sync completed! All 48 faculty logs up to date.")}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                    >
                        <Fingerprint size={16} />
                        <span>Sync Biometrics</span>
                    </button>
                </div>
            </div>

            {/* 1. ATTENDANCE SUMMARY STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {/* Today's Staff Presence */}
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Today's Faculty Presence</span>
                        <UserCheck size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{presentTodayCount} <span className="text-xs font-semibold text-slate-500">/ {records.length} Present</span></p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${(presentTodayCount / (records.length || 1)) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1.5">
                        {Math.round((presentTodayCount / (records.length || 1)) * 100)}% on duty this morning
                    </p>
                </div>

                {/* Overall Monthly Rate */}
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Avg Monthly Attendance</span>
                        <Calendar size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{overallStaffPresence}%</p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-blue-600" style={{ width: `${overallStaffPresence}%` }} />
                    </div>
                    <p className="text-[11px] text-blue-700 font-semibold mt-1.5">
                        Institutional target: 90%+
                    </p>
                </div>

                {/* On Approved Leave */}
                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">On Leave Today</span>
                        <Clock size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{onLeaveTodayCount} <span className="text-xs font-semibold text-slate-500">Staff</span></p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-purple-600" style={{ width: `${(onLeaveTodayCount / (records.length || 1)) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-purple-700 font-semibold mt-1.5">
                        Arrangement timetable assigned
                    </p>
                </div>

                {/* Pending Leave Reviews */}
                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pending Leave Requests</span>
                        <AlertCircle size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{pendingLeaves.length} <span className="text-xs font-semibold text-slate-500">Pending</span></p>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full mt-2 overflow-hidden">
                        <div className="h-1.5 rounded-full bg-amber-500" style={{ width: `${pendingLeaves.length > 0 ? 100 : 0}%` }} />
                    </div>
                    <p className="text-[11px] text-amber-700 font-semibold mt-1.5">
                        Awaiting Director Authorization
                    </p>
                </div>
            </div>

            {/* 2. FULL-WIDTH MONTHLY ATTENDANCE ROSTER TABLE */}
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

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredRecords.length} staff member(s)
                            </span>
                        </div>

                        {/* Search Input & View Switcher */}
                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-64">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search teacher, EMP ID, department..."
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

                    {/* Status Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[
                            { key: "ALL", label: "All Faculty" },
                            { key: "PRESENT", label: "Present Today" },
                            { key: "ON_LEAVE", label: "On Leave" }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setStatusFilter(tab.key as typeof statusFilter)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    statusFilter === tab.key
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
                        {filteredRecords.length === 0 ? (
                            <div className="py-12 text-center text-slate-400">
                                <p className="text-sm font-semibold text-slate-600">No staff attendance records found</p>
                                <p className="text-xs text-slate-400 mt-1">Try refining search or filter settings.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredRecords.map((r) => {
                                    const initials = getTeacherInitials(r.name);
                                    const colorClass = getAvatarColor(r.department);

                                    return (
                                        <div
                                            key={r.id}
                                            className="rounded-2xl border border-slate-200 bg-white p-4.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:border-blue-200 group relative"
                                        >
                                            <div className="space-y-3.5">
                                                {/* Header: Teacher Avatar, Name, Dept & Today's Status */}
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs shrink-0 group-hover:scale-105 transition ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <h4 className="font-extrabold text-slate-800 text-sm leading-snug truncate">
                                                                {r.name}
                                                            </h4>
                                                            <p className="font-mono text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                                                                {r.employeeId} • {r.designation}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Status Badge */}
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border shrink-0 ${
                                                        r.todayStatus === "present"
                                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                            : "bg-amber-50 border-amber-200 text-amber-700"
                                                    }`}>
                                                        {r.todayStatus === "present" ? (
                                                            <>
                                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                Present ({r.checkInTime})
                                                            </>
                                                        ) : (
                                                            <>
                                                                <AlertCircle size={11} className="text-amber-600" />
                                                                On Leave
                                                            </>
                                                        )}
                                                    </span>
                                                </div>

                                                {/* Department Pill */}
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 font-bold text-xs">
                                                        {r.department}
                                                    </span>
                                                </div>

                                                {/* Monthly Presence & Rate */}
                                                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-slate-500 font-medium">Monthly Presence</span>
                                                        <span className="font-bold text-slate-800">
                                                            {r.presentDays}/{r.totalDays} Working Days
                                                        </span>
                                                    </div>

                                                    <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-1.5 rounded-full ${
                                                                r.attendanceRate >= 95 ? "bg-emerald-500" : r.attendanceRate >= 85 ? "bg-blue-600" : "bg-amber-500"
                                                            }`}
                                                            style={{ width: `${Math.min(r.attendanceRate, 100)}%` }}
                                                        />
                                                    </div>

                                                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60">
                                                        <span className="text-slate-400 font-medium">Aggregate Ratio</span>
                                                        <span className="font-extrabold text-blue-700">
                                                            {r.attendanceRate}%
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Leaves Quota Grid */}
                                                <div className="grid grid-cols-2 gap-2 text-xs">
                                                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Casual (CL)</span>
                                                        <span className="font-bold text-slate-700">{r.casualLeaves} <span className="text-[10px] font-normal text-slate-400">taken</span></span>
                                                    </div>
                                                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Sick (SL)</span>
                                                        <span className="font-bold text-slate-700">{r.sickLeaves} <span className="text-[10px] font-normal text-slate-400">taken</span></span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Footer Actions */}
                                            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                                                <button
                                                    onClick={() => setSelectedRecord(r)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Eye size={13} />
                                                    <span>Ledger</span>
                                                </button>

                                                <button
                                                    onClick={() => handleToggleTodayStatus(r.id, r.name)}
                                                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition border cursor-pointer shadow-2xs ${
                                                        r.todayStatus === "present"
                                                            ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                                            : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                    }`}
                                                >
                                                    {r.todayStatus === "present" ? "Mark Leave" : "Mark Present"}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <th className="px-6 py-4 whitespace-nowrap">TEACHER & EMP ID</th>
                                <th className="px-6 py-4 whitespace-nowrap">DEPARTMENT</th>
                                <th className="px-6 py-4 whitespace-nowrap">MONTHLY PRESENCE</th>
                                <th className="px-6 py-4 whitespace-nowrap">ATTENDANCE RATE</th>
                                <th className="px-6 py-4 whitespace-nowrap">CASUAL LEAVES (CL)</th>
                                <th className="px-6 py-4 whitespace-nowrap">SICK LEAVES (SL)</th>
                                <th className="px-6 py-4 whitespace-nowrap text-center">TODAY'S STATUS</th>
                                <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-semibold text-slate-600">No staff attendance records found</p>
                                        <p className="text-xs text-slate-400 mt-1">Try refining search or filter settings.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map((r) => {
                                    const initials = getTeacherInitials(r.name);
                                    const colorClass = getAvatarColor(r.department);

                                    return (
                                        <tr key={r.id} className="hover:bg-slate-50/70 transition">
                                            {/* Teacher Name & Initial Avatar */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-extrabold text-slate-800 text-sm block">
                                                            {r.name}
                                                        </span>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {r.employeeId}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Department & Designation */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-bold text-slate-800 block text-xs">
                                                    {r.department}
                                                </span>
                                                <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                                                    {r.designation}
                                                </span>
                                            </td>

                                            {/* Monthly Presence */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-3 text-xs">
                                                        <span className="font-bold text-slate-800">{r.presentDays} / {r.totalDays} Days</span>
                                                    </div>
                                                    <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${
                                                                (r.presentDays / r.totalDays) >= 0.95 ? "bg-emerald-500" : "bg-blue-600"
                                                            }`} 
                                                            style={{ width: `${(r.presentDays / r.totalDays) * 100}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Attendance Rate */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                                    r.attendanceRate >= 95 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                        : "bg-blue-50 border-blue-200 text-blue-700"
                                                }`}>
                                                    {r.attendanceRate}%
                                                </span>
                                            </td>

                                            {/* Casual Leaves */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-bold text-slate-700 text-xs">
                                                    {r.casualLeaves} <span className="text-slate-400 font-normal">/ 12 Used</span>
                                                </span>
                                            </td>

                                            {/* Sick Leaves */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-bold text-slate-700 text-xs">
                                                    {r.sickLeaves} <span className="text-slate-400 font-normal">/ 10 Used</span>
                                                </span>
                                            </td>

                                            {/* Today's Status */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {r.todayStatus === "present" ? (
                                                    <div className="inline-flex flex-col items-center">
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                                                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                                            Present
                                                        </span>
                                                        <span className="text-[10px] text-slate-400 font-mono mt-0.5">In: {r.checkInTime}</span>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700">
                                                        <Clock size={12} className="text-amber-600" />
                                                        On Leave
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setSelectedRecord(r)}
                                                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer border border-slate-200"
                                                        title="View Complete Attendance Ledger"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleTodayStatus(r.id, r.name)}
                                                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition border cursor-pointer ${
                                                            r.todayStatus === "present"
                                                                ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                                                                : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                                        }`}
                                                    >
                                                        {r.todayStatus === "present" ? "Mark Leave" : "Mark Present"}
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

            {/* 3. PENDING LEAVE REQUESTS AUTHORIZATION QUEUE */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                            <Clock size={18} />
                        </div>
                        <div>
                            <h3 className="font-black text-slate-800 text-base">Pending Faculty Leave Authorizations</h3>
                            <p className="text-xs text-slate-500">Review teacher leave applications, emergency requests, and approve arrangement timetable</p>
                        </div>
                    </div>
                    <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
                        {pendingLeaves.length} Awaiting Director Review
                    </span>
                </div>

                {pendingLeaves.length === 0 ? (
                    <div className="py-8 text-center text-slate-400">
                        <CheckCircle2 size={28} className="mx-auto text-emerald-500 mb-1" />
                        <p className="font-semibold text-slate-700 text-sm">All Leave Applications Processed</p>
                        <p className="text-xs text-slate-400 mt-0.5">No pending faculty leave tickets in the queue.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pendingLeaves.map((l) => (
                            <div key={l.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4.5 space-y-3 shadow-2xs flex flex-col justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <div className={`h-9 w-9 rounded-xl border flex items-center justify-center font-black text-xs ${getAvatarColor(l.department)}`}>
                                                {getTeacherInitials(l.name)}
                                            </div>
                                            <div>
                                                <span className="font-extrabold text-slate-800 text-sm block">{l.name}</span>
                                                <span className="text-[11px] text-slate-500 font-medium block">{l.department} ({l.employeeId})</span>
                                            </div>
                                        </div>

                                        <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-700 uppercase whitespace-nowrap">
                                            {l.type}
                                        </span>
                                    </div>

                                    <div className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between text-slate-600 font-semibold">
                                            <span><strong>Duration:</strong> {l.duration}</span>
                                            <span><strong>From:</strong> {l.startDate} to {l.endDate}</span>
                                        </div>
                                        <p className="text-slate-700 italic pt-1 border-t border-slate-100">
                                            "{l.reason}"
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2.5 pt-1">
                                    <button
                                        onClick={() => handleLeaveAction(l.id, "rejected", l.name)}
                                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 py-2 text-xs font-bold transition cursor-pointer"
                                    >
                                        <X size={14} /> Reject Leave
                                    </button>
                                    <button
                                        onClick={() => handleLeaveAction(l.id, "approved", l.name)}
                                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2 text-xs font-bold transition cursor-pointer shadow-xs"
                                    >
                                        <Check size={14} /> Authorize Leave
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {/* Policy Card */}
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Faculty Leave & Quota Policy</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Each full-time academic educator is entitled to 12 Casual Leaves (CL) and 10 Medical/Sick Leaves (SL) per academic session.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Planned leaves of 2+ days require at least 48 hours prior notification for substitute teacher mapping.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Biometric punch logs integrate automatically with the monthly payroll processing engine.</span>
                        </li>
                    </ul>
                </div>

                {/* Biometric Integration Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Fingerprint size={16} className="text-emerald-600" />
                                Biometric Terminal Hardware Status
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                4 Gates Online
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Staff room biometric sensors sync RFID card swipes and fingerprint logs in real-time every 5 minutes.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Detailed monthly staff attendance register PDF exported!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <FileSpreadsheet size={14} />
                        <span>Export Attendance Register (PDF / CSV)</span>
                    </button>
                </div>
            </div>

            {/* 5. TEACHER ATTENDANCE DETAIL MODAL */}
            {selectedRecord && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-md my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-3">
                                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-black text-sm ${getAvatarColor(selectedRecord.department)}`}>
                                    {getTeacherInitials(selectedRecord.name)}
                                </div>
                                <div>
                                    <h3 className="font-black text-white text-base">{selectedRecord.name}</h3>
                                    <p className="text-xs text-slate-400">{selectedRecord.designation} • {selectedRecord.department}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedRecord(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Breakdown */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Monthly Days Present</span>
                                    <span className="text-base font-black text-slate-800">{selectedRecord.presentDays} / {selectedRecord.totalDays} Days</span>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Attendance Rate</span>
                                    <span className="text-base font-black text-emerald-600">{selectedRecord.attendanceRate}%</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Casual Leaves (CL)</span>
                                    <span className="text-base font-black text-slate-800">{selectedRecord.casualLeaves} <span className="text-xs text-slate-400 font-normal">/ 12</span></span>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Sick Leaves (SL)</span>
                                    <span className="text-base font-black text-slate-800">{selectedRecord.sickLeaves} <span className="text-xs text-slate-400 font-normal">/ 10</span></span>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1">
                                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Today's Punch Log</span>
                                <p className="text-xs font-bold text-slate-800">
                                    Status: {selectedRecord.todayStatus.toUpperCase()} (Punch Time: {selectedRecord.checkInTime})
                                </p>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="flex items-center justify-end gap-2.5 p-4 bg-slate-50 border-t border-slate-100 shrink-0">
                            <button
                                onClick={() => setSelectedRecord(null)}
                                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition cursor-pointer"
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

export default TeacherAttendance;
