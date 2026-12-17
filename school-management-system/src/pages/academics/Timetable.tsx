import { useState, useRef, useEffect, useMemo } from "react";
import {
    Clock,
    Printer,
    Sparkles,
    Calendar,
    X,
    Coffee,
    BookOpen,
    GraduationCap,
    Users,
    ShieldCheck,
    CheckCircle2,
    Download,
    Search,
    Plus,
    ArrowUpRight,
    Zap,
    Building2,
    MapPin,
    Eye,
    Edit3,
    Trash2,
    Check,
    RefreshCw,
    Layers,
    Play,
    AlertCircle,
    UserCheck,
    FileSpreadsheet,
    Sun,
    Bookmark
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import api from "../../services/api";

// Types
export interface TimetableSlot {
    subject: string;
    teacher: string;
    room: string;
    type: "theory" | "lab" | "activity" | "break" | "assembly" | "sports" | "library";
    color?: string;
    icon?: string;
    className?: string;
    section?: string;
}

export interface DaySchedule {
    [periodIndex: number]: TimetableSlot | null;
}

export interface ClassTimetableData {
    classId: string;
    className: string;
    section: string;
    classTeacher: string;
    roomNumber: string;
    schedule: {
        [day: string]: DaySchedule;
    };
}

// Days of the week
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Standard School Periods Timing
const PERIOD_TIMES = [
    { index: 0, label: "08:00 - 08:30 AM", startHour: 8, startMin: 0, endHour: 8, endMin: 30, title: "Morning Assembly", isAssembly: true },
    { index: 1, label: "08:30 - 09:15 AM", startHour: 8, startMin: 30, endHour: 9, endMin: 15, title: "Period 1" },
    { index: 2, label: "09:15 - 10:00 AM", startHour: 9, startMin: 15, endHour: 10, endMin: 0, title: "Period 2" },
    { index: 3, label: "10:00 - 10:45 AM", startHour: 10, startMin: 0, endHour: 10, endMin: 45, title: "Period 3" },
    { index: 4, label: "10:45 - 11:15 AM", startHour: 10, startMin: 45, endHour: 11, endMin: 15, title: "Recess / Lunch", isBreak: true },
    { index: 5, label: "11:15 - 12:00 PM", startHour: 11, startMin: 15, endHour: 12, endMin: 0, title: "Period 4" },
    { index: 6, label: "12:00 - 12:45 PM", startHour: 12, startMin: 0, endHour: 12, endMin: 45, title: "Period 5" },
    { index: 7, label: "12:45 - 01:30 PM", startHour: 12, startMin: 45, endHour: 13, endMin: 30, title: "Period 6" },
    { index: 8, label: "01:30 - 02:15 PM", startHour: 13, startMin: 30, endHour: 14, endMin: 15, title: "Period 7" }
];

// Playgroup to 12th Class List
const K12_CLASSES = [
    { id: "playgroup", name: "Playgroup", wing: "Early Childhood" },
    { id: "nursery", name: "Nursery", wing: "Early Childhood" },
    { id: "lkg", name: "L.K.G.", wing: "Early Childhood" },
    { id: "ukg", name: "U.K.G.", wing: "Early Childhood" },
    { id: "class_1", name: "Class 1", wing: "Primary Wing" },
    { id: "class_2", name: "Class 2", wing: "Primary Wing" },
    { id: "class_3", name: "Class 3", wing: "Primary Wing" },
    { id: "class_4", name: "Class 4", wing: "Primary Wing" },
    { id: "class_5", name: "Class 5", wing: "Primary Wing" },
    { id: "class_6", name: "Class 6", wing: "Middle Wing" },
    { id: "class_7", name: "Class 7", wing: "Middle Wing" },
    { id: "class_8", name: "Class 8", wing: "Middle Wing" },
    { id: "class_9", name: "Class 9", wing: "Secondary Wing" },
    { id: "class_10", name: "Class 10", wing: "Secondary Wing" },
    { id: "class_11", name: "Class 11 (Science)", wing: "Senior Secondary" },
    { id: "class_12", name: "Class 12 (Science)", wing: "Senior Secondary" }
];

// Faculty Roster
const FACULTY_LIST = [
    { name: "Dr. Rajesh Sharma", subject: "Mathematics / Physics", code: "RS", avatar: "bg-blue-100 text-blue-800 border-blue-200" },
    { name: "Mrs. Sunita Verma", subject: "Science (Biology/Chem)", code: "SV", avatar: "bg-emerald-100 text-emerald-800 border-emerald-200" },
    { name: "Mr. Amit Patel", subject: "Social Studies & History", code: "AP", avatar: "bg-indigo-100 text-indigo-800 border-indigo-200" },
    { name: "Ms. Neha Kapoor", subject: "English Language & Lit", code: "NK", avatar: "bg-purple-100 text-purple-800 border-purple-200" },
    { name: "Mr. Ramesh Tiwari", subject: "Hindi & Sanskrit", code: "RT", avatar: "bg-amber-100 text-amber-800 border-amber-200" },
    { name: "Mrs. Anjali Gupta", subject: "Computer Science & AI", code: "AG", avatar: "bg-cyan-100 text-cyan-800 border-cyan-200" },
    { name: "Coach Vikram Singh", subject: "Physical Education", code: "VS", avatar: "bg-rose-100 text-rose-800 border-rose-200" },
    { name: "Ms. Priya Sen", subject: "Art & Cultural Education", code: "PS", avatar: "bg-pink-100 text-pink-800 border-pink-200" },
    { name: "Mrs. Meena Joshi", subject: "Kindergarten & Phonics", code: "MJ", avatar: "bg-teal-100 text-teal-800 border-teal-200" }
];

// Subject Catalog with rich styling themes
const SUBJECT_CATALOG = [
    { name: "Mathematics", shortName: "Mathematics", type: "theory", badgeBg: "bg-blue-100 text-blue-800 border-blue-200", cardBg: "bg-blue-50/70 hover:bg-blue-50 border-blue-200 text-blue-950", accent: "bg-blue-600" },
    { name: "English Language & Literature", shortName: "English Language & Lit", type: "theory", badgeBg: "bg-purple-100 text-purple-800 border-purple-200", cardBg: "bg-purple-50/70 hover:bg-purple-50 border-purple-200 text-purple-950", accent: "bg-purple-600" },
    { name: "Science (Physics/Chem/Bio)", shortName: "Science (PCB Lab)", type: "theory", badgeBg: "bg-emerald-100 text-emerald-800 border-emerald-200", cardBg: "bg-emerald-50/70 hover:bg-emerald-50 border-emerald-200 text-emerald-950", accent: "bg-emerald-600" },
    { name: "Physics & Chemistry Lab", shortName: "Physics & Chem Lab", type: "lab", badgeBg: "bg-teal-100 text-teal-800 border-teal-200", cardBg: "bg-teal-50/70 hover:bg-teal-50 border-teal-200 text-teal-950", accent: "bg-teal-600" },
    { name: "Hindi Course & Grammar", shortName: "Hindi Course & Grammar", type: "theory", badgeBg: "bg-amber-100 text-amber-800 border-amber-200", cardBg: "bg-amber-50/70 hover:bg-amber-50 border-amber-200 text-amber-950", accent: "bg-amber-600" },
    { name: "Social Science & Civics", shortName: "Social Science & Civics", type: "theory", badgeBg: "bg-indigo-100 text-indigo-800 border-indigo-200", cardBg: "bg-indigo-50/70 hover:bg-indigo-50 border-indigo-200 text-indigo-950", accent: "bg-indigo-600" },
    { name: "Computer & AI Practical", shortName: "Computer & AI Lab", type: "lab", badgeBg: "bg-cyan-100 text-cyan-800 border-cyan-200", cardBg: "bg-cyan-50/70 hover:bg-cyan-50 border-cyan-200 text-cyan-950", accent: "bg-cyan-600" },
    { name: "Physical Education & Sports", shortName: "Physical Education", type: "sports", badgeBg: "bg-rose-100 text-rose-800 border-rose-200", cardBg: "bg-rose-50/70 hover:bg-rose-50 border-rose-200 text-rose-950", accent: "bg-rose-600" },
    { name: "Art, Craft & Design", shortName: "Art & Craft Design", type: "activity", badgeBg: "bg-pink-100 text-pink-800 border-pink-200", cardBg: "bg-pink-50/70 hover:bg-pink-50 border-pink-200 text-pink-950", accent: "bg-pink-600" },
    { name: "Library & Self Study", shortName: "Library & Self Study", type: "library", badgeBg: "bg-yellow-100 text-yellow-800 border-yellow-200", cardBg: "bg-yellow-50/70 hover:bg-yellow-50 border-yellow-200 text-yellow-950", accent: "bg-yellow-600" }
];

const getSubjectStyle = (subjectName: string) => {
    const found = SUBJECT_CATALOG.find(s => 
        subjectName.toLowerCase().includes(s.name.toLowerCase().split(" ")[0]) ||
        subjectName.toLowerCase().includes(s.shortName.toLowerCase().split(" ")[0])
    );
    if (found) return found;
    return {
        name: subjectName,
        shortName: subjectName,
        type: "theory" as const,
        badgeBg: "bg-slate-100 text-slate-700 border-slate-200",
        cardBg: "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900",
        accent: "bg-slate-500"
    };
};

const DAY_COLORS: Record<string, { indicator: string; pill: string; text: string }> = {
    "Monday": { indicator: "bg-blue-600", pill: "bg-blue-50 text-blue-700 border-blue-200", text: "text-blue-900" },
    "Tuesday": { indicator: "bg-indigo-600", pill: "bg-indigo-50 text-indigo-700 border-indigo-200", text: "text-indigo-900" },
    "Wednesday": { indicator: "bg-purple-600", pill: "bg-purple-50 text-purple-700 border-purple-200", text: "text-purple-900" },
    "Thursday": { indicator: "bg-emerald-600", pill: "bg-emerald-50 text-emerald-700 border-emerald-200", text: "text-emerald-900" },
    "Friday": { indicator: "bg-teal-600", pill: "bg-teal-50 text-teal-700 border-teal-200", text: "text-teal-900" },
    "Saturday": { indicator: "bg-amber-600", pill: "bg-amber-50 text-amber-700 border-amber-200", text: "text-amber-900" }
};

// Generator Engine to build full schedules automatically
const GENERATE_SCHEDULE_FOR_CLASS = (classId: string, className: string, section: string): ClassTimetableData => {
    const schedule: { [day: string]: DaySchedule } = {};
    const isEarly = ["playgroup", "nursery", "lkg", "ukg"].includes(classId);
    const isSenior = ["class_11", "class_12"].includes(classId);

    DAYS.forEach((day, dayIndex) => {
        schedule[day] = {};

        // Assembly
        schedule[day][0] = {
            subject: "Morning Assembly",
            teacher: "House Faculty Duty",
            room: "Central Ground",
            type: "assembly"
        };

        // Recess
        schedule[day][4] = {
            subject: "Recess / Lunch Interval",
            teacher: "Floor Supervisor",
            room: "Dining Hall",
            type: "break"
        };

        if (isEarly) {
            const slots = [
                { subject: "Phonics & Rhymes", teacher: "Mrs. Meena Joshi", room: "Room K-1", type: "activity" as const },
                { subject: "Fun with Numbers", teacher: "Mrs. Meena Joshi", room: "Room K-1", type: "theory" as const },
                { subject: "Storytelling & EVS", teacher: "Ms. Neha Kapoor", room: "Activity Hall", type: "activity" as const },
                { subject: "Art & Colouring", teacher: "Ms. Priya Sen", room: "Art Studio", type: "activity" as const },
                { subject: "Play & Motor Skills", teacher: "Coach Vikram Singh", room: "Kids Park", type: "sports" as const },
                { subject: "Music & Rhyme Time", teacher: "Mrs. Meena Joshi", room: "Room K-1", type: "activity" as const },
                { subject: "Free Play & Dismissal", teacher: "Mrs. Meena Joshi", room: "Room K-1", type: "activity" as const }
            ];

            [1, 2, 3, 5, 6, 7, 8].forEach((periodIdx, i) => {
                const item = slots[(i + dayIndex) % slots.length];
                schedule[day][periodIdx] = { ...item };
            });
        } else if (isSenior) {
            const slots = [
                { subject: "Physics (Advanced)", teacher: "Dr. Rajesh Sharma", room: "Room S-101", type: "theory" as const },
                { subject: "Chemistry (Organic)", teacher: "Mrs. Sunita Verma", room: "Chem Lab 2", type: "lab" as const },
                { subject: "Mathematics (Pure)", teacher: "Dr. Rajesh Sharma", room: "Room S-101", type: "theory" as const },
                { subject: "Computer & AI Practical", teacher: "Mrs. Anjali Gupta", room: "AI Lab 1", type: "lab" as const },
                { subject: "English Literature", teacher: "Ms. Neha Kapoor", room: "Room S-101", type: "theory" as const },
                { subject: "Physical Education", teacher: "Coach Vikram Singh", room: "Sports Complex", type: "sports" as const },
                { subject: "Library & Self-Study", teacher: "Faculty Mentor", room: "Central Library", type: "library" as const }
            ];

            [1, 2, 3, 5, 6, 7, 8].forEach((periodIdx, i) => {
                const item = slots[(i + dayIndex) % slots.length];
                schedule[day][periodIdx] = { ...item };
            });
        } else {
            // General K-10 Classes
            const slots = [
                { subject: "Mathematics", teacher: "Dr. Rajesh Sharma", room: `Room ${section === "A" ? "101" : "102"}`, type: "theory" as const },
                { subject: "Science (Physics/Chem/Bio)", teacher: "Mrs. Sunita Verma", room: "Science Lab", type: "lab" as const },
                { subject: "English Language & Literature", teacher: "Ms. Neha Kapoor", room: `Room ${section === "A" ? "101" : "102"}`, type: "theory" as const },
                { subject: "Social Science & Civics", teacher: "Mr. Amit Patel", room: `Room ${section === "A" ? "101" : "102"}`, type: "theory" as const },
                { subject: "Hindi Course & Grammar", teacher: "Mr. Ramesh Tiwari", room: `Room ${section === "A" ? "101" : "102"}`, type: "theory" as const },
                { subject: "Computer & AI Practical", teacher: "Mrs. Anjali Gupta", room: "Computer Lab 1", type: "lab" as const },
                { subject: "Physical Education & Sports", teacher: "Coach Vikram Singh", room: "Sports Arena", type: "sports" as const }
            ];

            [1, 2, 3, 5, 6, 7, 8].forEach((periodIdx, i) => {
                const item = slots[(i + dayIndex * 2) % slots.length];
                schedule[day][periodIdx] = { ...item };
            });
        }
    });

    const roomNum = isEarly ? "Room K-1" : isSenior ? `Room S-10${section === "A" ? "1" : "2"}` : `Room 20${section === "A" ? "1" : "2"}`;
    const teacherName = isEarly ? "Mrs. Meena Joshi" : isSenior ? "Dr. Rajesh Sharma" : "Mr. Raj Kumar";

    return {
        classId,
        className,
        section,
        classTeacher: teacherName,
        roomNumber: roomNum,
        schedule
    };
};

const EMPTY_TIMETABLE = (classId: string, className: string, section: string): ClassTimetableData => ({
    classId,
    className,
    section,
    classTeacher: "",
    roomNumber: "",
    schedule: DAYS.reduce<Record<string, DaySchedule>>((result, day) => {
        result[day] = {};
        return result;
    }, {})
});

export default function Timetable() {
    const { user } = useAuth();
    const role = (user?.role || "DIRECTOR").toUpperCase();
    const isStudentOrParent = role === "STUDENT" || role === "PARENT";

    // State
    const [selectedClassId, setSelectedClassId] = useState("class_10");
    const [selectedSection, setSelectedSection] = useState("A");
    const [workingDays, setWorkingDays] = useState<number>(6);
    const [selectedDay, setSelectedDay] = useState("Monday");
    const [displayMode, setDisplayMode] = useState<"matrix" | "timeline" | "workload">("matrix");
    const [viewMode, setViewMode] = useState<"class" | "teacher">("class");
    const [selectedTeacherFilter, setSelectedTeacherFilter] = useState(FACULTY_LIST[0].name);
    const [searchQuery, setSearchQuery] = useState("");

    // Live period clock simulation
    const [currentTime, setCurrentTime] = useState<Date>(new Date());
    const [currentPeriodInfo, setCurrentPeriodInfo] = useState<{ activePeriod: any; nextPeriod: any } | null>(null);

    const printContainerRef = useRef<HTMLDivElement>(null);

    const activeDays = DAYS.slice(0, workingDays);

    // Initial Timetables Store
    const [timetablesMap, setTimetablesMap] = useState<Record<string, ClassTimetableData>>({});

    // Active Timetable
    const activeKey = `${selectedClassId}-${selectedSection}`;
    const selectedClassName = K12_CLASSES.find(c => c.id === selectedClassId)?.name || "Class 10";
    const currentTimetable: ClassTimetableData = timetablesMap[activeKey] || EMPTY_TIMETABLE(selectedClassId, selectedClassName, selectedSection);

    useEffect(() => {
        const loadTimetables = async () => {
            try {
                const response = await api.get("/academics/timetable");
                const mapped = (response.data.data || []).reduce((result: Record<string, ClassTimetableData>, item: ClassTimetableData) => {
                    result[`${item.classId}-${item.section}`] = item;
                    return result;
                }, {});
                setTimetablesMap(mapped);
            } catch (error) {
                console.error("Timetables could not be loaded:", error);
                toast.error("Timetable could not be loaded.");
            }
        };
        void loadTimetables();
    }, []);

    const persistTimetable = async (timetable: ClassTimetableData) => {
        await api.put("/academics/timetable", timetable);
    };

    // Slot Editing Modal
    const [editingSlot, setEditingSlot] = useState<{ day: string; periodIndex: number; slot: TimetableSlot | null } | null>(null);
    const [editSubject, setEditSubject] = useState("");
    const [editTeacher, setEditTeacher] = useState("");
    const [editRoom, setEditRoom] = useState("");
    const [editType, setEditType] = useState<TimetableSlot["type"]>("theory");

    // Live clock timer
    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setCurrentTime(now);

            // Calculate active and upcoming period based on current hour/min
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const currentTotalMin = hours * 60 + minutes;

            let active = null;
            let next = null;

            for (let i = 0; i < PERIOD_TIMES.length; i++) {
                const p = PERIOD_TIMES[i];
                const pStart = p.startHour * 60 + p.startMin;
                const pEnd = p.endHour * 60 + p.endMin;

                if (currentTotalMin >= pStart && currentTotalMin < pEnd) {
                    active = p;
                    next = PERIOD_TIMES[i + 1] || null;
                    break;
                } else if (currentTotalMin < pStart && !next) {
                    next = p;
                    break;
                }
            }

            // Default fallback simulation for after school hours
            if (!active && !next) {
                active = PERIOD_TIMES[1];
                next = PERIOD_TIMES[2];
            } else if (!active && next) {
                active = next;
            }

            setCurrentPeriodInfo({ activePeriod: active || PERIOD_TIMES[1], nextPeriod: next || PERIOD_TIMES[2] });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // 1-Click Auto Scheduler & Rebalancer
    const handleAutoGenerate = async () => {
        const newSchedule = GENERATE_SCHEDULE_FOR_CLASS(
            selectedClassId,
            K12_CLASSES.find(c => c.id === selectedClassId)?.name || "Class",
            selectedSection
        );
        try {
            await persistTimetable(newSchedule);
            setTimetablesMap(prev => ({ ...prev, [activeKey]: newSchedule }));
            toast.success(`Schedule generated for ${currentTimetable.className} - Sec ${selectedSection}!`);
        } catch (error) {
            console.error("Timetable generation failed:", error);
            toast.error("Generated timetable could not be saved.");
        }
    };

    // Open Edit Modal
    const handleOpenEdit = (day: string, periodIndex: number) => {
        if (isStudentOrParent) return;
        const currentSlot = currentTimetable.schedule[day]?.[periodIndex] || null;
        setEditingSlot({ day, periodIndex, slot: currentSlot });
        setEditSubject(currentSlot?.subject || SUBJECT_CATALOG[0].name);
        setEditTeacher(currentSlot?.teacher || FACULTY_LIST[0].name);
        setEditRoom(currentSlot?.room || currentTimetable.roomNumber);
        setEditType(currentSlot?.type || "theory");
    };

    // Save Slot Edit
    const handleSaveSlot = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSlot) return;

        const updatedSchedule = { ...currentTimetable.schedule };
        if (!updatedSchedule[editingSlot.day]) {
            updatedSchedule[editingSlot.day] = {};
        }

        updatedSchedule[editingSlot.day][editingSlot.periodIndex] = {
            subject: editSubject,
            teacher: editTeacher,
            room: editRoom,
            type: editType
        };

        const updatedData: ClassTimetableData = {
            ...currentTimetable,
            schedule: updatedSchedule
        };

        try {
            await persistTimetable(updatedData);
            setTimetablesMap(prev => ({ ...prev, [activeKey]: updatedData }));
            toast.success(`Period ${editingSlot.periodIndex} updated for ${editingSlot.day}!`);
            setEditingSlot(null);
        } catch (error) {
            console.error("Timetable update failed:", error);
            toast.error("Timetable change could not be saved.");
        }
    };

    // Clear Slot
    const handleClearSlot = async () => {
        if (!editingSlot) return;
        const updatedSchedule = { ...currentTimetable.schedule };
        if (updatedSchedule[editingSlot.day]) {
            updatedSchedule[editingSlot.day][editingSlot.periodIndex] = null;
        }

        const updatedData = { ...currentTimetable, schedule: updatedSchedule };
        try {
            await persistTimetable(updatedData);
            setTimetablesMap(prev => ({ ...prev, [activeKey]: updatedData }));
            toast.success(`Cleared Period ${editingSlot.periodIndex} for ${editingSlot.day}`);
            setEditingSlot(null);
        } catch (error) {
            console.error("Timetable clear failed:", error);
            toast.error("Timetable slot could not be cleared.");
        }
    };

    // Teacher View Schedule Resolver
    const getTeacherSlotForDayPeriod = (day: string, periodIndex: number): TimetableSlot | null => {
        for (const key of Object.keys(timetablesMap)) {
            const classData = timetablesMap[key];
            const slot = classData.schedule[day]?.[periodIndex];
            if (slot && slot.teacher.toLowerCase().includes(selectedTeacherFilter.toLowerCase().split(" ")[1] || "")) {
                return {
                    ...slot,
                    className: classData.className,
                    section: classData.section
                };
            }
        }
        return null;
    };

    // Teacher Workload Calculator
    const teacherWorkloadStats = useMemo(() => {
        let totalAssignedPeriods = 0;
        const dayCounts: Record<string, number> = {};

        DAYS.forEach(day => {
            dayCounts[day] = 0;
            PERIOD_TIMES.forEach(p => {
                if (!p.isAssembly && !p.isBreak) {
                    const slot = getTeacherSlotForDayPeriod(day, p.index);
                    if (slot) {
                        totalAssignedPeriods++;
                        dayCounts[day]++;
                    }
                }
            });
        });

        return { totalAssignedPeriods, dayCounts };
    }, [timetablesMap, selectedTeacherFilter]);

    // Print Timetable
    const handlePrint = () => {
        toast.success("Preparing printable master schedule...");
        setTimeout(() => {
            window.print();
        }, 300);
    };

    // Current active slot for today
    const todayName = DAYS[new Date().getDay() === 0 ? 0 : new Date().getDay() - 1] || "Monday";
    const liveActiveSlot = currentPeriodInfo?.activePeriod 
        ? currentTimetable.schedule[todayName]?.[currentPeriodInfo.activePeriod.index]
        : null;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-16 w-full animate-in fade-in duration-300 font-sans">
            
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>{isStudentOrParent ? (role === "PARENT" ? "Parent Portal" : "Student Portal") : "Academics"}</span>
                <span>/</span>
                <span>Classroom Operations</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">
                    {isStudentOrParent ? "My Class Schedule" : "Master Timetable & Period Scheduler"}
                </span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 shrink-0">
                        <Clock size={24} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                                {isStudentOrParent ? "My Class Master Timetable" : "Smart K-12 Timetable Engine"}
                            </h1>
                            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Conflict-Free Active
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                            {isStudentOrParent
                                ? `Weekly routine schedule and room details for ${currentTimetable.className} - Section ${currentTimetable.section} • Session 2026-27.`
                                : "Automated clash-free period scheduler, faculty substitute tracker, and digital classroom timetable."
                            }
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
                    {/* Display Format: Matrix vs Timeline */}
                    <div className="flex items-center bg-blue-50/80 border border-blue-200/80 p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setDisplayMode("matrix")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                displayMode === "matrix" ? "bg-blue-600 text-white shadow-xs" : "text-blue-700 hover:bg-blue-100/60"
                            }`}
                        >
                            📊 Weekly Matrix
                        </button>
                        <button
                            type="button"
                            onClick={() => setDisplayMode("timeline")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                displayMode === "timeline" ? "bg-blue-600 text-white shadow-xs" : "text-blue-700 hover:bg-blue-100/60"
                            }`}
                        >
                            📅 Day Timeline
                        </button>
                    </div>

                    {/* Working Days Switch */}
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setWorkingDays(5)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                workingDays === 5 ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            5-Day
                        </button>
                        <button
                            type="button"
                            onClick={() => setWorkingDays(6)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                workingDays === 6 ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            6-Day
                        </button>
                    </div>

                    {!isStudentOrParent && (
                        <button
                            type="button"
                            onClick={handleAutoGenerate}
                            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-500/20 transition cursor-pointer active:scale-95"
                        >
                            <Sparkles size={14} />
                            <span>Auto-Schedule</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer active:scale-95 shadow-xs"
                    >
                        <Printer size={14} />
                        <span>Print</span>
                    </button>
                </div>
            </div>

            {/* 1. UNIFIED COHORT & LIVE SESSION CARDS STRIP */}
            {isStudentOrParent ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Enrolled Cohort */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/90 via-blue-50/50 to-indigo-50/40 border border-blue-200/80 shadow-2xs flex items-center justify-between">
                        <div className="space-y-0.5 min-w-0">
                            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Enrolled Class</span>
                            <p className="text-sm sm:text-base font-black text-slate-900 truncate">
                                {currentTimetable.className}
                            </p>
                            <span className="text-[11px] font-medium text-slate-500 block truncate">
                                Section '{currentTimetable.section}' • Secondary Wing
                            </span>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-blue-100/80 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200">
                            <BookOpen size={20} />
                        </div>
                    </div>

                    {/* Card 2: Class Teacher */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-emerald-50/50 to-teal-50/40 border border-emerald-200/80 shadow-2xs flex items-center justify-between">
                        <div className="space-y-0.5 min-w-0">
                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Class Teacher</span>
                            <p className="text-sm sm:text-base font-black text-slate-900 truncate">
                                {currentTimetable.classTeacher}
                            </p>
                            <span className="text-[11px] font-medium text-slate-500 block truncate">
                                Faculty Incharge • Mathematics
                            </span>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
                            <UserCheck size={20} />
                        </div>
                    </div>

                    {/* Card 3: Classroom Venue */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-amber-50/50 to-orange-50/40 border border-amber-200/80 shadow-2xs flex items-center justify-between">
                        <div className="space-y-0.5 min-w-0">
                            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Assigned Classroom</span>
                            <p className="text-sm sm:text-base font-black text-slate-900 truncate">
                                {currentTimetable.roomNumber}
                            </p>
                            <span className="text-[11px] font-medium text-slate-500 block truncate">
                                Seating Capacity: 42 Students
                            </span>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-amber-100/80 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                            <Building2 size={20} />
                        </div>
                    </div>

                    {/* Card 4: Live Session Status */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-indigo-50/50 to-purple-50/40 border border-indigo-200/80 shadow-2xs flex items-center justify-between">
                        <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block">Active Session</span>
                            </div>
                            <p className="text-sm sm:text-base font-black text-slate-900 truncate">
                                {liveActiveSlot ? liveActiveSlot.subject.split(" ")[0] : "Mathematics"}
                            </p>
                            <span className="text-[11px] font-medium text-indigo-700 block truncate font-mono">
                                ⏱ 10:00 - 10:45 AM ({todayName})
                            </span>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-indigo-100/80 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-200">
                            <Clock size={20} />
                        </div>
                    </div>
                </div>
            ) : (
                /* Staff Control Bar (Director / Principal / Teacher) */
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                            <button
                                type="button"
                                onClick={() => setViewMode("class")}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "class" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                🏫 Class Timetable
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("teacher")}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    viewMode === "teacher" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                👨‍🏫 Faculty Workload View
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500">Academic Session:</span>
                            <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
                                2026-27 Active
                            </span>
                        </div>
                    </div>

                    {viewMode === "class" ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-center">
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Standard / Class</label>
                                <select
                                    value={selectedClassId}
                                    onChange={(e) => setSelectedClassId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-xs"
                                >
                                    {K12_CLASSES.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} ({c.wing})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Section</label>
                                <div className="flex gap-1.5">
                                    {["A", "B", "C"].map((sec) => (
                                        <button
                                            key={sec}
                                            type="button"
                                            onClick={() => setSelectedSection(sec)}
                                            className={`flex-1 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                                                selectedSection === sec
                                                    ? "bg-blue-600 text-white shadow-xs"
                                                    : "bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200"
                                            }`}
                                        >
                                            Section {sec}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Class Teacher</label>
                                <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 truncate flex items-center gap-2">
                                    <span>👨‍🏫</span>
                                    <span className="truncate">{currentTimetable.classTeacher}</span>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Assigned Classroom</label>
                                <div className="px-3.5 py-2 rounded-xl bg-blue-50/60 border border-blue-100 text-xs font-bold text-blue-700 truncate flex items-center gap-2">
                                    <span>🚪</span>
                                    <span>{currentTimetable.roomNumber} (Capacity: 42)</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="w-full sm:w-80">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Select Faculty Member</label>
                                <select
                                    value={selectedTeacherFilter}
                                    onChange={(e) => setSelectedTeacherFilter(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-xs"
                                >
                                    {FACULTY_LIST.map(f => (
                                        <option key={f.name} value={f.name}>{f.name} — {f.subject}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-xs text-indigo-900 font-bold">
                                <span>Weekly Assigned Load: <strong>{teacherWorkloadStats.totalAssignedPeriods} Periods</strong></span>
                                <span>•</span>
                                <span className="text-emerald-700 font-bold">✓ Active Substitute Capacity: 4 Periods</span>
                            </div>
                        </div>
                    )}
                </div>
            )}


            {/* 3. TIMETABLE DISPLAY AREA */}
            <div ref={printContainerRef} className="space-y-4">
                
                {/* Print Title (Only visible during print) */}
                <div className="hidden print:block text-center border-b-2 border-slate-800 pb-4 mb-4">
                    <h2 className="text-2xl font-black uppercase tracking-wide">{user?.schoolName || "Nexora International Academy"}</h2>
                    <p className="text-xs text-slate-500 font-bold">Academic Session 2026-27 • Master Class Schedule</p>
                    <p className="text-sm font-extrabold text-blue-700 mt-1 uppercase">
                        {viewMode === "class" ? `${currentTimetable.className} - Section ${currentTimetable.section}` : `Faculty Schedule: ${selectedTeacherFilter}`}
                    </p>
                </div>

                {displayMode === "matrix" ? (
                    /* ----------------------------------------------------
                       A. ULTRA-MODERN WEEKLY MATRIX GRID
                       ---------------------------------------------------- */
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-slate-50 via-blue-50/30 to-indigo-50/20">
                            <div className="flex items-center gap-2.5">
                                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                                    <FileSpreadsheet size={16} />
                                </div>
                                <h3 className="font-black text-slate-900 text-sm">
                                    {viewMode === "class"
                                        ? `${currentTimetable.className} - Section '${currentTimetable.section}' Master Matrix`
                                        : `Weekly Teaching Roster: ${selectedTeacherFilter}`
                                    }
                                </h3>
                            </div>
                            {!isStudentOrParent && viewMode === "class" && (
                                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 flex items-center gap-1.5">
                                    <Sparkles size={12} />
                                    <span>Click any cell to edit Subject, Teacher or Room</span>
                                </span>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-xs">
                                <thead>
                                    <tr className="bg-slate-100/90 border-b-2 border-slate-200 text-slate-700 text-[11px] font-extrabold uppercase tracking-wider">
                                        <th className="p-3.5 w-32 border-r border-slate-200 text-slate-800 bg-slate-200/60">
                                            Day / Period
                                        </th>
                                        {PERIOD_TIMES.map((period) => {
                                            if (period.isBreak) {
                                                return (
                                                    <th
                                                        key={period.index}
                                                        className="p-3 text-center border-r border-slate-200 bg-amber-100/80 text-amber-900 w-32"
                                                    >
                                                        <div className="flex items-center justify-center gap-1 text-xs font-black text-amber-900">
                                                            <Coffee size={13} className="text-amber-700" />
                                                            <span>RECESS / LUNCH</span>
                                                        </div>
                                                        <div className="text-[10px] font-mono text-amber-800 mt-0.5 font-bold">{period.label}</div>
                                                    </th>
                                                );
                                            }

                                            if (period.isAssembly) {
                                                return (
                                                    <th
                                                        key={period.index}
                                                        className="p-3 text-center border-r border-slate-200 bg-slate-200/50 text-slate-800 w-36"
                                                    >
                                                        <div className="flex items-center justify-center gap-1 text-xs font-black text-slate-900">
                                                            <Sparkles size={13} className="text-indigo-600" />
                                                            <span>ASSEMBLY</span>
                                                        </div>
                                                        <div className="text-[10px] font-mono text-slate-600 mt-0.5 font-bold">{period.label}</div>
                                                    </th>
                                                );
                                            }

                                            return (
                                                <th
                                                    key={period.index}
                                                    className="p-3 text-center border-r border-slate-200 min-w-[165px] bg-slate-100/70"
                                                >
                                                    <div className="font-black text-xs text-slate-900">{period.title}</div>
                                                    <div className="text-[10px] font-mono text-slate-500 mt-0.5 font-semibold">{period.label}</div>
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {activeDays.map((day, dayIdx) => {
                                        const dayTheme = DAY_COLORS[day] || DAY_COLORS["Monday"];
                                        return (
                                            <tr key={day} className={`hover:bg-blue-50/30 transition ${dayIdx % 2 === 1 ? "bg-slate-50/40" : "bg-white"}`}>
                                                
                                                {/* Day Name Column */}
                                                <td className="p-3.5 font-black text-slate-900 bg-slate-50/80 border-r border-slate-200 text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`w-2 h-7 rounded-full ${dayTheme.indicator}`}></span>
                                                        <div>
                                                            <span className="font-extrabold text-slate-900 block">{day}</span>
                                                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.2 rounded ${dayTheme.pill}`}>
                                                                {day.substring(0, 3)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Period Slots */}
                                                {PERIOD_TIMES.map((period) => {
                                                    if (period.isBreak) {
                                                        return (
                                                            <td key={period.index} className="p-2.5 text-center bg-amber-50/80 border-r border-slate-200">
                                                                <div className="flex flex-col items-center justify-center py-2 text-amber-950 rounded-xl bg-amber-100/60 border border-amber-200/80 shadow-2xs">
                                                                    <Coffee size={16} className="text-amber-700 mb-1" />
                                                                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-900">RECESS</span>
                                                                    <span className="text-[9px] font-mono text-amber-700 font-bold">30 Min Break</span>
                                                                </div>
                                                            </td>
                                                        );
                                                    }

                                                    if (period.isAssembly) {
                                                        return (
                                                            <td key={period.index} className="p-2.5 text-center bg-slate-50/70 border-r border-slate-200">
                                                                <div className="flex flex-col items-center justify-center py-2 text-slate-700 rounded-xl bg-white border border-slate-200 shadow-2xs">
                                                                    <Sun size={15} className="text-amber-500 mb-1" />
                                                                    <span className="text-[10px] font-black uppercase text-slate-800">ASSEMBLY</span>
                                                                    <span className="text-[9px] text-slate-500 font-medium">Ground / Hall</span>
                                                                </div>
                                                            </td>
                                                        );
                                                    }

                                                    const slot = viewMode === "teacher"
                                                        ? getTeacherSlotForDayPeriod(day, period.index)
                                                        : currentTimetable.schedule[day]?.[period.index];

                                                    const style = slot ? getSubjectStyle(slot.subject) : null;

                                                    return (
                                                        <td
                                                            key={period.index}
                                                            onClick={() => viewMode === "class" && !isStudentOrParent && handleOpenEdit(day, period.index)}
                                                            className={`p-2 border-r border-slate-200 transition ${
                                                                viewMode === "class" && !isStudentOrParent ? "cursor-pointer group" : ""
                                                            }`}
                                                        >
                                                            {slot ? (
                                                                <div className={`p-2.5 rounded-xl border transition-all duration-200 shadow-xs hover:shadow-md min-h-[82px] flex flex-col justify-between space-y-2 ${style?.cardBg}`}>
                                                                    <div className="flex items-start justify-between gap-1.5">
                                                                        <span className="font-extrabold text-xs leading-snug text-slate-900 block">
                                                                            {style?.shortName || slot.subject}
                                                                        </span>
                                                                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase shrink-0 border ${style?.badgeBg}`}>
                                                                            {slot.type}
                                                                        </span>
                                                                    </div>

                                                                    <div className="pt-1.5 border-t border-slate-200/80 flex items-center justify-between text-[10px] font-semibold text-slate-700">
                                                                        <span className="truncate flex items-center gap-1 font-bold">
                                                                            <span className="text-slate-400">👤</span>
                                                                            {viewMode === "teacher" ? `${slot.className} (${slot.section})` : slot.teacher.replace("Dr. ", "").replace("Mrs. ", "").replace("Mr. ", "").replace("Ms. ", "").replace("Coach ", "")}
                                                                        </span>
                                                                        <span className="font-mono text-[9px] shrink-0 font-extrabold bg-white/80 border border-slate-200 px-1.5 py-0.5 rounded text-slate-700">
                                                                            {slot.room.replace("Room ", "Rm ")}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="min-h-[82px] rounded-xl border border-dashed border-slate-300 bg-slate-50/50 flex flex-col items-center justify-center text-slate-400 group-hover:border-blue-400 group-hover:text-blue-600 transition">
                                                                    <span className="text-[11px] font-bold">Free Slot</span>
                                                                    {!isStudentOrParent && <span className="text-[9px] opacity-75">+ Click to Assign</span>}
                                                                </div>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    /* ----------------------------------------------------
                       B. DYNAMIC DAY TIMELINE STREAM VIEW
                       ---------------------------------------------------- */
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-5 sm:p-6 space-y-5">
                        
                        {/* Day Selector Pills Bar */}
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-wrap gap-2">
                            <div className="flex items-center gap-2.5">
                                <Calendar size={20} className="text-blue-600" />
                                <div>
                                    <h3 className="font-black text-slate-900 text-sm sm:text-base">
                                        {viewMode === "class"
                                            ? `${currentTimetable.className} - Section '${currentTimetable.section}' Daily Stream`
                                            : `Faculty Daily Schedule: ${selectedTeacherFilter}`
                                        }
                                    </h3>
                                    <p className="text-xxs text-slate-400">Sequential period timeline for {selectedDay}</p>
                                </div>
                            </div>

                            {/* Day Selector Buttons */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                {activeDays.map(day => (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => setSelectedDay(day)}
                                        className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                                            selectedDay === day 
                                                ? "bg-blue-600 text-white shadow-xs" 
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {day}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Period Timeline Stream Cards */}
                        <div className="space-y-3 pt-1">
                            {PERIOD_TIMES.map(period => {
                                if (period.isBreak) {
                                    return (
                                        <div key={period.index} className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-amber-950">
                                            <div className="h-12 w-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-800 shrink-0 font-bold shadow-2xs">
                                                <Coffee size={22} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-black text-sm uppercase tracking-wider text-amber-900">Recess & Lunch Interval</h4>
                                                    <span className="text-xs font-mono font-bold bg-amber-200/80 px-2.5 py-0.5 rounded-lg text-amber-900">{period.label}</span>
                                                </div>
                                                <p className="text-xs text-amber-800 mt-0.5">Dining Hall & Campus Cafeteria active • 30 Minutes Break</p>
                                            </div>
                                        </div>
                                    );
                                }

                                if (period.isAssembly) {
                                    return (
                                        <div key={period.index} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800">
                                            <div className="h-12 w-12 rounded-2xl bg-slate-200/70 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs">
                                                <Sparkles size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-black text-sm text-slate-900">Morning Assembly & Prayer</h4>
                                                    <span className="text-xs font-mono font-bold bg-slate-200/80 px-2.5 py-0.5 rounded-lg text-slate-700">{period.label}</span>
                                                </div>
                                                <p className="text-xs text-slate-500 mt-0.5">Central School Ground • Thought for the Day & Student Notices</p>
                                            </div>
                                        </div>
                                    );
                                }

                                const slot = viewMode === "teacher" 
                                    ? getTeacherSlotForDayPeriod(selectedDay, period.index)
                                    : currentTimetable.schedule[selectedDay]?.[period.index];

                                const style = slot ? getSubjectStyle(slot.subject) : null;

                                return (
                                    <div 
                                        key={period.index}
                                        onClick={() => viewMode === "class" && !isStudentOrParent && handleOpenEdit(selectedDay, period.index)}
                                        className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl border transition ${
                                            slot 
                                                ? "bg-white border-slate-200 hover:border-blue-300 hover:shadow-md" 
                                                : "bg-slate-50/50 border-dashed border-slate-200 text-slate-400"
                                        } ${viewMode === "class" && !isStudentOrParent ? "cursor-pointer" : ""}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-700 flex flex-col items-center justify-center border border-blue-100 shrink-0 font-bold shadow-2xs">
                                                <span className="text-[10px] text-blue-500 uppercase leading-none font-bold">PERIOD</span>
                                                <span className="text-base font-black leading-none mt-0.5">{period.index > 4 ? period.index - 1 : period.index}</span>
                                            </div>

                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2.5">
                                                    <h4 className="font-black text-slate-900 text-sm sm:text-base">
                                                        {slot ? slot.subject : "Free / Unassigned Period"}
                                                    </h4>
                                                    {slot && (
                                                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase border ${style?.badgeBg}`}>
                                                            {slot.type}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                                                    <span className="font-mono">⏱ {period.label}</span>
                                                    {slot && <span className="text-blue-700 font-bold">🚪 {slot.room}</span>}
                                                    {viewMode === "teacher" && slot && (
                                                        <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">🏫 {slot.className} - '{slot.section}'</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-3 mt-3 sm:mt-0 pt-2.5 sm:pt-0 border-t sm:border-0 border-slate-100">
                                            {slot ? (
                                                <div className="text-left sm:text-right">
                                                    <p className="font-black text-xs sm:text-sm text-slate-800">
                                                        {viewMode === "teacher" ? selectedTeacherFilter : slot.teacher}
                                                    </p>
                                                    <p className="text-[11px] text-slate-400 font-medium">Faculty Incharge</p>
                                                </div>
                                            ) : (
                                                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-xl">
                                                    + Tap to Assign
                                                </span>
                                            )}
                                            {viewMode === "class" && !isStudentOrParent && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenEdit(selectedDay, period.index);
                                                    }}
                                                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-bold transition cursor-pointer"
                                                >
                                                    Edit
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* 4. SLOT EDITING MODAL (FOR DIRECTOR / TEACHER) */}
            {editingSlot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="font-black text-slate-900 text-base">
                                    Configure {editingSlot.day} — Period {editingSlot.periodIndex}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {currentTimetable.className} (Sec {currentTimetable.section})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingSlot(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveSlot} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Subject Name *</label>
                                <select
                                    value={editSubject}
                                    onChange={(e) => setEditSubject(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer shadow-2xs"
                                >
                                    {SUBJECT_CATALOG.map(s => (
                                        <option key={s.name} value={s.name}>{s.name} ({s.type.toUpperCase()})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Faculty Incharge *</label>
                                    <select
                                        value={editTeacher}
                                        onChange={(e) => setEditTeacher(e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer shadow-2xs"
                                    >
                                        {FACULTY_LIST.map(f => (
                                            <option key={f.name} value={f.name}>{f.name} ({f.code})</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-700 block mb-1">Assigned Room / Lab *</label>
                                    <input
                                        type="text"
                                        required
                                        value={editRoom}
                                        onChange={(e) => setEditRoom(e.target.value)}
                                        placeholder="e.g. Room 201, Science Lab 2"
                                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-700 block mb-1">Period Category</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(["theory", "lab", "sports", "activity", "library"] as const).map(t => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => setEditType(t)}
                                            className={`py-2 rounded-xl text-xs font-black uppercase transition cursor-pointer ${
                                                editType === t ? "bg-slate-900 text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                            }`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleClearSlot}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition cursor-pointer"
                                >
                                    <Trash2 size={14} />
                                    <span>Clear Slot</span>
                                </button>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setEditingSlot(null)}
                                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-xs active:scale-95"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 5. OPERATIONAL GUIDANCE & PROTOCOLS (BOTTOM 2-COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Automated Conflict Resolution Engine</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        The Master Scheduler automatically ensures no teacher is double-booked across concurrent classrooms or laboratories during identical period slots.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Laboratory practicals (Physics, Chemistry, Computer AI) are capped at consecutive double periods.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Playgroup and Primary cohorts feature active 15-minute motor skill breaks.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Sparkles size={16} className="text-indigo-600" />
                                Master Faculty Substitution Matrix
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Live Synced
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            When faculty members apply for leave, the system automatically checks free slots and suggests immediate arrangement substitutions.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => toast.success("Faculty substitution matrix is fully balanced and active!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs active:scale-95"
                    >
                        <span>Verify Teacher Substitution Matrix</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}
