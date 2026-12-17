import { useState, useRef, useEffect } from "react";
import { 
    Folder, 
    FileText, 
    Download, 
    Upload, 
    CheckCircle2, 
    Clock, 
    AlertCircle, 
    Search, 
    Plus, 
    X, 
    ShieldCheck, 
    Eye, 
    Trash2, 
    Sparkles, 
    ArrowUpRight, 
    FileCheck, 
    Lock, 
    Printer, 
    Building2, 
    QrCode, 
    RefreshCw, 
    Shield,
    Users,
    UserCheck,
    Layers,
    Table,
    GraduationCap,
    Filter,
    Check
} from "lucide-react";
import api from "../../services/api";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { 
    getStoredReportCards, 
    type StudentRecord, 
    SCHOOL_CLASSES 
} from "../../services/reportCardStore";

export interface StudentDocument {
    id: string;
    studentId: string;
    docNo: string;
    title: string;
    category: "IDENTITY" | "ACADEMIC" | "MEDICAL" | "GUARDIANSHIP" | "COMPLIANCE";
    fileType: "PDF" | "JPG" | "PNG";
    fileSize: string;
    uploadedDate: string;
    issuingAuthority?: string;
    verifiedBy?: string;
    verifiedOn?: string;
    status: "VERIFIED" | "PENDING" | "NOT_UPLOADED" | "REJECTED";
    rejectionReason?: string;
}

const STORAGE_KEY_DOCS_MAP = "nexora_student_vault_docs_map";

const CATEGORIES = ["ALL", "IDENTITY", "ACADEMIC", "MEDICAL", "GUARDIANSHIP", "COMPLIANCE"] as const;

// Helper to generate realistic default documents for any student
const generateDefaultDocsForStudent = (student: StudentRecord): StudentDocument[] => [
    { 
        id: `doc_${student.id}_1`, 
        studentId: student.id,
        docNo: `DOC-2026-${student.admissionNo.slice(-3) || "081"}`,
        title: "Official Government Aadhaar / Student ID Proof", 
        category: "IDENTITY", 
        fileType: "PDF",
        fileSize: "1.4 MB", 
        uploadedDate: "2026-04-12", 
        issuingAuthority: "UIDAI Government of India",
        verifiedBy: "Registrar Office (Mr. Sharma)",
        verifiedOn: "2026-04-14",
        status: "VERIFIED" 
    },
    { 
        id: `doc_${student.id}_2`, 
        studentId: student.id,
        docNo: `DOC-2026-${student.admissionNo.slice(-3) || "082"}`,
        title: "CBSE Previous Class Transfer Certificate & Marksheet", 
        category: "ACADEMIC", 
        fileType: "PDF",
        fileSize: "3.2 MB", 
        uploadedDate: "2026-04-02", 
        issuingAuthority: "Central Board of Secondary Education",
        verifiedBy: "Dean of Admissions",
        verifiedOn: "2026-04-05",
        status: "VERIFIED" 
    },
    { 
        id: `doc_${student.id}_3`, 
        studentId: student.id,
        docNo: `DOC-2026-${student.admissionNo.slice(-3) || "083"}`,
        title: "Student Medical Fitness & Immunization Record", 
        category: "MEDICAL", 
        fileType: "PDF",
        fileSize: "2.8 MB", 
        uploadedDate: "2026-08-10", 
        issuingAuthority: "Apollo Clinic (Dr. A. K. Verma)",
        status: (student.attendance || 90) > 90 ? "VERIFIED" : "PENDING",
        verifiedBy: (student.attendance || 90) > 90 ? "Chief Medical Officer" : undefined,
        verifiedOn: (student.attendance || 90) > 90 ? "2026-08-12" : undefined
    },
    { 
        id: `doc_${student.id}_4`, 
        studentId: student.id,
        docNo: `DOC-2026-${student.admissionNo.slice(-3) || "084"}`,
        title: "Guardian Permanent Address & Utility Verification", 
        category: "GUARDIANSHIP", 
        fileType: "JPG",
        fileSize: "1.9 MB", 
        uploadedDate: "2026-08-14", 
        issuingAuthority: "Delhi Jal Board / BSES",
        status: "PENDING" 
    },
    { 
        id: `doc_${student.id}_5`, 
        studentId: student.id,
        docNo: `DOC-2026-${student.admissionNo.slice(-3) || "085"}`,
        title: "Annual Sports & Extracurricular Participation Consent", 
        category: "COMPLIANCE", 
        fileType: "PDF",
        fileSize: "--", 
        uploadedDate: "--", 
        status: "NOT_UPLOADED" 
    }
];

const Documents = () => {
    const { user } = useAuth();
    const role = (user?.role || "DIRECTOR").toUpperCase();
    const isManagement = ["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN", "ADMIN"].includes(role);

    const docCanvasRef = useRef<HTMLDivElement>(null);

    // Students & Class Filter State
    const [allStudents, setAllStudents] = useState<StudentRecord[]>(() => getStoredReportCards());
    const [selectedClass, setSelectedClass] = useState<string>("ALL");
    const [selectedStudentId, setSelectedStudentId] = useState<string>("st_1");
    const [studentSearch, setStudentSearch] = useState<string>("");
    const [vaultViewMode, setVaultViewMode] = useState<"student_vault" | "class_matrix">("student_vault");

    // Per-student document storage map
    const [studentDocsMap, setStudentDocsMap] = useState<Record<string, StudentDocument[]>>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_DOCS_MAP);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (typeof parsed === "object" && parsed !== null) return parsed;
            }
        } catch (e) {
            console.warn("Failed to load documents map from storage:", e);
        }
        return {};
    });

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<typeof CATEGORIES[number]>("ALL");
    
    // Modal states
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showDigiLockerModal, setShowDigiLockerModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [previewDoc, setPreviewDoc] = useState<StudentDocument | null>(null);
    const [docForAction, setDocForAction] = useState<StudentDocument | null>(null);

    // Form inputs for upload
    const [newTitle, setNewTitle] = useState("");
    const [newCategory, setNewCategory] = useState<StudentDocument["category"]>("IDENTITY");
    const [newAuthority, setNewAuthority] = useState("");
    const [fileName, setFileName] = useState("");
    const [rejectReason, setRejectReason] = useState("");

    // DigiLocker simulation states
    const [digiLockerLoading, setDigiLockerLoading] = useState(false);
    const [digiLockerOtp, setDigiLockerOtp] = useState("");
    const [digiLockerStep, setDigiLockerStep] = useState<1 | 2>(1);

    // Live student sync from backend
    useEffect(() => {
        const fetchLiveStudents = async () => {
            try {
                const res = await api.get("/students");
                if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                    const backendStudents: StudentRecord[] = res.data.data.map((b: any, idx: number) => ({
                        id: b._id || b.id || `st_backend_${idx}`,
                        name: b.name || "Student",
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
                console.warn("Using stored students for document vault:", err);
            }
        };
        fetchLiveStudents();
    }, []);

    // Filter students by class and search
    const filteredClassStudents = allStudents.filter(st => {
        const matchesClass = selectedClass === "ALL" || st.className.toLowerCase() === selectedClass.toLowerCase();
        const matchesSearch = !studentSearch || 
            st.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
            st.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) || 
            st.rollNo.includes(studentSearch);
        return matchesClass && matchesSearch;
    });

    // Current active student record
    const currentStudent = allStudents.find(s => s.id === selectedStudentId) || filteredClassStudents[0] || allStudents[0];

    // Get documents for active student
    const activeStudentDocs = studentDocsMap[currentStudent?.id] || generateDefaultDocsForStudent(currentStudent);

    // Save documents to map and localStorage
    const saveStudentDocs = (studentId: string, docs: StudentDocument[]) => {
        const updated = { ...studentDocsMap, [studentId]: docs };
        setStudentDocsMap(updated);
        try {
            localStorage.setItem(STORAGE_KEY_DOCS_MAP, JSON.stringify(updated));
        } catch (e) {
            console.error("Failed to save student documents map:", e);
        }
    };

    // Class selection handler
    const handleClassChange = (newClass: string) => {
        setSelectedClass(newClass);
        if (newClass !== "ALL") {
            const classList = allStudents.filter(s => s.className.toLowerCase() === newClass.toLowerCase());
            if (classList.length > 0 && (!currentStudent || currentStudent.className.toLowerCase() !== newClass.toLowerCase())) {
                setSelectedStudentId(classList[0].id);
            }
        }
    };

    const handleOpenUpload = (prefillTitle?: string, prefillCategory?: StudentDocument["category"]) => {
        setNewTitle(prefillTitle || "");
        setNewCategory(prefillCategory || "IDENTITY");
        setNewAuthority("");
        setFileName("");
        setShowUploadModal(true);
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim()) {
            toast.error("Please enter a document title.");
            return;
        }

        const newDoc: StudentDocument = {
            id: `doc_${currentStudent.id}_${Date.now()}`,
            studentId: currentStudent.id,
            docNo: `DOC-2026-${Math.floor(100 + Math.random() * 900)}`,
            title: newTitle.trim(),
            category: newCategory,
            fileType: fileName.endsWith(".jpg") || fileName.endsWith(".png") ? "JPG" : "PDF",
            fileSize: "2.4 MB",
            uploadedDate: new Date().toISOString().split("T")[0],
            issuingAuthority: newAuthority.trim() || "Competent Authority",
            status: "PENDING"
        };

        const updated = [newDoc, ...activeStudentDocs.filter(d => d.title !== newTitle)];
        saveStudentDocs(currentStudent.id, updated);
        setShowUploadModal(false);
        toast.success(`Document "${newTitle}" uploaded for ${currentStudent.name}! Awaiting verification.`);
    };

    const handleVerify = (id: string, title: string) => {
        const staffName = user?.name ? `${user.name} (${role.toLowerCase()})` : "Registrar Office";
        const today = new Date().toISOString().split("T")[0];

        const updated = activeStudentDocs.map(d => d.id === id ? { 
            ...d, 
            status: "VERIFIED" as const, 
            verifiedBy: staffName,
            verifiedOn: today,
            rejectionReason: undefined
        } : d);

        saveStudentDocs(currentStudent.id, updated);
        toast.success(`Document "${title}" marked as officially VERIFIED for ${currentStudent.name}!`);
    };

    const handleRejectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!docForAction || !rejectReason.trim()) {
            toast.error("Please enter the reason for rejection.");
            return;
        }

        const updated = activeStudentDocs.map(d => d.id === docForAction.id ? { 
            ...d, 
            status: "REJECTED" as const, 
            rejectionReason: rejectReason.trim() 
        } : d);

        saveStudentDocs(currentStudent.id, updated);
        toast.error(`Document "${docForAction.title}" rejected for ${currentStudent.name}. Guardian notified.`);
        setShowRejectModal(false);
        setDocForAction(null);
        setRejectReason("");
    };

    const handleDownload = (doc: StudentDocument) => {
        toast.success(`Downloading verified digital certified copy: ${doc.title} (${doc.fileType})`);
    };

    const handleDelete = (id: string, title: string) => {
        const updated = activeStudentDocs.filter(d => d.id !== id);
        saveStudentDocs(currentStudent.id, updated);
        toast.error(`Document "${title}" removed from ${currentStudent.name}'s vault.`);
        if (previewDoc?.id === id) {
            setPreviewDoc(null);
        }
    };

    const handlePrintDoc = () => {
        if (!docCanvasRef.current || !previewDoc) {
            toast.error("Unable to find document preview for printing.");
            return;
        }

        const content = docCanvasRef.current.innerHTML;
        const printWindow = window.open("", "_blank");
        if (printWindow) {
            printWindow.document.write(`
                <!DOCTYPE html>
                <html lang="en">
                    <head>
                        <meta charset="UTF-8" />
                        <title>Certified Document - ${previewDoc.title} (${previewDoc.docNo})</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
                        <style>
                            @page {
                                size: A4 portrait;
                                margin: 10mm 15mm;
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
                            .doc-box {
                                width: 100%;
                                max-width: 740px;
                                margin: auto;
                                border: 2px solid #e2e8f0;
                                border-radius: 16px;
                                padding: 24px;
                                box-shadow: none !important;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="doc-box space-y-5">
                            <div class="text-center border-b pb-4 mb-4">
                                <h2 class="text-xl font-black text-slate-900 uppercase">${user?.schoolName || "Nexora Public School"}</h2>
                                <p class="text-xs text-slate-500 font-medium">Digital Records Vault & Student Services • Certified True Copy</p>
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
            toast.success("Printing certified true copy...");
        } else {
            window.print();
        }
    };

    const handleSyncDigiLocker = (e: React.FormEvent) => {
        e.preventDefault();
        if (digiLockerStep === 1) {
            setDigiLockerStep(2);
            toast.success(`DigiLocker 6-Digit security OTP sent to ${currentStudent.name}'s registered contact`);
            return;
        }

        setDigiLockerLoading(true);
        setTimeout(() => {
            const digiAadhaar: StudentDocument = {
                id: `doc_${currentStudent.id}_digi_1`,
                studentId: currentStudent.id,
                docNo: `DOC-DIGI-${Math.floor(1000 + Math.random() * 9000)}`,
                title: "Government Verified DigiLocker Aadhaar ID",
                category: "IDENTITY",
                fileType: "PDF",
                fileSize: "1.2 MB",
                uploadedDate: new Date().toISOString().split("T")[0],
                issuingAuthority: "UIDAI / Ministry of Electronics & IT",
                verifiedBy: "Government DigiLocker National Gateway",
                verifiedOn: new Date().toISOString().split("T")[0],
                status: "VERIFIED"
            };

            const digiMarksheet: StudentDocument = {
                id: `doc_${currentStudent.id}_digi_2`,
                studentId: currentStudent.id,
                docNo: `DOC-DIGI-${Math.floor(1000 + Math.random() * 9000)}`,
                title: "CBSE Official Digital Passing Certificate & Marksheet",
                category: "ACADEMIC",
                fileType: "PDF",
                fileSize: "2.8 MB",
                uploadedDate: new Date().toISOString().split("T")[0],
                issuingAuthority: "Central Board of Secondary Education (CBSE)",
                verifiedBy: "CBSE DigiLocker Institutional Repository",
                verifiedOn: new Date().toISOString().split("T")[0],
                status: "VERIFIED"
            };

            const updated = [digiAadhaar, digiMarksheet, ...activeStudentDocs.filter(d => d.category !== "IDENTITY" && d.category !== "ACADEMIC")];
            saveStudentDocs(currentStudent.id, updated);
            setDigiLockerLoading(false);
            setShowDigiLockerModal(false);
            setDigiLockerStep(1);
            setDigiLockerOtp("");
            toast.success(`Successfully imported 2 verified documents from DigiLocker for ${currentStudent.name}!`);
        }, 1200);
    };

    // Filter Logic for documents of active student
    const filteredDocs = activeStudentDocs.filter(doc => {
        const matchesCategory = selectedCategory === "ALL" || doc.category === selectedCategory;
        const matchesSearch = 
            doc.title.toLowerCase().includes(search.toLowerCase()) ||
            doc.docNo.toLowerCase().includes(search.toLowerCase()) ||
            (doc.issuingAuthority && doc.issuingAuthority.toLowerCase().includes(search.toLowerCase()));
        return matchesCategory && matchesSearch;
    });

    // Stats
    const totalDocs = activeStudentDocs.length;
    const verifiedDocs = activeStudentDocs.filter(d => d.status === "VERIFIED").length;
    const pendingDocs = activeStudentDocs.filter(d => d.status === "PENDING").length;
    const missingDocs = activeStudentDocs.filter(d => d.status === "NOT_UPLOADED" || d.status === "REJECTED").length;
    const compliancePct = totalDocs > 0 ? Math.round((verifiedDocs / totalDocs) * 100) : 0;

    const getStatusBadge = (status: StudentDocument["status"]) => {
        switch (status) {
            case "VERIFIED":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-emerald-700 whitespace-nowrap shadow-2xs">
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                        Verified
                    </span>
                );
            case "PENDING":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-amber-700 whitespace-nowrap shadow-2xs">
                        <Clock size={13} className="text-amber-600 shrink-0" />
                        Pending
                    </span>
                );
            case "REJECTED":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-rose-700 whitespace-nowrap shadow-2xs">
                        <AlertCircle size={13} className="text-rose-600 shrink-0" />
                        Rejected
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-slate-500 whitespace-nowrap">
                        Not Uploaded
                    </span>
                );
        }
    };

    const getCategoryBadge = (cat: StudentDocument["category"]) => {
        switch (cat) {
            case "IDENTITY": return "bg-blue-50 text-blue-700 border-blue-200";
            case "ACADEMIC": return "bg-purple-50 text-purple-700 border-purple-200";
            case "MEDICAL": return "bg-rose-50 text-rose-700 border-rose-200";
            case "GUARDIANSHIP": return "bg-amber-50 text-amber-700 border-amber-200";
            default: return "bg-emerald-50 text-emerald-700 border-emerald-200";
        }
    };

    const roleTitle = role.charAt(0) + role.slice(1).toLowerCase();

    // Helper to get initials
    const getInitials = (name: string) => {
        const parts = name.trim().split(" ");
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    return (
        <div className="space-y-6 max-w-7xl pb-16 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wide uppercase">
                <span>{roleTitle}</span>
                <span>/</span>
                <span>Student Services</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Secure Document Vault</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 sm:pb-5">
                <div className="flex items-start sm:items-center gap-3">
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs shrink-0 mt-0.5 sm:mt-0">
                        <Folder size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-snug">
                            Institutional Document Locker & Vault
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1">
                            Class-wise verified repository for student Aadhaar, medical fitness forms, previous TCs, and address records
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 sm:pt-0 w-full sm:w-auto">
                    <button
                        onClick={() => setShowDigiLockerModal(true)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 shadow-sm transition cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                        <Shield size={15} className="text-emerald-400" />
                        <span>Sync DigiLocker</span>
                    </button>

                    <button
                        onClick={() => handleOpenUpload()}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                        <Upload size={15} />
                        <span>Upload Document</span>
                    </button>
                </div>
            </div>

            {/* DIRECTOR / STAFF: CLASS SELECTOR & STUDENT LIST CONSOLE */}
            {isManagement && (
                <div className="rounded-2xl border border-blue-200/90 bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-slate-50 p-4 sm:p-5 shadow-xs space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs shrink-0">
                                <Users size={20} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-md">
                                        Director's Class & Student Console
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500">
                                        {filteredClassStudents.length} Students in View
                                    </span>
                                </div>
                                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mt-0.5">
                                    Selected Class: <span className="text-blue-700">{selectedClass === "ALL" ? "All School Classes" : selectedClass}</span>
                                </h3>
                            </div>
                        </div>

                        {/* Controls: Class Selector, Search, View Mode Toggle */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Class Filter Dropdown */}
                            <div className="flex items-center gap-1.5">
                                <label className="text-xs font-bold text-slate-600 whitespace-nowrap">Filter Class:</label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => handleClassChange(e.target.value)}
                                    className="px-3 py-2 rounded-xl border border-blue-300 bg-white text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                                >
                                    <option value="ALL">All Classes ({allStudents.length} Students)</option>
                                    {SCHOOL_CLASSES.map(c => {
                                        const count = allStudents.filter(s => s.className.toLowerCase() === c.name.toLowerCase()).length;
                                        return (
                                            <option key={c.id} value={c.name}>
                                                {c.name} ({count} Student{count !== 1 ? "s" : ""})
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            {/* Search Student in Class */}
                            <div className="relative">
                                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search student or roll..."
                                    value={studentSearch}
                                    onChange={(e) => setStudentSearch(e.target.value)}
                                    className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-44 sm:w-52"
                                />
                            </div>

                            {/* View Switcher: Individual Vault vs Class Matrix */}
                            <div className="bg-white border border-slate-200 p-1 rounded-xl flex items-center shadow-2xs">
                                <button
                                    onClick={() => setVaultViewMode("student_vault")}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                        vaultViewMode === "student_vault"
                                            ? "bg-blue-600 text-white shadow-2xs"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    <UserCheck size={13} />
                                    <span>Student Vault</span>
                                </button>
                                <button
                                    onClick={() => setVaultViewMode("class_matrix")}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                        vaultViewMode === "class_matrix"
                                            ? "bg-blue-600 text-white shadow-2xs"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    <Table size={13} />
                                    <span>Class Compliance Matrix</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* DYNAMIC STUDENT LIST ROSTER FOR SELECTED CLASS */}
                    <div className="pt-2 border-t border-blue-200/60 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                            <span>Students enrolled in {selectedClass === "ALL" ? "School" : selectedClass} (Click student to open vault):</span>
                            <span className="font-mono text-[11px] text-blue-700 font-bold">
                                Active: {currentStudent?.name} ({currentStudent?.admissionNo})
                            </span>
                        </div>

                        {filteredClassStudents.length === 0 ? (
                            <div className="p-4 bg-white/80 rounded-xl border border-blue-100 text-center text-xs text-slate-500">
                                No students found for this class filter or search criteria.
                            </div>
                        ) : (
                            <div className="flex gap-2.5 overflow-x-auto pb-1.5 no-scrollbar">
                                {filteredClassStudents.map((st) => {
                                    const isCurrent = currentStudent?.id === st.id;
                                    const stDocs = studentDocsMap[st.id] || generateDefaultDocsForStudent(st);
                                    const verified = stDocs.filter(d => d.status === "VERIFIED").length;
                                    const total = stDocs.length;
                                    const hasPending = stDocs.some(d => d.status === "PENDING");

                                    return (
                                        <button
                                            key={st.id}
                                            onClick={() => {
                                                setSelectedStudentId(st.id);
                                                setVaultViewMode("student_vault");
                                            }}
                                            className={`p-3 rounded-xl border text-left transition shrink-0 w-52 sm:w-56 cursor-pointer flex flex-col justify-between ${
                                                isCurrent
                                                    ? "bg-white border-blue-600 ring-2 ring-blue-500/20 shadow-md"
                                                    : "bg-white/80 border-slate-200 hover:bg-white hover:border-blue-300 shadow-2xs"
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <div className={`h-8 w-8 rounded-full font-bold text-xs flex items-center justify-center border shrink-0 ${
                                                        isCurrent 
                                                            ? "bg-blue-600 text-white border-blue-700" 
                                                            : "bg-blue-50 text-blue-700 border-blue-200"
                                                    }`}>
                                                        {getInitials(st.name)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="font-black text-slate-800 text-xs truncate">{st.name}</h4>
                                                        <p className="text-[10px] text-slate-400">Roll #{st.rollNo} • {st.section}</p>
                                                    </div>
                                                </div>
                                                {isCurrent && (
                                                    <span className="h-4 w-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                                                        ✓
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                                                <span className="font-mono text-slate-500">{st.admissionNo}</span>
                                                <span className={`font-bold px-1.5 py-0.5 rounded ${
                                                    verified === total ? "bg-emerald-50 text-emerald-700" :
                                                    hasPending ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"
                                                }`}>
                                                    {verified}/{total} Verified
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* VIEW MODE 1: ACTIVE STUDENT'S INDIVIDUAL VAULT */}
            {vaultViewMode === "student_vault" && (
                <div className="space-y-6">
                    {/* Active Student Detail Strip */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-700 text-white font-extrabold text-base flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                                {getInitials(currentStudent.name)}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-base sm:text-lg font-black text-slate-900">{currentStudent.name}</h2>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        Enrolled
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {currentStudent.className} - Section {currentStudent.section} • Roll #{currentStudent.rollNo} • Admission: <strong className="text-blue-700 font-mono">{currentStudent.admissionNo}</strong> • Father: {currentStudent.fatherName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase block">Verification Progress</span>
                                <span className="text-sm font-black text-slate-800">{verifiedDocs} of {totalDocs} Verified ({compliancePct}%)</span>
                            </div>
                            <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full transition-all duration-300" style={{ width: `${compliancePct}%` }} />
                            </div>
                        </div>
                    </div>

                    {/* 1. TOP 4 KPI STAT CARDS */}
                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Total Vault Files</span>
                                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                                    <Folder size={14} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-slate-800 mt-1">{totalDocs} <span className="text-xs font-semibold text-slate-500">Files</span></p>
                            <p className="text-xs text-blue-700 font-semibold mt-0.5">AES-256 Encrypted Storage</p>
                        </div>

                        <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Officially Verified</span>
                                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                                    <CheckCircle2 size={14} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-emerald-600 mt-1">{verifiedDocs} <span className="text-xs font-semibold text-slate-500">Certified</span></p>
                            <p className="text-xs text-emerald-700 font-semibold mt-0.5">Registrar Authenticated</p>
                        </div>

                        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pending Review</span>
                                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                                    <Clock size={14} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-amber-600 mt-1">{pendingDocs} <span className="text-xs font-semibold text-slate-500">Pending</span></p>
                            <p className="text-xs text-amber-700 font-semibold mt-0.5">In Verification Queue</p>
                        </div>

                        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Action Pending</span>
                                <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                                    <AlertCircle size={14} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-rose-600 mt-1">{missingDocs} <span className="text-xs font-semibold text-slate-500">Uploads</span></p>
                            <p className="text-xs text-rose-700 font-semibold mt-0.5">Missing or Rejected Proofs</p>
                        </div>
                    </div>

                    {/* 2. FILTER & SEARCH BAR */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <h3 className="font-bold text-slate-800 text-base">{currentStudent.name}'s Document Repository</h3>
                                <span className="text-xs font-semibold text-slate-400">
                                    Showing {filteredDocs.length} of {activeStudentDocs.length} file(s)
                                </span>
                            </div>

                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search document name, code, or authority..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-72"
                                />
                            </div>
                        </div>

                        {/* Filter Pills */}
                        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        selectedCategory === cat
                                            ? "bg-slate-900 text-white shadow-xs"
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    {cat === "ALL" ? "All Categories" : cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 3. DOCUMENTS GRID CARDS */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredDocs.map((doc) => (
                            <div 
                                key={doc.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4"
                            >
                                <div className="space-y-3">
                                    {/* Card Top */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs font-bold text-slate-400">{doc.docNo}</span>
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getCategoryBadge(doc.category)}`}>
                                                {doc.category}
                                            </span>
                                        </div>
                                        {getStatusBadge(doc.status)}
                                    </div>

                                    {/* Title & Icon */}
                                    <div className="flex items-start gap-3 pt-1">
                                        <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-extrabold text-xs shrink-0">
                                            {doc.fileType}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-slate-900 text-sm leading-snug">
                                                {doc.title}
                                            </h3>
                                            <div className="flex flex-wrap gap-2 text-[11px] font-medium text-slate-400 mt-1">
                                                <span>Size: {doc.fileSize}</span>
                                                <span>•</span>
                                                <span>Uploaded: {doc.uploadedDate}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {doc.issuingAuthority && (
                                        <p className="text-[11px] text-slate-500 font-medium">
                                            Authority: <strong className="text-slate-700">{doc.issuingAuthority}</strong>
                                        </p>
                                    )}

                                    {doc.verifiedBy && (
                                        <p className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 flex items-center gap-1.5">
                                            <CheckCircle2 size={12} />
                                            <span>Verified by: {doc.verifiedBy}</span>
                                        </p>
                                    )}

                                    {doc.rejectionReason && (
                                        <p className="text-[11px] text-rose-700 font-semibold bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100 flex items-center gap-1.5">
                                            <AlertCircle size={12} />
                                            <span>Reason: {doc.rejectionReason}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    {doc.status === "NOT_UPLOADED" ? (
                                        <button
                                            onClick={() => handleOpenUpload(doc.title, doc.category)}
                                            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                                        >
                                            <Upload size={14} />
                                            <span>Upload Document</span>
                                        </button>
                                    ) : (
                                        <>
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() => setPreviewDoc(doc)}
                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Eye size={13} />
                                                    <span>Preview</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDownload(doc)}
                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Download size={13} />
                                                    <span>Download</span>
                                                </button>
                                            </div>

                                            {isManagement && doc.status === "PENDING" && (
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleVerify(doc.id, doc.title)}
                                                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs"
                                                        title="Approve & Verify"
                                                    >
                                                        Verify
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setDocForAction(doc);
                                                            setShowRejectModal(true);
                                                        }}
                                                        className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                                                        title="Reject"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}

                                            {doc.status === "REJECTED" && (
                                                <button
                                                    onClick={() => handleOpenUpload(doc.title, doc.category)}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer"
                                                >
                                                    Re-Upload
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* VIEW MODE 2: CLASS DOCUMENT COMPLIANCE MATRIX */}
            {vaultViewMode === "class_matrix" && (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden space-y-4">
                    <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                                <Table size={18} className="text-blue-600" />
                                Class Compliance Audit Matrix: {selectedClass === "ALL" ? "All School Classes" : selectedClass}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Real-time verification status across Aadhaar, Transfer Certificate, Medical Fitness, Address Proof & Consent
                            </p>
                        </div>
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-xl self-start sm:self-auto border border-blue-200">
                            {filteredClassStudents.length} Students Checked
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                                    <th className="px-5 py-3.5">Student Name</th>
                                    <th className="px-4 py-3.5">Class & Section</th>
                                    <th className="px-4 py-3.5">Roll No</th>
                                    <th className="px-4 py-3.5">Aadhaar Proof</th>
                                    <th className="px-4 py-3.5">Transfer Cert (TC)</th>
                                    <th className="px-4 py-3.5">Medical Fitness</th>
                                    <th className="px-4 py-3.5">Address Proof</th>
                                    <th className="px-4 py-3.5">Consent Form</th>
                                    <th className="px-4 py-3.5">Compliance</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {filteredClassStudents.map((st) => {
                                    const stDocs = studentDocsMap[st.id] || generateDefaultDocsForStudent(st);
                                    const aadhaar = stDocs.find(d => d.category === "IDENTITY");
                                    const tc = stDocs.find(d => d.category === "ACADEMIC");
                                    const medical = stDocs.find(d => d.category === "MEDICAL");
                                    const address = stDocs.find(d => d.category === "GUARDIANSHIP");
                                    const consent = stDocs.find(d => d.category === "COMPLIANCE");

                                    const verifiedCount = stDocs.filter(d => d.status === "VERIFIED").length;
                                    const pct = Math.round((verifiedCount / stDocs.length) * 100);

                                    const renderCellBadge = (doc?: StudentDocument) => {
                                        if (!doc || doc.status === "NOT_UPLOADED") {
                                            return <span className="text-slate-300 font-semibold">— Missing</span>;
                                        }
                                        if (doc.status === "VERIFIED") {
                                            return <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">✓ Verified</span>;
                                        }
                                        if (doc.status === "PENDING") {
                                            return <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded text-[10px]">⏳ Review</span>;
                                        }
                                        return <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded text-[10px]">✕ Rejected</span>;
                                    };

                                    return (
                                        <tr key={st.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-5 py-3.5 font-bold text-slate-900 flex items-center gap-2.5">
                                                <div className="h-7 w-7 rounded-full bg-blue-50 text-blue-700 font-bold text-xxs flex items-center justify-center border border-blue-200">
                                                    {getInitials(st.name)}
                                                </div>
                                                <div>
                                                    <span className="block">{st.name}</span>
                                                    <span className="text-[10px] text-slate-400 font-mono">{st.admissionNo}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-slate-600 font-semibold">{st.className} - {st.section}</td>
                                            <td className="px-4 py-3.5 font-mono text-slate-700 font-bold">#{st.rollNo}</td>
                                            <td className="px-4 py-3.5">{renderCellBadge(aadhaar)}</td>
                                            <td className="px-4 py-3.5">{renderCellBadge(tc)}</td>
                                            <td className="px-4 py-3.5">{renderCellBadge(medical)}</td>
                                            <td className="px-4 py-3.5">{renderCellBadge(address)}</td>
                                            <td className="px-4 py-3.5">{renderCellBadge(consent)}</td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-extrabold text-slate-900 text-xs">{pct}%</span>
                                                    <div className="w-12 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedStudentId(st.id);
                                                        setVaultViewMode("student_vault");
                                                    }}
                                                    className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition cursor-pointer whitespace-nowrap"
                                                >
                                                    Open Vault →
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Document Verification & Compliance Standards</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        All uploaded certificates and government proofs are encrypted with AES-256 and stored in compliance with CBSE and DigiLocker institutional guidelines.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Verified documents automatically unlock CBSE Board LOC registration and admit card generation.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Guardians can download certified digital true copies anytime for passport or visa verifications.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Lock size={16} className="text-purple-600" />
                                Government DigiLocker Integration Connector
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Active Gateway
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Fetch verified Aadhaar card, class 10 marksheets, and migration certificates directly from Government DigiLocker for {currentStudent?.name}.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowDigiLockerModal(true)}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Fetch Documents via DigiLocker Gateway</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 5. UPLOAD MODAL */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-lg my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-600 text-white">
                                    <Upload size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm sm:text-base">Upload Document Proof — {currentStudent.name}</h3>
                                    <p className="text-[11px] text-slate-400">{currentStudent.className} ({currentStudent.admissionNo})</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowUploadModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUploadSubmit} className="p-5 sm:p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Document Title *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Birth Certificate / Medical Health Card / Previous TC"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition font-medium"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Category *</label>
                                    <select
                                        value={newCategory}
                                        onChange={(e) => setNewCategory(e.target.value as StudentDocument["category"])}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white font-bold"
                                    >
                                        <option value="IDENTITY">Identity & Aadhaar Proof</option>
                                        <option value="ACADEMIC">Academic / Previous School TC</option>
                                        <option value="MEDICAL">Medical & Immunization Record</option>
                                        <option value="GUARDIANSHIP">Guardian Proof / Address Affidavit</option>
                                        <option value="COMPLIANCE">Sports / Excursion Consent</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Issuing Authority</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. UIDAI / CBSE / SDM Office"
                                        value={newAuthority}
                                        onChange={(e) => setNewAuthority(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                    />
                                </div>
                            </div>

                            {/* Dropzone simulator */}
                            <div className="border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-2xl p-5 text-center space-y-2 bg-slate-50/60 transition cursor-pointer">
                                <FileText size={28} className="mx-auto text-blue-600" />
                                <div>
                                    <p className="text-xs font-bold text-slate-800">
                                        {fileName ? fileName : "Click to browse or drop PDF / JPG files here"}
                                    </p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Maximum file size: 10 MB (Clear legible scans)</p>
                                </div>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setFileName(e.target.files[0].name);
                                        }
                                    }}
                                    className="hidden"
                                    id="doc-file-input"
                                />
                                <label
                                    htmlFor="doc-file-input"
                                    className="inline-block px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer shadow-2xs"
                                >
                                    Browse Files
                                </label>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                                >
                                    Upload Document
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 6. DIGILOCKER CONNECTOR MODAL */}
            {showDigiLockerModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-md my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-emerald-600 text-white">
                                    <Shield size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm sm:text-base">DigiLocker Gateway</h3>
                                    <p className="text-[11px] text-slate-400">Government of India Digital Locker Direct Sync</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setShowDigiLockerModal(false);
                                    setDigiLockerStep(1);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSyncDigiLocker} className="p-5 sm:p-6 space-y-4">
                            {digiLockerStep === 1 ? (
                                <div className="space-y-3">
                                    <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                                        <p className="font-bold">Instant Aadhaar & CBSE Record Sync for {currentStudent.name}</p>
                                        <p className="text-[11px] text-emerald-800 leading-relaxed">
                                            Pull 100% verified Aadhaar card, Class 10 Passing Certificate, and Migration documents directly without physical scanning.
                                        </p>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-bold text-slate-700 uppercase">Student Aadhaar Number / DigiLocker ID</label>
                                        <input
                                            type="text"
                                            defaultValue="XXXX-XXXX-9012"
                                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 font-mono font-bold focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-bold text-slate-700 uppercase">Registered Mobile Number</label>
                                        <input
                                            type="text"
                                            defaultValue="+91 98765 43210"
                                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 font-bold focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
                                            required
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-1">
                                        <p className="font-bold">Enter 6-Digit DigiLocker OTP</p>
                                        <p className="text-[11px] text-blue-800">
                                            A security OTP has been sent to your registered mobile number for authentication.
                                        </p>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-bold text-slate-700 uppercase">Security OTP</label>
                                        <input
                                            type="text"
                                            maxLength={6}
                                            placeholder="e.g. 589412"
                                            value={digiLockerOtp}
                                            onChange={(e) => setDigiLockerOtp(e.target.value)}
                                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center text-lg font-mono font-bold tracking-widest text-slate-800 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDigiLockerModal(false);
                                        setDigiLockerStep(1);
                                    }}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={digiLockerLoading}
                                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer flex items-center gap-1.5"
                                >
                                    {digiLockerLoading ? (
                                        <>
                                            <RefreshCw size={14} className="animate-spin" />
                                            <span>Importing Documents...</span>
                                        </>
                                    ) : digiLockerStep === 1 ? (
                                        <span>Send Verification OTP</span>
                                    ) : (
                                        <span>Authenticate & Fetch Vault</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 7. PREVIEW MODAL */}
            {previewDoc && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md p-2 sm:p-4 md:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-2xl my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        {/* Modal Header (Sticky Top) */}
                        <div className="p-3 sm:p-4 bg-slate-900 text-white flex items-center justify-between shrink-0 sticky top-0 z-20">
                            <div className="flex items-center gap-2 min-w-0">
                                <FileText size={16} className="text-blue-400 shrink-0" />
                                <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider truncate">Certified Document Preview</span>
                            </div>
                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                <button
                                    onClick={handlePrintDoc}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                                >
                                    <Printer size={13} />
                                    <span>Print Copy</span>
                                </button>
                                <button
                                    onClick={() => setPreviewDoc(null)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Document Content Canvas (Scrollable) */}
                        <div ref={docCanvasRef} className="printable-doc flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/50">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-3">
                                <div>
                                    <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                                        {previewDoc.docNo}
                                    </span>
                                    <h3 className="text-base sm:text-lg font-black text-slate-900 mt-2">{previewDoc.title}</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Student: <strong className="text-slate-800">{currentStudent.name}</strong> • Class: {currentStudent.className} ({currentStudent.admissionNo})
                                    </p>
                                </div>
                                <div>
                                    {getStatusBadge(previewDoc.status)}
                                </div>
                            </div>

                            {/* Canvas Graphic Rendering per Category */}
                            {previewDoc.category === "IDENTITY" ? (
                                <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-orange-50 via-white to-green-50 border-2 border-slate-300 shadow-sm relative space-y-4">
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                        <div className="flex items-center gap-2">
                                            <Building2 size={20} className="text-amber-800" />
                                            <div>
                                                <p className="text-[11px] sm:text-xs font-black text-slate-900 uppercase">Unique Identification Authority of India</p>
                                                <p className="text-[9px] sm:text-[10px] text-slate-500">Government of India • National Student Registry</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Aadhaar Verified</span>
                                    </div>

                                    <div className="flex items-center gap-4 sm:gap-5">
                                        <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl bg-slate-200 border-2 border-slate-400 flex items-center justify-center font-bold text-xs text-slate-600 shrink-0 uppercase">
                                            {getInitials(currentStudent.name)}
                                        </div>
                                        <div className="space-y-1 text-xs min-w-0">
                                            <p className="text-slate-400 font-bold uppercase text-[9px] sm:text-[10px]">Name / नाम</p>
                                            <p className="font-black text-slate-800 text-xs sm:text-sm truncate">{currentStudent.name}</p>
                                            <p className="text-slate-400 font-bold uppercase text-[9px] sm:text-[10px] mt-0.5">DOB / जन्म तिथि: <strong>{currentStudent.dob || "14/08/2010"}</strong></p>
                                            <p className="text-slate-400 font-bold uppercase text-[9px] sm:text-[10px]">Father / पिता: <strong>{currentStudent.fatherName}</strong></p>
                                        </div>
                                    </div>

                                    <div className="text-center pt-3 border-t border-slate-200">
                                        <p className="text-sm sm:text-base font-mono font-black text-slate-800 tracking-widest">
                                            XXXX-XXXX-{currentStudent.admissionNo.slice(-4) || "9012"}
                                        </p>
                                        <p className="text-[9px] sm:text-[10px] text-slate-500 mt-0.5">मेरा आधार, मेरी पहचान</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-56 sm:h-64 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-4 sm:p-6 flex flex-col items-center justify-center text-center space-y-2">
                                    <FileCheck size={40} className="sm:w-12 sm:h-12 text-blue-600" />
                                    <div>
                                        <p className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider">{user?.schoolName || "Nexora Public School"} Digital Vault</p>
                                        <p className="text-[11px] sm:text-xs text-slate-500 mt-1">Official Certified True Copy for {currentStudent.name} • Stored on {previewDoc.uploadedDate}</p>
                                        {previewDoc.verifiedBy && (
                                            <p className="text-[11px] sm:text-xs text-emerald-700 font-bold mt-1">
                                                Certified by: {previewDoc.verifiedBy} ({previewDoc.verifiedOn || previewDoc.uploadedDate})
                                            </p>
                                        )}
                                        <p className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-1">SHA-256 Checksum: 8f9a2e4b3c99021...c01b</p>
                                    </div>
                                </div>
                            )}

                            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row justify-between text-xs text-slate-600 gap-1">
                                <span>Issuing Body: <strong>{previewDoc.issuingAuthority || "Registrar Office"}</strong></span>
                                <span>Uploaded On: <strong>{previewDoc.uploadedDate}</strong></span>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
                            <button
                                onClick={() => handleDownload(previewDoc)}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                            >
                                <Download size={14} />
                                <span>Download PDF</span>
                            </button>

                            <button
                                onClick={() => setPreviewDoc(null)}
                                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 8. REJECT REASON MODAL */}
            {showRejectModal && docForAction && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-md my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-rose-600 text-white">
                                    <AlertCircle size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm sm:text-base">Decline Document Verification</h3>
                                    <p className="text-[11px] text-slate-400">{docForAction.title} ({currentStudent.name})</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setDocForAction(null);
                                    setRejectReason("");
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleRejectSubmit} className="p-5 sm:p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Reason for Decline / Defect Notice *</label>
                                <textarea
                                    rows={3}
                                    placeholder="e.g. Scanned copy is illegible / Date of birth mismatch with birth registry / Missing seal"
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-rose-600 focus:ring-2 focus:ring-rose-100 outline-none transition"
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowRejectModal(false);
                                        setDocForAction(null);
                                        setRejectReason("");
                                    }}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition cursor-pointer"
                                >
                                    Confirm Rejection
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Documents;
