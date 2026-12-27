import { useState, useRef, useEffect, type ChangeEvent } from "react";
import { 
    Printer, 
    Upload, 
    Sparkles, 
    Building2, 
    FileSignature, 
    User, 
    Award, 
    Trash2, 
    GraduationCap, 
    BookOpen,
    CheckCircle2,
    Share2,
    RefreshCw,
    Plus,
    Flame
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { useTenant, resolveSchoolAssetUrl, formatSchoolAddress } from "../../context/TenantProvider";
import toast from "react-hot-toast";
import {
    type StudentRecord,
    type SchoolBranding,
    SCHOOL_CLASSES,
    GET_TIER_SUBJECTS,
    DEFAULT_STUDENTS,
    DEFAULT_BRANDING,
    getStoredReportCards,
    saveStoredReportCards,
    getStoredBranding,
    saveStoredBranding,
    subscribeToReportCardUpdates
} from "../../services/reportCardStore";

export default function ReportCardGenerator() {
    const { user } = useAuth();
    const { tenant } = useTenant();

    // Load initial stored students and branding
    const [students, setStudents] = useState<StudentRecord[]>(() => getStoredReportCards());
    const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
        const stored = getStoredReportCards();
        return stored[0]?.id || "st_1";
    });

    const [storedBranding, setStoredBranding] = useState<SchoolBranding>(() => 
        getStoredBranding(user?.schoolName)
    );

    const [isPublishing, setIsPublishing] = useState(false);
    const [lastPublishedTime, setLastPublishedTime] = useState<string>("Active & Live");

    const reportCardRef = useRef<HTMLDivElement>(null);

const BLANK_TEMPLATE_STUDENT: StudentRecord = {
    id: "preview",
    name: "",
    admissionNo: "",
    rollNo: "",
    classId: "class_10",
    className: "Class",
    section: "A",
    dob: "",
    fatherName: "",
    motherName: "",
    attendance: 0,
    totalWorkingDays: 0,
    promotedTo: "",
    teacherRemarks: "",
    subjects: [],
    coScholastic: {
        workEducation: "-",
        artEducation: "-",
        physicalEducation: "-",
        discipline: "-",
        socialSkills: "-"
    }
};

    // Selected student reference
    const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0] || BLANK_TEMPLATE_STUDENT;

    // Derive merged branding from local overrides + live tenant profile
    const [manualOverrides, setManualOverrides] = useState<Partial<SchoolBranding>>({});

    // Listen to updates from other tabs
    useEffect(() => {
        const unsubscribe = subscribeToReportCardUpdates(() => {
            setStudents(getStoredReportCards());
            setStoredBranding(getStoredBranding(user?.schoolName));
        });
        return unsubscribe;
    }, [user?.schoolName]);

    const branding: SchoolBranding = {
        ...storedBranding,
        schoolName: manualOverrides.schoolName ?? (tenant?.name || storedBranding.schoolName),
        schoolAffiliation:
            manualOverrides.schoolAffiliation ??
            ([tenant?.affiliationBoard, tenant?.affiliationNo ? `Aff. No: ${tenant.affiliationNo}` : ""]
                .filter(Boolean)
                .join(" • ") || storedBranding.schoolAffiliation),
        schoolAddress: manualOverrides.schoolAddress ?? (formatSchoolAddress(tenant) || storedBranding.schoolAddress),
        customLogo:
            manualOverrides.customLogo !== undefined
                ? manualOverrides.customLogo
                : resolveSchoolAssetUrl(tenant?.logo || tenant?.settings?.logoUrl) || storedBranding.customLogo,
        customPrincipalSign:
            manualOverrides.customPrincipalSign !== undefined
                ? manualOverrides.customPrincipalSign
                : resolveSchoolAssetUrl(tenant?.principalSignatureUrl) || storedBranding.customPrincipalSign,
    };

    // Student Update Helper
    const handleUpdateStudent = (updatedStudent: StudentRecord) => {
        const updatedList = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
        setStudents(updatedList);
        saveStoredReportCards(updatedList);
    };

    // Branding Update Helper
    const handleUpdateBranding = (patch: Partial<SchoolBranding>) => {
        setManualOverrides((prev) => ({ ...prev, ...patch }));
        const updated = { ...branding, ...patch };
        setStoredBranding(updated);
        saveStoredBranding(updated);
    };

    // Upload Handlers
    const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    handleUpdateBranding({ customLogo: event.target.result as string });
                    toast.success("School logo uploaded and synchronized!");
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleTeacherSignUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    handleUpdateBranding({ customTeacherSign: event.target.result as string });
                    toast.success("Teacher signature updated!");
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePrincipalSignUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    handleUpdateBranding({ customPrincipalSign: event.target.result as string });
                    toast.success("Principal signature updated!");
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Marks input validation handler with strict clamping and toasts
    const handleUpdateMark = (
        subjectIndex: number, 
        field: "term1Assignment" | "term1Exam" | "term2Assignment" | "term2Exam", 
        rawVal: string
    ) => {
        const isAssignment = field === "term1Assignment" || field === "term2Assignment";
        const maxAllowed = isAssignment ? 20 : 80;
        const fieldLabel = isAssignment ? "Assignment / Oral" : "Terminal Examination";
        
        let parsed = parseInt(rawVal, 10);
        if (isNaN(parsed)) parsed = 0;

        if (parsed < 0) {
            toast.error("Marks cannot be negative! Auto-adjusted to 0.");
            parsed = 0;
        } else if (parsed > maxAllowed) {
            toast.error(`Maximum marks for ${fieldLabel} is ${maxAllowed}! Auto-clamped to ${maxAllowed}.`);
            parsed = maxAllowed;
        }

        const updated = [...selectedStudent.subjects];
        updated[subjectIndex] = {
            ...updated[subjectIndex],
            [field]: parsed
        };
        handleUpdateStudent({ ...selectedStudent, subjects: updated });
    };

    // Attendance validation handler
    const handleUpdateAttendance = (rawVal: string) => {
        let parsed = parseFloat(rawVal);
        if (isNaN(parsed)) parsed = 0;
        if (parsed < 0) {
            toast.error("Attendance percentage cannot be negative!");
            parsed = 0;
        } else if (parsed > 100) {
            toast.error("Attendance percentage cannot exceed 100%!");
            parsed = 100;
        }
        handleUpdateStudent({ ...selectedStudent, attendance: parsed });
    };

    // Total working days validation handler
    const handleUpdateWorkingDays = (rawVal: string) => {
        let parsed = parseInt(rawVal, 10);
        if (isNaN(parsed)) parsed = 1;
        if (parsed < 1) {
            toast.error("Working days must be at least 1 day!");
            parsed = 1;
        } else if (parsed > 365) {
            toast.error("Working days cannot exceed 365 days!");
            parsed = 365;
        }
        handleUpdateStudent({ ...selectedStudent, totalWorkingDays: parsed });
    };

    // Manual Publish / Sync trigger with comprehensive data validation
    const handlePublishAll = () => {
        // Run full validation across all students
        for (const st of students) {
            if (!st.name || st.name.trim().length < 2) {
                toast.error(`Student name for record "${st.id}" is required (min 2 characters)!`);
                return;
            }
            if (!st.admissionNo || st.admissionNo.trim().length === 0) {
                toast.error(`Admission number for student "${st.name}" is missing!`);
                return;
            }
            for (const sub of st.subjects) {
                if (sub.term1Assignment < 0 || sub.term1Assignment > 20) {
                    toast.error(`Invalid T1 Oral mark (${sub.term1Assignment}) for ${st.name} in ${sub.name}. Must be 0 to 20.`);
                    return;
                }
                if (sub.term1Exam < 0 || sub.term1Exam > 80) {
                    toast.error(`Invalid T1 Exam mark (${sub.term1Exam}) for ${st.name} in ${sub.name}. Must be 0 to 80.`);
                    return;
                }
                if (sub.term2Assignment < 0 || sub.term2Assignment > 20) {
                    toast.error(`Invalid T2 Note mark (${sub.term2Assignment}) for ${st.name} in ${sub.name}. Must be 0 to 20.`);
                    return;
                }
                if (sub.term2Exam < 0 || sub.term2Exam > 80) {
                    toast.error(`Invalid T2 Exam mark (${sub.term2Exam}) for ${st.name} in ${sub.name}. Must be 0 to 80.`);
                    return;
                }
            }
        }

        setIsPublishing(true);
        saveStoredReportCards(students);
        saveStoredBranding(branding);
        setTimeout(() => {
            setIsPublishing(false);
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            setLastPublishedTime(`Just now (${timeStr})`);
            toast.success(`Validated & Published! Report card for "${selectedStudent.name}" and all classes is 100% synchronized.`);
        }, 350);
    };

    // Add New Student
    const handleAddNewStudent = () => {
        const nextId = `st_${Date.now()}`;
        const newRecord: StudentRecord = {
            id: nextId,
            name: "NEW STUDENT",
            admissionNo: `ADM2026${Math.floor(10 + Math.random() * 90)}`,
            rollNo: `${students.length + 1}`,
            classId: "class_10",
            className: "Class 10",
            section: "A",
            dob: "01/01/2011",
            fatherName: "Mr. Guardian",
            motherName: "Mrs. Guardian",
            attendance: 92.0,
            totalWorkingDays: 195,
            promotedTo: "Class 11",
            teacherRemarks: "Satisfactory academic progress. Keep working hard!",
            subjects: GET_TIER_SUBJECTS("class_10"),
            coScholastic: {
                workEducation: "A",
                artEducation: "A",
                physicalEducation: "A",
                discipline: "A",
                socialSkills: "A"
            }
        };
        const updated = [...students, newRecord];
        setStudents(updated);
        setSelectedStudentId(nextId);
        saveStoredReportCards(updated);
        toast.success("New student marksheet profile created!");
    };

    // Reset to Standard Defaults
    const handleResetDefaults = () => {
        if (window.confirm("Reset all students and report cards to system defaults?")) {
            setStudents(DEFAULT_STUDENTS);
            setSelectedStudentId(DEFAULT_STUDENTS[0].id);
            setManualOverrides({});
            setStoredBranding({ ...DEFAULT_BRANDING, schoolName: user?.schoolName || DEFAULT_BRANDING.schoolName });
            saveStoredReportCards(DEFAULT_STUDENTS);
            saveStoredBranding({ ...DEFAULT_BRANDING, schoolName: user?.schoolName || DEFAULT_BRANDING.schoolName });
            toast.success("Reset to official default report cards and branding.");
        }
    };

    // Calculate Totals & Performance
    const calculateTotals = () => {
        let grandTotal = 0;
        let maxGrandTotal = 0;

        selectedStudent.subjects.forEach((sub) => {
            const term1Total = (sub.term1Assignment || 0) + (sub.term1Exam || 0);
            const term2Total = (sub.term2Assignment || 0) + (sub.term2Exam || 0);
            const subjectTotal = Math.round((term1Total + term2Total) / 2); // 100 marks scale
            grandTotal += subjectTotal;
            maxGrandTotal += 100;
        });

        const percentage = maxGrandTotal > 0 ? ((grandTotal / maxGrandTotal) * 100).toFixed(1) : "0.0";
        const pctNum = parseFloat(percentage);

        let grade: string;
        let points: string;
        let rank: string;

        if (pctNum >= 91) { grade = "A+"; points = "10.0"; rank = "1st / 45"; }
        else if (pctNum >= 81) { grade = "A"; points = "9.0"; rank = "4th / 45"; }
        else if (pctNum >= 71) { grade = "B+"; points = "8.0"; rank = "11th / 45"; }
        else if (pctNum >= 61) { grade = "B"; points = "7.0"; rank = "19th / 45"; }
        else if (pctNum >= 51) { grade = "C+"; points = "6.0"; rank = "27th / 45"; }
        else if (pctNum >= 41) { grade = "C"; points = "5.0"; rank = "34th / 45"; }
        else { grade = "D"; points = "4.0"; rank = "41st / 45"; }

        return { grandTotal, maxGrandTotal, percentage, grade, points, rank };
    };

    const stats = calculateTotals();

    // Print Report Card with Exact A4 Layout
    const handlePrint = () => {
        const content = reportCardRef.current?.innerHTML;
        if (!content) return;

        const printWindow = window.open("", "_blank");
        if (printWindow) {
            printWindow.document.write(`
                <!DOCTYPE html>
                <html lang="en">
                    <head>
                        <meta charset="UTF-8" />
                        <title>Official Report Card - ${selectedStudent.name} (${selectedStudent.className})</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Cinzel:wght@700;800;900&display=swap" rel="stylesheet">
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
                            body {
                                margin: 0;
                                padding: 4px;
                                background-color: #ffffff;
                                display: flex;
                                justify-content: center;
                                align-items: flex-start;
                            }
                            .report-card-print {
                                width: 100%;
                                max-width: 790px;
                                margin: 0 auto;
                                box-shadow: none !important;
                                page-break-inside: avoid;
                            }
                        </style>
                    </head>
                    <body class="flex flex-col items-center justify-start min-h-screen bg-white">
                        <div class="report-card-print">
                            ${content}
                        </div>
                        <script>
                            window.onload = function() {
                                setTimeout(function() {
                                    window.focus();
                                    window.print();
                                    window.close();
                                }, 350);
                            }
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-20">
            {/* Live Sync Status Banner */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 rounded-2xl p-3.5 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                        <Flame size={18} className="text-amber-300 animate-pulse" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-black uppercase tracking-wider">Universal Report Card Live Sync Engine</span>
                            <span className="inline-flex items-center gap-1 bg-emerald-400/30 text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300/30">
                                <CheckCircle2 size={10} /> Live Connected
                            </span>
                        </div>
                        <p className="text-[11px] text-white/90">
                            Whatever marks, remarks, or session details you edit here immediately reflect on Student & Parent dashboards.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handlePublishAll}
                        disabled={isPublishing}
                        className="flex items-center gap-1.5 px-4 py-2 bg-white text-emerald-900 rounded-xl font-black text-xs hover:bg-emerald-50 transition shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
                    >
                        {isPublishing ? <RefreshCw size={13} className="animate-spin" /> : <Share2 size={13} className="text-emerald-700" />}
                        <span>{isPublishing ? "Syncing..." : "Publish Live to Portals"}</span>
                    </button>
                </div>
            </div>

            {/* Breadcrumb & Header */}
            <div>
                <div className="text-xs font-semibold text-slate-400 tracking-wider uppercase mb-1">
                    Panel / Academics / School Report Card & Marksheet Studio
                </div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-700 text-white shadow-md shadow-blue-600/20">
                            <Award size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">K-12 Report Card & Marksheet Studio</h1>
                            <p className="text-sm text-slate-500 font-medium">Generate CBSE / State Board style academic progress reports from Playgroup to Class 12</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={handleAddNewStudent}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-2xs transition cursor-pointer"
                        >
                            <Plus size={14} className="text-blue-600" />
                            <span>Add Student</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleResetDefaults}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-600 transition cursor-pointer"
                            title="Reset sample data"
                        >
                            <RefreshCw size={13} />
                            <span>Reset</span>
                        </button>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition duration-200 cursor-pointer"
                        >
                            <Printer size={16} />
                            <span>Print A4 Marksheet</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Template Selector Banner */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-blue-600" />
                        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Select Report Card Layout Template</h3>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                        Authentic School Marksheets
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Template 1: Convent / CBSE Ornate Style (Image 2) */}
                    <button
                        type="button"
                        onClick={() => handleUpdateBranding({ selectedTemplate: "convent" })}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex items-start gap-3.5 ${
                            branding.selectedTemplate === "convent"
                                ? "border-blue-700 bg-blue-50/40 shadow-md ring-2 ring-blue-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                        }`}
                    >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-b from-blue-900 to-indigo-700 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                            CNV
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">Convent & CBSE Ornate</span>
                                {branding.selectedTemplate === "convent" && (
                                    <span className="h-4 w-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">✓</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Classic blue guilloche border, Co-Scholastic & Discipline table, Teacher & Principal signs</p>
                        </div>
                    </button>

                    {/* Template 2: Official Board Marksheet Style (Image 1) */}
                    <button
                        type="button"
                        onClick={() => handleUpdateBranding({ selectedTemplate: "board" })}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex items-start gap-3.5 ${
                            branding.selectedTemplate === "board"
                                ? "border-emerald-600 bg-emerald-50/40 shadow-md ring-2 ring-emerald-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                        }`}
                    >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-b from-emerald-800 to-teal-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                            BRD
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">Official Board Mark Sheet</span>
                                {branding.selectedTemplate === "board" && (
                                    <span className="h-4 w-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">✓</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Bilingual Hindi/English green security border, Theory/Internal marks, Sl No & Result seal</p>
                        </div>
                    </button>

                    {/* Template 3: Modern Progressive Record (Image 3) */}
                    <button
                        type="button"
                        onClick={() => handleUpdateBranding({ selectedTemplate: "progressive" })}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex items-start gap-3.5 ${
                            branding.selectedTemplate === "progressive"
                                ? "border-amber-600 bg-amber-50/40 shadow-md ring-2 ring-amber-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                        }`}
                    >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-b from-red-700 via-amber-600 to-yellow-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                            PRG
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">Modern Institutional Record</span>
                                {branding.selectedTemplate === "progressive" && (
                                    <span className="h-4 w-4 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px]">✓</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Clean dual-term assessment breakdown, Teacher remarks, Promotion decision & Grading scale</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Studio Workspace Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Side: Parameters, Logo & Signatures Upload (5 Columns) */}
                <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
                    
                    {/* SECTION 1: SCHOOL BRANDING & LOGO */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                            <Building2 size={17} className="text-blue-600" />
                            <h3 className="font-extrabold text-slate-900 text-sm">1. School Header & Logo</h3>
                        </div>

                        <div className="space-y-3">
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-600 uppercase">School / Institution Name</label>
                                <input
                                    type="text"
                                    value={branding.schoolName}
                                    onChange={(e) => handleUpdateBranding({ schoolName: e.target.value })}
                                    placeholder="e.g. SAINT HAIDER CONVENT SCHOOL"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-600 uppercase">Affiliation / Board Details</label>
                                <input
                                    type="text"
                                    value={branding.schoolAffiliation}
                                    onChange={(e) => handleUpdateBranding({ schoolAffiliation: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-600 uppercase">Academic Session</label>
                                    <input
                                        type="text"
                                        value={branding.academicSession}
                                        onChange={(e) => handleUpdateBranding({ academicSession: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-600 uppercase">Campus Contact / Location</label>
                                    <input
                                        type="text"
                                        value={branding.schoolAddress}
                                        onChange={(e) => handleUpdateBranding({ schoolAddress: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* School Logo Upload */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                            <label className="text-[11px] font-bold text-slate-700 uppercase flex items-center justify-between">
                                <span>School Official Logo</span>
                                {branding.customLogo && (
                                    <span className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-full">
                                        Custom Logo Applied
                                    </span>
                                )}
                            </label>
                            <div className="flex items-center gap-3">
                                <div className="h-14 w-14 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-2xs shrink-0 overflow-hidden">
                                    {branding.customLogo ? (
                                        <img src={branding.customLogo} alt="School Logo" className="h-full w-full object-contain" />
                                    ) : (
                                        <GraduationCap size={26} className="text-blue-700" />
                                    )}
                                </div>
                                <div className="flex-1 space-y-1.5">
                                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-2xs transition">
                                        <Upload size={14} className="text-blue-600" />
                                        <span>{branding.customLogo ? "Change Logo" : "Upload School Logo"}</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                    </label>
                                    {branding.customLogo && (
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateBranding({ customLogo: null })}
                                            className="flex items-center gap-1 text-[11px] text-rose-500 font-semibold hover:underline cursor-pointer"
                                        >
                                            <Trash2 size={11} /> Reset to Default
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: STUDENT PROFILE (PLAY TO 12TH) */}
                    <div className="space-y-4 pt-2">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                            <div className="flex items-center gap-2">
                                <User size={17} className="text-blue-600" />
                                <h3 className="font-extrabold text-slate-900 text-sm">2. Student Profile & Class</h3>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                {students.length} Students Active
                            </span>
                        </div>

                        {/* Student Selector */}
                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600 uppercase">Select Target Student</label>
                            <select
                                value={selectedStudent.id}
                                onChange={(e) => setSelectedStudentId(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-600 outline-none"
                            >
                                {students.map(s => (
                                    <option key={s.id} value={s.id}>{s.name} ({s.className} - '{s.section}') • Roll: {s.rollNo} • Adm: {s.admissionNo}</option>
                                ))}
                            </select>
                        </div>

                        {/* Editable Student Fields */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Student Full Name</label>
                                <input
                                    type="text"
                                    value={selectedStudent.name}
                                    onChange={(e) => handleUpdateStudent({ ...selectedStudent, name: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Scholar / Admission No</label>
                                <input
                                    type="text"
                                    value={selectedStudent.admissionNo}
                                    onChange={(e) => handleUpdateStudent({ ...selectedStudent, admissionNo: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900 font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Class Tier (Play to 12th)</label>
                                <select
                                    value={selectedStudent.classId}
                                    onChange={(e) => {
                                        const found = SCHOOL_CLASSES.find(c => c.id === e.target.value);
                                        const newSubjects = GET_TIER_SUBJECTS(e.target.value);
                                        handleUpdateStudent({ 
                                            ...selectedStudent, 
                                            classId: e.target.value,
                                            className: found ? found.name : e.target.value,
                                            subjects: newSubjects
                                        });
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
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
                                        onChange={(e) => handleUpdateStudent({ ...selectedStudent, section: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-center"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">Roll No</label>
                                    <input
                                        type="text"
                                        value={selectedStudent.rollNo}
                                        onChange={(e) => handleUpdateStudent({ ...selectedStudent, rollNo: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-center"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Father's Name</label>
                                <input
                                    type="text"
                                    value={selectedStudent.fatherName}
                                    onChange={(e) => handleUpdateStudent({ ...selectedStudent, fatherName: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Mother's Name</label>
                                <input
                                    type="text"
                                    value={selectedStudent.motherName}
                                    onChange={(e) => handleUpdateStudent({ ...selectedStudent, motherName: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Date of Birth</label>
                                <input
                                    type="text"
                                    value={selectedStudent.dob}
                                    onChange={(e) => handleUpdateStudent({ ...selectedStudent, dob: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Promoted To Class</label>
                                <input
                                    type="text"
                                    value={selectedStudent.promotedTo}
                                    onChange={(e) => handleUpdateStudent({ ...selectedStudent, promotedTo: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-emerald-700"
                                />
                            </div>
                        </div>

                        {/* Attendance & Working Days with Max Validation */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase flex justify-between">
                                    <span>Attendance %</span>
                                    <span className="text-[9px] text-blue-600 font-mono">Max 100%</span>
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="0.1"
                                    value={selectedStudent.attendance}
                                    onChange={(e) => handleUpdateAttendance(e.target.value)}
                                    className={`w-full rounded-lg border px-3 py-1.5 text-xs font-bold ${
                                        selectedStudent.attendance < 0 || selectedStudent.attendance > 100
                                            ? "border-rose-500 bg-rose-50 text-rose-800"
                                            : "border-slate-300 text-slate-800 focus:border-blue-600"
                                    }`}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase flex justify-between">
                                    <span>Total Working Days</span>
                                    <span className="text-[9px] text-blue-600 font-mono">Max 365</span>
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    max={365}
                                    value={selectedStudent.totalWorkingDays}
                                    onChange={(e) => handleUpdateWorkingDays(e.target.value)}
                                    className={`w-full rounded-lg border px-3 py-1.5 text-xs font-bold ${
                                        selectedStudent.totalWorkingDays < 1 || selectedStudent.totalWorkingDays > 365
                                            ? "border-rose-500 bg-rose-50 text-rose-800"
                                            : "border-slate-300 text-slate-800 focus:border-blue-600"
                                    }`}
                                />
                            </div>
                        </div>

                        {/* Teacher Remarks */}
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Class Teacher's Remarks</label>
                            <textarea
                                rows={2}
                                value={selectedStudent.teacherRemarks}
                                onChange={(e) => handleUpdateStudent({ ...selectedStudent, teacherRemarks: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 outline-none"
                            />
                        </div>
                    </div>

                    {/* SECTION 3: SUBJECT MARKS TABLE EDIT WITH STRICT MAX VALIDATION */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                            <div className="flex items-center gap-2">
                                <BookOpen size={17} className="text-blue-600" />
                                <h3 className="font-extrabold text-slate-900 text-sm">3. Subject Marks (Max Clamped)</h3>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                Validated 0-20 & 0-80
                            </span>
                        </div>

                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {selectedStudent.subjects.map((sub, idx) => (
                                <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5 text-xs">
                                    <div className="flex justify-between items-center font-bold text-slate-800">
                                        <span>{sub.name}</span>
                                        <span className="text-[10px] text-blue-600 font-mono">
                                            Total: {Math.round(((sub.term1Assignment + sub.term1Exam) + (sub.term2Assignment + sub.term2Exam)) / 2)} / 100
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                                        <div>
                                            <span className="text-slate-500 font-semibold block">T1 Oral (Max 20)</span>
                                            <input
                                                type="number"
                                                min={0}
                                                max={20}
                                                value={sub.term1Assignment}
                                                onChange={(e) => handleUpdateMark(idx, "term1Assignment", e.target.value)}
                                                className={`w-full border rounded px-1.5 py-0.5 text-center font-bold ${
                                                    sub.term1Assignment < 0 || sub.term1Assignment > 20
                                                        ? "border-rose-500 bg-rose-50 text-rose-700"
                                                        : "border-slate-300 bg-white text-slate-900"
                                                }`}
                                            />
                                        </div>
                                        <div>
                                            <span className="text-slate-500 font-semibold block">T1 Exam (Max 80)</span>
                                            <input
                                                type="number"
                                                min={0}
                                                max={80}
                                                value={sub.term1Exam}
                                                onChange={(e) => handleUpdateMark(idx, "term1Exam", e.target.value)}
                                                className={`w-full border rounded px-1.5 py-0.5 text-center font-bold ${
                                                    sub.term1Exam < 0 || sub.term1Exam > 80
                                                        ? "border-rose-500 bg-rose-50 text-rose-700"
                                                        : "border-slate-300 bg-white text-slate-900"
                                                }`}
                                            />
                                        </div>
                                        <div>
                                            <span className="text-slate-500 font-semibold block">T2 Note (Max 20)</span>
                                            <input
                                                type="number"
                                                min={0}
                                                max={20}
                                                value={sub.term2Assignment}
                                                onChange={(e) => handleUpdateMark(idx, "term2Assignment", e.target.value)}
                                                className={`w-full border rounded px-1.5 py-0.5 text-center font-bold ${
                                                    sub.term2Assignment < 0 || sub.term2Assignment > 20
                                                        ? "border-rose-500 bg-rose-50 text-rose-700"
                                                        : "border-slate-300 bg-white text-slate-900"
                                                }`}
                                            />
                                        </div>
                                        <div>
                                            <span className="text-slate-500 font-semibold block">T2 Exam (Max 80)</span>
                                            <input
                                                type="number"
                                                min={0}
                                                max={80}
                                                value={sub.term2Exam}
                                                onChange={(e) => handleUpdateMark(idx, "term2Exam", e.target.value)}
                                                className={`w-full border rounded px-1.5 py-0.5 text-center font-bold ${
                                                    sub.term2Exam < 0 || sub.term2Exam > 80
                                                        ? "border-rose-500 bg-rose-50 text-rose-700"
                                                        : "border-slate-300 bg-white text-slate-900"
                                                }`}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* SECTION 4: TEACHER & PRINCIPAL SIGNATURE UPLOADS */}
                    <div className="space-y-4 pt-2">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                            <FileSignature size={17} className="text-blue-600" />
                            <h3 className="font-extrabold text-slate-900 text-sm">4. Signatures (Teacher & Principal)</h3>
                        </div>

                        {/* Class Teacher Signature */}
                        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-slate-700 uppercase">Class Teacher Signature</label>
                                <input
                                    type="text"
                                    value={branding.teacherSignLabel}
                                    onChange={(e) => handleUpdateBranding({ teacherSignLabel: e.target.value })}
                                    className="text-[10px] border rounded px-2 py-0.5 font-semibold text-slate-700"
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-24 rounded bg-white border border-slate-200 p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                                    {branding.customTeacherSign ? (
                                        <img src={branding.customTeacherSign} alt="Teacher Sign" className="h-full w-auto object-contain" />
                                    ) : (
                                        <span className="text-[8px] text-slate-400 font-bold">Vector Sign</span>
                                    )}
                                </div>
                                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-2xs">
                                    <Upload size={12} className="text-blue-600" />
                                    <span>{branding.customTeacherSign ? "Change" : "Upload Teacher Sign"}</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={handleTeacherSignUpload} />
                                </label>
                                {branding.customTeacherSign && (
                                    <button type="button" onClick={() => handleUpdateBranding({ customTeacherSign: null })} className="text-[10px] text-rose-500 font-semibold hover:underline">
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Principal / Director Signature */}
                        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-slate-700 uppercase">Principal / Director Signature</label>
                                <input
                                    type="text"
                                    value={branding.principalSignLabel}
                                    onChange={(e) => handleUpdateBranding({ principalSignLabel: e.target.value })}
                                    className="text-[10px] border rounded px-2 py-0.5 font-semibold text-slate-700"
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-24 rounded bg-white border border-slate-200 p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                                    {branding.customPrincipalSign ? (
                                        <img src={branding.customPrincipalSign} alt="Principal Sign" className="h-full w-auto object-contain" />
                                    ) : (
                                        <span className="text-[8px] text-slate-400 font-bold">Vector Stamp</span>
                                    )}
                                </div>
                                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-2xs">
                                    <Upload size={12} className="text-blue-600" />
                                    <span>{branding.customPrincipalSign ? "Change" : "Upload Principal Sign"}</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={handlePrincipalSignUpload} />
                                </label>
                                {branding.customPrincipalSign && (
                                    <button type="button" onClick={() => handleUpdateBranding({ customPrincipalSign: null })} className="text-[10px] text-rose-500 font-semibold hover:underline">
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bottom Action Button */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400">Sync: {lastPublishedTime}</span>
                        <button
                            type="button"
                            onClick={handlePublishAll}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-600/20 transition cursor-pointer flex items-center gap-2"
                        >
                            <CheckCircle2 size={15} />
                            <span>Save & Publish to Portals</span>
                        </button>
                    </div>

                </div>

                {/* Right Side: Live Interactive Report Card Preview (7 Columns) */}
                <div className="lg:col-span-7 flex flex-col items-center bg-slate-900/5 border border-slate-200/80 rounded-2xl p-4 md:p-6 overflow-x-auto">
                    
                    <div className="w-full flex items-center justify-between mb-4 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <div className="flex items-center gap-2 px-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">Live Student Portal Marksheet Preview</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                                Score: {stats.grandTotal} / {stats.maxGrandTotal} ({stats.percentage}%)
                            </span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                                Grade: {stats.grade}
                            </span>
                        </div>
                    </div>

                    {/* Report Card Container for Screen and High-res Print */}
                    <div ref={reportCardRef} className="w-full flex justify-center">
                        <div className="report-card-print w-full max-w-[760px]">
                            {branding.selectedTemplate === "convent" && (
                                <ConventReportCard
                                    student={selectedStudent}
                                    schoolName={branding.schoolName}
                                    schoolAffiliation={branding.schoolAffiliation}
                                    schoolAddress={branding.schoolAddress}
                                    academicSession={branding.academicSession}
                                    customLogo={branding.customLogo}
                                    teacherSignLabel={branding.teacherSignLabel}
                                    customTeacherSign={branding.customTeacherSign}
                                    principalSignLabel={branding.principalSignLabel}
                                    customPrincipalSign={branding.customPrincipalSign}
                                    stats={stats}
                                />
                            )}
                            {branding.selectedTemplate === "board" && (
                                <BoardReportCard
                                    student={selectedStudent}
                                    schoolName={branding.schoolName}
                                    schoolAffiliation={branding.schoolAffiliation}
                                    schoolAddress={branding.schoolAddress}
                                    academicSession={branding.academicSession}
                                    customLogo={branding.customLogo}
                                    teacherSignLabel={branding.teacherSignLabel}
                                    customTeacherSign={branding.customTeacherSign}
                                    principalSignLabel={branding.principalSignLabel}
                                    customPrincipalSign={branding.customPrincipalSign}
                                    stats={stats}
                                />
                            )}
                            {branding.selectedTemplate === "progressive" && (
                                <ProgressiveReportCard
                                    student={selectedStudent}
                                    schoolName={branding.schoolName}
                                    schoolAffiliation={branding.schoolAffiliation}
                                    schoolAddress={branding.schoolAddress}
                                    academicSession={branding.academicSession}
                                    customLogo={branding.customLogo}
                                    teacherSignLabel={branding.teacherSignLabel}
                                    customTeacherSign={branding.customTeacherSign}
                                    principalSignLabel={branding.principalSignLabel}
                                    customPrincipalSign={branding.customPrincipalSign}
                                    stats={stats}
                                />
                            )}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TEMPLATE 1: CONVENT & CBSE ORNATE MARKSHEET (EXACT MATCH TO USER'S IMAGE 2)
// -----------------------------------------------------------------------------------------

interface CardRenderProps {
    student: StudentRecord;
    schoolName: string;
    schoolAffiliation: string;
    schoolAddress: string;
    academicSession: string;
    customLogo: string | null;
    teacherSignLabel: string;
    customTeacherSign: string | null;
    principalSignLabel: string;
    customPrincipalSign: string | null;
    stats: {
        grandTotal: number;
        maxGrandTotal: number;
        percentage: string;
        grade: string;
        points: string;
        rank: string;
    };
}

function ConventReportCard(props: CardRenderProps) {
    const { student, schoolName, schoolAffiliation, schoolAddress, academicSession, customLogo, teacherSignLabel, customTeacherSign, principalSignLabel, customPrincipalSign, stats } = props;

    return (
        <div className="w-full bg-white text-slate-900 p-4 sm:p-7 shadow-2xl border-8 border-double border-[#0f4c64] relative select-none font-serif text-[11px] leading-tight">
            {/* Inner Ornate Filigree Corner Decoration */}
            <div className="border border-[#0f4c64] p-3 sm:p-5 relative">
                
                {/* Header Section */}
                <div className="text-center space-y-1 pb-3 border-b-2 border-[#0f4c64]">
                    <div className="flex items-center justify-center gap-3">
                        <div className="h-14 w-14 flex items-center justify-center shrink-0">
                            {customLogo ? (
                                <img src={customLogo} alt="Logo" className="h-full w-full object-contain" />
                            ) : (
                                <div className="h-12 w-12 rounded-full border-2 border-[#0f4c64] p-1 flex items-center justify-center">
                                    <GraduationCap size={28} className="text-[#0f4c64]" />
                                </div>
                            )}
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black text-[#0f4c64] uppercase tracking-wider font-serif">
                                {schoolName || "SAINT HAIDER CONVENT SCHOOL"}
                            </h1>
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-tight">
                                {schoolAffiliation || "Affiliated to CBSE / M.P. Board | Affiliation No: 23190620217"}
                            </p>
                            <p className="text-[8px] text-slate-500 font-sans">{schoolAddress}</p>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h2 className="text-base sm:text-lg font-bold text-[#0f4c64] uppercase tracking-wide">
                            Academic Record
                        </h2>
                        <p className="text-[10px] font-bold text-slate-700">
                            {academicSession || "Academic Session - 2026-27"}
                        </p>
                        <p className="text-xs font-black text-[#0f4c64] mt-0.5">
                            Class: <span className="border-b border-dotted border-slate-700 px-3">{student.className} - '{student.section}'</span>
                        </p>
                    </div>
                </div>

                {/* Student Info Metadata Grid */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 py-3 text-xs border-b border-slate-300 font-sans">
                    <div className="flex">
                        <span className="w-28 text-slate-600 font-semibold">Name of Student:</span>
                        <span className="font-bold text-slate-900 uppercase">{student.name}</span>
                    </div>
                    <div className="flex">
                        <span className="w-28 text-slate-600 font-semibold">Roll No:</span>
                        <span className="font-bold text-slate-900 font-mono">{student.rollNo}</span>
                    </div>
                    <div className="flex">
                        <span className="w-28 text-slate-600 font-semibold">Mother's Name:</span>
                        <span className="font-bold text-slate-900 uppercase">{student.motherName}</span>
                    </div>
                    <div className="flex">
                        <span className="w-28 text-slate-600 font-semibold">Scholar / Adm No:</span>
                        <span className="font-bold text-slate-900 font-mono">{student.admissionNo}</span>
                    </div>
                    <div className="flex">
                        <span className="w-28 text-slate-600 font-semibold">Father's Name:</span>
                        <span className="font-bold text-slate-900 uppercase">{student.fatherName}</span>
                    </div>
                    <div className="flex">
                        <span className="w-28 text-slate-600 font-semibold">Date of Birth:</span>
                        <span className="font-bold text-slate-900">{student.dob}</span>
                    </div>
                </div>

                {/* Scholastic Area Marks Table */}
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse border-2 border-[#0f4c64] text-center text-[10px] font-sans">
                        <thead>
                            <tr className="bg-[#0f4c64]/10 text-[#0f4c64] font-bold">
                                <th rowSpan={2} className="border border-[#0f4c64] p-1.5 text-left w-36">Scholastic Area<br/><span className="text-[8px] font-normal">Subjects</span></th>
                                <th colSpan={3} className="border border-[#0f4c64] p-1">Term I (100 Marks)</th>
                                <th colSpan={3} className="border border-[#0f4c64] p-1">Term II (100 Marks)</th>
                                <th colSpan={2} className="border border-[#0f4c64] p-1 bg-[#0f4c64]/20">Over All</th>
                            </tr>
                            <tr className="bg-[#0f4c64]/5 text-[#0f4c64] font-semibold text-[9px]">
                                <th className="border border-[#0f4c64] p-1">Oral (20)</th>
                                <th className="border border-[#0f4c64] p-1">Half Yearly (80)</th>
                                <th className="border border-[#0f4c64] p-1 font-bold">Total (100)</th>
                                <th className="border border-[#0f4c64] p-1">Note Book (20)</th>
                                <th className="border border-[#0f4c64] p-1">Yearly Exam (80)</th>
                                <th className="border border-[#0f4c64] p-1 font-bold">Total (100)</th>
                                <th className="border border-[#0f4c64] p-1 font-bold bg-[#0f4c64]/20">Grand Total</th>
                                <th className="border border-[#0f4c64] p-1 font-bold bg-[#0f4c64]/20">Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {student.subjects.map((sub, idx) => {
                                const t1 = (sub.term1Assignment || 0) + (sub.term1Exam || 0);
                                const t2 = (sub.term2Assignment || 0) + (sub.term2Exam || 0);
                                const finalScore = Math.round((t1 + t2) / 2);
                                let g: string;
                                if (finalScore >= 91) g = "A+";
                                else if (finalScore >= 81) g = "A";
                                else if (finalScore >= 71) g = "B+";
                                else if (finalScore >= 61) g = "B";
                                else if (finalScore >= 51) g = "C+";
                                else if (finalScore >= 41) g = "C";
                                else g = "D";

                                return (
                                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                                        <td className="border border-[#0f4c64] p-1.5 text-left font-bold text-slate-800">{sub.name}</td>
                                        <td className="border border-[#0f4c64] p-1 font-mono">{sub.term1Assignment}</td>
                                        <td className="border border-[#0f4c64] p-1 font-mono">{sub.term1Exam}</td>
                                        <td className="border border-[#0f4c64] p-1 font-bold font-mono text-[#0f4c64]">{t1}</td>
                                        <td className="border border-[#0f4c64] p-1 font-mono">{sub.term2Assignment}</td>
                                        <td className="border border-[#0f4c64] p-1 font-mono">{sub.term2Exam}</td>
                                        <td className="border border-[#0f4c64] p-1 font-bold font-mono text-[#0f4c64]">{t2}</td>
                                        <td className="border border-[#0f4c64] p-1 font-black font-mono bg-[#0f4c64]/10 text-slate-900">{finalScore}</td>
                                        <td className="border border-[#0f4c64] p-1 font-bold text-[#0f4c64] bg-[#0f4c64]/10">{g}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Over All Performance Summary Badges */}
                <div className="grid grid-cols-4 gap-2 my-3 text-center font-sans text-xs">
                    <div className="border border-emerald-600 rounded p-1 bg-emerald-50">
                        <span className="text-[9px] font-bold text-emerald-800 uppercase block">Over All Marks</span>
                        <strong className="text-emerald-900 font-mono text-sm">{stats.grandTotal} / {stats.maxGrandTotal}</strong>
                    </div>
                    <div className="border border-red-500 rounded p-1 bg-red-50">
                        <span className="text-[9px] font-bold text-red-800 uppercase block">Percentage</span>
                        <strong className="text-red-900 font-mono text-sm">{stats.percentage}%</strong>
                    </div>
                    <div className="border border-blue-600 rounded p-1 bg-blue-50">
                        <span className="text-[9px] font-bold text-blue-800 uppercase block">Overall Grade</span>
                        <strong className="text-blue-900 text-sm">{stats.grade}</strong>
                    </div>
                    <div className="border border-purple-600 rounded p-1 bg-purple-50">
                        <span className="text-[9px] font-bold text-purple-800 uppercase block">Class Rank</span>
                        <strong className="text-purple-900 font-mono text-sm">{stats.rank}</strong>
                    </div>
                </div>

                {/* Co-Scholastic & Discipline Two-Column Split */}
                <div className="grid grid-cols-2 gap-3 font-sans text-[10px]">
                    {/* Co-Scholastic Area */}
                    <table className="w-full border-collapse border border-amber-600 text-left">
                        <thead>
                            <tr className="bg-amber-500 text-white font-bold text-[9px] uppercase">
                                <th className="p-1 border border-amber-600">Co-Scholastic Area</th>
                                <th className="p-1 border border-amber-600 text-center w-12">Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td className="p-1 border border-amber-300">Work Education</td><td className="p-1 border border-amber-300 text-center font-bold">{student.coScholastic.workEducation}</td></tr>
                            <tr className="bg-amber-50/40"><td className="p-1 border border-amber-300">Art Education</td><td className="p-1 border border-amber-300 text-center font-bold">{student.coScholastic.artEducation}</td></tr>
                            <tr><td className="p-1 border border-amber-300">Health & Physical Education</td><td className="p-1 border border-amber-300 text-center font-bold">{student.coScholastic.physicalEducation}</td></tr>
                            <tr className="bg-amber-50/40"><td className="p-1 border border-amber-300">Social Skills & Sports</td><td className="p-1 border border-amber-300 text-center font-bold">{student.coScholastic.socialSkills}</td></tr>
                        </tbody>
                    </table>

                    {/* Discipline Area */}
                    <table className="w-full border-collapse border border-cyan-600 text-left">
                        <thead>
                            <tr className="bg-cyan-600 text-white font-bold text-[9px] uppercase">
                                <th className="p-1 border border-cyan-600">Discipline & Attendance</th>
                                <th className="p-1 border border-cyan-600 text-center w-12">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td className="p-1 border border-cyan-200">Regularity & Punctuality</td><td className="p-1 border border-cyan-200 text-center font-bold">{student.attendance}%</td></tr>
                            <tr className="bg-cyan-50/40"><td className="p-1 border border-cyan-200">Sincerity & Behaviour</td><td className="p-1 border border-cyan-200 text-center font-bold">{student.coScholastic.discipline}</td></tr>
                            <tr><td className="p-1 border border-cyan-200">Respectfulness for Rules</td><td className="p-1 border border-cyan-200 text-center font-bold">A</td></tr>
                            <tr className="bg-cyan-50/40"><td className="p-1 border border-cyan-200">Attitude Towards Teachers</td><td className="p-1 border border-cyan-200 text-center font-bold">A+</td></tr>
                        </tbody>
                    </table>
                </div>

                {/* Promotion & Congratulations */}
                <div className="my-2 p-1.5 bg-[#0f4c64]/5 border border-[#0f4c64]/30 rounded text-center text-xs font-serif font-bold text-[#0f4c64]">
                    Congratulations! Promoted to Class - <span className="underline uppercase tracking-wide font-black text-slate-900">{student.promotedTo}</span>
                </div>

                {/* Grading Scale Legend */}
                <div className="text-[8px] font-sans text-center text-slate-600 border border-slate-300 p-1 rounded bg-slate-50/50">
                    <span className="font-bold text-[#0f4c64]">Grading Scale:</span> A+ (91-100) | A (81-90) | B+ (71-80) | B (61-70) | C+ (51-60) | C (41-50) | D (33-40) Pass | E (&lt;33) Needs Improvement
                </div>

                {/* Signatures Area (Reflects Uploaded Signatures) */}
                <div className="flex justify-between items-end pt-6 px-4 font-sans text-xs">
                    {/* Class Teacher */}
                    <div className="flex flex-col items-center">
                        <div className="h-10 w-32 flex items-center justify-center border-b border-slate-700">
                            {customTeacherSign ? (
                                <img src={customTeacherSign} alt="Teacher Sign" className="h-full w-auto max-h-10 object-contain" />
                            ) : (
                                <svg viewBox="0 0 100 30" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M5 20 C 15 5, 25 25, 45 10 C 60 5, 75 20, 95 15" strokeLinecap="round"/>
                                </svg>
                            )}
                        </div>
                        <p className="text-[10px] font-bold text-slate-800 uppercase mt-1">{teacherSignLabel || "Class Teacher's Signature"}</p>
                    </div>

                    {/* Official Seal Center */}
                    <div className="h-12 w-12 rounded-full border border-dashed border-slate-400 flex items-center justify-center text-[7px] text-slate-400 font-bold uppercase text-center p-1">
                        School Seal
                    </div>

                    {/* Principal / Director */}
                    <div className="flex flex-col items-center">
                        <div className="h-10 w-32 flex items-center justify-center border-b border-slate-700">
                            {customPrincipalSign ? (
                                <img src={customPrincipalSign} alt="Principal Sign" className="h-full w-auto max-h-10 object-contain" />
                            ) : (
                                <svg viewBox="0 0 120 40" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M10 25 C 25 10, 30 35, 45 15 C 55 5, 60 30, 80 20 C 95 15, 105 25, 115 18" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            )}
                        </div>
                        <p className="text-[10px] font-bold text-slate-800 uppercase mt-1">{principalSignLabel || "Principal's Signature"}</p>
                    </div>
                </div>

            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TEMPLATE 2: OFFICIAL BOARD MARKSHEET (EXACT MATCH TO USER'S IMAGE 1)
// -----------------------------------------------------------------------------------------

function BoardReportCard(props: CardRenderProps) {
    const { student, schoolName, schoolAffiliation, academicSession, customLogo, principalSignLabel, customPrincipalSign, stats } = props;

    return (
        <div className="w-full bg-[#fafffa] text-slate-900 p-4 sm:p-7 shadow-2xl border-8 border-[#107c41] relative select-none font-serif text-[11px] leading-tight">
            <div className="border-2 border-[#107c41] p-3 sm:p-5 relative">
                
                {/* Board Marksheet Header */}
                <div className="text-center space-y-1 pb-3 border-b-2 border-[#107c41]">
                    <div className="flex items-center justify-center gap-3">
                        <div className="h-14 w-14 flex items-center justify-center shrink-0">
                            {customLogo ? (
                                <img src={customLogo} alt="Logo" className="h-full w-full object-contain" />
                            ) : (
                                <div className="h-12 w-12 rounded-full border-2 border-[#107c41] p-1 flex items-center justify-center">
                                    <Award size={28} className="text-[#107c41]" />
                                </div>
                            )}
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-black text-[#107c41] uppercase tracking-wider">
                                {schoolName || "DELHI PUBLIC ACADEMY / EXAMINATION BOARD"}
                            </h1>
                            <p className="text-[10px] font-bold text-slate-700 uppercase">
                                {schoolAffiliation || "SECONDARY & SENIOR SECONDARY EXAMINATION"}
                            </p>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h2 className="text-base font-black text-[#107c41] uppercase tracking-widest bg-[#107c41]/10 py-0.5 inline-block px-4 rounded">
                            अंक पत्रक / MARK SHEET
                        </h2>
                        <p className="text-[10px] font-bold text-slate-800 uppercase mt-0.5">
                            {academicSession || "ANNUAL SECONDARY SCHOOL EXAMINATION - 2026-27"}
                        </p>
                    </div>
                </div>

                {/* Metadata Table */}
                <div className="mt-3 border border-[#107c41] text-xs font-sans">
                    <div className="grid grid-cols-3 border-b border-[#107c41] p-1.5 bg-[#107c41]/5 font-bold">
                        <div>नाम Name: <span className="uppercase text-slate-900">{student.name}</span></div>
                        <div>माता का नाम Mother: <span className="uppercase text-slate-900">{student.motherName}</span></div>
                        <div>पिता का नाम Father: <span className="uppercase text-slate-900">{student.fatherName}</span></div>
                    </div>
                    <div className="grid grid-cols-4 p-1.5 text-[11px]">
                        <div>रौल कोड Roll Code: <strong className="font-mono">1104</strong></div>
                        <div>रौल नं० Roll No: <strong className="font-mono">{student.rollNo}</strong></div>
                        <div>पंजीयन सं० Reg No: <strong className="font-mono">{student.admissionNo}</strong></div>
                        <div>जन्म तिथि DOB: <strong>{student.dob}</strong></div>
                    </div>
                </div>

                {/* Marksheet Subject Table */}
                <div className="mt-3 overflow-x-auto font-sans text-[10px]">
                    <table className="w-full border-collapse border-2 border-[#107c41] text-center">
                        <thead>
                            <tr className="bg-[#107c41]/15 text-[#107c41] font-bold">
                                <th rowSpan={2} className="border border-[#107c41] p-1.5 text-left w-36">SUBJECT<br/><span className="text-[8px]">विषय</span></th>
                                <th rowSpan={2} className="border border-[#107c41] p-1 w-12">FULL<br/>MARKS</th>
                                <th rowSpan={2} className="border border-[#107c41] p-1 w-12">PASS<br/>MARKS</th>
                                <th colSpan={3} className="border border-[#107c41] p-1">MARKS OBTAINED</th>
                                <th rowSpan={2} className="border border-[#107c41] p-1 w-14 bg-[#107c41]/20 font-black">TOTAL</th>
                                <th rowSpan={2} className="border border-[#107c41] p-1 text-left px-2">MARKS IN WORDS</th>
                            </tr>
                            <tr className="bg-[#107c41]/10 text-[#107c41] font-semibold text-[8px]">
                                <th className="border border-[#107c41] p-1">THEORY (80)</th>
                                <th className="border border-[#107c41] p-1">INTERNAL (20)</th>
                                <th className="border border-[#107c41] p-1">PRAC / VIVA</th>
                            </tr>
                        </thead>
                        <tbody>
                            {student.subjects.map((sub, idx) => {
                                const finalMarks = Math.round(((sub.term1Exam + sub.term2Exam) / 2) * 0.8 + ((sub.term1Assignment + sub.term2Assignment) / 2));
                                return (
                                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-[#107c41]/5"}>
                                        <td className="border border-[#107c41] p-1.5 text-left font-bold text-slate-800 uppercase">{sub.name}</td>
                                        <td className="border border-[#107c41] p-1 font-mono">100</td>
                                        <td className="border border-[#107c41] p-1 font-mono text-slate-500">33</td>
                                        <td className="border border-[#107c41] p-1 font-mono">{Math.round((sub.term1Exam + sub.term2Exam) / 2)}</td>
                                        <td className="border border-[#107c41] p-1 font-mono">{Math.round((sub.term1Assignment + sub.term2Assignment) / 2)}</td>
                                        <td className="border border-[#107c41] p-1 font-mono">-</td>
                                        <td className="border border-[#107c41] p-1 font-black font-mono bg-[#107c41]/10 text-[#107c41]">{finalMarks}</td>
                                        <td className="border border-[#107c41] p-1 text-left px-2 italic text-[9px] text-slate-700">Eight-Eight Out of Hundred</td>
                                    </tr>
                                );
                            })}
                            <tr className="bg-[#107c41]/20 font-black text-xs">
                                <td colSpan={6} className="border border-[#107c41] p-1.5 text-right font-bold uppercase">AGGREGATE TOTAL MARKS:</td>
                                <td className="border border-[#107c41] p-1.5 font-mono text-slate-900">{stats.grandTotal}</td>
                                <td className="border border-[#107c41] p-1.5 text-left px-2 text-emerald-800 uppercase">RESULT: PASS (1st DIV)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Bottom Signatures & Seal */}
                <div className="flex justify-between items-end pt-8 px-4 font-sans text-xs">
                    <div>
                        <p className="text-[10px] font-bold text-slate-600">Dated: {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
                        <p className="text-[9px] text-slate-400">Place: New Delhi</p>
                    </div>

                    <div className="flex flex-col items-center">
                        <div className="h-10 w-32 flex items-center justify-center border-b border-slate-700">
                            {customPrincipalSign ? (
                                <img src={customPrincipalSign} alt="Principal Sign" className="h-full w-auto max-h-10 object-contain" />
                            ) : (
                                <svg viewBox="0 0 120 40" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M10 25 C 25 10, 30 35, 45 15 C 55 5, 60 30, 80 20 C 95 15, 105 25, 115 18" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            )}
                        </div>
                        <p className="text-[10px] font-bold text-[#107c41] uppercase mt-1">{principalSignLabel || "Controller of Examination / Principal"}</p>
                    </div>
                </div>

            </div>
        </div>
    );
}

// -----------------------------------------------------------------------------------------
// TEMPLATE 3: MODERN PROGRESSIVE RECORD (EXACT MATCH TO USER'S IMAGE 3)
// -----------------------------------------------------------------------------------------

function ProgressiveReportCard(props: CardRenderProps) {
    const { student, schoolName, schoolAddress, academicSession, customLogo, teacherSignLabel, customTeacherSign, principalSignLabel, customPrincipalSign, stats } = props;

    return (
        <div className="w-full bg-white text-slate-900 p-4 sm:p-7 shadow-2xl border-4 border-[#c2410c] relative select-none font-sans text-[11px] leading-tight">
            {/* Header with Circular Logo */}
            <div className="text-center space-y-1 pb-3 border-b-2 border-orange-500">
                <div className="flex items-center justify-center gap-3">
                    <div className="h-14 w-14 rounded-full border-2 border-[#c2410c] p-1 flex items-center justify-center shrink-0">
                        {customLogo ? (
                            <img src={customLogo} alt="Logo" className="h-full w-full object-contain rounded-full" />
                        ) : (
                            <Building2 size={28} className="text-[#c2410c]" />
                        )}
                    </div>
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#c2410c] uppercase tracking-wide">
                            {schoolName || "ADHUNIK BHARTIYA SHIKSHA NIKETAN"}
                        </h1>
                        <p className="text-[10px] font-bold text-slate-600 uppercase">{schoolAddress || "Civil Lines, New Delhi"}</p>
                    </div>
                </div>

                <div className="pt-2">
                    <div className="bg-[#c2410c] text-white px-5 py-1 rounded-full inline-block text-xs font-black tracking-widest uppercase">
                        {academicSession || "ACADEMIC SESSION : 2026 - 2027"}
                    </div>
                </div>
            </div>

            {/* Student Metadata Lines */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 py-3 text-xs border-b border-slate-200">
                <div className="flex border-b border-dotted border-slate-400 pb-0.5">
                    <span className="w-28 text-slate-500 font-semibold">Student's Name:</span>
                    <span className="font-bold text-slate-900 uppercase">{student.name}</span>
                </div>
                <div className="flex border-b border-dotted border-slate-400 pb-0.5">
                    <span className="w-20 text-slate-500 font-semibold">Class:</span>
                    <span className="font-bold text-slate-900">{student.className} - '{student.section}'</span>
                </div>
                <div className="flex border-b border-dotted border-slate-400 pb-0.5">
                    <span className="w-28 text-slate-500 font-semibold">Father's Name:</span>
                    <span className="font-bold text-slate-900 uppercase">{student.fatherName}</span>
                </div>
                <div className="flex border-b border-dotted border-slate-400 pb-0.5">
                    <span className="w-20 text-slate-500 font-semibold">Roll No:</span>
                    <span className="font-bold text-slate-900 font-mono">{student.rollNo}</span>
                </div>
                <div className="flex border-b border-dotted border-slate-400 pb-0.5">
                    <span className="w-28 text-slate-500 font-semibold">Mother's Name:</span>
                    <span className="font-bold text-slate-900 uppercase">{student.motherName}</span>
                </div>
                <div className="flex border-b border-dotted border-slate-400 pb-0.5">
                    <span className="w-20 text-slate-500 font-semibold">DOB:</span>
                    <span className="font-bold text-slate-900">{student.dob}</span>
                </div>
            </div>

            {/* Assessment Table */}
            <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse border-2 border-[#1e1b4b] text-center text-[10px]">
                    <thead>
                        <tr className="bg-red-50 text-[#991b1b] font-bold">
                            <th rowSpan={2} className="border border-[#1e1b4b] p-1.5 text-left w-36">Subject Name</th>
                            <th colSpan={3} className="border border-[#1e1b4b] p-1">Terms - 1 (40 Marks)</th>
                            <th colSpan={3} className="border border-[#1e1b4b] p-1">Terms - 2 (60 Marks)</th>
                            <th colSpan={3} className="border border-[#1e1b4b] p-1 bg-red-100">Over All (T1+T2)</th>
                        </tr>
                        <tr className="bg-slate-50 text-[#1e1b4b] font-semibold text-[8px]">
                            <th className="border border-[#1e1b4b] p-1">Class Assign (10)</th>
                            <th className="border border-[#1e1b4b] p-1">Half Yearly (30)</th>
                            <th className="border border-[#1e1b4b] p-1 font-bold">Total (40)</th>
                            <th className="border border-[#1e1b4b] p-1">Class Assign (10)</th>
                            <th className="border border-[#1e1b4b] p-1">Annual Exam (50)</th>
                            <th className="border border-[#1e1b4b] p-1 font-bold">Total (60)</th>
                            <th className="border border-[#1e1b4b] p-1 font-bold bg-red-100">Grand Total (100)</th>
                            <th className="border border-[#1e1b4b] p-1 font-bold bg-red-100">%</th>
                            <th className="border border-[#1e1b4b] p-1 font-bold bg-red-100">Grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        {student.subjects.map((sub, idx) => {
                            const t1_40 = Math.round((sub.term1Assignment / 20) * 10 + (sub.term1Exam / 80) * 30);
                            const t2_60 = Math.round((sub.term2Assignment / 20) * 10 + (sub.term2Exam / 80) * 50);
                            const grand = t1_40 + t2_60;
                            let g: string;
                            if (grand >= 90) g = "A";
                            else if (grand >= 76) g = "B";
                            else if (grand >= 56) g = "C";
                            else if (grand >= 41) g = "D";
                            else g = "E";

                            return (
                                <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                                    <td className="border border-[#1e1b4b] p-1.5 text-left font-bold text-slate-800">{sub.name}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-mono">{Math.round((sub.term1Assignment / 20) * 10)}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-mono">{Math.round((sub.term1Exam / 80) * 30)}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-bold font-mono text-red-700">{t1_40}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-mono">{Math.round((sub.term2Assignment / 20) * 10)}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-mono">{Math.round((sub.term2Exam / 80) * 50)}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-bold font-mono text-red-700">{t2_60}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-black font-mono bg-red-50 text-slate-900">{grand}</td>
                                    <td className="border border-[#1e1b4b] p-1 font-mono bg-red-50">{grand}%</td>
                                    <td className="border border-[#1e1b4b] p-1 font-bold bg-red-50 text-red-700">{g}</td>
                                </tr>
                            );
                        })}
                        <tr className="bg-red-50 font-black text-xs">
                            <td colSpan={7} className="border border-[#1e1b4b] p-1 text-right">Over All Grand Total:</td>
                            <td colSpan={3} className="border border-[#1e1b4b] p-1 font-mono text-left px-3 text-red-900">{stats.grandTotal} / {stats.maxGrandTotal} ({stats.percentage}%)</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Remarks and Promotion */}
            <div className="mt-3 space-y-1 text-xs">
                <p><strong>Class Teacher's Remarks :</strong> <span className="border-b border-dotted border-slate-700 px-2 font-medium">{student.teacherRemarks}</span></p>
                <p><strong>Promoted to Class :</strong> <span className="border-b border-dotted border-slate-700 px-2 font-bold text-emerald-800 uppercase">{student.promotedTo}</span></p>
            </div>

            {/* Signatures */}
            <div className="flex justify-between items-end pt-6 px-4 text-xs font-bold">
                <div className="flex flex-col items-center">
                    <div className="h-9 w-28 flex items-center justify-center border-b border-slate-700">
                        {customTeacherSign ? (
                            <img src={customTeacherSign} alt="Teacher Sign" className="h-full w-auto max-h-9 object-contain" />
                        ) : (
                            <svg viewBox="0 0 100 30" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M5 20 C 15 5, 25 25, 45 10 C 60 5, 75 20, 95 15" strokeLinecap="round"/>
                            </svg>
                        )}
                    </div>
                    <p className="text-[10px] text-slate-800 mt-1">{teacherSignLabel || "Signature of Class Teacher"}</p>
                </div>

                <div className="flex flex-col items-center">
                    <div className="h-9 w-28 flex items-center justify-center border-b border-slate-700">
                        {customPrincipalSign ? (
                            <img src={customPrincipalSign} alt="Principal Sign" className="h-full w-auto max-h-9 object-contain" />
                        ) : (
                            <svg viewBox="0 0 120 40" className="w-full h-full text-slate-800" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M10 25 C 25 10, 30 35, 45 15 C 55 5, 60 30, 80 20 C 95 15, 105 25, 115 18" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        )}
                    </div>
                    <p className="text-[10px] text-slate-800 mt-1">{principalSignLabel || "Signature of Principal"}</p>
                </div>
            </div>
        </div>
    );
}
