import { Bus, Phone, MapPin, Clock, ShieldCheck } from "lucide-react";
import { toast } from "react-hot-toast";

const MyBus = () => {
    const busDetails = {
        route: "Route 4 - Sector 10 Dwarka Line",
        busNumber: "DL-1PC-8392",
        driverName: "Mr. Sukhdev Singh",
        driverPhone: "+91 98102 38401",
        helperName: "Mr. Lalit Kumar",
        pickupStop: "Dwarka Sector 10 Metro Station Stop",
        pickupTime: "07:20 AM",
        dropTime: "02:45 PM"
    };

    const handleCallDriver = () => {
        toast.success(`Dialing Driver: ${busDetails.driverPhone}`);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Transport / My Bus
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Bus size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">My Bus Details</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Assigned school vehicle parameters, driver contact, timings, and stops</p>
                    </div>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Left: Driver and Bus Details */}
                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                        <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Bus size={16} className="text-blue-500" /> Vehicle & Crew Profiles
                        </h3>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-500">
                            <div>
                                <span className="text-xxs text-slate-400 font-bold block uppercase tracking-wider">Assigned Route</span>
                                <span className="text-slate-800 text-sm font-bold block mt-1">{busDetails.route}</span>
                            </div>
                            <div>
                                <span className="text-xxs text-slate-400 font-bold block uppercase tracking-wider">Vehicle Number</span>
                                <span className="text-slate-800 text-sm font-bold block font-mono mt-1">{busDetails.busNumber}</span>
                            </div>
                        </div>

                        {/* Driver Card */}
                        <div className="flex items-center justify-between bg-slate-50 rounded-xl p-4 border border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-705 uppercase">
                                    S
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm">{busDetails.driverName}</h4>
                                    <p className="text-xxs text-slate-450 mt-0.5 font-semibold">Bus Driver • 8 Yrs Exp</p>
                                </div>
                            </div>
                            <button
                                onClick={handleCallDriver}
                                className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold rounded-lg p-2.5 px-3.5 text-xxs border border-blue-100 transition cursor-pointer"
                            >
                                <Phone size={12} /> Contact
                            </button>
                        </div>

                        <div className="text-xs font-semibold text-slate-500">
                            <span className="text-xxs text-slate-400 font-bold block uppercase tracking-wider">Bus Assistant / Helper</span>
                            <span className="text-slate-800 block mt-1">{busDetails.helperName}</span>
                        </div>
                    </div>
                </div>

                {/* Right: Stop & Timing and Safety Instructions */}
                <div className="space-y-6">
                    {/* Timing Card */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Clock size={16} className="text-blue-500" /> Timings & Designated Stop
                        </h3>
                        
                        <div className="space-y-3">
                            <div className="flex gap-3 items-start">
                                <MapPin className="text-blue-600 shrink-0 mt-0.5" size={16} />
                                <div>
                                    <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">Pickup Stop</span>
                                    <span className="text-xs font-bold text-slate-800 block mt-0.5">{busDetails.pickupStop}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-105 text-xs font-semibold">
                                <div className="space-y-1">
                                    <span className="text-xxs text-slate-405 font-bold uppercase tracking-wider block">Morning Pickup Time</span>
                                    <span className="text-slate-800 font-bold block">{busDetails.pickupTime}</span>
                                </div>
                                <div className="space-y-1 text-right">
                                    <span className="text-xxs text-slate-405 font-bold uppercase tracking-wider block">Afternoon Drop Time</span>
                                    <span className="text-slate-800 font-bold block">{busDetails.dropTime}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Safety Guidelines */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                            <ShieldCheck size={16} className="text-emerald-500" /> Commute Protocols
                        </h3>
                        <ul className="space-y-2.5 text-xxs font-semibold text-slate-500">
                            <li className="flex items-start gap-2 leading-normal">
                                <span className="text-emerald-600 text-sm shrink-0">●</span>
                                <span>Be at the pickup stop 5 minutes prior to the scheduled pickup time.</span>
                            </li>
                            <li className="flex items-start gap-2 leading-normal">
                                <span className="text-emerald-600 text-sm shrink-0">●</span>
                                <span>Show your physical ID card to the driver or helper upon boarding.</span>
                            </li>
                            <li className="flex items-start gap-2 leading-normal">
                                <span className="text-emerald-600 text-sm shrink-0">●</span>
                                <span>Maintain discipline during transit and keep your seatbelts fastened.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyBus;
