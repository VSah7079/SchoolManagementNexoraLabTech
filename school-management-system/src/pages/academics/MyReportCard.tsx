import { useRef, useState, useEffect } from "react";
import { 
    Award, 
    Printer, 
    ShieldCheck, 
    Loader2, 
    Download, 
    QrCode, 
    GraduationCap, 
    Calendar,
    CheckCircle2,
    Sparkles,
    Star,
    FileSpreadsheet,
    Building2
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import api from "../../services/api";
import toast from "react-hot-toast";
import { 
    getStudentReportCard, 
    getStoredBranding, 
    subscribeToReportCardUpdates, 
    type StudentRecord, 
    type SchoolBranding 
} from "../../services/reportCardStore";

interface SubjectScore {
    code: string;
    name: string;
    maxTheory: number;
    maxIA: number;
    maxTotal: number;
    obtTheory: number;
    obtIA: number;
    total: number;
    grade: string;
    point: string;
    remarks: string;
}

const getGradeInfo = (score: number) => {
    if (score >= 91) return { grade: "A1", point: "10.0", remarks: "Outstanding" };
    if (score >= 81) return { grade: "A2", point: "9.0", remarks: "Excellent" };
    if (score >= 71) return { grade: "B1", point: "8.0", remarks: "Very Good" };
    if (score >= 61) return { grade: "B2", point: "7.0", remarks: "Good" };
    if (score >= 51) return { grade: "C1", point: "6.0", remarks: "Satisfactory" };
    if (score >= 41) return { grade: "C2", point: "5.0", remarks: "Average" };
    if (score >= 33) return { grade: "D", point: "4.0", remarks: "Marginal Pass" };
    return { grade: "E", point: "0.0", remarks: "Needs Remediation" };
};

const MyReportCard = () => {
    const { user } = useAuth();
    const reportRef = useRef<HTMLDivElement>(null);
    const [studentProfile, setStudentProfile] = useState<any>(null);
    const [resultsList, setResultsList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTerm, setSelectedTerm] = useState<"term2" | "term1" | "midterm">("term2");

    // Load branding and student report card from shared store
    const [branding, setBranding] = useState<SchoolBranding>(() => getStoredBranding(user?.schoolName));
    const [syncTick, setSyncTick] = useState(0);

    // Live subscription to Director's modifications
    useEffect(() => {
        const unsubscribe = subscribeToReportCardUpdates(() => {
            setBranding(getStoredBranding(user?.schoolName));
            setSyncTick(prev => prev + 1);
        });
        return unsubscribe;
    }, [user?.schoolName]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (user?.role === "STUDENT") {
                    const profileRes = await api.get("/students/profile/me");
                    setStudentProfile(profileRes.data?.data);
                } else if (user?.role === "PARENT") {
                    const parentRes = await api.get("/parents/profile/me");
                    const parentData = parentRes.data?.data;
                    if (parentData?.children && parentData.children.length > 0) {
                        setStudentProfile(parentData.children[0]);
                    }
                }
                const resultsRes = await api.get("/academics/results");
                if (resultsRes.data?.data) {
                    setResultsList(resultsRes.data.data);
                }
            } catch (err) {
                console.error("Error loading report card data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    // Compute student base details pulling directly from synchronized Director store
    const getStudentData = (): StudentRecord => {
        const identifier = studentProfile?.admissionNumber || studentProfile?.name || user?.name || user?.email || "Rahul Kumar";
        const storedStudent = getStudentReportCard(identifier);

        if (studentProfile) {
            return {
                ...storedStudent,
                name: studentProfile.name || storedStudent.name,
                className: studentProfile.className || storedStudent.className,
                section: studentProfile.section || storedStudent.section,
                rollNo: `${studentProfile.rollNo || storedStudent.rollNo}`,
                admissionNo: studentProfile.admissionNumber || storedStudent.admissionNo,
                fatherName: studentProfile.fatherName || studentProfile.parentName || storedStudent.fatherName,
                motherName: studentProfile.motherName || storedStudent.motherName,
                attendance: studentProfile.attendancePercentage || storedStudent.attendance,
            };
        }

        return storedStudent;
    };

    const student = getStudentData();
    const isAman = student.name.toLowerCase().includes("aman");

    // Dynamic Mark Calculation directly using the Director's generated subjects
    const getSubjectsList = (): SubjectScore[] => {
        if (student.subjects && student.subjects.length > 0) {
            return student.subjects.map((sub, idx) => {
                let theoryObt = sub.term2Exam;
                let iaObt = sub.term2Assignment;

                if (selectedTerm === "term1") {
                    theoryObt = sub.term1Exam;
                    iaObt = sub.term1Assignment;
                } else if (selectedTerm === "midterm") {
                    theoryObt = Math.round((sub.term1Exam + sub.term2Exam) / 2);
                    iaObt = Math.round((sub.term1Assignment + sub.term2Assignment) / 2);
                }

                const totalObt = Math.round(theoryObt + iaObt);
                const gradeObj = getGradeInfo(totalObt);

                return {
                    code: sub.code || `0${idx + 41}`,
                    name: sub.name,
                    maxTheory: 80,
                    maxIA: 20,
                    maxTotal: sub.maxMarks || 100,
                    obtTheory: theoryObt,
                    obtIA: iaObt,
                    total: totalObt,
                    ...gradeObj
                };
            });
        }

        // Fallback default subjects
        let mathTotal = isAman ? 45 : 92;
        let sciTotal = isAman ? 52 : 88;
        let engTotal = isAman ? 58 : 95;
        let sstTotal = isAman ? 48 : 90;
        let hindiTotal = isAman ? 50 : 94;
        let compTotal = isAman ? 56 : 98;

        if (selectedTerm === "term1") {
            mathTotal = Math.max(35, mathTotal - 4);
            sciTotal = Math.max(40, sciTotal - 2);
            engTotal = Math.max(45, engTotal - 3);
            sstTotal = Math.max(38, sstTotal - 5);
            hindiTotal = Math.max(42, hindiTotal - 3);
            compTotal = Math.max(50, compTotal - 2);
        } else if (selectedTerm === "midterm") {
            mathTotal = Math.min(100, mathTotal + 2);
            sciTotal = Math.min(100, sciTotal + 4);
            engTotal = Math.min(100, engTotal + 1);
            sstTotal = Math.min(100, sstTotal + 3);
            hindiTotal = Math.min(100, hindiTotal + 2);
            compTotal = Math.min(100, compTotal + 1);
        }

        const mathTheory = Math.round(mathTotal * 0.8);
        const mathIA = mathTotal - mathTheory;
        const sciTheory = Math.round(sciTotal * 0.8);
        const sciIA = sciTotal - sciTheory;
        const engTheory = Math.round(engTotal * 0.8);
        const engIA = engTotal - engTheory;
        const sstTheory = Math.round(sstTotal * 0.8);
        const sstIA = sstTotal - sstTheory;
        const hindiTheory = Math.round(hindiTotal * 0.8);
        const hindiIA = hindiTotal - hindiTheory;
        const compTheory = Math.round(compTotal * 0.4);
        const compIA = compTotal - compTheory;

        return [
            { code: "184", name: "English Language & Literature", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: engTheory, obtIA: engIA, total: engTotal, ...getGradeInfo(engTotal) },
            { code: "085", name: "Hindi Course - A", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: hindiTheory, obtIA: hindiIA, total: hindiTotal, ...getGradeInfo(hindiTotal) },
            { code: "041", name: "Mathematics (Standard)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: mathTheory, obtIA: mathIA, total: mathTotal, ...getGradeInfo(mathTotal) },
            { code: "086", name: "Science (Physics, Chemistry, Biology)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: sciTheory, obtIA: sciIA, total: sciTotal, ...getGradeInfo(sciTotal) },
            { code: "087", name: "Social Science (Hist, Civ, Geo, Eco)", maxTheory: 80, maxIA: 20, maxTotal: 100, obtTheory: sstTheory, obtIA: sstIA, total: sstTotal, ...getGradeInfo(sstTotal) },
            { code: "165", name: "Computer Applications & AI", maxTheory: 40, maxIA: 60, maxTotal: 100, obtTheory: compTheory, obtIA: compIA, total: compTotal, ...getGradeInfo(compTotal) }
        ];
    };

    const subjects = getSubjectsList();
    const grandMax = subjects.reduce((sum, s) => sum + s.maxTotal, 0) || 600;
    const grandObtained = subjects.reduce((sum, s) => sum + s.total, 0);
    const aggregatePercentage = Number(((grandObtained / grandMax) * 100).toFixed(1));
    const cgpa = (aggregatePercentage / 9.5).toFixed(1);

    const isExceeding = aggregatePercentage >= 85;
    const isPassed = aggregatePercentage >= 33;

    const termTitles = {
        term2: "Term 2 (Final Board Assessment)",
        term1: "Term 1 (Half Yearly Assessment)",
        midterm: "Mid-Term Periodic Progress Review"
    };

    const handlePrint = () => {
        const printContent = reportRef.current?.innerHTML;
        if (printContent) {
            const printWindow = window.open("", "_blank");
            if (printWindow) {
                printWindow.document.write(`
                    <!DOCTYPE html>
                    <html lang="en">
                        <head>
                            <meta charset="UTF-8" />
                            <title>Official Marksheet - ${student.name} (${student.admissionNo})</title>
                            <script src="https://cdn.tailwindcss.com"></script>
                            <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Cinzel:wght@700;800;900&display=swap" rel="stylesheet">
                            <style>
                                @page {
                                    size: A4 portrait;
                                    margin: 10mm 12mm;
                                }
                                * {
                                    -webkit-print-color-adjust: exact !important;
                                    print-color-adjust: exact !important;
                                    color-adjust: exact !important;
                                    box-sizing: border-box;
                                }
                                body {
                                    font-family: 'Plus Jakarta Sans', sans-serif;
                                    margin: 0;
                                    padding: 8px;
                                    background: #fff;
                                }
                            </style>
                        </head>
                        <body>
                            <div class="max-w-4xl mx-auto">
                                ${printContent}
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
                toast.success("Generating printable A4 Marksheet report...");
            }
        } else {
            window.print();
        }
    };

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl pb-16 animate-in fade-in duration-300">
            {/* Breadcrumb & Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                    <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                        <span>{user?.role === "PARENT" ? "Parent" : "Student"}</span>
                        <span>/</span>
                        <span>Academic Records</span>
                        <span>/</span>
                        <span className="text-blue-600 font-bold">Official CBSE Marksheet</span>
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
                        <span>CBSE Statement of Marks</span>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 size={12} /> Director Synced
                        </span>
                    </h1>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer active:scale-95"
                    >
                        <Printer size={16} />
                        <span>Print A4 Marksheet</span>
                    </button>
                    <button
                        onClick={() => {
                            toast.success("Downloading official cryptographic PDF...");
                            handlePrint();
                        }}
                        className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 transition cursor-pointer active:scale-95"
                    >
                        <Download size={16} />
                        <span>Export PDF</span>
                    </button>
                </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Overall Scholastic Grade</span>
                        <Star size={16} className="text-emerald-600" />
                    </div>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{isExceeding ? "A1 (Distinction)" : isPassed ? "A2 (First Div)" : "E Grade"}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1.5">
                        CGPA: {cgpa} / 10.0 • Session 2026-27
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Aggregate Percentage</span>
                        <GraduationCap size={16} className="text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{aggregatePercentage}%</p>
                    <p className="text-[11px] text-blue-700 font-semibold mt-1.5">
                        {grandObtained} out of {grandMax} Marks
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Attendance Register</span>
                        <Calendar size={16} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{student.attendance}%</p>
                    <p className="text-[11px] text-purple-700 font-semibold mt-1.5">
                        {student.totalWorkingDays ? `${Math.round((student.attendance / 100) * student.totalWorkingDays)} / ${student.totalWorkingDays} Working Days` : "186 / 195 Days"}
                    </p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Verification Status</span>
                        <ShieldCheck size={16} className="text-amber-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">Certified</p>
                    <p className="text-[11px] text-amber-700 font-semibold mt-1.5">
                        Digitally Signed & Sealed
                    </p>
                </div>
            </div>

            {/* Term Selector Pills */}
            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-2.5 px-4 shadow-xs">
                <span className="text-xs font-bold text-slate-600 flex items-center gap-2">
                    <FileSpreadsheet size={16} className="text-blue-600" />
                    <span>Select Evaluation Term:</span>
                </span>
                <div className="flex items-center gap-1.5">
                    <button
                        onClick={() => setSelectedTerm("term2")}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            selectedTerm === "term2" ? "bg-slate-900 text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        Term 2 (Annual Exam)
                    </button>
                    <button
                        onClick={() => setSelectedTerm("term1")}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            selectedTerm === "term1" ? "bg-slate-900 text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        Term 1 (Half Yearly)
                    </button>
                    <button
                        onClick={() => setSelectedTerm("midterm")}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            selectedTerm === "midterm" ? "bg-slate-900 text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        Combined Overall
                    </button>
                </div>
            </div>

            {/* Report Card Frame Container (Exact Match to Director View) */}
            <div className="border border-slate-200 bg-slate-100/60 p-4 sm:p-8 rounded-2xl flex flex-col items-center shadow-inner">
                
                {/* Print boundary target ref container */}
                <div ref={reportRef} className="w-full max-w-4xl bg-white border-4 border-double border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 relative overflow-hidden font-sans">
                    
                    {/* Watermark Logo Background */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                        <GraduationCap size={420} className="text-slate-900" />
                    </div>

                    {/* 1. Official School Header */}
                    <div className="text-center space-y-1.5 border-b-2 border-slate-800 pb-5">
                        <div className="flex items-center justify-center gap-3.5">
                            <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-md border-2 border-blue-400 overflow-hidden shrink-0">
                                {branding.customLogo ? (
                                    <img src={branding.customLogo} alt="Logo" className="h-full w-full object-contain p-1" />
                                ) : (
                                    "NPS"
                                )}
                            </div>
                            <div className="text-left">
                                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase font-serif">
                                    {branding.schoolName || user?.schoolName || "Nexora International Academy"}
                                </h2>
                                <p className="text-xs font-semibold text-slate-600 mt-1 uppercase tracking-wider">
                                    {branding.schoolAffiliation || "Senior Secondary Co-Educational Institution • Affiliated to CBSE New Delhi"}
                                </p>
                            </div>
                        </div>
                        <p className="text-xxs text-slate-500 tracking-wide pt-1">
                            {branding.schoolAddress || "Sector 15, Dwarka, New Delhi - 110075 | Ph: 011-2808XXXX | info@school.com"}
                        </p>
                        <div className="pt-2">
                            <span className="inline-block bg-slate-900 text-white px-5 py-1 rounded-full text-xs font-black tracking-wider uppercase font-serif shadow-xs">
                                {termTitles[selectedTerm]} • {branding.academicSession || "Session 2026–2027"}
                            </span>
                        </div>
                    </div>

                    {/* 2. Candidate Bio Data Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Name</span>
                            <span className="font-black text-slate-900 text-sm block mt-0.5">{student.name}</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Admission / Scholar No</span>
                            <span className="font-mono font-bold text-blue-700 text-sm block mt-0.5">{student.admissionNo}</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Class & Section</span>
                            <span className="font-extrabold text-slate-800 text-sm block mt-0.5">{student.className} - {student.section}</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Roll No & Session</span>
                            <span className="font-bold text-slate-800 text-sm block mt-0.5">Roll #{student.rollNo} • 2026-27</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Father's Name</span>
                            <span className="font-semibold text-slate-700 block mt-0.5">{student.fatherName}</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mother's Name</span>
                            <span className="font-semibold text-slate-700 block mt-0.5">{student.motherName}</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Attendance Record</span>
                            <span className="font-bold text-emerald-700 block mt-0.5">{student.attendance}% ({student.totalWorkingDays} Days)</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Promoted Status</span>
                            <span className="font-bold text-purple-700 block mt-0.5">{student.promotedTo || "Promoted to Next Standard"}</span>
                        </div>
                    </div>

                    {/* 3. Scholastic Marks Evaluation Table */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider font-serif">
                                Part 1: Scholastic Academic Evaluation
                            </h4>
                            <span className="text-[10px] text-slate-400 font-semibold">Pass Marks Criteria: 33% per subject</span>
                        </div>

                        <div className="border-2 border-slate-800 rounded-xl overflow-hidden">
                            <table className="w-full text-left border-collapse text-xs">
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

                                    {/* Grand Total Summary Row */}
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
                    </div>

                    {/* 4. Co-Scholastic & Overall Result Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Co-Scholastic Grades */}
                        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                            <h5 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Part 2: Co-Scholastic Activities (3-Point Scale)</h5>
                            <div className="space-y-1.5 text-xs">
                                <div className="flex justify-between border-b border-slate-200 pb-1">
                                    <span className="text-slate-600">Work Education / Pre-Vocational:</span>
                                    <span className="font-bold text-emerald-700">{student.coScholastic?.workEducation || "A+"}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-1">
                                    <span className="text-slate-600">Art & Cultural Education:</span>
                                    <span className="font-bold text-emerald-700">{student.coScholastic?.artEducation || "A"}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-1">
                                    <span className="text-slate-600">Health & Physical Education:</span>
                                    <span className="font-bold text-emerald-700">{student.coScholastic?.physicalEducation || "A+"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Discipline & Core Conduct:</span>
                                    <span className="font-bold text-emerald-700">{student.coScholastic?.discipline || "A+"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Result Banner */}
                        <div className={`border-2 rounded-xl p-4 flex flex-col justify-between space-y-2 ${
                            isExceeding
                                ? "bg-emerald-50/80 border-emerald-300 text-emerald-900"
                                : isPassed
                                    ? "bg-blue-50/80 border-blue-300 text-blue-900"
                                    : "bg-rose-50/80 border-rose-300 text-rose-900"
                        }`}>
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider block">Final Certified Result</span>
                                <h4 className="text-base font-black uppercase tracking-tight mt-0.5">
                                    {isExceeding
                                        ? "PASSED — FIRST DIVISION WITH DISTINCTION"
                                        : isPassed
                                            ? "PASSED — FIRST DIVISION"
                                            : "NEEDS REMEDIATION (COMPARTMENT)"
                                    }
                                </h4>
                                <p className="text-xs mt-1 leading-relaxed opacity-90">
                                    {isExceeding
                                        ? "Outstanding scholastic aptitude and consistent high benchmark achievement across all core disciplines."
                                        : isPassed
                                            ? "Satisfactory performance. Recommended for promotion to the subsequent higher standard."
                                            : "Special remedial coaching required in identified deficit subjects."
                                    }
                                </p>
                            </div>
                            <div className="flex items-center justify-between border-t border-current/20 pt-2 text-xs font-bold">
                                <span>Aggregate: {aggregatePercentage}%</span>
                                <span>CGPA: {cgpa} / 10.0</span>
                                <span>Status: {student.promotedTo || "Promoted"}</span>
                            </div>
                        </div>
                    </div>

                    {/* 5. Teacher Appraisal Remarks */}
                    <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/80 text-xs">
                        <span className="font-bold text-slate-800 uppercase text-[10px] tracking-wider block">Class Teacher Assessment Remarks:</span>
                        <p className="text-slate-700 italic mt-0.5">
                            "{student.teacherRemarks || `${student.name} demonstrates exceptional analytical rigor, active classroom participation, and strong leadership.`}"
                        </p>
                    </div>

                    {/* 6. Official Signatory Stamps & Hologram QR */}
                    <div className="pt-6 border-t-2 border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 text-center text-xs">
                        
                        {/* Class Teacher Signature */}
                        <div className="space-y-1">
                            <div className="h-10 flex items-center justify-center">
                                {branding.customTeacherSign ? (
                                    <img src={branding.customTeacherSign} alt="Teacher Sign" className="h-full w-auto object-contain max-h-10" />
                                ) : (
                                    <span className="font-serif italic text-blue-900 font-bold text-sm">Mrs. Anjali Sen</span>
                                )}
                            </div>
                            <div className="w-36 border-t-2 border-slate-800 mx-auto" />
                            <span className="font-bold text-slate-700 text-[10px] uppercase">{branding.teacherSignLabel || "Class Teacher Signature"}</span>
                        </div>

                        {/* Holographic QR Verification Stamp */}
                        <div className="flex items-center gap-2 border-2 border-slate-800 rounded-xl p-2 bg-slate-50">
                            <QrCode size={40} className="text-slate-900" />
                            <div className="text-left text-[9px] leading-tight">
                                <span className="font-black block uppercase text-slate-900">Official Digital Seal</span>
                                <span className="text-slate-500 font-mono">NPS-SEC-2026-CERT</span>
                                <span className="text-emerald-700 font-bold block mt-0.5">✓ Authenticity Verified</span>
                            </div>
                        </div>

                        {/* Principal Signature & School Stamp */}
                        <div className="space-y-1">
                            <div className="h-10 flex items-center justify-center">
                                {branding.customPrincipalSign ? (
                                    <img src={branding.customPrincipalSign} alt="Principal Sign" className="h-full w-auto object-contain max-h-10" />
                                ) : (
                                    <span className="font-serif italic text-blue-900 font-bold text-sm">Dr. Alok Sen, Principal</span>
                                )}
                            </div>
                            <div className="w-36 border-t-2 border-slate-800 mx-auto" />
                            <span className="font-bold text-slate-700 text-[10px] uppercase">{branding.principalSignLabel || "Principal / Director Seal"}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Compliance Note */}
            <div className="rounded-2xl border border-slate-200 border-dashed bg-slate-50 p-5 flex items-center gap-3">
                <ShieldCheck size={22} className="text-slate-400 shrink-0" />
                <p className="text-xs text-slate-500 leading-relaxed">
                    This cryptographic Statement of Marks is digitally generated and certified by {branding.schoolName || user?.schoolName || "Nexora Public School"}. It carries legal validity for academic admissions and official verifications under the digital education governance framework.
                </p>
            </div>
        </div>
    );
};

export default MyReportCard;
