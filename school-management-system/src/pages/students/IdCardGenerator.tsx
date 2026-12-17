import { useState, useRef, useEffect, type ChangeEvent } from "react";
import {
    CreditCard,
    Printer,
    Upload,
    Sparkles,
    Building2,
    FileSignature,
    User,
    Trash2,
    GraduationCap,
    Bus,
    CheckSquare,
    Square,
    Users,
    Layers,
    X,
    Filter
} from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";
import { useTenant } from "../../context/TenantProvider";

// Types
type CardTemplate = "arch" | "wave" | "diagonal";
type CardSide = "front" | "back" | "both";

interface SchoolStudent {
    id: string;
    name: string;
    admissionNo: string;
    rollNo: string;
    classId: string;
    className: string;
    section: string;
    stream?: string; // Science, Commerce, Arts (for 11-12)
    dob: string;
    bloodGroup: string;
    house: string;
    fatherName: string;
    motherName: string;
    parentPhone: string;
    emergencyPhone: string;
    busRoute: string;
    busStop: string;
    address: string;
    avatarUrl: string;
    validUntil: string;
}

// School Classes from Playgroup to 12th
const SCHOOL_CLASSES = [
    { id: "playgroup", name: "Playgroup / Pre-Nursery" },
    { id: "nursery", name: "Nursery" },
    { id: "lkg", name: "L.K.G. (KG-1)" },
    { id: "ukg", name: "U.K.G. (KG-2)" },
    { id: "class_1", name: "Class 1" },
    { id: "class_2", name: "Class 2" },
    { id: "class_3", name: "Class 3" },
    { id: "class_4", name: "Class 4" },
    { id: "class_5", name: "Class 5" },
    { id: "class_6", name: "Class 6" },
    { id: "class_7", name: "Class 7" },
    { id: "class_8", name: "Class 8" },
    { id: "class_9", name: "Class 9" },
    { id: "class_10", name: "Class 10" },
    { id: "class_11", name: "Class 11" },
    { id: "class_12", name: "Class 12" }
];

// Sample students across different school tiers (Playgroup to 12th)
const SAMPLE_STUDENTS: SchoolStudent[] = [
    {
        id: "st_1",
        name: "AARAV SHARMA",
        admissionNo: "SCH-2026-1042",
        rollNo: "18",
        classId: "class_10",
        className: "Class 10",
        section: "A",
        stream: "General Secondary",
        dob: "14-05-2011",
        bloodGroup: "O+",
        house: "Tagore House (Red)",
        fatherName: "Mr. Rajesh Sharma",
        motherName: "Mrs. Sunita Sharma",
        parentPhone: "+91 98765 00001",
        emergencyPhone: "+91 98111 22233",
        busRoute: "Route 12",
        busStop: "Ramphal Chowk, Dwarka",
        address: "Flat 402, Royal Residency, Sec 14, Dwarka, New Delhi",
        avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=80",
        validUntil: "31 March 2027"
    },
    {
        id: "st_2",
        name: "ANANYA VERMA",
        admissionNo: "SCH-2026-0914",
        rollNo: "07",
        classId: "nursery",
        className: "Nursery",
        section: "B",
        stream: "Early Childhood Foundation",
        dob: "20-09-2022",
        bloodGroup: "B+",
        house: "Sunshine House (Yellow)",
        fatherName: "Mr. Sanjay Verma",
        motherName: "Mrs. Neha Verma",
        parentPhone: "+91 98765 00002",
        emergencyPhone: "+91 98222 33344",
        busRoute: "Route 04 (Junior Van)",
        busStop: "Pocket 1, Sector 9, Rohini",
        address: "H.No. 45, Sector 9, Rohini, New Delhi 110085",
        avatarUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=80",
        validUntil: "31 March 2027"
    },
    {
        id: "st_3",
        name: "ROHAN GUPTA",
        admissionNo: "SCH-2026-0684",
        rollNo: "22",
        classId: "class_5",
        className: "Class 5",
        section: "C",
        stream: "Primary Stage",
        dob: "11-02-2015",
        bloodGroup: "A+",
        house: "Raman House (Blue)",
        fatherName: "Mr. Manoj Gupta",
        motherName: "Mrs. Rekha Gupta",
        parentPhone: "+91 98765 00003",
        emergencyPhone: "+91 98333 44455",
        busRoute: "Route 08",
        busStop: "Main Market, Vasant Kunj",
        address: "B-12 Vasant Kunj, South West Delhi 110070",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80",
        validUntil: "31 March 2027"
    },
    {
        id: "st_4",
        name: "PRIYA NAIR",
        admissionNo: "SCH-2026-1218",
        rollNo: "31",
        classId: "class_12",
        className: "Class 12",
        section: "A",
        stream: "Science (PCM + CS)",
        dob: "30-07-2009",
        bloodGroup: "AB+",
        house: "Ashoka House (Green)",
        fatherName: "Mr. K. Nair",
        motherName: "Mrs. Lakshmi Nair",
        parentPhone: "+91 98765 00004",
        emergencyPhone: "+91 98444 55566",
        busRoute: "Self / Parent Transit",
        busStop: "Gate 1 Pick-up Point",
        address: "Tower 3, Apt 1104, Golf Course Road, Gurugram",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80",
        validUntil: "31 March 2027"
    }
];

export default function IdCardGenerator() {
    const { tenant } = useTenant();
    const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>("arch");
    const [activeSide, setActiveSide] = useState<CardSide>("both");
    const [studentsList, setStudentsList] = useState<SchoolStudent[]>(SAMPLE_STUDENTS);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [selectedClassFilter, setSelectedClassFilter] = useState<string>("ALL");
    const [selectedStudent, setSelectedStudent] = useState<SchoolStudent>(SAMPLE_STUDENTS[0]);

    // Bulk / Batch Selection
    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([SAMPLE_STUDENTS[0].id]);
    const [showBatchPrintModal, setShowBatchPrintModal] = useState(false);

    // School Identity & Branding
    const [schoolName, setSchoolName] = useState(tenant?.name || "ABC PUBLIC SCHOOL");
    const [schoolAffiliation, setSchoolAffiliation] = useState("Affiliated to CBSE | Code: ABC12345");
    const [academicSession, setAcademicSession] = useState("SESSION: 2026 - 2027");
    const [customLogo, setCustomLogo] = useState<string | null>(null);

    // Authority & Signatures
    const [authorityTitle, setAuthorityTitle] = useState("PRINCIPAL SIGNATURE");
    const [customSignature, setCustomSignature] = useState<string | null>(null);

    // Custom Student Photo
    const [customAvatar, setCustomAvatar] = useState<string | null>(null);

    const cardContainerRef = useRef<HTMLDivElement>(null);

    // Fetch real students from MongoDB
    const fetchStudentsFromDB = async () => {
        try {
            setLoadingStudents(true);
            const res = await api.get<{ data: any[] }>("/students");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: SchoolStudent[] = res.data.data.map((s: any, idx: number) => {
                    const classNameStr = s.className || "Class 10";
                    const isSenior = classNameStr.includes("11") || classNameStr.includes("12");
                    const stream = isSenior ? "Science / Senior Secondary" : (classNameStr.includes("Nursery") || classNameStr.includes("Playgroup") ? "Early Childhood Wing" : "General Secondary Curriculum");

                    const avatars = [
                        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80"
                    ];

                    return {
                        id: s._id || s.id || `st_${idx}`,
                        name: (s.name || "STUDENT").toUpperCase(),
                        admissionNo: s.admissionNumber || `ADM2026${idx + 1}`,
                        rollNo: String(idx + 1).padStart(2, "0"),
                        classId: classNameStr.toLowerCase().replace(/\s+/g, "_"),
                        className: classNameStr,
                        section: s.section || "A",
                        stream,
                        dob: s.dateOfBirth ? new Date(s.dateOfBirth).toLocaleDateString("en-IN") : "15-05-2011",
                        bloodGroup: s.bloodGroup || (idx % 2 === 0 ? "O+" : "B+"),
                        house: idx % 3 === 0 ? "Tagore House (Red)" : (idx % 3 === 1 ? "Ashoka House (Green)" : "Shivaji House (Blue)"),
                        fatherName: s.fatherName ? `Mr. ${s.fatherName}` : "Mr. Guardian",
                        motherName: s.motherName ? `Mrs. ${s.motherName}` : "Mrs. Guardian",
                        parentPhone: s.phone || "+91 98765 00000",
                        emergencyPhone: s.phone || "+91 98111 22233",
                        busRoute: "Route 04 (Dwarka Line)",
                        busStop: "Sector 10 Crossing",
                        address: "Dwarka, New Delhi - 110075",
                        avatarUrl: s.avatarUrl || avatars[idx % avatars.length],
                        validUntil: "31 March 2027"
                    };
                });

                setStudentsList(mapped);
                setSelectedStudent(mapped[0]);
                setSelectedStudentIds([mapped[0].id]);
            }
        } catch (err) {
            console.warn("Could not load backend students, using sample students:", err);
        } finally {
            setLoadingStudents(false);
        }
    };

    useEffect(() => {
        fetchStudentsFromDB();
        if (tenant?.name) {
            setSchoolName(tenant.name);
        }
    }, [tenant]);

    // Handlers with Multer Backend Upload
    const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append("file", file);

            try {
                toast.loading("Uploading photo to server...", { id: "avatar-upload" });
                const res = await api.post<{ data: { url: string; fullUrl: string } }>("/upload", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                const uploadedUrl = res.data?.data?.fullUrl || res.data?.data?.url;
                setCustomAvatar(uploadedUrl);
                toast.success("Student photo uploaded and applied!", { id: "avatar-upload" });
            } catch (err) {
                // Fallback to local DataURL
                const reader = new FileReader();
                reader.onload = (uploadEvent) => {
                    if (uploadEvent.target?.result) {
                        setCustomAvatar(uploadEvent.target.result as string);
                        toast.success("Local photo applied!", { id: "avatar-upload" });
                    }
                };
                reader.readAsDataURL(file);
            }
        }
    };

    const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append("file", file);

            try {
                toast.loading("Uploading school logo...", { id: "logo-upload" });
                const res = await api.post<{ data: { url: string; fullUrl: string } }>("/upload", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                const uploadedUrl = res.data?.data?.fullUrl || res.data?.data?.url;
                setCustomLogo(uploadedUrl);
                toast.success("School logo uploaded and applied!", { id: "logo-upload" });
            } catch (err) {
                const reader = new FileReader();
                reader.onload = (uploadEvent) => {
                    if (uploadEvent.target?.result) {
                        setCustomLogo(uploadEvent.target.result as string);
                        toast.success("Local logo applied!", { id: "logo-upload" });
                    }
                };
                reader.readAsDataURL(file);
            }
        }
    };

    const handleSignatureUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append("file", file);

            try {
                toast.loading("Uploading principal signature...", { id: "sign-upload" });
                const res = await api.post<{ data: { url: string; fullUrl: string } }>("/upload", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                const uploadedUrl = res.data?.data?.fullUrl || res.data?.data?.url;
                setCustomSignature(uploadedUrl);
                toast.success("Signature uploaded and applied!", { id: "sign-upload" });
            } catch (err) {
                const reader = new FileReader();
                reader.onload = (uploadEvent) => {
                    if (uploadEvent.target?.result) {
                        setCustomSignature(uploadEvent.target.result as string);
                        toast.success("Local signature applied!", { id: "sign-upload" });
                    }
                };
                reader.readAsDataURL(file);
            }
        }
    };

    const currentAvatar = customAvatar || selectedStudent.avatarUrl;

    const uniqueClasses = Array.from(new Set(studentsList.map((s) => s.className))).filter(Boolean);
    const filteredStudents = selectedClassFilter === "ALL"
        ? studentsList
        : studentsList.filter((s) => s.className.toLowerCase() === selectedClassFilter.toLowerCase());

    const selectedBatchStudents = studentsList.filter((s) => selectedStudentIds.includes(s.id));
    const finalBatchStudents = selectedBatchStudents.length > 0 ? selectedBatchStudents : [selectedStudent];

    // Print Function
    const handlePrint = () => {
        const content = cardContainerRef.current?.innerHTML;
        if (!content) return;

        const printWindow = window.open("", "_blank");
        if (printWindow) {
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                    <head>
                        <title>Print School ID Card - ${selectedStudent.name} (${selectedStudent.className})</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <style>
                            @page {
                                size: A4 portrait;
                                margin: 12mm;
                            }
                            @media print {
                                body {
                                    -webkit-print-color-adjust: exact !important;
                                    print-color-adjust: exact !important;
                                }
                            }
                            .id-card-print {
                                box-shadow: none !important;
                                page-break-inside: avoid;
                            }
                        </style>
                    </head>
                    <body class="flex flex-col items-center justify-center min-h-screen bg-white p-6">
                        <div class="mb-5 text-center">
                            <h2 class="text-sm font-bold text-slate-700 uppercase tracking-widest">${schoolName}</h2>
                            <p class="text-xs text-slate-400">Student Identity Card - Playgroup to 12th Format (CR80 Specification)</p>
                        </div>
                        <div class="flex flex-wrap gap-8 justify-center items-center">
                            ${content}
                        </div>
                        <script>
                            window.onload = function() {
                                setTimeout(function() {
                                    window.print();
                                    window.close();
                                }, 400);
                            }
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-16">
            {/* Breadcrumb & Header */}
            <div>
                <div className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-1">
                    Panel / Students / School ID Card Studio (Play to 12th)
                </div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                            <CreditCard size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">K-12 Student ID Card Studio</h1>
                            <p className="text-sm text-slate-500 font-medium">Standard school badges for Playgroup, Nursery, Primary & High School (Class 1 to 12)</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setShowBatchPrintModal(true)}
                            className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20 transition duration-200 cursor-pointer"
                        >
                            <Layers size={15} />
                            <span>Batch Print ({selectedStudentIds.length} Cards)</span>
                        </button>
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition duration-200 cursor-pointer"
                        >
                            <Printer size={15} />
                            <span>Print Current Card</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Template Selector Banner */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-blue-600" />
                        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Select School Badge Design Template</h3>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                        Play to 12th Formats
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Template 1: Modern Arch */}
                    <button
                        type="button"
                        onClick={() => setSelectedTemplate("arch")}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex items-start gap-3.5 ${selectedTemplate === "arch"
                                ? "border-cyan-600 bg-cyan-50/40 shadow-md ring-2 ring-cyan-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                            }`}
                    >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-b from-teal-900 to-cyan-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                            ARC
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">Modern Ocean Dome</span>
                                {selectedTemplate === "arch" && (
                                    <span className="h-4 w-4 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[10px]">✓</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Deep teal dome arch curve, cyan glow ring, Father name, Blood Group & Barcode</p>
                        </div>
                    </button>

                    {/* Template 2: Vibrant Wave */}
                    <button
                        type="button"
                        onClick={() => setSelectedTemplate("wave")}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex items-start gap-3.5 ${selectedTemplate === "wave"
                                ? "border-orange-500 bg-orange-50/40 shadow-md ring-2 ring-orange-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                            }`}
                    >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-orange-500 via-amber-400 to-cyan-400 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                            WAV
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">Vibrant Multi-Wave</span>
                                {selectedTemplate === "wave" && (
                                    <span className="h-4 w-4 rounded-full bg-orange-500 text-white flex items-center justify-center text-[10px]">✓</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Tangerine orange & cyan waves header, framed kid photo, Class & DOB</p>
                        </div>
                    </button>

                    {/* Template 3: Diagonal Ribbon */}
                    <button
                        type="button"
                        onClick={() => setSelectedTemplate("diagonal")}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex items-start gap-3.5 ${selectedTemplate === "diagonal"
                                ? "border-blue-600 bg-blue-50/40 shadow-md ring-2 ring-blue-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                            }`}
                    >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-700 via-blue-600 to-orange-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                            STR
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">Diagonal Crest Blue</span>
                                {selectedTemplate === "diagonal" && (
                                    <span className="h-4 w-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">✓</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Hanging school crest banner, diagonal racing stripes & QR Code</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Studio Workspace Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Left Side: Controls & Editable Fields (5 Columns) */}
                <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">

                    {/* SECTION 1: SCHOOL IDENTITY & BRANDING */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                            <Building2 size={17} className="text-blue-600" />
                            <h3 className="font-extrabold text-slate-900 text-sm">1. School Identity & Affiliation</h3>
                        </div>

                        {/* School Name & Affiliation */}
                        <div className="space-y-3">
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-600 uppercase">School Name (Header)</label>
                                <input
                                    type="text"
                                    value={schoolName}
                                    onChange={(e) => setSchoolName(e.target.value)}
                                    placeholder="e.g. DELHI PUBLIC ACADEMY"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-600 uppercase">Affiliation / Board</label>
                                    <input
                                        type="text"
                                        value={schoolAffiliation}
                                        onChange={(e) => setSchoolAffiliation(e.target.value)}
                                        placeholder="e.g. Affiliated to CBSE"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-600 uppercase">Academic Session</label>
                                    <input
                                        type="text"
                                        value={academicSession}
                                        onChange={(e) => setAcademicSession(e.target.value)}
                                        placeholder="e.g. 2026 - 2027"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* School Logo Upload Box */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                            <label className="text-[11px] font-bold text-slate-700 uppercase flex items-center justify-between">
                                <span>School Official Logo</span>
                                {customLogo && (
                                    <span className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-full">
                                        Custom Logo Applied
                                    </span>
                                )}
                            </label>

                            <div className="flex items-center gap-3">
                                <div className="h-14 w-14 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-2xs shrink-0 overflow-hidden">
                                    {customLogo ? (
                                        <img src={customLogo} alt="School Logo Preview" className="h-full w-full object-contain" />
                                    ) : (
                                        <GraduationCap size={24} className="text-blue-600" />
                                    )}
                                </div>

                                <div className="flex-1 space-y-1.5">
                                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-400 cursor-pointer shadow-2xs transition">
                                        <Upload size={14} className="text-blue-600" />
                                        <span>{customLogo ? "Change Logo" : "Upload School Logo"}</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                    </label>
                                    {customLogo && (
                                        <button
                                            type="button"
                                            onClick={() => setCustomLogo(null)}
                                            className="flex items-center gap-1 text-[11px] text-rose-500 font-semibold hover:underline cursor-pointer"
                                        >
                                            <Trash2 size={11} /> Reset to Default Template Logo
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: STUDENT PROFILE & CLASS (PLAY TO 12TH) */}
                    <div className="space-y-4 pt-2">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                            <User size={17} className="text-blue-600" />
                            <h3 className="font-extrabold text-slate-900 text-sm">2. Student Profile & Class (Play to 12th)</h3>
                        </div>

                        {/* Class Filter & Live Roster */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-600 uppercase flex items-center justify-between">
                                    <span>Filter by Class</span>
                                    <span className="text-[10px] text-blue-600 font-extrabold">
                                        {uniqueClasses.length} Classes
                                    </span>
                                </label>
                                <select
                                    value={selectedClassFilter}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedClassFilter(val);
                                        const filtered = val === "ALL" ? studentsList : studentsList.filter((s) => s.className.toLowerCase() === val.toLowerCase());
                                        if (filtered.length > 0) {
                                            setSelectedStudent(filtered[0]);
                                            setCustomAvatar(null);
                                            setSelectedStudentIds(filtered.map((s) => s.id));
                                        }
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                                >
                                    <option value="ALL">All Enrolled Classes ({studentsList.length} Students)</option>
                                    {uniqueClasses.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-600 uppercase flex items-center justify-between">
                                    <span>Student from Database</span>
                                    <span className="text-[10px] text-emerald-600 font-extrabold">
                                        {filteredStudents.length} Active
                                    </span>
                                </label>
                                <select
                                    value={selectedStudent.id}
                                    onChange={(e) => {
                                        const found = studentsList.find((s) => s.id === e.target.value);
                                        if (found) {
                                            setSelectedStudent(found);
                                            setCustomAvatar(null);
                                        }
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                                >
                                    {filteredStudents.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name} ({s.className}-{s.section}) • {s.admissionNo}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Bulk Selection and Batch Print Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl p-3 text-xs">
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="select-all-students-batch"
                                    checked={selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedStudentIds(filteredStudents.map((s) => s.id));
                                        } else {
                                            setSelectedStudentIds([selectedStudent.id]);
                                        }
                                    }}
                                    className="h-4 w-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                                />
                                <label htmlFor="select-all-students-batch" className="font-bold text-slate-800 cursor-pointer text-xs">
                                    Select All in Class ({filteredStudents.length} Students)
                                </label>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowBatchPrintModal(true)}
                                className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                            >
                                <Layers size={13} /> Batch Print Studio ({selectedStudentIds.length} Cards)
                            </button>
                        </div>

                        {/* Student Photo Upload */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                            <label className="text-[11px] font-bold text-slate-700 uppercase flex items-center justify-between">
                                <span>Student Passport Photo</span>
                                {customAvatar && (
                                    <span className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-full">
                                        Photo Uploaded
                                    </span>
                                )}
                            </label>
                            <div className="flex items-center gap-3">
                                <img
                                    src={currentAvatar}
                                    alt="Student Preview"
                                    className="h-14 w-14 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-slate-200 shrink-0"
                                />
                                <div className="flex-1 space-y-1.5">
                                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-400 cursor-pointer shadow-2xs transition">
                                        <Upload size={14} className="text-blue-600" />
                                        <span>{customAvatar ? "Change Photo" : "Upload Kid Photo"}</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                                    </label>
                                    {customAvatar && (
                                        <button
                                            type="button"
                                            onClick={() => setCustomAvatar(null)}
                                            className="flex items-center gap-1 text-[11px] text-rose-500 font-semibold hover:underline cursor-pointer"
                                        >
                                            <Trash2 size={11} /> Reset to Sample Photo
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* K-12 Student Fields */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Student Full Name</label>
                                <input
                                    type="text"
                                    value={selectedStudent.name}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, name: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-blue-600 outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Admission / Scholar No</label>
                                <input
                                    type="text"
                                    value={selectedStudent.admissionNo}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, admissionNo: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-blue-600 outline-none font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Class (Playgroup to 12th)</label>
                                <select
                                    value={selectedStudent.classId}
                                    onChange={(e) => {
                                        const foundClass = SCHOOL_CLASSES.find(c => c.id === e.target.value);
                                        setSelectedStudent({
                                            ...selectedStudent,
                                            classId: e.target.value,
                                            className: foundClass ? foundClass.name : e.target.value
                                        });
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                                >
                                    {SCHOOL_CLASSES.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Section</label>
                                    <input
                                        type="text"
                                        value={selectedStudent.section}
                                        onChange={(e) => setSelectedStudent({ ...selectedStudent, section: e.target.value })}
                                        placeholder="A"
                                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-900 text-center"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Roll No</label>
                                    <input
                                        type="text"
                                        value={selectedStudent.rollNo}
                                        onChange={(e) => setSelectedStudent({ ...selectedStudent, rollNo: e.target.value })}
                                        placeholder="18"
                                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-900 text-center"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Date of Birth (DOB)</label>
                                <input
                                    type="text"
                                    value={selectedStudent.dob}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, dob: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Blood Group</label>
                                <input
                                    type="text"
                                    value={selectedStudent.bloodGroup}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, bloodGroup: e.target.value })}
                                    placeholder="O+"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-extrabold text-red-600 focus:border-blue-600 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: PARENTS, TRANSPORT & EMERGENCY (FOR SCHOOL KIDS) */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                            <Bus size={17} className="text-blue-600" />
                            <h3 className="font-extrabold text-slate-900 text-sm">3. Parents, Transport & Child Safety</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Father's Name</label>
                                <input
                                    type="text"
                                    value={selectedStudent.fatherName}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, fatherName: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Mother's Name</label>
                                <input
                                    type="text"
                                    value={selectedStudent.motherName}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, motherName: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Parent Phone No</label>
                                <input
                                    type="text"
                                    value={selectedStudent.parentPhone}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, parentPhone: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-mono font-bold"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">School House Group</label>
                                <input
                                    type="text"
                                    value={selectedStudent.house}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, house: e.target.value })}
                                    placeholder="e.g. Tagore House"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Bus Route No / Mode</label>
                                <input
                                    type="text"
                                    value={selectedStudent.busRoute}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, busRoute: e.target.value })}
                                    placeholder="e.g. Route 12 / Private"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Bus Stop / Pick-up Point</label>
                                <input
                                    type="text"
                                    value={selectedStudent.busStop}
                                    onChange={(e) => setSelectedStudent({ ...selectedStudent, busStop: e.target.value })}
                                    placeholder="e.g. Ramphal Chowk"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Residential Address</label>
                            <input
                                type="text"
                                value={selectedStudent.address}
                                onChange={(e) => setSelectedStudent({ ...selectedStudent, address: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Card Validity / Expiry</label>
                            <input
                                type="text"
                                value={selectedStudent.validUntil}
                                onChange={(e) => setSelectedStudent({ ...selectedStudent, validUntil: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 font-semibold"
                            />
                        </div>
                    </div>

                    {/* SECTION 4: PRINCIPAL SIGNATURE */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                            <FileSignature size={17} className="text-blue-600" />
                            <h3 className="font-extrabold text-slate-900 text-sm">4. Principal Signature & Stamp</h3>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600 uppercase">Designation Label</label>
                            <input
                                type="text"
                                value={authorityTitle}
                                onChange={(e) => setAuthorityTitle(e.target.value)}
                                placeholder="e.g. PRINCIPAL SIGNATURE"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 focus:border-blue-600 outline-none"
                            />
                        </div>

                        {/* Signature Upload Box */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                            <label className="text-[11px] font-bold text-slate-700 uppercase flex items-center justify-between">
                                <span>Principal Signature Stamp</span>
                                {customSignature && (
                                    <span className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-full">
                                        Signature Applied
                                    </span>
                                )}
                            </label>

                            <div className="flex items-center gap-3">
                                <div className="h-12 w-28 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shadow-2xs shrink-0 overflow-hidden">
                                    {customSignature ? (
                                        <img src={customSignature} alt="Signature Preview" className="h-full w-full object-contain" />
                                    ) : (
                                        <span className="text-[9px] text-slate-400 font-bold text-center">Default Vector Sign</span>
                                    )}
                                </div>

                                <div className="flex-1 space-y-1.5">
                                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-400 cursor-pointer shadow-2xs transition">
                                        <Upload size={14} className="text-blue-600" />
                                        <span>{customSignature ? "Change Signature" : "Upload Signature"}</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
                                    </label>
                                    {customSignature && (
                                        <button
                                            type="button"
                                            onClick={() => setCustomSignature(null)}
                                            className="flex items-center gap-1 text-[11px] text-rose-500 font-semibold hover:underline cursor-pointer"
                                        >
                                            <Trash2 size={11} /> Reset to Default Sign
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Right Side: Live Interactive Badge Preview (7 Columns) */}
                <div className="lg:col-span-7 flex flex-col items-center bg-slate-900/5 border border-slate-200/80 rounded-2xl p-6 md:p-8">

                    {/* Side Switcher Controls */}
                    <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wide px-2">Live School Card View:</span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setActiveSide("front")}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeSide === "front"
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "text-slate-600 hover:bg-slate-100"
                                    }`}
                            >
                                Front Side
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveSide("back")}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeSide === "back"
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "text-slate-600 hover:bg-slate-100"
                                    }`}
                            >
                                Back Side
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveSide("both")}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeSide === "both"
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "text-slate-600 hover:bg-slate-100"
                                    }`}
                            >
                                Both Sides (Spread)
                            </button>
                        </div>
                    </div>

                    {/* Cards Display Container */}
                    <div ref={cardContainerRef} className="flex flex-wrap items-center justify-center gap-8 py-2">

                        {/* FRONT CARD */}
                        {(activeSide === "front" || activeSide === "both") && (
                            <div className="id-card-print">
                                {selectedTemplate === "arch" && (
                                    <SchoolArchFront
                                        student={selectedStudent}
                                        avatar={currentAvatar}
                                        schoolName={schoolName}
                                        schoolAffiliation={schoolAffiliation}
                                        customLogo={customLogo}
                                    />
                                )}
                                {selectedTemplate === "wave" && (
                                    <SchoolWaveFront
                                        student={selectedStudent}
                                        avatar={currentAvatar}
                                        schoolName={schoolName}
                                        schoolAffiliation={schoolAffiliation}
                                        customLogo={customLogo}
                                    />
                                )}
                                {selectedTemplate === "diagonal" && (
                                    <SchoolDiagonalFront
                                        student={selectedStudent}
                                        avatar={currentAvatar}
                                        schoolName={schoolName}
                                        schoolAffiliation={schoolAffiliation}
                                        customLogo={customLogo}
                                    />
                                )}
                            </div>
                        )}

                        {/* BACK CARD */}
                        {(activeSide === "back" || activeSide === "both") && (
                            <div className="id-card-print">
                                {selectedTemplate === "arch" && (
                                    <SchoolArchBack
                                        student={selectedStudent}
                                        schoolName={schoolName}
                                        academicSession={academicSession}
                                        customLogo={customLogo}
                                        customSignature={customSignature}
                                        authorityTitle={authorityTitle}
                                    />
                                )}
                                {selectedTemplate === "wave" && (
                                    <SchoolWaveBack
                                        student={selectedStudent}
                                        schoolName={schoolName}
                                        academicSession={academicSession}
                                        customSignature={customSignature}
                                        authorityTitle={authorityTitle}
                                    />
                                )}
                                {selectedTemplate === "diagonal" && (
                                    <SchoolDiagonalBack
                                        student={selectedStudent}
                                        schoolName={schoolName}
                                        academicSession={academicSession}
                                        customSignature={customSignature}
                                        authorityTitle={authorityTitle}
                                    />
                                )}
                            </div>
                        )}

                    </div>

                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-6">
                        Play to 12th Standard Format • CR-80 High Resolution (300 DPI)
                    </p>
                </div>

            </div>

            {/* Batch Print Studio Modal */}
            {showBatchPrintModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4 overflow-y-auto print:p-0 print:bg-white print:static">
                    <div className="relative w-full max-w-6xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto print:border-none print:shadow-none print:max-w-none">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4 print:hidden">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                                    <Layers size={18} />
                                </span>
                                <div>
                                    <h3 className="text-sm font-extrabold text-slate-900">
                                        Batch Print Studio (A4 Sheet Production Layout)
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Printing {finalBatchStudents.length} student badges • {selectedTemplate.toUpperCase()} Design • Standard CR-80 Card Stock
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                                >
                                    <Printer size={14} /> Print All ({finalBatchStudents.length}) Badges (PDF)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowBatchPrintModal(false)}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition cursor-pointer"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Printable A4 Multi-Card Canvas */}
                        <div id="batch-id-cards-print-area" className="p-8 bg-slate-100/50 max-h-[75vh] overflow-y-auto print:max-h-none print:p-0 print:bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center print:grid-cols-2 print:gap-4 print:p-2">
                                {finalBatchStudents.map((st) => (
                                    <div key={st.id} className="id-card-print bg-white rounded-3xl p-1 shadow-md print:shadow-none print:border print:border-slate-300">
                                        {selectedTemplate === "arch" && (
                                            <SchoolArchFront
                                                student={st}
                                                avatar={st.avatarUrl}
                                                schoolName={schoolName}
                                                schoolAffiliation={schoolAffiliation}
                                                customLogo={customLogo}
                                            />
                                        )}
                                        {selectedTemplate === "wave" && (
                                            <SchoolWaveFront
                                                student={st}
                                                avatar={st.avatarUrl}
                                                schoolName={schoolName}
                                                schoolAffiliation={schoolAffiliation}
                                                customLogo={customLogo}
                                            />
                                        )}
                                        {selectedTemplate === "diagonal" && (
                                            <SchoolDiagonalFront
                                                student={st}
                                                avatar={st.avatarUrl}
                                                schoolName={schoolName}
                                                schoolAffiliation={schoolAffiliation}
                                                customLogo={customLogo}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Print CSS specific to Batch ID cards */}
                    <style>{`
                        @media print {
                            body * {
                                visibility: hidden;
                            }
                            #batch-id-cards-print-area, #batch-id-cards-print-area * {
                                visibility: visible;
                            }
                            #batch-id-cards-print-area {
                                position: absolute;
                                left: 0;
                                top: 0;
                                width: 100%;
                                margin: 0;
                                padding: 0;
                                background: white !important;
                            }
                            .id-card-print {
                                page-break-inside: avoid;
                                margin-bottom: 15px;
                            }
                        }
                    `}</style>
                </div>
            )}
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TEMPLATE 1: MODERN ARCH (OCEAN TEAL & CYAN) - FOR PLAY TO 12TH
// -----------------------------------------------------------------------------------------

interface SchoolCardFrontProps {
    student: SchoolStudent;
    avatar?: string;
    schoolName: string;
    schoolAffiliation?: string;
    customLogo?: string | null;
}

interface SchoolCardBackProps {
    student: SchoolStudent;
    schoolName: string;
    academicSession?: string;
    customLogo?: string | null;
    customSignature?: string | null;
    authorityTitle?: string;
}

function SchoolArchFront({ student, avatar, schoolName, schoolAffiliation, customLogo }: SchoolCardFrontProps) {
    return (
        <div className="w-[300px] h-[495px] bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 relative flex flex-col items-center select-none text-slate-900">
            {/* Top Logo & School Name */}
            <div className="pt-4 pb-1 flex flex-col items-center z-10 px-2 text-center">
                <div className="flex items-center justify-center mb-0.5">
                    {customLogo ? (
                        <img src={customLogo} alt="School Logo" className="h-8 w-auto max-w-[120px] object-contain" />
                    ) : (
                        <svg width="38" height="24" viewBox="0 0 48 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M24 14C24 14 18 2 8 2C2 2 0 8 0 8C0 8 6 18 16 18C20 18 24 14 24 14Z" fill="#00C8E8" />
                            <path d="M24 14C24 14 30 2 40 2C46 2 48 8 48 8C48 8 42 18 32 18C28 18 24 14 24 14Z" fill="#00C8E8" />
                            <path d="M24 20C24 20 16 12 7 12C3 12 1 15 1 15C1 15 6 26 16 26C20 26 24 20 24 20Z" fill="#00E5FF" />
                            <path d="M24 20C24 20 32 12 41 12C45 12 47 15 47 15C47 15 42 26 32 26C28 26 24 20 24 20Z" fill="#00E5FF" />
                        </svg>
                    )}
                </div>
                <h2 className="text-[11px] font-black text-teal-950 tracking-wider uppercase leading-tight line-clamp-1">
                    {schoolName || "DELHI PUBLIC ACADEMY"}
                </h2>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tight">
                    {schoolAffiliation || "Playgroup to Class 12"}
                </p>
            </div>

            {/* Ocean Arch Background Container */}
            <div className="w-full flex-1 relative flex flex-col items-center justify-start mt-1">

                {/* SVG Curve Dome Arc with Cyan Border */}
                <div className="absolute inset-0 top-4">
                    <svg viewBox="0 0 300 400" className="w-full h-full" preserveAspectRatio="none">
                        <path
                            d="M 0,100 C 0,0 300,0 300,100 L 300,400 L 0,400 Z"
                            fill="#00E5FF"
                        />
                        <path
                            d="M 6,105 C 6,10 294,10 294,105 L 294,400 L 6,400 Z"
                            fill="#064E6B"
                        />
                    </svg>
                </div>

                {/* Circular Student Photo */}
                <div className="relative z-20 mt-0.5">
                    <div className="h-28 w-28 rounded-full p-1 bg-gradient-to-b from-cyan-300 to-cyan-500 shadow-xl">
                        <img
                            src={avatar}
                            alt={student.name}
                            className="h-full w-full rounded-full object-cover border-2 border-white"
                        />
                    </div>
                </div>

                {/* Information Inside Teal Arch */}
                <div className="relative z-20 text-center px-4 pt-2 flex-1 flex flex-col justify-between pb-5 w-full text-white">
                    <div>
                        <h3 className="text-lg font-black tracking-wide uppercase text-white drop-shadow-sm leading-tight">
                            {student.name}
                        </h3>
                        <p className="text-[10px] font-extrabold tracking-widest text-cyan-200 uppercase mt-0.5">
                            STUDENT
                        </p>
                    </div>

                    {/* School Class & Roll No */}
                    <div className="bg-teal-950/40 rounded-lg py-1 px-2 border border-cyan-400/30 mx-2">
                        <p className="text-[9px] font-black uppercase tracking-wider text-cyan-300">
                            CLASS & SECTION
                        </p>
                        <p className="text-xs font-black tracking-wide text-white">
                            {student.className} - '{student.section}' {student.rollNo && `(Roll No: ${student.rollNo})`}
                        </p>
                    </div>

                    {/* K-12 Student Details */}
                    <div className="text-[10px] space-y-0.5 text-cyan-100 font-medium px-2">
                        <div className="flex justify-between">
                            <span className="text-cyan-300 font-bold uppercase text-[9px]">Adm No:</span>
                            <span className="font-mono font-bold text-white">{student.admissionNo}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-cyan-300 font-bold uppercase text-[9px]">Father:</span>
                            <span className="font-bold text-white truncate max-w-[150px]">{student.fatherName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-cyan-300 font-bold uppercase text-[9px]">DOB / Blood:</span>
                            <span className="font-bold text-white">{student.dob} | <strong className="text-rose-300">{student.bloodGroup}</strong></span>
                        </div>
                    </div>

                    {/* Barcode Graphic */}
                    <div className="flex flex-col items-center pt-1">
                        <SvgBarcode value={student.admissionNo} height={24} />
                    </div>
                </div>
            </div>
        </div>
    );
}

function SchoolArchBack({ student, schoolName, academicSession, customLogo, customSignature, authorityTitle }: SchoolCardBackProps) {
    return (
        <div className="w-[300px] h-[495px] bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 relative flex flex-col items-center select-none text-slate-900">
            {/* Top Teal Arch Background */}
            <div className="w-full h-36 bg-[#064E6B] rounded-b-[50px] border-b-4 border-cyan-400 p-3 flex flex-col items-center justify-between text-white relative shadow-md">
                {/* School Logo */}
                <div className="flex flex-col items-center">
                    {customLogo ? (
                        <img src={customLogo} alt="School Logo" className="h-7 w-auto max-w-[100px] object-contain brightness-110" />
                    ) : (
                        <GraduationCap size={18} className="text-cyan-300" />
                    )}
                    <h2 className="text-[9px] font-black tracking-widest uppercase mt-0.5 text-cyan-100 text-center line-clamp-1">
                        {schoolName || "DELHI PUBLIC ACADEMY"}
                    </h2>
                    <p className="text-[7px] text-cyan-300 font-bold uppercase tracking-wider">{academicSession || "SESSION 2026-27"}</p>
                </div>

                <div className="text-center px-1 pb-1">
                    <p className="text-[10px] font-black uppercase tracking-wider text-cyan-200">
                        CHILD SAFETY & EMERGENCY CONTACT
                    </p>
                </div>
            </div>

            {/* School Student Guardian Details */}
            <div className="w-full px-5 py-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-teal-950 font-semibold border-b border-slate-100 pb-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Father's Name:</span>
                    <span className="text-[10px] font-extrabold">{student.fatherName}</span>
                </div>
                <div className="flex justify-between items-center text-teal-950 font-semibold border-b border-slate-100 pb-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Mother's Name:</span>
                    <span className="text-[10px] font-extrabold">{student.motherName}</span>
                </div>
                <div className="flex justify-between items-center text-teal-950 font-semibold border-b border-slate-100 pb-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Parent Phone:</span>
                    <span className="text-[10px] font-mono font-bold text-blue-600">{student.parentPhone}</span>
                </div>
                <div className="flex justify-between items-center text-teal-950 font-semibold border-b border-slate-100 pb-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Bus Route / Stop:</span>
                    <span className="text-[10px] font-bold text-slate-800">{student.busRoute}</span>
                </div>
                <div className="flex justify-between items-center text-teal-950 font-semibold border-b border-slate-100 pb-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">School House:</span>
                    <span className="text-[10px] font-bold text-slate-800">{student.house}</span>
                </div>
                <div className="space-y-0.5 border-b border-slate-100 pb-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 block">Home Address:</span>
                    <span className="text-[9px] font-semibold text-slate-700 leading-tight block">{student.address}</span>
                </div>
            </div>

            {/* School Rules / Instructions */}
            <div className="px-5 text-[8px] text-slate-400 text-center leading-tight">
                * Student must wear this ID card during school hours & bus transit. If found, please return to the school office.
            </div>

            {/* Signature Area (Reflects Custom Uploaded Signature) */}
            <div className="mt-auto pb-4 flex flex-col items-center">
                <div className="h-9 w-28 flex items-center justify-center">
                    {customSignature ? (
                        <img src={customSignature} alt="Principal Signature" className="h-full w-auto max-h-9 object-contain" />
                    ) : (
                        <svg viewBox="0 0 120 40" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M10 25 C 25 10, 30 35, 45 15 C 55 5, 60 30, 80 20 C 95 15, 105 25, 115 18" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    )}
                </div>
                <p className="text-[8px] font-black text-slate-800 uppercase tracking-widest mt-0.5">
                    {authorityTitle || "PRINCIPAL SIGNATURE"}
                </p>
                <p className="text-[7px] text-slate-400 font-bold">Valid Until: {student.validUntil}</p>
            </div>

            {/* Bottom Cyan Accent Bar */}
            <div className="w-full h-3 bg-cyan-400" />
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TEMPLATE 2: VIBRANT WAVE (ORANGE & SKY BLUE) - FOR PLAY TO 12TH
// -----------------------------------------------------------------------------------------

function SchoolWaveFront({ student, avatar, schoolName, schoolAffiliation, customLogo }: SchoolCardFrontProps) {
    return (
        <div className="w-[300px] h-[495px] bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 relative flex flex-col items-center justify-between select-none text-slate-900">
            {/* Top Multi-wave Header */}
            <div className="w-full relative">
                <svg viewBox="0 0 300 95" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M 0,0 L 300,0 L 300,70 C 220,95 80,45 0,75 Z" fill="#F37920" />
                    <path d="M 0,75 C 80,45 220,95 300,70 L 300,82 C 220,105 80,55 0,85 Z" fill="#FACC15" />
                    <path d="M 0,85 C 80,55 220,105 300,82 L 300,90 C 220,110 80,60 0,93 Z" fill="#38BDF8" />
                </svg>

                {/* Top Logo inside Orange banner */}
                <div className="absolute top-2.5 left-4 flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-white/25 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                        {customLogo ? (
                            <img src={customLogo} alt="School Logo" className="h-full w-full object-contain" />
                        ) : (
                            <GraduationCap className="text-white" size={18} />
                        )}
                    </div>
                    <div>
                        <span className="text-[11px] font-bold text-white tracking-wide block leading-tight">{schoolName || "DELHI PUBLIC ACADEMY"}</span>
                        <span className="text-[7px] font-bold text-yellow-100 uppercase tracking-tight block">{schoolAffiliation || "Play to 12th Senior Secondary"}</span>
                    </div>
                </div>
            </div>

            {/* Square Framed Student Photo */}
            <div className="mt-0.5">
                <div className="h-28 w-28 p-1 bg-white border-4 border-[#1E293B] shadow-lg">
                    <img
                        src={avatar}
                        alt={student.name}
                        className="h-full w-full object-cover"
                    />
                </div>
            </div>

            {/* Student Info */}
            <div className="text-center px-4 space-y-0.5 mt-0.5">
                <h3 className="text-xl font-bold tracking-tight text-slate-900 font-serif">
                    {student.name}
                </h3>
                <p className="text-xs font-black text-orange-600 uppercase">
                    {student.className} - '{student.section}' {student.rollNo && `| Roll No: ${student.rollNo}`}
                </p>
                <div className="text-[10px] text-slate-600 font-medium flex items-center justify-center gap-3 mt-1">
                    <span>DOB: <strong>{student.dob}</strong></span>
                    <span>Blood: <strong className="text-red-600">{student.bloodGroup}</strong></span>
                </div>
                <p className="text-[10px] font-semibold text-slate-700">
                    Father: {student.fatherName}
                </p>
            </div>

            {/* ID Number & Barcode */}
            <div className="flex flex-col items-center mt-0.5">
                <p className="text-[10px] font-bold text-slate-800">
                    Adm No: {student.admissionNo}
                </p>
                <div className="mt-0.5">
                    <SvgBarcode value={student.admissionNo} height={24} darkColor="#000000" />
                </div>
            </div>

            {/* Bottom Multi-wave Footer */}
            <div className="w-full relative mt-auto">
                <svg viewBox="0 0 300 35" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M 0,10 C 80,-5 220,25 300,5 L 300,35 L 0,35 Z" fill="#38BDF8" />
                    <path d="M 0,18 C 80,3 220,33 300,13 L 300,35 L 0,35 Z" fill="#FACC15" />
                    <path d="M 0,24 C 80,9 220,39 300,19 L 300,35 L 0,35 Z" fill="#F37920" />
                </svg>
            </div>
        </div>
    );
}

function SchoolWaveBack({ student, customSignature, authorityTitle }: SchoolCardBackProps) {
    return (
        <div className="w-[300px] h-[495px] bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 relative flex flex-col items-center justify-between select-none text-slate-900">
            {/* Top Multi-wave Header */}
            <div className="w-full relative">
                <svg viewBox="0 0 300 75" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M 0,0 L 300,0 L 300,55 C 220,75 80,30 0,60 Z" fill="#F37920" />
                    <path d="M 0,60 C 80,30 220,75 300,55 L 300,65 C 220,85 80,40 0,70 Z" fill="#FACC15" />
                    <path d="M 0,70 C 80,40 220,85 300,65 L 300,73 C 220,93 80,48 0,78 Z" fill="#38BDF8" />
                </svg>
            </div>

            {/* Emergency Contact Header */}
            <div className="px-5 text-center space-y-2.5 my-auto w-full">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Child Safety & Transport Info
                </h3>

                <div className="space-y-1.5 text-xs text-slate-700 text-left bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <div className="flex justify-between">
                        <span className="font-bold text-slate-500 text-[10px] uppercase">Father:</span>
                        <span className="font-bold text-slate-900 text-[11px]">{student.fatherName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-bold text-slate-500 text-[10px] uppercase">Mother:</span>
                        <span className="font-bold text-slate-900 text-[11px]">{student.motherName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-bold text-slate-500 text-[10px] uppercase">Emergency Phone:</span>
                        <span className="font-mono font-bold text-orange-600 text-[11px]">{student.parentPhone}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-bold text-slate-500 text-[10px] uppercase">Bus Route:</span>
                        <span className="font-bold text-slate-800 text-[10px]">{student.busRoute}</span>
                    </div>
                    <div>
                        <span className="font-bold text-slate-500 text-[9px] uppercase block">Residential Address:</span>
                        <span className="font-medium text-slate-800 leading-tight block text-[10px]">{student.address}</span>
                    </div>
                </div>

                {/* Signature on Back of Wave Card */}
                <div className="pt-1 flex flex-col items-center">
                    <div className="h-8 w-28 flex items-center justify-center">
                        {customSignature ? (
                            <img src={customSignature} alt="Principal Signature" className="h-full w-auto max-h-8 object-contain" />
                        ) : (
                            <svg viewBox="0 0 100 30" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M5 20 C 15 5, 25 25, 45 10 C 60 5, 75 20, 95 15" strokeLinecap="round" />
                            </svg>
                        )}
                    </div>
                    <p className="text-[8px] font-black text-slate-800 uppercase tracking-widest mt-0.5">
                        {authorityTitle || "PRINCIPAL SIGNATURE"}
                    </p>
                </div>
            </div>

            {/* Bottom Multi-wave Footer */}
            <div className="w-full relative mt-auto">
                <svg viewBox="0 0 300 35" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M 0,10 C 80,-5 220,25 300,5 L 300,35 L 0,35 Z" fill="#38BDF8" />
                    <path d="M 0,18 C 80,3 220,33 300,13 L 300,35 L 0,35 Z" fill="#FACC15" />
                    <path d="M 0,24 C 80,9 220,39 300,19 L 300,35 L 0,35 Z" fill="#F37920" />
                </svg>
            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TEMPLATE 3: DIAGONAL CREST (ROYAL BLUE & ORANGE) - FOR PLAY TO 12TH
// -----------------------------------------------------------------------------------------

function SchoolDiagonalFront({ student, avatar, schoolName, schoolAffiliation, customLogo }: SchoolCardFrontProps) {
    return (
        <div className="w-[300px] h-[495px] bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 relative flex flex-col justify-between select-none text-slate-900">
            {/* Top Left Diagonal Stripes & Top Right Crest Badge */}
            <div className="relative w-full h-24 overflow-hidden">
                <div className="absolute -top-12 -left-12 w-40 h-40 bg-[#0284C7] rotate-45 transform origin-center"></div>
                <div className="absolute top-2 -left-4 w-32 h-2 bg-[#F97316] rotate-45 transform"></div>
                <div className="absolute top-5 -left-4 w-32 h-1.5 bg-white rotate-45 transform"></div>
                <div className="absolute top-7 -left-4 w-32 h-2.5 bg-[#EA580C] rotate-45 transform"></div>

                {/* Top Right Hanging Crest Pennant with Custom or Default Logo */}
                <div className="absolute top-0 right-5 w-28 bg-[#0284C7] text-white p-1.5 pb-3 text-center rounded-b-lg shadow-md flex flex-col items-center">
                    {customLogo ? (
                        <img src={customLogo} alt="School Logo" className="h-6 w-6 object-contain mb-0.5" />
                    ) : (
                        <GraduationCap size={18} className="text-white mb-0.5" />
                    )}
                    <p className="text-[7px] font-black uppercase tracking-tight leading-none text-cyan-100 line-clamp-1">
                        {schoolName || "DELHI PUBLIC"}
                    </p>
                    <p className="text-[6px] font-bold uppercase tracking-wider text-cyan-200 mt-0.5">
                        {schoolAffiliation || "PLAY TO 12TH"}
                    </p>
                </div>
            </div>

            {/* Circular Photo with Bold Blue Ring */}
            <div className="flex justify-center -mt-6">
                <div className="h-28 w-28 rounded-full p-1 bg-[#0284C7] shadow-xl">
                    <img
                        src={avatar}
                        alt={student.name}
                        className="h-full w-full rounded-full object-cover border-2 border-white"
                    />
                </div>
            </div>

            {/* Student Name & Subtitle */}
            <div className="text-center px-4 mt-1">
                <h3 className="text-xl font-black tracking-wide uppercase text-[#0284C7] font-serif">
                    {student.name}
                </h3>
                <p className="text-[10px] font-extrabold text-[#0284C7] uppercase tracking-widest">
                    STUDENT IDENTITY
                </p>
            </div>

            {/* Center QR Code */}
            <div className="flex justify-center my-0.5">
                <div className="p-1 bg-white rounded-lg border border-slate-200 shadow-2xs">
                    <SvgQrCode value={`STUDENT:${student.admissionNo}:${student.name}:${student.className}`} size={42} />
                </div>
            </div>

            {/* School Student Metadata */}
            <div className="px-6 space-y-0.5 text-left text-xs">
                <div className="flex justify-between">
                    <span className="text-[9px] font-black text-[#0284C7] uppercase">ADMISSION NO:</span>
                    <span className="text-[10px] font-bold text-slate-800 font-mono">{student.admissionNo}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-[9px] font-black text-[#0284C7] uppercase">CLASS:</span>
                    <span className="text-[10px] font-bold text-slate-800">{student.className} - '{student.section}' {student.rollNo && `(Roll: ${student.rollNo})`}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-[9px] font-black text-[#0284C7] uppercase">FATHER NAME:</span>
                    <span className="text-[10px] font-bold text-slate-800 truncate max-w-[130px]">{student.fatherName}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-[9px] font-black text-[#0284C7] uppercase">DOB / BLOOD:</span>
                    <span className="text-[10px] font-bold text-slate-800">{student.dob} | <strong className="text-red-600">{student.bloodGroup}</strong></span>
                </div>
            </div>

            {/* Bottom Right Diagonal Stripes */}
            <div className="relative w-full h-14 overflow-hidden mt-1">
                <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-[#0284C7] rotate-45 transform origin-center"></div>
                <div className="absolute bottom-5 -right-4 w-36 h-2 bg-[#EA580C] rotate-45 transform"></div>
                <div className="absolute bottom-3 -right-4 w-36 h-1.5 bg-white rotate-45 transform"></div>
                <div className="absolute bottom-1 -right-4 w-36 h-2 bg-[#F97316] rotate-45 transform"></div>
            </div>
        </div>
    );
}

function SchoolDiagonalBack({ student, schoolName, customSignature, authorityTitle }: SchoolCardBackProps) {
    return (
        <div className="w-[300px] h-[495px] bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 relative flex flex-col justify-between select-none text-slate-900">
            {/* Top Left Diagonal Stripes */}
            <div className="relative w-full h-14 overflow-hidden">
                <div className="absolute -top-12 -left-12 w-40 h-40 bg-[#0284C7] rotate-45 transform origin-center"></div>
                <div className="absolute top-2 -left-4 w-32 h-2 bg-[#F97316] rotate-45 transform"></div>
            </div>

            {/* Card Terms & Emergency Contacts */}
            <div className="px-5 py-1 space-y-2.5">
                <div className="text-center border-b border-slate-100 pb-1.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0284C7]">
                        {schoolName || "DELHI PUBLIC ACADEMY"}
                    </h3>
                    <p className="text-[8px] text-slate-400">Playgroup to Class 12 Student Badge</p>
                </div>

                <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-0.5">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Father / Mother:</span>
                        <span className="font-bold text-slate-800 text-[10px]">{student.fatherName}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Emergency Phone:</span>
                        <span className="font-mono font-bold text-blue-600 text-[10px]">{student.parentPhone}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Transport / Route:</span>
                        <span className="font-bold text-slate-800 text-[10px]">{student.busRoute}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-0.5">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">House / Group:</span>
                        <span className="font-bold text-slate-800 text-[10px]">{student.house}</span>
                    </div>
                    <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">Address:</span>
                        <span className="font-medium text-slate-700 leading-tight block text-[9px]">{student.address}</span>
                    </div>
                </div>

                {/* Authorized Signature area */}
                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-[7px] font-bold text-slate-400 uppercase">Valid Until</p>
                        <p className="text-[9px] font-bold text-slate-800">{student.validUntil}</p>
                    </div>
                    <div className="text-right">
                        <div className="h-7 w-24 flex items-center justify-center">
                            {customSignature ? (
                                <img src={customSignature} alt="Principal Signature" className="h-full w-auto max-h-7 object-contain" />
                            ) : (
                                <svg viewBox="0 0 100 30" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M5 20 C 15 5, 25 25, 45 10 C 60 5, 75 20, 95 15" strokeLinecap="round" />
                                </svg>
                            )}
                        </div>
                        <p className="text-[7px] font-bold text-slate-500 uppercase">{authorityTitle || "PRINCIPAL SIGNATURE"}</p>
                    </div>
                </div>
            </div>

            {/* Bottom Right Diagonal Stripes */}
            <div className="relative w-full h-14 overflow-hidden mt-auto">
                <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-[#0284C7] rotate-45 transform origin-center"></div>
                <div className="absolute bottom-3 -right-4 w-36 h-2 bg-[#EA580C] rotate-45 transform"></div>
            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// VECTOR SVG BARCODE & QR CODE GENERATORS
// -----------------------------------------------------------------------------------------

function SvgBarcode({ value, height = 26, darkColor = "#000000" }: { value: string; height?: number; darkColor?: string }) {
    const bars = [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 1, 3, 2, 4, 1, 2];
    return (
        <div className="flex flex-col items-center">
            <svg width="170" height={height} viewBox="0 0 180 30" className="bg-white p-0.5 rounded">
                <g fill={darkColor}>
                    {bars.map((w, idx) => {
                        const x = idx * 5.8;
                        return (
                            <rect key={idx} x={x} y="0" width={w * 0.9} height="28" />
                        );
                    })}
                </g>
            </svg>
            <span className="text-[8px] font-mono tracking-widest text-slate-300 font-bold mt-0.5">
                {value || "SCH-2026-0001"}
            </span>
        </div>
    );
}

function SvgQrCode({ size = 44 }: { value: string; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 33 33" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="33" height="33" fill="white" />
            <rect x="2" y="2" width="9" height="9" stroke="black" strokeWidth="2" fill="none" />
            <rect x="4.5" y="4.5" width="4" height="4" fill="black" />

            <rect x="22" y="2" width="9" height="9" stroke="black" strokeWidth="2" fill="none" />
            <rect x="24.5" y="4.5" width="4" height="4" fill="black" />

            <rect x="2" y="22" width="9" height="9" stroke="black" strokeWidth="2" fill="none" />
            <rect x="4.5" y="24.5" width="4" height="4" fill="black" />

            <rect x="14" y="3" width="2" height="2" fill="black" />
            <rect x="17" y="3" width="2" height="2" fill="black" />
            <rect x="14" y="7" width="2" height="2" fill="black" />
            <rect x="18" y="8" width="2" height="2" fill="black" />
            <rect x="4" y="14" width="2" height="2" fill="black" />
            <rect x="8" y="15" width="2" height="2" fill="black" />
            <rect x="13" y="13" width="3" height="3" fill="black" />
            <rect x="18" y="14" width="2" height="2" fill="black" />
            <rect x="24" y="14" width="2" height="2" fill="black" />
            <rect x="28" y="16" width="2" height="2" fill="black" />
            <rect x="14" y="18" width="2" height="2" fill="black" />
            <rect x="17" y="22" width="3" height="2" fill="black" />
            <rect x="23" y="23" width="2" height="2" fill="black" />
            <rect x="27" y="25" width="3" height="2" fill="black" />
            <rect x="14" y="27" width="2" height="3" fill="black" />
            <rect x="20" y="27" width="2" height="2" fill="black" />
        </svg>
    );
}
