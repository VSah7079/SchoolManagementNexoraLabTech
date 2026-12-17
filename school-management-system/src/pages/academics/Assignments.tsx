import { useEffect, useState } from "react";
import { Trophy, Calendar, FileCode, CheckCircle, Clock, AlertTriangle, Upload, X, HelpCircle, Plus } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-hot-toast";
import api from "../../services/api";

interface AssignmentItem {
    id: string;
    subject: string;
    title: string;
    description: string;
    weight: string; // e.g. "15% of Term Grade"
    maxMarks: number;
    dueDate: string;
    status: "PENDING" | "SUBMITTED" | "GRADED" | "LATE";
    submissionFile?: string;
    marksObtained?: number;
    feedback?: string;
}

interface StudentSubmission {
    id: string;
    studentName: string;
    subject: string;
    asgTitle: string;
    submittedFile: string;
    submittedDate: string;
    maxMarks: number;
    status: "SUBMITTED" | "GRADED";
    marksObtained?: number;
    feedback?: string;
}

const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
    {
        id: "asg1",
        subject: "Computer Science",
        title: "Database Management Python Integration Project",
        description: "Develop a library management system database interface using Python SQLite3. Implement CRUD operations and submit the main.py script and relational schema diagrams.",
        weight: "20% of Term Grade",
        maxMarks: 50,
        dueDate: "2026-08-28",
        status: "PENDING"
    },
    {
        id: "asg2",
        subject: "Chemistry",
        title: "Salt Analysis Laboratory File Report",
        description: "Submit a laboratory report detailing qualitative analysis for acidic and basic radicals (Group 1 to Group 6). Outline observation tables, confirmatory tests, and chemical reactions.",
        weight: "15% of Term Grade",
        maxMarks: 30,
        dueDate: "2026-08-25",
        status: "PENDING"
    },
    {
        id: "asg3",
        subject: "Physics",
        title: "Ohm's Law Verification Experiment Sheet",
        description: "Verify Ohm's law using voltmeter-ammeter method. Plot V-I characteristics, determine slope resistance, and describe key experimental precautions.",
        weight: "10% of Term Grade",
        maxMarks: 20,
        dueDate: "2026-08-14",
        status: "GRADED",
        submissionFile: "ohms_law_report.pdf",
        marksObtained: 19,
        feedback: "Excellent experimental setup description. Graph plotting is neat and points are correctly plotted. A very detailed report."
    },
    {
        id: "asg4",
        subject: "Mathematics",
        title: "Trigonometric Identites Assignment",
        description: "Prove the set of 20 trigonometric identities uploaded in the study files directory. Highlight intermediate formulas and algebraic proofs.",
        weight: "10% of Term Grade",
        maxMarks: 20,
        dueDate: "2026-08-16",
        status: "SUBMITTED",
        submissionFile: "trig_identities_solved.pdf"
    }
];

const INITIAL_SUBMISSIONS: StudentSubmission[] = [
    {
        id: "sub1",
        studentName: "Rahul Kumar",
        subject: "Mathematics",
        asgTitle: "Trigonometric Identites Assignment",
        submittedFile: "trig_identities_solved.pdf",
        submittedDate: "2026-08-16",
        maxMarks: 20,
        status: "SUBMITTED"
    },
    {
        id: "sub2",
        studentName: "Priya Patel",
        subject: "Physics",
        asgTitle: "Ohm's Law Verification Experiment Sheet",
        submittedFile: "priya_ohms_law.pdf",
        submittedDate: "2026-08-13",
        maxMarks: 20,
        status: "GRADED",
        marksObtained: 18,
        feedback: "Graph is drawn correctly. Calculations show minor rounding mistakes but overall good effort."
    },
    {
        id: "sub3",
        studentName: "Karan Singh",
        subject: "Computer Science",
        asgTitle: "Database Management Python Integration Project",
        submittedFile: "karan_library_db.zip",
        submittedDate: "2026-08-19",
        maxMarks: 50,
        status: "SUBMITTED"
    }
];

const Assignments = () => {
    const { user } = useAuth();
    const role = user?.role || "DIRECTOR";
    const isTeacher = ["TEACHER", "DIRECTOR", "PRINCIPAL"].includes(role);

    // --- STUDENT STATES ---
    const [assignmentsList, setAssignmentsList] = useState<AssignmentItem[]>([]);
    const [selectedAsg, setSelectedAsg] = useState<AssignmentItem | null>(null);
    const [fileName, setFileName] = useState("");
    const [uploading, setUploading] = useState(false);

    // --- TEACHER STATES ---
    const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showGradeModal, setShowGradeModal] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<StudentSubmission | null>(null);

    // Form fields for new Assignment
    const [newSubject, setNewSubject] = useState("Computer Science");
    const [newTitle, setNewTitle] = useState("");
    const [newDesc, setNewDesc] = useState("");
    const [newWeight, setNewWeight] = useState("10% of Term Grade");
    const [newMaxMarks, setNewMaxMarks] = useState(20);
    const [newDue, setNewDue] = useState("");
    const [newClassName, setNewClassName] = useState("");
    const [newSection, setNewSection] = useState("");

    // Grading fields
    const [gradeScore, setGradeScore] = useState(18);
    const [gradeFeedback, setGradeFeedback] = useState("");

    useEffect(() => {
        const loadAssignments = async () => {
            try {
                const assignmentResponse = await api.get("/academics/assignments");
                setAssignmentsList((assignmentResponse.data.data || []).map((item: any) => ({
                    id: item._id,
                    subject: item.subject,
                    title: item.title,
                    description: item.description,
                    weight: item.weight || "",
                    maxMarks: item.maxMarks,
                    dueDate: item.dueDate?.slice(0, 10),
                    status: item.status || "PENDING"
                })));
                if (isTeacher) {
                    const submissionResponse = await api.get("/academics/assignments/submissions");
                    setSubmissions((submissionResponse.data.data || []).map((item: any) => ({
                        id: item._id,
                        studentName: item.studentId?.name || "Student",
                        subject: item.assignmentId?.subject || "",
                        asgTitle: item.assignmentId?.title || "",
                        submittedFile: item.fileName,
                        submittedDate: item.submittedAt?.slice(0, 10),
                        maxMarks: item.assignmentId?.maxMarks || 0,
                        status: item.status,
                        marksObtained: item.marksObtained,
                        feedback: item.feedback
                    })));
                }
            } catch (error) {
                console.error("Assignments could not be loaded:", error);
                toast.error("Assignments could not be loaded.");
            }
        };
        void loadAssignments();
    }, [isTeacher]);

    // --- STUDENT HANDLERS ---
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fileName) {
            toast.error("Please upload a file");
            return;
        }

        if (!selectedAsg) return;
        setUploading(true);
        try {
            const input = document.querySelector<HTMLInputElement>('input[type="file"]');
            const file = input?.files?.[0];
            if (!file) throw new Error("No file selected");
            const formData = new FormData();
            formData.append("file", file);
            const uploadResponse = await api.post("/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
            await api.post(`/academics/assignments/${selectedAsg.id}/submissions`, {
                fileUrl: uploadResponse.data.data.url,
                fileName: uploadResponse.data.data.originalName
            });
            setAssignmentsList(prev => prev.map(item => item.id === selectedAsg.id
                ? { ...item, status: "SUBMITTED", submissionFile: fileName }
                : item
            ));
            toast.success("Assignment submitted successfully!");
            setSelectedAsg(null);
        } catch (error) {
            console.error("Assignment submission failed:", error);
            toast.error("Assignment submission failed.");
        } finally {
            setUploading(false);
        }
    };

    // --- TEACHER HANDLERS ---
    const handleCreateAssignment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim() || newTitle.trim().length < 3) {
            toast.error("Assignment title must be at least 3 characters long!");
            return;
        }
        if (!newDesc.trim() || newDesc.trim().length < 5) {
            toast.error("Please provide a meaningful assignment description (min 5 characters).");
            return;
        }
        if (!newDue) {
            toast.error("Please specify a submission due date.");
            return;
        }
        if (!newClassName.trim()) {
            toast.error("Please specify the target class.");
            return;
        }
        if (newMaxMarks < 1 || newMaxMarks > 100) {
            toast.error("Maximum marks must be between 1 and 100.");
            return;
        }

        try {
            const response = await api.post("/academics/assignments", {
                subject: newSubject, title: newTitle.trim(), description: newDesc.trim(),
                weight: newWeight, maxMarks: newMaxMarks, className: newClassName.trim(), section: newSection.trim(), dueDate: newDue
            });
            const item = response.data.data;
            setAssignmentsList(prev => [{
                id: item._id, subject: item.subject, title: item.title, description: item.description,
                weight: item.weight, maxMarks: item.maxMarks, dueDate: item.dueDate.slice(0, 10), status: "PENDING"
            }, ...prev]);
            toast.success("Assignment created and published!");
            setShowCreateModal(false);
            setNewTitle("");
            setNewDesc("");
            setNewDue("");
            setNewClassName("");
            setNewSection("");
        } catch (error) {
            console.error("Assignment creation failed:", error);
            toast.error("Assignment could not be created.");
        }
    };

    const handleGradeSubmission = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSubmission) return;

        if (isNaN(gradeScore) || gradeScore < 0) {
            toast.error("Marks cannot be negative!");
            return;
        }

        if (gradeScore > selectedSubmission.maxMarks) {
            toast.error(`Marks entered (${gradeScore}) cannot exceed max marks (${selectedSubmission.maxMarks})!`);
            return;
        }

        if (!gradeFeedback.trim() || gradeFeedback.trim().length < 3) {
            toast.error("Please provide constructive evaluation feedback (min 3 characters).");
            return;
        }

        try {
            await api.patch(`/academics/assignments/submissions/${selectedSubmission.id}/grade`, {
                marksObtained: gradeScore, feedback: gradeFeedback.trim()
            });
            setSubmissions(prev => prev.map(sub => sub.id === selectedSubmission.id
                ? { ...sub, status: "GRADED", marksObtained: gradeScore, feedback: gradeFeedback }
                : sub
            ));
            toast.success(`Graded Successfully: ${gradeScore}/${selectedSubmission.maxMarks}`);
            setShowGradeModal(false);
            setSelectedSubmission(null);
            setGradeFeedback("");
        } catch (error) {
            console.error("Assignment grading failed:", error);
            toast.error("Assignment grade could not be saved.");
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100 flex items-center gap-1"><Clock size={11} /> Pending</span>;
            case "SUBMITTED":
                return <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex items-center gap-1"><CheckCircle size={11} /> Submitted</span>;
            case "GRADED":
                return <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1"><CheckCircle size={11} /> Graded</span>;
            case "LATE":
                return <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100 flex items-center gap-1"><AlertTriangle size={11} /> Overdue</span>;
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
                            <Trophy size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-805">Projects & Practical Files</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Manage student assignments, evaluate submitted files, and assign grade weightage</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2.5 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                    >
                        <Plus size={16} /> Create Assignment
                    </button>
                </div>

                {/* Submissions Section */}
                <div className="space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-450 uppercase tracking-wider">Submissions Evaluator</h3>
                    
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-slate-55 border-b border-slate-200 font-bold text-slate-550 uppercase">
                                        <th className="px-6 py-3">Student</th>
                                        <th className="px-6 py-3">Course</th>
                                        <th className="px-6 py-3">Project Title</th>
                                        <th className="px-6 py-3">Deliverable</th>
                                        <th className="px-6 py-3">Submission Date</th>
                                        <th className="px-6 py-3">Evaluation Status</th>
                                        <th className="px-6 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-705 font-semibold">
                                    {submissions.map((sub) => (
                                        <tr key={sub.id} className="hover:bg-slate-50/50 transition">
                                            <td className="px-6 py-4 text-slate-800 font-bold">{sub.studentName}</td>
                                            <td className="px-6 py-4">
                                                <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 font-mono">
                                                    {sub.subject}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-505">{sub.asgTitle}</td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => toast.success(`Accessing file: ${sub.submittedFile}`)}
                                                    className="flex items-center gap-1.5 text-blue-600 hover:underline text-xxs cursor-pointer"
                                                >
                                                    <FileCode size={12} /> {sub.submittedFile}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 text-slate-450">{sub.submittedDate}</td>
                                            <td className="px-6 py-4">
                                                <span className={`text-xxs font-bold px-2.5 py-0.5 rounded ${
                                                    sub.status === "GRADED" 
                                                        ? "bg-emerald-50 text-emerald-705 border border-emerald-100" 
                                                        : "bg-blue-50 text-blue-705 border border-blue-100"
                                                }`}>
                                                    {sub.status === "GRADED" ? `Graded (${sub.marksObtained}/${sub.maxMarks})` : "Pending Evaluation"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {sub.status === "SUBMITTED" ? (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedSubmission(sub);
                                                            setGradeScore(Math.floor(sub.maxMarks * 0.9));
                                                            setShowGradeModal(true);
                                                        }}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded px-2.5 py-1.5 text-xxs transition cursor-pointer"
                                                    >
                                                        Grade File
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedSubmission(sub);
                                                            setGradeScore(sub.marksObtained || 0);
                                                            setGradeFeedback(sub.feedback || "");
                                                            setShowGradeModal(true);
                                                        }}
                                                        className="text-slate-500 hover:bg-slate-100 font-semibold border border-slate-200 rounded px-2.5 py-1.5 text-xxs cursor-pointer"
                                                    >
                                                        Review
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Published Assignments list */}
                <div className="space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-455 uppercase tracking-wider">Active Project Assignments</h3>
                    <div className="grid gap-6 md:grid-cols-2">
                        {assignmentsList.map((item) => (
                            <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-705 border border-blue-100 font-mono">
                                        {item.subject}
                                    </span>
                                    <span className="text-xxs text-slate-400 font-semibold">Weight: <span className="text-slate-705 font-bold">{item.weight}</span></span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm leading-snug">{item.title}</h4>
                                    <p className="text-xxs text-slate-500 mt-1 leading-relaxed">{item.description}</p>
                                </div>
                                <div className="flex items-center gap-1.5 text-xxs font-semibold text-slate-450 border-t border-slate-100 pt-2.5">
                                    <Calendar size={12} className="text-slate-350" />
                                    <span>Deadline: {item.dueDate}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Create Assignment Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setShowCreateModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">Create New Assignment</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Define academic criteria, grade weightage, and submission parameters.</p>
                            </div>
                            <form onSubmit={handleCreateAssignment} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Course Subject</label>
                                    <select
                                        value={newSubject}
                                        onChange={(e) => setNewSubject(e.target.value)}
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 cursor-pointer font-semibold"
                                    >
                                        <option value="Computer Science">Computer Science</option>
                                        <option value="Physics">Physics</option>
                                        <option value="Chemistry">Chemistry</option>
                                        <option value="Mathematics">Mathematics</option>
                                        <option value="English Literature">English Literature</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Assignment Title</label>
                                    <input
                                        type="text"
                                        value={newTitle}
                                        onChange={(e) => setNewTitle(e.target.value)}
                                        placeholder="e.g., Python SQLite Database Project"
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">Class</label>
                                        <input
                                            value={newClassName}
                                            onChange={(e) => setNewClassName(e.target.value)}
                                            placeholder="e.g., Class 10"
                                            required
                                            className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">Section</label>
                                        <input
                                            value={newSection}
                                            onChange={(e) => setNewSection(e.target.value)}
                                            placeholder="Optional"
                                            className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Description / Guidelines</label>
                                    <textarea
                                        value={newDesc}
                                        onChange={(e) => setNewDesc(e.target.value)}
                                        placeholder="Outline detailed experiment procedures or coding constraints..."
                                        rows={4}
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 resize-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">Grade Weightage</label>
                                        <input
                                            type="text"
                                            value={newWeight}
                                            onChange={(e) => setNewWeight(e.target.value)}
                                            placeholder="e.g. 15% of Term Grade"
                                            required
                                            className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">Max Marks</label>
                                        <input
                                            type="number"
                                            value={newMaxMarks}
                                            onChange={(e) => setNewMaxMarks(Number(e.target.value))}
                                            min={5}
                                            max={100}
                                            required
                                            className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Submission Due Date</label>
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
                                        Create Assignment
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
                                <h3 className="font-bold text-slate-800 text-lg">Score Project File</h3>
                                <p className="text-xs text-slate-505 mt-0.5">Evaluating: <span className="font-bold">{selectedSubmission.studentName}</span> for {selectedSubmission.asgTitle}</p>
                            </div>
                            <form onSubmit={handleGradeSubmission} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-705">Marks Obtained (Out of {selectedSubmission.maxMarks})</label>
                                    <input
                                        type="number"
                                        value={gradeScore}
                                        onChange={(e) => setGradeScore(Number(e.target.value))}
                                        min={0}
                                        max={selectedSubmission.maxMarks}
                                        required
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 font-bold text-slate-850"
                                    />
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
                                        Submit Scores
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
                            <Trophy size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Academic Projects & Assignments</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Submit major term projects, practical logs, and check scoring weightage</p>
                        </div>
                    </div>
                </div>

                {/* Assignments Grid */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {assignmentsList.map((asg) => (
                        <div 
                            key={asg.id}
                            className="rounded-2xl border border-slate-202 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-blue-105 transition-all duration-205"
                        >
                            <div className="space-y-5">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 font-mono">
                                            {asg.subject}
                                        </span>
                                        <span className="text-xxs block font-semibold text-slate-400 mt-1">
                                            Weightage: <span className="text-slate-707 font-bold">{asg.weight}</span>
                                        </span>
                                    </div>
                                    {getStatusBadge(asg.status)}
                                </div>

                                <div>
                                    <h3 className="font-bold text-slate-850 text-base">{asg.title}</h3>
                                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{asg.description}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-3 border border-slate-101 text-xs font-semibold text-slate-600">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar size={14} className="text-slate-400" />
                                        <span>Deadline: {asg.dueDate}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 justify-end">
                                        <HelpCircle size={14} className="text-slate-400" />
                                        <span>Max Marks: {asg.maxMarks} Marks</span>
                                    </div>
                                </div>

                                {asg.submissionFile && (
                                    <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg p-2.5 px-3.5 text-xs text-slate-650">
                                        <div className="flex items-center gap-2">
                                            <FileCode size={14} className="text-blue-505" />
                                            <span className="font-semibold truncate max-w-[200px]">{asg.submissionFile}</span>
                                        </div>
                                        <span className="text-xxs font-bold text-blue-600 uppercase tracking-wide">Uploaded File</span>
                                    </div>
                                )}

                                {asg.status === "GRADED" && (
                                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-2.5">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="font-extrabold text-emerald-700 tracking-wide uppercase">Evaluated Marks</span>
                                            <span className="font-bold text-slate-800 text-sm">
                                                <span className="text-emerald-600 text-base">{asg.marksObtained}</span> / {asg.maxMarks}
                                            </span>
                                        </div>
                                        {asg.feedback && (
                                            <p className="text-xxs text-slate-505 italic mt-1 bg-white p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                                                "{asg.feedback}"
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                                {asg.status === "PENDING" || asg.status === "LATE" ? (
                                    <button
                                        onClick={() => {
                                            setSelectedAsg(asg);
                                            setFileName("");
                                        }}
                                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                                    >
                                        <Upload size={14} /> Submit Project File
                                    </button>
                                ) : (
                                    <button 
                                        disabled
                                        className="bg-slate-101 text-slate-400 font-bold border border-slate-200 rounded-lg px-4 py-2 text-xs"
                                    >
                                        File Received
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Submission Modal */}
                {selectedAsg && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-202 bg-white p-6 shadow-xl space-y-6 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setSelectedAsg(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-655 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <span className="text-xxs font-extrabold text-blue-600 bg-blue-50 rounded px-2 py-0.5 border border-blue-100 uppercase tracking-wide">
                                    {selectedAsg.subject} Project
                                </span>
                                <h3 className="font-bold text-slate-800 text-lg mt-2">{selectedAsg.title}</h3>
                                <p className="text-xs text-slate-500 mt-1">Submit your project deliverables. Max marks weightage is {selectedAsg.weight}.</p>
                            </div>
                            <form onSubmit={handleFormSubmit} className="space-y-5">
                                <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-8 text-center cursor-pointer transition relative">
                                    <input
                                        type="file"
                                        onChange={handleFileSelect}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        accept=".pdf,.zip,.py,.doc,.docx"
                                    />
                                    <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                                    {fileName ? (
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-slate-800">Target File:</p>
                                            <p className="text-xs text-blue-605 font-bold truncate px-4">{fileName}</p>
                                        </div>
                                    ) : (
                                        <div>
                                            <p className="text-xs font-semibold text-slate-700">Click to search files or drag & drop</p>
                                            <p className="text-xxs text-slate-400 mt-0.5">Supports PDF, ZIP, Python, and DOCX (Max 25MB)</p>
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-3 justify-end pt-2">
                                    <button type="button" onClick={() => setSelectedAsg(null)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-650 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={uploading} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-50">
                                        {uploading ? (
                                            <>
                                                <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                Submitting...
                                            </>
                                        ) : (
                                            "Confirm Upload"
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

export default Assignments;
