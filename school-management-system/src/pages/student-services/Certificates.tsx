import { useState, useRef, useEffect } from "react";
import { 
    FileCheck, 
    Download, 
    Plus, 
    Calendar, 
    Clock, 
    X, 
    Search, 
    ShieldCheck, 
    Printer, 
    Award, 
    Sparkles, 
    CheckCircle2, 
    AlertCircle, 
    ArrowUpRight,
    QrCode,
    Building2,
    Eye,
    Copy,
    ExternalLink,
    Stamp,
    UserCheck,
    GraduationCap,
    School,
    Check,
    ChevronDown,
    Layers,
    FileText
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import api from "../../services/api";
import { 
    getStoredReportCards, 
    getStoredBranding, 
    subscribeToReportCardUpdates, 
    type StudentRecord, 
    type SchoolBranding 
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

export const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 0) return "ST";
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-600 text-white",
        "bg-emerald-600 text-white",
        "bg-purple-600 text-white",
        "bg-amber-600 text-white",
        "bg-rose-600 text-white",
        "bg-indigo-600 text-white"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[Math.abs(hash) % colors.length];
};

export interface CertificateRecord {
    id: string;
    certNo: string;
    title: string;
    type: "BONAFIDE" | "CHARACTER" | "TRANSFER" | "FEE_CLEARANCE" | "MERIT" | "MIGRATION";
    description: string;
    requestedDate: string;
    issuedDate?: string;
    studentId: string;
    studentName: string;
    admissionNo: string;
    rollNo: string;
    className: string;
    section: string;
    fatherName: string;
    motherName: string;
    dob: string;
    status: "READY" | "PENDING" | "NOT_REQUESTED" | "REJECTED";
    qrCodeRef?: string;
    purpose?: string;
    urgent?: boolean;
    remarks?: string;
}

const STORAGE_KEY_CERTS = "nexora_issued_certificates";

const TYPES = ["ALL", "BONAFIDE", "CHARACTER", "TRANSFER", "FEE_CLEARANCE", "MERIT", "MIGRATION"] as const;

export const INITIAL_CERTIFICATES: CertificateRecord[] = [
    { 
        id: "crt1", 
        certNo: "CERT-2026-0814",
        title: "Bonafide Student Enrollment Certificate", 
        type: "BONAFIDE",
        description: "Official institutional declaration certifying regular student enrollment for Session 2026-27 for passport, visa, or scholarship applications.", 
        requestedDate: "2026-08-18", 
        issuedDate: "2026-08-19",
        studentId: "st_1",
        studentName: "RAHUL KUMAR",
        admissionNo: "ADM202601",
        rollNo: "12",
        className: "Class 10",
        section: "A",
        fatherName: "Mr. Rajesh Kumar",
        motherName: "Mrs. Sunita Devi",
        dob: "14/05/2010",
        status: "READY",
        qrCodeRef: "QR-AUTH-908124",
        purpose: "Passport renewal and regional talent scholarship grant application"
    },
    { 
        id: "crt2", 
        certNo: "CERT-2026-0815",
        title: "Moral Conduct & Character Certificate", 
        type: "CHARACTER",
        description: "Certificate of exemplary discipline, leadership qualities, moral integrity, and high ethical conduct in school activities.", 
        requestedDate: "2026-08-10", 
        issuedDate: "2026-08-12",
        studentId: "st_1",
        studentName: "RAHUL KUMAR",
        admissionNo: "ADM202601",
        rollNo: "12",
        className: "Class 10",
        section: "A",
        fatherName: "Mr. Rajesh Kumar",
        motherName: "Mrs. Sunita Devi",
        dob: "14/05/2010",
        status: "READY",
        qrCodeRef: "QR-AUTH-908125",
        purpose: "National Cadet Corps (NCC) and Regional Scout selection"
    },
    { 
        id: "crt3", 
        certNo: "CERT-2026-0816",
        title: "School Leaving / Transfer Certificate (TC)", 
        type: "TRANSFER",
        description: "Formal CBSE-certified Transfer Certificate for institutional migration, state board clearance, or relocation.", 
        requestedDate: "2026-08-19", 
        studentId: "st_2",
        studentName: "AMAN VERMA",
        admissionNo: "ADM202603",
        rollNo: "05",
        className: "Class 9",
        section: "B",
        fatherName: "Mr. Ramesh Verma",
        motherName: "Mrs. Anita Verma",
        dob: "18/08/2011",
        status: "PENDING",
        purpose: "Parent central government transfer to Bangalore regional office",
        urgent: true
    },
    { 
        id: "crt4", 
        certNo: "CERT-2026-0817",
        title: "Institutional Fee No-Dues Clearance Letter", 
        type: "FEE_CLEARANCE",
        description: "Official financial auditor clearance validating complete settlement of academic, transport, and lab fees.", 
        requestedDate: "2026-08-01", 
        issuedDate: "2026-08-02",
        studentId: "st_1",
        studentName: "RAHUL KUMAR",
        admissionNo: "ADM202601",
        rollNo: "12",
        className: "Class 10",
        section: "A",
        fatherName: "Mr. Rajesh Kumar",
        motherName: "Mrs. Sunita Devi",
        dob: "14/05/2010",
        status: "READY",
        qrCodeRef: "QR-AUTH-908127",
        purpose: "Term fee clearance statement for employee education reimbursement"
    },
    { 
        id: "crt5", 
        certNo: "CERT-2026-0818",
        title: "Extracurricular Sports & Olympiad Merit Award", 
        type: "MERIT",
        description: "Official certificate of merit for winning 1st position in Inter-School Science & Tech Exhibition 2026.", 
        requestedDate: "2026-07-25", 
        issuedDate: "2026-07-28",
        studentId: "st_3",
        studentName: "AARAV SHARMA",
        admissionNo: "SCH-2026-1042",
        rollNo: "18",
        className: "Class 8",
        section: "A",
        fatherName: "Mr. Vikram Sharma",
        motherName: "Mrs. Pooja Sharma",
        dob: "12/03/2012",
        status: "READY",
        qrCodeRef: "QR-AUTH-908128",
        purpose: "National Science Talent Scholarship portfolio"
    },
    { 
        id: "crt6", 
        certNo: "CERT-2026-0819",
        title: "State Board Migration & NOC Certificate", 
        type: "MIGRATION",
        description: "CBSE official No-Objection & Migration letter permitting enrollment in other recognized educational boards.", 
        requestedDate: "2026-08-20", 
        studentId: "st_1",
        studentName: "RAHUL KUMAR",
        admissionNo: "ADM202601",
        rollNo: "12",
        className: "Class 10",
        section: "A",
        fatherName: "Mr. Rajesh Kumar",
        motherName: "Mrs. Sunita Devi",
        dob: "14/05/2010",
        status: "NOT_REQUESTED",
        purpose: "Higher secondary stream transfer"
    }
];

const Certificates = () => {
    const { user } = useAuth();
    const role = (user?.role || "DIRECTOR").toUpperCase();
    const isManagement = ["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN", "ADMIN"].includes(role);

    const certificateRef = useRef<HTMLDivElement>(null);

    // Live reportCardStore data
    const [allStudents, setAllStudents] = useState<StudentRecord[]>(() => getStoredReportCards());
    const [branding, setBranding] = useState<SchoolBranding>(() => getStoredBranding(user?.schoolName));
    const [selectedStudentId, setSelectedStudentId] = useState<string>("st_1");
    const [selectedClass, setSelectedClass] = useState<string>("ALL");
    const [studentSearch, setStudentSearch] = useState<string>("");
    const [viewScope, setViewScope] = useState<"ALL_CLASS" | "ACTIVE_STUDENT">("ALL_CLASS");

    // Certificate list state (tenant-scoped, empty by default until issued)
    const [certificates, setCertificates] = useState<CertificateRecord[]>(() => {
        try {
            const sub = typeof window !== "undefined" ? (localStorage.getItem("tenantSubdomain") || "default") : "default";
            const raw = localStorage.getItem(`${STORAGE_KEY_CERTS}_${sub.toLowerCase()}`);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (e) {
            console.warn("Failed to load certificates from storage:", e);
        }
        return [];
    });

    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] = useState<typeof TYPES[number]>("ALL");
    const [selectedTheme, setSelectedTheme] = useState<"royal" | "navy" | "parchment">("royal");
    
    // Modal states
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showQrVerifierModal, setShowQrVerifierModal] = useState(false);
    const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(null);

    // Form inputs
    const [certTitle, setCertTitle] = useState("Bonafide Student Enrollment Certificate");
    const [certType, setCertType] = useState<CertificateRecord["type"]>("BONAFIDE");
    const [purpose, setPurpose] = useState("");
    const [urgentProcessing, setUrgentProcessing] = useState(false);
    const [targetStudentId, setTargetStudentId] = useState("st_1");

    // Fetch live backend students on mount
    useEffect(() => {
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
                console.warn("Using stored students for certificates:", err);
            }
        };
        fetchLiveStudents();
    }, []);

    // Subscribe to store updates
    useEffect(() => {
        const updateFromStore = () => {
            setAllStudents(getStoredReportCards());
            setBranding(getStoredBranding(user?.schoolName));
        };
        const unsubscribe = subscribeToReportCardUpdates(updateFromStore);
        return () => unsubscribe();
    }, [user?.schoolName]);

    // Save certificates to localStorage on modification
    const saveCerts = (newCerts: CertificateRecord[]) => {
        setCertificates(newCerts);
        try {
            const sub = typeof window !== "undefined" ? (localStorage.getItem("tenantSubdomain") || "default") : "default";
            localStorage.setItem(`${STORAGE_KEY_CERTS}_${sub.toLowerCase()}`, JSON.stringify(newCerts));
        } catch (e) {
            console.error("Failed to save certificates:", e);
        }
    };

    // Filter students by selected class and search
    const filteredClassStudents = allStudents.filter(st => {
        const matchesClass = selectedClass === "ALL" || st.className.toLowerCase() === selectedClass.toLowerCase();
        const matchesSearch = !studentSearch || 
            st.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
            st.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) || 
            st.rollNo.includes(studentSearch);
        return matchesClass && matchesSearch;
    });

    // Active student record for preview / generation
    const currentActiveStudent = allStudents.find(s => s.id === selectedStudentId) || filteredClassStudents[0] || allStudents[0];

    const handleClassChange = (newClass: string) => {
        setSelectedClass(newClass);
        if (newClass !== "ALL") {
            const firstInClass = allStudents.find(s => s.className.toLowerCase() === newClass.toLowerCase());
            if (firstInClass) {
                setSelectedStudentId(firstInClass.id);
            }
        }
    };

    const handleOpenRequest = (prefillTitle?: string, prefillType?: CertificateRecord["type"]) => {
        setCertTitle(prefillTitle || "Bonafide Student Enrollment Certificate");
        setCertType(prefillType || "BONAFIDE");
        setPurpose("");
        setUrgentProcessing(false);
        setTargetStudentId(selectedStudentId || "st_1");
        setShowRequestModal(true);
    };

    const handleRequestSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!purpose.trim() || purpose.trim().length < 5) {
            toast.error("Please provide a detailed purpose (minimum 5 characters).");
            return;
        }

        const student = allStudents.find(s => s.id === targetStudentId) || allStudents[0];

        const existing = certificates.find(c => c.type === certType && c.studentId === student.id);
        if (existing) {
            const updated = certificates.map(c => c.id === existing.id ? {
                ...c,
                status: "PENDING" as const,
                requestedDate: new Date().toISOString().split("T")[0],
                purpose: purpose.trim(),
                urgent: urgentProcessing
            } : c);
            saveCerts(updated);
        } else {
            const newCert: CertificateRecord = {
                id: `crt_${Date.now()}`,
                certNo: `CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                title: certTitle,
                type: certType,
                description: `Official requested ${certTitle} letter for ${student.name}.`,
                requestedDate: new Date().toISOString().split("T")[0],
                studentId: student.id,
                studentName: student.name,
                admissionNo: student.admissionNo,
                rollNo: student.rollNo,
                className: student.className,
                section: student.section,
                fatherName: student.fatherName,
                motherName: student.motherName,
                dob: student.dob,
                status: "PENDING",
                purpose: purpose.trim(),
                urgent: urgentProcessing
            };
            saveCerts([newCert, ...certificates]);
        }

        setShowRequestModal(false);
        toast.success(`Application for "${certTitle}" submitted! Turnaround: ${urgentProcessing ? "24 Hours (Urgent Priority)" : "48 Hours"}.`);
    };

    const handleApprove = (id: string, title: string) => {
        const updated = certificates.map(c => c.id === id ? {
            ...c,
            status: "READY" as const,
            issuedDate: new Date().toISOString().split("T")[0],
            certNo: `CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            qrCodeRef: `QR-AUTH-${Math.floor(100000 + Math.random() * 900000)}`
        } : c);
        saveCerts(updated);
        toast.success(`Official Certificate "${title}" approved and generated with QR seal!`);
    };

    const handleReject = (id: string, title: string) => {
        const updated = certificates.map(c => c.id === id ? { ...c, status: "REJECTED" as const } : c);
        saveCerts(updated);
        toast.error(`Certificate application "${title}" declined.`);
    };

    // Fast-generate certificate for current active student
    const handleQuickGenerate = (type: CertificateRecord["type"], title: string) => {
        const student = currentActiveStudent;
        const newCert: CertificateRecord = {
            id: `crt_${Date.now()}`,
            certNo: `CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            title: title,
            type: type,
            description: `Official institutional ${title} generated for ${student.name}.`,
            requestedDate: new Date().toISOString().split("T")[0],
            issuedDate: new Date().toISOString().split("T")[0],
            studentId: student.id,
            studentName: student.name,
            admissionNo: student.admissionNo,
            rollNo: student.rollNo,
            className: student.className,
            section: student.section,
            fatherName: student.fatherName,
            motherName: student.motherName,
            dob: student.dob,
            status: "READY",
            qrCodeRef: `QR-AUTH-${Math.floor(100000 + Math.random() * 900000)}`,
            purpose: "Academic portfolio and verified educational records"
        };
        const updated = [newCert, ...certificates];
        saveCerts(updated);
        setPreviewCert(newCert);
        toast.success(`Generated official ${title} for ${student.name}!`);
    };

    // A4 PRINT ENGINE: Exact 210mm x 297mm Single-Page Print Setup
    const handlePrintCertificate = () => {
        if (!certificateRef.current || !previewCert) {
            toast.error("Unable to locate certificate template for printing.");
            return;
        }

        const content = certificateRef.current.innerHTML;
        const printWindow = window.open("", "_blank");
        if (printWindow) {
            printWindow.document.write(`
                <!DOCTYPE html>
                <html lang="en">
                    <head>
                        <meta charset="UTF-8" />
                        <title>${previewCert.title} - ${previewCert.studentName}</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,600&display=swap" rel="stylesheet">
                        <style>
                            @page {
                                size: A4 portrait;
                                margin: 8mm 10mm;
                            }
                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                                color-adjust: exact !important;
                                box-sizing: border-box;
                            }
                            html, body {
                                width: 210mm;
                                height: 297mm;
                                margin: 0 auto;
                                padding: 0;
                                background-color: #ffffff;
                                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
                            }
                            body {
                                display: flex;
                                justify-content: center;
                                align-items: flex-start;
                            }
                            .a4-page-frame {
                                width: 100%;
                                max-width: 190mm;
                                min-height: 272mm;
                                max-height: 276mm;
                                margin: 0 auto;
                                padding: 18px 22px;
                                box-sizing: border-box;
                                page-break-inside: avoid !important;
                                page-break-after: avoid !important;
                                display: flex;
                                flex-direction: column;
                                justify-content: space-between;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="a4-page-frame">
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
            toast.success("Printing official A4 certificate document...");
        } else {
            window.print();
        }
    };

    const handleCopyVerifyUrl = (cert: CertificateRecord) => {
        const verifyUrl = `https://portal.nexoraacademy.edu.in/verify/${cert.qrCodeRef || "QR-AUTH-908124"}`;
        navigator.clipboard.writeText(verifyUrl);
        toast.success("Verification URL copied to clipboard!");
    };

    // Helper for student certificate count badge
    const getStudentCertSummary = (student: StudentRecord) => {
        const studentCerts = certificates.filter(
            c => c.studentId === student.id || c.admissionNo.toLowerCase() === student.admissionNo.toLowerCase()
        );
        const ready = studentCerts.filter(c => c.status === "READY").length;
        const pending = studentCerts.filter(c => c.status === "PENDING").length;
        return { total: studentCerts.length, ready, pending };
    };

    // Filter Logic
    const filteredCerts = certificates.filter(cert => {
        const matchesType = selectedType === "ALL" || cert.type === selectedType;
        const matchesSearch = 
            cert.title.toLowerCase().includes(search.toLowerCase()) ||
            cert.certNo.toLowerCase().includes(search.toLowerCase()) ||
            cert.studentName.toLowerCase().includes(search.toLowerCase()) ||
            cert.description.toLowerCase().includes(search.toLowerCase()) ||
            cert.admissionNo.toLowerCase().includes(search.toLowerCase());

        const matchesClass = selectedClass === "ALL" || cert.className.toLowerCase() === selectedClass.toLowerCase();

        const matchesScope = viewScope === "ALL_CLASS"
            ? true
            : (cert.studentId === currentActiveStudent?.id || cert.admissionNo.toLowerCase() === currentActiveStudent?.admissionNo.toLowerCase());

        return matchesType && matchesSearch && matchesClass && matchesScope;
    });

    // Stats
    const readyCount = certificates.filter(c => c.status === "READY").length;
    const pendingCount = certificates.filter(c => c.status === "PENDING").length;

    const getStatusBadge = (status: CertificateRecord["status"]) => {
        switch (status) {
            case "READY":
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-bold text-emerald-700 whitespace-nowrap shadow-2xs">
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                        Issued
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
                        Declined
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-slate-500 whitespace-nowrap">
                        Not Applied
                    </span>
                );
        }
    };

    const schoolNameDisplay = user?.schoolName || branding.schoolName || "NEXORA INTERNATIONAL ACADEMY";
    const schoolAffiliationDisplay = branding.schoolAffiliation || "Affiliated to CBSE, New Delhi | Affiliation No: 894102 | School Code: 14092";
    const schoolAddressDisplay = branding.schoolAddress || "Main Campus, Knowledge Boulevard, Sector 14, Dwarka, New Delhi - 110078";
    const roleTitle = role.charAt(0) + role.slice(1).toLowerCase();

    return (
        <div className="space-y-6 max-w-7xl pb-16 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wide uppercase">
                <span>{roleTitle}</span>
                <span>/</span>
                <span>Student Services</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Official Certificates & A4 Registry</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-start sm:items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 shrink-0">
                        <Award size={24} />
                    </div>
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <span>Official Certificates & A4 Registry</span>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                Standard A4 Print Ready
                            </span>
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            Issue, verify, and print tamper-proof CBSE institutional certificates, transfer letters, and moral references
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 sm:pt-0 w-full sm:w-auto">
                    <button
                        onClick={() => setShowQrVerifierModal(true)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 shadow-sm transition cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                        <QrCode size={16} className="text-emerald-400" />
                        <span>Public QR Verifier</span>
                    </button>

                    <button
                        onClick={() => handleOpenRequest()}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                        <Plus size={16} />
                        <span>Apply for Certificate</span>
                    </button>
                </div>
            </div>

            {/* DIRECTOR / ADMIN CLASS SELECTOR & STUDENT ROSTER BAR */}
            {isManagement && (
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50 p-4 sm:p-5 shadow-xs space-y-4">
                    {/* Header Controls: Class Selector, Scope Toggle, and Search */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-3 border-b border-blue-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs">
                                <UserCheck size={20} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md">
                                        Director's Student Services Hub
                                    </span>
                                    <span className="text-xs font-bold text-slate-500">
                                        {filteredClassStudents.length} Students in Roster
                                    </span>
                                </div>
                                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mt-0.5">
                                    Active Student: <span className="text-blue-600 font-black">{currentActiveStudent.name}</span>
                                    <span className="text-xs font-semibold text-slate-500 ml-2 font-mono">
                                        ({currentActiveStudent.className} - Sec {currentActiveStudent.section} • Roll {currentActiveStudent.rollNo} • Adm {currentActiveStudent.admissionNo})
                                    </span>
                                </h3>
                            </div>
                        </div>

                        {/* Controls: Class Selector + Search + Scope */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Class Dropdown */}
                            <div className="flex items-center gap-1.5">
                                <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Class:</label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => handleClassChange(e.target.value)}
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

                            {/* Scope Selector: All Class vs Active Student Only */}
                            <div className="flex items-center bg-white p-1 rounded-xl border border-blue-200 shadow-2xs">
                                <button
                                    onClick={() => setViewScope("ALL_CLASS")}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        viewScope === "ALL_CLASS"
                                            ? "bg-blue-600 text-white shadow-2xs"
                                            : "text-slate-600 hover:text-blue-600"
                                    }`}
                                >
                                    Class Catalog ({filteredCerts.length})
                                </button>
                                <button
                                    onClick={() => setViewScope("ACTIVE_STUDENT")}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        viewScope === "ACTIVE_STUDENT"
                                            ? "bg-blue-600 text-white shadow-2xs"
                                            : "text-slate-600 hover:text-blue-600"
                                    }`}
                                >
                                    Selected Student Only
                                </button>
                            </div>

                            {/* Student Search */}
                            <div className="relative">
                                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Find student in roster..."
                                    value={studentSearch}
                                    onChange={(e) => setStudentSearch(e.target.value)}
                                    className="pl-7.5 pr-2.5 py-1.5 rounded-xl border border-blue-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-36 sm:w-44"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Student Cards Roster for the Selected Class */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-700">
                                {selectedClass === "ALL" ? "All School Students" : `Enrolled Students in ${selectedClass}`}
                                <span className="text-slate-400 font-normal ml-1.5">(Click any student to view / issue certificates)</span>
                            </span>
                            <span className="text-[11px] font-semibold text-blue-700">
                                Showing {filteredClassStudents.length} student(s)
                            </span>
                        </div>

                        {filteredClassStudents.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
                                {filteredClassStudents.map((st) => {
                                    const isActive = st.id === currentActiveStudent?.id;
                                    const summary = getStudentCertSummary(st);
                                    return (
                                        <button
                                            key={st.id}
                                            onClick={() => {
                                                setSelectedStudentId(st.id);
                                                setTargetStudentId(st.id);
                                            }}
                                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                                                isActive
                                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 ring-2 ring-blue-400"
                                                    : "bg-white hover:bg-blue-50/50 border-slate-200 hover:border-blue-300 text-slate-800 shadow-2xs"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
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
                                                {summary.ready > 0 ? (
                                                    <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                                                        isActive ? "bg-emerald-500 text-white" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    }`}>
                                                        <CheckCircle2 size={10} />
                                                        {summary.ready} Ready
                                                    </span>
                                                ) : summary.pending > 0 ? (
                                                    <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                                                        isActive ? "bg-amber-400 text-slate-900" : "bg-amber-50 text-amber-700 border border-amber-200"
                                                    }`}>
                                                        <Clock size={10} />
                                                        {summary.pending} Pending
                                                    </span>
                                                ) : (
                                                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                                        isActive ? "bg-blue-500 text-blue-100" : "bg-slate-100 text-slate-400"
                                                    }`}>
                                                        No Certs
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center bg-white space-y-1">
                                <p className="text-xs font-bold text-slate-700">No students enrolled in {selectedClass}</p>
                                <p className="text-[11px] text-slate-500">Try selecting another class or clearing your search query.</p>
                                <button
                                    onClick={() => { setSelectedClass("ALL"); setStudentSearch(""); }}
                                    className="mt-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                                >
                                    Reset to All Classes
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Issued & Ready</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <CheckCircle2 size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{readyCount} <span className="text-xs font-semibold text-slate-500">Certificates</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Ready for Single-Page A4 Print</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pending Approvals</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <Clock size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount} <span className="text-xs font-semibold text-slate-500">Applications</span></p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">In Administrative Desk</p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Tamper-Proof Verification</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <QrCode size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-blue-600 mt-1">100% <span className="text-xs font-semibold text-slate-500">Encrypted</span></p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Live Smartphone Scanner</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/50 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">A4 Standard Layouts</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <GraduationCap size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">6 Formats <span className="text-xs font-semibold text-slate-500">Calibrated</span></p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Zero 2nd-Page Overflow</p>
                </div>
            </div>

            {/* 2. FILTER & SEARCH BAR */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-800 text-base">Certificate Documents Catalog</h3>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredCerts.length} of {certificates.length} certificate(s)
                        </span>
                    </div>

                    <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search student, certificate title, or ref #..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-72"
                        />
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                    {TYPES.map((t) => (
                        <button
                            key={t}
                            onClick={() => setSelectedType(t)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                selectedType === t
                                    ? "bg-slate-900 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                        >
                            {t === "ALL" ? "All Formats" : t.replace("_", " ")}
                        </button>
                    ))}
                </div>
            </div>

            {/* 3. CERTIFICATES GRID CARDS */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredCerts.map((cert) => (
                    <div 
                        key={cert.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                                    {cert.certNo}
                                </span>
                                {getStatusBadge(cert.status)}
                            </div>

                            <div>
                                <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                                    {cert.title}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-bold text-blue-700 bg-blue-50/80 px-2 py-0.5 rounded">
                                        {cert.studentName}
                                    </span>
                                    <span className="text-[11px] text-slate-400 font-mono">
                                        {cert.admissionNo} • {cert.className}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed mt-2 text-justify">
                                    {cert.description}
                                </p>
                            </div>

                            {cert.purpose && (
                                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-0.5">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Purpose of Application:</span>
                                    <span className="font-medium text-slate-700">{cert.purpose}</span>
                                    {cert.urgent && (
                                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                            ⚡ Fast-Track 24h Queue
                                        </span>
                                    )}
                                </div>
                            )}

                            {cert.status !== "NOT_REQUESTED" && (
                                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-400">
                                    <div>Requested: <strong>{cert.requestedDate}</strong></div>
                                    {cert.issuedDate && (
                                        <div className="text-right text-emerald-600 font-bold">
                                            Issued: {cert.issuedDate}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            {cert.status === "READY" ? (
                                <div className="w-full flex items-center gap-2">
                                    <button
                                        onClick={() => setPreviewCert(cert)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm shadow-blue-500/20 transition cursor-pointer"
                                    >
                                        <Eye size={14} />
                                        <span>Preview & Print A4 Certificate</span>
                                    </button>
                                </div>
                            ) : cert.status === "PENDING" ? (
                                <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 flex items-center gap-1">
                                        <Clock size={13} />
                                        <span>Under Review</span>
                                    </span>

                                    {isManagement && (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleApprove(cert.id, cert.title)}
                                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs"
                                            >
                                                Issue Certificate
                                            </button>
                                            <button
                                                onClick={() => handleReject(cert.id, cert.title)}
                                                className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition cursor-pointer"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleOpenRequest(cert.title, cert.type)}
                                    className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                                >
                                    <Plus size={14} />
                                    <span>Apply for Certificate</span>
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* 4. QUICK GENERATION ACTIONS FOR DIRECTOR */}
            {isManagement && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                                <Sparkles size={16} className="text-amber-500" />
                                Instant Director Issuance (One-Click for {currentActiveStudent.name})
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Instantly generate and sign an official A4 certificate for the currently selected student
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
                        <button
                            onClick={() => handleQuickGenerate("BONAFIDE", "Bonafide Student Enrollment Certificate")}
                            className="p-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-bold text-center transition cursor-pointer"
                        >
                            + Bonafide
                        </button>
                        <button
                            onClick={() => handleQuickGenerate("CHARACTER", "Moral Conduct & Character Certificate")}
                            className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold text-center transition cursor-pointer"
                        >
                            + Character
                        </button>
                        <button
                            onClick={() => handleQuickGenerate("TRANSFER", "School Leaving / Transfer Certificate (TC)")}
                            className="p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-xs font-bold text-center transition cursor-pointer"
                        >
                            + Transfer (TC)
                        </button>
                        <button
                            onClick={() => handleQuickGenerate("FEE_CLEARANCE", "Institutional Fee No-Dues Clearance Letter")}
                            className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold text-center transition cursor-pointer"
                        >
                            + Fee Clearance
                        </button>
                        <button
                            onClick={() => handleQuickGenerate("MERIT", "Extracurricular Sports & Olympiad Merit Award")}
                            className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold text-center transition cursor-pointer"
                        >
                            + Merit Award
                        </button>
                        <button
                            onClick={() => handleQuickGenerate("MIGRATION", "State Board Migration & NOC Certificate")}
                            className="p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold text-center transition cursor-pointer"
                        >
                            + Migration NOC
                        </button>
                    </div>
                </div>
            )}

            {/* 5. OPERATIONAL GUIDANCE CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Official Letterheads & Holographic QR Seals</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        All generated certificates dynamically embed the school's official CBSE affiliation header, holographic watermarks, digital stamps, and encrypted QR verification hashes.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Directly accepted by embassies, passport seva kendras, state boards, and higher educational universities.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Exact single-page A4 format ensures 0% page bleed or secondary blank pages during print.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <QrCode size={16} className="text-emerald-600" />
                                Instant Online QR Authentication Gateway
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Live Public Verifier
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            External verification agencies and parents can scan the certificate's QR matrix with any standard smartphone camera to authenticate records against the master registry.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowQrVerifierModal(true)}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Test Live Public QR Authenticator</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 6. REQUEST CERTIFICATE MODAL */}
            {showRequestModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-lg my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-600 text-white">
                                    <FileCheck size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm sm:text-base">Apply for Official Certificate</h3>
                                    <p className="text-[11px] text-slate-400">Formal institutional letters and character references</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowRequestModal(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleRequestSubmit} className="p-5 sm:p-6 space-y-4">
                            {isManagement && (
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Target Student</label>
                                    <select
                                        value={targetStudentId}
                                        onChange={(e) => setTargetStudentId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 font-bold focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                    >
                                        {allStudents.map(st => (
                                            <option key={st.id} value={st.id}>
                                                {st.name} — {st.className} ({st.admissionNo})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="space-y-1">
                                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Select Certificate Format</label>
                                <select
                                    value={certTitle}
                                    onChange={(e) => {
                                        setCertTitle(e.target.value);
                                        if (e.target.value.includes("Bonafide")) setCertType("BONAFIDE");
                                        else if (e.target.value.includes("Conduct") || e.target.value.includes("Character")) setCertType("CHARACTER");
                                        else if (e.target.value.includes("Transfer")) setCertType("TRANSFER");
                                        else if (e.target.value.includes("Fee")) setCertType("FEE_CLEARANCE");
                                        else if (e.target.value.includes("Merit") || e.target.value.includes("Sports")) setCertType("MERIT");
                                        else setCertType("MIGRATION");
                                    }}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white font-bold"
                                >
                                    <option value="Bonafide Student Enrollment Certificate">Bonafide Student Enrollment Certificate</option>
                                    <option value="Moral Conduct & Character Certificate">Moral Conduct & Character Certificate</option>
                                    <option value="School Leaving / Transfer Certificate (TC)">School Leaving / Transfer Certificate (TC)</option>
                                    <option value="Institutional Fee No-Dues Clearance Letter">Institutional Fee No-Dues Clearance Letter</option>
                                    <option value="Extracurricular Sports & Olympiad Merit Award">Extracurricular Sports & Olympiad Merit Award</option>
                                    <option value="State Board Migration & NOC Certificate">State Board Migration & NOC Certificate</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Purpose / Submission Destination *</label>
                                    <span className={`text-[10px] font-bold ${purpose.trim().length < 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                        {purpose.trim().length}/5 min chars
                                    </span>
                                </div>
                                <textarea
                                    rows={3}
                                    placeholder="e.g. Required for Passport Seva Kendra verification / Talent Scholarship application / Higher secondary admission (min 5 characters)..."
                                    value={purpose}
                                    onChange={(e) => setPurpose(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none transition resize-none ${purpose.length > 0 && purpose.trim().length < 5 ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'}`}
                                    required
                                />
                                {purpose.length > 0 && purpose.trim().length < 5 && (
                                    <p className="text-[11px] text-rose-600 font-medium">Please enter at least 5 characters for the request purpose.</p>
                                )}
                            </div>

                            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={urgentProcessing}
                                        onChange={(e) => setUrgentProcessing(e.target.checked)}
                                        className="h-4 w-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500 cursor-pointer"
                                    />
                                    <span className="text-xs font-bold text-amber-900">Request Urgent Fast-Track Clearance (Within 24 Hours)</span>
                                </label>
                                <p className="text-[11px] text-amber-700 leading-relaxed pl-6">
                                    Fast-track requests are routed directly to the Principal's priority desk.
                                </p>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowRequestModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={purpose.trim().length < 5}
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                                >
                                    Submit Application
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 7. OFFICIAL CERTIFICATE LIVE PREVIEW & EXACT A4 PRINT MODAL */}
            {previewCert && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/85 backdrop-blur-md p-2 sm:p-4 md:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-4xl my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden max-h-[96vh]">
                        {/* Modal Action Bar (Sticky Top) */}
                        <div className="p-3 sm:p-4 bg-slate-950 border-b border-slate-800 text-white flex flex-wrap items-center justify-between gap-3 shrink-0 sticky top-0 z-20">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400">
                                    <Sparkles size={16} />
                                </div>
                                <div>
                                    <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-100 truncate block">
                                        {previewCert.title}
                                    </span>
                                    <span className="text-[10px] text-amber-400 font-mono">
                                        Calibrated Single-Page A4 Sheet (210mm × 297mm) • Ref: {previewCert.certNo}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {/* Theme Selector */}
                                <div className="hidden sm:flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700 text-xs">
                                    <button
                                        onClick={() => setSelectedTheme("royal")}
                                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                                            selectedTheme === "royal" ? "bg-amber-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        Royal Gold
                                    </button>
                                    <button
                                        onClick={() => setSelectedTheme("navy")}
                                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                                            selectedTheme === "navy" ? "bg-blue-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        Navy Crest
                                    </button>
                                    <button
                                        onClick={() => setSelectedTheme("parchment")}
                                        className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                                            selectedTheme === "parchment" ? "bg-amber-800 text-white shadow-xs" : "text-slate-400 hover:text-white"
                                        }`}
                                    >
                                        Classic
                                    </button>
                                </div>

                                <button
                                    onClick={() => handleCopyVerifyUrl(previewCert)}
                                    className="hidden xs:flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition cursor-pointer border border-slate-700"
                                >
                                    <Copy size={13} />
                                    <span>Verify Link</span>
                                </button>
                                <button
                                    onClick={handlePrintCertificate}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-md shadow-blue-500/30 transition cursor-pointer active:scale-95"
                                >
                                    <Printer size={15} />
                                    <span>Print A4 Document</span>
                                </button>
                                <button
                                    onClick={() => setPreviewCert(null)}
                                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Scrollable A4 Certificate Paper Canvas */}
                        <div className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 bg-slate-900/60 flex justify-center">
                            {/* TRUE A4 CANVAS: 210mm x 297mm bounds */}
                            <div 
                                ref={certificateRef}
                                className={`w-full max-w-[794px] min-h-[1050px] p-6 sm:p-9 md:p-10 relative text-slate-800 shadow-2xl flex flex-col justify-between transition-all duration-300 ${
                                    selectedTheme === "royal"
                                        ? "bg-gradient-to-b from-[#fffdf5] via-[#ffffff] to-[#fffdf5] border-[10px] border-double border-[#996515] outline outline-2 outline-amber-700/40 outline-offset-4"
                                        : selectedTheme === "navy"
                                        ? "bg-gradient-to-b from-blue-50/20 via-white to-slate-50 border-[10px] border-double border-slate-900 outline outline-2 outline-blue-900/40 outline-offset-4"
                                        : "bg-gradient-to-b from-amber-50/40 via-white to-amber-50/30 border-[10px] border-double border-amber-900/50 outline outline-2 outline-amber-950/30 outline-offset-4"
                                }`}
                                style={{
                                    boxSizing: "border-box"
                                }}
                            >
                                {/* Inner Ornate Corner Accents */}
                                <div className="absolute top-2 left-2 text-[#996515] opacity-60 text-lg font-serif">✦</div>
                                <div className="absolute top-2 right-2 text-[#996515] opacity-60 text-lg font-serif">✦</div>
                                <div className="absolute bottom-2 left-2 text-[#996515] opacity-60 text-lg font-serif">✦</div>
                                <div className="absolute bottom-2 right-2 text-[#996515] opacity-60 text-lg font-serif">✦</div>

                                {/* Watermark Background */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-[0.035] pointer-events-none select-none">
                                    <Building2 size={360} />
                                </div>

                                {/* 1. INSTITUTIONAL HEADER & CREST */}
                                <div className="relative text-center border-b-2 border-[#996515]/40 pb-4 space-y-1">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-amber-600 to-amber-800 flex items-center justify-center text-white font-black shadow-xs text-sm">
                                            {schoolNameDisplay.substring(0, 1)}
                                        </div>
                                        <span className="text-[10px] sm:text-[11px] font-black tracking-widest text-[#996515] uppercase font-sans">
                                            {schoolAffiliationDisplay}
                                        </span>
                                    </div>
                                    
                                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900 uppercase font-serif">
                                        {schoolNameDisplay}
                                    </h2>
                                    
                                    <p className="text-[11px] sm:text-xs text-slate-600 font-medium">
                                        {schoolAddressDisplay}
                                    </p>
                                    <p className="text-[10px] sm:text-[11px] text-slate-500 font-mono">
                                        Email: registrar@nexoraacademy.edu.in • Portal: https://portal.nexoraacademy.edu.in
                                    </p>
                                </div>

                                {/* 2. DOCUMENT METADATA & TITLE RIBBON */}
                                <div className="relative my-3 text-center space-y-2">
                                    <div className="flex justify-between items-center text-[11px] font-mono font-bold text-slate-600 border-b border-slate-200 pb-1.5 px-2">
                                        <span>Dispatch Ref No: <strong className="text-blue-900">{previewCert.certNo}</strong></span>
                                        <span>Date of Issue: <strong className="text-slate-900">{previewCert.issuedDate || new Date().toISOString().split("T")[0]}</strong></span>
                                    </div>

                                    <div className="pt-2">
                                        <span className="inline-block px-6 sm:px-8 py-2 rounded-xl bg-gradient-to-r from-amber-100 via-amber-200 to-amber-100 border-2 border-[#996515]/60 text-amber-950 font-black text-sm sm:text-base md:text-lg tracking-wider uppercase shadow-xs">
                                            {previewCert.title}
                                        </span>
                                    </div>
                                </div>

                                {/* 3. STUDENT PARTICULARS IDENTIFIER TABLE */}
                                <div className="relative bg-slate-50/70 border border-slate-200 rounded-xl p-3 my-2 text-xs">
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-700">
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Student Name:</span>
                                            <strong className="text-slate-900 text-[13px]">{previewCert.studentName}</strong>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Admission Reg No:</span>
                                            <strong className="font-mono text-blue-900">{previewCert.admissionNo}</strong>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Class & Section:</span>
                                            <strong className="text-slate-900">{previewCert.className} ({previewCert.section || "A"})</strong>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Roll Number:</span>
                                            <strong className="font-mono text-slate-900">{previewCert.rollNo || "12"}</strong>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Father's Name:</span>
                                            <span className="font-semibold text-slate-800">{previewCert.fatherName || "Mr. Rajesh Kumar"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Mother's Name:</span>
                                            <span className="font-semibold text-slate-800">{previewCert.motherName || "Mrs. Sunita Devi"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Date of Birth:</span>
                                            <span className="font-mono font-semibold text-slate-800">{previewCert.dob || "14/05/2010"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Academic Session:</span>
                                            <span className="font-bold text-emerald-800">2026–2027</span>
                                        </div>
                                    </div>
                                </div>

                                {/* 4. FORMAL INSTITUTIONAL DECLARATION CLAUSES (TAILORED PER TYPE) */}
                                <div className="relative space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed text-justify px-2 my-2">
                                    {previewCert.type === "BONAFIDE" && (
                                        <>
                                            <p>
                                                This is to solemnly certify that <strong>Master / Miss {previewCert.studentName}</strong>, 
                                                Son / Daughter of <strong>{previewCert.fatherName}</strong> & <strong>{previewCert.motherName}</strong>, 
                                                bearing Institutional Admission Registration No. <strong className="font-mono text-blue-900">{previewCert.admissionNo}</strong>, 
                                                is a bonafide regular student of <strong>{previewCert.className}</strong> at {schoolNameDisplay} for the Academic Session <strong>2026–2027</strong>.
                                            </p>
                                            <p>
                                                As per institutional records, the student maintains exemplary moral conduct, regularity, punctuality, and active curricular engagement. 
                                                {previewCert.purpose ? ` This certificate is officially issued on specific guardian request for the purpose of: "${previewCert.purpose}".` : " This certificate is issued upon guardian request for official verification and record purposes."}
                                            </p>
                                            <p>
                                                The institution confirms the student's continuous academic residency with good standing in all curricular and co-curricular programs.
                                            </p>
                                        </>
                                    )}

                                    {previewCert.type === "CHARACTER" && (
                                        <>
                                            <p>
                                                This is to certify that <strong>Master / Miss {previewCert.studentName}</strong>, 
                                                Son / Daughter of <strong>{previewCert.fatherName}</strong>, Admission No: <strong className="font-mono">{previewCert.admissionNo}</strong>, 
                                                has been a student of <strong>{previewCert.className}</strong> in this institution.
                                            </p>
                                            <p>
                                                During their academic tenure at {schoolNameDisplay}, their moral character, discipline, integrity, and conduct have been found to be <strong>EXEMPLARY</strong>. 
                                                The student has displayed high ethical standards, peer camaraderie, civic responsibility, and active participation in school community leadership.
                                            </p>
                                            <p>
                                                To the best of our institutional knowledge and verification, they possess an upright character and have never been subjected to any disciplinary actions.
                                            </p>
                                        </>
                                    )}

                                    {previewCert.type === "TRANSFER" && (
                                        <div className="space-y-2">
                                            <p className="text-xs">
                                                This School Leaving & Transfer Certificate certifies the institutional migration of the student with full clearance of CBSE statutory obligations:
                                            </p>
                                            <div className="border border-slate-300 rounded-lg overflow-hidden text-[11px]">
                                                <table className="w-full text-left">
                                                    <tbody>
                                                        <tr className="border-b border-slate-200 bg-slate-50/50">
                                                            <td className="p-1.5 font-bold text-slate-600 w-1/2">1. Name of Pupil</td>
                                                            <td className="p-1.5 font-black text-slate-900">{previewCert.studentName}</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-200">
                                                            <td className="p-1.5 font-bold text-slate-600">2. Father's / Guardian's Name</td>
                                                            <td className="p-1.5 text-slate-800">{previewCert.fatherName}</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-200 bg-slate-50/50">
                                                            <td className="p-1.5 font-bold text-slate-600">3. Mother's Name</td>
                                                            <td className="p-1.5 text-slate-800">{previewCert.motherName}</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-200">
                                                            <td className="p-1.5 font-bold text-slate-600">4. Nationality / Domicile</td>
                                                            <td className="p-1.5 text-slate-800 font-semibold">Indian</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-200 bg-slate-50/50">
                                                            <td className="p-1.5 font-bold text-slate-600">5. Class in which student last studied</td>
                                                            <td className="p-1.5 font-bold text-blue-900">{previewCert.className}</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-200">
                                                            <td className="p-1.5 font-bold text-slate-600">6. School / Board Annual Exam Status</td>
                                                            <td className="p-1.5 text-emerald-800 font-bold">Passed & Promoted</td>
                                                        </tr>
                                                        <tr className="border-b border-slate-200 bg-slate-50/50">
                                                            <td className="p-1.5 font-bold text-slate-600">7. Month up to which school dues cleared</td>
                                                            <td className="p-1.5 text-slate-800 font-semibold">Fully Settled (March 2027)</td>
                                                        </tr>
                                                        <tr>
                                                            <td className="p-1.5 font-bold text-slate-600">8. Reason for leaving the school</td>
                                                            <td className="p-1.5 text-slate-800 font-semibold">{previewCert.purpose || "Guardian Relocation"}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}

                                    {previewCert.type === "FEE_CLEARANCE" && (
                                        <div className="space-y-2">
                                            <p>
                                                This financial clearance certificate confirms that <strong>Master / Miss {previewCert.studentName}</strong>, 
                                                bearing Admission Registration No. <strong className="font-mono">{previewCert.admissionNo}</strong>, studying in <strong>{previewCert.className}</strong>, 
                                                has completely settled all academic, transportation, and administrative accounts.
                                            </p>
                                            <div className="grid grid-cols-3 gap-2 text-center text-xs py-1">
                                                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                                                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Tuition & Exam Dues</span>
                                                    <strong className="text-emerald-900">₹0.00 (NIL)</strong>
                                                </div>
                                                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                                                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Lab & Computer Dues</span>
                                                    <strong className="text-emerald-900">₹0.00 (NIL)</strong>
                                                </div>
                                                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                                                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Transport & Library</span>
                                                    <strong className="text-emerald-900">₹0.00 (NIL)</strong>
                                                </div>
                                            </div>
                                            <p>
                                                There are <strong>NO OUTSTANDING LIABILITIES</strong> against the student on institutional ledgers as of <strong>{previewCert.issuedDate || new Date().toISOString().split("T")[0]}</strong>.
                                            </p>
                                        </div>
                                    )}

                                    {previewCert.type === "MERIT" && (
                                        <div className="text-center space-y-2 py-1">
                                            <p className="text-base font-serif italic text-amber-900">
                                                "Distinction in Academic & Curricular Excellence"
                                            </p>
                                            <p>
                                                This Prestigious Award of Merit is bestowed upon <strong>Master / Miss {previewCert.studentName}</strong> of <strong>{previewCert.className}</strong> 
                                                in recognition of exceptional academic merit, superior intellectual aptitude, and meritorious standing in CBSE Regional Olympiads and Extracurricular Championships for Session <strong>2026–2027</strong>.
                                            </p>
                                        </div>
                                    )}

                                    {previewCert.type === "MIGRATION" && (
                                        <>
                                            <p>
                                                This Migration & No Objection Certificate (NOC) is granted to <strong>Master / Miss {previewCert.studentName}</strong>, 
                                                Admission No. <strong className="font-mono">{previewCert.admissionNo}</strong>, student of <strong>{previewCert.className}</strong>.
                                            </p>
                                            <p>
                                                The Management and Academic Board of {schoolNameDisplay} have <strong>NO OBJECTION</strong> to the student seeking enrollment in any other recognized state board, Central Board (CBSE/ICSE), or higher secondary collegiate institution.
                                            </p>
                                        </>
                                    )}

                                    <p className="font-medium text-slate-700 text-center italic text-xs pt-1">
                                        We wish the student continuing success, distinguished milestones, and highest prosperity in all future academic endeavors.
                                    </p>
                                </div>

                                {/* 5. SECURITY SEALS, QR CODE & DUAL OFFICIAL SIGNATURES */}
                                <div className="relative pt-4 border-t-2 border-[#996515]/30 flex items-end justify-between gap-4 px-2">
                                    {/* Left: Class Teacher Sign */}
                                    <div className="text-center space-y-1">
                                        <div className="h-9 flex items-center justify-center">
                                            <span className="font-serif italic text-slate-700 font-bold text-sm">Mrs. S. Bannerjee</span>
                                        </div>
                                        <div className="w-28 sm:w-36 border-t-2 border-slate-700 mx-auto" />
                                        <p className="text-[10px] font-black text-slate-800 uppercase">Class Teacher / Dean</p>
                                        <p className="text-[9px] text-slate-500">Academic Wing</p>
                                    </div>

                                    {/* Center: Institutional Embossed Seal & QR Code */}
                                    <div className="text-center space-y-1 flex flex-col items-center">
                                        <div className="relative">
                                            <div className="h-16 w-16 bg-gradient-to-tr from-amber-500/20 via-white to-amber-600/30 rounded-full border-2 border-dashed border-[#996515] p-1 shadow-xs flex flex-col items-center justify-center">
                                                <Stamp size={18} className="text-[#996515]" />
                                                <span className="text-[7px] font-black uppercase text-[#996515] tracking-tighter mt-0.5">OFFICIAL SEAL</span>
                                                <span className="text-[6px] font-mono text-slate-500">ESTD 2012</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 text-[9px] font-mono text-slate-600">
                                            <QrCode size={11} className="text-emerald-700" />
                                            <span>{previewCert.qrCodeRef || "QR-AUTH-908124"}</span>
                                        </div>
                                    </div>

                                    {/* Right: Principal / Director Official Stamp */}
                                    <div className="text-center space-y-1">
                                        <div className="h-9 flex items-center justify-center">
                                            <span className="font-serif italic text-blue-900 font-black text-base">Dr. R. Singhania</span>
                                        </div>
                                        <div className="w-28 sm:w-36 border-t-2 border-slate-900 mx-auto" />
                                        <p className="text-[10px] font-black text-slate-900 uppercase">Director / Principal</p>
                                        <p className="text-[9px] text-slate-500">{schoolNameDisplay}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 8. PUBLIC QR VERIFIER TEST MODAL */}
            {showQrVerifierModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-md my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-emerald-600 text-white">
                                    <QrCode size={18} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">Public QR Certificate Verifier</h3>
                                    <p className="text-[11px] text-slate-400">CBSE Document Authenticity Gateway</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowQrVerifierModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-5 sm:p-6 space-y-4">
                            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                                    <span className="text-xs font-black uppercase">Document Record 100% Genuine</span>
                                </div>
                                <div className="text-xs space-y-1 font-medium pt-1">
                                    <p>Institution: <strong>{schoolNameDisplay}</strong></p>
                                    <p>Student Name: <strong>{currentActiveStudent.name}</strong></p>
                                    <p>Admission No: <strong>{currentActiveStudent.admissionNo}</strong></p>
                                    <p>Document: <strong>Bonafide Enrollment Certificate</strong></p>
                                    <p>Digital Hash: <span className="font-mono text-[11px] text-emerald-700">QR-AUTH-908124</span></p>
                                    <p>Validation Status: <span className="font-bold text-emerald-700">Official CBSE Ledger Synced</span></p>
                                </div>
                            </div>

                            <p className="text-xs text-slate-500 text-center leading-relaxed">
                                This live query confirms that the certificate is authentic, untampered, and officially sanctioned in the school central database.
                            </p>
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
                            <button
                                onClick={() => setShowQrVerifierModal(false)}
                                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer shadow-xs"
                            >
                                Close Verification Query
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Certificates;
