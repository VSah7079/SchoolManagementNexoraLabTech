import { useState, useEffect } from "react";
import { Navigation, ShieldCheck, MapPin, RefreshCw, Star } from "lucide-react";
import { toast } from "react-hot-toast";

const BusTracking = () => {
    const [busOffset, setBusOffset] = useState(10);
    const [eta, setEta] = useState(12);
    const [distance, setDistance] = useState(3.4);
    const [speed, setSpeed] = useState(32);
    const [lastUpdated, setLastUpdated] = useState("Just Now");
    const [loading, setLoading] = useState(false);

    // Simulate animated tracking
    useEffect(() => {
        const interval = setInterval(() => {
            setBusOffset(prev => {
                const next = prev + 5;
                if (next > 90) {
                    setEta(15);
                    setDistance(4.5);
                    return 10;
                }
                
                // Update ETA and Distance dynamically
                setEta(prevEta => Math.max(1, prevEta - 1));
                setDistance(prevDist => Math.max(0.2, Number((prevDist - 0.3).toFixed(1))));
                setSpeed(Math.floor(25 + Math.random() * 20));
                return next;
            });
        }, 4000);

        return () => clearInterval(interval);
    }, []);

    const handleRefresh = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setEta(12);
            setDistance(3.4);
            setBusOffset(10);
            setLastUpdated("Just Now");
            toast.success("GPS Telemetry coordinates updated!");
        }, 1000);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Transport / Bus Tracking
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Navigation size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">Live School Bus GPS</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Real-time geographical tracking, estimated arrival times, and safety indices</p>
                    </div>
                </div>
                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 rounded-xl py-2 px-4 text-xs transition cursor-pointer disabled:opacity-50"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh GPS
                </button>
            </div>

            {/* Tracking Console Layout */}
            <div className="grid gap-8 lg:grid-cols-3">
                {/* Left Columns: Tracking Status */}
                <div className="lg:col-span-1 space-y-6">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Live Status</h3>
                    
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-6">
                        {/* ETA Gauge */}
                        <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 text-center space-y-2">
                            <span className="text-xxs font-extrabold text-blue-600 uppercase tracking-wider block">Estimated Arrival (ETA)</span>
                            <span className="text-3xl font-extrabold text-slate-800 block">{eta} Mins</span>
                            <span className="text-xxs text-slate-500 font-semibold block">Distance Remaining: {distance} km</span>
                        </div>

                        {/* Telemetry info */}
                        <div className="divide-y divide-slate-100 space-y-3 text-xs font-semibold text-slate-600">
                            <div className="flex justify-between py-1 pt-2">
                                <span className="text-slate-400">Current Velocity:</span>
                                <span className="text-slate-800">{speed} km/h</span>
                            </div>
                            <div className="flex justify-between py-1 pt-2">
                                <span className="text-slate-400">Assigned Vehicle:</span>
                                <span className="text-slate-800 font-mono">DL-1PC-8392 (Bus 4)</span>
                            </div>
                            <div className="flex justify-between py-1 pt-2">
                                <span className="text-slate-400">GPS Signal:</span>
                                <span className="text-emerald-600 font-bold">EXCELLENT (98%)</span>
                            </div>
                            <div className="flex justify-between py-1 pt-2">
                                <span className="text-slate-400">Telemetry Refresh:</span>
                                <span className="text-slate-400 font-normal">{lastUpdated}</span>
                            </div>
                        </div>

                        {/* Safety Shield */}
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex gap-3 items-start">
                            <ShieldCheck size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                            <div>
                                <span className="text-xxs font-bold text-emerald-800 uppercase block">Safe Commute Verified</span>
                                <p className="text-[10px] text-emerald-700/80 mt-0.5 leading-normal">
                                    Speed limits compliance, active dashcam feeds, and secondary emergency braking are certified active.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Columns: Animated Tracking Map */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Live Route Map View</h3>
                    
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm relative h-96 overflow-hidden flex flex-col justify-between">
                        {/* Map Backdrop Mockup using CSS grid and lines */}
                        <div className="absolute inset-0 bg-slate-50 grid grid-cols-10 grid-rows-6 opacity-30 pointer-events-none">
                            {Array.from({ length: 60 }).map((_, i) => (
                                <div key={i} className="border border-slate-200/50"></div>
                            ))}
                        </div>

                        {/* Visual Path Route Map */}
                        <div className="relative w-full h-full flex flex-col justify-center items-center">
                            
                            {/* Route Path Line */}
                            <div className="absolute h-2 w-[85%] bg-slate-200 rounded-full"></div>
                            <div 
                                className="absolute h-2 left-[7.5%] bg-blue-500 rounded-full transition-all duration-1000"
                                style={{ width: `${busOffset}%` }}
                            ></div>

                            {/* Stops along route */}
                            {/* Stop 1: Terminal */}
                            <div className="absolute left-[7.5%] flex flex-col items-center">
                                <div className="h-4.5 w-4.5 rounded-full bg-slate-300 border-2 border-white shadow flex items-center justify-center text-[10px] font-bold text-slate-600"></div>
                                <span className="text-[9px] font-bold text-slate-500 mt-2 text-center absolute top-4 w-24">Terminal</span>
                            </div>

                            {/* Stop 2: School Bus */}
                            <div 
                                className="absolute flex flex-col items-center z-10 transition-all duration-1000"
                                style={{ left: `${7.5 + (busOffset / 100) * 85}%`, transform: "translateX(-50%)" }}
                            >
                                <div className="h-9 w-9 rounded-full bg-blue-600 border-2 border-white shadow-lg flex items-center justify-center text-white relative -top-6 animate-bounce">
                                    <Navigation size={16} className="transform rotate-45" />
                                </div>
                                <span className="text-[10px] font-extrabold text-blue-600 absolute -top-10 bg-white border border-blue-200 rounded px-1.5 py-0.5 shadow-sm shrink-0 whitespace-nowrap">
                                    Your Bus
                                </span>
                            </div>

                            {/* Stop 3: Assigned Pickup Stop */}
                            <div className="absolute left-[50%] flex flex-col items-center">
                                <div className="h-5 w-5 rounded-full bg-emerald-500 border-2 border-white shadow flex items-center justify-center text-white ring-4 ring-emerald-100">
                                    <MapPin size={10} />
                                </div>
                                <span className="text-[9px] font-extrabold text-emerald-600 mt-2 text-center absolute top-4 w-28">
                                    Dwarka Sec 10 (Your Stop)
                                </span>
                            </div>

                            {/* Stop 4: School */}
                            <div className="absolute right-[7.5%] flex flex-col items-center">
                                <div className="h-6 w-6 rounded-full bg-blue-105 border-2 border-blue-600 shadow flex items-center justify-center text-blue-700">
                                    <Star size={12} fill="currentColor" />
                                </div>
                                <span className="text-[9px] font-bold text-slate-800 mt-2 text-center absolute top-4 w-24">School Campus</span>
                            </div>
                        </div>

                        {/* Map Footer indicators */}
                        <div className="flex items-center justify-between text-xxs font-semibold text-slate-450 border-t border-slate-100 pt-4 bg-white z-10">
                            <span>Route: Dwarka Sector 10 Metro Station Stop → School</span>
                            <span>GPS Refresh Frequency: 5s</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BusTracking;
