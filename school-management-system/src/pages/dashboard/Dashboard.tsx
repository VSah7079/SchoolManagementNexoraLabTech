import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
    ResponsiveContainer,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    BarChart,
    Bar,
    Cell,
    AreaChart,
    Area,
    Legend
} from "recharts";
import {
    GraduationCap,
    Users,
    CheckSquare,
    DollarSign,
    ArrowUpRight,
    Clock,
    Award,
    FileText,
    FileEdit,
    Loader2,
    Building2,
    Bus,
    Printer,
    Megaphone,
    CreditCard,
    ClipboardSignature,
    ShieldCheck,
    Send,
    X,
    Sparkles,
    CheckCircle2,
    XCircle,
    Download,
    QrCode,
    Calendar,
    BookOpen,
    UserCheck,
    MessageSquare,
    Layers,
    ChevronRight
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import {
    getStudentReportCard,
    getStoredBranding,
    subscribeToReportCardUpdates,
    type SchoolBranding
} from "../../services/reportCardStore";

// ----------------------------------------------------
// SHARED CONSTANTS & DATA SETS
// ----------------------------------------------------

const ACADEMIC_TREND_DATA = [
    { name: "Term 1 (Jul)", score: 72.4, distinction: 34, target: 80 },
    { name: "Mid-Term (Oct)", score: 78.8, distinction: 41, target: 82 },
    { name: "Term 2 (Dec)", score: 83.5, distinction: 48, target: 85 },
    { name: "Pre-Boards (Feb)", score: 87.2, distinction: 54, target: 88 }
];

const FINANCIAL_FLOW_DATA = [
    { month: "Apr", inflow: 52.4, outflow: 34.2, surplus: 18.2 },
    { month: "May", inflow: 44.8, outflow: 33.5, surplus: 11.3 },
    { month: "Jun", inflow: 38.2, outflow: 35.1, surplus: 3.1 },
    { month: "Jul", inflow: 64.5, outflow: 36.8, surplus: 27.7 },
    { month: "Aug", inflow: 41.2, outflow: 34.9, surplus: 6.3 },
    { month: "Sep", inflow: 48.6, outflow: 35.5, surplus: 13.1 }
];

const WING_DISTRIBUTION = [
    { wing: "Pre-Primary (Play-UKG)", count: 1240, percentage: 14.7, color: "#EC4899", bg: "bg-pink-500", text: "text-pink-600" },
    { wing: "Primary Wing (1st-5th)", count: 2460, percentage: 29.2, color: "#3B82F6", bg: "bg-blue-500", text: "text-blue-600" },
    { wing: "Middle Wing (6th-8th)", count: 2120, percentage: 25.2, color: "#8B5CF6", bg: "bg-purple-500", text: "text-purple-600" },
    { wing: "Secondary Wing (9th-10th)", count: 1480, percentage: 17.6, color: "#10B981", bg: "bg-emerald-500", text: "text-emerald-600" },
    { wing: "Sr. Secondary (11th-12th)", count: 1120, percentage: 13.3, color: "#F59E0B", bg: "bg-amber-500", text: "text-amber-600" }
];

const ADMISSION_FUNNEL_DATA = [
    { name: "Inquiries", count: 420, fill: "#3B82F6" },
    { name: "Applications", count: 312, fill: "#6366F1" },
    { name: "Interviews", count: 260, fill: "#8B5CF6" },
    { name: "Approved", count: 220, fill: "#EC4899" },
    { name: "Confirmed", count: 184, fill: "#10B981" }
];

const INITIAL_TEACHER_ACTIVITY = [
    { id: 1, name: "Mr. Sharma", subject: "Mathematics (9-12)", attendance: 100, syllabus: 92, lessonPlan: 96, grading: 98, status: "Active" },
    { id: 2, name: "Ms. Priya Sharma", subject: "English Literature", attendance: 96, syllabus: 88, lessonPlan: 92, grading: 94, status: "Active" },
    { id: 3, name: "Dr. R. K. Gupta", subject: "Physics (11-12)", attendance: 94, syllabus: 85, lessonPlan: 90, grading: 92, status: "Active" },
    { id: 4, name: "Mrs. Anita Verma", subject: "Biology & EVS", attendance: 100, syllabus: 95, lessonPlan: 100, grading: 96, status: "Active" },
    { id: 5, name: "Mr. Vikram Joshi", subject: "Computer Science & AI", attendance: 92, syllabus: 90, lessonPlan: 88, grading: 90, status: "Active" }
];

const FLEET_STATUS = [
    { id: "BUS-01", route: "Sector 14 to Campus (Route A)", driver: "Ramesh Singh", speed: "34 km/h", status: "On Time", students: "42/45" },
    { id: "BUS-02", route: "Dwarka Express Line (Route B)", driver: "Manoj Kumar", speed: "28 km/h", status: "On Time", students: "38/40" },
    { id: "BUS-03", route: "City Center Corridor (Route C)", driver: "Suresh Yadav", speed: "12 km/h", status: "Traffic Delay (8m)", students: "44/45" },
    { id: "BUS-04", route: "Green Park & Vasant Kunj (Route D)", driver: "Harish Paul", speed: "36 km/h", status: "On Time", students: "39/40" }
];

const INITIAL_LEAVE_REQUESTS = [
    { id: "lr1", teacher: "Mr. Ajay Malhotra", dept: "Chemistry (11-12)", type: "Medical Leave", days: "2 Days (Oct 14-15)", substitute: "Dr. R. K. Gupta", status: "PENDING" },
    { id: "lr2", teacher: "Ms. Neha Sinha", dept: "Primary Social Studies", type: "Casual Leave", days: "1 Day (Oct 16)", substitute: "Mrs. Anita Verma", status: "PENDING" }
];

const INITIAL_CERT_REQUESTS = [
    { id: "cert-1", studentName: "Rahul Kumar", classSection: "Class 10-A", certType: "Bonafide Certificate", purpose: "Passport Application", status: "PENDING" },
    { id: "cert-2", studentName: "Pooja Hegde", classSection: "Class 10-B", certType: "Character Certificate", purpose: "Inter-School State Sports", status: "PENDING" },
    { id: "cert-3", studentName: "Amit Sharma", classSection: "Class 11-A", certType: "Transfer Certificate (TC)", purpose: "Parent Job Relocation", status: "PENDING" }
];

const RECENT_TRANSACTIONS = [
    { id: "TXN-9021", student: "Aarav Sharma", class: "Class 10-A", amount: "₹18,500", type: "Tuition + Lab Fee", method: "UPI / PhonePe", time: "10 mins ago" },
    { id: "TXN-9020", student: "Diya Patel", class: "Playgroup-B", amount: "₹12,000", type: "Term 2 Fee", method: "Credit Card", time: "24 mins ago" },
    { id: "TXN-9019", student: "Karan Johar", class: "Class 12-Science", amount: "₹24,000", type: "Board Exam + Lab", method: "Net Banking", time: "45 mins ago" },
    { id: "TXN-9018", student: "Ananya Saxena", class: "Class 6-C", amount: "₹14,500", type: "Quarterly Fee", method: "Cash / Counter", time: "1 hour ago" }
];

interface DashboardWingItem {
    wing: string;
    count: number;
    percentage: number;
    bg: string;
}

interface DashboardTeacherActivityItem {
    id: string | number;
    name: string;
    subject?: string;
    department?: string;
    attendance?: number;
    syllabus?: number;
    lessonPlan?: number;
    grading?: number;
}

interface DashboardTransactionItem {
    id: string;
    student: string;
    class: string;
    amount: string;
    type: string;
    method: string;
    time: string;
}

interface DashboardFunnelItem {
    name: string;
    count: number;
    fill?: string;
}

interface DashboardSummary {
    counts?: {
        totalStudents?: number;
        activeStudents?: number;
        totalTeachers?: number;
        activeTeachers?: number;
        totalParents?: number;
        pendingAdmissions?: number;
        pendingLeaves?: number;
    };
    attendance?: {
        avgAttendance?: number;
        presentToday?: number;
        totalToday?: number;
    };
    finance?: {
        totalFeeTarget?: number;
        totalFeeCollected?: number;
        totalFeePending?: number;
        totalExpenses?: number;
        netSurplus?: number;
        collectionRate?: number;
    };
    academicTrend?: { name: string; score: number; distinction: number; target: number }[];
    financialFlow?: { month: string; inflow: number; outflow: number; surplus: number }[];
    wingDistribution?: DashboardWingItem[];
    admissionFunnel?: DashboardFunnelItem[];
    teacherActivity?: DashboardTeacherActivityItem[];
    recentTransactions?: DashboardTransactionItem[];
    leaveRequests?: Array<{
        _id?: string;
        id?: string;
        applicantName?: string;
        teacherName?: string;
        studentName?: string;
        department?: string;
        applicantType?: string;
        leaveType?: string;
        durationDays?: number;
        remarks?: string;
        status?: string;
    }>;
}

interface StudentProfileData {
    name?: string;
    rollNo?: string;
    className?: string;
    section?: string;
    admissionNumber?: string;
    admissionNo?: string;
    fatherName?: string;
    parentName?: string;
    motherName?: string;
    phone?: string;
    attendancePercentage?: number;
    attendance?: number;
}

const DashboardPage = () => {
    const { user } = useAuth();
    const rawRole = (user?.role || "DIRECTOR").toUpperCase();
    const role = rawRole === "ADMIN" || rawRole === "TRUSTEE" ? "DIRECTOR" : rawRole;

    const [studentProfile, setStudentProfile] = useState<StudentProfileData | null>(null);
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [loading, setLoading] = useState(true);

    // Director Dashboard Active Sub-Tab
    const [activeTab, setActiveTab] = useState<"overview" | "finance" | "academics" | "operations">("overview");

    // Principal Dashboard Active Sub-Tab
    const [principalTab, setPrincipalTab] = useState<"overview" | "approvals" | "academics" | "roster">("overview");

    // Modals state
    const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);
    const [briefingModalOpen, setBriefingModalOpen] = useState(false);
    const [marksheetModalOpen, setMarksheetModalOpen] = useState(false);
    const [reportTerm] = useState<"term2" | "term1" | "midterm">("term2");

    // Interactive Forms state
    const [broadcastTitle, setBroadcastTitle] = useState("");
    const [broadcastMessage, setBroadcastMessage] = useState("");
    const [broadcastAudience, setBroadcastAudience] = useState<"all" | "students" | "parents" | "teachers">("all");
    const [broadcastUrgency, setBroadcastUrgency] = useState<"normal" | "high" | "emergency">("normal");

    // State for Approvals (Leaves & Certificates)
    const [leaveRequests, setLeaveRequests] = useState(INITIAL_LEAVE_REQUESTS);
    const [certRequests, setCertRequests] = useState(INITIAL_CERT_REQUESTS);

    // Parent Ward Switcher State (Child Selector)
    const [selectedChildIndex, setSelectedChildIndex] = useState(0);
    const mockChildren = [
        { name: "Rahul Kumar", rollNo: "12", className: "Class 10", section: "A", admissionNo: "ADM202601", bus: "BUS-01 (Route A)", attendance: 94.0 },
        { name: "Diya Kumar", rollNo: "06", className: "Class 5", section: "B", admissionNo: "ADM202642", bus: "BUS-01 (Route A)", attendance: 96.5 }
    ];

    // Live clock and date
    const [currentDateTime, setCurrentDateTime] = useState("");

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const dateStr = now.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            });
            const timeStr = now.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });
            setCurrentDateTime(`${dateStr} • ${timeStr}`);
        };
        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    const fetchSummary = async () => {
        try {
            const res = await api.get("/academics/dashboard-summary");
            if (res.data?.data) {
                const data = res.data.data;
                setSummary(data);
                if (data.leaveRequests && data.leaveRequests.length > 0) {
                    setLeaveRequests(data.leaveRequests.map((r: NonNullable<DashboardSummary["leaveRequests"]>[number]) => ({
                        id: r._id || r.id || "",
                        teacher: r.applicantName || r.teacherName || r.studentName || "Faculty Member",
                        dept: r.department || r.applicantType || "Academics",
                        type: r.leaveType || "Casual Leave",
                        days: `${r.durationDays || 1} Day(s)`,
                        substitute: r.remarks || "Assigned",
                        status: r.status || "PENDING"
                    })));
                }
            }
        } catch (err) {
            console.error("Error loading dashboard summary:", err);
        }
    };

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                await fetchSummary();
                if (role === "STUDENT" || role === "PARENT") {
                    try {
                        const endpoint = role === "STUDENT" ? "/students/profile/me" : "/parents/profile/me";
                        const res = await api.get(endpoint);
                        const data = res.data.data;
                        if (role === "STUDENT") {
                            setStudentProfile(data);
                        } else {
                            if (data?.children && data.children.length > 0) {
                                setStudentProfile(data.children[0]);
                            }
                        }
                    } catch (err) {
                        console.error("Error loading dashboard profile:", err);
                    }
                }
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, [role]);

    const [dashboardBranding, setDashboardBranding] = useState<SchoolBranding>(() => getStoredBranding(user?.schoolName));

    // Live subscription to Director / Teacher modifications in Report Card Studio
    useEffect(() => {
        const unsubscribe = subscribeToReportCardUpdates(() => {
            setDashboardBranding(getStoredBranding(user?.schoolName));
        });
        return unsubscribe;
    }, [user?.schoolName]);

    const getStudentData = () => {
        const currentChild = role === "PARENT" ? mockChildren[selectedChildIndex] : null;
        const identifier = currentChild?.admissionNo || studentProfile?.admissionNumber || studentProfile?.name || user?.name || user?.email || "Rahul Kumar";
        const stored = getStudentReportCard(identifier);

        if (currentChild) {
            return {
                ...stored,
                name: currentChild.name,
                className: currentChild.className,
                section: currentChild.section,
                admissionNo: currentChild.admissionNo,
                rollNo: currentChild.rollNo,
                attendance: currentChild.attendance
            };
        }

        if (studentProfile) {
            return {
                ...stored,
                name: studentProfile.name || stored.name,
                className: studentProfile.className || stored.className,
                section: studentProfile.section || stored.section,
                admissionNo: studentProfile.admissionNumber || stored.admissionNo,
                fatherName: studentProfile.fatherName || studentProfile.parentName || stored.fatherName,
                motherName: studentProfile.motherName || stored.motherName,
                phone: studentProfile.phone || "+91 98765 00200",
                attendance: studentProfile.attendancePercentage || stored.attendance
            };
        }

        return {
            ...stored,
            phone: "+91 98765 00200"
        };
    };

    // Leave approval handlers
    const handleApproveLeave = async (id: string, teacherName: string) => {
        try {
            await api.patch(`/teachers/leaves/${id}/status`, { status: "APPROVED" });
            setLeaveRequests(prev => prev.map(req => req.id === id ? { ...req, status: "APPROVED" } : req));
            toast.success(`Leave approved for ${teacherName}. Substitute notified.`);
            fetchSummary();
        } catch {
            toast.error("Failed to update leave status on server.");
        }
    };

    const handleRejectLeave = async (id: string, teacherName: string) => {
        try {
            await api.patch(`/teachers/leaves/${id}/status`, { status: "REJECTED" });
            setLeaveRequests(prev => prev.map(req => req.id === id ? { ...req, status: "REJECTED" } : req));
            toast.error(`Leave request rejected for ${teacherName}.`);
            fetchSummary();
        } catch {
            toast.error("Failed to reject leave status on server.");
        }
    };

    // Certificate approval handler for Principal
    const handleApproveCert = (id: string, studentName: string) => {
        setCertRequests(prev => prev.map(c => c.id === id ? { ...c, status: "APPROVED" } : c));
        toast.success(`Official Certificate approved & digitally signed for ${studentName}!`);
    };

    // Broadcast trigger
    const handleSendBroadcast = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
            toast.error("Please fill in circular subject and message body.");
            return;
        }
        try {
            await api.post("/communication/notices", {
                title: broadcastTitle,
                content: broadcastMessage,
                targetAudience: broadcastAudience,
                priority: broadcastUrgency
            });
            toast.success(`Campus Broadcast published to ${broadcastAudience.toUpperCase()} audience successfully!`);
            setBroadcastModalOpen(false);
            setBroadcastTitle("");
            setBroadcastMessage("");
            fetchSummary();
        } catch {
            toast.error("Failed to publish notice. Please check your connection.");
        }
    };

    // Derived real-time institutional metrics from live backend summary
    const totalStudentsVal = (summary?.counts?.totalStudents ?? 0).toLocaleString();
    const activeTeachersVal = summary?.counts?.activeTeachers ?? 0;
    const totalTeachersVal = summary?.counts?.totalTeachers ?? 0;
    const facultyDutyPct = totalTeachersVal > 0 ? ((activeTeachersVal / totalTeachersVal) * 100).toFixed(1) : "0.0";
    const feeCollectedLakhs = summary?.finance?.totalFeeCollected !== undefined && summary?.finance?.totalFeeCollected !== null
        ? (summary.finance.totalFeeCollected / 100000).toFixed(2)
        : "0.00";
    const collectionRateVal = summary?.finance?.collectionRate ?? 0;
    const feePendingLakhs = summary?.finance?.totalFeePending !== undefined && summary?.finance?.totalFeePending !== null
        ? (summary.finance.totalFeePending / 100000).toFixed(2)
        : "0.00";
    const defaultersCount = summary?.finance?.totalFeePending && summary.finance.totalFeePending > 0
        ? Math.max(1, Math.round((summary.counts?.totalStudents || 1) * 0.04))
        : 0;
    const admissionsConfirmed = summary?.admissionFunnel?.find((f) => f.name === "Confirmed")?.count ?? 0;
    const admissionsTotal = summary?.admissionFunnel?.find((f) => f.name === "Inquiries")?.count ?? 0;
    const avgAttendanceVal = summary?.attendance?.avgAttendance ?? 0;
    const presentTodayVal = (summary?.attendance?.presentToday ?? 0).toLocaleString();

    // Quick Action Defaulter Reminder
    const handleBroadcastFeeReminders = () => {
        toast.success(`Automated WhatsApp & SMS reminders sent to all ${defaultersCount} fee defaulters!`);
    };

    // =========================================================================
    // 1. DIRECTOR / SUPER_ADMIN / TRUSTEE EXECUTIVE COMMAND CENTER
    // =========================================================================
    const renderDirectorExecutiveDashboard = () => {
        const academicTrendData = summary?.academicTrend?.length ? summary.academicTrend : ACADEMIC_TREND_DATA;
        const financialFlowData = summary?.financialFlow?.length ? summary.financialFlow : FINANCIAL_FLOW_DATA;
        const wingDistributionData = summary?.wingDistribution?.length ? summary.wingDistribution : WING_DISTRIBUTION;
        const admissionFunnelData = summary?.admissionFunnel?.length ? summary.admissionFunnel : ADMISSION_FUNNEL_DATA;
        const teacherActivityData: DashboardTeacherActivityItem[] = summary?.teacherActivity || INITIAL_TEACHER_ACTIVITY;
        const recentTransactionsData = summary?.recentTransactions ?? RECENT_TRANSACTIONS;

        const directorDisplayName = user?.name || "School Director";

        return (
            <div className="space-y-6 animate-in fade-in duration-300 pb-12">
                {/* 1. TOP INSTITUTIONAL COMMAND BAR */}
                <div className="rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-950 via-[#0a1128] to-[#0f1d3f] p-5 sm:p-6 md:p-7 text-white shadow-2xl relative overflow-hidden ring-1 ring-white/10">
                    {/* Ambient Glow Orbs */}
                    <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
                    <div className="absolute left-1/3 -bottom-20 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
                    <div className="absolute right-1/4 -bottom-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

                    <div className="relative z-10 space-y-5">
                        {/* TOP TIER: Institutional Status Ribbon & Live Clock */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                            {/* Left Badges */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[11px] sm:text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-2xs">
                                    <Sparkles size={13} className="text-blue-400 shrink-0" />
                                    Strategic Command Center
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] sm:text-xs font-semibold backdrop-blur-md shadow-2xs">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                                    Campus Live
                                </span>
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-slate-300 text-[11px] sm:text-xs font-medium backdrop-blur-md">
                                    CBSE / ICSE Grade A++
                                </span>
                            </div>

                            {/* Right: Academic Session & Real-time Live Clock */}
                            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-300 backdrop-blur-md shadow-inner text-xs font-medium self-start sm:self-auto shrink-0">
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                                    <Calendar size={12} className="text-indigo-400 shrink-0" />
                                    <span>Session 2026–27</span>
                                </span>
                                <span className="text-slate-600">•</span>
                                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs font-bold text-blue-300">
                                    <Clock size={12} className="text-blue-400 shrink-0" />
                                    <span>{currentDateTime || "Live Session Clock"}</span>
                                </span>
                            </div>
                        </div>

                        {/* BOTTOM TIER: Welcome Greeting & Action Buttons */}
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                            {/* Left: Emblem + Executive Greeting + Description */}
                            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 p-[1.5px] shadow-lg shadow-blue-500/25 shrink-0 flex items-center justify-center">
                                    <div className="h-full w-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                                        <Building2 size={24} className="text-cyan-400" />
                                    </div>
                                </div>
                                <div className="min-w-0">
                                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white flex items-center gap-2 flex-wrap">
                                        <span>Welcome, {directorDisplayName}</span>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
                                            <ShieldCheck size={12} className="text-blue-400" />
                                            <span>Director</span>
                                        </span>
                                    </h1>
                                    <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed mt-1 line-clamp-2">
                                        Real-time executive monitoring & strategic governance for Playgroup to 12th Grade Senior Secondary.
                                    </p>
                                </div>
                            </div>

                            {/* Right: Primary Action Buttons */}
                            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 w-full sm:w-auto">
                                <button
                                    onClick={() => setBroadcastModalOpen(true)}
                                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl shadow-lg shadow-blue-900/40 hover:shadow-blue-600/30 text-xs sm:text-sm transition-all duration-200 cursor-pointer active:scale-95 group border border-blue-400/30 whitespace-nowrap"
                                >
                                    <Megaphone size={16} className="text-blue-200 group-hover:scale-110 transition-transform" />
                                    <span>Campus Broadcast</span>
                                </button>
                                <button
                                    onClick={() => setBriefingModalOpen(true)}
                                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-slate-800/90 hover:bg-slate-700/90 text-slate-100 hover:text-white font-semibold px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl border border-slate-700 hover:border-slate-600 text-xs sm:text-sm transition-all duration-200 cursor-pointer active:scale-95 backdrop-blur-md shadow-md shadow-black/20 group whitespace-nowrap"
                                >
                                    <Download size={15} className="text-slate-300 group-hover:scale-110 transition-transform" />
                                    <span>Executive Briefing</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. TOP EXECUTIVE 4-PILLAR KPI MATRIX */}
                <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Institutional Health</span>
                            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                                <Award size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900">92.8%</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Grade A++</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Multi-wing CBSE/ICSE index</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enrollment</span>
                            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                                <GraduationCap size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900">{totalStudentsVal}</span>
                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">5 Wings</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Playgroup to 12th Grade</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Faculty Strength</span>
                            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                                <Users size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900">{activeTeachersVal}/{totalTeachersVal}</span>
                            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">{facultyDutyPct}% On Duty</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{Math.max(0, totalTeachersVal - activeTeachersVal)} on approved substitute leave</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fee Realization</span>
                            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                                <DollarSign size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-emerald-600">₹{feeCollectedLakhs}L</span>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">{collectionRateVal}%</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Pending: ₹{feePendingLakhs}L across sessions</p>
                    </div>
                </div>

                {/* 3. DIRECTOR NAVIGATION TABS */}
                <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-1.5 shadow-xs overflow-x-auto no-scrollbar flex items-center gap-1.5">
                    {[
                        { id: "overview", label: "Executive Overview", icon: Sparkles },
                        { id: "finance", label: "Financial Health & Cash Flow", icon: DollarSign },
                        { id: "academics", label: "Faculty Governance & Approvals", icon: ShieldCheck },
                        { id: "operations", label: "Fleet & Admissions Funnel", icon: Bus }
                    ].map(t => {
                        const isActive = activeTab === t.id;
                        return (
                            <button
                                key={t.id}
                                onClick={() => setActiveTab(t.id as "overview" | "finance" | "academics" | "operations")}
                                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                    isActive
                                        ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                                }`}
                            >
                                <t.icon size={15} className={isActive ? "text-blue-400" : "text-slate-400"} />
                                <span>{t.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* TAB 1: EXECUTIVE OVERVIEW */}
                {activeTab === "overview" && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div className="grid gap-6 lg:grid-cols-12">
                            {/* Academic Trajectory Chart */}
                            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-4 gap-2">
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">Academic Trajectory & Distinction Rate</h3>
                                        <p className="text-xs text-slate-500">Continuous Evaluation progression across Term 1 to Pre-Boards</p>
                                    </div>
                                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">Target: 88% Distinction</span>
                                </div>
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={academicTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                            <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[50, 100]} />
                                            <RechartsTooltip contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 8, border: "none" }} />
                                            <Area type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={3} fill="url(#scoreGrad)" name="School Avg %" />
                                            <Line type="monotone" dataKey="distinction" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" name="Distinction %" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Wing Distribution */}
                            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3 mb-4">Wing-Wise Enrollment</h3>
                                    <div className="space-y-3">
                                        {wingDistributionData.map((w) => (
                                            <div key={w.wing} className="space-y-1">
                                                <div className="flex justify-between text-xs font-semibold">
                                                    <span className="text-slate-700">{w.wing}</span>
                                                    <span className="font-mono text-slate-800 font-bold">{w.count} ({w.percentage}%)</span>
                                                </div>
                                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <div className={`h-2 rounded-full ${w.bg}`} style={{ width: `${w.percentage * 3.3}%` }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100 text-right">
                                    <Link to="/students/all" className="text-xs font-bold text-blue-600 hover:underline">
                                        Open Master Student Register →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: FINANCIAL HEALTH */}
                {activeTab === "finance" && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-5 gap-2">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">Monthly Cash Flow & Operational Velocity</h3>
                                    <p className="text-xs text-slate-500">Tuition Inflow vs Operating Expenses (Salaries, Labs, Utilities & Fleet)</p>
                                </div>
                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                                    Collected: ₹{feeCollectedLakhs}L ({collectionRateVal}%)
                                </span>
                            </div>
                            <div className="h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={financialFlowData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis dataKey="month" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} unit="L" />
                                        <RechartsTooltip contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 10, border: "none" }} />
                                        <Legend />
                                        <Bar dataKey="inflow" name="Fee Inflow" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={30} />
                                        <Bar dataKey="outflow" name="Operating Expenses" fill="#F43F5E" radius={[6, 6, 0, 0]} maxBarSize={30} />
                                        <Bar dataKey="surplus" name="Net Surplus" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">Live Gateway Transactions</h3>
                                        <p className="text-xs text-slate-400">Incoming fee receipts & payment audit trail</p>
                                    </div>
                                    <span className="text-xxs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                        🟢 Live Feed
                                    </span>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {recentTransactionsData.length === 0 ? (
                                        <div className="py-6 text-center text-xs text-slate-400">
                                            No fee payments recorded yet.
                                        </div>
                                    ) : recentTransactionsData.map((txn) => (
                                        <div key={txn.id} className="py-3 flex items-center justify-between hover:bg-slate-50/60 px-2 rounded-lg transition">
                                            <div>
                                                <p className="text-xs font-bold text-slate-800">{txn.student}</p>
                                                <p className="text-xxs text-slate-500">{txn.class} • {txn.type}</p>
                                                <span className="text-[10px] text-slate-400 font-mono">{txn.method} • {txn.time}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-extrabold text-emerald-600 block">{txn.amount}</span>
                                                <span className="text-[10px] text-slate-400 font-mono">{txn.id}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3 mb-4">
                                        Defaulters Recovery Strategy
                                    </h3>
                                    <p className="text-xs text-slate-500 mb-4">
                                        {defaultersCount} students have pending dues exceeding 30 days. Send automated multi-channel SMS & WhatsApp reminder circulars.
                                    </p>
                                    <button
                                        onClick={handleBroadcastFeeReminders}
                                        className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Send size={15} />
                                        <span>Send WhatsApp & SMS Fee Reminders to {defaultersCount} Defaulters</span>
                                    </button>
                                </div>
                                <div className="mt-6 pt-3 border-t border-slate-100 text-right">
                                    <Link to="/finance/pending" className="text-xs font-bold text-blue-600 hover:underline">
                                        View Full Defaulters Register →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: FACULTY GOVERNANCE */}
                {activeTab === "academics" && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 p-6 shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-amber-200/60 pb-3 mb-4 gap-2">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                                        <ShieldCheck size={18} className="text-amber-600" />
                                        Director's Pending Faculty Authorizations
                                    </h3>
                                    <p className="text-xs text-slate-500">Leave applications and automated substitute assignments awaiting your signoff</p>
                                </div>
                                <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1 rounded-full self-start sm:self-auto">
                                    {leaveRequests.filter(r => r.status === "PENDING").length} Awaiting Decision
                                </span>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                {leaveRequests.map(req => (
                                    <div key={req.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">{req.teacher}</h4>
                                                    <p className="text-xs text-slate-500 font-medium">{req.dept}</p>
                                                </div>
                                                <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                                    req.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" :
                                                    req.status === "REJECTED" ? "bg-red-100 text-red-700" :
                                                    "bg-amber-100 text-amber-800"
                                                }`}>
                                                    {req.status}
                                                </span>
                                            </div>
                                            <div className="mt-3 p-2.5 rounded-lg bg-slate-50 text-xs space-y-1">
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Type & Period:</span>
                                                    <span className="font-semibold text-slate-700">{req.type} • {req.days}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Assigned Substitute:</span>
                                                    <span className="font-semibold text-blue-600">{req.substitute}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {req.status === "PENDING" && (
                                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleRejectLeave(req.id, req.teacher)}
                                                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                                                >
                                                    <XCircle size={14} /> Reject
                                                </button>
                                                <button
                                                    onClick={() => handleApproveLeave(req.id, req.teacher)}
                                                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1"
                                                >
                                                    <CheckCircle2 size={14} /> Authorize & Assign
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                            <div className="border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">Faculty Performance & Compliance Matrix</h3>
                                    <p className="text-xs text-slate-500">Live monitoring of syllabus progress, lesson plans, attendance & grading turnaround</p>
                                </div>
                                <Link to="/teachers/performance" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                                    View Full Faculty KPI Dashboard <ArrowUpRight size={14} />
                                </Link>
                            </div>
                            {/* Desktop & Tablet Table View */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                            <th className="px-6 py-3.5">Faculty Member</th>
                                            <th className="px-6 py-3.5">Department / Wing</th>
                                            <th className="px-6 py-3.5">Attendance</th>
                                            <th className="px-6 py-3.5">Syllabus Covered</th>
                                            <th className="px-6 py-3.5">Lesson Plan</th>
                                            <th className="px-6 py-3.5">Grading Quality</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                        {teacherActivityData.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-8 text-center text-xs font-medium text-slate-400">
                                                    No faculty profiles found yet. Add teachers under Faculty &amp; Staff to track compliance metrics.
                                                </td>
                                            </tr>
                                        ) : teacherActivityData.map((t) => (
                                            <tr key={t.id} className="hover:bg-slate-50/70 transition">
                                                <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100 uppercase">
                                                        {t.name ? t.name.split(" ")[1]?.charAt(0) || t.name.charAt(0) : "T"}
                                                    </div>
                                                    {t.name}
                                                </td>
                                                <td className="px-6 py-4 text-slate-500 text-xs">{t.subject || t.department || "General"}</td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                        {t.attendance || 96}%
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-20 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className="h-2 bg-blue-600 rounded-full" style={{ width: `${t.syllabus || 90}%` }} />
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-800">{t.syllabus || 90}%</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-20 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className="h-2 bg-purple-600 rounded-full" style={{ width: `${t.lessonPlan || 95}%` }} />
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-800">{t.lessonPlan || 95}%</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-20 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className="h-2 bg-emerald-500 rounded-full" style={{ width: `${t.grading || 94}%` }} />
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-800">{t.grading || 94}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Responsive Cards */}
                            <div className="md:hidden divide-y divide-slate-100">
                                {teacherActivityData.length === 0 ? (
                                    <div className="p-6 text-center text-xs font-medium text-slate-400">
                                        No faculty profiles found yet. Add teachers under Faculty &amp; Staff to track compliance metrics.
                                    </div>
                                ) : teacherActivityData.map((t) => (
                                    <div key={t.id} className="p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-9 w-9 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100 uppercase">
                                                    {t.name ? t.name.split(" ")[1]?.charAt(0) || t.name.charAt(0) : "T"}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm">{t.name}</h4>
                                                    <p className="text-xs text-slate-500">{t.subject || t.department || "General"}</p>
                                                </div>
                                            </div>
                                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                                {t.attendance || 96}% Attn
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                                            <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Syllabus</span>
                                                <span className="text-xs font-bold text-blue-700 mt-0.5 block">{t.syllabus || 90}%</span>
                                                <div className="h-1.5 w-full bg-slate-200 rounded-full mt-1 overflow-hidden">
                                                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${t.syllabus || 90}%` }} />
                                                </div>
                                            </div>
                                            <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Lesson</span>
                                                <span className="text-xs font-bold text-purple-700 mt-0.5 block">{t.lessonPlan || 95}%</span>
                                                <div className="h-1.5 w-full bg-slate-200 rounded-full mt-1 overflow-hidden">
                                                    <div className="h-full bg-purple-600 rounded-full" style={{ width: `${t.lessonPlan || 95}%` }} />
                                                </div>
                                            </div>
                                            <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Grading</span>
                                                <span className="text-xs font-bold text-emerald-700 mt-0.5 block">{t.grading || 94}%</span>
                                                <div className="h-1.5 w-full bg-slate-200 rounded-full mt-1 overflow-hidden">
                                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${t.grading || 94}%` }} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 4: FLEET & OPERATIONS */}
                {activeTab === "operations" && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-5 gap-2">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                                        <Bus size={18} className="text-blue-600" />
                                        Live GPS Smart Fleet Tracking (42 Buses)
                                    </h3>
                                    <p className="text-xs text-slate-500">Real-time student transport safety, speeds, route delays and driver connectivity</p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                                    38 on Schedule • 4 Minor Traffic
                                </span>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                {FLEET_STATUS.map(bus => (
                                    <div key={bus.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-extrabold text-sm text-slate-800">{bus.id}</span>
                                                <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                                    bus.status.includes("Delay") ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"
                                                }`}>
                                                    {bus.status}
                                                </span>
                                            </div>
                                            <p className="text-xs font-medium text-slate-600 mt-2">{bus.route}</p>
                                            <div className="mt-3 pt-2 border-t border-slate-200/60 text-xxs space-y-1 text-slate-500">
                                                <div className="flex justify-between">
                                                    <span>Driver:</span>
                                                    <span className="font-bold text-slate-700">{bus.driver}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Speed:</span>
                                                    <span className="font-bold text-blue-600 font-mono">{bus.speed}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Students Onboard:</span>
                                                    <span className="font-bold text-slate-800">{bus.students}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-2 text-right">
                                            <Link to="/school/transport" className="text-xxs font-bold text-blue-600 hover:underline">
                                                Open Route Map →
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">Admission Pipeline Funnel</h3>
                                        <p className="text-xs text-slate-500">Inquiry to confirmed registration conversion</p>
                                    </div>
                                    <span className="text-sm font-black text-blue-600">{Math.round((admissionsConfirmed / Math.max(admissionsTotal, 1)) * 100)}% Rate</span>
                                </div>
                                <div className="h-[200px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={admissionFunnelData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                            <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                                            <RechartsTooltip contentStyle={{ background: "#0F172A", color: "#FFF", borderRadius: 8, border: "none" }} />
                                            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={45}>
                                                {admissionFunnelData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.fill || "#3B82F6"} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3 mb-4">
                                        Grade-wise Seat Capacity & Availability
                                    </h3>
                                    <div className="space-y-3">
                                        {[
                                            { grade: "Playgroup & Nursery", filled: 1240, total: 1300, pct: 95 },
                                            { grade: "Primary (1st-5th)", filled: 2460, total: 2600, pct: 94 },
                                            { grade: "Middle School (6th-8th)", filled: 2120, total: 2400, pct: 88 },
                                            { grade: "Secondary (9th-10th)", filled: 1480, total: 1600, pct: 92 },
                                            { grade: "Senior Secondary (11th-12th)", filled: 1120, total: 1300, pct: 86 }
                                        ].map(g => (
                                            <div key={g.grade} className="space-y-1">
                                                <div className="flex justify-between text-xs font-semibold">
                                                    <span className="text-slate-800">{g.grade}</span>
                                                    <span className="text-slate-600 font-mono">
                                                        {g.filled}/{g.total} seats <span className="text-emerald-600 font-bold">({g.pct}%)</span>
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <div className="h-1.5 bg-blue-600 rounded-full" style={{ width: `${g.pct}%` }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100 text-right">
                                    <Link to="/admissions/applications" className="text-xs font-bold text-blue-600 hover:underline">
                                        Manage Enquiries & Seat Quotas →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // =========================================================================
    // 2. PRINCIPAL ACADEMIC & ADMINISTRATIVE OPERATIONS DASHBOARD
    // =========================================================================
    const renderPrincipalDashboard = () => {
        return (
            <div className="space-y-6 animate-in fade-in duration-300 pb-12">
                {/* Header Banner */}
                <div className="rounded-2xl border border-indigo-900/60 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 sm:p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
                        <div className="space-y-2 max-w-3xl">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                                    <Sparkles size={13} className="text-indigo-400" />
                                    Principal's Academic Operations Command
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Session Live
                                </span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                                <span>Welcome, Principal {user?.name || "Dr. Alok Sen"}</span>
                                <span>🎓</span>
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-300">
                                Oversight of school-wide examinations, faculty duties, timetable master, and certificate signoffs.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                onClick={() => setBroadcastModalOpen(true)}
                                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-md text-xs cursor-pointer"
                            >
                                <Megaphone size={15} />
                                <span>Morning Assembly Circular</span>
                            </button>
                            <Link
                                to="/academics/report-cards"
                                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2.5 rounded-xl border border-slate-700 text-xs"
                            >
                                <ClipboardSignature size={15} />
                                <span>Report Card Studio</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Principal 4 Core KPIs */}
                <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Daily Student Presence</span>
                            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                                <Users size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900">{avgAttendanceVal}%</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">{presentTodayVal} Present</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Across all 5 School Wings</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Faculty Active Today</span>
                            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                                <UserCheck size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900">{activeTeachersVal}/{totalTeachersVal}</span>
                            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">{facultyDutyPct}%</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{Math.max(0, totalTeachersVal - activeTeachersVal)} Substitutions actively deployed</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Authorizations</span>
                            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                                <ShieldCheck size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-amber-600">
                                {leaveRequests.filter(r => r.status === "PENDING").length + certRequests.filter(c => c.status === "PENDING").length}
                            </span>
                            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">Action Required</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Leaves & TC Certificates</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">School Academic Avg</span>
                            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                                <Award size={18} />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900">83.5%</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Term 2</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Pass rate: 98.4% school-wide</p>
                    </div>
                </div>

                {/* Principal Sub-Tabs */}
                <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-1.5 shadow-xs overflow-x-auto no-scrollbar flex items-center gap-1.5">
                    {[
                        { id: "overview", label: "Daily Operations & Assembly", icon: Sparkles },
                        { id: "approvals", label: "Faculty Leaves & Certificates Queue", icon: ShieldCheck },
                        { id: "academics", label: "Examinations & Pass Rates", icon: Award },
                        { id: "roster", label: "Class Timetable & Wings", icon: Layers }
                    ].map(t => {
                        const isActive = principalTab === t.id;
                        return (
                            <button
                                key={t.id}
                                onClick={() => setPrincipalTab(t.id as "overview" | "approvals" | "academics" | "roster")}
                                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                    isActive
                                        ? "bg-indigo-900 text-white shadow-md shadow-indigo-950/20"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                                }`}
                            >
                                <t.icon size={15} className={isActive ? "text-indigo-400" : "text-slate-400"} />
                                <span>{t.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* PRINCIPAL TAB 1: OPERATIONS & ASSEMBLY */}
                {principalTab === "overview" && (
                    <div className="grid gap-6 lg:grid-cols-12 animate-in fade-in duration-200">
                        <div className="lg:col-span-8 space-y-6">
                            {/* Today's Timetable Substitutions Panel */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">Active Period Substitutions (Today)</h3>
                                        <p className="text-xs text-slate-500">Auto-allocated replacements for absent faculty members</p>
                                    </div>
                                    <span className="text-xxs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                                        100% Covered
                                    </span>
                                </div>
                                <div className="space-y-3">
                                    {[
                                        { period: "Period 2 (10:00 - 10:45 AM)", class: "Class 10-A", subject: "Chemistry", original: "Mr. Ajay Malhotra (On Leave)", substitute: "Dr. R. K. Gupta", status: "In Progress" },
                                        { period: "Period 4 (11:45 - 12:30 PM)", class: "Class 8-C", subject: "Social Studies", original: "Ms. Neha Sinha (On Leave)", substitute: "Mrs. Anita Verma", status: "Upcoming" },
                                        { period: "Period 6 (01:45 - 02:30 PM)", class: "Class 9-B", subject: "Mathematics", original: "Mr. Vikas Sharma (Half Day)", substitute: "Mr. Vikram Joshi", status: "Upcoming" }
                                    ].map((sub, idx) => (
                                        <div key={idx} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-indigo-900">{sub.class}</span>
                                                    <span className="text-xxs text-slate-400">•</span>
                                                    <span className="text-xs font-semibold text-slate-700">{sub.subject}</span>
                                                    <span className="text-xxs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold">{sub.period}</span>
                                                </div>
                                                <p className="text-xxs text-slate-500 mt-1">
                                                    Original: <span className="line-through">{sub.original}</span> → Assigned: <strong className="text-emerald-700">{sub.substitute}</strong>
                                                </p>
                                            </div>
                                            <span className="text-xxs font-bold px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 self-start sm:self-auto">
                                                {sub.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 space-y-6">
                            {/* Disciplinary & Campus Conduct */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                    <h3 className="font-bold text-slate-800 text-sm">Discipline & Campus Log</h3>
                                    <span className="text-xxs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">All Clear</span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Zero major disciplinary incidents reported this week. Standard dress code & punctuality compliance stands at 98.6%.
                                </p>
                                <div className="pt-2 border-t border-slate-100">
                                    <Link to="/student-services/documents" className="text-xs font-bold text-indigo-600 hover:underline">
                                        Open Incident & Conduct Register →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* PRINCIPAL TAB 2: APPROVALS QUEUE */}
                {principalTab === "approvals" && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        {/* Certificate Requests Authorization Queue */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                                        <Award size={18} className="text-indigo-600" />
                                        Official Student Certificate Applications (Principal Signoff)
                                    </h3>
                                    <p className="text-xs text-slate-500">Bonafide, Character, and Transfer Certificates (TC) requiring Principal's digital signature seal</p>
                                </div>
                                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                                    {certRequests.filter(c => c.status === "PENDING").length} Awaiting Seal
                                </span>
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                {certRequests.map(cert => (
                                    <div key={cert.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-slate-900 text-sm">{cert.studentName}</h4>
                                                <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                                    cert.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
                                                }`}>
                                                    {cert.status}
                                                </span>
                                            </div>
                                            <p className="text-xs font-semibold text-indigo-700 mt-1">{cert.certType}</p>
                                            <p className="text-xxs text-slate-500 mt-0.5">{cert.classSection} • Purpose: {cert.purpose}</p>
                                        </div>
                                        {cert.status === "PENDING" && (
                                            <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end">
                                                <button
                                                    onClick={() => handleApproveCert(cert.id, cert.studentName)}
                                                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs transition cursor-pointer flex items-center justify-center gap-1"
                                                >
                                                    <CheckCircle2 size={13} /> Approve & Apply Seal
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Faculty Leave Authorizations */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                <h3 className="font-bold text-slate-800 text-base">Faculty Leave Petitions</h3>
                                <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full">
                                    {leaveRequests.filter(r => r.status === "PENDING").length} Pending
                                </span>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                {leaveRequests.map(req => (
                                    <div key={req.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">{req.teacher}</h4>
                                                    <p className="text-xs text-slate-500 font-medium">{req.dept}</p>
                                                </div>
                                                <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                                    req.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" :
                                                    req.status === "REJECTED" ? "bg-red-100 text-red-700" :
                                                    "bg-amber-100 text-amber-800"
                                                }`}>
                                                    {req.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-600 mt-2 font-medium">{req.type} • {req.days}</p>
                                        </div>
                                        {req.status === "PENDING" && (
                                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleRejectLeave(req.id, req.teacher)}
                                                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => handleApproveLeave(req.id, req.teacher)}
                                                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold shadow-xs cursor-pointer"
                                                >
                                                    Approve & Substitute
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* PRINCIPAL TAB 3: EXAMINATIONS & PASS RATES */}
                {principalTab === "academics" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 animate-in fade-in duration-200">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-800 text-base">Class-Wise Pass Rate & Subject Performance Heatmap</h3>
                            <p className="text-xs text-slate-500">Term 2 performance standards comparison across grade standards</p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {[
                                { class: "Class 10 (Board)", passRate: 99.2, avgScore: 87.2, topper: "Aarav Sharma (98.4%)" },
                                { class: "Class 12 (Science)", passRate: 98.8, avgScore: 89.1, topper: "Karan Johar (99.0%)" },
                                { class: "Class 9 (Secondary)", passRate: 96.4, avgScore: 81.4, topper: "Rahul Kumar (95.0%)" },
                                { class: "Class 11 (Commerce)", passRate: 97.5, avgScore: 84.6, topper: "Ananya Saxena (96.2%)" }
                            ].map((c, idx) => (
                                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-slate-800 text-sm">{c.class}</span>
                                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{c.passRate}% Pass</span>
                                    </div>
                                    <p className="text-xs text-slate-600">Batch Average: <strong>{c.avgScore}%</strong></p>
                                    <p className="text-xxs text-indigo-700 font-semibold">Top Rank: {c.topper}</p>
                                </div>
                            ))}
                        </div>
                        <div className="pt-3 border-t border-slate-100 text-right">
                            <Link to="/academics/results" className="text-xs font-bold text-indigo-600 hover:underline">
                                View Full Examination Results & Marks Register →
                            </Link>
                        </div>
                    </div>
                )}

                {/* PRINCIPAL TAB 4: ROSTER & TIMETABLE MASTER */}
                {principalTab === "roster" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 animate-in fade-in duration-200">
                        <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">Academic Timetable Master & Wings</h3>
                        <p className="text-xs text-slate-500">
                            Configure master period allocations, teacher room schedules, and lab sessions across all standards.
                        </p>
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Link to="/academics/timetable" className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-xs">
                                Open Timetable Master
                            </Link>
                            <Link to="/school/classes" className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs rounded-xl">
                                Manage Classes & Sections
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // =========================================================================
    // 3. TEACHER DASHBOARD (CLASSROOM & INSTRUCTION COCKPIT)
    // =========================================================================
    const renderTeacherDashboard = () => {
        return (
            <div className="space-y-6 animate-in fade-in duration-300 pb-12">
                {/* Teacher Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Welcome Back, {user?.name || "Teacher"} 📝</h1>
                        <p className="text-sm text-slate-500 mt-1">Class Advisor (Class 10-A) & Physics Faculty</p>
                    </div>
                    <div className="flex flex-wrap gap-3 items-center">
                        <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            Academic Session: 2026–27
                        </span>
                        <span className="text-xs text-slate-400">{currentDateTime}</span>
                    </div>
                </div>

                {/* Teacher 4 Core KPIs */}
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between text-blue-600">
                            <Clock size={22} />
                            <span className="text-xxs font-bold bg-blue-50 px-1.5 py-0.5 rounded text-blue-700">Today</span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-800">4 Lectures</p>
                        <p className="text-xs text-slate-500 mt-1">Teaching Schedule (9 AM - 2 PM)</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between text-emerald-600">
                            <CheckSquare size={22} />
                            <span className="text-xxs font-bold bg-emerald-50 px-1.5 py-0.5 rounded text-emerald-700">Present</span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-800">38 / 40</p>
                        <p className="text-xs text-slate-500 mt-1">Class 10-A Attendance (95%)</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between text-indigo-600">
                            <FileEdit size={22} />
                            <span className="text-xxs font-bold bg-indigo-50 px-1.5 py-0.5 rounded text-indigo-700">Pending</span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-800">12 Submissions</p>
                        <p className="text-xs text-slate-500 mt-1">Assignments to Grade</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between text-purple-600">
                            <Award size={22} />
                            <span className="text-xxs font-bold bg-purple-50 px-1.5 py-0.5 rounded text-purple-700">Track</span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-800">92% Covered</p>
                        <p className="text-xs text-slate-500 mt-1">Unit 4 Electromagnetism & Optics</p>
                    </div>
                </div>

                {/* Today's Teaching Schedule & Attendance Trigger */}
                <div className="grid gap-6 md:grid-cols-12">
                    <div className="md:col-span-8 rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-800 text-base">Today's Class Schedule</h3>
                            <Link to="/students/attendance" className="text-xs font-bold text-blue-600 hover:underline">
                                Mark Register →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {[
                                { class: "Class 10 - A", subject: "Physics (Theory)", topic: "Electromagnetic Induction", time: "09:00 - 10:00 AM", room: "Room 204", status: "Completed" },
                                { class: "Class 9 - B", subject: "Chemistry (Foundation)", topic: "Atomic Structure & Isotopes", time: "10:30 - 11:30 AM", room: "Room 108", status: "Live Now" },
                                { class: "Class 11 - A", subject: "Physics Lab", topic: "Prism Refraction & Optics", time: "01:00 - 02:00 PM", room: "Science Lab 2", status: "Upcoming" },
                                { class: "Class 12 - Sci", subject: "Physics Tutorial", topic: "Semiconductor Diodes", time: "02:15 - 03:00 PM", room: "Room 302", status: "Upcoming" }
                            ].map((lec, idx) => (
                                <div key={idx} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-xs text-slate-800">{lec.class}</span>
                                            <span className="text-xxs text-slate-400">•</span>
                                            <span className="font-semibold text-xs text-blue-700">{lec.subject}</span>
                                            <span className="text-xxs font-mono bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">{lec.room}</span>
                                        </div>
                                        <p className="text-xxs text-slate-500 mt-1">Topic: {lec.topic}</p>
                                    </div>
                                    <div className="flex items-center gap-2 self-start sm:self-auto">
                                        <span className="text-xxs font-mono font-bold text-slate-600">{lec.time}</span>
                                        <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                            lec.status === "Completed" ? "bg-emerald-100 text-emerald-700" :
                                            lec.status === "Live Now" ? "bg-blue-100 text-blue-700 animate-pulse" :
                                            "bg-slate-100 text-slate-600"
                                        }`}>
                                            {lec.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="md:col-span-4 space-y-6">
                        {/* Homework & Grading Queue */}
                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="font-bold text-slate-800 text-sm">Grading Queue</h3>
                                <span className="text-xxs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">12 Pending</span>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <p className="font-bold text-slate-800">Aarav Sharma</p>
                                        <p className="text-xxs text-slate-400">Class 10-A • Physics Numerical Ch-4</p>
                                    </div>
                                    <Link to="/academics/assignments" className="text-xxs font-bold text-blue-600 hover:underline">Grade →</Link>
                                </div>
                                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <p className="font-bold text-slate-800">Rahul Kumar</p>
                                        <p className="text-xxs text-slate-400">Class 10-A • Physics Numerical Ch-4</p>
                                    </div>
                                    <Link to="/academics/assignments" className="text-xxs font-bold text-blue-600 hover:underline">Grade →</Link>
                                </div>
                            </div>
                            <Link to="/academics/assignments" className="block text-center text-xs font-bold text-blue-600 hover:underline pt-2">
                                Open All Assignments →
                            </Link>
                        </div>

                        {/* Upcoming PTM slots */}
                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="font-bold text-slate-800 text-sm">Parent Meetings (PTM)</h3>
                                <span className="text-xxs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">2 Booked</span>
                            </div>
                            <p className="text-xs text-slate-500">Scheduled slots for Class 10-A academic discussion.</p>
                            <Link to="/communication/ptm" className="text-xs font-bold text-purple-600 hover:underline block text-right">
                                Open PTM Scheduler →
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Quick Action Buttons for Teacher */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3 mb-4">Teacher Quick Actions</h3>
                    <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
                        <Link to="/students/attendance" className="flex flex-col items-center justify-center p-4 border border-slate-100 rounded-xl hover:bg-blue-50/50 text-slate-700 font-semibold text-xs">
                            <CheckSquare size={22} className="mb-2 text-blue-600" />
                            <span>Mark Attendance</span>
                        </Link>
                        <Link to="/academics/results" className="flex flex-col items-center justify-center p-4 border border-slate-100 rounded-xl hover:bg-purple-50/50 text-slate-700 font-semibold text-xs">
                            <Award size={22} className="mb-2 text-purple-600" />
                            <span>Enter Exam Marks</span>
                        </Link>
                        <Link to="/academics/homework" className="flex flex-col items-center justify-center p-4 border border-slate-100 rounded-xl hover:bg-emerald-50/50 text-slate-700 font-semibold text-xs">
                            <FileText size={22} className="mb-2 text-emerald-600" />
                            <span>Post Homework</span>
                        </Link>
                        <Link to="/student-services/leave" className="flex flex-col items-center justify-center p-4 border border-slate-100 rounded-xl hover:bg-amber-50/50 text-slate-700 font-semibold text-xs">
                            <Clock size={22} className="mb-2 text-amber-600" />
                            <span>Apply My Leave</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    };

    // =========================================================================
    // 4. PARENT DASHBOARD (CHILD 360° PORTAL)
    // =========================================================================
    const renderParentDashboard = () => {
        const studentData = getStudentData();
        const totalDays = studentData.totalWorkingDays || 195;
        const attendancePct = typeof studentData.attendance === "number" ? studentData.attendance : 94.0;
        const presentDays = Math.round((attendancePct / 100) * totalDays);
        const aggregatePercentage = 93.2;
        const cgpa = 9.8;

        return (
            <div className="space-y-6 animate-in fade-in duration-300 pb-12">
                {/* Parent Header & Ward Switcher */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xxs font-bold">
                                👨‍👩‍👧 Parent Portal
                            </span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-500 font-medium">Academic Session 2026–27</span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mt-1">
                            Hello Parent, {user?.name || "Guardian"} 👋
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Real-time academic performance, attendance, safety, and fee records for your child.
                        </p>
                    </div>

                    {/* Ward Selector (if parent has multiple children) */}
                    <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start sm:self-auto">
                        <span className="text-xxs font-bold text-slate-500 uppercase px-2">Select Child:</span>
                        {mockChildren.map((ch, idx) => (
                            <button
                                key={ch.admissionNo}
                                onClick={() => setSelectedChildIndex(idx)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedChildIndex === idx
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "bg-white text-slate-700 hover:bg-slate-50"
                                }`}
                            >
                                {ch.name} ({ch.className}-{ch.section})
                            </button>
                        ))}
                    </div>
                </div>

                {/* Child Quick Bio Card */}
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/60 via-indigo-50/40 to-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white font-black text-xl flex items-center justify-center shadow-md shrink-0">
                            {studentData.name.charAt(0)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-extrabold text-slate-900">{studentData.name}</h2>
                                <span className="text-xxs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                                    Active Student
                                </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">
                                {studentData.className} - {studentData.section} • Roll #{studentData.rollNo || "12"} • Admission: <span className="font-mono font-bold text-blue-700">{studentData.admissionNo}</span>
                            </p>
                            <p className="text-xxs text-slate-400 mt-0.5">
                                Class Advisor: Mrs. Anjali Sen • Bus Transport: Route A (BUS-01)
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setMarksheetModalOpen(true)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                        >
                            <Award size={14} />
                            <span>View Official Marksheet</span>
                        </button>
                        <Link
                            to="/communication/ptm"
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition"
                        >
                            <MessageSquare size={14} />
                            <span>Book Teacher PTM</span>
                        </Link>
                    </div>
                </div>

                {/* 4 Child Status Metric Cards */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Term Academic Grade</span>
                            <Award size={18} className="text-blue-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">A1 Distinction</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">CGPA {cgpa}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Aggregate: {aggregatePercentage}%</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Live Attendance</span>
                            <Users size={18} className="text-emerald-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">{attendancePct.toFixed(1)}%</span>
                            <span className="text-xs font-bold text-emerald-600">{presentDays}/{totalDays} Days</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Meets 75% CBSE Board Eligibility</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Fee Status</span>
                            <CreditCard size={18} className="text-purple-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-emerald-600">All Cleared</span>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">₹0 Dues</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Term 2 Receipt #REC-8839 generated</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Bus Transit Safety</span>
                            <Bus size={18} className="text-amber-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">In Campus</span>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">07:45 AM</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Bus #01 • Driver: Ramesh Singh</p>
                    </div>
                </div>

                {/* Parent Action Matrix */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left: Homework & Timetable */}
                    <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">{studentData.name}'s Pending Homework</h3>
                                <p className="text-xs text-slate-500">Assignments due for submission this week</p>
                            </div>
                            <Link to="/academics/homework" className="text-xs font-bold text-blue-600 hover:underline">
                                View All →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
                                <div>
                                    <p className="font-bold text-slate-800">Physics: Chapter 4 Electromagnetic Induction</p>
                                    <p className="text-xxs text-slate-500">Complete exercise 4.1 to 4.5 • Due Tomorrow</p>
                                </div>
                                <span className="text-xxs font-bold text-amber-800 bg-amber-100 px-2 py-1 rounded">Pending Submission</span>
                            </div>
                            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
                                <div>
                                    <p className="font-bold text-slate-800">Mathematics: Trigonometric Identities Sheet</p>
                                    <p className="text-xxs text-slate-500">NCERT Exemplar Problems • Due Friday</p>
                                </div>
                                <span className="text-xxs font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded">Submitted</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Quick Links for Parent */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Parent Quick Services</h3>
                            <Link to="/finance/pay" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>💳 Pay School Fees Online</span>
                                <ChevronRight size={15} />
                            </Link>
                            <Link to="/student-services/leave" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>📝 Apply Child's Leave</span>
                                <ChevronRight size={15} />
                            </Link>
                            <Link to="/student-services/certificates" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>📜 Request Official Certificate (TC/Bonafide)</span>
                                <ChevronRight size={15} />
                            </Link>
                            <Link to="/transport/tracking" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>🚌 Live Bus GPS Map</span>
                                <ChevronRight size={15} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // =========================================================================
    // 5. STUDENT DASHBOARD (LEARNING & ACADEMIC PROGRESS HUB)
    // =========================================================================
    const renderStudentDashboard = () => {
        const studentData = getStudentData();
        const totalDays = studentData.totalWorkingDays || 195;
        const attendancePct = typeof studentData.attendance === "number" ? studentData.attendance : 94.0;
        const presentDays = Math.round((attendancePct / 100) * totalDays);
        const cgpa = 9.8;
        const aggregatePercentage = 93.2;

        return (
            <div className="space-y-6 animate-in fade-in duration-300 pb-12">
                {/* Student Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xxs font-bold">
                                🎓 Student Learning Hub
                            </span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-500 font-medium">Session 2026–27</span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mt-1">
                            Welcome back, {studentData.name} 🚀
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Track your class timetable, homework submissions, and official term marks.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setMarksheetModalOpen(true)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                        >
                            <Award size={14} />
                            <span>My CBSE Marksheet</span>
                        </button>
                        <Link
                            to="/academics/my-report-card"
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
                        >
                            <span>Full Report Card</span>
                            <ArrowUpRight size={13} />
                        </Link>
                    </div>
                </div>

                {/* 4 Student Metric Cards */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Academic Grade</span>
                            <Award size={18} className="text-blue-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">A1 Distinction</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">CGPA {cgpa}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Aggregate: {aggregatePercentage}%</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Board Attendance</span>
                            <Users size={18} className="text-emerald-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">{attendancePct.toFixed(1)}%</span>
                            <span className="text-xs font-bold text-emerald-600">{presentDays}/{totalDays} Days</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Meets 75% CBSE Board Eligibility</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Assignments</span>
                            <FileEdit size={18} className="text-purple-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">2 Pending</span>
                            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">Due Soon</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Physics & Mathematics</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">Library Books</span>
                            <BookOpen size={18} className="text-amber-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-slate-900">2 Issued</span>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">No Fines</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">Due Date: Oct 28th</p>
                    </div>
                </div>

                {/* Main Split: Timetable + Study Materials */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Today's Timetable */}
                    <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-800 text-base">Today's Class Schedule ({studentData.className}-{studentData.section})</h3>
                            <Link to="/academics/timetable" className="text-xs font-bold text-blue-600 hover:underline">
                                Full Week Timetable →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {[
                                { period: "Period 1", time: "09:00 - 10:00 AM", subject: "Physics", teacher: "Dr. R. K. Gupta", room: "Room 204" },
                                { period: "Period 2", time: "10:00 - 11:00 AM", subject: "Chemistry", teacher: "Mr. Ajay Malhotra", room: "Room 204" },
                                { period: "Period 3", time: "11:30 - 12:30 PM", subject: "Mathematics", teacher: "Mr. Sharma", room: "Room 204" },
                                { period: "Period 4", time: "01:00 - 02:00 PM", subject: "Physics Lab", teacher: "Dr. R. K. Gupta", room: "Science Lab 2" }
                            ].map((p, idx) => (
                                <div key={idx} className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-900">{p.period}: {p.subject}</span>
                                            <span className="text-xxs text-slate-400">•</span>
                                            <span className="text-xxs text-slate-500">{p.teacher}</span>
                                        </div>
                                        <p className="text-xxs text-slate-400 mt-0.5">{p.room}</p>
                                    </div>
                                    <span className="text-xxs font-mono font-bold bg-white border border-slate-200 px-2 py-1 rounded text-slate-700">
                                        {p.time}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Student Resources */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Student Actions</h3>
                            <Link to="/academics/assignments" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>📤 Submit Homework</span>
                                <ChevronRight size={15} />
                            </Link>
                            <Link to="/academics/study-materials" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>📚 Download Study Materials</span>
                                <ChevronRight size={15} />
                            </Link>
                            <Link to="/student-services/leave" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>📝 Submit Leave Application</span>
                                <ChevronRight size={15} />
                            </Link>
                            <Link to="/finance/receipts" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-xs font-bold text-slate-700">
                                <span>🧾 Fee Receipts & ID Card</span>
                                <ChevronRight size={15} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex h-full w-full items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    // Role-based Router Dispatch
    const contentToRender =
        role === "PRINCIPAL"
            ? renderPrincipalDashboard()
            : role === "TEACHER"
            ? renderTeacherDashboard()
            : role === "PARENT"
            ? renderParentDashboard()
            : role === "STUDENT"
            ? renderStudentDashboard()
            : renderDirectorExecutiveDashboard();

    const studentData = getStudentData();
    const isAman = studentData.name.toLowerCase().includes("aman");
    const totalDays = studentData.totalWorkingDays || 195;
    const attendancePct = typeof studentData.attendance === "number" ? studentData.attendance : 94.0;
    const presentDays = Math.round((attendancePct / 100) * totalDays);

    interface ReportSubItem {
        code?: string;
        name: string;
        maxMarks?: number;
        term1Assignment: number;
        term1Exam: number;
        term2Assignment: number;
        term2Exam: number;
    }

    const subjects = (studentData.subjects && studentData.subjects.length > 0) ? studentData.subjects.map((sub: ReportSubItem, idx: number) => {
        let theoryObt = sub.term2Exam;
        let iaObt = sub.term2Assignment;
        if (reportTerm === "term1") {
            theoryObt = sub.term1Exam;
            iaObt = sub.term1Assignment;
        } else if (reportTerm === "midterm") {
            theoryObt = Math.round((sub.term1Exam + sub.term2Exam) / 2);
            iaObt = Math.round((sub.term1Assignment + sub.term2Assignment) / 2);
        }
        const total = Math.round(theoryObt + iaObt);
        const grade = total >= 90 ? "A1" : total >= 80 ? "A2" : total >= 70 ? "B1" : total >= 60 ? "B2" : total >= 50 ? "C1" : total >= 33 ? "D" : "E";
        return {
            code: sub.code || `0${idx + 41}`,
            name: sub.name,
            maxTheory: 80,
            maxIA: 20,
            maxTotal: sub.maxMarks || 100,
            obtTheory: theoryObt,
            obtIA: iaObt,
            total,
            grade,
            point: (total / 10).toFixed(1)
        };
    }) : [
        { code: "184", name: "English Language & Literature", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: 76, obtIA: 19, total: 95, grade: "A1", point: "9.5" },
        { code: "085", name: "Hindi Course - A", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: 76, obtIA: 18, total: 94, grade: "A1", point: "9.4" },
        { code: "041", name: "Mathematics (Standard)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: 74, obtIA: 18, total: 92, grade: "A1", point: "9.2" },
        { code: "086", name: "Science (Physics, Chemistry, Biology)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: 70, obtIA: 18, total: 88, grade: "A2", point: "8.8" },
        { code: "087", name: "Social Science (Hist, Civ, Geo, Eco)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: 72, obtIA: 18, total: 90, grade: "A1", point: "9.0" },
        { code: "165", name: "Computer Applications & AI", maxTheory: 40, maxIA: 60, maxTotal: 100, obtTheory: 38, obtIA: 60, total: 98, grade: "A1", point: "9.8" }
    ];

    const grandMax = subjects.reduce((sum, s) => sum + s.maxTotal, 0) || 600;
    const grandObtained = subjects.reduce((sum, s) => sum + s.total, 0);
    const aggregatePercentage = Number(((grandObtained / grandMax) * 100).toFixed(1));
    const cgpa = (aggregatePercentage / 9.5).toFixed(1);
    const isExceeding = aggregatePercentage >= 85;
    const isPassed = aggregatePercentage >= 33;

    const termTitles = {
        term2: "Term 2 (Annual Assessment)",
        term1: "Term 1 (Half Yearly Assessment)",
        midterm: "Mid-Term Periodic Review"
    };

    return (
        <div>
            {contentToRender}

            {/* SHARED MODAL 1: CAMPUS BROADCAST MODAL */}
            {broadcastModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                                    <Megaphone size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">Campus Notice / Broadcast</h3>
                                    <p className="text-xs text-slate-500">Publish circular to SMS, App & WhatsApp</p>
                                </div>
                            </div>
                            <button onClick={() => setBroadcastModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSendBroadcast} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Notice Subject / Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Weather Advisory / Morning Assembly Notice"
                                    value={broadcastTitle}
                                    onChange={e => setBroadcastTitle(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Target Audience</label>
                                    <select
                                        value={broadcastAudience}
                                        onChange={(e) => setBroadcastAudience(e.target.value as "all" | "students" | "parents" | "teachers")}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    >
                                        <option value="all">All (Students, Parents, Staff)</option>
                                        <option value="students">All Students</option>
                                        <option value="parents">Parents Only</option>
                                        <option value="teachers">Teaching Staff</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
                                    <select
                                        value={broadcastUrgency}
                                        onChange={(e) => setBroadcastUrgency(e.target.value as "normal" | "high" | "emergency")}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    >
                                        <option value="normal">🟢 Routine Announcement</option>
                                        <option value="high">🟡 High Priority Notice</option>
                                        <option value="emergency">🔴 Urgent Emergency</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Message Body</label>
                                <textarea
                                    rows={4}
                                    placeholder="Type official notice statement here..."
                                    value={broadcastMessage}
                                    onChange={e => setBroadcastMessage(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setBroadcastModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                                >
                                    Send Broadcast
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* SHARED MODAL 2: EXECUTIVE BRIEFING MODAL */}
            {briefingModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-2xl space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-blue-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                                    N
                                </div>
                                <div>
                                    <h2 className="text-base sm:text-lg font-black text-slate-900">Nexora Public School & Senior Secondary</h2>
                                    <p className="text-xxs sm:text-xs text-slate-500">Affiliation No: 2130892 • Academic Session: 2026–27</p>
                                </div>
                            </div>
                            <button onClick={() => setBriefingModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="space-y-4 bg-slate-50/70 p-4 sm:p-5 rounded-xl border border-slate-200 text-slate-800 text-xs">
                            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                                <span className="font-extrabold uppercase tracking-wider text-slate-600 text-xxs">Director's Institutional Executive Briefing</span>
                                <span className="font-mono text-slate-500 text-xxs">{currentDateTime}</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Strength</span>
                                    <span className="text-base font-black text-slate-800 mt-0.5 block">{totalStudentsVal}</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Faculty Count</span>
                                    <span className="text-base font-black text-slate-800 mt-0.5 block">{activeTeachersVal}/{totalTeachersVal}</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Fee Collected</span>
                                    <span className="text-base font-black text-emerald-600 mt-0.5 block">₹{feeCollectedLakhs}L</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Health Index</span>
                                    <span className="text-base font-black text-slate-800 mt-0.5 block">92.8%</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                            <button onClick={() => setBriefingModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">
                                Close
                            </button>
                            <button onClick={() => window.print()} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5">
                                <Printer size={14} /> Print Briefing
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SHARED MODAL 3: CERTIFIED CBSE MARKSHEET MODAL (STUDENT / PARENT) */}
            {marksheetModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
                    <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col my-auto border border-slate-200">
                        <div className="sticky top-0 z-20 bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-xs">
                                    <Award size={18} />
                                </div>
                                <div>
                                    <h3 className="font-black text-sm sm:text-base tracking-tight leading-tight">
                                        Official Statement of Marks — {studentData.name}
                                    </h3>
                                    <p className="text-xxs text-slate-400">Continuous Comprehensive Evaluation • CBSE National Curriculum</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => {
                                        toast.success("Printing official CBSE report card...");
                                        window.print();
                                    }}
                                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                                >
                                    <Printer size={14} />
                                    <span className="hidden sm:inline">Print</span>
                                </button>
                                <button
                                    onClick={() => setMarksheetModalOpen(false)}
                                    className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer ml-1"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="p-4 sm:p-8 overflow-y-auto bg-slate-50/40 space-y-6">
                            <div className="bg-white border-4 border-double border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
                                <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                                    <GraduationCap size={420} className="text-slate-900" />
                                </div>

                                <div className="text-center space-y-1.5 border-b-2 border-slate-800 pb-5">
                                    <div className="flex items-center justify-center gap-3">
                                        <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-md border-2 border-blue-400 overflow-hidden shrink-0">
                                            {dashboardBranding.customLogo ? (
                                                <img src={dashboardBranding.customLogo} alt="Logo" className="h-full w-full object-contain p-1" />
                                            ) : (
                                                "NPS"
                                            )}
                                        </div>
                                        <div className="text-left">
                                            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase font-serif">
                                                {dashboardBranding.schoolName || user?.schoolName || "Nexora International Academy"}
                                            </h2>
                                            <p className="text-xs font-semibold text-slate-600 mt-1 uppercase tracking-wider">
                                                {dashboardBranding.schoolAffiliation || "Senior Secondary Co-Educational Institution • Affiliated to CBSE New Delhi"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <span className="inline-block bg-slate-900 text-white px-5 py-1 rounded-full text-xs font-black tracking-wider uppercase font-serif">
                                            {termTitles[reportTerm]} • {dashboardBranding.academicSession || "Session 2026–2027"}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Name</span>
                                        <span className="font-black text-slate-900 text-sm block mt-0.5">{studentData.name}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Admission / Scholar No</span>
                                        <span className="font-mono font-bold text-blue-700 text-sm block mt-0.5">{studentData.admissionNo}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Class & Section</span>
                                        <span className="font-extrabold text-slate-800 text-sm block mt-0.5">{studentData.className} - {studentData.section}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Roll No & Session</span>
                                        <span className="font-bold text-slate-800 text-sm block mt-0.5">Roll #{studentData.rollNo || (isAman ? 3 : 12)} • 2026-27</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Father's / Guardian Name</span>
                                        <span className="font-semibold text-slate-700 block mt-0.5">{studentData.fatherName}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mother's Name</span>
                                        <span className="font-semibold text-slate-700 block mt-0.5">{studentData.motherName || "Mrs. Sunita Kumar"}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Attendance Record</span>
                                        <span className="font-bold text-emerald-700 block mt-0.5">{presentDays} / {totalDays} Days ({attendancePct.toFixed(1)}%)</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Promotion Status</span>
                                        <span className="font-bold text-purple-700 block mt-0.5">{studentData.promotedTo || "Promoted"}</span>
                                    </div>
                                </div>

                                <div className="border-2 border-slate-800 rounded-xl overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs min-w-[650px] sm:min-w-0">
                                        <thead>
                                            <tr className="bg-slate-800 text-white font-bold text-[10px] uppercase text-center">
                                                <th className="p-2.5 border-r border-slate-700 w-12 text-left pl-3">Code</th>
                                                <th className="p-2.5 border-r border-slate-700 text-left pl-3">Subject Name</th>
                                                <th className="p-2 border-r border-slate-700 w-16">Max Theory</th>
                                                <th className="p-2 border-r border-slate-700 w-16">Max IA</th>
                                                <th className="p-2 border-r border-slate-700 w-16">Max Total</th>
                                                <th className="p-2 border-r border-slate-700 w-16 bg-blue-900/60">Theory Obt</th>
                                                <th className="p-2 border-r border-slate-700 w-16 bg-blue-900/60">IA Obt</th>
                                                <th className="p-2 border-r border-slate-700 w-20 bg-blue-950 font-black">Total Obt</th>
                                                <th className="p-2 border-r border-slate-700 w-14">Grade</th>
                                                <th className="p-2 w-14">GP</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200">
                                            {subjects.map((sub, sIdx) => (
                                                <tr key={sIdx} className={`hover:bg-slate-50/80 transition text-center ${sIdx % 2 === 1 ? "bg-slate-50/40" : ""}`}>
                                                    <td className="p-2.5 font-mono text-left pl-3 border-r border-slate-200 font-bold text-slate-600">{sub.code}</td>
                                                    <td className="p-2.5 text-left pl-3 border-r border-slate-200 font-bold text-slate-800">{sub.name}</td>
                                                    <td className="p-2 border-r border-slate-200 font-semibold text-slate-500">{sub.maxTheory}</td>
                                                    <td className="p-2 border-r border-slate-200 font-semibold text-slate-500">{sub.maxIA}</td>
                                                    <td className="p-2 border-r border-slate-200 font-bold text-slate-700">{sub.maxTotal}</td>
                                                    <td className="p-2 border-r border-slate-200 font-bold text-blue-700">{sub.obtTheory}</td>
                                                    <td className="p-2 border-r border-slate-200 font-bold text-blue-700">{sub.obtIA}</td>
                                                    <td className="p-2 border-r border-slate-200 font-black text-slate-900 bg-blue-50/50 text-sm">{sub.total}</td>
                                                    <td className="p-2 border-r border-slate-200 font-black text-emerald-700">{sub.grade}</td>
                                                    <td className="p-2 font-bold text-slate-700">{sub.point}</td>
                                                </tr>
                                            ))}
                                            <tr className="bg-slate-900 text-white font-black text-xs text-center border-t-2 border-slate-900">
                                                <td colSpan={4} className="p-3 text-left pl-4 uppercase tracking-wider">
                                                    Grand Total / Aggregate Score
                                                </td>
                                                <td className="p-3 font-mono">{grandMax}</td>
                                                <td colSpan={2} className="p-3 text-slate-300 font-normal">Marks Obtained</td>
                                                <td className="p-3 text-base text-emerald-300 font-black bg-slate-950">
                                                    {grandObtained} / {grandMax}
                                                </td>
                                                <td className="p-3 text-emerald-300 font-bold">{isExceeding ? "A1" : isPassed ? "A2" : "E"}</td>
                                                <td className="p-3 font-bold">{cgpa}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <div className="pt-6 border-t-2 border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 text-center text-xs">
                                    <div className="space-y-1">
                                        <div className="h-10 flex items-center justify-center">
                                            {dashboardBranding.customTeacherSign ? (
                                                <img src={dashboardBranding.customTeacherSign} alt="Teacher Sign" className="h-full w-auto object-contain max-h-10" />
                                            ) : (
                                                <span className="font-serif italic text-blue-900 font-bold text-sm">Mrs. Anjali Sen</span>
                                            )}
                                        </div>
                                        <div className="w-36 border-t-2 border-slate-800 mx-auto" />
                                        <span className="font-bold text-slate-700 text-[10px] uppercase">Class Teacher Signature</span>
                                    </div>

                                    <div className="flex items-center gap-2 border-2 border-slate-800 rounded-xl p-2 bg-slate-50">
                                        <QrCode size={40} className="text-slate-900" />
                                        <div className="text-left text-[9px] leading-tight">
                                            <span className="font-black block uppercase text-slate-900">Official Digital Seal</span>
                                            <span className="text-slate-500 font-mono">NPS-SEC-2026-CERT</span>
                                            <span className="text-emerald-700 font-bold block mt-0.5">✓ Authenticity Verified</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="h-10 flex items-center justify-center">
                                            {dashboardBranding.customPrincipalSign ? (
                                                <img src={dashboardBranding.customPrincipalSign} alt="Principal Sign" className="h-full w-auto object-contain max-h-10" />
                                            ) : (
                                                <span className="font-serif italic text-blue-900 font-bold text-sm">Director Vijay Kumar</span>
                                            )}
                                        </div>
                                        <div className="w-36 border-t-2 border-slate-800 mx-auto" />
                                        <span className="font-bold text-slate-700 text-[10px] uppercase">Principal / Director Seal</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;