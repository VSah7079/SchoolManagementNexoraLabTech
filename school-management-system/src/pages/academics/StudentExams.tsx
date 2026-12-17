import { useState } from "react";
import { CalendarDays, Calendar, MapPin, ClipboardList, AlertCircle } from "lucide-react";

interface ExamDetail {
    subject: string;
    date: string;
    time: string;
    maxMarks: number;
    room: string;
    syllabus: string[];
}

interface ExamTimeline {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    seatNumber: string;
    status: "ONGOING" | "UPCOMING" | "COMPLETED";
    schedule: ExamDetail[];
    instructions: string[];
}

const EXAMS_DATA: ExamTimeline[] = [
    {
        id: "exm1",
        title: "Half Yearly Examination 2026",
        startDate: "2026-09-12",
        endDate: "2026-09-22",
        seatNumber: "SEC-A-42",
        status: "UPCOMING",
        schedule: [
            {
                subject: "Mathematics",
                date: "2026-09-12",
                time: "09:00 AM - 12:00 PM",
                maxMarks: 80,
                room: "Room 102 (First Floor)",
                syllabus: ["Real Numbers", "Polynomials", "Quadratic Equations", "Arithmetic Progressions", "Triangles"]
            },
            {
                subject: "Physics",
                date: "2026-09-15",
                time: "09:00 AM - 12:00 PM",
                maxMarks: 70,
                room: "Room 102 (First Floor)",
                syllabus: ["Light - Reflection & Refraction", "Human Eye & Colorful World", "Electricity"]
            },
            {
                subject: "Chemistry",
                date: "2026-09-17",
                time: "09:00 AM - 12:00 PM",
                maxMarks: 70,
                room: "Room 102 (First Floor)",
                syllabus: ["Chemical Reactions & Equations", "Acids, Bases & Salts", "Metals & Non-metals"]
            },
            {
                subject: "English Literature",
                date: "2026-09-20",
                time: "09:00 AM - 12:00 PM",
                maxMarks: 80,
                room: "Room 104 (First Floor)",
                syllabus: ["First Flight (Prose & Poetry chapters 1-5)", "Footprints Without Feet (chapters 1-4)", "Formal Letter Writing & Grammar"]
            }
        ],
        instructions: [
            "Students must arrive at the examination hall at least 30 minutes before the exam starts.",
            "Valid school ID card and admit card must be carried at all times.",
            "Electronic devices including smartwatches, mobile phones, and scientific calculators are strictly prohibited.",
            "Bring your own stationery items; borrowing is not permitted in the hall."
        ]
    },
    {
        id: "exm2",
        title: "Unit Test 1 (2026)",
        startDate: "2026-05-10",
        endDate: "2026-05-15",
        seatNumber: "SEC-A-12",
        status: "COMPLETED",
        schedule: [
            {
                subject: "Mathematics",
                date: "2026-05-10",
                time: "08:30 - 09:30 AM",
                maxMarks: 20,
                room: "Homeroom Class 10-A",
                syllabus: ["Real Numbers", "Polynomials"]
            },
            {
                subject: "Physics",
                date: "2026-05-12",
                time: "08:30 - 09:30 AM",
                maxMarks: 20,
                room: "Homeroom Class 10-A",
                syllabus: ["Light - Reflection & Refraction"]
            }
        ],
        instructions: [
            "Standard unit test rules apply. 1-hour duration."
        ]
    }
];

const StudentExams = () => {
    const [selectedExam, setSelectedExam] = useState<ExamTimeline>(EXAMS_DATA[0]);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "ONGOING":
                return <span className="rounded bg-red-50 border border-red-200 px-2.5 py-0.5 text-xxs font-extrabold text-red-700 animate-pulse">Ongoing</span>;
            case "UPCOMING":
                return <span className="rounded bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xxs font-extrabold text-blue-700">Upcoming</span>;
            case "COMPLETED":
                return <span className="rounded bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xxs font-extrabold text-slate-550">Completed</span>;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-550 tracking-wider uppercase">
                Academics / Exams
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <CalendarDays size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Examination Schedules</h1>
                        <p className="text-sm text-slate-500 mt-0.5">View date sheets, seating arrangements, syllabus topics, and exam rules</p>
                    </div>
                </div>
            </div>

            {/* Exam selector / Side bar tabs */}
            <div className="grid gap-8 lg:grid-cols-3">
                {/* Left list */}
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Exam Sessions</h3>
                    <div className="space-y-3">
                        {EXAMS_DATA.map((exam) => (
                            <button
                                key={exam.id}
                                onClick={() => setSelectedExam(exam)}
                                className={`w-full text-left rounded-2xl border p-5 transition cursor-pointer flex flex-col justify-between ${
                                    selectedExam.id === exam.id
                                        ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20 hover:bg-blue-600"
                                        : "bg-white text-slate-650 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                                }`}
                            >
                                <div className="flex items-start justify-between w-full">
                                    <span className="font-extrabold text-xs tracking-tight">{exam.title}</span>
                                    <div className={`${selectedExam.id === exam.id ? "brightness-110" : ""}`}>
                                        {getStatusBadge(exam.status)}
                                    </div>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xxs font-semibold opacity-85">
                                    <span className="flex items-center gap-1"><Calendar size={12} /> {exam.startDate} to {exam.endDate}</span>
                                    <span className="flex items-center gap-1 font-mono">Seat: {exam.seatNumber}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right detail console */}
                <div className="lg:col-span-2 space-y-6">
                    {selectedExam ? (
                        <div className="space-y-6">
                            {/* Heading */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-800">{selectedExam.title} Datesheet</h2>
                                        <p className="text-xxs text-slate-450 font-semibold mt-0.5">Session Period: {selectedExam.startDate} — {selectedExam.endDate}</p>
                                    </div>
                                    <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3 px-4 w-fit">
                                        <div className="text-center">
                                            <span className="text-xxs font-extrabold text-slate-400 uppercase tracking-wide block">Allotted Seat</span>
                                            <span className="text-sm font-bold text-blue-600 font-mono mt-0.5 block">{selectedExam.seatNumber}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Table Datesheet */}
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase">
                                                <th className="px-4 py-3">Subject</th>
                                                <th className="px-4 py-3">Date</th>
                                                <th className="px-4 py-3">Time</th>
                                                <th className="px-4 py-3">Room</th>
                                                <th className="px-4 py-3 text-right">Max Marks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                                            {selectedExam.schedule.map((sch, index) => (
                                                <tr key={index} className="hover:bg-slate-55/20 group">
                                                    <td className="px-4 py-4">
                                                        <span className="font-bold text-slate-800 block">{sch.subject}</span>
                                                        {/* Syllabus dropdown inside row */}
                                                        <div className="text-xxs text-slate-450 mt-1 font-normal line-clamp-1 group-hover:line-clamp-none transition-all">
                                                            Syllabus: {sch.syllabus.join(", ")}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 font-medium text-slate-500">{sch.date}</td>
                                                    <td className="px-4 py-4 font-medium text-slate-500">{sch.time}</td>
                                                    <td className="px-4 py-4 text-slate-600">
                                                        <span className="flex items-center gap-1"><MapPin size={12} className="text-slate-400" /> {sch.room}</span>
                                                    </td>
                                                    <td className="px-4 py-4 text-right text-slate-800">{sch.maxMarks}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Guidelines & Rules */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                                <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                                    <AlertCircle size={16} className="text-amber-500" /> Exam Day Guidelines & Rules
                                </h3>
                                <ul className="space-y-2">
                                    {selectedExam.instructions.map((inst, index) => (
                                        <li key={index} className="text-xs text-slate-600 flex items-start gap-2.5 leading-relaxed">
                                            <span className="text-blue-500 font-bold shrink-0 mt-0.5">{index + 1}.</span>
                                            <span>{inst}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                            <ClipboardList className="mx-auto text-slate-300 mb-3" size={40} />
                            <h4 className="font-bold text-slate-700">No Exam Selected</h4>
                            <p className="text-xs text-slate-400 mt-1">Please select an exam session from the list on the left.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentExams;
