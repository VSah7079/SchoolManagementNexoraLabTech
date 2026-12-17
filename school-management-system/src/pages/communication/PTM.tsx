import { useState } from "react";
import { Handshake, Calendar, Clock, Video, User, FileText, Plus, X, ArrowUpRight } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-hot-toast";

interface PtmMeeting {
    id: string;
    studentName: string;
    teacher: string;
    subject: string;
    date: string;
    time: string;
    type: "ONLINE" | "IN_PERSON";
    status: "SCHEDULED" | "PENDING" | "COMPLETED";
    meetingLink?: string;
    location?: string;
    remarks?: string;
}

const INITIAL_PTMS: PtmMeeting[] = [
    {
        id: "ptm1",
        studentName: "Rahul Kumar",
        teacher: "Mrs. Shanti Sharma",
        subject: "Mathematics & Overall Progress",
        date: "2026-08-25",
        time: "03:30 - 03:45 PM",
        type: "ONLINE",
        status: "SCHEDULED",
        meetingLink: "https://meet.google.com/mock-ptm-shanti"
    },
    {
        id: "ptm2",
        studentName: "Rahul Kumar",
        teacher: "Mr. Raj Kumar",
        subject: "Physics Performance Review",
        date: "2026-08-26",
        time: "04:00 - 04:15 PM",
        type: "IN_PERSON",
        status: "PENDING",
        location: "Physics Lab (Science Wing)"
    },
    {
        id: "ptm3",
        studentName: "Rahul Kumar",
        teacher: "Ms. Priya Sen",
        subject: "English Literature Q1 Progress",
        date: "2026-07-15",
        time: "02:00 - 02:15 PM",
        type: "ONLINE",
        status: "COMPLETED",
        remarks: "Rahul is highly active in classroom discussions and has excellent reading habits. Needs to focus a bit more on descriptive grammar formats."
    },
    {
        id: "ptm4",
        studentName: "Priya Patel",
        teacher: "Mrs. Shanti Sharma",
        subject: "Math Grade Assessment Queries",
        date: "2026-08-27",
        time: "03:45 - 04:00 PM",
        type: "ONLINE",
        status: "PENDING"
    }
];

const PTM = () => {
    const { user } = useAuth();
    const role = user?.role || "DIRECTOR";
    const isTeacher = ["TEACHER", "DIRECTOR", "PRINCIPAL"].includes(role);

    const [ptmList, setPtmList] = useState<PtmMeeting[]>(INITIAL_PTMS);
    const [showBookModal, setShowBookModal] = useState(false);
    const [showConcludeModal, setShowConcludeModal] = useState(false);
    const [selectedPtm, setSelectedPtm] = useState<PtmMeeting | null>(null);

    // Form fields for request
    const [teacher, setTeacher] = useState("Mrs. Shanti Sharma");
    const [purpose, setPurpose] = useState("");
    const [date, setDate] = useState("");
    const [timeSlot, setTimeSlot] = useState("03:30 - 03:45 PM");
    const [type, setType] = useState<"ONLINE" | "IN_PERSON">("ONLINE");

    // Concluding remarks
    const [remarks, setRemarks] = useState("");

    const todayStr = new Date().toISOString().split("T")[0];
    const isPurposeTooShort = purpose.length > 0 && purpose.trim().length < 5;
    const isDateInvalid = date.length > 0 && date < todayStr;
    const isRemarksTooShort = remarks.length > 0 && remarks.trim().length < 5;

    // --- STUDENT ACTIONS ---
    const handleBookMeeting = (e: React.FormEvent) => {
        e.preventDefault();
        if (!purpose.trim() || purpose.trim().length < 5) {
            toast.error("Please describe discussion purpose (min 5 characters).");
            return;
        }
        if (!date || date < todayStr) {
            toast.error("Please select a valid upcoming date.");
            return;
        }

        const newPtm: PtmMeeting = {
            id: `ptm-${Date.now()}`,
            studentName: "Rahul Kumar",
            teacher,
            subject: purpose.trim(),
            date,
            time: timeSlot,
            type,
            status: "PENDING",
            location: type === "IN_PERSON" ? "Staff Room (Main Block)" : undefined,
            meetingLink: type === "ONLINE" ? "https://meet.google.com/mock-ptm-requested" : undefined
        };

        setPtmList(prev => [newPtm, ...prev]);
        toast.success("PTM requested successfully! Pending teacher approval.");
        setShowBookModal(false);
        setPurpose("");
        setDate("");
    };

    // --- TEACHER ACTIONS ---
    const handleConfirmPtm = (id: string, name: string) => {
        setPtmList(prev =>
            prev.map(ptm => {
                if (ptm.id === id) {
                    toast.success(`Meeting confirmed with parent of: ${name}`);
                    return {
                        ...ptm,
                        status: "SCHEDULED",
                        meetingLink: ptm.type === "ONLINE" ? "https://meet.google.com/mock-ptm-confirmed" : undefined,
                        location: ptm.type === "IN_PERSON" ? "Staff Room 102" : undefined
                    };
                }
                return ptm;
            })
        );
    };

    const handleConcludePtm = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPtm || !remarks.trim() || remarks.trim().length < 5) {
            toast.error("Please enter meaningful meeting notes (min 5 characters).");
            return;
        }

        setPtmList(prev =>
            prev.map(ptm => {
                if (ptm.id === selectedPtm.id) {
                    return {
                        ...ptm,
                        status: "COMPLETED",
                        remarks: remarks.trim()
                    };
                }
                return ptm;
            })
        );

        toast.success("PTM minutes recorded successfully!");
        setShowConcludeModal(false);
        setSelectedPtm(null);
        setRemarks("");
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "SCHEDULED":
                return <span className="rounded bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xxs font-extrabold text-blue-750">Confirmed</span>;
            case "PENDING":
                return <span className="rounded bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xxs font-extrabold text-amber-700">Pending Review</span>;
            case "COMPLETED":
                return <span className="rounded bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xxs font-extrabold text-slate-550">Concluded</span>;
            default:
                return null;
        }
    };

    // --- TEACHER VIEW ---
    const renderTeacherView = () => {
        return (
            <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-205 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                            <Handshake size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Parent-Teacher Meeting Console</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Manage requested appointments, confirm schedules, and upload meeting notes</p>
                        </div>
                    </div>
                </div>

                {/* List of PTM Requests */}
                <div className="space-y-6 max-w-4xl">
                    <h3 className="text-xs font-extrabold text-slate-450 uppercase tracking-wider">Scheduled & Requested Appointments</h3>
                    
                    {ptmList.map((ptm) => (
                        <div 
                            key={ptm.id}
                            className="rounded-2xl border border-slate-205 bg-white p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition duration-200"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                <div className="space-y-3 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                                            ptm.type === "ONLINE"
                                                ? "bg-purple-50 text-purple-700 border-purple-100"
                                                : "bg-orange-50 text-orange-700 border-orange-100"
                                        }`}>
                                            {ptm.type === "ONLINE" ? "Online Call" : "In-Person Meet"}
                                        </span>
                                        {getStatusBadge(ptm.status)}
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">{ptm.subject}</h3>
                                        <div className="flex items-center gap-2 mt-1 text-sm text-slate-655 font-bold">
                                            <User size={14} className="text-slate-400" />
                                            <span>Student: {ptm.studentName}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-semibold text-slate-500 pt-1">
                                        <span className="flex items-center gap-1.5"><Calendar size={13} /> {ptm.date}</span>
                                        <span className="flex items-center gap-1.5"><Clock size={13} /> {ptm.time}</span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="sm:text-right shrink-0 flex items-end">
                                    {ptm.status === "PENDING" && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleConfirmPtm(ptm.id, ptm.studentName)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-3.5 py-2 text-xs transition cursor-pointer"
                                            >
                                                Confirm Meet
                                            </button>
                                            <button
                                                onClick={() => toast.error("Appointment request declined")}
                                                className="border border-slate-200 text-slate-500 hover:bg-slate-55/30 rounded-lg px-3 py-2 text-xs transition cursor-pointer"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    )}

                                    {ptm.status === "SCHEDULED" && (
                                        <div className="flex gap-2">
                                            {ptm.type === "ONLINE" && ptm.meetingLink && (
                                                <a
                                                    href={ptm.meetingLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1.5 border border-blue-200 text-blue-600 bg-blue-50/20 hover:bg-blue-50 font-bold rounded-lg px-3 py-2 text-xs transition cursor-pointer"
                                                >
                                                    <Video size={14} /> Join Call <ArrowUpRight size={12} />
                                                </a>
                                            )}
                                            <button
                                                onClick={() => {
                                                    setSelectedPtm(ptm);
                                                    setShowConcludeModal(true);
                                                }}
                                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg px-3.5 py-2 text-xs transition cursor-pointer"
                                            >
                                                Conclude & Record notes
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {ptm.status === "COMPLETED" && ptm.remarks && (
                                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                                    <span className="text-xxs font-extrabold uppercase tracking-wide text-slate-400 flex items-center gap-1.5">
                                        <FileText size={12} /> Recorded Minutes & Directives
                                    </span>
                                    <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 border border-slate-101 p-3 rounded-xl">
                                        "{ptm.remarks}"
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Conclude Ptm Remarks Modal */}
                {showConcludeModal && selectedPtm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setShowConcludeModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">Record PTM Notes</h3>
                                <p className="text-xs text-slate-505 mt-0.5">Recording minutes for session with parent of: <span className="font-bold">{selectedPtm.studentName}</span></p>
                            </div>
                            <form onSubmit={handleConcludePtm} className="space-y-4">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-slate-705">Meeting Minutes & Directives *</label>
                                        <span className={`text-[10px] font-bold ${remarks.trim().length < 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            {remarks.trim().length}/5 min chars
                                        </span>
                                    </div>
                                    <textarea
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        placeholder="Outline main points discussed, areas of improvement, and decisions taken (min 5 characters)..."
                                        rows={5}
                                        required
                                        className={`w-full text-xs border rounded-xl p-3 focus:outline-none transition resize-none ${isRemarksTooShort ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-202 focus:border-blue-500 bg-slate-50/50'}`}
                                    />
                                    {isRemarksTooShort && (
                                        <p className="text-[11px] text-rose-600 font-medium">Please enter at least 5 characters for meeting notes.</p>
                                    )}
                                </div>
                                <div className="flex gap-3 justify-end pt-2">
                                    <button type="button" onClick={() => setShowConcludeModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-655 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={remarks.trim().length < 5}
                                        className="bg-emerald-600 hover:bg-emerald-705 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-emerald-500/20"
                                    >
                                        Save Minutes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // --- STUDENT VIEW ---
    const renderStudentView = () => {
        return (
            <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                            <Handshake size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-805">Parent-Teacher Meetings (PTM)</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Manage PTM schedules, book one-on-one appointments, and review teacher feedback</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowBookModal(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2.5 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                    >
                        <Plus size={16} /> Request PTM Appointment
                    </button>
                </div>

                {/* Ptm Meetings Timeline List */}
                <div className="space-y-6 max-w-4xl">
                    {ptmList.map((ptm) => (
                        <div 
                            key={ptm.id}
                            className="rounded-2xl border border-slate-205 bg-white p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition duration-200"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                <div className="space-y-3 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`text-xxs font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                                            ptm.type === "ONLINE"
                                                ? "bg-purple-50 text-purple-700 border-purple-100"
                                                : "bg-orange-50 text-orange-700 border-orange-100"
                                        }`}>
                                            {ptm.type === "ONLINE" ? "Online Call" : "In-Person Meet"}
                                        </span>
                                        {getStatusBadge(ptm.status)}
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">{ptm.subject}</h3>
                                        <div className="flex items-center gap-2 mt-1 text-sm text-slate-600 font-semibold">
                                            <User size={14} className="text-slate-400" />
                                            <span>Teacher: {ptm.teacher}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-semibold text-slate-500 pt-1">
                                        <span className="flex items-center gap-1.5"><Calendar size={13} /> {ptm.date}</span>
                                        <span className="flex items-center gap-1.5"><Clock size={13} /> {ptm.time}</span>
                                    </div>
                                </div>

                                <div className="sm:text-right shrink-0 flex items-end">
                                    {ptm.status === "SCHEDULED" && ptm.type === "ONLINE" && ptm.meetingLink && (
                                        <a
                                            href={ptm.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold rounded-lg px-4 py-2.5 text-xs border border-blue-100 transition cursor-pointer"
                                        >
                                            <Video size={16} /> Join Online Meet <ArrowUpRight size={14} />
                                        </a>
                                    )}
                                    {ptm.status === "SCHEDULED" && ptm.type === "IN_PERSON" && ptm.location && (
                                        <div className="text-xs text-slate-505 font-bold bg-slate-50 border border-slate-202 rounded-lg p-2.5 px-3">
                                            Location: <span className="text-slate-800 font-extrabold">{ptm.location}</span>
                                        </div>
                                    )}
                                    {ptm.status === "PENDING" && (
                                        <div className="text-xs text-amber-600 font-bold bg-amber-50/50 border border-amber-150 rounded-lg p-2.5 px-3.5">
                                            Awaiting Confirmation
                                        </div>
                                    )}
                                </div>
                            </div>

                            {ptm.status === "COMPLETED" && ptm.remarks && (
                                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                                    <span className="text-xxs font-extrabold uppercase tracking-wide text-slate-400 flex items-center gap-1.5">
                                        <FileText size={12} /> Meeting Minutes & Teacher Notes
                                    </span>
                                    <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 border border-slate-100 p-3 rounded-xl">
                                        "{ptm.remarks}"
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* PTM Request Booking Modal */}
                {showBookModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="w-full max-w-lg rounded-2xl border border-slate-202 bg-white p-6 shadow-xl space-y-6 relative animate-in zoom-in-95 duration-200">
                            <button onClick={() => setShowBookModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 cursor-pointer">
                                <X size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">Request PTM Appointment</h3>
                                <p className="text-xs text-slate-500 mt-1">Schedule a session with your subject teacher or class advisor.</p>
                            </div>
                            <form onSubmit={handleBookMeeting} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Select Instructor</label>
                                    <select
                                        value={teacher}
                                        onChange={(e) => setTeacher(e.target.value)}
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50 cursor-pointer"
                                    >
                                        <option value="Mrs. Shanti Sharma">Mrs. Shanti Sharma (Mathematics)</option>
                                        <option value="Mr. Raj Kumar">Mr. Raj Kumar (Physics)</option>
                                        <option value="Mr. R.K. Verma">Mr. R.K. Verma (Chemistry)</option>
                                        <option value="Ms. Priya Sen">Ms. Priya Sen (English Literature)</option>
                                        <option value="Mr. Amit Patel">Mr. Amit Patel (Computer Science)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Meeting Format</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setType("ONLINE")}
                                            className={`py-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                                                type === "ONLINE"
                                                    ? "border-blue-600 bg-blue-50/30 text-blue-600 font-bold"
                                                    : "border-slate-202 bg-white text-slate-500 hover:bg-slate-50"
                                            }`}
                                        >
                                            Online Video Call
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setType("IN_PERSON")}
                                            className={`py-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                                                type === "IN_PERSON"
                                                    ? "border-blue-600 bg-blue-50/30 text-blue-600 font-bold"
                                                    : "border-slate-202 bg-white text-slate-500 hover:bg-slate-50"
                                            }`}
                                        >
                                            In-Person Campus Visit
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Preferred Date *</label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        min={todayStr}
                                        required
                                        className={`w-full text-xs border rounded-xl p-3 focus:outline-none transition ${isDateInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-202 focus:border-blue-500 bg-slate-50/50'}`}
                                    />
                                    {isDateInvalid && (
                                        <p className="text-[10px] text-rose-600 font-medium">Date cannot be in the past.</p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">Time Interval Slot</label>
                                    <select
                                        value={timeSlot}
                                        onChange={(e) => setTimeSlot(e.target.value)}
                                        className="w-full text-xs border border-slate-202 rounded-xl p-3 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                                    >
                                        <option value="03:30 - 03:45 PM">03:30 - 03:45 PM</option>
                                        <option value="03:45 - 04:00 PM">03:45 - 04:00 PM</option>
                                        <option value="04:00 - 04:15 PM">04:00 - 04:15 PM</option>
                                        <option value="04:15 - 04:30 PM">04:15 - 04:30 PM</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-slate-700">Purpose / Discussion Notes *</label>
                                        <span className={`text-[10px] font-bold ${purpose.trim().length < 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            {purpose.trim().length}/5 min chars
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        value={purpose}
                                        onChange={(e) => setPurpose(e.target.value)}
                                        placeholder="e.g., Discussion on midterm results or attendance query (min 5 chars)"
                                        required
                                        className={`w-full text-xs border rounded-xl p-3 focus:outline-none transition ${isPurposeTooShort ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-202 focus:border-blue-500 bg-slate-50/50'}`}
                                    />
                                    {isPurposeTooShort && (
                                        <p className="text-[11px] text-rose-600 font-medium">Please enter at least 5 characters for purpose.</p>
                                    )}
                                </div>
                                <div className="flex gap-3 justify-end pt-2">
                                    <button type="button" onClick={() => setShowBookModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-xs text-slate-655 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={purpose.trim().length < 5 || !date || isDateInvalid}
                                        className="bg-blue-600 hover:bg-blue-750 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg px-5 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/20"
                                    >
                                        Submit Request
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

export default PTM;
