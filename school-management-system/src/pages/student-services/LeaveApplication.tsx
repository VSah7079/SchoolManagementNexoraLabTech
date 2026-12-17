import { useState, useRef, useEffect } from "react";
import {
    FileText,
    Plus,
    X,
    ShieldCheck,
    CheckCircle2,
    Clock,
    XCircle,
    Search,
    Paperclip,
    Printer,
    ArrowUpRight,
    MessageSquare,
    AlertCircle,
    Calendar,
    UserCheck,
    Download,
    LayoutGrid,
    List
} from "lucide-react";
import api from "../../services/api";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { 
    getStudentReportCard, 
    getStoredReportCards, 
    subscribeToReportCardUpdates, 
    type StudentRecord 
} from "../../services/reportCardStore";

export const SCHOOL_CLASSES = [
    "ALL",
    "Playgroup",
    "Nursery",
    "L.K.G.",
    "U.K.G.",
    "Class 1",
    "Class 2",
    "Class 3",
    "Class 4",
    "Class 5",
    "Class 6",
    "Class 7",
    "Class 8",
    "Class 9",
    "Class 10",
    "Class 11",
    "Class 12"
] as const;

export interface LeaveRecord {
    id: string;
    studentName: string;
    admissionNo: string;
    classSection: string;
    leaveType: "Sick Leave" | "Casual Leave" | "Duty Leave" | "Medical Emergency" | "Family Occasion";
    startDate: string;
    endDate: string;
    durationDays: number;
    reason: string;
    attachmentName?: string;
    contactPhone?: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    remarks?: string;
    appliedOn: string;
    approvedBy?: string;
    approvedOn?: string;
}

const INITIAL_LEAVES: LeaveRecord[] = [
    {
        id: "lv1",
        studentName: "Rahul Kumar",
        admissionNo: "ADM202601",
        classSection: "Class 10-A",
        leaveType: "Sick Leave",
        startDate: "2026-08-24",
        endDate: "2026-08-25",
        durationDays: 2,
        reason: "Suffering from high seasonal viral fever. Prescribed 2 days complete rest by family physician Dr. A. K. Verma.",
        attachmentName: "Medical_Prescription_DrVerma.pdf",
        contactPhone: "+91 98765 43210",
        status: "PENDING",
        appliedOn: "2026-08-22"
    },
    {
        id: "lv2",
        studentName: "Rahul Kumar",
        admissionNo: "ADM202601",
        classSection: "Class 10-A",
        leaveType: "Casual Leave",
        startDate: "2026-05-12",
        endDate: "2026-05-14",
        durationDays: 3,
        reason: "Attending elder sister's wedding ceremony in our ancestral village, Varanasi.",
        contactPhone: "+91 98765 43210",
        status: "APPROVED",
        remarks: "Sanctioned. Please collect homework assignments for Mathematics & Science before departure.",
        appliedOn: "2026-05-08",
        approvedBy: "Mrs. Sunita Roy (Class Advisor)",
        approvedOn: "2026-05-09"
    },
    {
        id: "lv3",
        studentName: "Pooja Hegde",
        admissionNo: "ADM202614",
        classSection: "Class 10-B",
        leaveType: "Sick Leave",
        startDate: "2026-08-20",
        endDate: "2026-08-20",
        durationDays: 1,
        reason: "Dental checkup and minor wisdom tooth extraction at Apollo Clinic.",
        attachmentName: "Dental_Appointment_Receipt.jpg",
        contactPhone: "+91 98111 22334",
        status: "APPROVED",
        remarks: "Approved for medical absence.",
        appliedOn: "2026-08-18",
        approvedBy: "Mr. Raj Kumar",
        approvedOn: "2026-08-19"
    },
    {
        id: "lv4",
        studentName: "Amit Sharma",
        admissionNo: "ADM202619",
        classSection: "Class 11-A",
        leaveType: "Casual Leave",
        startDate: "2026-08-18",
        endDate: "2026-08-19",
        durationDays: 2,
        reason: "Going out of town for passport physical biometric verification appointment.",
        contactPhone: "+91 98222 33445",
        status: "REJECTED",
        remarks: "Midterm practical mock assessments are scheduled on these dates. Attendance is mandatory.",
        appliedOn: "2026-08-15",
        approvedBy: "Dr. Vikram Seth (Principal)",
        approvedOn: "2026-08-16"
    },
    {
        id: "lv5",
        studentName: "Ananya Deshmukh",
        admissionNo: "ADM202604",
        classSection: "Class 11-Sci",
        leaveType: "Duty Leave",
        startDate: "2026-08-28",
        endDate: "2026-08-29",
        durationDays: 2,
        reason: "Representing school team at Inter-State CBSE Science Olympiad Exhibition in New Delhi.",
        attachmentName: "CBSE_Olympiad_Invitation.pdf",
        contactPhone: "+91 98333 44556",
        status: "APPROVED",
        remarks: "Official Duty (OD) authorized. Full attendance credit granted.",
        appliedOn: "2026-08-20",
        approvedBy: "Mr. Anand Varma (Science HOD)",
        approvedOn: "2026-08-21"
    }
];

const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 0) return "ST";
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-rose-50 text-rose-700 border-rose-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const LeaveApplication = () => {
    const { user } = useAuth();
    const role = (user?.role || "DIRECTOR").toUpperCase();
    const isStaff = ["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN", "ADMIN"].includes(role);

    const leaveSlipRef = useRef<HTMLDivElement>(null);

    const [leaves, setLeaves] = useState<LeaveRecord[]>(INITIAL_LEAVES);
    const [loadingLeaves, setLoadingLeaves] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [classFilter, setClassFilter] = useState<string>("ALL");
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // All Students from store + live backend
    const [allStudents, setAllStudents] = useState<StudentRecord[]>(() => getStoredReportCards());
    const [selectedStudentId, setSelectedStudentId] = useState<string>("ALL");
    const [studentSearch, setStudentSearch] = useState<string>("");
    const [targetStudentId, setTargetStudentId] = useState<string>("");

    // Fetch leaves from backend
    const fetchLeaves = async () => {
        try {
            setLoadingLeaves(true);
            const res = await api.get("/teachers/leaves");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: LeaveRecord[] = res.data.data.map((item: any) => ({
                    id: item._id || item.id,
                    studentName: item.studentName || item.applicantName || item.teacherName || "Student",
                    admissionNo: item.admissionNo || "ADM00123",
                    classSection: item.classSection || item.department || "Class 10-A",
                    leaveType: item.leaveType || "Casual Leave",
                    startDate: item.startDate ? new Date(item.startDate).toISOString().split("T")[0] : "",
                    endDate: item.endDate ? new Date(item.endDate).toISOString().split("T")[0] : "",
                    durationDays: item.durationDays || 1,
                    reason: item.reason || "",
                    attachmentName: item.attachmentName,
                    contactPhone: item.contactPhone || "+91 98765 43210",
                    status: item.status || "PENDING",
                    remarks: item.remarks,
                    appliedOn: item.createdAt ? new Date(item.createdAt).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
                    approvedBy: item.approvedBy,
                    approvedOn: item.approvedOn ? new Date(item.approvedOn).toISOString().split("T")[0] : undefined
                }));
                setLeaves(mapped);
            }
        } catch (err) {
            console.error("Error fetching leaves:", err);
        } finally {
            setLoadingLeaves(false);
        }
    };

    useEffect(() => {
        fetchLeaves();

        // Fetch live backend students
        const fetchLiveStudents = async () => {
            try {
                const res = await api.get("/students");
                const data = res.data?.data || res.data?.students || res.data;
                if (Array.isArray(data) && data.length > 0) {
                    const backendStudents: StudentRecord[] = data.map((b: any, idx: number) => ({
                        id: b._id || b.id || `st_backend_${idx}`,
                        name: b.name || `${b.firstName || ""} ${b.lastName || ""}`.trim() || `Student ${idx + 1}`,
                        admissionNo: b.admissionNumber || b.admissionNo || `ADM${202600 + idx}`,
                        rollNo: b.rollNo || String(idx + 1).padStart(2, "0"),
                        classId: (b.className || "Class 10").toLowerCase().replace(/\s+/g, "_"),
                        className: b.className || "Class 10",
                        section: b.section || "A",
                        dob: b.dateOfBirth ? new Date(b.dateOfBirth).toLocaleDateString() : "2012-05-15",
                        fatherName: b.fatherName || "Father",
                        motherName: b.motherName || "Mother",
                        attendance: b.attendancePercentage || 94,
                        totalWorkingDays: 210,
                        promotedTo: "Next Grade",
                        teacherRemarks: "Active and disciplined",
                        subjects: [],
                        coScholastic: {
                            workEducation: "A",
                            artEducation: "A",
                            physicalEducation: "A",
                            discipline: "A",
                            socialSkills: "A"
                        }
                    }));

                    setAllStudents(prev => {
                        const existingAdms = new Set(prev.map(p => p.admissionNo.toLowerCase()));
                        const uniqueNew = backendStudents.filter(b => !existingAdms.has(b.admissionNo.toLowerCase()));
                        return [...prev, ...uniqueNew];
                    });
                }
            } catch (err) {
                console.warn("Using stored students for leaves:", err);
            }
        };
        fetchLiveStudents();

        const updateFromStore = () => {
            setAllStudents(getStoredReportCards());
        };
        const unsubscribe = subscribeToReportCardUpdates(updateFromStore);
        return () => unsubscribe();
    }, []);

    // Modal states
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [viewingLeave, setViewingLeave] = useState<LeaveRecord | null>(null);
    const [selectedLeaveForAction, setSelectedLeaveForAction] = useState<LeaveRecord | null>(null);

    // Form inputs for applying
    const [leaveType, setLeaveType] = useState<LeaveRecord["leaveType"]>("Sick Leave");
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [reason, setReason] = useState("");
    const [contactPhone, setContactPhone] = useState("+91 98765 43210");
    const [fileName, setFileName] = useState("");
    const [rejectRemarks, setRejectRemarks] = useState("");

    const currentStudent = !isStaff
        ? getStudentReportCard(user?.name || user?.email || "Rahul Kumar")
        : null;
    const studentName = currentStudent?.name || user?.name || "Rahul Kumar";
    const studentAdmNo = currentStudent?.admissionNo || "ADM202601";
    const studentClassSec = currentStudent ? `${currentStudent.className}-${currentStudent.section}` : "Class 10-A";

    const calculateDays = (s: string, e: string) => {
        if (!s || !e) return 1;
        const diffTime = new Date(e).getTime() - new Date(s).getTime();
        if (diffTime < 0) return 0;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    };

    const isDateRangeInvalid = start && end && new Date(end).getTime() < new Date(start).getTime();
    const isReasonTooShort = reason.length > 0 && reason.trim().length < 10;
    const isPhoneInvalid = contactPhone.length > 0 && !/^\+?[0-9\s-]{10,15}$/.test(contactPhone.trim());

    const handleApplyLeave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!start || !end) {
            toast.error("Please select both start and end dates.");
            return;
        }
        if (new Date(end).getTime() < new Date(start).getTime()) {
            toast.error("End date cannot be earlier than start date!");
            return;
        }
        if (!reason.trim() || reason.trim().length < 10) {
            toast.error("Please provide a detailed reason of at least 10 characters.");
            return;
        }
        if (contactPhone.trim() && !/^\+?[0-9\s-]{10,15}$/.test(contactPhone.trim())) {
            toast.error("Please enter a valid emergency contact number (at least 10 digits).");
            return;
        }

        const days = calculateDays(start, end);
        const targetStudent = isStaff
            ? (allStudents.find(s => s.id === targetStudentId) || selectedStudent || allStudents[0])
            : null;

        const applicantName = isStaff ? (targetStudent ? targetStudent.name : (user?.name || "Faculty")) : studentName;
        const applicantAdmNo = isStaff ? (targetStudent ? targetStudent.admissionNo : "FACULTY") : studentAdmNo;
        const applicantClassSec = isStaff ? (targetStudent ? `${targetStudent.className}-${targetStudent.section}` : "Faculty Wing") : studentClassSec;

        try {
            const res = await api.post("/teachers/leaves", {
                applicantType: isStaff ? "TEACHER" : "STUDENT",
                applicantName,
                studentName: isStaff ? applicantName : undefined,
                teacherName: isStaff ? undefined : undefined,
                admissionNo: applicantAdmNo,
                classSection: applicantClassSec,
                leaveType,
                startDate: start,
                endDate: end,
                durationDays: days,
                reason: reason.trim(),
                contactPhone: contactPhone.trim() || "+91 98765 43210",
                attachmentName: fileName || undefined
            });

            toast.success(`Leave petition for ${days} day(s) submitted for ${applicantName}!`);
            setShowApplyModal(false);
            setReason("");
            setStart("");
            setEnd("");
            setFileName("");
            fetchLeaves();
        } catch (err) {
            console.error("Failed to submit leave:", err);
            // Local fallback
            const newLeave: LeaveRecord = {
                id: `lv_${Date.now()}`,
                studentName: applicantName,
                admissionNo: applicantAdmNo,
                classSection: applicantClassSec,
                leaveType,
                startDate: start,
                endDate: end,
                durationDays: days,
                reason: reason.trim(),
                contactPhone: contactPhone.trim() || "+91 98765 43210",
                attachmentName: fileName || undefined,
                status: "PENDING",
                appliedOn: new Date().toISOString().split("T")[0]
            };
            setLeaves(prev => [newLeave, ...prev]);
            setShowApplyModal(false);
        }
    };

    const handleRejectLeave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedLeaveForAction) return;
        if (!rejectRemarks.trim() || rejectRemarks.trim().length < 5) {
            toast.error("Please state an official reason for rejection (min 5 characters).");
            return;
        }

        const approver = user?.name ? `${user.name} (${role.toLowerCase()})` : "Class Advisor / Principal";
        const today = new Date().toISOString().split("T")[0];

        try {
            await api.patch(`/teachers/leaves/${selectedLeaveForAction.id}/status`, {
                status: "REJECTED",
                approvedBy: approver,
                remarks: rejectRemarks.trim()
            });
            toast.error(`Leave request for ${selectedLeaveForAction.studentName} marked as declined.`);
            setShowRejectModal(false);
            setRejectRemarks("");
            setSelectedLeaveForAction(null);
            fetchLeaves();
        } catch (err) {
            setLeaves(prev =>
                prev.map(lv => {
                    if (lv.id === selectedLeaveForAction.id) {
                        return {
                            ...lv,
                            status: "REJECTED",
                            approvedBy: approver,
                            approvedOn: today,
                            remarks: rejectRemarks.trim()
                        };
                    }
                    return lv;
                })
            );
            toast.error(`Leave request for ${selectedLeaveForAction.studentName} marked as declined.`);
            setShowRejectModal(false);
            setRejectRemarks("");
            setSelectedLeaveForAction(null);
        }
    };

    const handleApproveLeave = async (id: string, name: string) => {
        const approver = user?.name ? `${user.name} (${role.toLowerCase()})` : "Class Advisor / Principal";
        const today = new Date().toISOString().split("T")[0];

        try {
            await api.patch(`/teachers/leaves/${id}/status`, {
                status: "APPROVED",
                approvedBy: approver,
                remarks: "Sanctioned as per institutional absence norms."
            });
            toast.success(`Leave sanction approved for ${name}! Attendance roster updated.`);
            fetchLeaves();
        } catch (err) {
            setLeaves(prev =>
                prev.map(lv => {
                    if (lv.id === id) {
                        return {
                            ...lv,
                            status: "APPROVED",
                            approvedBy: approver,
                            approvedOn: today,
                            remarks: lv.remarks || "Sanctioned as per institutional absence norms."
                        };
                    }
                    return lv;
                })
            );
            toast.success(`Leave sanction approved for ${name}!`);
        }
    };

    const handleWithdrawLeave = (id: string) => {
        setLeaves(prev => prev.filter(l => l.id !== id));
        toast.success("Leave application withdrawn successfully.");
        if (viewingLeave?.id === id) {
            setViewingLeave(null);
        }
    };

    const handlePrintSlip = () => {
        if (!leaveSlipRef.current || !viewingLeave) {
            toast.error("Unable to find leave sanction document for printing.");
            return;
        }

        const content = leaveSlipRef.current.innerHTML;
        const printWindow = window.open("", "_blank");
        if (printWindow) {
            printWindow.document.write(`
                <!DOCTYPE html>
                <html lang="en">
                    <head>
                        <meta charset="UTF-8" />
                        <title>Leave Sanction Slip - ${viewingLeave.studentName} (${viewingLeave.admissionNo})</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
                        <style>
                            @page {
                                size: A4 portrait;
                                margin: 12mm 15mm;
                            }
                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                                color-adjust: exact !important;
                            }
                            body {
                                font-family: 'Plus Jakarta Sans', sans-serif;
                                margin: 0;
                                padding: 16px;
                                background-color: #ffffff;
                                display: flex;
                                justify-content: center;
                                align-items: flex-start;
                                min-height: 100vh;
                            }
                            .slip-box {
                                width: 100%;
                                max-width: 720px;
                                margin: auto;
                                border: 2px solid #e2e8f0;
                                border-radius: 16px;
                                padding: 24px;
                                box-shadow: none !important;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="slip-box space-y-4">
                            <div class="text-center border-b pb-4 mb-4">
                                <h2 class="text-xl font-black text-slate-900 uppercase">${user?.schoolName || "Nexora Public School"}</h2>
                                <p class="text-xs text-slate-500 font-medium">Affiliated to CBSE, New Delhi • Student Services Cell</p>
                                <p class="text-sm font-bold text-blue-700 mt-1">OFFICIAL STUDENT LEAVE SANCTION SLIP</p>
                            </div>
                            ${content}
                        </div>
                        <script>
                            window.onload = function() {
                                setTimeout(function() {
                                    window.focus();
                                    window.print();
                                    window.close();
                                }, 350);
                            };
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();
            toast.success("Printing official leave sanction slip...");
        } else {
            window.print();
        }
    };

    const getStatusBadge = (status: LeaveRecord["status"]) => {
        switch (status) {
            case "APPROVED":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-emerald-700 whitespace-nowrap shadow-2xs">
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                        Sanctioned
                    </span>
                );
            case "PENDING":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-amber-700 whitespace-nowrap shadow-2xs">
                        <Clock size={13} className="text-amber-600 shrink-0" />
                        Pending Review
                    </span>
                );
            case "REJECTED":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-rose-700 whitespace-nowrap shadow-2xs">
                        <XCircle size={13} className="text-rose-600 shrink-0" />
                        Declined
                    </span>
                );
        }
    };

    const getLeaveTypeBadge = (type: LeaveRecord["leaveType"]) => {
        switch (type) {
            case "Sick Leave":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">Sick Leave (Medical)</span>;
            case "Duty Leave":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap">Duty Leave (OD)</span>;
            case "Medical Emergency":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">Medical Emergency</span>;
            case "Family Occasion":
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 whitespace-nowrap">Family Occasion</span>;
            default:
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">Casual Leave</span>;
        }
    };

    // Filter Logic
    const displayedLeaves = isStaff
        ? leaves
        : leaves.filter(lv => {
            const targetName = studentName.trim().toLowerCase();
            const recordName = lv.studentName.trim().toLowerCase();
            const targetAdm = studentAdmNo.trim().toLowerCase();
            const recordAdm = (lv.admissionNo || "").trim().toLowerCase();
            return (
                recordName === targetName ||
                recordName.includes(targetName) ||
                targetName.includes(recordName) ||
                (targetAdm && recordAdm === targetAdm)
            );
        });

    // Filter students by classFilter and studentSearch
    const classStudents = allStudents.filter(st => {
        const matchesClass = classFilter === "ALL" || 
            st.className.toLowerCase() === classFilter.toLowerCase() || 
            classFilter.toLowerCase().includes(st.className.toLowerCase()) ||
            `${st.className}-${st.section}`.toLowerCase() === classFilter.toLowerCase();
        const matchesSearch = !studentSearch || 
            st.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
            st.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) || 
            st.rollNo.includes(studentSearch);
        return matchesClass && matchesSearch;
    });

    const selectedStudent = selectedStudentId !== "ALL"
        ? allStudents.find(s => s.id === selectedStudentId)
        : null;

    const getStudentLeaveSummary = (student: StudentRecord) => {
        const studentLeaves = leaves.filter(
            l => (l.admissionNo && l.admissionNo.toLowerCase() === student.admissionNo.toLowerCase()) ||
                 l.studentName.toLowerCase() === student.name.toLowerCase()
        );
        const pending = studentLeaves.filter(l => l.status === "PENDING").length;
        const approved = studentLeaves.filter(l => l.status === "APPROVED").length;
        return { total: studentLeaves.length, pending, approved };
    };

    const filteredLeaves = displayedLeaves.filter(lv => {
        const matchesSearch =
            lv.studentName.toLowerCase().includes(search.toLowerCase()) ||
            lv.classSection.toLowerCase().includes(search.toLowerCase()) ||
            lv.reason.toLowerCase().includes(search.toLowerCase()) ||
            lv.admissionNo.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "ALL" || lv.status === statusFilter;
        const matchesClass = classFilter === "ALL" || 
            lv.classSection.toLowerCase().includes(classFilter.toLowerCase()) ||
            classFilter.toLowerCase().includes(lv.classSection.toLowerCase());

        const matchesStudent = !selectedStudent
            ? true
            : (lv.admissionNo.toLowerCase() === selectedStudent.admissionNo.toLowerCase() ||
               lv.studentName.toLowerCase() === selectedStudent.name.toLowerCase());

        return matchesSearch && matchesStatus && matchesClass && matchesStudent;
    });

    const pendingCount = displayedLeaves.filter(l => l.status === "PENDING").length;
    const approvedCount = displayedLeaves.filter(l => l.status === "APPROVED").length;
    const rejectedCount = displayedLeaves.filter(l => l.status === "REJECTED").length;
    const totalDaysAbsenceApproved = displayedLeaves
        .filter(l => l.status === "APPROVED")
        .reduce((sum, l) => sum + l.durationDays, 0);

    const roleTitle = role.charAt(0) + role.slice(1).toLowerCase();

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wide uppercase">
                <span>{roleTitle}</span>
                <span>/</span>
                <span>Student Services</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Leave Management</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 sm:pb-5">
                <div className="flex items-start sm:items-center gap-3">
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs shrink-0 mt-0.5 sm:mt-0">
                        <FileText size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-snug">
                            Student Leave Management System
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1">
                            {isStaff
                                ? "Review absence petitions, authenticate medical certificates, and authorize leave sanctions"
                                : "Submit planned or medical absence requests and track class advisor authorization status"
                            }
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => setShowApplyModal(true)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                >
                    <Plus size={16} />
                    <span>Apply for Leave</span>
                </button>
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Total Leave Requests</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <FileText size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{displayedLeaves.length} <span className="text-xs font-semibold text-slate-500">Records</span></p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Session 2026–27 Record</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pending Advisor Review</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <Clock size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount} <span className="text-xs font-semibold text-slate-500">Pending</span></p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Awaiting Sanction Order</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Sanctioned Absences</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <CheckCircle2 size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{approvedCount} <span className="text-xs font-semibold text-slate-500">Approved</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">{totalDaysAbsenceApproved} Total Sanctioned Days</p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Declined Requests</span>
                        <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                            <XCircle size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-rose-600 mt-1">{rejectedCount} <span className="text-xs font-semibold text-slate-500">Declined</span></p>
                    <p className="text-xs text-rose-700 font-semibold mt-0.5">Formal Feedback Given</p>
                </div>
            </div>

            {/* DIRECTOR / STAFF CLASS FILTER & STUDENT ROSTER BAR */}
            {isStaff && (
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50 p-4 sm:p-5 shadow-xs space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-3 border-b border-blue-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs">
                                <UserCheck size={20} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md">
                                        Director's Student Absence Console
                                    </span>
                                    <span className="text-xs font-bold text-slate-500">
                                        {classStudents.length} Students in Selected Class
                                    </span>
                                </div>
                                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mt-0.5">
                                    {selectedStudent ? (
                                        <>
                                            Active Student Filter: <span className="text-blue-600 font-black">{selectedStudent.name}</span>
                                            <span className="text-xs font-semibold text-slate-500 ml-2 font-mono">
                                                ({selectedStudent.className} - {selectedStudent.section} • Roll {selectedStudent.rollNo} • Adm {selectedStudent.admissionNo})
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            Viewing All Student Absence Petitions for <span className="text-blue-600 font-black">{classFilter === "ALL" ? "All School Classes" : classFilter}</span>
                                        </>
                                    )}
                                </h3>
                            </div>
                        </div>

                        {/* Controls: Class Selector + Search + Reset */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Class Dropdown */}
                            <div className="flex items-center gap-1.5">
                                <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Class:</label>
                                <select
                                    value={classFilter}
                                    onChange={(e) => {
                                        setClassFilter(e.target.value);
                                        setSelectedStudentId("ALL");
                                    }}
                                    className="px-3 py-1.5 rounded-xl border border-blue-300 bg-white text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                                >
                                    {SCHOOL_CLASSES.map(cls => {
                                        const count = cls === "ALL" 
                                            ? allStudents.length 
                                            : allStudents.filter(s => s.className.toLowerCase() === cls.toLowerCase()).length;
                                        return (
                                            <option key={cls} value={cls}>
                                                {cls === "ALL" ? `All Classes (${count})` : `${cls} (${count})`}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            {/* Clear Student Filter Button if selected */}
                            {selectedStudent && (
                                <button
                                    onClick={() => setSelectedStudentId("ALL")}
                                    className="px-3 py-1.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                                >
                                    <X size={13} />
                                    <span>Show All in Class</span>
                                </button>
                            )}

                            {/* Search inside Class */}
                            <div className="relative">
                                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Find student..."
                                    value={studentSearch}
                                    onChange={(e) => setStudentSearch(e.target.value)}
                                    className="pl-7.5 pr-2.5 py-1.5 rounded-xl border border-blue-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-36 sm:w-44"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Class Student Roster Cards */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-700">
                                {classFilter === "ALL" ? "All School Students" : `Enrolled Students in ${classFilter}`}
                                <span className="text-slate-400 font-normal ml-1.5">(Click any student to filter leave records)</span>
                            </span>
                            <span className="text-[11px] font-semibold text-blue-700">
                                Showing {classStudents.length} student(s)
                            </span>
                        </div>

                        {classStudents.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
                                {classStudents.map((st) => {
                                    const isActive = st.id === selectedStudentId;
                                    const summary = getStudentLeaveSummary(st);
                                    return (
                                        <button
                                            key={st.id}
                                            onClick={() => {
                                                setSelectedStudentId(isActive ? "ALL" : st.id);
                                            }}
                                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                                                isActive
                                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 ring-2 ring-blue-400"
                                                    : "bg-white hover:bg-blue-50/50 border-slate-200 hover:border-blue-300 text-slate-800 shadow-2xs"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                                                    isActive ? "bg-white text-blue-700" : getAvatarColor(st.name)
                                                }`}>
                                                    {getStudentInitials(st.name)}
                                                </div>
                                                <div className="min-w-0 truncate">
                                                    <p className={`font-bold text-xs truncate ${isActive ? "text-white" : "text-slate-900"}`}>
                                                        {st.name}
                                                    </p>
                                                    <p className={`text-[11px] font-mono truncate ${isActive ? "text-blue-100" : "text-slate-500"}`}>
                                                        {st.className} • Roll {st.rollNo} • {st.admissionNo}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                {summary.pending > 0 ? (
                                                    <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                                                        isActive ? "bg-amber-400 text-slate-900" : "bg-amber-50 text-amber-700 border border-amber-200"
                                                    }`}>
                                                        <Clock size={10} />
                                                        {summary.pending} Pending
                                                    </span>
                                                ) : summary.approved > 0 ? (
                                                    <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                                                        isActive ? "bg-emerald-500 text-white" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    }`}>
                                                        <CheckCircle2 size={10} />
                                                        {summary.approved} Sanctioned
                                                    </span>
                                                ) : (
                                                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                                        isActive ? "bg-blue-500 text-blue-100" : "bg-slate-100 text-slate-400"
                                                    }`}>
                                                        Present
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center bg-white space-y-1">
                                <p className="text-xs font-bold text-slate-700">No students found in {classFilter}</p>
                                <button
                                    onClick={() => { setClassFilter("ALL"); setStudentSearch(""); setSelectedStudentId("ALL"); }}
                                    className="mt-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                                >
                                    Reset to All Classes
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 2. FILTER & SEARCH BAR */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-800 text-base">Leave Applications Console</h3>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredLeaves.length} application(s)
                        </span>
                    </div>

                    {/* Search & Class filter */}
                    <div className="flex flex-wrap items-center gap-2">
                        {isStaff && (
                            <select
                                value={classFilter}
                                onChange={(e) => {
                                    setClassFilter(e.target.value);
                                    setSelectedStudentId("ALL");
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {SCHOOL_CLASSES.map(cls => (
                                    <option key={cls} value={cls}>
                                        {cls === "ALL" ? "All Classes" : cls}
                                    </option>
                                ))}
                            </select>
                        )}

                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search student, class, reason..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-56"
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
                </div>

                {/* Status Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                    {[
                        { key: "ALL", label: "All Requests" },
                        { key: "PENDING", label: "Pending Review" },
                        { key: "APPROVED", label: "Sanctioned" },
                        { key: "REJECTED", label: "Declined" }
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setStatusFilter(tab.key as typeof statusFilter)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${statusFilter === tab.key
                                ? "bg-slate-900 text-white shadow-xs"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 3. LEAVE APPLICATIONS: GRID CARDS VS TABLE */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {viewMode === "grid" ? (
                    <div className="p-4 sm:p-5">
                        {filteredLeaves.length === 0 ? (
                            <div className="py-12 text-center text-slate-400">
                                <p className="text-sm font-semibold text-slate-600">No leave applications found</p>
                                <p className="text-xs text-slate-400 mt-1">Try adapting your search filters or submit a new leave request.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                                {filteredLeaves.map((lv) => {
                                    const initials = getStudentInitials(lv.studentName);
                                    const colorClass = getAvatarColor(lv.studentName);

                                    return (
                                        <div
                                            key={lv.id}
                                            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-3.5 hover:border-blue-200 group relative"
                                        >
                                            <div className="space-y-3">
                                                {/* Header: Student Avatar & Name + Status */}
                                                <div className="flex items-start justify-between gap-2.5">
                                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                        <div className={`h-10 w-10 sm:h-11 sm:w-11 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs shrink-0 group-hover:scale-105 transition ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <h4 className="font-extrabold text-slate-800 text-sm leading-snug truncate" title={lv.studentName}>
                                                                {lv.studentName}
                                                            </h4>
                                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                                <span className="font-mono text-[11px] font-semibold text-slate-500 shrink-0">
                                                                    {lv.admissionNo}
                                                                </span>
                                                                <span className="text-slate-300 shrink-0">•</span>
                                                                <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap truncate">
                                                                    {lv.appliedOn}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="shrink-0 self-start">
                                                        {getStatusBadge(lv.status)}
                                                    </div>
                                                </div>

                                                {/* Class & Leave Type Pills */}
                                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 font-bold text-xs whitespace-nowrap">
                                                        {lv.classSection}
                                                    </span>
                                                    {getLeaveTypeBadge(lv.leaveType)}
                                                </div>

                                                {/* Duration & Dates Box */}
                                                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
                                                        <Calendar size={13} className="text-blue-500 shrink-0" />
                                                        <span>{lv.startDate} to {lv.endDate}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px]">
                                                        <span className="text-slate-400 font-medium">Total Absences</span>
                                                        <span className="font-bold text-blue-600 bg-blue-50/60 px-2 py-0.5 rounded border border-blue-100">
                                                            {lv.durationDays} Day(s) Leave
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Reason Quote */}
                                                <div className="text-xs text-slate-600 italic bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                                                    "{lv.reason}"
                                                </div>

                                                {lv.attachmentName && (
                                                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 bg-blue-50/70 px-2.5 py-1 rounded-lg border border-blue-100 max-w-full">
                                                        <Paperclip size={12} className="shrink-0" />
                                                        <span className="truncate">{lv.attachmentName}</span>
                                                    </div>
                                                )}

                                                {lv.remarks && (
                                                    <p className="text-[11px] text-slate-500 italic bg-amber-50/60 border border-amber-100 p-2 rounded-lg">
                                                        Advisor Note: {lv.remarks}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Actions Footer */}
                                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                                                <button
                                                    onClick={() => setViewingLeave(lv)}
                                                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                    title="View Sanction Slip"
                                                >
                                                    Details Slip
                                                </button>

                                                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                                    {isStaff && lv.status === "PENDING" && (
                                                        <>
                                                            <button
                                                                onClick={() => handleApproveLeave(lv.id, lv.studentName)}
                                                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs active:scale-95"
                                                            >
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedLeaveForAction(lv);
                                                                    setShowRejectModal(true);
                                                                }}
                                                                className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer active:scale-95"
                                                            >
                                                                Decline
                                                            </button>
                                                        </>
                                                    )}

                                                    {!isStaff && lv.status === "PENDING" && (
                                                        <button
                                                            onClick={() => handleWithdrawLeave(lv.id)}
                                                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </div>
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
                                <th className="px-6 py-4 whitespace-nowrap">STUDENT</th>
                                <th className="px-6 py-4 whitespace-nowrap">CLASS & SECTION</th>
                                <th className="px-6 py-4 whitespace-nowrap">LEAVE CATEGORY</th>
                                <th className="px-6 py-4 whitespace-nowrap">DURATION & DATES</th>
                                <th className="px-6 py-4 whitespace-nowrap">REASON & ATTACHMENT</th>
                                <th className="px-6 py-4 whitespace-nowrap text-center">STATUS</th>
                                <th className="px-6 py-4 whitespace-nowrap text-right">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredLeaves.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-semibold text-slate-600">No leave applications found</p>
                                        <p className="text-xs text-slate-400 mt-1">Try adapting your search filters or submit a new leave request.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredLeaves.map((lv) => {
                                    const initials = getStudentInitials(lv.studentName);
                                    const colorClass = getAvatarColor(lv.studentName);

                                    return (
                                        <tr key={lv.id} className="hover:bg-slate-50/70 transition">
                                            {/* Student Name & Avatar */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-extrabold text-slate-800 text-sm block">
                                                            {lv.studentName}
                                                        </span>
                                                        <span className="font-mono text-[11px] font-semibold text-slate-400 block mt-0.5">
                                                            {lv.admissionNo} • Applied: {lv.appliedOn}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Class & Section */}
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">
                                                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                                                    {lv.classSection}
                                                </span>
                                            </td>

                                            {/* Leave Type */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getLeaveTypeBadge(lv.leaveType)}
                                            </td>

                                            {/* Duration */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-0.5">
                                                    <span className="font-bold text-slate-800 text-xs block">
                                                        {lv.startDate} to {lv.endDate}
                                                    </span>
                                                    <span className="text-[11px] text-blue-600 font-bold block">
                                                        {lv.durationDays} Day(s) Absence
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Reason & Attachment */}
                                            <td className="px-6 py-4 max-w-xs">
                                                <p className="font-medium text-slate-800 text-xs leading-snug line-clamp-2">
                                                    "{lv.reason}"
                                                </p>
                                                {lv.attachmentName && (
                                                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 bg-blue-50/70 px-2 py-0.5 rounded-md border border-blue-100 mt-1">
                                                        <Paperclip size={11} />
                                                        <span className="truncate max-w-[150px]">{lv.attachmentName}</span>
                                                    </div>
                                                )}
                                                {lv.remarks && (
                                                    <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-1 rounded border border-slate-100">
                                                        Advisor Note: {lv.remarks}
                                                    </p>
                                                )}
                                            </td>

                                            {/* Status Badge */}
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {getStatusBadge(lv.status)}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => setViewingLeave(lv)}
                                                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                        title="View Sanction Slip"
                                                    >
                                                        Details
                                                    </button>

                                                    {isStaff && lv.status === "PENDING" && (
                                                        <>
                                                            <button
                                                                onClick={() => handleApproveLeave(lv.id, lv.studentName)}
                                                                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs"
                                                            >
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedLeaveForAction(lv);
                                                                    setShowRejectModal(true);
                                                                }}
                                                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                                                            >
                                                                Decline
                                                            </button>
                                                        </>
                                                    )}

                                                    {!isStaff && lv.status === "PENDING" && (
                                                        <button
                                                            onClick={() => handleWithdrawLeave(lv.id)}
                                                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                                                        >
                                                            Cancel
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
                )}
            </div>

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">CBSE Attendance Bye-Laws & Leave Guidelines</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        CBSE mandates a minimum 75% annual attendance aggregate for eligibility in Board and final examinations.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Medical leaves exceeding 2 consecutive days require a signed doctor prescription fitness slip upon return.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Duty Leaves (OD) for sports meets, Olympiads, and inter-school competitions grant 100% attendance credit.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <MessageSquare size={16} className="text-purple-600" />
                                Automated Parent SMS & WhatsApp Gateway
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Live Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Instant SMS and WhatsApp confirmation notices are automatically dispatched to registered guardians upon leave sanction or decline.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Leave verification protocol synchronized with daily master roll-call register!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Check Daily Master Attendance Roster</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 5. APPLY LEAVE MODAL */}
            {showApplyModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-lg my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="font-bold text-white text-sm sm:text-base">Submit Student Leave Petition</h3>
                                <p className="text-[11px] text-slate-400">Provide absence reason, timeline and documentation</p>
                            </div>
                            <button
                                onClick={() => setShowApplyModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleApplyLeave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                            {isStaff && (
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Target Student *</label>
                                    <select
                                        value={targetStudentId || (selectedStudent ? selectedStudent.id : allStudents[0]?.id || "")}
                                        onChange={(e) => setTargetStudentId(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {allStudents.map(st => (
                                            <option key={st.id} value={st.id}>
                                                {st.name} — {st.className} - {st.section} ({st.admissionNo})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Leave Category *</label>
                                <select
                                    value={leaveType}
                                    onChange={(e) => setLeaveType(e.target.value as LeaveRecord["leaveType"])}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                >
                                    <option value="Sick Leave">Sick Leave (Medical & Health Recovery)</option>
                                    <option value="Casual Leave">Casual Leave (Personal & Family)</option>
                                    <option value="Family Occasion">Family Function / Wedding Ceremony</option>
                                    <option value="Duty Leave">Duty Leave (School Sports / Olympiad Representation)</option>
                                    <option value="Medical Emergency">Medical Emergency / Hospitalization</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Start Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={start}
                                        onChange={(e) => setStart(e.target.value)}
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isDateRangeInvalid ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">End Date *</label>
                                    <input
                                        type="date"
                                        required
                                        value={end}
                                        onChange={(e) => setEnd(e.target.value)}
                                        min={start}
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isDateRangeInvalid ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                </div>
                            </div>

                            {isDateRangeInvalid && (
                                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-bold flex items-center gap-1.5 animate-pulse">
                                    <AlertCircle size={14} />
                                    <span>Error: End date must be on or after start date.</span>
                                </div>
                            )}

                            {start && end && !isDateRangeInvalid && (
                                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between text-xs text-blue-900 font-bold">
                                    <span>Total Absence Requested:</span>
                                    <span>{calculateDays(start, end)} Day(s)</span>
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Parent Emergency Contact Phone *</label>
                                <input
                                    type="text"
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    placeholder="+91 98765 43210"
                                    className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isPhoneInvalid ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                />
                                {isPhoneInvalid && (
                                    <p className="text-[11px] text-rose-600 font-medium mt-1">Please enter a valid phone number (min 10 digits).</p>
                                )}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-bold text-slate-700">Reason for Absence *</label>
                                    <span className={`text-[10px] font-bold ${reason.trim().length < 10 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                        {reason.trim().length}/10 min chars
                                    </span>
                                </div>
                                <textarea
                                    required
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    rows={3}
                                    placeholder="State the detailed reason for absence from class (min 10 characters)..."
                                    className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 resize-none ${isReasonTooShort ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                />
                                {isReasonTooShort && (
                                    <p className="text-[11px] text-rose-600 font-medium mt-1">Reason must be at least 10 characters long.</p>
                                )}
                            </div>

                            {/* Optional attachment upload simulator */}
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Doctor's Prescription / Parent Note (Optional)</label>
                                <div className="border border-dashed border-slate-300 rounded-xl p-3 text-center space-y-1 bg-slate-50/50">
                                    <Paperclip size={18} className="mx-auto text-slate-400" />
                                    <p className="text-xs text-slate-600 font-medium">
                                        {fileName ? fileName : "Attach PDF or image proof for medical/duty leave"}
                                    </p>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.png"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setFileName(e.target.files[0].name);
                                            }
                                        }}
                                        id="leave-file"
                                        className="hidden"
                                    />
                                    <label
                                        htmlFor="leave-file"
                                        className="inline-block px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs"
                                    >
                                        Choose File
                                    </label>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowApplyModal(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!start || !end || isDateRangeInvalid || reason.trim().length < 10 || isPhoneInvalid}
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    Submit Leave Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 6. VIEW DETAILS / SANCTION SLIP MODAL */}
            {viewingLeave && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-lg my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        {/* Header */}
                        <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2">
                                <FileText size={18} className="text-blue-400" />
                                <span className="font-bold text-sm">Leave Sanction Order & Summary</span>
                            </div>
                            <button
                                onClick={() => setViewingLeave(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Content */}
                        <div ref={leaveSlipRef} className="printable-slip flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                    <h4 className="font-black text-slate-800 text-base">{viewingLeave.studentName}</h4>
                                    <p className="text-slate-500 font-mono mt-0.5">{viewingLeave.admissionNo} • {viewingLeave.classSection}</p>
                                </div>
                                <div>
                                    {getStatusBadge(viewingLeave.status)}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Leave Category</span>
                                    <p className="font-bold text-slate-800 mt-0.5">{viewingLeave.leaveType}</p>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Duration</span>
                                    <p className="font-bold text-slate-800 mt-0.5">{viewingLeave.durationDays} Day(s) ({viewingLeave.startDate} to {viewingLeave.endDate})</p>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Date of Application</span>
                                    <p className="font-bold text-slate-800 mt-0.5">{viewingLeave.appliedOn}</p>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Emergency Contact</span>
                                    <p className="font-bold text-slate-800 mt-0.5">{viewingLeave.contactPhone || "+91 98765 43210"}</p>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Absence Reason</span>
                                <p className="p-3 rounded-xl bg-slate-50 text-slate-700 leading-relaxed font-medium">
                                    "{viewingLeave.reason}"
                                </p>
                            </div>

                            {viewingLeave.attachmentName && (
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Supporting Document</span>
                                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 font-bold">
                                        <div className="flex items-center gap-2">
                                            <Paperclip size={14} className="text-blue-600" />
                                            <span>{viewingLeave.attachmentName}</span>
                                        </div>
                                        <span className="text-[11px] text-blue-600 underline cursor-pointer" onClick={() => toast.success(`Viewing attached file ${viewingLeave.attachmentName}`)}>
                                            View
                                        </span>
                                    </div>
                                </div>
                            )}

                            {viewingLeave.remarks && (
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Administrative Feedback / Remarks</span>
                                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 font-medium">
                                        {viewingLeave.remarks}
                                    </div>
                                </div>
                            )}

                            {viewingLeave.approvedBy && (
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 gap-1">
                                    <span>Authorized by: <strong>{viewingLeave.approvedBy}</strong></span>
                                    <span>Date: <strong>{viewingLeave.approvedOn || viewingLeave.appliedOn}</strong></span>
                                </div>
                            )}
                        </div>

                        {/* Footer Buttons */}
                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
                            <button
                                onClick={handlePrintSlip}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                            >
                                <Printer size={14} />
                                <span>Print Sanction Slip</span>
                            </button>

                            <button
                                onClick={() => setViewingLeave(null)}
                                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 7. DECLINE LEAVE MODAL */}
            {showRejectModal && selectedLeaveForAction && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-lg my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="font-bold text-white text-sm sm:text-base">Decline Leave Request</h3>
                                <p className="text-[11px] text-slate-400">Provide official feedback for {selectedLeaveForAction.studentName}</p>
                            </div>
                            <button
                                onClick={() => setShowRejectModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleRejectLeave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Reason for Declining *</label>
                                <textarea
                                    required
                                    value={rejectRemarks}
                                    onChange={(e) => setRejectRemarks(e.target.value)}
                                    rows={3}
                                    placeholder="e.g. Midterm practical assessments are scheduled on these dates. Attendance is mandatory..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    Decline Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeaveApplication;
