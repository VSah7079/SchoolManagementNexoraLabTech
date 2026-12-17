import { useState } from "react";
import { Bookmark, Calendar, User, Clock, AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";

interface IssuedBookRecord {
    id: string;
    title: string;
    author: string;
    issueDate: string;
    dueDate: string;
    status: "ACTIVE" | "OVERDUE" | "RENEWED";
    finesAccumulated: number;
}

const INITIAL_ISSUED: IssuedBookRecord[] = [
    {
        id: "ib1",
        title: "Concepts of Physics Vol 1",
        author: "H.C. Verma",
        issueDate: "2026-08-10",
        dueDate: "2026-08-24",
        status: "ACTIVE",
        finesAccumulated: 0
    },
    {
        id: "ib2",
        title: "Merchant of Venice",
        author: "William Shakespeare",
        issueDate: "2026-08-01",
        dueDate: "2026-08-15",
        status: "OVERDUE",
        finesAccumulated: 60 // 6 days late * Rs 10 per day
    }
];

const IssuedBooks = () => {
    const [issuedList, setIssuedList] = useState<IssuedBookRecord[]>(INITIAL_ISSUED);

    const handleRenewBook = (id: string, title: string) => {
        setIssuedList(prev =>
            prev.map(book => {
                if (book.id === id) {
                    // Update due date by +14 days
                    const currentDue = new Date(book.dueDate);
                    currentDue.setDate(currentDue.getDate() + 14);
                    const formattedNewDue = currentDue.toISOString().split("T")[0];

                    toast.success(`Renewal requested for: ${title}. New due date: ${formattedNewDue}`);
                    return {
                        ...book,
                        status: "RENEWED",
                        dueDate: formattedNewDue
                    };
                }
                return book;
            })
        );
    };

    const getStatusBadge = (b: IssuedBookRecord) => {
        switch (b.status) {
            case "ACTIVE":
                return <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-xxs font-extrabold text-blue-700">● Active Borrow</span>;
            case "RENEWED":
                return <span className="rounded bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-xxs font-extrabold text-indigo-700">● Renewed</span>;
            case "OVERDUE":
                return <span className="rounded bg-red-50 border border-red-200 px-2 py-0.5 text-xxs font-extrabold text-red-700 animate-pulse">● Overdue</span>;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300 max-w-7xl">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-555 tracking-wider uppercase">
                Library / Issued Books
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-inner">
                        <Bookmark size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-805">My Issued Books</h1>
                        <p className="text-sm text-slate-500 mt-0.5">Track your borrowed library items, return deadlines, and request book renewals</p>
                    </div>
                </div>
            </div>

            {/* Issued Books grid */}
            <div className="grid gap-6 md:grid-cols-2">
                {issuedList.map((book) => (
                    <div 
                        key={book.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-slate-350 transition duration-200 flex flex-col justify-between"
                    >
                        <div className="space-y-5">
                            {/* Card Top */}
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 rounded px-2 py-0.5 font-mono">
                                    ID: LIB-{book.id}
                                </span>
                                {getStatusBadge(book)}
                            </div>

                            {/* Book Info */}
                            <div>
                                <h3 className="font-bold text-slate-800 text-base leading-snug">{book.title}</h3>
                                <p className="text-xs text-slate-505 mt-1 font-semibold flex items-center gap-1">
                                    <User size={13} className="text-slate-400" />
                                    <span>Author: {book.author}</span>
                                </p>
                            </div>

                            {/* Chronology & Dates */}
                            <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs font-semibold text-slate-600">
                                <div className="space-y-0.5">
                                    <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">Issued On</span>
                                    <span className="flex items-center gap-1.5 mt-0.5"><Calendar size={13} /> {book.issueDate}</span>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">Return Deadline</span>
                                    <span className={`flex items-center gap-1.5 justify-end mt-0.5 ${book.status === "OVERDUE" ? "text-red-650" : ""}`}>
                                        <Clock size={13} /> {book.dueDate}
                                    </span>
                                </div>
                            </div>

                            {/* Overdue alert and fine info */}
                            {book.status === "OVERDUE" && book.finesAccumulated > 0 && (
                                <div className="bg-red-50/50 border border-red-100 rounded-xl p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs font-bold text-red-700">
                                        <AlertTriangle size={16} />
                                        <span>Overdue Penalty</span>
                                    </div>
                                    <span className="text-sm font-extrabold text-red-650">₹{book.finesAccumulated} Fine</span>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                            {book.status !== "OVERDUE" && book.status !== "RENEWED" ? (
                                <button
                                    onClick={() => handleRenewBook(book.id, book.title)}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2 text-xs transition cursor-pointer shadow-md shadow-blue-500/10"
                                >
                                    <RefreshCw size={13} /> Renew (14 Days)
                                </button>
                            ) : book.status === "RENEWED" ? (
                                <span className="text-xxs font-bold text-slate-400 bg-slate-50 border border-slate-200 rounded-lg p-2 px-3">
                                    Renewal Limit Exceeded
                                </span>
                            ) : (
                                <span className="text-xxs font-bold text-red-600 bg-red-50 border border-red-200 rounded-lg p-2 px-3">
                                    Please Return to Library Desk
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default IssuedBooks;
