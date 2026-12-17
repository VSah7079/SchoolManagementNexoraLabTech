import { Book, User, Calendar, BookOpen, CheckCircle } from "lucide-react";

interface SubjectDetail {
    id: string;
    name: string;
    code: string;
    type: "Theory" | "Practical" | "Both";
    teacher: string;
    teacherEmail: string;
    schedule: string;
    progress: number;
    books: string[];
}

const MY_SUBJECTS: SubjectDetail[] = [
    {
        id: "sub1",
        name: "Mathematics",
        code: "MATH-10",
        type: "Theory",
        teacher: "Mrs. Shanti Sharma",
        teacherEmail: "shanti.math@school.com",
        schedule: "Mon, Wed, Fri • 09:00 - 10:00 AM",
        progress: 82,
        books: ["Secondary School Mathematics - RS Aggarwal", "NCERT Mathematics Class 10"]
    },
    {
        id: "sub2",
        name: "Physics",
        code: "PHYS-10",
        type: "Both",
        teacher: "Mr. Raj Kumar",
        teacherEmail: "raj.physics@school.com",
        schedule: "Tue, Thu • 11:30 AM - 12:30 PM",
        progress: 70,
        books: ["Concepts of Physics Vol 1 - HC Verma", "NCERT Physics Part I"]
    },
    {
        id: "sub3",
        name: "Chemistry",
        code: "CHEM-10",
        type: "Both",
        teacher: "Mr. R.K. Verma",
        teacherEmail: "verma.chem@school.com",
        schedule: "Mon, Wed • 01:30 - 02:30 PM",
        progress: 65,
        books: ["Pradeep's Science - Chemistry Class 10", "NCERT Chemistry Part II"]
    },
    {
        id: "sub4",
        name: "English Literature",
        code: "ENGL-10",
        type: "Theory",
        teacher: "Ms. Priya Sen",
        teacherEmail: "priya.english@school.com",
        schedule: "Tue, Thu, Fri • 10:00 - 11:00 AM",
        progress: 90,
        books: ["First Flight - English Class 10", "Footprints Without Feet - Supplementary Reader"]
    },
    {
        id: "sub5",
        name: "Computer Science",
        code: "COMP-10",
        type: "Practical",
        teacher: "Mr. Amit Patel",
        teacherEmail: "amit.cs@school.com",
        schedule: "Fri • 02:30 - 04:30 PM",
        progress: 75,
        books: ["Computer Applications Class 10 - Sumita Arora"]
    }
];

const StudentSubjects = () => {
    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase">
                Academics / Subjects
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Book size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">My Subjects</h1>
                        <p className="text-sm text-slate-500 mt-0.5">List of active registered subjects, teachers, and syllabus status</p>
                    </div>
                </div>
                <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-650 border border-slate-200">
                    Total Registered: {MY_SUBJECTS.length} Subjects
                </div>
            </div>

            {/* Grid layout */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {MY_SUBJECTS.map((subject) => (
                    <div 
                        key={subject.id} 
                        className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-200 hover:scale-[1.01] transition-all duration-200"
                    >
                        <div>
                            {/* Card Top */}
                            <div className="flex items-center justify-between">
                                <span className="text-xxs font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                                    {subject.code}
                                </span>
                                <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                                    subject.type === "Theory" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                    subject.type === "Practical" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                    "bg-purple-50 text-purple-700 border border-purple-100"
                                }`}>
                                    {subject.type}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className="text-lg font-bold text-slate-800 mt-4 group-hover:text-blue-600 transition">
                                {subject.name}
                            </h3>

                            {/* Teacher Info */}
                            <div className="flex items-center gap-3 mt-4 text-sm text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                                <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 uppercase">
                                    {subject.teacher.charAt(0)}
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                                        <User size={13} className="text-slate-400" />
                                        {subject.teacher}
                                    </span>
                                    <span className="text-xxs text-slate-450 mt-0.5 font-mono">{subject.teacherEmail}</span>
                                </div>
                            </div>

                            {/* Schedule info */}
                            <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-slate-505">
                                <Calendar size={14} className="text-slate-450" />
                                <span>{subject.schedule}</span>
                            </div>

                            {/* Syllabus Progress */}
                            <div className="space-y-2 mt-5">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-slate-450">Syllabus Covered</span>
                                    <span className="text-slate-800">{subject.progress}%</span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-100">
                                    <div 
                                        className="h-full rounded-full bg-blue-600 transition-all duration-500" 
                                        style={{ width: `${subject.progress}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Suggested Books */}
                        <div className="border-t border-slate-100 mt-6 pt-4 space-y-2">
                            <span className="text-xxs font-bold uppercase tracking-wider text-slate-450 flex items-center gap-1">
                                <BookOpen size={12} /> Recommended Reading
                            </span>
                            <ul className="space-y-1.5">
                                {subject.books.map((book, idx) => (
                                    <li key={idx} className="text-xs text-slate-650 flex items-start gap-1.5">
                                        <CheckCircle size={12} className="text-blue-500 shrink-0 mt-0.5" />
                                        <span>{book}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StudentSubjects;
