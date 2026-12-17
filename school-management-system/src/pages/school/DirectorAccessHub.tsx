import { useEffect, useMemo, useState } from "react";
import {
    Key,
    Mail,
    Users,
    GraduationCap,
    UserCheck,
    BookOpen,
    Plus,
    Copy,
    CheckCheck,
    CheckCircle2,
    AlertTriangle,
    Search,
    X,
    Loader2,
    ShieldCheck,
    Layers,
    Send,
    Link as LinkIcon,
    Trash2
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

interface UserAccountSummary {
    _id?: string;
    email?: string;
    status?: string;
}

interface AssignedClassEntry {
    className: string;
    section: string;
    subject: string;
}

interface TeacherRecord {
    _id: string;
    employeeId: string;
    name: string;
    department: string;
    subjects?: string[];
    phone: string;
    email: string;
    wing?: string;
    assignedClasses?: AssignedClassEntry[];
    userId?: UserAccountSummary | null;
}

interface StudentRecord {
    _id: string;
    admissionNumber: string;
    name: string;
    gender: "MALE" | "FEMALE" | "OTHER";
    dateOfBirth?: string;
    className: string;
    section: string;
    rollNumber?: string;
    fatherName: string;
    motherName: string;
    phone: string;
    email?: string;
    userId?: UserAccountSummary | null;
}

interface ParentRecord {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    occupation?: string;
    children?: Array<{ _id: string; name: string; admissionNumber: string; className: string; section: string }>;
    userId?: UserAccountSummary | null;
}

interface ClassRecord {
    _id: string;
    name: string;
    sections?: string[];
}

interface SectionRecord {
    _id?: string;
    id?: string;
    className: string;
    name: string;
    classTeacher?: string;
    roomNumber?: string;
    capacity?: number;
}

interface SubjectRecord {
    _id?: string;
    name: string;
    className?: string;
}

interface AccessHubStatus {
    smtpConfigured: boolean;
    smtpFrom?: string;
    schoolName?: string;
    schoolCode?: string;
    subdomain?: string;
}

interface GeneratedCredentialsResult {
    credentials: {
        schoolName: string;
        schoolCode: string;
        loginUrl: string;
        loginEmail: string;
        password: string;
        role: string;
    };
    recipientName: string;
    emailSent: boolean;
    emailWarning?: string;
}

type HubTab = "teachers" | "students" | "parents" | "sections";

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
        const resp = (err as { response?: { data?: { message?: string } } }).response;
        if (resp?.data?.message) return resp.data.message;
    }
    return fallback;
};

const DirectorAccessHub = () => {
    const [activeTab, setActiveTab] = useState<HubTab>("teachers");
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [classFilter, setClassFilter] = useState("ALL");

    const [accessStatus, setAccessStatus] = useState<AccessHubStatus | null>(null);
    const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
    const [students, setStudents] = useState<StudentRecord[]>([]);
    const [parents, setParents] = useState<ParentRecord[]>([]);
    const [classes, setClasses] = useState<ClassRecord[]>([]);
    const [sections, setSections] = useState<SectionRecord[]>([]);
    const [subjects, setSubjects] = useState<SubjectRecord[]>([]);

    // Modals & action states
    const [credModalTarget, setCredModalTarget] = useState<{
        type: "teacher" | "student" | "parent";
        id: string;
        name: string;
        currentEmail: string;
        hasAccount: boolean;
    } | null>(null);
    const [credEmail, setCredEmail] = useState("");
    const [credCustomPassword, setCredCustomPassword] = useState("");
    const [credSendEmail, setCredSendEmail] = useState(true);
    const [issuingCreds, setIssuingCreds] = useState(false);

    const [issuedResult, setIssuedResult] = useState<GeneratedCredentialsResult | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Teacher Class Assignment Modal
    const [assignTeacherTarget, setAssignTeacherTarget] = useState<TeacherRecord | null>(null);
    const [teacherAssignments, setTeacherAssignments] = useState<AssignedClassEntry[]>([]);
    const [newAssignClass, setNewAssignClass] = useState("");
    const [newAssignSection, setNewAssignSection] = useState("");
    const [newAssignSubject, setNewAssignSubject] = useState("");
    const [savingTeacherAssign, setSavingTeacherAssign] = useState(false);

    // Student Class & Parent Assignment Modal
    const [assignStudentTarget, setAssignStudentTarget] = useState<StudentRecord | null>(null);
    const [stuAssignClass, setStuAssignClass] = useState("");
    const [stuAssignSection, setStuAssignSection] = useState("");
    const [stuAssignRoll, setStuAssignRoll] = useState("");
    const [stuAssignParentId, setStuAssignParentId] = useState("");
    const [savingStudentAssign, setSavingStudentAssign] = useState(false);

    // Parent Link Children Modal
    const [linkParentTarget, setLinkParentTarget] = useState<ParentRecord | null>(null);
    const [selectedChildIds, setSelectedChildIds] = useState<string[]>([]);
    const [savingParentLinks, setSavingParentLinks] = useState(false);

    // Quick Create Modals
    const [showCreateTeacher, setShowCreateTeacher] = useState(false);
    const [newTeacher, setNewTeacher] = useState({
        name: "",
        employeeId: "",
        department: "Mathematics",
        subjects: "",
        phone: "",
        email: "",
        wing: "Secondary Wing"
    });
    const [creatingTeacher, setCreatingTeacher] = useState(false);

    const [showCreateStudent, setShowCreateStudent] = useState(false);
    const [newStudent, setNewStudent] = useState({
        name: "",
        admissionNumber: "",
        gender: "MALE" as "MALE" | "FEMALE" | "OTHER",
        dateOfBirth: "2014-04-10",
        className: "",
        section: "A",
        rollNumber: "",
        fatherName: "",
        motherName: "",
        phone: "",
        email: ""
    });
    const [creatingStudent, setCreatingStudent] = useState(false);

    const [showCreateParent, setShowCreateParent] = useState(false);
    const [newParent, setNewParent] = useState({
        name: "",
        phone: "",
        email: "",
        occupation: ""
    });
    const [creatingParent, setCreatingParent] = useState(false);

    const loadAllHubData = async () => {
        try {
            const [statusRes, tRes, sRes, pRes, cRes, secRes, subRes] = await Promise.allSettled([
                api.get<{ data: AccessHubStatus }>("/school/access-status"),
                api.get<{ data: TeacherRecord[] }>("/teachers"),
                api.get<{ data: StudentRecord[] }>("/students"),
                api.get<{ data: ParentRecord[] }>("/parents"),
                api.get<{ data: ClassRecord[] }>("/school/classes"),
                api.get<{ data: SectionRecord[] }>("/school/sections"),
                api.get<{ data: SubjectRecord[] }>("/school/subjects")
            ]);

            if (statusRes.status === "fulfilled" && statusRes.value.data?.data) {
                setAccessStatus(statusRes.value.data.data);
            }
            if (tRes.status === "fulfilled" && Array.isArray(tRes.value.data?.data)) {
                setTeachers(tRes.value.data.data);
            }
            if (sRes.status === "fulfilled" && Array.isArray(sRes.value.data?.data)) {
                setStudents(sRes.value.data.data);
            }
            if (pRes.status === "fulfilled" && Array.isArray(pRes.value.data?.data)) {
                setParents(pRes.value.data.data);
            }
            if (cRes.status === "fulfilled" && Array.isArray(cRes.value.data?.data)) {
                setClasses(cRes.value.data.data);
            }
            if (secRes.status === "fulfilled" && Array.isArray(secRes.value.data?.data)) {
                setSections(secRes.value.data.data);
            }
            if (subRes.status === "fulfilled" && Array.isArray(subRes.value.data?.data)) {
                setSubjects(subRes.value.data.data);
            }
        } catch (err: unknown) {
            console.error("Failed loading Director Access Hub:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.allSettled([
            api.get<{ data: AccessHubStatus }>("/school/access-status"),
            api.get<{ data: TeacherRecord[] }>("/teachers"),
            api.get<{ data: StudentRecord[] }>("/students"),
            api.get<{ data: ParentRecord[] }>("/parents"),
            api.get<{ data: ClassRecord[] }>("/school/classes"),
            api.get<{ data: SectionRecord[] }>("/school/sections"),
            api.get<{ data: SubjectRecord[] }>("/school/subjects")
        ])
            .then(([statusRes, tRes, sRes, pRes, cRes, secRes, subRes]) => {
                if (!active) return;
                if (statusRes.status === "fulfilled" && statusRes.value.data?.data) setAccessStatus(statusRes.value.data.data);
                if (tRes.status === "fulfilled" && Array.isArray(tRes.value.data?.data)) setTeachers(tRes.value.data.data);
                if (sRes.status === "fulfilled" && Array.isArray(sRes.value.data?.data)) setStudents(sRes.value.data.data);
                if (pRes.status === "fulfilled" && Array.isArray(pRes.value.data?.data)) setParents(pRes.value.data.data);
                if (cRes.status === "fulfilled" && Array.isArray(cRes.value.data?.data)) setClasses(cRes.value.data.data);
                if (secRes.status === "fulfilled" && Array.isArray(secRes.value.data?.data)) setSections(secRes.value.data.data);
                if (subRes.status === "fulfilled" && Array.isArray(subRes.value.data?.data)) setSubjects(subRes.value.data.data);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            setCredModalTarget(null);
            setIssuedResult(null);
            setAssignTeacherTarget(null);
            setAssignStudentTarget(null);
            setLinkParentTarget(null);
            setShowCreateTeacher(false);
            setShowCreateStudent(false);
            setShowCreateParent(false);
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, []);

    const copyText = (value: string, key: string) => {
        navigator.clipboard.writeText(value);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
        toast.success("Copied to clipboard!");
    };

    const classNames = useMemo(() => classes.map((c) => c.name), [classes]);

    const filteredTeachers = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return teachers.filter(
            (t) =>
                !q ||
                t.name.toLowerCase().includes(q) ||
                t.employeeId.toLowerCase().includes(q) ||
                t.email.toLowerCase().includes(q) ||
                t.department.toLowerCase().includes(q)
        );
    }, [teachers, searchQuery]);

    const filteredStudents = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return students.filter((s) => {
            const matchesClass = classFilter === "ALL" || s.className === classFilter;
            const matchesQ =
                !q ||
                s.name.toLowerCase().includes(q) ||
                s.admissionNumber.toLowerCase().includes(q) ||
                (s.email || "").toLowerCase().includes(q) ||
                s.fatherName.toLowerCase().includes(q);
            return matchesClass && matchesQ;
        });
    }, [students, searchQuery, classFilter]);

    const filteredParents = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return parents.filter(
            (p) =>
                !q ||
                p.name.toLowerCase().includes(q) ||
                (p.email || "").toLowerCase().includes(q) ||
                p.phone.includes(q)
        );
    }, [parents, searchQuery]);

    const parentMapByStudent = useMemo(() => {
        const map = new Map<string, ParentRecord[]>();
        parents.forEach((p) => {
            (p.children || []).forEach((child) => {
                const existing = map.get(child._id) || [];
                existing.push(p);
                map.set(child._id, existing);
            });
        });
        return map;
    }, [parents]);

    // Open Credential Generator Modal
    const openCredModal = (
        type: "teacher" | "student" | "parent",
        id: string,
        name: string,
        currentEmail: string,
        hasAccount: boolean
    ) => {
        setCredModalTarget({ type, id, name, currentEmail, hasAccount });
        setCredEmail(currentEmail);
        setCredCustomPassword("");
        setCredSendEmail(true);
    };

    const handleIssueCredentials = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!credModalTarget) return;
        if (!credEmail.trim()) {
            toast.error("Please enter a valid email address for Login ID & email delivery.");
            return;
        }
        if (credCustomPassword.trim() && credCustomPassword.trim().length < 6) {
            toast.error("Custom password must be at least 6 characters.");
            return;
        }

        setIssuingCreds(true);
        try {
            const endpoint =
                credModalTarget.type === "teacher"
                    ? `/teachers/${credModalTarget.id}/generate-credentials`
                    : credModalTarget.type === "student"
                    ? `/students/${credModalTarget.id}/generate-credentials`
                    : `/parents/${credModalTarget.id}/generate-credentials`;

            const res = await api.post<{
                data: {
                    credentials: GeneratedCredentialsResult["credentials"];
                    emailSent: boolean;
                    emailWarning?: string;
                };
            }>(endpoint, {
                loginEmail: credEmail.trim().toLowerCase(),
                customPassword: credCustomPassword.trim() || undefined,
                sendEmail: credSendEmail
            });

            const payload = res.data?.data;
            if (payload?.credentials) {
                setIssuedResult({
                    credentials: payload.credentials,
                    recipientName: credModalTarget.name,
                    emailSent: Boolean(payload.emailSent),
                    emailWarning: payload.emailWarning
                });
            }
            if (payload?.emailSent) {
                toast.success(`Credentials emailed to ${credEmail.trim().toLowerCase()}`);
            } else {
                toast.success("Credentials generated! Please copy & share them.");
            }
            setCredModalTarget(null);
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to generate credentials"));
        } finally {
            setIssuingCreds(false);
        }
    };

    // Teacher Class Assignments
    const openAssignTeacherModal = (teacher: TeacherRecord) => {
        setAssignTeacherTarget(teacher);
        setTeacherAssignments(teacher.assignedClasses ? [...teacher.assignedClasses] : []);
        setNewAssignClass(classNames[0] || "Class 1");
        setNewAssignSection("A");
        setNewAssignSubject(teacher.subjects?.[0] || subjects[0]?.name || "");
    };

    const handleAddTeacherClassRow = () => {
        if (!newAssignClass.trim()) return;
        const exists = teacherAssignments.some(
            (a) =>
                a.className.toLowerCase() === newAssignClass.trim().toLowerCase() &&
                a.section.toLowerCase() === newAssignSection.trim().toLowerCase() &&
                a.subject.toLowerCase() === newAssignSubject.trim().toLowerCase()
        );
        if (exists) {
            toast.error("This class/subject entry is already assigned.");
            return;
        }
        setTeacherAssignments((prev) => [
            ...prev,
            {
                className: newAssignClass.trim(),
                section: newAssignSection.trim(),
                subject: newAssignSubject.trim()
            }
        ]);
    };

    const handleSaveTeacherAssignments = async () => {
        if (!assignTeacherTarget) return;
        setSavingTeacherAssign(true);
        try {
            await api.patch(`/teachers/${assignTeacherTarget._id}`, {
                assignedClasses: teacherAssignments
            });
            toast.success(`Updated class assignments for ${assignTeacherTarget.name}`);
            setAssignTeacherTarget(null);
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to save teacher assignments"));
        } finally {
            setSavingTeacherAssign(false);
        }
    };

    // Student Class & Parent Assignment
    const openAssignStudentModal = (stu: StudentRecord) => {
        const linkedParents = parentMapByStudent.get(stu._id) || [];
        setAssignStudentTarget(stu);
        setStuAssignClass(stu.className || classNames[0] || "Class 1");
        setStuAssignSection(stu.section || "A");
        setStuAssignRoll(stu.rollNumber || "");
        setStuAssignParentId(linkedParents[0]?._id || "");
    };

    const handleSaveStudentAssignment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignStudentTarget) return;
        setSavingStudentAssign(true);
        try {
            await api.patch(`/students/${assignStudentTarget._id}`, {
                className: stuAssignClass.trim(),
                section: stuAssignSection.trim(),
                rollNumber: stuAssignRoll.trim()
            });

            if (stuAssignParentId) {
                await api.post(`/parents/${stuAssignParentId}/children`, {
                    studentId: assignStudentTarget._id
                });
            }

            toast.success(`Updated class & assignment for ${assignStudentTarget.name}`);
            setAssignStudentTarget(null);
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update student assignment"));
        } finally {
            setSavingStudentAssign(false);
        }
    };

    // Parent Link Children
    const openLinkParentModal = (par: ParentRecord) => {
        setLinkParentTarget(par);
        setSelectedChildIds((par.children || []).map((c) => c._id));
    };

    const handleSaveParentChildren = async () => {
        if (!linkParentTarget) return;
        setSavingParentLinks(true);
        try {
            await api.patch(`/parents/${linkParentTarget._id}`, {
                children: selectedChildIds
            });
            toast.success(`Linked ${selectedChildIds.length} student(s) to ${linkParentTarget.name}`);
            setLinkParentTarget(null);
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to link students to parent"));
        } finally {
            setSavingParentLinks(false);
        }
    };

    // Quick Create Handlers
    const handleCreateTeacher = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingTeacher(true);
        try {
            const res = await api.post<{
                data: {
                    login?: { email: string; password: string };
                    credentialsSent?: boolean;
                    emailWarning?: string;
                };
            }>("/teachers", {
                name: newTeacher.name.trim(),
                employeeId: newTeacher.employeeId.trim(),
                department: newTeacher.department.trim(),
                subjects: newTeacher.subjects.split(",").map((s) => s.trim()).filter(Boolean),
                phone: newTeacher.phone.trim(),
                email: newTeacher.email.trim().toLowerCase(),
                wing: newTeacher.wing
            });

            const d = res.data?.data;
            setShowCreateTeacher(false);
            setNewTeacher({ name: "", employeeId: "", department: "Mathematics", subjects: "", phone: "", email: "", wing: "Secondary Wing" });
            if (d?.login) {
                setIssuedResult({
                    credentials: {
                        schoolName: accessStatus?.schoolName || "Your School",
                        schoolCode: accessStatus?.schoolCode || "",
                        loginUrl: `${window.location.origin}/login`,
                        loginEmail: d.login.email,
                        password: d.login.password,
                        role: "Teacher"
                    },
                    recipientName: newTeacher.name.trim(),
                    emailSent: Boolean(d.credentialsSent),
                    emailWarning: d.emailWarning
                });
            }
            toast.success("Teacher created & login credentials issued!");
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to create teacher"));
        } finally {
            setCreatingTeacher(false);
        }
    };

    const handleCreateStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingStudent(true);
        try {
            await api.post("/students", {
                ...newStudent,
                className: newStudent.className || classNames[0] || "Class 1",
                email: newStudent.email.trim().toLowerCase()
            });
            toast.success("Student enrolled! Click 'Generate ID/Pass' to create and email login.");
            setShowCreateStudent(false);
            setNewStudent({
                name: "",
                admissionNumber: "",
                gender: "MALE",
                dateOfBirth: "2014-04-10",
                className: "",
                section: "A",
                rollNumber: "",
                fatherName: "",
                motherName: "",
                phone: "",
                email: ""
            });
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to enroll student"));
        } finally {
            setCreatingStudent(false);
        }
    };

    const handleCreateParent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingParent(true);
        try {
            await api.post("/parents", newParent);
            toast.success("Parent added! Click 'Generate ID/Pass' to create & email login.");
            setShowCreateParent(false);
            setNewParent({ name: "", phone: "", email: "", occupation: "" });
            await loadAllHubData();
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to create parent"));
        } finally {
            setCreatingParent(false);
        }
    };

    const handleUpdateSectionTeacher = async (secId: string, teacherName: string) => {
        try {
            await api.put(`/school/sections/${secId}`, { classTeacher: teacherName });
            setSections((prev) =>
                prev.map((sec) => ((sec._id || sec.id) === secId ? { ...sec, classTeacher: teacherName } : sec))
            );
            toast.success("Section class teacher updated!");
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, "Failed to update section class teacher"));
        }
    };

    const teachersWithLogin = teachers.filter((t) => Boolean(t.userId?.email)).length;
    const studentsWithLogin = students.filter((s) => Boolean(s.userId?.email)).length;
    const parentsWithLogin = parents.filter((p) => Boolean(p.userId?.email)).length;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        Director Access &amp; Assignments
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                        <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
                            <Key className="h-5 w-5" />
                        </span>
                        ID, Password &amp; Class Assignment Hub
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Generate &amp; email portal Login IDs and passwords for teachers, students, and parents, and assign classes, sections &amp; linked wards.
                    </p>
                </div>

                {/* Live SMTP Status Indicator */}
                <div
                    className={`rounded-2xl border px-4 py-3 text-xs flex items-center gap-3 shrink-0 ${
                        accessStatus?.smtpConfigured
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                            : "bg-amber-50 border-amber-200 text-amber-900"
                    }`}
                >
                    {accessStatus?.smtpConfigured ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    )}
                    <div>
                        <div className="font-extrabold">
                            {accessStatus?.smtpConfigured ? "Auto-Email Delivery Active" : "SMTP Email Not Configured"}
                        </div>
                        <div className="text-[11px] opacity-85">
                            {accessStatus?.smtpConfigured
                                ? `Sending from ${accessStatus.smtpFrom}`
                                : "Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in backend .env"}
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase">Teachers</p>
                        <p className="text-2xl font-black text-slate-900 mt-1">{teachers.length}</p>
                        <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">{teachersWithLogin} Active Logins</p>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <UserCheck className="h-5 w-5" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase">Students</p>
                        <p className="text-2xl font-black text-slate-900 mt-1">{students.length}</p>
                        <p className="text-[11px] text-blue-600 font-semibold mt-0.5">{studentsWithLogin} Active Logins</p>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <GraduationCap className="h-5 w-5" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase">Parents</p>
                        <p className="text-2xl font-black text-slate-900 mt-1">{parents.length}</p>
                        <p className="text-[11px] text-purple-600 font-semibold mt-0.5">{parentsWithLogin} Active Logins</p>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                        <Users className="h-5 w-5" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase">Classes / Sections</p>
                        <p className="text-2xl font-black text-slate-900 mt-1">
                            {classes.length} / {sections.length}
                        </p>
                        <p className="text-[11px] text-slate-500 font-semibold mt-0.5">School Structure</p>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Layers className="h-5 w-5" />
                    </div>
                </div>
            </div>

            {/* Tabs & Search Controls */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
                    {[
                        { id: "teachers" as const, label: `Teachers (${teachers.length})`, icon: UserCheck },
                        { id: "students" as const, label: `Students (${students.length})`, icon: GraduationCap },
                        { id: "parents" as const, label: `Parents (${parents.length})`, icon: Users },
                        { id: "sections" as const, label: `Section Class Teachers (${sections.length})`, icon: BookOpen }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setSearchQuery("");
                                }}
                                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                    active
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                                <Icon className="h-3.5 w-3.5" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {activeTab !== "sections" && (
                        <div className="relative flex-1 sm:w-64">
                            <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                            <input
                                type="text"
                                placeholder={`Search ${activeTab}...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-8 pr-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    )}

                    {activeTab === "students" && (
                        <select
                            value={classFilter}
                            onChange={(e) => setClassFilter(e.target.value)}
                            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
                        >
                            <option value="ALL">All Classes</option>
                            {classNames.map((cn) => (
                                <option key={cn} value={cn}>{cn}</option>
                            ))}
                        </select>
                    )}

                    {activeTab === "teachers" && (
                        <button
                            onClick={() => {
                                setNewTeacher((prev) => ({
                                    ...prev,
                                    employeeId: prev.employeeId || `EMP-${Math.floor(1000 + Math.random() * 9000)}`
                                }));
                                setShowCreateTeacher(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" /> Add Teacher &amp; Email ID
                        </button>
                    )}

                    {activeTab === "students" && (
                        <button
                            onClick={() => {
                                setNewStudent((prev) => ({
                                    ...prev,
                                    admissionNumber: prev.admissionNumber || `ADM-${Math.floor(10000 + Math.random() * 89999)}`,
                                    className: prev.className || classNames[0] || "Class 1"
                                }));
                                setShowCreateStudent(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" /> Enroll Student
                        </button>
                    )}

                    {activeTab === "parents" && (
                        <button
                            onClick={() => setShowCreateParent(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" /> Add Parent
                        </button>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-500 flex flex-col items-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                    <span className="text-xs font-semibold">Loading school records...</span>
                </div>
            ) : (
                <>
                    {/* TAB 1: TEACHERS */}
                    {activeTab === "teachers" && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[780px] text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                                            <th className="px-4 py-3.5">Teacher Details</th>
                                            <th className="px-4 py-3.5">Login ID &amp; Status</th>
                                            <th className="px-4 py-3.5">Assigned Classes &amp; Subjects</th>
                                            <th className="px-4 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredTeachers.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">
                                                    No teachers registered yet. Click &ldquo;Add Teacher &amp; Email ID&rdquo; to create your first teacher account.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredTeachers.map((t) => {
                                                const loginEmail = t.userId?.email || t.email;
                                                const hasAccount = Boolean(t.userId?._id);
                                                return (
                                                    <tr key={t._id} className="hover:bg-slate-50/70 transition">
                                                        <td className="px-4 py-3.5">
                                                            <div className="font-bold text-slate-900">{t.name}</div>
                                                            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                                                                {t.employeeId} • {t.department}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <div className="font-mono text-slate-700 font-semibold">{loginEmail}</div>
                                                            <span
                                                                className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                    hasAccount
                                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                        : "bg-amber-50 text-amber-800 border border-amber-200"
                                                                }`}
                                                            >
                                                                {hasAccount ? "Login Active" : "Password Not Issued"}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {(t.assignedClasses || []).length > 0 ? (
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {t.assignedClasses!.map((ac, i) => (
                                                                        <span
                                                                            key={i}
                                                                            className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-semibold"
                                                                        >
                                                                            {ac.className}
                                                                            {ac.section ? `-${ac.section}` : ""}
                                                                            {ac.subject ? ` (${ac.subject})` : ""}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 italic">No classes assigned</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <button
                                                                    onClick={() => openAssignTeacherModal(t)}
                                                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] transition cursor-pointer"
                                                                >
                                                                    Assign Classes
                                                                </button>
                                                                <button
                                                                    onClick={() => openCredModal("teacher", t._id, t.name, loginEmail, hasAccount)}
                                                                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-2xs transition cursor-pointer inline-flex items-center gap-1"
                                                                >
                                                                    <Mail className="h-3 w-3" /> {hasAccount ? "Reset & Email" : "Generate ID/Pass"}
                                                                </button>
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

                    {/* TAB 2: STUDENTS */}
                    {activeTab === "students" && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[820px] text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                                            <th className="px-4 py-3.5">Student &amp; Admission</th>
                                            <th className="px-4 py-3.5">Assigned Class &amp; Roll</th>
                                            <th className="px-4 py-3.5">Linked Parent(s)</th>
                                            <th className="px-4 py-3.5">Portal Login Status</th>
                                            <th className="px-4 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredStudents.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">
                                                    No student records found for this school yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredStudents.map((s) => {
                                                const loginEmail = s.userId?.email || s.email || "";
                                                const hasAccount = Boolean(s.userId?._id);
                                                const linkedParents = parentMapByStudent.get(s._id) || [];
                                                return (
                                                    <tr key={s._id} className="hover:bg-slate-50/70 transition">
                                                        <td className="px-4 py-3.5">
                                                            <div className="font-bold text-slate-900">{s.name}</div>
                                                            <div className="text-[11px] text-slate-500 font-mono mt-0.5">{s.admissionNumber}</div>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                                                                {s.className} - {s.section}
                                                            </span>
                                                            {s.rollNumber && (
                                                                <span className="ml-2 text-[11px] text-slate-500 font-mono">Roll #{s.rollNumber}</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {linkedParents.length > 0 ? (
                                                                <div className="space-y-0.5">
                                                                    {linkedParents.map((lp) => (
                                                                        <div key={lp._id} className="font-semibold text-slate-700">
                                                                            {lp.name} <span className="text-slate-400 font-normal">({lp.phone})</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 italic">Not linked ({s.fatherName})</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {loginEmail ? (
                                                                <div className="font-mono text-slate-700 font-semibold">{loginEmail}</div>
                                                            ) : (
                                                                <div className="text-slate-400 italic">No email added</div>
                                                            )}
                                                            <span
                                                                className={`mt-1 inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                    hasAccount
                                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                        : "bg-amber-50 text-amber-800 border border-amber-200"
                                                                }`}
                                                            >
                                                                {hasAccount ? "Login Active" : "Not Issued"}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <button
                                                                    onClick={() => openAssignStudentModal(s)}
                                                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] transition cursor-pointer"
                                                                >
                                                                    Assign Class / Parent
                                                                </button>
                                                                <button
                                                                    onClick={() => openCredModal("student", s._id, s.name, loginEmail, hasAccount)}
                                                                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-2xs transition cursor-pointer inline-flex items-center gap-1"
                                                                >
                                                                    <Mail className="h-3 w-3" /> {hasAccount ? "Reset & Email" : "Generate ID/Pass"}
                                                                </button>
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

                    {/* TAB 3: PARENTS */}
                    {activeTab === "parents" && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                                            <th className="px-4 py-3.5">Parent / Guardian</th>
                                            <th className="px-4 py-3.5">Login ID &amp; Status</th>
                                            <th className="px-4 py-3.5">Assigned Students (Wards)</th>
                                            <th className="px-4 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredParents.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">
                                                    No parents registered yet. Click &ldquo;Add Parent&rdquo; to create a guardian profile.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredParents.map((p) => {
                                                const loginEmail = p.userId?.email || p.email || "";
                                                const hasAccount = Boolean(p.userId?._id);
                                                return (
                                                    <tr key={p._id} className="hover:bg-slate-50/70 transition">
                                                        <td className="px-4 py-3.5">
                                                            <div className="font-bold text-slate-900">{p.name}</div>
                                                            <div className="text-[11px] text-slate-500 mt-0.5">{p.phone}</div>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {loginEmail ? (
                                                                <div className="font-mono text-slate-700 font-semibold">{loginEmail}</div>
                                                            ) : (
                                                                <div className="text-slate-400 italic">No email added</div>
                                                            )}
                                                            <span
                                                                className={`mt-1 inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                    hasAccount
                                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                        : "bg-amber-50 text-amber-800 border border-amber-200"
                                                                }`}
                                                            >
                                                                {hasAccount ? "Login Active" : "Not Issued"}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {(p.children || []).length > 0 ? (
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {p.children!.map((c) => (
                                                                        <span
                                                                            key={c._id}
                                                                            className="px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-semibold"
                                                                        >
                                                                            {c.name} ({c.className}-{c.section})
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 italic">No wards linked</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <button
                                                                    onClick={() => openLinkParentModal(p)}
                                                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] transition cursor-pointer inline-flex items-center gap-1"
                                                                >
                                                                    <LinkIcon className="h-3 w-3" /> Link Students
                                                                </button>
                                                                <button
                                                                    onClick={() => openCredModal("parent", p._id, p.name, loginEmail, hasAccount)}
                                                                    className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] shadow-2xs transition cursor-pointer inline-flex items-center gap-1"
                                                                >
                                                                    <Mail className="h-3 w-3" /> {hasAccount ? "Reset & Email" : "Generate ID/Pass"}
                                                                </button>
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

                    {/* TAB 4: SECTION CLASS TEACHER ALLOCATION */}
                    {activeTab === "sections" && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[680px] text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                                            <th className="px-4 py-3.5">Class &amp; Section</th>
                                            <th className="px-4 py-3.5">Room / Capacity</th>
                                            <th className="px-4 py-3.5">Assign Class Teacher</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {sections.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-12 text-center text-slate-400 font-medium">
                                                    No class sections configured yet. Create classes and sections under School Setup first.
                                                </td>
                                            </tr>
                                        ) : (
                                            sections.map((sec, idx) => {
                                                const secId = sec._id || sec.id || String(idx);
                                                return (
                                                    <tr key={secId} className="hover:bg-slate-50/70 transition">
                                                        <td className="px-4 py-3.5 font-bold text-slate-900">
                                                            {sec.className} - Section {sec.name}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-slate-600">
                                                            Room: {sec.roomNumber || "-"} • Max {sec.capacity || 45} Students
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <select
                                                                value={sec.classTeacher || ""}
                                                                onChange={(e) => handleUpdateSectionTeacher(secId, e.target.value)}
                                                                className="w-full max-w-xs rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800"
                                                            >
                                                                <option value="">-- Unassigned --</option>
                                                                {teachers.map((t) => (
                                                                    <option key={t._id} value={t.name}>
                                                                        {t.name} ({t.department})
                                                                    </option>
                                                                ))}
                                                            </select>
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
                </>
            )}

            {/* MODAL: GENERATE / RESET CREDENTIALS & SEND EMAIL */}
            {credModalTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleIssueCredentials}
                        className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
                    >
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="font-black text-base text-slate-900">
                                    {credModalTarget.hasAccount ? "Reset & Email Credentials" : "Generate ID & Password"}
                                </h3>
                                <p className="text-xs text-slate-500 capitalize">
                                    {credModalTarget.type}: {credModalTarget.name}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCredModalTarget(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4 text-xs">
                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase mb-1">
                                    Login ID &amp; Recipient Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={credEmail}
                                    onChange={(e) => setCredEmail(e.target.value)}
                                    placeholder="person@email.com"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-mono text-slate-900"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-extrabold text-slate-400 uppercase mb-1">
                                    Password (Leave blank to auto-generate)
                                </label>
                                <input
                                    type="text"
                                    value={credCustomPassword}
                                    onChange={(e) => setCredCustomPassword(e.target.value)}
                                    placeholder="Auto-generated strong password if left empty"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-mono text-slate-900"
                                />
                            </div>

                            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-indigo-950 font-semibold cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={credSendEmail}
                                    onChange={(e) => setCredSendEmail(e.target.checked)}
                                    className="h-4 w-4 rounded text-indigo-600"
                                />
                                <span>Send Login ID &amp; Password directly to this email</span>
                            </label>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setCredModalTarget(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={issuingCreds}
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-xs transition cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
                            >
                                {issuingCreds ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                                Generate &amp; Save
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL: CREDENTIALS ISSUED SUMMARY */}
            {issuedResult && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
                        <div className="p-5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <ShieldCheck className="h-5 w-5" />
                                <div>
                                    <h3 className="text-base font-black">{issuedResult.credentials.role} Credentials Ready</h3>
                                    <p className="text-xs text-indigo-100">{issuedResult.recipientName}</p>
                                </div>
                            </div>
                            <button onClick={() => setIssuedResult(null)} className="p-1 rounded-lg hover:bg-white/20 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3 text-xs">
                            <div
                                className={`p-3 rounded-xl border font-semibold ${
                                    issuedResult.emailSent
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                                        : "bg-amber-50 border-amber-200 text-amber-900"
                                }`}
                            >
                                {issuedResult.emailSent
                                    ? `Email sent cleanly to ${issuedResult.credentials.loginEmail}`
                                    : issuedResult.emailWarning || "Credentials saved. Share manually with the user."}
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-2">
                                <span className="text-slate-500 font-bold uppercase text-[10px]">Login URL</span>
                                <span className="font-mono font-bold text-indigo-700 truncate">{issuedResult.credentials.loginUrl}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-2">
                                <span className="text-slate-500 font-bold uppercase text-[10px]">Login ID</span>
                                <span className="font-mono font-bold text-slate-900">{issuedResult.credentials.loginEmail}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex justify-between gap-2">
                                <span className="text-amber-800 font-bold uppercase text-[10px]">Password</span>
                                <span className="font-mono font-black text-sm text-amber-950 select-all">
                                    {issuedResult.credentials.password}
                                </span>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button
                                onClick={() => {
                                    const text = [
                                        `${issuedResult.credentials.schoolName} (${issuedResult.credentials.role} Login)`,
                                        `Name: ${issuedResult.recipientName}`,
                                        `URL: ${issuedResult.credentials.loginUrl}`,
                                        `Login ID: ${issuedResult.credentials.loginEmail}`,
                                        `Password: ${issuedResult.credentials.password}`
                                    ].join("\n");
                                    copyText(text, "issued");
                                }}
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                {copiedKey === "issued" ? <CheckCheck className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                Copy Details
                            </button>
                            <button
                                onClick={() => setIssuedResult(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: ASSIGN CLASSES TO TEACHER */}
            {assignTeacherTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="font-black text-base text-slate-900">Assign Classes &amp; Subjects</h3>
                                <p className="text-xs text-slate-500">Teacher: {assignTeacherTarget.name}</p>
                            </div>
                            <button onClick={() => setAssignTeacherTarget(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4 overflow-y-auto text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end bg-slate-50 p-3 rounded-xl border border-slate-200">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Class</label>
                                    {classNames.length > 0 ? (
                                        <select
                                            value={newAssignClass}
                                            onChange={(e) => setNewAssignClass(e.target.value)}
                                            className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-2 font-semibold"
                                        >
                                            {classNames.map((cn) => (
                                                <option key={cn} value={cn}>{cn}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type="text"
                                            value={newAssignClass}
                                            onChange={(e) => setNewAssignClass(e.target.value)}
                                            placeholder="Class 10"
                                            className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-2"
                                        />
                                    )}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Section</label>
                                    <input
                                        type="text"
                                        value={newAssignSection}
                                        onChange={(e) => setNewAssignSection(e.target.value)}
                                        placeholder="A (optional)"
                                        className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Subject</label>
                                    <input
                                        type="text"
                                        value={newAssignSubject}
                                        onChange={(e) => setNewAssignSubject(e.target.value)}
                                        placeholder="Maths"
                                        className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-2"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddTeacherClassRow}
                                    className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                                >
                                    + Add
                                </button>
                            </div>

                            <div className="space-y-2">
                                {teacherAssignments.length === 0 ? (
                                    <div className="text-center py-6 text-slate-400">No class assignments added yet.</div>
                                ) : (
                                    teacherAssignments.map((ac, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/60 border border-indigo-200">
                                            <span className="font-bold text-indigo-950">
                                                {ac.className} {ac.section ? `• Section ${ac.section}` : "(All Sections)"} {ac.subject ? `• ${ac.subject}` : ""}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setTeacherAssignments((prev) => prev.filter((_, i) => i !== idx))}
                                                className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setAssignTeacherTarget(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={savingTeacherAssign}
                                onClick={handleSaveTeacherAssignments}
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                            >
                                {savingTeacherAssign ? "Saving..." : "Save Assignments"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: ASSIGN STUDENT CLASS, SECTION & PARENT */}
            {assignStudentTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <form
                        onSubmit={handleSaveStudentAssignment}
                        className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
                    >
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="font-black text-base text-slate-900">Assign Student Class &amp; Parent</h3>
                                <p className="text-xs text-slate-500">
                                    {assignStudentTarget.name} ({assignStudentTarget.admissionNumber})
                                </p>
                            </div>
                            <button type="button" onClick={() => setAssignStudentTarget(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Class *</label>
                                    {classNames.length > 0 ? (
                                        <select
                                            value={stuAssignClass}
                                            onChange={(e) => setStuAssignClass(e.target.value)}
                                            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-semibold"
                                        >
                                            {classNames.map((cn) => (
                                                <option key={cn} value={cn}>{cn}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type="text"
                                            required
                                            value={stuAssignClass}
                                            onChange={(e) => setStuAssignClass(e.target.value)}
                                            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2"
                                        />
                                    )}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Section *</label>
                                    <input
                                        type="text"
                                        required
                                        value={stuAssignSection}
                                        onChange={(e) => setStuAssignSection(e.target.value)}
                                        placeholder="A"
                                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Roll Number</label>
                                <input
                                    type="text"
                                    value={stuAssignRoll}
                                    onChange={(e) => setStuAssignRoll(e.target.value)}
                                    placeholder="e.g. 12"
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Link Parent / Guardian</label>
                                <select
                                    value={stuAssignParentId}
                                    onChange={(e) => setStuAssignParentId(e.target.value)}
                                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-semibold"
                                >
                                    <option value="">-- Select Parent (Optional) --</option>
                                    {parents.map((p) => (
                                        <option key={p._id} value={p._id}>
                                            {p.name} ({p.phone})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setAssignStudentTarget(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={savingStudentAssign}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                            >
                                {savingStudentAssign ? "Saving..." : "Save Assignment"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL: LINK STUDENTS TO PARENT */}
            {linkParentTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="font-black text-base text-slate-900">Link Students to Parent</h3>
                                <p className="text-xs text-slate-500">Guardian: {linkParentTarget.name}</p>
                            </div>
                            <button onClick={() => setLinkParentTarget(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-5 space-y-2 overflow-y-auto text-xs">
                            {students.length === 0 ? (
                                <p className="text-center text-slate-400 py-6">No students available to link.</p>
                            ) : (
                                students.map((st) => {
                                    const checked = selectedChildIds.includes(st._id);
                                    return (
                                        <label
                                            key={st._id}
                                            className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer ${
                                                checked ? "bg-purple-50 border-purple-200" : "bg-slate-50 border-slate-200"
                                            }`}
                                        >
                                            <div>
                                                <div className="font-bold text-slate-900">{st.name}</div>
                                                <div className="text-[11px] text-slate-500">
                                                    {st.className}-{st.section} • {st.admissionNumber}
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedChildIds((prev) => [...prev, st._id]);
                                                    } else {
                                                        setSelectedChildIds((prev) => prev.filter((id) => id !== st._id));
                                                    }
                                                }}
                                                className="h-4 w-4 rounded text-purple-600"
                                            />
                                        </label>
                                    );
                                })
                            )}
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setLinkParentTarget(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={savingParentLinks}
                                onClick={handleSaveParentChildren}
                                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                            >
                                {savingParentLinks ? "Saving..." : `Save (${selectedChildIds.length} Selected)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* QUICK CREATE TEACHER MODAL */}
            {showCreateTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <form onSubmit={handleCreateTeacher} className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <h3 className="font-black text-base text-slate-900">Add Teacher &amp; Auto-Generate Credentials</h3>
                            <button type="button" onClick={() => setShowCreateTeacher(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Full Name *</label>
                                <input required value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Employee ID *</label>
                                <input required value={newTeacher.employeeId} onChange={(e) => setNewTeacher({ ...newTeacher, employeeId: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Email (Login ID) *</label>
                                <input type="email" required value={newTeacher.email} onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone *</label>
                                <input required value={newTeacher.phone} onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Department *</label>
                                <input required value={newTeacher.department} onChange={(e) => setNewTeacher({ ...newTeacher, department: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Subjects (Comma separated)</label>
                                <input value={newTeacher.subjects} onChange={(e) => setNewTeacher({ ...newTeacher, subjects: e.target.value })} placeholder="Math, Physics" className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowCreateTeacher(false)} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer">Cancel</button>
                            <button type="submit" disabled={creatingTeacher} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer disabled:opacity-50">
                                {creatingTeacher ? "Creating..." : "Create & Email Password"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* QUICK CREATE STUDENT MODAL */}
            {showCreateStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <form onSubmit={handleCreateStudent} className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <h3 className="font-black text-base text-slate-900">Enroll Student</h3>
                            <button type="button" onClick={() => setShowCreateStudent(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs overflow-y-auto">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Student Name *</label>
                                <input required value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Admission No *</label>
                                <input required value={newStudent.admissionNumber} onChange={(e) => setNewStudent({ ...newStudent, admissionNumber: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Class *</label>
                                {classNames.length > 0 ? (
                                    <select value={newStudent.className} onChange={(e) => setNewStudent({ ...newStudent, className: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-semibold">
                                        {classNames.map((cn) => (
                                            <option key={cn} value={cn}>{cn}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input required value={newStudent.className} onChange={(e) => setNewStudent({ ...newStudent, className: e.target.value })} placeholder="Class 1" className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                                )}
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Section *</label>
                                <input required value={newStudent.section} onChange={(e) => setNewStudent({ ...newStudent, section: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Gender *</label>
                                <select value={newStudent.gender} onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value as "MALE" | "FEMALE" | "OTHER" })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Date of Birth *</label>
                                <input type="date" required value={newStudent.dateOfBirth} onChange={(e) => setNewStudent({ ...newStudent, dateOfBirth: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Father Name *</label>
                                <input required value={newStudent.fatherName} onChange={(e) => setNewStudent({ ...newStudent, fatherName: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Mother Name *</label>
                                <input required value={newStudent.motherName} onChange={(e) => setNewStudent({ ...newStudent, motherName: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone *</label>
                                <input required value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Student Email (Optional)</label>
                                <input type="email" value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono" />
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowCreateStudent(false)} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer">Cancel</button>
                            <button type="submit" disabled={creatingStudent} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black cursor-pointer disabled:opacity-50">
                                {creatingStudent ? "Enrolling..." : "Enroll Student"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* QUICK CREATE PARENT MODAL */}
            {showCreateParent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <form onSubmit={handleCreateParent} className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <h3 className="font-black text-base text-slate-900">Add Parent / Guardian</h3>
                            <button type="button" onClick={() => setShowCreateParent(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="p-5 space-y-3 text-xs">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Parent Name *</label>
                                <input required value={newParent.name} onChange={(e) => setNewParent({ ...newParent, name: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone *</label>
                                <input required value={newParent.phone} onChange={(e) => setNewParent({ ...newParent, phone: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Email (Used as Login ID)</label>
                                <input type="email" value={newParent.email} onChange={(e) => setNewParent({ ...newParent, email: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Occupation</label>
                                <input value={newParent.occupation} onChange={(e) => setNewParent({ ...newParent, occupation: e.target.value })} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowCreateParent(false)} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer">Cancel</button>
                            <button type="submit" disabled={creatingParent} className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black cursor-pointer disabled:opacity-50">
                                {creatingParent ? "Saving..." : "Create Parent"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default DirectorAccessHub;
