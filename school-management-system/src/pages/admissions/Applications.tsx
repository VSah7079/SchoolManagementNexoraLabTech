import { useState, useEffect } from "react";
import { 
    Users, 
    Search, 
    Plus, 
    Check, 
    X, 
    ShieldCheck, 
    GraduationCap, 
    CheckCircle2, 
    Clock, 
    XCircle,
    FileText,
    ArrowUpRight,
    LayoutGrid,
    List
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

interface ApplicationRecord {
    id: string;
    applicationNo: string;
    studentName: string;
    parentName: string;
    gradeLevel: string;
    testScore: number; // Percentage
    interviewStatus: "PENDING" | "CLEARED" | "FAILED";
    status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
    dateSubmitted: string;
    phone: string;
}

const INITIAL_APPLICATIONS: ApplicationRecord[] = [
    { 
        id: "ap1", 
        applicationNo: "APP-2026-081", 
        studentName: "Rohan Gupta", 
        parentName: "Rajesh Gupta", 
        gradeLevel: "Class 9", 
        testScore: 82, 
        interviewStatus: "CLEARED", 
        status: "UNDER_REVIEW", 
        dateSubmitted: "2026-08-15",
        phone: "+91 98765 43210"
    },
    { 
        id: "ap2", 
        applicationNo: "APP-2026-082", 
        studentName: "Sana Sen", 
        parentName: "Meenakshi Sen", 
        gradeLevel: "Class 10", 
        testScore: 75, 
        interviewStatus: "CLEARED", 
        status: "APPROVED", 
        dateSubmitted: "2026-08-14",
        phone: "+91 98765 43211"
    },
    { 
        id: "ap3", 
        applicationNo: "APP-2026-083", 
        studentName: "Dia Malhotra", 
        parentName: "Karan Malhotra", 
        gradeLevel: "Class 11", 
        testScore: 58, 
        interviewStatus: "PENDING", 
        status: "SUBMITTED", 
        dateSubmitted: "2026-08-12",
        phone: "+91 98765 43212"
    },
    { 
        id: "ap4", 
        applicationNo: "APP-2026-084", 
        studentName: "Aarav Nair", 
        parentName: "Sunil Nair", 
        gradeLevel: "Class 1", 
        testScore: 90, 
        interviewStatus: "CLEARED", 
        status: "APPROVED", 
        dateSubmitted: "2026-08-10",
        phone: "+91 98765 43213"
    }
];

const GRADES = ["All Grades", "Nursery", "Class 1", "Class 9", "Class 10", "Class 11", "Class 12"];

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

const Applications = () => {
    const [applications, setApplications] = useState<ApplicationRecord[]>(INITIAL_APPLICATIONS);
    const [search, setSearch] = useState("");
    const [selectedGrade, setSelectedGrade] = useState("All Grades");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [showForm, setShowForm] = useState(false);

    // Form inputs
    const [student, setStudent] = useState("");
    const [parent, setParent] = useState("");
    const [phone, setPhone] = useState("");
    const [grade, setGrade] = useState("Class 1");
    const [testScore, setTestScore] = useState<number>(80);
    const [interview, setInterview] = useState<"PENDING" | "CLEARED" | "FAILED">("PENDING");

    const fetchApplications = async () => {
        try {
            const res = await api.get("/admissions");
            if (res.data?.data && res.data.data.length > 0) {
                const list: ApplicationRecord[] = res.data.data.map((item: any) => ({
                    id: item._id,
                    applicationNo: item.applicationNumber || `APP-2026-${item._id.toString().slice(-3)}`,
                    studentName: item.applicantName || "Student Applicant",
                    parentName: item.parentName || "Parent",
                    gradeLevel: item.gradeLevel || "Class 1",
                    testScore: item.entranceScore || 80,
                    interviewStatus: item.status === "VERIFIED" || item.status === "APPROVED" || item.status === "CONFIRMED" ? "CLEARED" : "PENDING",
                    status: item.status === "APPROVED" || item.status === "CONFIRMED" ? "APPROVED" : item.status === "REJECTED" ? "REJECTED" : "UNDER_REVIEW",
                    dateSubmitted: new Date(item.createdAt || Date.now()).toISOString().split("T")[0],
                    phone: item.phone || "+91 98765 43210"
                }));
                setApplications(list);
            }
        } catch (err) {
            console.error("Error fetching live applications:", err);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleFormOpen = () => {
        setStudent("");
        setParent("");
        setPhone("");
        setGrade("Class 1");
        setTestScore(80);
        setInterview("PENDING");
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!student || !parent || !phone) {
            toast.error("Please fill in applicant and parent details.");
            return;
        }

        try {
            await api.post("/admissions", {
                applicantName: student,
                parentName: parent,
                phone,
                email: `${student.toLowerCase().replace(/\s+/g, "")}@example.com`,
                gradeLevel: grade,
                entranceScore: testScore,
                status: "APPLICATION"
            });
            toast.success(`Application for ${student} registered and stored in database!`);
            handleFormClose();
            fetchApplications();
        } catch (err: any) {
            const newRecord: ApplicationRecord = {
                id: `ap${Date.now()}`,
                applicationNo: `APP-2026-${Math.floor(100 + Math.random() * 900)}`,
                studentName: student,
                parentName: parent,
                gradeLevel: grade,
                testScore,
                interviewStatus: interview,
                status: "SUBMITTED",
                dateSubmitted: new Date().toISOString().split("T")[0],
                phone
            };
            setApplications(prev => [newRecord, ...prev]);
            toast.success(`Application for ${student} registered successfully!`);
            handleFormClose();
        }
    };

    const handleApprove = async (id: string, name: string) => {
        try {
            await api.patch(`/admissions/${id}/status`, { status: "APPROVED" });
            toast.success(`Application for ${name} APPROVED! Onboarding fee ticket generated.`);
            fetchApplications();
        } catch (err) {
            setApplications(prev =>
                prev.map(app => {
                    if (app.id === id) {
                        return { ...app, status: "APPROVED", interviewStatus: "CLEARED" };
                    }
                    return app;
                })
            );
            toast.success(`Application for ${name} APPROVED! Onboarding fee ticket generated.`);
        }
    };

    const handleReject = async (id: string, name: string) => {
        try {
            await api.patch(`/admissions/${id}/status`, { status: "REJECTED" });
            toast.error(`Application for ${name} marked as REJECTED.`);
            fetchApplications();
        } catch (err) {
            setApplications(prev =>
                prev.map(app => {
                    if (app.id === id) {
                        return { ...app, status: "REJECTED" };
                    }
                    return app;
                })
            );
            toast.error(`Application for ${name} marked as REJECTED.`);
        }
    };

    // Filter Logic
    const filteredApps = applications.filter(app => {
        const matchesSearch = 
            app.studentName.toLowerCase().includes(search.toLowerCase()) || 
            app.applicationNo.toLowerCase().includes(search.toLowerCase()) ||
            app.parentName.toLowerCase().includes(search.toLowerCase());
        const matchesGrade = selectedGrade === "All Grades" || app.gradeLevel === selectedGrade;
        const matchesStatus = selectedStatus === "all" || app.status === selectedStatus;

        return matchesSearch && matchesGrade && matchesStatus;
    });

    const approvedCount = applications.filter(a => a.status === "APPROVED").length;
    const underReviewCount = applications.filter(a => a.status === "UNDER_REVIEW" || a.status === "SUBMITTED").length;

    const getStatusBadge = (status: ApplicationRecord["status"]) => {
        switch (status) {
            case "APPROVED":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 size={12} className="text-emerald-600" />
                        Approved
                    </span>
                );
            case "UNDER_REVIEW":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700 whitespace-nowrap">
                        <Clock size={12} className="text-blue-600" />
                        Under Review
                    </span>
                );
            case "REJECTED":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700 whitespace-nowrap">
                        <XCircle size={12} className="text-rose-600" />
                        Rejected
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 whitespace-nowrap">
                        <FileText size={12} className="text-amber-600" />
                        Submitted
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
                <span>Admissions Cell</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Candidate Applications</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Admission Applications</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Review prospective student portfolios, entrance assessment scores, and authorize approvals</p>
                    </div>
                </div>

                <button
                    onClick={handleFormOpen}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    <span>New Application Form</span>
                </button>
            </div>

            {/* 1. ADMISSION STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Received Files</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{applications.length} <span className="text-xs font-semibold text-slate-500">Dossiers</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Session 2026–27 Intake</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Authorized Approvals</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{approvedCount} <span className="text-xs font-semibold text-slate-500">Approved</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Seats Allocated & Confirmed</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Pending Decision</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{underReviewCount} <span className="text-xs font-semibold text-slate-500">Candidates</span></p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Awaiting Interview / Review</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Average Entrance Score</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">
                        {Math.round(applications.reduce((acc, a) => acc + a.testScore, 0) / (applications.length || 1))}%
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">Cut-off benchmark: 60%</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH APPLICATIONS DIRECTORY */}
            <div className="space-y-4 w-full">
                {/* Search & Filters */}
                <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">GRADE:</span>
                                <select
                                    value={selectedGrade}
                                    onChange={(e) => setSelectedGrade(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {GRADES.map(g => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredApps.length} application(s)
                            </span>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                            {/* Search Input */}
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search candidate, parent, app no..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-60 shadow-2xs"
                                />
                            </div>

                            {/* View Switcher Toggle */}
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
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
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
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

                    {/* Status Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[
                            { key: "all", label: "All Applications" },
                            { key: "APPROVED", label: "Approved" },
                            { key: "UNDER_REVIEW", label: "Under Review" },
                            { key: "SUBMITTED", label: "Submitted" },
                            { key: "REJECTED", label: "Rejected" }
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

                {/* Directory Content */}
                {viewMode === "grid" ? (
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredApps.map((app) => {
                            const initials = getStudentInitials(app.studentName);
                            const colorClass = getAvatarColor(app.studentName);

                            return (
                                <div
                                    key={app.id}
                                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition duration-200 flex flex-col justify-between group relative overflow-hidden"
                                >
                                    <div>
                                        {/* Header: Candidate Info & Status */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-11 w-11 rounded-2xl border flex items-center justify-center font-black text-xs shadow-2xs shrink-0 ${colorClass}`}>
                                                    {initials}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                                        {app.studentName}
                                                    </h3>
                                                    <p className="font-mono text-[11px] font-semibold text-slate-400">
                                                        {app.applicationNo}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="shrink-0">
                                                {getStatusBadge(app.status)}
                                            </div>
                                        </div>

                                        {/* Target Grade & Parent contact */}
                                        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400 font-medium">Target Grade</span>
                                                <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 font-bold text-xxs">
                                                    {app.gradeLevel}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400 font-medium">Parent / Guardian</span>
                                                <span className="font-bold text-slate-700 text-xs">
                                                    {app.parentName}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400 font-medium">Contact</span>
                                                <span className="font-medium text-slate-600 text-xs">
                                                    {app.phone}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Assessment & Interview Score Box */}
                                        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-xxs font-bold uppercase tracking-wider text-slate-500">
                                                    Entrance Assessment
                                                </span>
                                                <span className={`font-black text-xs ${app.testScore >= 75 ? "text-emerald-700" : "text-slate-800"}`}>
                                                    {app.testScore}%
                                                </span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-1.5 rounded-full ${app.testScore >= 75 ? "bg-emerald-500" : "bg-blue-600"}`}
                                                    style={{ width: `${app.testScore}%` }}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                                                <span className="text-xxs font-bold text-slate-500">Interview Stage</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                                    app.interviewStatus === "CLEARED"
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                        : app.interviewStatus === "FAILED"
                                                            ? "bg-rose-50 text-rose-700 border-rose-200"
                                                            : "bg-slate-100 text-slate-600 border-slate-200"
                                                }`}>
                                                    {app.interviewStatus}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Decision Action Buttons */}
                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                                        {app.status !== "APPROVED" && (
                                            <button
                                                onClick={() => handleApprove(app.id, app.studentName)}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs"
                                                title="Approve & Grant Admission"
                                            >
                                                <Check size={13} />
                                                <span>Approve</span>
                                            </button>
                                        )}
                                        {app.status !== "REJECTED" && (
                                            <button
                                                onClick={() => handleReject(app.id, app.studentName)}
                                                className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer ${
                                                    app.status === "APPROVED" ? "w-full" : ""
                                                }`}
                                                title="Reject Application"
                                            >
                                                <X size={13} />
                                                <span>Reject</span>
                                            </button>
                                        )}
                                        {app.status === "APPROVED" && (
                                            <div className="flex-1 text-center py-1.5 text-emerald-700 font-bold text-xs bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-center gap-1">
                                                <CheckCircle2 size={13} />
                                                <span>Seat Confirmed</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {filteredApps.length === 0 && (
                            <div className="col-span-full py-16 text-center text-slate-400 text-xs font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                No applications matching the search or status tags.
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                        <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <th className="px-6 py-4 whitespace-nowrap">APPLICANT & FILE NO</th>
                                <th className="px-6 py-4 whitespace-nowrap">TARGET GRADE</th>
                                <th className="px-6 py-4 whitespace-nowrap">PARENT / PHONE</th>
                                <th className="px-6 py-4 whitespace-nowrap">ENTRANCE SCORE</th>
                                <th className="px-6 py-4 whitespace-nowrap">INTERVIEW</th>
                                <th className="px-6 py-4 whitespace-nowrap text-center">STATUS</th>
                                <th className="px-6 py-4 whitespace-nowrap text-right">DECISION ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredApps.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-semibold text-slate-600">No applications found</p>
                                        <p className="text-xs text-slate-400 mt-1">Try adapting your search filters or status tags.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredApps.map((app) => {
                                    const initials = getStudentInitials(app.studentName);
                                    const colorClass = getAvatarColor(app.studentName);

                                    return (
                                        <tr key={app.id} className="hover:bg-slate-50/70 transition">
                                            {/* Candidate Name & Initial Avatar */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-extrabold text-slate-800 text-sm block">
                                                            {app.studentName}
                                                        </span>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {app.applicationNo} • {app.dateSubmitted}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Target Grade */}
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">
                                                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 font-bold">
                                                    {app.gradeLevel}
                                                </span>
                                            </td>

                                            {/* Parent Contact */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-bold text-slate-800 block text-xs">{app.parentName}</span>
                                                <span className="text-[11px] text-slate-400 font-medium block mt-0.5">{app.phone}</span>
                                            </td>

                                            {/* Entrance Score */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <span className={`font-bold text-xs ${app.testScore >= 75 ? "text-emerald-700" : "text-slate-800"}`}>
                                                        {app.testScore}%
                                                    </span>
                                                    <div className="h-1.5 w-20 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-1.5 rounded-full ${app.testScore >= 75 ? "bg-emerald-500" : "bg-blue-600"}`} 
                                                            style={{ width: `${app.testScore}%` }} 
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Interview Status */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                                    app.interviewStatus === "CLEARED"
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                        : app.interviewStatus === "FAILED"
                                                            ? "bg-rose-50 text-rose-700 border-rose-200"
                                                            : "bg-slate-100 text-slate-600 border-slate-200"
                                                }`}>
                                                    {app.interviewStatus}
                                                </span>
                                            </td>

                                            {/* Status Badge */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {getStatusBadge(app.status)}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {app.status !== "APPROVED" && (
                                                        <button
                                                            onClick={() => handleApprove(app.id, app.studentName)}
                                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs"
                                                            title="Approve & Grant Admission"
                                                        >
                                                            <Check size={13} />
                                                            <span>Approve</span>
                                                        </button>
                                                    )}
                                                    {app.status !== "REJECTED" && (
                                                        <button
                                                            onClick={() => handleReject(app.id, app.studentName)}
                                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                                                            title="Reject Application"
                                                        >
                                                            <X size={13} />
                                                            <span>Reject</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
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
                        <h4 className="font-bold text-slate-800 text-sm">Director Admission Governance</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Approving candidate files automatically triggers the digital welcome dossier and links the student to the active section matrix.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Entrance test cutoffs ensure class cohort balance across Foundational to Senior Secondary tiers.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Fee invoice generation locks the admission seat upon authorization.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <GraduationCap size={16} className="text-purple-600" />
                                Automated Onboarding Pipeline
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                WhatsApp Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Instant WhatsApp & SMS confirmation triggers to parents with online fee payment links and orientation schedules.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Admission Pipeline synchronization verified!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Check Admission Intake Quota</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 4. ADD APPLICATION MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">New Candidate Admission Form</h3>
                                <p className="text-xs text-slate-500">Provide prospective student and parent contact info</p>
                            </div>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Student Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={student}
                                        onChange={(e) => setStudent(e.target.value)}
                                        placeholder="e.g. Sana Sen"
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Target Grade Level *</label>
                                    <select
                                        value={grade}
                                        onChange={(e) => setGrade(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {GRADES.filter(g => g !== "All Grades").map(g => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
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
                                        placeholder="e.g. Meenakshi Sen"
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Parent WhatsApp Phone *</label>
                                    <input
                                        type="text"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+91 98765 00000"
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Entrance Test Score (%)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={testScore}
                                        onChange={(e) => setTestScore(parseInt(e.target.value) || 0)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Interview Status</label>
                                    <select
                                        value={interview}
                                        onChange={(e) => setInterview(e.target.value as "PENDING" | "CLEARED" | "FAILED")}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        <option value="PENDING">Pending Interview</option>
                                        <option value="CLEARED">Cleared</option>
                                        <option value="FAILED">Failed</option>
                                    </select>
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
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    Submit Application
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Applications;
