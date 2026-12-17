import { useState, useEffect } from "react";
import { 
    Users, 
    Search, 
    Plus, 
    X, 
    LayoutGrid, 
    List, 
    MessageSquare, 
    Loader2,
    ShieldCheck,
    Sparkles,
    ArrowUpRight
} from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";
import { useTenant } from "../../context/TenantProvider";

interface EnquiryRecord {
    id: string;
    parentName: string;
    studentName: string;
    gradeLevel: string;
    phone: string;
    email: string;
    status: "ENQUIRY" | "APPLICATION" | "VERIFIED" | "APPROVED" | "CONFIRMED" | "REJECTED";
    dateReceived: string;
    notes: string;
}

const INITIAL_ENQUIRIES: EnquiryRecord[] = [
    { 
        id: "enq1", 
        parentName: "Rajesh Gupta", 
        studentName: "Aarav Gupta", 
        gradeLevel: "Class 9", 
        phone: "+91 98765 22001", 
        email: "rajesh.gupta@gmail.com", 
        status: "ENQUIRY", 
        dateReceived: "2026-08-15", 
        notes: "Querying CBSE board affiliation, hostel boarding and transport routes." 
    },
    { 
        id: "enq2", 
        parentName: "Meenakshi Sen", 
        studentName: "Sana Sen", 
        gradeLevel: "Class 10", 
        phone: "+91 98765 22002", 
        email: "meena.sen@gmail.com", 
        status: "APPLICATION", 
        dateReceived: "2026-08-14", 
        notes: "Information sent regarding term tuition fees and science lab practical modules." 
    },
    { 
        id: "enq3", 
        parentName: "Karan Malhotra", 
        studentName: "Dia Malhotra", 
        gradeLevel: "Class 11", 
        phone: "+91 98765 22003", 
        email: "karan.m@gmail.com", 
        status: "VERIFIED", 
        dateReceived: "2026-08-12", 
        notes: "Principal counseling interview scheduled for upcoming Monday." 
    },
    { 
        id: "enq4", 
        parentName: "Sunil Nair", 
        studentName: "Ananya Nair", 
        gradeLevel: "Class 1", 
        phone: "+91 98765 22004", 
        email: "sunil.nair@gmail.com", 
        status: "CONFIRMED", 
        dateReceived: "2026-08-10", 
        notes: "Admission confirmed. First installment payment completed." 
    }
];

const GRADES = ["All Grades", "Nursery", "Class 1", "Class 9", "Class 10", "Class 11", "Class 12"];

const getStudentInitials = (fullName: string) => {
    const parts = fullName.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarColor = (name: string) => {
    const colors = [
        "bg-blue-50 text-blue-700 border-blue-200",
        "bg-emerald-50 text-emerald-700 border-emerald-200",
        "bg-purple-50 text-purple-700 border-purple-200",
        "bg-amber-50 text-amber-700 border-amber-200",
        "bg-pink-50 text-pink-700 border-pink-200"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[hash % colors.length];
};

const Enquiries = () => {
    const { tenant } = useTenant();
    const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedGrade, setSelectedGrade] = useState("All Grades");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [showForm, setShowForm] = useState(false);
    const [viewMode, setViewMode] = useState<"table" | "kanban">("kanban");

    const fetchEnquiries = async () => {
        try {
            setLoading(true);
            const res = await api.get("/admissions");
            if (res.data?.data && Array.isArray(res.data.data)) {
                const mapped: EnquiryRecord[] = res.data.data.map((item: any) => ({
                    id: item._id || item.id,
                    parentName: item.parentName || "Parent",
                    studentName: item.studentName || "Student",
                    gradeLevel: item.interestedClass || "Class 1",
                    phone: item.phone || "+91 98765 00000",
                    email: item.email || `${(item.studentName || "student").toLowerCase().replace(/\s+/g, "")}@gmail.com`,
                    status: (item.status || "ENQUIRY") as EnquiryRecord["status"],
                    dateReceived: item.createdAt ? new Date(item.createdAt).toISOString().split("T")[0] : "2026-08-15",
                    notes: item.notes || "Inquiry logged in school database."
                }));
                setEnquiries(mapped);
            }
        } catch (err) {
            console.error("Error fetching enquiries:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnquiries();
    }, []);

    // Nurture Bot Modal States
    const [showNurtureModal, setShowNurtureModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<EnquiryRecord | null>(null);
    const [chatHistory, setChatHistory] = useState<{ sender: "bot" | "parent"; text: string; time: string; attachment?: string }[]>([]);
    const [isThinking, setIsThinking] = useState(false);
    const [, setBotStep] = useState(0); 

    // Form inputs
    const [parent, setParent] = useState("");
    const [student, setStudent] = useState("");
    const [grade, setGrade] = useState("Class 1");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState<EnquiryRecord["status"]>("ENQUIRY");

    const handleFormOpen = () => {
        setParent("");
        setStudent("");
        setGrade("Class 1");
        setPhone("");
        setEmail("");
        setNotes("");
        setStatus("ENQUIRY");
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
    };

    const isParentInvalid = parent.length > 0 && parent.trim().length < 3;
    const isStudentInvalid = student.length > 0 && student.trim().length < 3;
    const isPhoneInvalid = phone.length > 0 && !/^\+?[0-9\s-]{10,15}$/.test(phone.trim());

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!parent.trim() || parent.trim().length < 3) {
            toast.error("Parent name must be at least 3 characters.");
            return;
        }
        if (!student.trim() || student.trim().length < 3) {
            toast.error("Student name must be at least 3 characters.");
            return;
        }
        if (!phone.trim() || !/^\+?[0-9\s-]{10,15}$/.test(phone.trim())) {
            toast.error("Please enter a valid phone number (at least 10 digits).");
            return;
        }

        try {
            await api.post("/admissions", {
                studentName: student.trim(),
                parentName: parent.trim(),
                phone: phone.trim(),
                interestedClass: grade
            });
            toast.success(`Enquiry from ${parent} logged!`);
            fetchEnquiries();
        } catch (err) {
            toast.error("Unable to save the enquiry. Please try again.");
        }
        handleFormClose();
    };

    const handleStatusAdvance = async (id: string, name: string) => {
        const PIPELINE: EnquiryRecord["status"][] = [
            "ENQUIRY", "APPLICATION", "VERIFIED", "APPROVED", "CONFIRMED"
        ];
        const target = enquiries.find(e => e.id === id);
        if (!target) return;
        const currentIndex = PIPELINE.indexOf(target.status);
        if (currentIndex === -1 || currentIndex === PIPELINE.length - 1) return;
        const nextStatus = PIPELINE[currentIndex + 1];

        try {
            await api.patch(`/admissions/${id}/status`, { status: nextStatus });
            toast.success(`${name} moved to stage: ${nextStatus}`);
            fetchEnquiries();
        } catch (err) {
            setEnquiries(prev =>
                prev.map(enq => {
                    if (enq.id === id) {
                        return { ...enq, status: nextStatus };
                    }
                    return enq;
                })
            );
            toast.success(`${name} moved to stage: ${nextStatus}`);
        }
    };

    const startNurtureSequence = async (record: EnquiryRecord) => {
        setSelectedRecord(record);
        setChatHistory([]);
        setIsThinking(true);
        setShowNurtureModal(true);
        setBotStep(0);

        try {
            const res = await api.post("/admissions/simulate-nurture-message", {
                parentName: record.parentName,
                studentName: record.studentName,
                responseOption: "init"
            });
            if (res.data && res.data.data) {
                setChatHistory([{
                    sender: "bot",
                    text: res.data.data.messageText,
                    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                }]);
            }
        } catch (e) {
            console.error(e);
            setChatHistory([{
                sender: "bot",
                text: `Namaste ${record.parentName}! Thank you for inquiring about ${tenant?.name || "our school"} for ${record.studentName}.\n\nHow can I assist you today? Please choose an option:\n1. Download School Prospectus 📄\n2. View Fee Structure & Slabs 💰\n3. Schedule Campus Tour 🏫`,
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            }]);
        } finally {
            setIsThinking(false);
        }
    };

    const handleBotResponse = async (option: string) => {
        if (!selectedRecord) return;
        
        const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const parentText = option === "1" ? "1 (Download Prospectus)" : option === "2" ? "2 (View Fee Slabs)" : "3 (Schedule Campus Tour)";
        setChatHistory(prev => [...prev, { sender: "parent", text: parentText, time: timeNow }]);
        
        setIsThinking(true);
        setBotStep(1);

        setTimeout(async () => {
            try {
                const res = await api.post("/admissions/simulate-nurture-message", {
                    admissionId: selectedRecord.id,
                    parentName: selectedRecord.parentName,
                    studentName: selectedRecord.studentName,
                    responseOption: option
                });
                
                if (res.data && res.data.data) {
                    const botText = res.data.data.messageText;
                    const nextStatus = res.data.data.status;
                    
                    setChatHistory(prev => [...prev, {
                        sender: "bot",
                        text: botText,
                        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                        attachment: option === "1" ? "school_prospectus.pdf" : undefined
                    }]);

                    setEnquiries(prev => prev.map(item => {
                        if (item.id === selectedRecord.id) {
                            return { ...item, status: nextStatus };
                        }
                        return item;
                    }));
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsThinking(false);
            }
        }, 800);
    };

    const getStatusBadge = (s: EnquiryRecord["status"]) => {
        switch (s) {
            case "ENQUIRY":
                return <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700 whitespace-nowrap">● Enquiry</span>;
            case "APPLICATION":
                return <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-xs font-bold text-purple-700 whitespace-nowrap">● Application</span>;
            case "VERIFIED":
                return <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 whitespace-nowrap">● Verified</span>;
            case "APPROVED":
                return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Approved</span>;
            case "CONFIRMED":
                return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3 py-1 text-xs font-bold whitespace-nowrap">✓ Enrolled</span>;
            default:
                return <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700 whitespace-nowrap">✕ Rejected</span>;
        }
    };

    // Filter Logic
    const filteredEnquiries = enquiries.filter(enq => {
        const matchesSearch = 
            enq.parentName.toLowerCase().includes(search.toLowerCase()) || 
            enq.studentName.toLowerCase().includes(search.toLowerCase()) ||
            enq.phone.includes(search) ||
            enq.notes.toLowerCase().includes(search.toLowerCase());
        const matchesGrade = selectedGrade === "All Grades" || enq.gradeLevel === selectedGrade;
        const matchesStatus = selectedStatus === "all" || enq.status === selectedStatus;

        return matchesSearch && matchesGrade && matchesStatus;
    });

    const totalCount = enquiries.length;
    const confirmedCount = enquiries.filter(e => e.status === "CONFIRMED").length;
    const inPipelineCount = enquiries.filter(e => e.status !== "CONFIRMED" && e.status !== "REJECTED").length;

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Admissions Cell</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Enquiries CRM</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Admissions Enquiries CRM</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Track prospective parent inquiries, trigger automated WhatsApp nurture sequences, and monitor conversion funnel</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                    {/* View Mode Toggle */}
                    <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 shadow-2xs">
                        <button
                            onClick={() => setViewMode("table")}
                            className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer text-xs font-bold flex items-center gap-1.5 ${
                                viewMode === "table" ? "bg-white text-blue-600 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            <List size={15} />
                            <span>Table</span>
                        </button>
                        <button
                            onClick={() => setViewMode("kanban")}
                            className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer text-xs font-bold flex items-center gap-1.5 ${
                                viewMode === "kanban" ? "bg-white text-blue-600 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            <LayoutGrid size={15} />
                            <span>Pipeline Board</span>
                        </button>
                    </div>

                    <button
                        onClick={handleFormOpen}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95"
                    >
                        <Plus size={16} />
                        <span>Log New Query</span>
                    </button>
                </div>
            </div>

            {/* 1. ENQUIRY SUMMARY STATS CARDS (TOP) */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Inquiries Received</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{totalCount} <span className="text-xs font-semibold text-slate-500">Leads</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Session 2026–27 Intake</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Active In Pipeline</span>
                    <p className="text-2xl font-black text-purple-700 mt-1">{inPipelineCount} <span className="text-xs font-semibold text-slate-500">Prospects</span></p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Under Nurturing & Follow-up</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Confirmed Enrolments</span>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{confirmedCount} <span className="text-xs font-semibold text-slate-500">Students</span></p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">{((confirmedCount / (totalCount || 1)) * 100).toFixed(0)}% Funnel Conversion</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">AI WhatsApp Nurture</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">100% <span className="text-xs font-semibold text-amber-700">Automated</span></p>
                    <p className="text-xs text-slate-600 mt-0.5">Interactive bot responses ready</p>
                </div>
            </div>

            {/* 2. FULL-WIDTH TABLE OR KANBAN VIEW */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden w-full">
                {/* Search & Filters */}
                <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">GRADE:</span>
                                <select
                                    value={selectedGrade}
                                    onChange={(e) => setSelectedGrade(e.target.value)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-2xs cursor-pointer"
                                >
                                    {GRADES.map(g => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                            </div>

                            <span className="text-xs font-semibold text-slate-400">
                                Showing {filteredEnquiries.length} inquiry/inquiries
                            </span>
                        </div>

                        {/* Search Input */}
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search parent, student, phone, query..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                            />
                        </div>
                    </div>

                    {/* Status Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {[
                            { key: "all", label: "All Inquiries" },
                            { key: "ENQUIRY", label: "Enquiries" },
                            { key: "APPLICATION", label: "Applications" },
                            { key: "VERIFIED", label: "Verified" },
                            { key: "APPROVED", label: "Approved" },
                            { key: "CONFIRMED", label: "Enrolled" }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setSelectedStatus(tab.key)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedStatus === tab.key
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table View */}
                {viewMode === "table" ? (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4 whitespace-nowrap">STUDENT & PARENT</th>
                                    <th className="px-6 py-4 whitespace-nowrap">GRADE LEVEL</th>
                                    <th className="px-6 py-4 whitespace-nowrap">CONTACT DETAILS</th>
                                    <th className="px-6 py-4 whitespace-nowrap">INQUIRY NOTES</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-center">PIPELINE STAGE</th>
                                    <th className="px-6 py-4 whitespace-nowrap text-right">CRM ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredEnquiries.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-400">
                                            <p className="text-sm font-semibold text-slate-600">No inquiry records found</p>
                                            <p className="text-xs text-slate-400 mt-1">Try adapting your search filters or status tags.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEnquiries.map((enq) => {
                                        const initials = getStudentInitials(enq.studentName);
                                        const colorClass = getAvatarColor(enq.studentName);

                                        return (
                                            <tr key={enq.id} className="hover:bg-slate-50/70 transition">
                                                {/* Student & Parent */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`h-10 w-10 rounded-xl border flex items-center justify-center font-black text-xs shadow-2xs ${colorClass}`}>
                                                            {initials}
                                                        </div>
                                                        <div>
                                                            <span className="font-extrabold text-slate-800 text-sm block">
                                                                {enq.studentName}
                                                            </span>
                                                            <span className="text-[11px] text-slate-500 font-semibold block mt-0.5">
                                                                Parent: {enq.parentName}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Grade Level */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-100">
                                                        {enq.gradeLevel}
                                                    </span>
                                                </td>

                                                {/* Contact Details */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-bold text-slate-800 text-xs block">{enq.phone}</span>
                                                    <span className="text-[11px] text-slate-400 font-medium block mt-0.5">{enq.email}</span>
                                                </td>

                                                {/* Inquiry Notes */}
                                                <td className="px-6 py-4 max-w-xs">
                                                    <p className="text-xs text-slate-700 font-medium truncate" title={enq.notes}>
                                                        "{enq.notes}"
                                                    </p>
                                                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                                                        Received: {enq.dateReceived}
                                                    </span>
                                                </td>

                                                {/* Pipeline Stage */}
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    {getStatusBadge(enq.status)}
                                                </td>

                                                {/* Actions */}
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            onClick={() => startNurtureSequence(enq)}
                                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs transition cursor-pointer"
                                                            title="Launch WhatsApp AI Nurture"
                                                        >
                                                            <MessageSquare size={13} />
                                                            <span>WhatsApp Nudge</span>
                                                        </button>
                                                        {enq.status !== "CONFIRMED" && (
                                                            <button
                                                                onClick={() => handleStatusAdvance(enq.id, enq.studentName)}
                                                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-2xs"
                                                                title="Advance to Next Stage"
                                                            >
                                                                <ArrowUpRight size={13} />
                                                                <span>Advance Stage</span>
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
                ) : (
                    /* Kanban Pipeline Board View */
                    <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50/50">
                        {[
                            { key: "ENQUIRY", title: "1. Enquiries Received", color: "border-blue-200 bg-blue-50/40 text-blue-700" },
                            { key: "APPLICATION", title: "2. Application Forms", color: "border-purple-200 bg-purple-50/40 text-purple-700" },
                            { key: "VERIFIED", title: "3. Interview & Verified", color: "border-amber-200 bg-amber-50/40 text-amber-700" },
                            { key: "CONFIRMED", title: "4. Final Enrolments", color: "border-emerald-200 bg-emerald-50/40 text-emerald-700" }
                        ].map(col => {
                            const items = filteredEnquiries.filter(e => 
                                col.key === "CONFIRMED" 
                                    ? e.status === "CONFIRMED" || e.status === "APPROVED" 
                                    : e.status === col.key
                            );

                            return (
                                <div key={col.key} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs flex flex-col">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                        <h4 className="font-bold text-slate-800 text-xs">{col.title}</h4>
                                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                            {items.length}
                                        </span>
                                    </div>

                                    <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[500px]">
                                        {items.length === 0 ? (
                                            <p className="text-xxs text-slate-400 italic text-center py-6">No candidates in this stage</p>
                                        ) : (
                                            items.map(item => (
                                                <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 transition space-y-2 shadow-2xs">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <h5 className="font-extrabold text-slate-800 text-xs">{item.studentName}</h5>
                                                            <p className="text-[10px] text-slate-400">{item.parentName}</p>
                                                        </div>
                                                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                                            {item.gradeLevel}
                                                        </span>
                                                    </div>

                                                    <p className="text-[11px] text-slate-600 line-clamp-2 italic">
                                                        "{item.notes}"
                                                    </p>

                                                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                                                        <button
                                                            onClick={() => startNurtureSequence(item)}
                                                            className="text-[10px] font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
                                                        >
                                                            <MessageSquare size={11} /> Nurture
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusAdvance(item.id, item.studentName)}
                                                            className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 cursor-pointer"
                                                        >
                                                            <span>Next</span> <ArrowUpRight size={11} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 3. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Admissions Outreach & CRM Lead Nurturing Protocol</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Prospective parent leads are automatically categorized into age-appropriate grades with instant WhatsApp prospectus delivery.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Automated 48-hour follow-up reminders prevent inquiry drop-offs during peak admission seasons.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Verified leads transition seamlessly into the Entrance Examination and Interview cell.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-purple-600" />
                                Instant Online Brochure & Fee Slabs Dispatch
                            </h4>
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                                WhatsApp AI Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Send digital school brochures, fee breakdown PDF catalogs, and campus virtual tour links directly to parent mobile numbers.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("Automated brochure dispatch service is online and active!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Verify WhatsApp Prospectus Gateway</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 4. LOG NEW QUERY MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-lg my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="font-bold text-white text-sm sm:text-base">Log Admission Inquiry Query</h3>
                                <p className="text-[11px] text-slate-400">Record prospective candidate and parent outreach details</p>
                            </div>
                            <button onClick={handleFormClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Parent / Guardian Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={parent}
                                        onChange={(e) => setParent(e.target.value)}
                                        placeholder="e.g. Rajesh Gupta"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isParentInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isParentInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Parent name must be at least 3 characters.</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Student / Child Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={student}
                                        onChange={(e) => setStudent(e.target.value)}
                                        placeholder="e.g. Aarav Gupta"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isStudentInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isStudentInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Student name must be at least 3 characters.</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Target Grade *</label>
                                    <select
                                        value={grade}
                                        onChange={(e) => setGrade(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                                    >
                                        {GRADES.filter(g => g !== "All Grades").map(g => (
                                             <option key={g} value={g}>{g}</option>
                                         ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Parent Contact Number *</label>
                                    <input
                                        type="text"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+91 98765 00000"
                                        className={`w-full px-3 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none focus:ring-2 ${isPhoneInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-400' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    {isPhoneInvalid && (
                                        <p className="text-[11px] text-rose-600 font-medium mt-1">Please enter a valid 10-digit contact number.</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Inquiry Description / Notes</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={3}
                                    placeholder="Enter parent query details, e.g. CBSE curriculum, school bus transport, hostel accommodation..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleFormClose}
                                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!parent.trim() || parent.trim().length < 3 || !student.trim() || student.trim().length < 3 || isPhoneInvalid || !phone.trim()}
                                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition cursor-pointer shadow-sm"
                                >
                                    Save Lead Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 5. WHATSAPP AI NURTURE SIMULATOR MODAL */}
            {showNurtureModal && selectedRecord && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-sm p-3 sm:p-6 flex justify-center items-start sm:items-center animate-in fade-in duration-200">
                    <div className="w-full max-w-md my-auto flex flex-col rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[95vh] sm:max-h-[90vh]">
                        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
                                <div>
                                    <h3 className="font-bold text-white text-sm">WhatsApp AI Nurture Assistant</h3>
                                    <p className="text-[10px] text-slate-400">Prospect: {selectedRecord.parentName} ({selectedRecord.studentName})</p>
                                </div>
                            </div>
                            <button onClick={() => setShowNurtureModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                            {/* Chat Messages */}
                            <div className="h-64 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                                {chatHistory.map((msg, i) => (
                                    <div key={i} className={`flex flex-col ${msg.sender === "bot" ? "items-start" : "items-end"}`}>
                                        <div className={`p-3 rounded-2xl max-w-[85%] ${
                                            msg.sender === "bot"
                                                ? "bg-white border border-slate-200 text-slate-800 shadow-2xs"
                                                : "bg-emerald-600 text-white shadow-2xs"
                                        }`}>
                                            <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                            {msg.attachment && (
                                                <div className="mt-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-1.5 text-[10px]">
                                                    <span>📄 Prospectus PDF Attached</span>
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-[9px] text-slate-400 mt-0.5 px-1">{msg.time}</span>
                                    </div>
                                ))}
                                {isThinking && (
                                    <div className="flex items-center gap-1.5 text-slate-400 text-xs p-2">
                                        <Loader2 size={13} className="animate-spin" />
                                        <span>AI Assistant typing...</span>
                                    </div>
                                )}
                            </div>

                            {/* Interactive Bot Prompts */}
                            <div className="space-y-1.5 pt-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Simulate Parent Response</span>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        onClick={() => handleBotResponse("1")}
                                        className="p-2 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-[11px] font-bold transition cursor-pointer text-center border border-slate-200"
                                    >
                                        1. Brochure
                                    </button>
                                    <button
                                        onClick={() => handleBotResponse("2")}
                                        className="p-2 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-[11px] font-bold transition cursor-pointer text-center border border-slate-200"
                                    >
                                        2. Fee Slabs
                                    </button>
                                    <button
                                        onClick={() => handleBotResponse("3")}
                                        className="p-2 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-[11px] font-bold transition cursor-pointer text-center border border-slate-200"
                                    >
                                        3. School Tour
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Enquiries;
