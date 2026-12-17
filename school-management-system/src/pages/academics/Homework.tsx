import { useEffect, useState } from "react";
import { ClipboardList, Calendar, User, FileText, CheckCircle2, Clock, AlertCircle, Upload, X, Plus, LayoutGrid, List } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-hot-toast";
import api from "../../services/api";

interface HomeworkItem {
    id: string;
    subject: string;
    title: string;
    description: string;
    teacher: string;
    issuedDate: string;
    dueDate: string;
    status: "PENDING" | "SUBMITTED" | "GRADED" | "LATE";
    submissionFile?: string;
    score?: string;
    feedback?: string;
}

interface StudentSubmission {
    id: string;
    studentName: string;
    subject: string;
    hwTitle: string;
    submittedFile: string;
    submittedDate: string;
    status: "SUBMITTED" | "GRADED";
    score?: string;
    feedback?: string;
}

const INITIAL_HOMEWORK: HomeworkItem[] = [
    {
        id: "hw1",
        subject: "Mathematics",
        title: "Quadratic Equations Exercise 4.2",
        description: "Solve questions 1 to 10 from NCERT text book. Ensure all steps are detailed for the roots derivation.",
        teacher: "Mrs. Shanti Sharma",
        issuedDate: "2026-08-20",
        dueDate: "2026-08-23",
        status: "PENDING"
    },
    {
        id: "hw2",
        subject: "Physics",
        title: "Electromagnetism Theory Assignment",
        description: "Write a short summary on Faraday's Law of Induction and Lenz's law. Draw the magnetic flux diagrams.",
        teacher: "Mr. Raj Kumar",
        issuedDate: "2026-08-18",
        dueDate: "2026-08-21",
        status: "LATE"
    },
    {
        id: "hw3",
        subject: "English Literature",
        title: "Poem Analysis - 'Fire and Ice'",
        description: "Analyze the metaphorical contrast between desire and hatred in Robert Frost's poem. Write a 500-word essay.",
        teacher: "Ms. Priya Sen",
        issuedDate: "2026-08-15",
        dueDate: "2026-08-17",
        status: "GRADED",
        submissionFile: "fire_and_ice_essay.pdf",
        score: "A+ (9.5/10)",
        feedback: "Excellent depth of argument and strong vocabulary usage. Keep it up!"
    },
    {
        id: "hw4",
        subject: "Chemistry",
        title: "Chemical Reactions Balanced Equations",
        description: "Balance the 15 equations provided in the class worksheet. Write the states (s, l, g, aq) for each reactant.",
        teacher: "Mr. R.K. Verma",
        issuedDate: "2026-08-19",
        dueDate: "2026-08-22",
        status: "SUBMITTED",
        submissionFile: "chemistry_hw_solutions.pdf"
    }
];

const INITIAL_SUBMISSIONS: StudentSubmission[] = [
    {
        id: "sub1",
        studentName: "Rahul Kumar",
        subject: "Chemistry",
        hwTitle: "Chemical Reactions Balanced Equations",
        submittedFile: "chemistry_hw_solutions.pdf",
        submittedDate: "2026-08-20",
        status: "SUBMITTED"
    },
    {
        id: "sub2",
        studentName: "Pooja Hegde",
        subject: "Mathematics",
        hwTitle: "Quadratic Equations Exercise 4.2",
        submittedFile: "pooja_math_4.2.pdf",
        submittedDate: "2026-08-20",
        status: "GRADED",
        score: "A (9.0/10)",
        feedback: "Calculations are mostly correct. Good job."
    },
    {
        id: "sub3",
        studentName: "Amit Sharma",
        subject: "English Literature",
        hwTitle: "Poem Analysis - 'Fire and Ice'",
        submittedFile: "amit_poetry_frost.docx",
        submittedDate: "2026-08-16",
        status: "GRADED",
        score: "B+ (8.0/10)",
        feedback: "Essay is good, but needs to expand more on modern metaphors."
    }
];

const Homework = () => {
    const { user } = useAuth();
    const role = user?.role || "DIRECTOR";
    const isTeacher = ["TEACHER", "DIRECTOR", "PRINCIPAL"].includes(role);

    // --- STUDENT STATES ---
    const [homeworkList, setHomeworkList] = useState<HomeworkItem[]>([]);
    const [filter, setFilter] = useState<"ALL" | "PENDING" | "SUBMITTED" | "GRADED" | "LATE">("ALL");
    const [selectedHw, setSelectedHw] = useState<HomeworkItem | null>(null);
    const [uploading, setUploading] = useState(false);
    const [fileName, setFileName] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [studentNotes, setStudentNotes] = useState("");

    // --- TEACHER STATES ---
    const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showGradeModal, setShowGradeModal] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<StudentSubmission | null>(null);
    const [submissionViewMode, setSubmissionViewMode] = useState<"grid" | "table">("grid");
    
    // Form for new HW
    const [newSubject, setNewSubject] = useState("Mathematics");
    const [newTitle, setNewTitle] = useState("");
    const [newDesc, setNewDesc] = useState("");
    const [newDue, setNewDue] = useState("");
    const [newClassName, setNewClassName] = useState("");
    const [newSection, setNewSection] = useState("");

    // Grading fields
    const [gradeScore, setGradeScore] = useState("A+");
    const [gradeFeedback, setGradeFeedback] = useState("");

    useEffect(() => {
        const loadHomework = async () => {
            try {
                const [homeworkResponse, submissionResponse] = await Promise.all([
                    api.get<{ data: any[] }>("/academics/homework"),
                    isTeacher
                        ? api.get<{ data: any[] }>("/academics/homework/submissions")
                        : Promise.resolve({ data: { data: [] } })
                ]);
                const mappedHomework: HomeworkItem[] = (homeworkResponse.data.data || []).map((item: any) => ({
                    id: item._id,
                    subject: item.subject,
                    title: item.title,
                    description: item.description,
                    teacher: item.teacherId?.name || "Teacher",
                    issuedDate: item.createdAt,
                    dueDate: item.dueDate,
                    status: "PENDING"
                }));
                setHomeworkList(mappedHomework);
                setSubmissions((submissionResponse.data.data || []).map((item: any) => ({
                    id: item._id,
                    studentName: item.studentId?.name || "Student",
                    subject: item.homeworkId?.subject || "",
                    hwTitle: item.homeworkId?.title || "",
                    submittedFile: item.fileUrl,
                    submittedDate: item.submittedAt,
                    status: item.status,
                    score: item.score || undefined,
                    feedback: item.feedback || undefined
                })));
            } catch (error) {
                console.error("Failed to load homework:", error);
                toast.error("Homework could not be loaded.");
            }
        };
        loadHomework();
    }, [isTeacher]);

    // --- STUDENT HANDLERS ---
    const filteredHomework = homeworkList.filter(item => {
        if (filter === "ALL") return true;
        return item.status === filter;
    });

    const handleOpenSubmit = (hw: HomeworkItem) => {
        setSelectedHw(hw);
        setFileName("");
        setStudentNotes("");
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleSubmitHomework = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fileName) {
            toast.error("Please upload a file first");
            return;
        }

        setUploading(true);
        try {
            if (!selectedHw || !selectedFile) return;
            const formData = new FormData();
            formData.append("file", selectedFile);
            const uploadResponse = await api.post<{ data: { url: string; originalName: string } }>("/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            await api.post(`/academics/homework/${selectedHw.id}/submissions`, {
                fileUrl: uploadResponse.data.data.url,
                fileName: uploadResponse.data.data.originalName,
                notes: studentNotes
            });
            setHomeworkList(prev => prev.map(item => item.id === selectedHw.id
                ? { ...item, status: "SUBMITTED", submissionFile: fileName }
                : item
            ));
            toast.success("Homework submitted successfully!");
        } catch (error) {
            console.error("Homework submission failed:", error);
            toast.error("Homework submission failed.");
        } finally {
            setUploading(false);
            setSelectedHw(null);
            setSelectedFile(null);
        }
    };

    // --- TEACHER HANDLERS ---
    const handleCreateHomework = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim() || newTitle.trim().length < 3) {
            toast.error("Homework title must be at least 3 characters long!");
            return;
        }
        if (!newDesc.trim() || newDesc.trim().length < 5) {
            toast.error("Please provide detailed homework instructions (min 5 characters).");
            return;
        }
        if (!newDue) {
            toast.error("Please set a submission deadline date.");
            return;
        }
        if (!newClassName.trim()) {
            toast.error("Please specify the target class.");
            return;
        }

        try {
            const response = await api.post<{ data: any }>("/academics/homework", {
                subject: newSubject,
                title: newTitle.trim(),
                description: newDesc.trim(),
                className: newClassName.trim(),
                section: newSection.trim(),
                dueDate: newDue
            });
            const item = response.data.data;
            setHomeworkList(prev => [{
                id: item._id,
                subject: item.subject,
                title: item.title,
                description: item.description,
                teacher: user?.name || "Teacher",
                issuedDate: item.createdAt,
                dueDate: item.dueDate,
                status: "PENDING"
            }, ...prev]);
            toast.success("Homework published to students!");
            setShowCreateModal(false);
            setNewTitle("");
            setNewDesc("");
            setNewDue("");
            setNewClassName("");
            setNewSection("");
        } catch (error) {
            console.error("Homework creation failed:", error);
            toast.error("Homework could not be published.");
        }
    };

    const handleGradeSubmission = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSubmission) return;

        if (!gradeFeedback.trim() || gradeFeedback.trim().length < 3) {
            toast.error("Please provide evaluation feedback (min 3 characters).");
            return;
        }

        const saveGrade = async () => {
            try {
                await api.patch(`/academics/homework/submissions/${selectedSubmission.id}/grade`, {
                    score: gradeScore,
                    feedback: gradeFeedback.trim()
                });
                setSubmissions(prev => prev.map(sub => sub.id === selectedSubmission.id
                    ? { ...sub, status: "GRADED", score: gradeScore, feedback: gradeFeedback }
                    : sub
                ));
                toast.success(`Submission graded: ${gradeScore}`);
                setShowGradeModal(false);
                setSelectedSubmission(null);
                setGradeFeedback("");
            } catch (error) {
                console.error("Homework grading failed:", error);
                toast.error("Homework grade could not be saved.");
            }
        };
        void saveGrade();
    };

    // --- STATUS HELPERS ---
    const getStatusIcon = (status: string) => {
        switch (status) {
            case "PENDING":
                return <Clock size={16} className="text-amber-500" />;
            case "SUBMITTED":
                return <CheckCircle2 size={16} className="text-blue-500" />;
            case "GRADED":
                return <CheckCircle2 size={16} className="text-emerald-500" />;
            case "LATE":
                return <AlertCircle size={16} className="text-red-500" />;
            default:
                return null;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return <span className="rounded bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xxs font-bold text-amber-700">Pending</span>;
            case "SUBMITTED":
                return <span className="rounded bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xxs font-bold text-blue-700">Submitted</span>;
            case "GRADED":
                return <span className="rounded bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xxs font-bold text-emerald-700">Graded</span>;
            case "LATE":
                return <span className="rounded bg-red-50 border border-red-200 px-2.5 py-0.5 text-xxs font-bold text-red-700">Late</span>;
            default:
                return null;
        }
    };

    // --- RENDER TEACHER ---
    const renderTeacherView = () => {
        return (
            <div className="space-y-8 animate-in fade-in duration-300">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                            <ClipboardList size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Homework & Submissions</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Publish new homework tasks, review files, and submit grading feedback</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2.5 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                    >
                        <Plus size={16} /> Publish Homework
                    </button>
                </div>

                {/* Submissions Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Student Submission Review Desk</h3>
                        
                        {/* View Switcher */}
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                            <button
                                onClick={() => setSubmissionViewMode("grid")}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    submissionViewMode === "grid"
                                        ? "bg-white text-blue-600 shadow-xs"
                                        : "text-slate-500 hover:text-slate-800"
                                }`}
                                title="Card Grid View"
                            >
                                <LayoutGrid size={13} />
                                <span>Cards</span>
                            </button>
                            <button
                                onClick={() => setSubmissionViewMode("table")}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    submissionViewMode === "table"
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
                    
                    {submissionViewMode === "grid" ? (
                        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {submissions.map((sub) => (
                                <div
                                    key={sub.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-4.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:border-blue-200 group"
                                >
                                    <div className="space-y-3">
                                        {/* Card Header */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h4 className="font-extrabold text-slate-800 text-sm">
                                                    {sub.studentName}
                                                </h4>
                                                <span className="inline-block mt-1 text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                                                    {sub.subject}
                                                </span>
                                            </div>
                                            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded shrink-0 ${
                                                sub.status === "GRADED" 
                                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                                                    : "bg-blue-50 text-blue-700 border border-blue-100"
                                            }`}>
                                                {sub.status === "GRADED" ? `Graded (${sub.score})` : "Pending Evaluation"}
                                            </span>
                                        </div>

                                        {/* Assignment Title */}
                                        <p className="text-xs font-semibold text-slate-700 bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                                            {sub.hwTitle}
                                        </p>

                                        {/* Submitted File Button */}
                                        <button 
                                            onClick={() => toast.success(`Viewing file: ${sub.submittedFile}`)}
                                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/60 hover:bg-blue-50/50 hover:border-blue-200 text-blue-600 text-xs font-semibold transition cursor-pointer"
                                        >
                                            <span className="flex items-center gap-1.5 truncate">
                                                <FileText size={14} className="shrink-0" />
                                                <span className="truncate">{sub.submittedFile}</span>
                                            </span>
                                            <span className="text-[10px] uppercase font-bold text-slate-400">Preview</span>
                                        </button>

                                        {/* Feedback if available */}
                                        {sub.feedback && (
                                            <div className="text-[11px] text-slate-500 italic bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                                                Feedback: {sub.feedback}
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer & Action */}
                                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                                            <Calendar size={12} className="text-slate-400" />
                                            {sub.submittedDate}
                                        </span>

                                        {sub.status === "SUBMITTED" ? (
                                            <button
                                                onClick={() => {
                                                    setSelectedSubmission(sub);
                                                    setShowGradeModal(true);
                                                }}
                                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-3 py-1.5 text-xs transition cursor-pointer shadow-xs active:scale-95"
                                            >
                                                Evaluate
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => {
                                                    setSelectedSubmission(sub);
                                                    setGradeScore(sub.score || "A+");
                                                    setGradeFeedback(sub.feedback || "");
                                                    setShowGradeModal(true);
                                                }}
                                                className="text-slate-600 hover:bg-slate-100 font-bold border border-slate-200 rounded-lg px-3 py-1.5 text-xs cursor-pointer transition active:scale-95"
                                            >
                                                Edit Grade
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase">
                                            <th className="px-6 py-3">Student</th>
                                            <th className="px-6 py-3">Subject</th>
                                            <th className="px-6 py-3">Assignment Title</th>
                                            <th className="px-6 py-3">Submitted File</th>
                                            <th className="px-6 py-3">Date</th>
                                            <th className="px-6 py-3">Status</th>
                                            <th className="px-6 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                                        {submissions.map((sub) => (
                                            <tr key={sub.id} className="hover:bg-slate-50/50 transition">
                                                <td className="px-6 py-4 text-slate-800 font-bold">{sub.studentName}</td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                                                        {sub.subject}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-slate-500">{sub.hwTitle}</td>
                                                <td className="px-6 py-4">
                                                    <button 
                                                        onClick={() => toast.success(`Viewing file: ${sub.submittedFile}`)}
                                                        className="flex items-center gap-1.5 text-blue-600 hover:underline text-xxs cursor-pointer"
                                                    >
                                                        <FileText size={12} /> {sub.submittedFile}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 text-slate-450">{sub.submittedDate}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-xxs font-bold px-2.5 py-0.5 rounded ${
                                                        sub.status === "GRADED" 
                                                            ? "bg-emerald-50 text-emerald-705 border border-emerald-100" 
                                                            : "bg-blue-50 text-blue-705 border border-blue-100"
                                                    }`}>
                                                        {sub.status === "GRADED" ? `Graded (${sub.score})` : "Pending Evaluation"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {sub.status === "SUBMITTED" ? (
                                                        <button
                                                            onClick={() => {
                                                                setSelectedSubmission(sub);
                                                                setShowGradeModal(true);
                                                            }}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded px-2.5 py-1.5 text-xxs transition cursor-pointer"
                                                        >
                                                            Evaluate
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                setSelectedSubmission(sub);
                                                                setGradeScore(sub.score || "A+");
                                                                setGradeFeedback(sub.feedback || "");
                                                                setShowGradeModal(true);
                                                            }}
                                                            className="text-slate-500 hover:bg-slate-100 font-semibold border border-slate-200 rounded px-2.5 py-1.5 text-xxs cursor-pointer"
                                                        >
                                                            Edit Grade
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Published Homework list */}
                <div className="space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-450 uppercase tracking-wider">Recently Published Tasks</h3>
                    <div className="grid gap-6 md:grid-cols-2">
                        {homeworkList.map((item) => (
                            <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                                        {item.subject}
                                    </span>
                                    <span className="text-xxs text-slate-450 font-bold">Due: {item.dueDate}</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm leading-snug">{item.title}</h4>
                                    <p className="text-xxs text-slate-500 mt-1 leading-relaxed">{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Create HW Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">Publish New Homework</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Students in the assigned class will see this homework instantly.</p>
                            </div>
                            <form onSubmit={handleCreateHomework} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Subject</label>
                                    <select
                                        value={newSubject}
                                        onChange={(e) => setNewSubject(e.target.value)}
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 cursor-pointer"
                                    >
                                        <option value="Mathematics">Mathematics</option>
                                        <option value="Physics">Physics</option>
                                        <option value="Chemistry">Chemistry</option>
                                        <option value="English Literature">English Literature</option>
                                        <option value="Computer Science">Computer Science</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Homework Title</label>
                                    <input
                                        type="text"
                                        value={newTitle}
                                        onChange={(e) => setNewTitle(e.target.value)}
                                        placeholder="e.g. Chapter 4 Equations Ex 4.2"
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">Class</label>
                                        <input
                                            type="text"
                                            value={newClassName}
                                            onChange={(e) => setNewClassName(e.target.value)}
                                            placeholder="e.g. Class 10"
                                            required
                                            className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">Section</label>
                                        <input
                                            type="text"
                                            value={newSection}
                                            onChange={(e) => setNewSection(e.target.value)}
                                            placeholder="Optional"
                                            className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Instructions / Description</label>
                                    <textarea
                                        value={newDesc}
                                        onChange={(e) => setNewDesc(e.target.value)}
                                        placeholder="Explain what exercises or questions need solving..."
                                        rows={4}
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 resize-none"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Due Date</label>
                                    <input
                                        type="date"
                                        value={newDue}
                                        onChange={(e) => setNewDue(e.target.value)}
                                        min={new Date().toISOString().split("T")[0]}
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                    />
                                </div>
                                <div className="flex gap-3 justify-end pt-2">
                                    <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-650 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/20">
                                        Publish Task
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Grade Submission Modal */}
                {showGradeModal && selectedSubmission && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setShowGradeModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">Evaluate Homework Submission</h3>
                                <p className="text-xs text-slate-505 mt-0.5">Evaluating: <span className="font-bold">{selectedSubmission.studentName}</span> for {selectedSubmission.hwTitle}</p>
                            </div>
                            <form onSubmit={handleGradeSubmission} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-705">Grade / Score</label>
                                    <select
                                        value={gradeScore}
                                        onChange={(e) => setGradeScore(e.target.value)}
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 cursor-pointer"
                                    >
                                        <option value="A+ (9.5/10)">A+ (9.5/10)</option>
                                        <option value="A (9.0/10)">A (9.0/10)</option>
                                        <option value="B+ (8.0/10)">B+ (8.0/10)</option>
                                        <option value="B (7.5/10)">B (7.5/10)</option>
                                        <option value="C (6.0/10)">C (6.0/10)</option>
                                        <option value="Needs Revision">Needs Revision / Resubmit</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-705">Evaluation Feedback / Comments</label>
                                    <textarea
                                        value={gradeFeedback}
                                        onChange={(e) => setGradeFeedback(e.target.value)}
                                        placeholder="Add remarks or instructions on what was good or needs corrections..."
                                        rows={4}
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 resize-none"
                                    />
                                </div>
                                <div className="flex gap-3 justify-end pt-2">
                                    <button type="button" onClick={() => setShowGradeModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-650 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/20">
                                        Save Grades
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // --- RENDER STUDENT ---
    const renderStudentView = () => {
        return (
            <div className="space-y-8 animate-in fade-in duration-300">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                            <ClipboardList size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Homework Dashboard</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Submit home assignments, check deadlines, and review grading feedback</p>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {(["ALL", "PENDING", "SUBMITTED", "GRADED", "LATE"] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition border cursor-pointer shrink-0 ${
                                filter === tab
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
                                    : "bg-white text-slate-650 border-slate-202 hover:bg-slate-50"
                            }`}
                        >
                            {tab === "ALL" ? "All Tasks" : tab.charAt(0) + tab.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>

                {/* Homework List Grid */}
                <div className="grid gap-6 md:grid-cols-2">
                    {filteredHomework.length > 0 ? (
                        filteredHomework.map((item) => (
                            <div 
                                key={item.id}
                                className="rounded-2xl border border-slate-202 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-slate-350 transition duration-200"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-extrabold text-blue-605 bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1 font-mono">
                                            {item.subject}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(item.status)}
                                            {getStatusBadge(item.status)}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">{item.title}</h3>
                                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.description}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-2 text-xs font-semibold text-slate-500 border-t border-slate-100">
                                        <div className="flex items-center gap-1.5">
                                            <User size={14} className="text-slate-400" />
                                            <span>Teacher: {item.teacher}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 justify-end">
                                            <Calendar size={14} className="text-slate-400" />
                                            <span>Due Date: {item.dueDate}</span>
                                        </div>
                                    </div>

                                    {item.status === "GRADED" && (
                                        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-2 mt-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-emerald-700 font-extrabold uppercase tracking-wide">Grade Received</span>
                                                <span className="font-bold text-slate-800 text-sm">{item.score}</span>
                                            </div>
                                            {item.feedback && (
                                                <p className="text-xxs text-slate-500 italic mt-1 bg-white p-2 rounded-lg border border-slate-100 leading-relaxed">
                                                    "{item.feedback}"
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {item.submissionFile && (
                                        <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-205 p-2 px-3 text-xs text-slate-655 w-fit">
                                            <FileText size={14} className="text-slate-400" />
                                            <span className="font-semibold truncate max-w-[200px]">{item.submissionFile}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                                    {item.status === "PENDING" || item.status === "LATE" ? (
                                        <button
                                            onClick={() => handleOpenSubmit(item)}
                                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                                        >
                                            <Upload size={14} /> Submit Homework
                                        </button>
                                    ) : (
                                        <button 
                                            disabled
                                            className="bg-slate-100 text-slate-400 font-bold border border-slate-200 rounded-lg px-4 py-2 text-xs"
                                        >
                                            Already Submitted
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-slate-202">
                            <ClipboardList className="mx-auto text-slate-300 mb-3" size={40} />
                            <h4 className="font-bold text-slate-700 text-base">No Homework Found</h4>
                            <p className="text-xs text-slate-400 mt-1">There are no tasks matching your active filter.</p>
                        </div>
                    )}
                </div>

                {/* Submission Modal */}
                {selectedHw && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-202 bg-white p-6 shadow-xl space-y-6 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setSelectedHw(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-655 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <span className="text-xxs font-extrabold text-blue-600 bg-blue-50 rounded px-2 py-0.5 border border-blue-100 uppercase tracking-wide">
                                    {selectedHw.subject}
                                </span>
                                <h3 className="font-bold text-slate-800 text-lg mt-2">{selectedHw.title}</h3>
                                <p className="text-xs text-slate-500 mt-1">Submit your homework document (PDF, Word, or Image file).</p>
                            </div>
                            <form onSubmit={handleSubmitHomework} className="space-y-4">
                                <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-6 text-center cursor-pointer transition relative">
                                    <input
                                        type="file"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        accept=".pdf,.doc,.docx,.jpg,.png"
                                    />
                                    <Upload size={28} className="mx-auto text-slate-400 mb-2" />
                                    {fileName ? (
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-slate-800">Selected File:</p>
                                            <p className="text-xs text-blue-605 font-bold truncate px-4">{fileName}</p>
                                        </div>
                                    ) : (
                                        <div>
                                            <p className="text-xs font-semibold text-slate-700">Click to browse or drag & drop</p>
                                            <p className="text-xxs text-slate-400 mt-0.5">Supports PDF, DOCX, JPG, PNG up to 10MB</p>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Add a note (Optional)</label>
                                    <textarea
                                        value={studentNotes}
                                        onChange={(e) => setStudentNotes(e.target.value)}
                                        placeholder="Write a message to your teacher..."
                                        rows={3}
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none bg-slate-50/50"
                                    />
                                </div>
                                <div className="flex gap-3 justify-end pt-2">
                                    <button type="button" onClick={() => setSelectedHw(null)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-650 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={uploading} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-50">
                                        {uploading ? (
                                            <>
                                                <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                Uploading...
                                            </>
                                        ) : (
                                            "Submit Solutions"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return isTeacher ? renderTeacherView() : renderStudentView();
};

export default Homework;
