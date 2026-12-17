import { useEffect, useState } from "react";
import { CalendarRange, Calendar, Clock, MapPin, ArrowRight } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

interface SchoolEvent {
    id: string;
    title: string;
    description: string;
    date: string;
    time: string;
    venue: string;
    type: "ACADEMIC" | "SPORTS" | "HOLIDAY" | "CULTURAL";
    joined?: boolean;
}

const UPCOMING_EVENTS: SchoolEvent[] = [
    {
        id: "ev1",
        title: "Annual Sports Meet 2026",
        description: "The grand annual track & field events, basketball final matches, and prize distribution. Students can register for track runs or relay sprints.",
        date: "2026-09-05",
        time: "08:00 AM - 02:00 PM",
        venue: "Main Sports Stadium",
        type: "SPORTS",
        joined: false
    },
    {
        id: "ev2",
        title: "Inter-School Science Fair Exhibition",
        description: "Exhibition of physics, chemistry, and computer science projects. Our school is hosting 15 visiting academies. Showcase your working science models.",
        date: "2026-09-18",
        time: "10:00 AM - 04:00 PM",
        venue: "School Auditorium & Exhibition Hall",
        type: "CULTURAL",
        joined: true
    },
    {
        id: "ev3",
        title: "Janmashtami Holiday",
        description: "School remains closed on the occasion of Janmashtami festival celebration.",
        date: "2026-08-28",
        time: "Full Day",
        venue: "Campus Holiday",
        type: "HOLIDAY"
    },
    {
        id: "ev4",
        title: "Mid-Term Examination Syllabus Guidance",
        description: "Special counselor seminar on managing stress, preparing datesheets, revision techniques, and syllabus overview.",
        date: "2026-09-02",
        time: "11:30 AM - 01:00 PM",
        venue: "Seminar Auditorium",
        type: "ACADEMIC",
        joined: false
    }
];

const EventsCalendar = () => {
    const [eventsList, setEventsList] = useState<SchoolEvent[]>([]);

    useEffect(() => {
        const loadEvents = async () => {
            try {
                const response = await api.get("/communication/events");
                setEventsList((response.data.data || []).map((event: any) => ({
                    id: event._id,
                    title: event.title,
                    description: event.description,
                    date: event.date?.slice(0, 10),
                    time: event.time,
                    venue: event.venue,
                    type: event.type,
                    joined: event.joined
                })));
            } catch (error) {
                console.error("Events could not be loaded:", error);
                toast.error("Events could not be loaded.");
            }
        };
        void loadEvents();
    }, []);

    const handleJoinEvent = async (id: string, title: string) => {
        try {
            const response = await api.post(`/communication/events/${id}/register`);
            const joined = response.data.data.joined;
            setEventsList(prev => prev.map(event => event.id === id ? { ...event, joined } : event));
            toast.success(joined ? `Registered for: ${title}` : `Cancelled registration: ${title}`);
        } catch (error) {
            console.error("Event registration failed:", error);
            toast.error("Event registration could not be updated.");
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case "ACADEMIC":
                return <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-700">Academic Seminar</span>;
            case "SPORTS":
                return <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Sports Meet</span>;
            case "HOLIDAY":
                return <span className="rounded bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-bold text-red-700">Holiday</span>;
            case "CULTURAL":
                return <span className="rounded bg-purple-50 border border-purple-200 px-2 py-0.5 text-[10px] font-bold text-purple-700">Cultural Event</span>;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-550 tracking-wider uppercase">
                Communication / Events & Calendar
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <CalendarRange size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Events & School Calendar</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Stay updated with upcoming cultural programs, guest lectures, sports, and holidays</p>
                    </div>
                </div>
            </div>

            {/* Timeline Cards Grid */}
            <div className="grid gap-6 md:grid-cols-2">
                {eventsList.map((ev) => (
                    <div 
                        key={ev.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition duration-205"
                    >
                        <div className="space-y-4">
                            {/* Card Top */}
                            <div className="flex items-center justify-between">
                                {getTypeBadge(ev.type)}
                                <div className="flex items-center gap-1.5 text-xxs font-extrabold text-slate-400">
                                    <Calendar size={12} />
                                    <span>{ev.date}</span>
                                </div>
                            </div>

                            {/* Title & Description */}
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">{ev.title}</h3>
                                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{ev.description}</p>
                            </div>

                            {/* Event details block */}
                            <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs font-semibold text-slate-600">
                                <div className="flex items-center gap-1.5">
                                    <Clock size={14} className="text-slate-400" />
                                    <span>{ev.time}</span>
                                </div>
                                <div className="flex items-center gap-1.5 justify-end">
                                    <MapPin size={14} className="text-slate-400" />
                                    <span className="truncate">{ev.venue}</span>
                                </div>
                            </div>
                        </div>

                        {/* Event action footer */}
                        {ev.type !== "HOLIDAY" && (
                            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                                <button
                                    onClick={() => handleJoinEvent(ev.id, ev.title)}
                                    className={`flex items-center gap-2 font-bold rounded-lg px-4 py-2 text-xs transition cursor-pointer ${
                                        ev.joined
                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/10"
                                    }`}
                                >
                                    {ev.joined ? "Participating ✓" : "Register to Attend"} <ArrowRight size={14} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EventsCalendar;
