import { useState, useEffect } from "react";
import { Bus, MapPin, Phone, ShieldAlert, Navigation, Play, AlertTriangle, CheckCircle, Clock, Users, Activity, Sparkles, ShieldCheck, LayoutGrid, List } from "lucide-react";
import api from "../../services/api";

interface Stop {
    name: string;
    eta: string;
    studentsCount: number;
    coords: { x: number; y: number };
}

const ROUTE_STOPS: Stop[] = [
    { name: "Sector 15 Crossroad", eta: "08:05 AM", studentsCount: 6, coords: { x: 50, y: 220 } },
    { name: "Metro Station Gate 2", eta: "08:15 AM", studentsCount: 12, coords: { x: 180, y: 140 } },
    { name: "Sector 12 Market", eta: "08:25 AM", studentsCount: 8, coords: { x: 300, y: 260 } },
    { name: "Greenfield Heights", eta: "08:35 AM", studentsCount: 10, coords: { x: 420, y: 100 } },
    { name: "ABC Public School", eta: "08:45 AM", studentsCount: 0, coords: { x: 550, y: 180 } }
];

const Transport = () => {
    // Simulator states
    const [busState, setBusState] = useState<"IDLE" | "RUNNING" | "DELAYED" | "EMERGENCY">("IDLE");
    const [busProgress, setBusProgress] = useState(0); // 0 to 100
    const [currentStopIndex, setCurrentStopIndex] = useState(0);
    const [speed, setSpeed] = useState(0);
    const [etaMinutes, setEtaMinutes] = useState(25);
    const [alertText, setAlertText] = useState("");
    const [showAlertBanner, setShowAlertBanner] = useState(false);
    const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
    const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

    // Animate bus position along stops
    useEffect(() => {
        let interval: any;
        if (busState === "RUNNING") {
            setSpeed(42);
            interval = setInterval(() => {
                setBusProgress(prev => {
                    if (prev >= 100) {
                        setBusState("IDLE");
                        setSpeed(0);
                        setEtaMinutes(0);
                        return 100;
                    }
                    const nextProgress = prev + 1;
                    
                    // Update current stop index based on progress
                    const stopIndex = Math.min(
                        Math.floor((nextProgress / 100) * ROUTE_STOPS.length),
                        ROUTE_STOPS.length - 1
                    );
                    setCurrentStopIndex(stopIndex);
                    
                    // Decrease ETA minutes
                    setEtaMinutes(Math.max(25 - Math.floor((nextProgress / 100) * 25), 2));
                    
                    return nextProgress;
                });
            }, 300);
        } else if (busState === "IDLE") {
            setSpeed(0);
        } else if (busState === "DELAYED") {
            setSpeed(15);
        } else if (busState === "EMERGENCY") {
            setSpeed(0);
        }

        return () => clearInterval(interval);
    }, [busState]);

    const handleStartRoute = () => {
        setBusProgress(0);
        setCurrentStopIndex(0);
        setEtaMinutes(25);
        setBusState("RUNNING");
        setShowAlertBanner(false);
    };

    const handleSimulateDelay = async () => {
        if (busState !== "RUNNING") return;
        setBusState("DELAYED");
        setSpeed(15);
        setEtaMinutes(prev => prev + 10);
        const msg = "Bus Route 4 is running 10 mins late due to heavy traffic waterlogging near Metro Station Chowk. Please expect delays.";
        
        try {
            await api.post("/communication/transport-alert", {
                routeId: "4",
                alertType: "DELAY",
                message: msg
            });
        } catch (e) {
            console.error(e);
        }

        setAlertText(`ROUTE DELAY ALERT: ${msg} Parents have been notified via WhatsApp.`);
        setShowAlertBanner(true);
    };

    const handleSimulateSOS = async () => {
        setBusState("EMERGENCY");
        setSpeed(0);
        const msg = "Driver triggered SOS safety lockout at coordinates Lat 28.5376, Lng 77.3912. Spare transport van dispatched. Security team is on site.";
        
        try {
            await api.post("/communication/transport-alert", {
                routeId: "4",
                alertType: "EMERGENCY",
                message: msg
            });
        } catch (e) {
            console.error(e);
        }

        setAlertText(`🚨 EMERGENCY SOS DISPATCHED: ${msg} Parental broadcast sent.`);
        setShowAlertBanner(true);
    };

    // Calculate current coordinates of the bus along route path
    const getBusCoordinates = () => {
        if (ROUTE_STOPS.length === 0) return { x: 0, y: 0 };
        
        // Find segment
        const numSegments = ROUTE_STOPS.length - 1;
        const rawIndex = (busProgress / 100) * numSegments;
        const segmentIndex = Math.min(Math.floor(rawIndex), numSegments - 1);
        const segmentProgress = rawIndex - segmentIndex;

        const start = ROUTE_STOPS[segmentIndex].coords;
        const end = ROUTE_STOPS[segmentIndex + 1].coords;

        return {
            x: start.x + (end.x - start.x) * segmentProgress,
            y: start.y + (end.y - start.y) * segmentProgress
        };
    };

    const busPos = getBusCoordinates();

    return (
        <div className="space-y-6 max-w-7xl pb-12 animate-in fade-in duration-300">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>School Logistics</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Live GPS Fleet Tracking</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Bus size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Transport GPS & Fleet Telemetry</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Live vehicle coordinates, student manifest verification, and emergency safety panic alarms</p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        onClick={handleStartRoute}
                        disabled={busState === "RUNNING"}
                        className={`flex items-center gap-2 rounded-xl py-2.5 px-4 text-xs font-bold text-white transition cursor-pointer shadow-sm active:scale-95 ${
                            busState === "RUNNING"
                                ? "bg-slate-300 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700"
                        }`}
                    >
                        <Play size={14} />
                        <span>Start Route Run</span>
                    </button>
                    <button
                        onClick={handleSimulateSOS}
                        className="flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 py-2.5 px-4 text-xs font-bold text-white transition cursor-pointer shadow-sm active:scale-95"
                    >
                        <ShieldAlert size={14} />
                        <span>Trigger SOS Alert</span>
                    </button>
                </div>
            </div>

            {/* Alert Broadcast banner */}
            {showAlertBanner && (
                <div className={`rounded-2xl border p-4 flex gap-3.5 items-start animate-in slide-in-from-top duration-250 ${
                    busState === "EMERGENCY" 
                        ? "bg-rose-50 border-rose-200 text-rose-800" 
                        : "bg-amber-50 border-amber-200 text-amber-800"
                }`}>
                    <div className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                        busState === "EMERGENCY" ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                    }`}>
                        <AlertTriangle size={16} />
                    </div>
                    <div className="flex-1 space-y-1">
                        <h4 className="text-xs font-black uppercase tracking-wide">
                            {busState === "EMERGENCY" ? "Emergency SOS Lockout" : "Route Interruption Warning"}
                        </h4>
                        <p className="text-xs font-semibold leading-relaxed">{alertText}</p>
                    </div>
                    <button 
                        onClick={() => setShowAlertBanner(false)}
                        className="text-xs font-bold underline cursor-pointer shrink-0"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Primary GPS & Telemetry Layout */}
            <div className="grid gap-6 lg:grid-cols-3">
                
                {/* Vector Map Simulator (Left) */}
                <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col min-h-[420px]">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                        <div>
                            <h3 className="font-bold text-slate-800 text-sm">GPS Vector Route Mapper</h3>
                            <p className="text-xs text-slate-400">Route 4: Sector 15 to Greenfield Campus</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
                            <Activity size={13} className="text-blue-500 animate-pulse" />
                            <span>GPS Refreshing: 2s</span>
                        </div>
                    </div>

                    {/* SVG map frame */}
                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl relative overflow-hidden min-h-[300px] flex items-center justify-center">
                        <svg className="w-full h-full min-h-[300px] select-none" viewBox="0 0 600 320">
                            {/* Roadmap Vector Paths */}
                            <path 
                                d="M 50,220 L 180,140 L 300,260 L 420,100 L 550,180" 
                                fill="none" 
                                stroke="#cbd5e1" 
                                strokeWidth="22" 
                                strokeLinecap="round" 
                                strokeLinejoin="round"
                            />
                            {/* Inner dashed road lane dividers */}
                            <path 
                                d="M 50,220 L 180,140 L 300,260 L 420,100 L 550,180" 
                                fill="none" 
                                stroke="#f8fafc" 
                                strokeWidth="2.5" 
                                strokeDasharray="6,8"
                                strokeLinecap="round" 
                                strokeLinejoin="round"
                            />

                            {/* Stops checkpoints on map */}
                            {ROUTE_STOPS.map((stop, idx) => {
                                const isCurrentOrPassed = idx <= currentStopIndex;
                                return (
                                    <g 
                                        key={stop.name} 
                                        className="cursor-pointer group"
                                        onClick={() => setSelectedStop(stop)}
                                    >
                                        {/* Pulse animation for active stop */}
                                        {idx === currentStopIndex && busState === "RUNNING" && (
                                            <circle 
                                                cx={stop.coords.x} 
                                                cy={stop.coords.y} 
                                                r="18" 
                                                fill="#3b82f6" 
                                                className="animate-ping opacity-35" 
                                            />
                                        )}
                                        {/* Stop outer anchor */}
                                        <circle 
                                            cx={stop.coords.x} 
                                            cy={stop.coords.y} 
                                            r="8.5" 
                                            fill={isCurrentOrPassed ? "#2563eb" : "#ffffff"} 
                                            stroke={isCurrentOrPassed ? "#1d4ed8" : "#94a3b8"} 
                                            strokeWidth="2.5" 
                                            className="shadow-sm transition-transform hover:scale-115"
                                        />
                                        {/* Stop Label text */}
                                        <text 
                                            x={stop.coords.x} 
                                            y={stop.coords.y - 14} 
                                            textAnchor="middle" 
                                            className="text-[10px] font-black fill-slate-700 shadow-sm"
                                        >
                                            {stop.name.substring(0, 12)}...
                                        </text>
                                    </g>
                                );
                            })}

                            {/* Animated Bus Icon Marker */}
                            {busPos.x !== 0 && (
                                <g transform={`translate(${busPos.x - 14}, ${busPos.y - 14})`} className="transition-all duration-300">
                                    <circle cx="14" cy="14" r="18" fill="#3b82f6" className="opacity-25 animate-pulse" />
                                    <rect x="2" y="2" width="24" height="24" rx="6" fill="#1e40af" stroke="#3b82f6" strokeWidth="2" className="shadow-md" />
                                    <circle cx="8" cy="21" r="3" fill="#f8fafc" />
                                    <circle cx="20" cy="21" r="3" fill="#f8fafc" />
                                    {/* Small bus window grid */}
                                    <rect x="6" y="6" width="7" height="6" rx="1.5" fill="#93c5fd" />
                                    <rect x="15" y="6" width="7" height="6" rx="1.5" fill="#93c5fd" />
                                </g>
                            )}
                        </svg>

                        {/* Selected stop info popup panel */}
                        {selectedStop && (
                            <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl p-3.5 border border-slate-200 shadow-md flex items-center justify-between text-xs animate-in slide-in-from-bottom duration-200">
                                <div>
                                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">Stop Checkpoint Info</span>
                                    <h4 className="font-bold text-slate-800 mt-0.5">{selectedStop.name}</h4>
                                    <p className="text-xs text-slate-400 mt-0.5">Scheduled ETA: {selectedStop.eta} • Students Boarding: {selectedStop.studentsCount}</p>
                                </div>
                                <button 
                                    onClick={() => setSelectedStop(null)}
                                    className="rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1 font-bold text-slate-700 text-xs transition cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Active Telemetry Data & Driver details */}
                <div className="space-y-6">
                    {/* Live Telemetry Card */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-800 text-sm">Live Telemetry Data</h3>
                        <div className="grid gap-3 grid-cols-2">
                            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-150 shadow-2xs">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Speed</span>
                                <span className="text-base font-black text-slate-800 mt-1 block">{speed} <span className="text-xs font-normal">km/h</span></span>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-150 shadow-2xs">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Destination ETA</span>
                                <span className="text-base font-black text-slate-800 mt-1 block">{etaMinutes} <span className="text-xs font-normal">mins</span></span>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-150 shadow-2xs col-span-2 flex items-center justify-between">
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bus Occupancy</span>
                                    <span className="text-sm font-black text-slate-800 block mt-0.5">28 / 40 Students</span>
                                </div>
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Users size={18} />
                                </div>
                            </div>
                        </div>

                        {/* Route progress timeline */}
                        <div className="border-t border-slate-100 pt-4 space-y-2">
                            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <span>Route Completion</span>
                                <span className="text-blue-600">{busProgress}%</span>
                            </div>
                            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                                <div 
                                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                                    style={{ width: `${busProgress}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Interactive delay simulator */}
                        {busState === "RUNNING" && (
                            <button
                                onClick={handleSimulateDelay}
                                className="w-full rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold border border-amber-200 py-2.5 text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                                <Clock size={14} />
                                <span>Simulate Traffic Delay (+10m)</span>
                            </button>
                        )}
                    </div>

                    {/* Driver details Card */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-800 text-sm">Crew & Vehicle Profile</h3>
                        <div className="flex items-center gap-3">
                            <div className="h-11 w-11 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center font-bold text-slate-700 text-base shadow-inner">
                                S
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-slate-800 leading-tight">Sukhwinder Singh</h4>
                                <p className="text-xs text-slate-400 mt-1">License: DL-3C-AS8801 • Heavy Vehicle</p>
                                <p className="text-xs text-slate-400 mt-0.5">Phone: +91 99110 33410</p>
                            </div>
                        </div>
                        <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase block leading-none">Vehicle Plate</span>
                                <span className="text-xs font-black text-slate-800 mt-1.5 block">DL 1P B 8820 (Bus Route 4)</span>
                            </div>
                            <a 
                                href="tel:+919911033410"
                                className="rounded-xl p-2.5 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-700 transition"
                            >
                                <Phone size={15} />
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Timetable Stop log checkpoints directory (Cards default, Table view option) */}
            <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Scheduled Stop Checkpoints & Boarding Log</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Real-time status of passenger stops, student count, and safety checkpoints</p>
                    </div>

                    {/* View Switcher Toggle */}
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-end sm:self-auto shrink-0">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                viewMode === "grid"
                                    ? "bg-white text-blue-600 shadow-xs"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                            title="Card Grid View"
                        >
                            <LayoutGrid size={13} />
                            <span>Cards</span>
                        </button>
                        <button
                            onClick={() => setViewMode("table")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                viewMode === "table"
                                    ? "bg-white text-blue-600 shadow-xs"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                            title="Table Register View"
                        >
                            <List size={13} />
                            <span>Table</span>
                        </button>
                    </div>
                </div>

                {viewMode === "grid" ? (
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {ROUTE_STOPS.map((stop, idx) => {
                            const isCurrent = idx === currentStopIndex;
                            const isPassed = idx < currentStopIndex;

                            return (
                                <div
                                    key={stop.name}
                                    className={`rounded-2xl border bg-white p-5 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between group relative overflow-hidden ${
                                        isCurrent && busState === "RUNNING"
                                            ? "border-blue-400 bg-blue-50/20 ring-2 ring-blue-500/20"
                                            : "border-slate-200/90"
                                    }`}
                                >
                                    <div>
                                        {/* Header: Stop Index & Route Status */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold text-xs border shrink-0 ${
                                                    isCurrent && busState === "RUNNING"
                                                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                                                        : isPassed
                                                            ? "bg-slate-100 text-slate-500 border-slate-200"
                                                            : "bg-blue-50 text-blue-700 border-blue-200"
                                                }`}>
                                                    #{idx + 1}
                                                </div>
                                                <span className="font-mono text-xxs font-bold text-slate-400 uppercase tracking-wider">
                                                    Stop {idx + 1} of {ROUTE_STOPS.length}
                                                </span>
                                            </div>

                                            {isPassed ? (
                                                <span className="text-slate-400 font-bold text-xxs uppercase bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                                                    Passed Stop
                                                </span>
                                            ) : isCurrent && busState === "RUNNING" ? (
                                                <span className="text-blue-700 font-bold text-xxs uppercase bg-blue-100 border border-blue-200 px-2.5 py-0.5 rounded-full animate-pulse flex items-center gap-1">
                                                    <Navigation size={10} /> Arriving Now
                                                </span>
                                            ) : (
                                                <span className="text-slate-500 font-bold text-xxs uppercase bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full">
                                                    Pending Route
                                                </span>
                                            )}
                                        </div>

                                        {/* Stop Name */}
                                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-start gap-2">
                                            <MapPin size={16} className={`shrink-0 mt-0.5 ${
                                                isCurrent ? "text-blue-600" : isPassed ? "text-slate-400" : "text-slate-400"
                                            }`} />
                                            <div>
                                                <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                                                    {stop.name}
                                                </h3>
                                                <p className="text-xxs text-slate-400 font-mono mt-0.5">
                                                    Coords: {stop.coords.x}, {stop.coords.y}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Timing and Students info */}
                                        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400 font-medium flex items-center gap-1">
                                                    <Clock size={12} /> Scheduled ETA
                                                </span>
                                                <span className="font-bold text-slate-800 text-xs">
                                                    {stop.eta}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400 font-medium flex items-center gap-1">
                                                    <Users size={12} /> Boarding Count
                                                </span>
                                                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-xxs border border-blue-100">
                                                    {stop.studentsCount} Students
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Footer: Safety Status */}
                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider">
                                            Safety Status
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xxs font-bold text-emerald-700">
                                            <CheckCircle size={10} className="text-emerald-600" />
                                            Safe & Verified
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/80 border-b border-slate-200 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-4">Stop Checkpoint Name</th>
                                        <th className="px-6 py-4">Scheduled Arrival</th>
                                        <th className="px-6 py-4">Student Boarding Count</th>
                                        <th className="px-6 py-4">Safety Status</th>
                                        <th className="px-6 py-4 text-right">Route Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                                    {ROUTE_STOPS.map((stop, idx) => {
                                        const isCurrent = idx === currentStopIndex;
                                        const isPassed = idx < currentStopIndex;
                                        return (
                                            <tr key={stop.name} className={`hover:bg-slate-50/60 transition ${isCurrent && busState === "RUNNING" ? "bg-blue-50/50" : ""}`}>
                                                <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-2">
                                                    <MapPin size={15} className={isCurrent ? "text-blue-500" : isPassed ? "text-slate-400" : "text-slate-300"} />
                                                    {stop.name}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-slate-600">{stop.eta}</td>
                                                <td className="px-6 py-4 text-slate-600 font-medium">{stop.studentsCount} Students</td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                                                        <CheckCircle size={12} className="text-emerald-600" />
                                                        Safe
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {isPassed ? (
                                                        <span className="text-slate-400 font-bold text-xs uppercase">Passed Stop</span>
                                                    ) : isCurrent && busState === "RUNNING" ? (
                                                        <span className="text-blue-600 font-bold text-xs uppercase animate-pulse flex items-center justify-end gap-1"><Navigation size={12} /> Arriving Now</span>
                                                    ) : (
                                                        <span className="text-slate-400 font-bold text-xs uppercase">Pending Route</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* 4. BOTTOM OPERATIONAL GUIDANCE CARDS */}
            <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-wide">Live GPS Fleet Telemetry</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            School buses are equipped with active GPS transponders and speed governors. Alerts are automatically triggered if speed thresholds or route geofences are breached.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wide">Parental Live Tracking Sync</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Parents receive automated WhatsApp arrival alerts when the bus is 2 stops away, eliminating unnecessary waiting at roadside pickup points.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Transport;
