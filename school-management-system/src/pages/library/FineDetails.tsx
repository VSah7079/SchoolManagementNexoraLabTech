import { useState } from "react";
import { Coins, CheckCircle, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";

interface FineRecord {
    id: string;
    bookTitle: string;
    lateDays: number;
    fineAmount: number;
    dueDate: string;
    returnDate: string;
    status: "PAID" | "PENDING";
}

const INITIAL_FINES: FineRecord[] = [
    {
        id: "fn1",
        bookTitle: "Merchant of Venice",
        lateDays: 6,
        fineAmount: 60,
        dueDate: "2026-08-15",
        returnDate: "Not Returned Yet",
        status: "PENDING"
    },
    {
        id: "fn2",
        bookTitle: "Introduction to Relational Databases",
        lateDays: 4,
        fineAmount: 40,
        dueDate: "2026-04-10",
        returnDate: "2026-04-14",
        status: "PAID"
    }
];

const FineDetails = () => {
    const [fines, setFines] = useState<FineRecord[]>(INITIAL_FINES);
    const [processing, setProcessing] = useState(false);

    const pendingFines = fines.filter(f => f.status === "PENDING");
    const totalPendingAmount = pendingFines.reduce((sum, f) => sum + f.fineAmount, 0);

    const handleClearFines = () => {
        if (totalPendingAmount <= 0) return;

        setProcessing(true);
        setTimeout(() => {
            setFines(prev => prev.map(f => ({ ...f, status: "PAID" })));
            setProcessing(false);
            toast.success("Library fine dues cleared successfully!");
        }, 1500);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Library / Fine Details
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Coins size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">Library Fines & Penalties</h1>
                        <p className="text-sm text-slate-500 mt-0.5">View and pay late-return fines accumulated on library books</p>
                    </div>
                </div>
            </div>

            {/* Layout */}
            <div className="grid gap-8 lg:grid-cols-3">
                {/* Left: Fine List */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Late Returns Log</h3>
                    
                    <div className="space-y-4">
                        {fines.map((fine) => (
                            <div 
                                key={fine.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-350 transition duration-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                            >
                                <div className="space-y-2 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                            fine.status === "PAID"
                                                ? "bg-green-50 text-green-700 border-green-200"
                                                : "bg-red-50 text-red-700 border-red-200"
                                        }`}>
                                            {fine.status}
                                        </span>
                                    </div>
                                    <h4 className="font-bold text-slate-800 text-sm">{fine.bookTitle}</h4>
                                    <div className="grid grid-cols-2 gap-4 text-xxs font-semibold text-slate-450 pt-1 border-t border-slate-100">
                                        <span>Deadline: {fine.dueDate}</span>
                                        <span>Returned On: {fine.returnDate}</span>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <span className="text-[10px] text-slate-400 font-bold block">Late Duration: {fine.lateDays} Days</span>
                                    <span className="text-base font-extrabold text-slate-800 mt-1 block">₹{fine.fineAmount}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Fine Clearance summary */}
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Summary</h3>
                    
                    <div className="rounded-2xl border border-slate-205 bg-white p-5 shadow-sm space-y-6">
                        <div className="space-y-3 pb-5 border-b border-slate-100">
                            <div className="flex justify-between text-xs font-semibold text-slate-500">
                                <span>Outstanding Books:</span>
                                <span className="text-slate-800 font-bold">{pendingFines.length} Invoices</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold text-slate-800 pt-1">
                                <span>Total Fine Dues:</span>
                                <span className="text-red-600 text-base">₹{totalPendingAmount}</span>
                            </div>
                        </div>

                        {totalPendingAmount > 0 ? (
                            <button
                                onClick={handleClearFines}
                                disabled={processing}
                                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-3 text-xs transition cursor-pointer shadow-md shadow-blue-500/10 disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                        Paying...
                                    </>
                                ) : (
                                    <>
                                        <Wallet size={15} /> Pay Library Fines
                                    </>
                                )}
                            </button>
                        ) : (
                            <div className="flex items-center justify-center gap-2 text-xxs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl py-2 px-3">
                                <CheckCircle size={14} />
                                <span>All Library Fines Cleared!</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FineDetails;
