import { Map, Clock } from "lucide-react";

interface RouteStop {
    id: string;
    stopName: string;
    pickupTime: string;
    dropTime: string;
    isStudentStop: boolean;
}

const ROUTE_STOPS: RouteStop[] = [
    { id: "s1", stopName: "Dwarka Sector 21 Terminal", pickupTime: "06:45 AM", dropTime: "03:15 PM", isStudentStop: false },
    { id: "s2", stopName: "Dwarka Sector 12 Market Crossing", pickupTime: "07:05 AM", dropTime: "02:58 PM", isStudentStop: false },
    { id: "s3", stopName: "Dwarka Sector 10 Metro Station Stop", pickupTime: "07:20 AM", dropTime: "02:45 PM", isStudentStop: true },
    { id: "s4", stopName: "Dwarka Sector 8 Central Park Gate", pickupTime: "07:35 AM", dropTime: "02:30 PM", isStudentStop: false },
    { id: "s5", stopName: "Sector 3 Flyover Stop", pickupTime: "07:42 AM", dropTime: "02:18 PM", isStudentStop: false },
    { id: "s6", stopName: "School Campus Main Gate", pickupTime: "07:55 AM", dropTime: "02:05 PM", isStudentStop: false }
];

const BusRoute = () => {
    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Transport / Bus Route
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Map size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">Bus Route Timeline</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Vertical path coordinates showing stop sequences, arrival/departure schedules</p>
                    </div>
                </div>
            </div>

            {/* Vertical timeline card */}
            <div className="max-w-xl rounded-2xl border border-slate-202 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 mb-6">
                    Route 4 - Sector 10 Dwarka Line Stops
                </h3>

                <div className="relative pl-6 space-y-8 border-l border-slate-200 ml-3">
                    {ROUTE_STOPS.map((stop, idx) => (
                        <div key={stop.id} className="relative">
                            
                            {/* Marker dot */}
                            <span className={`absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 flex items-center justify-center transition-all ${
                                stop.isStudentStop 
                                    ? "bg-blue-600 border-blue-600 ring-4 ring-blue-100" 
                                    : "bg-white border-slate-300"
                            }`}>
                                {stop.isStudentStop && <span className="h-1.5 w-1.5 rounded-full bg-white"></span>}
                            </span>

                            {/* Stop Info */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <div className="space-y-1">
                                    <span className={`text-xs font-bold ${stop.isStudentStop ? "text-blue-600" : "text-slate-800"}`}>
                                        {idx + 1}. {stop.stopName}
                                    </span>
                                    {stop.isStudentStop && (
                                        <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 rounded px-1.5 py-0.5 block w-fit">
                                            Your Assigned Stop
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 text-xxs font-semibold text-slate-450 sm:text-right">
                                    <div>
                                        <span className="block text-slate-400">Pickup</span>
                                        <span className="flex items-center gap-1 mt-0.5 font-bold text-slate-700"><Clock size={11} /> {stop.pickupTime}</span>
                                    </div>
                                    <div>
                                        <span className="block text-slate-400">Drop</span>
                                        <span className="flex items-center gap-1 mt-0.5 font-bold text-slate-700"><Clock size={11} /> {stop.dropTime}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BusRoute;
