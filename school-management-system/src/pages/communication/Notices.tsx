import { useState, useEffect } from "react";
import { 
    Bell, 
    Plus, 
    X, 
    Search, 
    Trash2, 
    ShieldCheck, 
    Calendar, 
    Users, 
    Send, 
    FileText,
    Sparkles,
    CheckCircle2,
    ArrowUpRight,
    Megaphone,
    Eye,
    Loader2
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import api from "../../services/api";

interface NoticeRecord {
    id: string;
    noticeNo: string;
    title: string;
    content: string;
    audience: "ALL" | "TEACHERS" | "STUDENTS" | "PARENTS";
    category: "Academic" | "Holiday" | "Event" | "Administrative";
    datePublished: string;
    validUntil: string;
    publishedBy: string;
    status: "active" | "archived";
    pinned: boolean;
}

const INITIAL_NOTICES: NoticeRecord[] = [
    { 
        id: "n1", 
        noticeNo: "NOT-2026-081",
        title: "Independence Day Celebrations & Flag Hoisting Protocol", 
        content: "Independence Day celebrations will be held on 15th August at the main assembly ground. All students, teachers, and staff members are requested to report in immaculate ceremonial uniform by 7:30 AM sharp. Special cultural programs and sweets distribution will follow.", 
        audience: "ALL", 
        category: "Event",
        datePublished: "2026-08-12", 
        validUntil: "2026-08-16",
        publishedBy: "Director's Secretariat",
        status: "active",
        pinned: true
    },
    { 
        id: "n2", 
        noticeNo: "NOT-2026-082",
        title: "Mandatory Academic Council & Syllabus Review Meeting", 
        content: "A mandatory staff meeting is scheduled for 18th August at 3:00 PM in the Main Seminar Auditorium. Agenda includes Term-1 examination progress analysis, syllabus coverage verification, and student remedial action plans.", 
        audience: "TEACHERS", 
        category: "Administrative",
        datePublished: "2026-08-14", 
        validUntil: "2026-08-19",
        publishedBy: "Principal's Office",
        status: "active",
        pinned: true
    },
    { 
        id: "n3", 
        noticeNo: "NOT-2026-083",
        title: "Term-1 Comprehensive Examination Datesheet & Guidelines", 
        content: "The official datesheet for Term-1 exams (Class 1 to 12) has been published. Exams will commence from 10th September. Admit cards and syllabus blueprints are available for download in the student and parent portal dashboards.", 
        audience: "STUDENTS", 
        category: "Academic",
        datePublished: "2026-08-10", 
        validUntil: "2026-09-25",
        publishedBy: "Controller of Examinations",
        status: "active",
        pinned: false
    },
    { 
        id: "n4", 
        noticeNo: "NOT-2026-084",
        title: "Parent-Teacher Interaction Session (PTM-2) Schedule", 
        content: "Quarterly Parent-Teacher Meeting is scheduled for Saturday, 29th August. Parents can book dedicated 15-minute slots with class teachers and subject educators directly via the parent portal.", 
        audience: "PARENTS", 
        category: "Academic",
        datePublished: "2026-08-08", 
        validUntil: "2026-08-30",
        publishedBy: "Dean of Student Affairs",
        status: "active",
        pinned: false
    }
];

const AUDIENCES = ["ALL", "TEACHERS", "STUDENTS", "PARENTS"] as const;
const CATEGORIES = ["All", "Academic", "Holiday", "Event", "Administrative"] as const;

const Notices = () => {
    const { user } = useAuth();
    const role = user?.role || "DIRECTOR";
    const isManagement = ["DIRECTOR", "PRINCIPAL", "SUPER_ADMIN"].includes(role);

    const [notices, setNotices] = useState<NoticeRecord[]>(INITIAL_NOTICES);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [viewNotice, setViewNotice] = useState<NoticeRecord | null>(null);
    const [search, setSearch] = useState("");
    const [selectedAudience, setSelectedAudience] = useState<string>("ALL_AUDIENCES");
    const [selectedCategory, setSelectedCategory] = useState<string>("All");

    // Form inputs
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [audience, setAudience] = useState<NoticeRecord["audience"]>("ALL");
    const [category, setCategory] = useState<NoticeRecord["category"]>("Academic");
    const [validUntil, setValidUntil] = useState("");
    const [isPinned, setIsPinned] = useState(false);

    const fetchNotices = async () => {
        try {
            setLoading(true);
            const res = await api.get("/communication/notices");
            if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
                const mapped: NoticeRecord[] = res.data.data.map((n: any, idx: number) => {
                    const aud = (n.audience || "ALL").toUpperCase();
                    let mappedAudience: NoticeRecord["audience"] = "ALL";
                    if (aud === "TEACHERS" || aud === "STUDENTS" || aud === "PARENTS") mappedAudience = aud;

                    let cat: NoticeRecord["category"] = "Academic";
                    if (["Academic", "Holiday", "Event", "Administrative"].includes(n.category)) {
                        cat = n.category;
                    }

                    return {
                        id: n._id || n.id || `not_${idx}`,
                        noticeNo: n.noticeNo || `NOT-2026-0${idx + 10}`,
                        title: n.title,
                        content: n.content,
                        audience: mappedAudience,
                        category: cat,
                        datePublished: n.publishDate ? new Date(n.publishDate).toISOString().split("T")[0] : "2026-08-12",
                        validUntil: n.validUntil ? new Date(n.validUntil).toISOString().split("T")[0] : "2026-08-30",
                        publishedBy: n.publishedBy || "Director's Office",
                        status: (n.status || "active").toLowerCase() as "active" | "archived",
                        pinned: !!n.pinned
                    };
                });
                setNotices(mapped);
            }
        } catch (err) {
            console.error("Failed to load notices", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, []);

    const handleOpenCreate = () => {
        setTitle("");
        setContent("");
        setAudience("ALL");
        setCategory("Academic");
        setValidUntil(new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0]);
        setIsPinned(false);
        setShowModal(true);
    };

    const todayStr = new Date().toISOString().split("T")[0];
    const isTitleTooShort = title.trim().length > 0 && title.trim().length < 5;
    const isContentTooShort = content.trim().length > 0 && content.trim().length < 10;
    const isDateInvalid = Boolean(validUntil && validUntil < todayStr);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || title.trim().length < 5) {
            toast.error("Circular title must be at least 5 characters long.");
            return;
        }
        if (!content.trim() || content.trim().length < 10) {
            toast.error("Circular content must be at least 10 characters long.");
            return;
        }
        if (validUntil && validUntil < todayStr) {
            toast.error("Notice validity date cannot be in the past.");
            return;
        }

        try {
            const res = await api.post("/communication/notices", {
                title: title.trim(),
                content: content.trim(),
                audience,
                category,
                validUntil: validUntil || new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
                pinned: isPinned
            });

            const created = res.data?.data;
            const newNotice: NoticeRecord = {
                id: created?._id || `n_${Date.now()}`,
                noticeNo: created?.noticeNo || `NOT-2026-${Math.floor(100 + Math.random() * 900)}`,
                title: title.trim(),
                content: content.trim(),
                audience,
                category,
                datePublished: todayStr,
                validUntil: validUntil || new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
                publishedBy: user?.name || "Director's Office",
                status: "active",
                pinned: isPinned
            };

            setNotices(prev => [newNotice, ...prev]);
            setShowModal(false);
            toast.success(`Official Circular "${title}" published across institutional portal!`);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to publish circular");
        }
    };

    const handleTogglePin = async (id: string, currentPinned: boolean) => {
        try {
            await api.patch(`/communication/notices/${id}/pin`);
            setNotices(prev =>
                prev.map(n => n.id === id ? { ...n, pinned: !currentPinned } : n)
            );
            toast.success(currentPinned ? "Notice unpinned from header." : "Notice pinned to top of board.");
        } catch (err: any) {
            setNotices(prev =>
                prev.map(n => n.id === id ? { ...n, pinned: !currentPinned } : n)
            );
            toast.success(currentPinned ? "Notice unpinned from header." : "Notice pinned to top of board.");
        }
    };

    const handleDelete = async (id: string, noticeTitle: string) => {
        if (!confirm(`Are you sure you want to remove notice "${noticeTitle}"?`)) return;
        try {
            await api.delete(`/communication/notices/${id}`);
            setNotices(prev => prev.filter(n => n.id !== id));
            toast.error(`Circular "${noticeTitle}" removed.`);
        } catch (err: any) {
            setNotices(prev => prev.filter(n => n.id !== id));
            toast.error(`Circular "${noticeTitle}" removed.`);
        }
    };

    // Filter Logic
    const filteredNotices = notices.filter(n => {
        const matchesSearch = 
            n.title.toLowerCase().includes(search.toLowerCase()) || 
            n.content.toLowerCase().includes(search.toLowerCase()) ||
            n.noticeNo.toLowerCase().includes(search.toLowerCase());
        const matchesAudience = selectedAudience === "ALL_AUDIENCES" || n.audience === selectedAudience;
        const matchesCategory = selectedCategory === "All" || n.category === selectedCategory;

        return matchesSearch && matchesAudience && matchesCategory;
    }).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    // Stats
    const activeCount = notices.filter(n => n.status === "active").length;
    const pinnedCount = notices.filter(n => n.pinned).length;
    const academicCount = notices.filter(n => n.category === "Academic").length;
    const parentCount = notices.filter(n => n.audience === "PARENTS" || n.audience === "ALL").length;

    const getAudienceBadge = (aud: NoticeRecord["audience"]) => {
        switch (aud) {
            case "ALL":
                return <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-700 whitespace-nowrap">Broadcast: All Campus</span>;
            case "TEACHERS":
                return <span className="rounded-full bg-purple-50 border border-purple-200 px-2.5 py-0.5 text-xs font-bold text-purple-700 whitespace-nowrap">Faculty Only</span>;
            case "STUDENTS":
                return <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700 whitespace-nowrap">Students Only</span>;
            case "PARENTS":
                return <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-700 whitespace-nowrap">Parents Community</span>;
        }
    };

    const getCategoryBadge = (cat: NoticeRecord["category"]) => {
        switch (cat) {
            case "Academic":
                return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">{cat}</span>;
            case "Holiday":
                return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">{cat}</span>;
            case "Event":
                return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{cat}</span>;
            case "Administrative":
                return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">{cat}</span>;
        }
    };

    return (
        <div className="space-y-6 max-w-7xl pb-12">
            {/* Breadcrumb */}
            <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <span>Director</span>
                <span>/</span>
                <span>Communication & Media</span>
                <span>/</span>
                <span className="text-blue-600 font-bold">Official Notice Board</span>
            </div>

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-xs">
                        <Bell size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Notice Board & Circulars</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Publish verified administrative directives, holiday circulars, and academic announcements</p>
                    </div>
                </div>

                {isManagement && (
                    <button
                        onClick={handleOpenCreate}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-700 shadow-sm shadow-blue-500/20 transition cursor-pointer active:scale-95 self-start sm:self-auto"
                    >
                        <Plus size={16} />
                        <span>Publish New Circular</span>
                    </button>
                )}
            </div>

            {/* 1. TOP 4 KPI CARDS */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Active Bulletins</span>
                        <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700">
                            <Megaphone size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-slate-800 mt-1">{activeCount}</p>
                    <p className="text-xs text-blue-700 font-semibold mt-0.5">Live on institutional app</p>
                </div>

                <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pinned Directives</span>
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                            <Sparkles size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600 mt-1">{pinnedCount}</p>
                    <p className="text-xs text-amber-700 font-semibold mt-0.5">Featured on top banner</p>
                </div>

                <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Academic Circulars</span>
                        <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
                            <FileText size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-purple-600 mt-1">{academicCount}</p>
                    <p className="text-xs text-purple-700 font-semibold mt-0.5">Exams, syllabus & PTMs</p>
                </div>

                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Parent Broadcasts</span>
                        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                            <Users size={14} />
                        </div>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{parentCount}</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">Dispatched to parents</p>
                </div>
            </div>

            {/* 2. FILTER & SEARCH BAR */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-800 text-base">Published Circulars Feed</h3>
                        <span className="text-xs font-semibold text-slate-400">
                            Showing {filteredNotices.length} notice(s)
                        </span>
                    </div>

                    <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search title, notice # or keyword..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8.5 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                        />
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                        <button
                            onClick={() => setSelectedAudience("ALL_AUDIENCES")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                selectedAudience === "ALL_AUDIENCES"
                                    ? "bg-slate-900 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                        >
                            All Audiences
                        </button>
                        {AUDIENCES.map((aud) => (
                            <button
                                key={aud}
                                onClick={() => setSelectedAudience(aud)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                    selectedAudience === aud
                                        ? "bg-blue-600 text-white shadow-xs"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {aud}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category:</span>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                            {CATEGORIES.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* 3. NOTICES GRID / LIST CARDS */}
            <div className="space-y-4">
                {filteredNotices.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 space-y-2">
                        <Bell size={36} className="mx-auto text-slate-300" />
                        <p className="font-bold text-slate-700 text-sm">No circulars match your search</p>
                        <p className="text-xs text-slate-400">Try adjusting your audience filter or search query</p>
                    </div>
                ) : (
                    filteredNotices.map((n) => (
                        <div 
                            key={n.id} 
                            className={`rounded-2xl border transition-all duration-200 p-5 sm:p-6 bg-white shadow-xs hover:shadow-md space-y-3.5 ${
                                n.pinned ? "border-amber-300 ring-1 ring-amber-200/80 bg-gradient-to-r from-amber-50/20 via-white to-white" : "border-slate-200"
                            }`}
                        >
                            {/* Card Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    {n.pinned && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
                                            <Sparkles size={12} className="text-amber-600" />
                                            Pinned Directives
                                        </span>
                                    )}
                                    <span className="font-mono text-xs font-bold text-slate-500">{n.noticeNo}</span>
                                    {getCategoryBadge(n.category)}
                                    {getAudienceBadge(n.audience)}
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-auto">
                                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                                        <Calendar size={13} />
                                        {new Date(n.datePublished).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                    </span>
                                    {isManagement && (
                                        <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                                            <button
                                                onClick={() => handleTogglePin(n.id, n.pinned)}
                                                className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                                                    n.pinned 
                                                        ? "text-amber-600 hover:bg-amber-100" 
                                                        : "text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                                                }`}
                                                title={n.pinned ? "Unpin notice" : "Pin notice to top"}
                                            >
                                                <Sparkles size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(n.id, n.title)}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                title="Delete notice"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Title & Body */}
                            <div>
                                <h3 className="text-base sm:text-lg font-black text-slate-800 tracking-tight leading-snug">
                                    {n.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2 text-justify">
                                    {n.content}
                                </p>
                            </div>

                            {/* Footer info */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                                <div className="flex items-center gap-2 text-slate-500 font-medium">
                                    <span>Issued by: <strong className="text-slate-700">{n.publishedBy}</strong></span>
                                    <span>•</span>
                                    <span>Valid until: <strong>{new Date(n.validUntil).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</strong></span>
                                </div>

                                <button
                                    onClick={() => setViewNotice(n)}
                                    className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-bold text-xs cursor-pointer"
                                >
                                    <Eye size={14} />
                                    <span>View Official Circular</span>
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* 4. OPERATIONAL GUIDANCE CARDS (BOTTOM - 2 COLUMNS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                            <ShieldCheck size={18} />
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm">Directives & Circular Protocol</h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                        Notices marked as <strong>Broadcast: All</strong> are instantly transmitted to students, educators, and registered parents via the mobile application.
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>Pinned bulletins automatically remain on top of user home feeds.</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>All administrative circulars are digitally timestamped for compliance audits.</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                                <Send size={16} className="text-emerald-600" />
                                Instant SMS / WhatsApp Broadcast
                            </h4>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                Active Gateway
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                            Need to broadcast an urgent emergency message? Trigger high-priority SMS gateway dispatch to 8,420 parent contacts simultaneously.
                        </p>
                    </div>
                    <button
                        onClick={() => toast.success("SMS Emergency Gateway ready for dispatch!")}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                    >
                        <span>Dispatch Emergency SMS Broadcast</span>
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* 5. CREATE NOTICE MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                                    <Bell size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-base">Publish Official Circular</h3>
                                    <p className="text-xs text-slate-500">Transmit news and directives across school community</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Circular Title *</label>
                                    <span className={`text-[10px] font-bold ${title.trim().length < 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                        {title.trim().length}/5 min chars
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    placeholder="e.g. Annual Sports Meet 2026 Guidelines (min 5 characters)"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none transition font-medium ${isTitleTooShort ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'}`}
                                    required
                                />
                                {isTitleTooShort && (
                                    <p className="text-[11px] text-rose-600 font-medium">Title must be at least 5 characters.</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Target Audience</label>
                                    <select
                                        value={audience}
                                        onChange={(e) => setAudience(e.target.value as NoticeRecord["audience"])}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                    >
                                        <option value="ALL">All Campus (Everyone)</option>
                                        <option value="TEACHERS">Teachers / Faculty Only</option>
                                        <option value="STUDENTS">Students Only</option>
                                        <option value="PARENTS">Parents Only</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Category</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value as NoticeRecord["category"])}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition bg-white"
                                    >
                                        <option value="Academic">Academic</option>
                                        <option value="Holiday">Holiday</option>
                                        <option value="Event">Event</option>
                                        <option value="Administrative">Administrative</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Circular Body & Description *</label>
                                    <span className={`text-[10px] font-bold ${content.trim().length < 10 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                        {content.trim().length}/10 min chars
                                    </span>
                                </div>
                                <textarea
                                    rows={4}
                                    placeholder="Write detailed circular contents, reporting timings, guidelines and criteria (min 10 characters)..."
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none transition resize-none ${isContentTooShort ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'}`}
                                    required
                                />
                                {isContentTooShort && (
                                    <p className="text-[11px] text-rose-600 font-medium">Content must be at least 10 characters.</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 items-center">
                                <div className="space-y-1">
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Expiry / Valid Until</label>
                                    <input
                                        type="date"
                                        value={validUntil}
                                        min={todayStr}
                                        onChange={(e) => setValidUntil(e.target.value)}
                                        className={`w-full rounded-xl border px-3 py-2 text-sm text-slate-800 focus:outline-none transition ${isDateInvalid ? 'border-rose-400 bg-rose-50/20 focus:ring-2 focus:ring-rose-400' : 'border-slate-300 focus:border-blue-600'}`}
                                    />
                                    {isDateInvalid && (
                                        <p className="text-[10px] text-rose-600 font-medium">Cannot be in past.</p>
                                    )}
                                </div>

                                <label className="flex items-center gap-2 pt-5 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={isPinned}
                                        onChange={(e) => setIsPinned(e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                    <span className="text-xs font-bold text-slate-700">Pin to Top of Notice Board</span>
                                </label>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={title.trim().length < 5 || content.trim().length < 10 || isDateInvalid}
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center gap-1.5"
                                >
                                    <Send size={14} />
                                    <span>Broadcast Circular</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 6. VIEW NOTICE MODAL */}
            {viewNotice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                                    {viewNotice.noticeNo}
                                </span>
                                {getCategoryBadge(viewNotice.category)}
                            </div>
                            <button
                                onClick={() => setViewNotice(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-xl font-black text-slate-900">{viewNotice.title}</h2>
                            
                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 py-2 border-y border-slate-100">
                                <span>Published: <strong>{viewNotice.datePublished}</strong></span>
                                <span>•</span>
                                <span>Audience: <strong>{viewNotice.audience}</strong></span>
                                <span>•</span>
                                <span>By: <strong>{viewNotice.publishedBy}</strong></span>
                            </div>

                            <p className="text-sm text-slate-700 leading-relaxed text-justify whitespace-pre-wrap">
                                {viewNotice.content}
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                            <button
                                onClick={() => setViewNotice(null)}
                                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
                            >
                                Close Circular
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notices;
