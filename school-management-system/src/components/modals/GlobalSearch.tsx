import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, User, CreditCard, Bell, FileText, X } from "lucide-react";

interface SearchResult {
    id: string;
    title: string;
    subtitle: string;
    type: "student" | "teacher" | "finance" | "notice";
    path: string;
}

// Mock search database based on PRD scenarios
const MOCK_DATABASE: SearchResult[] = [
    { id: "s1", title: "Rahul Kumar", subtitle: "Class 10-A • Roll No 12", type: "student", path: "/students/all" },
    { id: "s2", title: "Priya Sharma", subtitle: "Class 10-A • Roll No 18", type: "student", path: "/students/all" },
    { id: "s3", title: "Aman Verma", subtitle: "Class 9-B • Roll No 3", type: "student", path: "/students/all" },
    { id: "t1", title: "Mr. Sharma", subtitle: "Mathematics • Dept Head", type: "teacher", path: "/teachers/all" },
    { id: "t2", title: "Ms. Priya", subtitle: "English • Class Teacher 9-A", type: "teacher", path: "/teachers/all" },
    { id: "t3", title: "Mr. Kumar", subtitle: "Physics • Senior Lecturer", type: "teacher", path: "/teachers/all" },
    { id: "f1", title: "Rahul Kumar Fee Record", subtitle: "Pending: ₹8,000 • Due 25 days", type: "finance", path: "/finance/pending" },
    { id: "f2", title: "Aman Verma Fee Record", subtitle: "Pending: ₹5,000 • Due 18 days", type: "finance", path: "/finance/pending" },
    { id: "f3", title: "Electricity Bill Receipt", subtitle: "Paid: ₹80,000 • Maintenance Expense", type: "finance", path: "/finance/expenses" },
    { id: "n1", title: "Fee Collection Below Target Alert", subtitle: "Smart alert • Critical Priority", type: "notice", path: "/communication/notices" },
    { id: "n2", title: "Low Attendance Warning (42 Students)", subtitle: "Attendance intelligence alert", type: "notice", path: "/students/attendance" },
    { id: "n3", title: "Class 9-B Performance Drop Notice", subtitle: "Academic performance intelligence alert", type: "notice", path: "/academics/reports" }
];

interface GlobalSearchProps {
    isOpen: boolean;
    onClose: () => void;
}

const GlobalSearch = ({ isOpen, onClose }: GlobalSearchProps) => {
    const navigate = useNavigate();
    const [query, setQuery] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const results = query.trim()
        ? MOCK_DATABASE.filter(
            item =>
                item.title.toLowerCase().includes(query.toLowerCase()) ||
                item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
                item.type.toLowerCase().includes(query.toLowerCase())
          )
        : [];

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // Handle global Ctrl+K shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                if (isOpen) onClose();
                else inputRef.current?.focus(); // Or toggled state handled by parent
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    // Key handlers for list navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            onClose();
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex(prev => (results.length > 0 ? (prev + 1) % results.length : 0));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex(prev => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (results[selectedIndex]) {
                handleItemClick(results[selectedIndex].path);
            }
        }
    };

    const handleItemClick = (path: string) => {
        navigate(path);
        onClose();
    };

    if (!isOpen) return null;

    const getIcon = (type: string) => {
        switch (type) {
            case "student":
                return <User size={16} className="text-blue-500" />;
            case "teacher":
                return <User size={16} className="text-purple-500" />;
            case "finance":
                return <CreditCard size={16} className="text-emerald-500" />;
            default:
                return <Bell size={16} className="text-amber-500" />;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Dialog Container */}
            <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl transition-all">
                {/* Search Bar Input */}
                <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
                    <Search size={20} className="text-slate-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search students, teachers, receipts, notices..."
                        value={query}
                        onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                        onKeyDown={handleKeyDown}
                        className="flex-1 text-slate-800 placeholder-slate-400 outline-none text-base bg-transparent"
                    />
                    <div className="flex items-center gap-2">
                        <span className="hidden sm:inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xxs font-semibold text-slate-500 border border-slate-200">
                            ESC
                        </span>
                        <button 
                            onClick={onClose}
                            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Results List */}
                <div className="max-h-[350px] overflow-y-auto p-2">
                    {query.trim() === "" ? (
                        <div className="py-6 px-4 text-center text-sm text-slate-400">
                            <p className="font-semibold text-slate-600 mb-1">Search Anything</p>
                            <p className="text-xs text-slate-400">Type a name, admission code, fee record, or warning message.</p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                <span className="rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs text-slate-600">"Rahul Kumar"</span>
                                <span className="rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs text-slate-600">"Mathematics"</span>
                                <span className="rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs text-slate-600">"Fee overdue"</span>
                            </div>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="py-8 px-4 text-center text-sm text-slate-500">
                            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-3">
                                <FileText size={18} />
                            </div>
                            <p className="font-medium text-slate-700">No results found for "{query}"</p>
                            <p className="text-xs text-slate-400 mt-1">Double check spelling or try other keywords.</p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <div className="px-3 py-1.5 text-xxs font-semibold text-slate-400 uppercase tracking-wider">
                                Matching Records ({results.length})
                            </div>
                            {results.map((item, index) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleItemClick(item.path)}
                                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left transition duration-150 cursor-pointer ${
                                        index === selectedIndex
                                            ? "bg-blue-600 text-white"
                                            : "hover:bg-slate-50 text-slate-700"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                            index === selectedIndex ? "bg-blue-500 text-white" : "bg-slate-100"
                                        }`}>
                                            {getIcon(item.type)}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-semibold ${index === selectedIndex ? "text-white" : "text-slate-800"}`}>
                                                {item.title}
                                            </p>
                                            <p className={`text-xs ${index === selectedIndex ? "text-blue-100" : "text-slate-500"}`}>
                                                {item.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-xxs font-semibold uppercase px-2 py-0.5 rounded ${
                                        index === selectedIndex 
                                            ? "bg-blue-500 text-white" 
                                            : "bg-slate-100 text-slate-500 border border-slate-200"
                                    }`}>
                                        {item.type}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xxs text-slate-400">
                    <div className="flex items-center gap-3">
                        <span>↑↓ to navigate</span>
                        <span>↵ to select</span>
                    </div>
                    <div>Press Esc to close</div>
                </div>
            </div>
        </div>
    );
};

export default GlobalSearch;
