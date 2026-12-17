import { useState } from "react";
import { Calendar, CheckCircle2, XCircle, Clock, AlertCircle, FileText, Info, Sparkles, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";

interface DailyAttendanceLog {
    date: string;
    day: string;
    status: "PRESENT" | "ABSENT" | "LATE" | "LEAVE";
    remarks: string;
}

interface MonthlySummary {
    month: string;
    totalDays: number;
    present: number;
    absent: number;
    late: number;
    leave: number;
    rate: number;
}

const MONTHS_LIST = [
    { id: "08", name: "August 2026" },
    { id: "07", name: "July 2026" },
    { id: "06", name: "June 2026" }
];

const MOCK_ATTENDANCE_SUMMARY: Record<string, Record<string, MonthlySummary>> = {
    // Rahul Kumar (Class 10)
    "student@school.com": {
        "08": { month: "August 2026", totalDays: 12, present: 11, absent: 0, late: 1, leave: 0, rate: 95 },
        "07": { month: "July 2026", totalDays: 24, present: 22, absent: 1, late: 0, leave: 1, rate: 92 },
        "06": { month: "June 2026", totalDays: 22, present: 21, absent: 0, late: 0, leave: 1, rate: 95 }
    },
    // Aman Verma (Class 9)
    "student9@school.com": {
        "08": { month: "August 2026", totalDays: 12, present: 7, absent: 3, late: 1, leave: 1, rate: 66 },
        "07": { month: "July 2026", totalDays: 24, present: 14, absent: 7, late: 2, leave: 1, rate: 64 },
        "06": { month: "June 2026", totalDays: 22, present: 16, absent: 4, late: 1, leave: 1, rate: 77 }
    }
};

const MOCK_ATTENDANCE_LOGS: Record<string, Record<string, DailyAttendanceLog[]>> = {
    // Rahul Kumar (Class 10)
    "student@school.com": {
        "08": [
            { date: "2026-08-14", day: "Friday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-13", day: "Thursday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-12", day: "Wednesday", status: "LATE", remarks: "Late by 10 mins due to school bus delay" },
            { date: "2026-08-11", day: "Tuesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-10", day: "Monday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-07", day: "Friday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-06", day: "Thursday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-05", day: "Wednesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-04", day: "Tuesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-03", day: "Monday", status: "PRESENT", remarks: "Arrived on time" }
        ],
        "07": [
            { date: "2026-07-31", day: "Friday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-07-30", day: "Thursday", status: "LEAVE", remarks: "Medical checkup (Leave approved)" },
            { date: "2026-07-29", day: "Wednesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-07-28", day: "Tuesday", status: "ABSENT", remarks: "Absent without prior notice" },
            { date: "2026-07-27", day: "Monday", status: "PRESENT", remarks: "Arrived on time" }
        ]
    },
    // Aman Verma (Class 9)
    "student9@school.com": {
        "08": [
            { date: "2026-08-14", day: "Friday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-13", day: "Thursday", status: "ABSENT", remarks: "Absent without prior leave notice" },
            { date: "2026-08-12", day: "Wednesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-11", day: "Tuesday", status: "LATE", remarks: "Arrived 20 mins late" },
            { date: "2026-08-10", day: "Monday", status: "ABSENT", remarks: "Absent without prior leave notice" },
            { date: "2026-08-07", day: "Friday", status: "LEAVE", remarks: "Sick leave (Approved by teacher)" },
            { date: "2026-08-06", day: "Thursday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-05", day: "Wednesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-08-04", day: "Tuesday", status: "ABSENT", remarks: "Absent without notice" },
            { date: "2026-08-03", day: "Monday", status: "PRESENT", remarks: "Arrived on time" }
        ],
        "07": [
            { date: "2026-07-31", day: "Friday", status: "ABSENT", remarks: "Absent" },
            { date: "2026-07-30", day: "Thursday", status: "ABSENT", remarks: "Absent" },
            { date: "2026-07-29", day: "Wednesday", status: "PRESENT", remarks: "Arrived on time" },
            { date: "2026-07-28", day: "Tuesday", status: "LATE", remarks: "Arrived 15 mins late" },
            { date: "2026-07-27", day: "Monday", status: "ABSENT", remarks: "Absent without notice" }
        ]
    }
};

const MyAttendance = () => {
    const { user } = useAuth();
    const [viewMode, setViewMode] = useState<"daily" | "monthly">("daily");
    const [selectedMonth, setSelectedMonth] = useState("08");

    // Resolve user data (fallback to default Rahul Kumar if admin checks)
    const emailKey = user?.email && MOCK_ATTENDANCE_SUMMARY[user.email] ? user.email : "student@school.com";
    const studentName = user?.email?.includes("student9") || user?.email?.includes("parent9") ? "Aman Verma" : (user?.name || "Rahul Kumar");

    // Summary calculations
    const summaryData = MOCK_ATTENDANCE_SUMMARY[emailKey] || {};
    const currentMonthSummary = summaryData[selectedMonth] || { month: "August 2026", totalDays: 12, present: 11, absent: 0, late: 1, leave: 0, rate: 95 };
    
    // Logs calculations
    const logsData = MOCK_ATTENDANCE_LOGS[emailKey] || {};
    const currentMonthLogs = logsData[selectedMonth] || [];

    const getStatusStyles = (status: "PRESENT" | "ABSENT" | "LATE" | "LEAVE") => {
        switch (status) {
            case "PRESENT":
                return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2, label: "Present" };
            case "ABSENT":
                return { bg: "bg-rose-50 text-rose-700 border-rose-200", icon: XCircle, label: "Absent" };
            case "LATE":
                return { bg: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock, label: "Late" };
            case "LEAVE":
                return { bg: "bg-blue-50 text-blue-700 border-blue-200", icon: AlertCircle, label: "On Leave" };
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Student</span>
                <span>/</span>
                <span>Academics</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">My Attendance</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">My Attendance Dossier</h1>
                        <p className="text-xs sm:text-sm text-slate-500">View your daily presence record, monthly percentage averages, and leave history</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200 self-start sm:self-auto">
                    <Info size={14} className="text-blue-600" />
                    <span className="text-xs font-bold text-slate-700">Student: {studentName}</span>
                </div>
            </div>

            {/* 1. TOP STATS CARDS */}
            <div className="grid gap-3.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Working Days</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{currentMonthSummary.totalDays}</p>
                    <p className="text-xxs text-slate-400 mt-0.5">Session Calendar</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs text-center">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Present</span>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{currentMonthSummary.present}</p>
                    <p className="text-xxs text-emerald-700 font-semibold mt-0.5">Classes Attended</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs text-center">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Late Arrivals</span>
                    <p className="text-2xl font-black text-amber-700 mt-1">{currentMonthSummary.late}</p>
                    <p className="text-xxs text-amber-700 font-semibold mt-0.5">Within Grace Period</p>
                </div>

                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs text-center">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Authorized Leave</span>
                    <p className="text-2xl font-black text-blue-700 mt-1">{currentMonthSummary.leave}</p>
                    <p className="text-xxs text-blue-700 font-semibold mt-0.5">Approved Tickets</p>
                </div>

                <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-2xs text-center col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Absences</span>
                    <p className="text-2xl font-black text-rose-700 mt-1">{currentMonthSummary.absent}</p>
                    <p className="text-xxs text-rose-700 font-semibold mt-0.5">Unexcused Days</p>
                </div>
            </div>

            {/* Attendance Rate Progress Banner */}
            <div className="p-5 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50/50 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase text-blue-700 tracking-wider">Attendance Percentage</span>
                        <span className="text-xs font-bold bg-blue-600 text-white px-2 py-0.5 rounded-full">{currentMonthSummary.rate}%</span>
                    </div>
                    <p className="text-xs text-slate-600">
                        {currentMonthSummary.rate >= 75
                            ? "✅ You meet the 75% minimum CBSE board examination eligibility requirement."
                            : "⚠️ Warning: Your attendance is below the 75% eligibility threshold. Submit medical leave proofs if applicable."}
                    </p>
                </div>
                <div className="w-full sm:w-48 space-y-1.5">
                    <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${currentMonthSummary.rate >= 75 ? "bg-emerald-500" : "bg-rose-500"}`}
                            style={{ width: `${Math.min(currentMonthSummary.rate, 100)}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                        <span>0%</span>
                        <span>Goal: 75% Min</span>
                        <span>100%</span>
                    </div>
                </div>
            </div>

            {/* Toggles for Daily vs Monthly view & Month Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-3">
                <div className="flex gap-4">
                    <button
                        onClick={() => setViewMode("daily")}
                        className={`pb-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                            viewMode === "daily"
                                ? "border-b-2 border-blue-600 text-blue-600"
                                : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        Daily Attendance Timeline
                    </button>
                    <button
                        onClick={() => setViewMode("monthly")}
                        className={`pb-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                            viewMode === "monthly"
                                ? "border-b-2 border-blue-600 text-blue-600"
                                : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        Monthly Trend Overview
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Period:</span>
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 transition shadow-2xs"
                    >
                        {MONTHS_LIST.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* VIEW 1: DAILY LOGS SHEET */}
            {viewMode === "daily" && (
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Day</th>
                                    <th className="px-6 py-4 text-center">Status</th>
                                    <th className="px-6 py-4">Remarks / Log Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                                {currentMonthLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-12 text-center text-slate-400">
                                            <FileText size={36} className="mx-auto text-slate-300 mb-2" />
                                            <p className="font-bold text-slate-600">No attendance records logged for this period</p>
                                            <p className="text-xs text-slate-400 mt-1">Daily records are updated every morning by the class teacher.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    currentMonthLogs.map((log, idx) => {
                                        const status = getStatusStyles(log.status);
                                        const Icon = status.icon;
                                        return (
                                            <tr key={idx} className="hover:bg-slate-50/60 transition">
                                                <td className="px-6 py-4 font-bold text-slate-800">
                                                    {new Date(log.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                                </td>
                                                <td className="px-6 py-4 font-medium text-slate-500">{log.day}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex items-center gap-1.5 border rounded-full px-3 py-1 text-xs font-bold ${status.bg}`}>
                                                        <Icon size={12} className="shrink-0" />
                                                        {status.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-slate-500 italic text-xs">
                                                    "{log.remarks}"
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

            {/* VIEW 2: MONTHLY SUMMARIES */}
            {viewMode === "monthly" && (
                <div className="grid gap-4 sm:grid-cols-3">
                    {Object.entries(summaryData).map(([key, item]) => (
                        <div key={key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h4 className="font-bold text-slate-800 text-sm">{item.month}</h4>
                                <span className={`text-xs font-black px-2.5 py-1 rounded-full ${item.rate >= 75 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                                    {item.rate}% Present
                                </span>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between text-slate-500">
                                    <span>Total Working Days:</span>
                                    <span className="font-bold text-slate-800">{item.totalDays}</span>
                                </div>
                                <div className="flex justify-between text-emerald-700 font-semibold">
                                    <span>Present:</span>
                                    <span>{item.present} Days</span>
                                </div>
                                <div className="flex justify-between text-amber-700 font-semibold">
                                    <span>Late Arrivals:</span>
                                    <span>{item.late} Days</span>
                                </div>
                                <div className="flex justify-between text-blue-700 font-semibold">
                                    <span>Authorized Leave:</span>
                                    <span>{item.leave} Days</span>
                                </div>
                                <div className="flex justify-between text-rose-700 font-semibold">
                                    <span>Unexcused Absences:</span>
                                    <span>{item.absent} Days</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* 4. BOTTOM OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Automated RFID & Turnstile Sync</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Daily logs are captured automatically when tapping your Smart Student ID card at campus gates. Late arrivals after 08:15 AM are flagged automatically.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Board Exam Compliance Criteria</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            CBSE guidelines require at least 75% aggregate attendance to be eligible for board examinations and admit card issuance.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyAttendance;
