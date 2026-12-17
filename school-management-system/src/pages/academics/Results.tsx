import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Award,
    Search,
    HelpCircle,
    Star,
    Plus,
    X,
    Trash2,
    Edit2,
    GraduationCap,
    ShieldCheck,
    Sparkles,
    CheckCircle2,
    TrendingUp,
    FileText,
    AlertCircle,
    UserCheck,
    ArrowRight,
    BookOpen,
    LayoutGrid,
    List
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import {
    getStoredReportCards,
    subscribeToReportCardUpdates,
    getStudentReportCard
} from "../../services/reportCardStore";

interface StudentResultRecord {
    id: string;
    studentName: string;
    classId: string;
    className: string;
    examId: string;
    examName: string;
    subjectName: string;
    marksObtained: number;
    maxMarks: number;
    passingMarks: number;
    percentage: number;
    grade: string;
    status: "Pass" | "Fail";
}

interface SubjectResultSummary {
    id: string;
    classId: string;
    className: string;
    subjectName: string;
    classAverage: number;
    topperName: string;
    topperMarks: number;
    passingPercentage: number;
}

const INITIAL_STUDENT_RESULTS: StudentResultRecord[] = [
    { id: "sr1", studentName: "Rahul Kumar", classId: "c2", className: "Class 10", examId: "ex1", examName: "Half Yearly Examination", subjectName: "Mathematics", marksObtained: 98, maxMarks: 100, passingMarks: 33, percentage: 98, grade: "A+", status: "Pass" },
    { id: "sr2", studentName: "Priya Sharma", classId: "c2", className: "Class 10", examId: "ex1", examName: "Half Yearly Examination", subjectName: "Physics", marksObtained: 96, maxMarks: 100, passingMarks: 33, percentage: 96, grade: "A", status: "Pass" },
    { id: "sr3", studentName: "Rohan Malhotra", classId: "c2", className: "Class 10", examId: "ex1", examName: "Half Yearly Examination", subjectName: "Chemistry", marksObtained: 95, maxMarks: 100, passingMarks: 33, percentage: 95, grade: "A", status: "Pass" },
    { id: "sr4", studentName: "Aman Verma", classId: "c1", className: "Class 9", examId: "ex1", examName: "Half Yearly Examination", subjectName: "Mathematics", marksObtained: 90, maxMarks: 100, passingMarks: 33, percentage: 90, grade: "A", status: "Pass" },
    { id: "sr5", studentName: "Pooja Hegde", classId: "c2", className: "Class 10", examId: "ex1", examName: "Half Yearly Examination", subjectName: "Mathematics", marksObtained: 58, maxMarks: 100, passingMarks: 33, percentage: 58, grade: "D", status: "Pass" },
    { id: "sr6", studentName: "Rahul Sharma", classId: "c2", className: "Class 10", examId: "ex1", examName: "Half Yearly Examination", subjectName: "Physics", marksObtained: 68, maxMarks: 100, passingMarks: 33, percentage: 68, grade: "C", status: "Pass" }
];

const CLASSES_LIST = [
    { id: "all", name: "All Classes" },
    { id: "c1", name: "Class 9" },
    { id: "c2", name: "Class 10" },
    { id: "c3", name: "Class 11" },
    { id: "c4", name: "Class 12" }
];

const EXAMS_LIST = [
    { id: "ex1", name: "Half Yearly Examination" },
    { id: "ex2", name: "Unit Test 1" },
    { id: "ex3", name: "Annual Examination" }
];

const SUBJECTS_LIST = [
    "Mathematics (Standard)",
    "Physics",
    "Chemistry",
    "Science (Physics, Chem, Bio)",
    "English Language & Literature",
    "Hindi Course - A",
    "Social Science (Hist, Civ, Geo)",
    "Computer Applications & AI"
];

const STUDENTS_LIST = [
    "RAHUL KUMAR",
    "AMAN VERMA",
    "AARAV SHARMA",
    "ANANYA VERMA",
    "ROHAN GUPTA"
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
        "bg-indigo-50 text-indigo-700 border-indigo-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const mapClassIdToStandard = (classId: string): string => {
    if (classId === "class_9" || classId === "c1") return "c1";
    if (classId === "class_10" || classId === "c2") return "c2";
    if (classId === "class_11" || classId === "c3") return "c3";
    if (classId === "class_12" || classId === "c4") return "c4";
    return classId;
};

const buildResultsFromStore = (): StudentResultRecord[] => {
    const students = getStoredReportCards();
    const records: StudentResultRecord[] = [];
    students.forEach((st) => {
        const classId = mapClassIdToStandard(st.classId);
        st.subjects.forEach((sub, subIdx) => {
            // Half Yearly (Term 1)
            const marksObtained = Math.min(sub.maxMarks || 100, Math.round(sub.term1Exam + sub.term1Assignment));
            const percentage = Math.round((marksObtained / (sub.maxMarks || 100)) * 100);
            const grade = percentage >= 90 ? "A+" : percentage >= 80 ? "A" : percentage >= 70 ? "B" : percentage >= 60 ? "C" : percentage >= 33 ? "D" : "E";
            records.push({
                id: `sr_${st.id}_${subIdx}_ex1`,
                studentName: st.name,
                classId: classId,
                className: st.className,
                examId: "ex1",
                examName: "Half Yearly Examination",
                subjectName: sub.name,
                marksObtained: marksObtained,
                maxMarks: sub.maxMarks || 100,
                passingMarks: 33,
                percentage: percentage,
                grade: grade,
                status: marksObtained >= 33 ? "Pass" : "Fail"
            });

            // Annual Exam (Term 2)
            const term2Marks = Math.min(sub.maxMarks || 100, Math.round(sub.term2Exam + sub.term2Assignment));
            const term2Perc = Math.round((term2Marks / (sub.maxMarks || 100)) * 100);
            const term2Grade = term2Perc >= 90 ? "A+" : term2Perc >= 80 ? "A" : term2Perc >= 70 ? "B" : term2Perc >= 60 ? "C" : term2Perc >= 33 ? "D" : "E";
            records.push({
                id: `sr_${st.id}_${subIdx}_ex3`,
                studentName: st.name,
                classId: classId,
                className: st.className,
                examId: "ex3",
                examName: "Annual Examination",
                subjectName: sub.name,
                marksObtained: term2Marks,
                maxMarks: sub.maxMarks || 100,
                passingMarks: 33,
                percentage: term2Perc,
                grade: term2Grade,
                status: term2Marks >= 33 ? "Pass" : "Fail"
            });

            // Unit Test 1 (approx based on assignment)
            if (sub.term1Assignment > 0) {
                const utMarks = Math.min(100, Math.round(sub.term1Assignment * 4.8)); // scale to ~90-95
                const utPerc = Math.min(100, utMarks);
                records.push({
                    id: `sr_${st.id}_${subIdx}_ex2`,
                    studentName: st.name,
                    classId: classId,
                    className: st.className,
                    examId: "ex2",
                    examName: "Unit Test 1",
                    subjectName: sub.name,
                    marksObtained: utMarks,
                    maxMarks: 100,
                    passingMarks: 33,
                    percentage: utPerc,
                    grade: utPerc >= 90 ? "A+" : utPerc >= 80 ? "A" : utPerc >= 70 ? "B" : "C",
                    status: "Pass"
                });
            }
        });
    });
    return records.length > 0 ? records : INITIAL_STUDENT_RESULTS;
};

const Results = () => {
    const { user } = useAuth();
    const role = (user?.role || "DIRECTOR").toUpperCase();
    const isStaff = ["DIRECTOR", "PRINCIPAL", "TEACHER", "SUPER_ADMIN", "ADMIN"].includes(role);
    const isStudentOrParent = role === "STUDENT" || role === "PARENT";

    // Lookup logged-in student record
    const currentStudent = isStudentOrParent
        ? getStudentReportCard(user?.name || user?.email || "Rahul Kumar")
        : null;

    const studentEnrolledClassId = currentStudent ? mapClassIdToStandard(currentStudent.classId) : "c2";
    const studentEnrolledClassName = currentStudent ? currentStudent.className : "Class 10";

    // Management states
    const [activeTab, setActiveTab] = useState<"summary" | "ledger">(isStudentOrParent ? "ledger" : "summary");
    const [studentResults, setStudentResults] = useState<StudentResultRecord[]>(() => buildResultsFromStore());
    const [selectedClass, setSelectedClass] = useState<string>(isStudentOrParent ? studentEnrolledClassId : "all");
    const [selectedExam, setSelectedExam] = useState("ex1");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
    const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

    useEffect(() => {
        const handleSync = () => {
            setStudentResults(buildResultsFromStore());
        };
        const unsub = subscribeToReportCardUpdates(handleSync);
        return () => unsub();
    }, []);

    // Form inputs (For Staff Only)
    const [formStudent, setFormStudent] = useState(STUDENTS_LIST[0]);
    const [formClassId, setFormClassId] = useState("c2");
    const [formExamId, setFormExamId] = useState("ex1");
    const [formSubject, setFormSubject] = useState(SUBJECTS_LIST[0]);
    const [formObtained, setFormObtained] = useState("");
    const [formMax, setFormMax] = useState("100");
    const [formPass, setFormPass] = useState("33");

    // Strictly isolate records for student/parent vs staff
    const relevantResults = isStudentOrParent && currentStudent
        ? studentResults.filter(sr => {
            const matchName = sr.studentName.trim().toLowerCase() === currentStudent.name.trim().toLowerCase() ||
                (user?.name && sr.studentName.trim().toLowerCase().includes(user.name.trim().toLowerCase())) ||
                sr.studentName.trim().toLowerCase().includes(currentStudent.name.trim().toLowerCase());
            return matchName;
        })
        : studentResults;

    // Derived subject summaries calculated dynamically!
    const getDerivedSummaries = (): SubjectResultSummary[] => {
        const currentExamResults = relevantResults.filter(sr => sr.examId === selectedExam);
        const filteredByClass = (selectedClass === "all" || isStudentOrParent)
            ? currentExamResults
            : currentExamResults.filter(sr => sr.classId === selectedClass);

        const groups: { [key: string]: StudentResultRecord[] } = {};
        filteredByClass.forEach(r => {
            const key = `${r.classId}-${r.subjectName}`;
            if (!groups[key]) groups[key] = [];
            groups[key].push(r);
        });

        const summaries: SubjectResultSummary[] = Object.keys(groups).map((key, idx) => {
            const list = groups[key];
            const subjectName = list[0].subjectName;
            const className = list[0].className;
            const classId = list[0].classId;

            const totalScore = list.reduce((acc, c) => acc + c.marksObtained, 0);
            const totalMax = list.reduce((acc, c) => acc + c.maxMarks, 0);
            const classAverage = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

            const topper = list.reduce((max, c) => c.marksObtained > max.marksObtained ? c : max, list[0]);
            const passedCount = list.filter(c => c.status === "Pass").length;
            const passingPercentage = list.length > 0 ? Math.round((passedCount / list.length) * 100) : 0;

            return {
                id: `sum-${idx}`,
                classId,
                className,
                subjectName,
                classAverage,
                topperName: topper.studentName,
                topperMarks: topper.marksObtained,
                passingPercentage
            };
        });

        return summaries.filter(s =>
            s.subjectName.toLowerCase().includes(search.toLowerCase()) ||
            s.topperName.toLowerCase().includes(search.toLowerCase())
        );
    };

    const derivedSummaries = getDerivedSummaries();

    // Filter Ledger Results
    const ledgerRecords = relevantResults.filter(sr => {
        const matchesExam = sr.examId === selectedExam;
        const matchesClass = isStudentOrParent || selectedClass === "all" || sr.classId === selectedClass;
        const matchesSearch = !search ||
            sr.studentName.toLowerCase().includes(search.toLowerCase()) ||
            sr.subjectName.toLowerCase().includes(search.toLowerCase());
        return matchesExam && matchesClass && matchesSearch;
    });

    const handleFormOpen = () => {
        setEditingRecordId(null);
        setFormStudent(STUDENTS_LIST[0]);
        setFormClassId("c2");
        setFormExamId("ex1");
        setFormSubject(SUBJECTS_LIST[0]);
        setFormObtained("");
        setFormMax("100");
        setFormPass("33");
        setShowForm(true);
    };

    const handleEditLedgerItem = (item: StudentResultRecord) => {
        setEditingRecordId(item.id);
        setFormStudent(item.studentName);
        setFormClassId(item.classId);
        setFormExamId(item.examId);
        setFormSubject(item.subjectName);
        setFormObtained(item.marksObtained.toString());
        setFormMax(item.maxMarks.toString());
        setFormPass(item.passingMarks.toString());
        setShowForm(true);
    };

    const handleDeleteLedgerItem = (id: string) => {
        setStudentResults(prev => prev.filter(r => r.id !== id));
        toast.success("Scorecard entry deleted!");
    };

    const handleFormClose = () => {
        setShowForm(false);
        setEditingRecordId(null);
    };

    const calculateGradeAndStatus = (obtained: number, max: number, pass: number) => {
        if (max <= 0) return { percentage: 0, status: "Fail" as const, grade: "F" };
        const percentage = Math.round((obtained / max) * 100);
        const status: "Pass" | "Fail" = obtained >= pass ? "Pass" : "Fail";
        let grade = "F";
        if (percentage >= 90) grade = "A+";
        else if (percentage >= 80) grade = "A";
        else if (percentage >= 70) grade = "B";
        else if (percentage >= 60) grade = "C";
        else if (percentage >= 50) grade = "D";
        else if (percentage >= 33) grade = "E";
        return { percentage, status, grade };
    };

    const handleSubmitResult = (e: React.FormEvent) => {
        e.preventDefault();
        const obt = parseFloat(formObtained);
        const max = parseFloat(formMax);
        const pass = parseFloat(formPass);

        if (isNaN(obt) || isNaN(max) || isNaN(pass)) {
            toast.error("Please enter valid numeric marks for all fields.");
            return;
        }

        if (max <= 0) {
            toast.error("Maximum marks must be greater than 0!");
            return;
        }

        if (obt < 0) {
            toast.error("Marks obtained cannot be negative!");
            return;
        }

        if (obt > max) {
            toast.error(`Marks obtained (${obt}) cannot exceed Maximum Marks (${max})!`);
            return;
        }

        if (pass < 0 || pass > max) {
            toast.error(`Passing marks (${pass}) must be between 0 and Maximum Marks (${max})!`);
            return;
        }

        const { percentage, status, grade } = calculateGradeAndStatus(obt, max, pass);
        const className = CLASSES_LIST.find(c => c.id === formClassId)?.name || "Class 10";
        const examName = EXAMS_LIST.find(e => e.id === formExamId)?.name || "Examination";

        if (editingRecordId) {
            setStudentResults(prev => prev.map(r => {
                if (r.id === editingRecordId) {
                    return {
                        ...r,
                        marksObtained: obt,
                        maxMarks: max,
                        passingMarks: pass,
                        percentage,
                        status,
                        grade
                    };
                }
                return r;
            }));
            toast.success(`Scorecard updated for ${formStudent}: ${obt}/${max} (${grade})!`);
        } else {
            const newRecord: StudentResultRecord = {
                id: `sr${Date.now()}`,
                studentName: formStudent,
                classId: formClassId,
                className,
                examId: formExamId,
                examName,
                subjectName: formSubject,
                marksObtained: obt,
                maxMarks: max,
                passingMarks: pass,
                percentage,
                grade,
                status
            };
            setStudentResults(prev => [newRecord, ...prev]);
            toast.success(`Marks published for ${formStudent}: ${obt}/${max} (${grade})!`);
        }
        handleFormClose();
    };

    // Summary calculations (Staff vs Student)
    const currentExamRecords = relevantResults.filter(sr => sr.examId === selectedExam);
    const totalEntries = currentExamRecords.length;
    const passCount = currentExamRecords.filter(s => s.status === "Pass").length;
    const overallPassRate = totalEntries > 0 ? Math.round((passCount / totalEntries) * 100) : 0;
    const totalMarksObtained = currentExamRecords.reduce((acc, c) => acc + c.marksObtained, 0);
    const totalMaxMarks = currentExamRecords.reduce((acc, c) => acc + c.maxMarks, 0);
    const averageScore = totalMaxMarks > 0
        ? Math.round((totalMarksObtained / totalMaxMarks) * 100)
        : (totalEntries > 0 ? Math.round(currentExamRecords.reduce((acc, c) => acc + c.percentage, 0) / totalEntries) : 0);

    const studentStandingGrade = averageScore >= 90 ? "A+ (Distinction)" : averageScore >= 80 ? "A (First Class)" : averageScore >= 70 ? "B (Second Class)" : averageScore >= 60 ? "C (Pass Class)" : "Passed";

    return (
        <div className="space-y-6 max-w-7xl w-full animate-in fade-in duration-300">
            {/* 1. Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>{isStaff ? "Director / Academics" : role === "PARENT" ? "Parent Portal" : "Student Portal"}</span>
                <span>/</span>
                <span>Academics</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">
                    {isStaff ? "Examination Results & Scorecards" : "My Examination Results"}
                </span>
            </div>

            {/* 2. Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs shrink-0">
                        <Award size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {isStaff ? "Academic Examination Results" : "My Examination Results & Marksheet"}
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            {isStaff
                                ? "Track subject-wise performance metrics, topper badges, class averages, and publish student scorecards."
                                : `Certified term marksheet and individual subject scores for ${currentStudent?.name || "Student"}.`
                            }
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                    {isStaff ? (
                        <button
                            onClick={handleFormOpen}
                            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition cursor-pointer shadow-sm active:scale-95"
                        >
                            <Plus size={15} />
                            <span>Publish Student Marks</span>
                        </button>
                    ) : (
                        <Link
                            to="/academics/my-report-card"
                            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
                        >
                            <FileText size={15} />
                            <span>View Full Report Card</span>
                            <ArrowRight size={14} />
                        </Link>
                    )}
                </div>
            </div>

            {/* 2.5 Student Profile Details Banner (If Student or Parent) */}
            {isStudentOrParent && currentStudent && (
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-purple-50/30 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className={`h-11 w-11 rounded-2xl flex items-center justify-center font-black text-sm border shadow-xs ${getAvatarColor(currentStudent.name)}`}>
                            {getStudentInitials(currentStudent.name)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-slate-900 text-sm sm:text-base">{currentStudent.name}</span>
                                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                                    {currentStudent.className} (Sec {currentStudent.section})
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-3">
                                <span>Admission: <strong className="text-slate-700">{currentStudent.admissionNo}</strong></span>
                                <span>•</span>
                                <span>Roll No: <strong className="text-slate-700">{currentStudent.rollNo}</strong></span>
                                <span>•</span>
                                <span>Session: <strong className="text-slate-700">2026-27</strong></span>
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl shadow-2xs">
                            <CheckCircle2 size={14} className="text-emerald-600" />
                            Academic Status: Verified
                        </span>
                    </div>
                </div>
            )}

            {/* 3. Top KPI Summary Banner */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            {isStaff ? "Scorecards Logged" : "Evaluated Subjects"}
                        </p>
                        <p className="text-2xl font-extrabold text-slate-900">{totalEntries}</p>
                        <p className="text-[11px] font-medium text-slate-400">
                            {isStaff ? "Term Evaluations" : `${selectedExam === "ex1" ? "Half Yearly" : selectedExam === "ex2" ? "Unit Test 1" : "Annual"} Exam`}
                        </p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                        <FileText size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            {isStaff ? "Overall Pass Rate" : "Qualifying Status"}
                        </p>
                        <p className="text-2xl font-extrabold text-emerald-600">
                            {isStaff ? `${overallPassRate}%` : passCount === totalEntries && totalEntries > 0 ? "PASSED" : "PROMOTED"}
                        </p>
                        <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 size={12} /> {passCount} of {totalEntries} Subjects Cleared
                        </p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                        <CheckCircle2 size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            {isStaff ? "Cohort Mean Score" : "Overall Aggregate"}
                        </p>
                        <p className="text-2xl font-extrabold text-indigo-600">
                            {averageScore}%
                        </p>
                        <p className="text-[11px] font-medium text-indigo-700 flex items-center gap-1">
                            <TrendingUp size={12} /> {isStaff ? "Class Aggregate" : `${totalMarksObtained} / ${totalMaxMarks} Total Marks`}
                        </p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                        <GraduationCap size={22} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            {isStaff ? "Merit Distinctions (A+)" : "Academic Division"}
                        </p>
                        <p className="text-2xl font-extrabold text-amber-600">
                            {isStaff ? currentExamRecords.filter(s => s.grade === "A+" || s.grade === "A").length : studentStandingGrade.split(" ")[0]}
                        </p>
                        <p className="text-[11px] font-medium text-amber-700">
                            {isStaff ? "Top Quartile Scorers" : studentStandingGrade}
                        </p>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                        <Star size={22} />
                    </div>
                </div>
            </div>

            {/* 4. Tab Switcher & View Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 gap-3 pb-2 sm:pb-0">
                <div className="flex gap-6">
                    <button
                        onClick={() => setActiveTab("ledger")}
                        className={`pb-3 text-xs sm:text-sm font-bold transition cursor-pointer ${activeTab === "ledger"
                            ? "border-b-2 border-blue-600 text-blue-600"
                            : "text-slate-500 hover:text-slate-800"
                            }`}
                    >
                        📑 {isStaff ? "Student Scorecards Ledger" : "My Subject-Wise Marksheet"} ({ledgerRecords.length})
                    </button>
                    <button
                        onClick={() => setActiveTab("summary")}
                        className={`pb-3 text-xs sm:text-sm font-bold transition cursor-pointer ${activeTab === "summary"
                            ? "border-b-2 border-blue-600 text-blue-600"
                            : "text-slate-500 hover:text-slate-800"
                            }`}
                    >
                        📊 {isStaff ? "Subject Performance Analytics" : "Subject Performance Breakdown"}
                    </button>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0 mb-2 sm:mb-0 self-start sm:self-auto">
                    <button
                        type="button"
                        onClick={() => setViewMode("grid")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "grid"
                                ? "bg-white text-blue-600 shadow-xs font-bold"
                                : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        <LayoutGrid size={13} />
                        <span>Cards</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode("table")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            viewMode === "table"
                                ? "bg-white text-blue-600 shadow-xs font-bold"
                                : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        <List size={13} />
                        <span>Table</span>
                    </button>
                </div>
            </div>

            {/* 5. Filter and Search Bar */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className={`relative ${isStaff ? "lg:col-span-6" : "lg:col-span-6"}`}>
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder={isStaff ? (activeTab === "summary" ? "Search subject or topper candidate..." : "Search student, subject...") : "Search in my subjects..."}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-blue-600 shadow-2xs"
                    />
                </div>

                <div className="lg:col-span-3">
                    {isStaff ? (
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-600 shadow-2xs cursor-pointer"
                        >
                            {CLASSES_LIST.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    ) : (
                        <div className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-700 flex items-center justify-between shadow-2xs">
                            <span className="text-slate-400 font-medium">Class:</span>
                            <span className="text-blue-700">{studentEnrolledClassName}</span>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-3">
                    <select
                        value={selectedExam}
                        onChange={(e) => setSelectedExam(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-600 shadow-2xs cursor-pointer"
                    >
                        {EXAMS_LIST.map(e => (
                            <option key={e.id} value={e.id}>{e.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 6. Main Cards / Tables */}
            {viewMode === "grid" ? (
                activeTab === "summary" ? (
                    derivedSummaries.length === 0 ? (
                        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                            <HelpCircle size={32} className="mx-auto text-slate-300 mb-2" />
                            <p className="font-bold text-slate-700 text-sm">No subject statistics found</p>
                            <p className="text-xs text-slate-400 mt-1">
                                {isStaff ? "Publish student marks in the Ledger to generate analytics." : "No marks registered for the selected exam."}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {derivedSummaries.map((r) => (
                                <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between">
                                    <div className="space-y-3.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold shrink-0">
                                                    <BookOpen size={18} />
                                                </div>
                                                <div>
                                                    <h4 className="font-extrabold text-slate-800 text-sm leading-snug">{r.subjectName}</h4>
                                                    <span className="text-xxs font-semibold text-slate-400">{r.className}</span>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xxs font-bold text-emerald-700 shrink-0">
                                                <CheckCircle2 size={10} />
                                                {r.passingPercentage}% Pass
                                            </span>
                                        </div>

                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-500 font-semibold">{isStaff ? "Class Average" : "My Score Percentage"}</span>
                                                <span className="font-extrabold text-slate-800">{r.classAverage}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-200/80 rounded-full mt-2 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${r.classAverage >= 75 ? "bg-emerald-600" : r.classAverage >= 50 ? "bg-blue-600" : "bg-amber-500"}`}
                                                    style={{ width: `${r.classAverage}%` }}
                                                />
                                            </div>
                                        </div>

                                        {isStaff && (
                                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/50 border border-amber-200/60">
                                                <div className="flex items-center gap-2">
                                                    <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xxs border shrink-0 ${getAvatarColor(r.topperName)}`}>
                                                        {getStudentInitials(r.topperName)}
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] font-bold text-amber-700 block uppercase tracking-wider">Top Performer</span>
                                                        <span className="text-xs font-extrabold text-slate-800">{r.topperName}</span>
                                                    </div>
                                                </div>
                                                <span className="inline-flex items-center gap-1 font-black text-amber-800 bg-amber-100/70 border border-amber-300/60 px-2 py-0.5 rounded-lg text-xxs">
                                                    <Star size={10} className="fill-amber-600 text-amber-600" />
                                                    {r.topperMarks} pts
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    ledgerRecords.length === 0 ? (
                        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
                            <HelpCircle size={32} className="mx-auto text-slate-300 mb-2" />
                            <p className="font-bold text-slate-700 text-sm">No student scores logged</p>
                            <p className="text-xs text-slate-400 mt-1">
                                {isStaff ? "Publish marks to view reports here." : "No marks published for this examination yet."}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {ledgerRecords.map((r) => {
                                const initials = getStudentInitials(r.studentName);
                                const colorClass = getAvatarColor(r.studentName);
                                const isPass = r.status === "Pass";

                                return (
                                    <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between">
                                        <div className="space-y-3.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2.5">
                                                    {isStaff ? (
                                                        <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                    ) : (
                                                        <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                                                            <BookOpen size={18} />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <h4 className="font-extrabold text-slate-900 text-sm leading-snug">
                                                            {isStaff ? r.studentName : r.subjectName}
                                                        </h4>
                                                        <span className="text-xxs font-semibold text-slate-400">
                                                            {r.className} {isStaff && `• ${r.subjectName}`}
                                                        </span>
                                                    </div>
                                                </div>

                                                <span className={`px-2.5 py-0.5 rounded-full text-xxs font-bold border shrink-0 ${
                                                    isPass ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"
                                                }`}>
                                                    {r.status}
                                                </span>
                                            </div>

                                            <div className={`p-3.5 rounded-xl border ${
                                                isPass ? "bg-blue-50/50 border-blue-200" : "bg-red-50/50 border-red-200"
                                            }`}>
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase">Score Obtained</span>
                                                    <span className="font-black text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-xxs">Grade: {r.grade}</span>
                                                </div>
                                                <div className="flex items-baseline justify-between mt-1">
                                                    <span className="text-2xl font-black text-slate-800">
                                                        {r.marksObtained} <span className="text-xs text-slate-400 font-semibold">/ {r.maxMarks}</span>
                                                    </span>
                                                    <span className="font-black text-blue-600 text-sm">{r.percentage}%</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-slate-200/80 rounded-full mt-2 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${isPass ? "bg-blue-600" : "bg-red-600"}`}
                                                        style={{ width: `${Math.min(100, r.percentage)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {isStaff && (
                                            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => handleEditLedgerItem(r)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Edit2 size={13} />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteLedgerItem(r.id)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 font-bold text-xs transition cursor-pointer"
                                                >
                                                    <Trash2 size={13} />
                                                    <span>Delete</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )
                )
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    {activeTab === "summary" ? (
                        <>
                            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
                                <h3 className="font-bold text-slate-900 text-xs">
                                    {isStaff ? "Subject Performance & Topper Benchmark Metrics" : "My Subject-Wise Performance Breakdown"}
                                </h3>
                                <span className="text-xxs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                                    {derivedSummaries.length} Subject Summaries
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                            <th className="px-5 py-3.5">Subject</th>
                                            <th className="px-5 py-3.5">Class Cohort</th>
                                            <th className="px-5 py-3.5">{isStaff ? "Class Average" : "My Score Percentage"}</th>
                                            {isStaff && <th className="px-5 py-3.5">Subject Topper</th>}
                                            <th className="px-5 py-3.5">{isStaff ? "Highest Mark" : "Marks Obtained"}</th>
                                            <th className="px-5 py-3.5 text-right">Result Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                                        {derivedSummaries.length === 0 ? (
                                            <tr>
                                                <td colSpan={isStaff ? 6 : 5} className="p-10 text-center text-slate-400">
                                                    <HelpCircle size={32} className="mx-auto text-slate-300 mb-2" />
                                                    <p className="font-bold text-slate-700 text-sm">No subject statistics found</p>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        {isStaff ? "Publish student marks in the Ledger to generate analytics." : "No marks registered for the selected exam."}
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            derivedSummaries.map((r) => (
                                                <tr key={r.id} className="hover:bg-slate-50/60 transition">
                                                    <td className="px-5 py-3.5 font-bold text-slate-900 flex items-center gap-2">
                                                        <BookOpen size={14} className="text-blue-600" />
                                                        <span>{r.subjectName}</span>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-500 font-semibold">{r.className}</td>
                                                    <td className="px-5 py-3.5 font-bold text-slate-800">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full ${r.classAverage >= 75 ? "bg-emerald-600" : r.classAverage >= 50 ? "bg-blue-600" : "bg-amber-500"}`}
                                                                    style={{ width: `${r.classAverage}%` }}
                                                                />
                                                            </div>
                                                            <span>{r.classAverage}%</span>
                                                        </div>
                                                    </td>
                                                    {isStaff && (
                                                        <td className="px-5 py-3.5 font-semibold text-slate-800">
                                                            <div className="flex items-center gap-2">
                                                                <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xxs border ${getAvatarColor(r.topperName)}`}>
                                                                    {getStudentInitials(r.topperName)}
                                                                </div>
                                                                <span>{r.topperName}</span>
                                                            </div>
                                                        </td>
                                                    )}
                                                    <td className="px-5 py-3.5">
                                                        <span className="inline-flex items-center gap-1 font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-lg text-xxs">
                                                            <Star size={11} className="fill-blue-600 text-blue-600" />
                                                            {r.topperMarks} Marks
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xxs font-bold text-emerald-700">
                                                            <CheckCircle2 size={10} />
                                                            {r.passingPercentage}% Pass
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
                                <h3 className="font-bold text-slate-900 text-xs">
                                    {isStaff ? "Student Individual Scorecards Ledger" : "My Certified Term Marksheet"}
                                </h3>
                                <span className="text-xxs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                                    {ledgerRecords.length} Published Records
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                            <th className="px-5 py-3.5">{isStaff ? "Student Profile" : "Subject Name"}</th>
                                            <th className="px-5 py-3.5">Cohort</th>
                                            {isStaff && <th className="px-5 py-3.5">Subject</th>}
                                            <th className="px-5 py-3.5">Obtained Score</th>
                                            <th className="px-5 py-3.5">Percentage</th>
                                            <th className="px-5 py-3.5">Grade</th>
                                            <th className="px-5 py-3.5">Status</th>
                                            {isStaff && <th className="px-5 py-3.5 text-right">Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                                        {ledgerRecords.length === 0 ? (
                                            <tr>
                                                <td colSpan={isStaff ? 8 : 6} className="p-10 text-center text-slate-400">
                                                    <HelpCircle size={32} className="mx-auto text-slate-300 mb-2" />
                                                    <p className="font-bold text-slate-700 text-sm">No student scores logged</p>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        {isStaff ? "Publish marks to view reports here." : "No marks published for this examination yet."}
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            ledgerRecords.map((r) => (
                                                <tr key={r.id} className="hover:bg-slate-50/60 transition">
                                                    <td className="px-5 py-3.5 font-bold text-slate-900">
                                                        {isStaff ? (
                                                            <div className="flex items-center gap-2.5">
                                                                <div className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold text-xs border shrink-0 ${getAvatarColor(r.studentName)}`}>
                                                                    {getStudentInitials(r.studentName)}
                                                                </div>
                                                                <span>{r.studentName}</span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center gap-2">
                                                                <BookOpen size={15} className="text-blue-600 shrink-0" />
                                                                <span className="font-extrabold text-slate-900">{r.subjectName}</span>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-slate-500 font-semibold">{r.className}</td>
                                                    {isStaff && <td className="px-5 py-3.5 text-slate-800 font-semibold">{r.subjectName}</td>}
                                                    <td className="px-5 py-3.5 font-bold text-slate-900">
                                                        {r.marksObtained} <span className="text-slate-400 font-normal text-xxs">/ {r.maxMarks}</span>
                                                    </td>
                                                    <td className="px-5 py-3.5 font-extrabold text-blue-600">{r.percentage}%</td>
                                                    <td className="px-5 py-3.5">
                                                        <span className="font-bold text-slate-900 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-xxs">
                                                            {r.grade}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xxs font-bold border ${r.status === "Pass"
                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                            : "bg-red-50 text-red-700 border-red-200"
                                                            }`}>
                                                            {r.status}
                                                        </span>
                                                    </td>
                                                    {isStaff && (
                                                        <td className="px-5 py-3.5 text-right">
                                                            <div className="flex justify-end gap-1.5">
                                                                <button
                                                                    onClick={() => handleEditLedgerItem(r)}
                                                                    className="rounded-lg p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 transition cursor-pointer"
                                                                    title="Edit scorecard"
                                                                >
                                                                    <Edit2 size={13} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteLedgerItem(r.id)}
                                                                    className="rounded-lg p-1.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 transition cursor-pointer"
                                                                    title="Delete scorecard"
                                                                >
                                                                    <Trash2 size={13} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* 7. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Grading Policy & CBSE Assessment Moderation</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Published marks automatically calibrate against CBSE 9-point grading scales and sync directly into Report Card Generators.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Passing cutoffs strictly enforced at 33% per subject for theoretical and practical evaluations.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Scorecard updates trigger real-time SMS alerts to linked parent portal apps.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                {isStaff ? "Automated Report Card Integration" : "Official Digital Marksheet Ready"}
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                Sync Active
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            {isStaff
                                ? "Generate comprehensive Term-1 and Annual scholastic report cards with co-scholastic grading and attendance statistics."
                                : "View, print or download your verified CBSE comprehensive report card with scholastic and co-scholastic assessment grades."
                            }
                        </p>
                    </div>
                    {isStaff ? (
                        <button
                            onClick={() => toast.success("Scorecards synchronized with Report Card Engine!")}
                            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                        >
                            <span>Sync with Report Card Generator</span>
                        </button>
                    ) : (
                        <Link
                            to="/academics/my-report-card"
                            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                        >
                            <FileText size={14} />
                            <span>Download Full Report Card</span>
                            <ArrowRight size={14} />
                        </Link>
                    )}
                </div>
            </div>

            {/* 8. PUBLISH / EDIT MARKS MODAL (Staff Only) */}
            {showForm && isStaff && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden space-y-4 p-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-900 text-base">
                                {editingRecordId ? "Edit Student Marks" : "Publish Student Examination Marks"}
                            </h3>
                            <button onClick={handleFormClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitResult} className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Select Student *</label>
                                <select
                                    value={formStudent}
                                    onChange={(e) => setFormStudent(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none cursor-pointer"
                                    disabled={editingRecordId !== null}
                                >
                                    {STUDENTS_LIST.map(st => (
                                        <option key={st} value={st}>{st}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Class Cohort *</label>
                                    <select
                                        value={formClassId}
                                        onChange={(e) => setFormClassId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none cursor-pointer"
                                        disabled={editingRecordId !== null}
                                    >
                                        {CLASSES_LIST.filter(c => c.id !== "all").map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Exam Profile *</label>
                                    <select
                                        value={formExamId}
                                        onChange={(e) => setFormExamId(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none cursor-pointer"
                                        disabled={editingRecordId !== null}
                                    >
                                        {EXAMS_LIST.map(ex => (
                                            <option key={ex.id} value={ex.id}>{ex.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Subject *</label>
                                <select
                                    value={formSubject}
                                    onChange={(e) => setFormSubject(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 outline-none cursor-pointer"
                                    disabled={editingRecordId !== null}
                                >
                                    {SUBJECTS_LIST.map(sub => (
                                        <option key={sub} value={sub}>{sub}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider flex justify-between">
                                        <span>Obtained Marks *</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 85"
                                        min={0}
                                        max={parseFloat(formMax) || 100}
                                        value={formObtained}
                                        onChange={(e) => setFormObtained(e.target.value)}
                                        className={`w-full rounded-xl border px-3 py-2 text-xs font-bold ${formObtained !== "" && (parseFloat(formObtained) < 0 || parseFloat(formObtained) > (parseFloat(formMax) || 100))
                                            ? "border-rose-500 bg-rose-50 text-rose-800"
                                            : "border-slate-300 text-slate-900 focus:border-blue-600 outline-none"
                                            }`}
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Max Marks *</label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={500}
                                        value={formMax}
                                        onChange={(e) => setFormMax(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 outline-none"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Pass Limit *</label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={parseFloat(formMax) || 100}
                                        value={formPass}
                                        onChange={(e) => setFormPass(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Live Dynamic Validation Preview Widget */}
                            {formObtained !== "" && !isNaN(parseFloat(formObtained)) && (
                                <div className="p-3 rounded-xl border transition-all text-xs">
                                    {parseFloat(formObtained) > parseFloat(formMax) ? (
                                        <div className="flex items-center gap-2 text-rose-700 bg-rose-50 p-2 rounded-lg font-bold">
                                            <AlertCircle size={16} className="shrink-0" />
                                            <span>Validation Error: Obtained marks ({formObtained}) cannot exceed Max Marks ({formMax})!</span>
                                        </div>
                                    ) : parseFloat(formObtained) < 0 ? (
                                        <div className="flex items-center gap-2 text-rose-700 bg-rose-50 p-2 rounded-lg font-bold">
                                            <AlertCircle size={16} className="shrink-0" />
                                            <span>Validation Error: Obtained marks cannot be negative!</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between bg-emerald-50 text-emerald-900 p-2 rounded-lg border border-emerald-200">
                                            <div className="flex items-center gap-1.5 font-bold">
                                                <CheckCircle2 size={15} className="text-emerald-600" />
                                                <span>Percentage: {Math.round((parseFloat(formObtained) / (parseFloat(formMax) || 100)) * 100)}%</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-extrabold bg-white px-2 py-0.5 rounded border border-emerald-300 text-emerald-800">
                                                    Grade: {calculateGradeAndStatus(parseFloat(formObtained), parseFloat(formMax) || 100, parseFloat(formPass) || 33).grade}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded font-black text-[11px] ${parseFloat(formObtained) >= (parseFloat(formPass) || 33)
                                                    ? "bg-emerald-600 text-white"
                                                    : "bg-rose-600 text-white"
                                                    }`}>
                                                    {parseFloat(formObtained) >= (parseFloat(formPass) || 33) ? "PASSED" : "FAILED"}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex gap-2 pt-4 border-t border-slate-100 justify-end">
                                <button
                                    type="button"
                                    onClick={handleFormClose}
                                    className="rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        formObtained === "" ||
                                        isNaN(parseFloat(formObtained)) ||
                                        parseFloat(formObtained) < 0 ||
                                        parseFloat(formObtained) > parseFloat(formMax) ||
                                        parseFloat(formPass) < 0 ||
                                        parseFloat(formPass) > parseFloat(formMax)
                                    }
                                    className="rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2 text-xs font-bold text-white transition cursor-pointer shadow-sm"
                                >
                                    {editingRecordId ? "Update Scorecard" : "Publish Scorecard"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Results;

