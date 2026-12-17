import { useState, useMemo, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
    BookOpen,
    Globe,
    ChevronDown,
    Star,
    ArrowRight,
    Check,
    Sparkles,
    Lock,
    Shield,
    Users,
    Smartphone,
    Calendar,
    Zap,
    Clock,
    CreditCard,
    TrendingUp,
    Layers,
    Award,
    FileText,
    CheckCircle2,
    MapPin,
    Search,
    X,
    ChevronRight,
    Building2,
    GraduationCap,
    Send,
    HelpCircle,
    Receipt,
    Bus,
    ChevronLeft,
    School,
    Bell,
    Printer,
    PhoneCall,
    Mail,
    Menu
} from "lucide-react";
import logoImg from "../assets/nexora-logo.png";
import logoDarkImg from "../assets/nexora-logo-dark.png";
import principalImg from "../assets/images/principal.jpg";
import teacherImg from "../assets/images/teacher.jpg";
import trusteeImg from "../assets/images/trustee.jpg";
import parentImg from "../assets/images/parent.jpg";
import studentImg from "../assets/images/student.jpg";

export default function PlatformLanding() {
    // --- State Management ---
    const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
    const [activeDemoTab, setActiveDemoTab] = useState<"principal" | "teacher" | "report-card" | "finance" | "transport" | "parent">("principal");
    const [selectedRoleTab, setSelectedRoleTab] = useState<"principals" | "teachers" | "parents" | "trustees">("principals");
    const [featureFilter, setFeatureFilter] = useState<string>("all");
    const [activeTestimonial, setActiveTestimonial] = useState(0);
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [faqCategory, setFaqCategory] = useState<string>("all");
    const [faqSearch, setFaqSearch] = useState<string>("");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
    const [isReportCardModalOpen, setIsReportCardModalOpen] = useState(false);
    const [demoSubmitted, setDemoSubmitted] = useState(false);

    // Interactive Demo Sandbox States
    const [teacherGrade, setTeacherGrade] = useState<number>(95);
    const [attendanceMarked, setAttendanceMarked] = useState<boolean>(false);
    const [whatsAppSimulated, setWhatsAppSimulated] = useState<boolean>(false);
    const [sandboxFeedback, setSandboxFeedback] = useState<string | null>(null);
    const feedbackTimerRef = useRef<number | null>(null);
    const whatsappTimerRef = useRef<number | null>(null);
    const demoTimerRef = useRef<number | null>(null);

    // School ROI Calculator States
    const [studentCount, setStudentCount] = useState<number>(950);
    const [avgAnnualFee, setAvgAnnualFee] = useState<number>(38000);

    // Demo Form Data
    const [demoForm, setDemoForm] = useState({
        name: "",
        email: "",
        phone: "",
        schoolName: "",
        studentStrength: "250-750",
        preferredTime: "morning"
    });

    const getCbseGrade = (marks: number) => {
        if (marks >= 91) return { grade: "A1", point: "10.0" };
        if (marks >= 81) return { grade: "A2", point: "9.0" };
        if (marks >= 71) return { grade: "B1", point: "8.0" };
        if (marks >= 61) return { grade: "B2", point: "7.0" };
        if (marks >= 51) return { grade: "C1", point: "6.0" };
        if (marks >= 41) return { grade: "C2", point: "5.0" };
        return { grade: "D", point: "4.0" };
    };

    const mathGradeInfo = getCbseGrade(teacherGrade);
    const grandTotalMarks = 375 + teacherGrade;
    const grandPercentage = (grandTotalMarks / 5).toFixed(1);
    const overallGradeInfo = getCbseGrade(Math.round(grandTotalMarks / 5));

    const showSandboxFeedback = (message: string) => {
        setSandboxFeedback(message);
        if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = window.setTimeout(() => {
            setSandboxFeedback(null);
        }, 4000);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsDemoModalOpen(false);
                setIsReportCardModalOpen(false);
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
            if (whatsappTimerRef.current) window.clearTimeout(whatsappTimerRef.current);
            if (demoTimerRef.current) window.clearTimeout(demoTimerRef.current);
        };
    }, []);

    // --- Calculated School ROI Metrics ---
    const hoursSavedPerWeek = useMemo(() => {
        return Math.round((studentCount / 100) * 4.5 + 12);
    }, [studentCount]);

    const feeRecoveryBoost = useMemo(() => {
        return Math.round((studentCount * avgAnnualFee * 0.04) / 1000) * 1000;
    }, [studentCount, avgAnnualFee]);

    const paperlessSavings = useMemo(() => {
        return studentCount * 180;
    }, [studentCount]);

    const netAnnualValue = useMemo(() => {
        return feeRecoveryBoost + paperlessSavings + (hoursSavedPerWeek * 52 * 275);
    }, [feeRecoveryBoost, paperlessSavings, hoursSavedPerWeek]);

    // --- Verified School Testimonials Data ---
    const testimonials = [
        {
            quote: "Nexora School ERP has completely modernized our campus. Our quarterly fee collection rate surged by 45% because parents can now pay tuition fees directly via WhatsApp UPI links. No more long queues at our accounts counter!",
            author: "Dr. Rajesh Sharma",
            role: "Principal & Director",
            school: "Delhi Public Global School, New Delhi",
            rating: 5,
            stats: "45% Faster Fee Collection",
            avatar: principalImg
        },
        {
            quote: "The automated CBSE format Report Card Generator and digital timetable scheduler have saved our teachers 8+ hours every week. Preparing unit test marksheets now takes 3 minutes instead of 2 weeks of manual Excel calculations!",
            author: "Sunita Verma",
            role: "Senior Academic Coordinator",
            school: "St. Xavier's Senior Secondary School, Chandigarh",
            rating: 5,
            stats: "8+ Hours Saved / Teacher / Week",
            avatar: teacherImg
        },
        {
            quote: "Live school bus GPS tracking and morning biometric roll-call SMS alerts have given our parents total peace of mind. Morning panic calls to school reception dropped by 70% within the first month.",
            author: "Amitabh Mukherjee",
            role: "School Chairman & Trustee",
            school: "Cambridge Heritage International School, Kolkata",
            rating: 5,
            stats: "70% Drop in Reception Calls",
            avatar: trusteeImg
        },
        {
            quote: "As a parent of a Class 10 student, I get instant morning attendance alerts at 8:00 AM, homework on my phone, and can pay school tuition fees in 10 seconds via Google Pay with automatic GST receipts.",
            author: "Pooja Hegde",
            role: "School Parent (Class 10-A)",
            school: "Modern Public Academy, Bangalore",
            rating: 5,
            stats: "1-Click UPI Fee Payments",
            avatar: parentImg
        }
    ];

    // --- Pure School Features List ---
    const allFeatures = [
        {
            id: "admissions",
            category: "academics",
            icon: School,
            accentBg: "bg-blue-50 text-blue-600 border-blue-100",
            title: "Student Admissions & Enrollment",
            desc: "Complete digital admission desk with online inquiry forms, applicant verification, class-section allocation, student registration IDs, and parent document uploads.",
            highlights: ["Online Admission Portal", "Auto Roll Allocation", "Document Archive", "Enquiry Funnel"]
        },
        {
            id: "academics",
            category: "academics",
            icon: BookOpen,
            accentBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
            title: "Timetable, Homework & Lesson Plans",
            desc: "Automated clash-free class timetable scheduler, teacher substitute allocator, daily homework broadcasts with file attachments, and digital syllabus tracker.",
            highlights: ["Clash-Free Scheduler", "Homework PDF Uploads", "Syllabus Tracker", "Subject Allocation"]
        },
        {
            id: "exams",
            category: "academics",
            icon: Award,
            accentBg: "bg-purple-50 text-purple-600 border-purple-100",
            title: "Exams, Marks & Report Cards",
            desc: "Create Unit Tests, Term-1 & Final Exams. Generate 1-click automated CBSE/ICSE format digital report cards with 8-point grading, rank, and printable PDF marksheets.",
            highlights: ["CBSE / ICSE Grading", "1-Click Report PDF", "Rank & Percentile", "Digital Certificates"]
        },
        {
            id: "fees",
            category: "finance",
            icon: CreditCard,
            accentBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
            title: "Fee Collection & WhatsApp UPI",
            desc: "Manage tuition fees, term fees, bus charges, and late fines. Send automated WhatsApp fee dues reminders with 1-click UPI (GPay/PhonePe) payment links.",
            highlights: ["Instant UPI & QR Pay", "WhatsApp Fee Dues", "Installment Plans", "Auto GST Receipts"]
        },
        {
            id: "attendance",
            category: "communication",
            icon: CheckCircle2,
            accentBg: "bg-amber-50 text-amber-600 border-amber-100",
            title: "Biometric & RFID Attendance Sync",
            desc: "1-Click classroom roll call or biometric/RFID machine sync. Sends instant SMS/WhatsApp alerts to parents the moment their child arrives or is absent.",
            highlights: ["Parent Absence SMS", "Biometric / RFID Sync", "Attendance Analytics", "Staff Leave Desk"]
        },
        {
            id: "transport",
            category: "transport",
            icon: Bus,
            accentBg: "bg-cyan-50 text-cyan-600 border-cyan-100",
            title: "School Bus Live GPS & Fleet Radar",
            desc: "Real-time moving school bus tracking with parent ETA alerts, route stop management, student boarding RFID verification, and driver emergency roster.",
            highlights: ["Live Bus GPS Map", "Parent Arrival Alerts", "Stop Timelines", "Driver Roster"]
        },
        {
            id: "parent-portal",
            category: "mobile",
            icon: Smartphone,
            accentBg: "bg-rose-50 text-rose-600 border-rose-100",
            title: "Dedicated Parent & Student App",
            desc: "Parents check child attendance, view exam marks, download report cards, pay tuition fees, apply for leave, and view school notices directly on their mobile.",
            highlights: ["Child Progress 360°", "Online Leave Requests", "Digital ID Card", "Notice Board Alerts"]
        },
        {
            id: "library",
            category: "academics",
            icon: Layers,
            accentBg: "bg-teal-50 text-teal-600 border-teal-100",
            title: "School Library & Barcode Circulation",
            desc: "Catalog thousands of school books, scan student ID barcodes for instant book issue/return, and automatically calculate overdue fines.",
            highlights: ["Barcode Ready", "Auto Overdue Fines", "Catalog Search", "Borrowing History"]
        },
        {
            id: "branding",
            category: "branding",
            icon: Globe,
            accentBg: "bg-violet-50 text-violet-600 border-violet-100",
            title: "Custom School Subdomain & Branding",
            desc: "Personalize your school portal with your school crest, logo, theme colors, and custom school web address (e.g., yourschool.nexora.app).",
            highlights: ["School Crest & Logo", "Custom Subdomain", "Branded Fee Slips", "Multi-Branch Control"]
        }
    ];

    const filteredFeatures = featureFilter === "all"
        ? allFeatures
        : allFeatures.filter(f => f.category === featureFilter);

    // --- School FAQs Data ---
    const allFaqs = [
        {
            category: "setup",
            q: "How do we import our existing student and fee records into Nexora School ERP?",
            a: "We provide simple Excel/CSV templates. Our school technical support team migrates all your past student records, class lists, parent contact numbers, and fee ledger history within 24–48 hours with zero data loss."
        },
        {
            category: "features",
            q: "Does the system support official CBSE, ICSE, and State Board Report Card formats?",
            a: "Yes. Nexora comes with pre-configured templates for CBSE (Term 1 & Term 2, 8-point grading scale A1 to E), ICSE, and custom State Board formats. You can print official report cards with your school crest and digital signatures in one click."
        },
        {
            category: "features",
            q: "How do school parents receive fee reminders and pay tuition fees?",
            a: "Parents automatically receive personalized fee reminders on WhatsApp and SMS with a secure 1-click payment link. They can pay instantly using Google Pay, PhonePe, Paytm, UPI, or NetBanking, and an instant digital receipt is generated."
        },
        {
            category: "features",
            q: "How does the live School Bus GPS tracking work for parents?",
            a: "Each school bus is mapped to its specific route and stops. Parents can open the school mobile portal to watch the bus move in real time on the map and receive an automated alert when the bus is 5–10 minutes away from their stop."
        },
        {
            category: "security",
            q: "Is our school's student and financial data safe and private?",
            a: "Yes. Nexora uses bank-grade AES-256 database encryption, ISO 27001 certified cloud infrastructure, isolated school databases, and automated daily backups to guarantee that your school's data remains private and secure."
        },
        {
            category: "pricing",
            q: "What is included in the 14-day free school trial?",
            a: "The free trial gives your school full access to all core modules: Student Admissions, Timetable, Attendance, Online Fee Collection, Exams, Parent Portal, and Bus GPS simulation for up to 50 students without requiring a credit card."
        }
    ];

    const filteredFaqs = allFaqs.filter(faq => {
        const matchesCat = faqCategory === "all" || faq.category === faqCategory;
        const matchesSearch = !faqSearch ||
            faq.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
            faq.a.toLowerCase().includes(faqSearch.toLowerCase());
        return matchesCat && matchesSearch;
    });

    const handleDemoSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setDemoSubmitted(true);
        if (demoTimerRef.current) window.clearTimeout(demoTimerRef.current);
        demoTimerRef.current = window.setTimeout(() => {
            setDemoSubmitted(false);
            setIsDemoModalOpen(false);
            setDemoForm({
                name: "",
                email: "",
                phone: "",
                schoolName: "",
                studentStrength: "250-750",
                preferredTime: "morning"
            });
        }, 2800);
    };

    const triggerWhatsAppSimulation = () => {
        setWhatsAppSimulated(true);
        if (whatsappTimerRef.current) window.clearTimeout(whatsappTimerRef.current);
        whatsappTimerRef.current = window.setTimeout(() => setWhatsAppSimulated(false), 3500);
    };

    const marqueeItems = [
        { dot: "bg-emerald-500", school: "Delhi Public School", text: "collected ₹1,85,000 in Q3 Tuition Fees via UPI" },
        { dot: "bg-blue-500", school: "School Bus Route #4", text: "safely reached North Campus Gate" },
        { dot: "bg-purple-500", school: "St. Xavier's High School", text: "generated 420 Class 10 Report Cards in 3.2 seconds" },
        { dot: "bg-emerald-500", school: "99.4% Student Attendance", text: "logged across Class 1st to 12th" },
        { dot: "bg-amber-500", school: "Cambridge International", text: "sent Winter Vacation Notice to 1,200 Parents" }
    ];

    const roleTabs = [
        { key: "principals", label: "For Principals" },
        { key: "teachers", label: "For Teachers" },
        { key: "parents", label: "For Parents & Students" },
        { key: "trustees", label: "For Trustees" }
    ] as const;

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-600 selection:text-white relative w-full overflow-x-clip">
            <div className={isReportCardModalOpen ? "print:hidden" : ""}>

            {/* Top School Announcement Bar */}
            <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 text-indigo-50 text-[11px] sm:text-xs py-2 px-3 sm:px-4 text-center flex items-center justify-center gap-2 relative z-50">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white truncate">
                    <School className="h-3.5 w-3.5 text-indigo-200 shrink-0" />
                    <span className="hidden sm:inline">Trusted Cloud ERP for K-12 Schools:</span>
                    <span className="sm:hidden">Nexora School ERP:</span>
                </span>
                <span className="text-indigo-100 hidden md:inline">CBSE/ICSE Report Cards, WhatsApp UPI Fees &amp; Live Bus GPS.</span>
                <a
                    href="#interactive-demo"
                    className="font-semibold text-white hover:text-indigo-100 underline underline-offset-4 inline-flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
                >
                    <span>Explore Demo</span>
                    <ArrowRight className="h-3 w-3" />
                </a>
            </div>

            {/* Clean Light Frosted Glass Navbar — Zero White Box Around Logo */}
            <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/85 border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 transition-all shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
                    {/* Official Transparent Logo */}
                    <Link to="/" className="flex items-center shrink-0 group focus:outline-none">
                        <img
                            src={logoImg}
                            alt="Nexora Lab Technologies"
                            decoding="async"
                            className="h-11 sm:h-12 md:h-14 w-auto object-contain group-hover:scale-[1.02] transition-transform duration-200"
                        />
                    </Link>

                    {/* Desktop Pill Navigation */}
                    <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 rounded-full bg-slate-100/90 border border-slate-200/80 px-2 py-1 text-xs xl:text-sm font-semibold text-slate-600">
                        <a href="#features" className="px-3.5 py-1.5 rounded-full hover:bg-white hover:text-slate-900 hover:shadow-xs transition-all whitespace-nowrap">
                            School Modules
                        </a>
                        <a href="#solutions" className="px-3.5 py-1.5 rounded-full hover:bg-white hover:text-slate-900 hover:shadow-xs transition-all whitespace-nowrap">
                            Role Portals
                        </a>
                        <a href="#pricing" className="px-3.5 py-1.5 rounded-full hover:bg-white hover:text-slate-900 hover:shadow-xs transition-all whitespace-nowrap">
                            Pricing
                        </a>
                        <a href="#testimonials" className="px-3.5 py-1.5 rounded-full hover:bg-white hover:text-slate-900 hover:shadow-xs transition-all whitespace-nowrap">
                            Reviews
                        </a>
                        <a href="#faq" className="px-3.5 py-1.5 rounded-full hover:bg-white hover:text-slate-900 hover:shadow-xs transition-all whitespace-nowrap">
                            FAQ
                        </a>
                    </nav>

                    {/* Header Actions */}
                    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsDemoModalOpen(true)}
                            className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-full transition whitespace-nowrap cursor-pointer"
                        >
                            <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                            <span>Book Demo</span>
                        </button>
                        <Link
                            to="/login"
                            className="hidden sm:inline-flex items-center px-3.5 py-2 text-xs xl:text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/70 rounded-full transition whitespace-nowrap"
                        >
                            School Login
                        </Link>
                        <Link
                            to="/register-school"
                            className="group rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-4 sm:px-5 py-2 text-xs xl:text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:shadow-lg hover:shadow-indigo-600/30 transition-all whitespace-nowrap flex items-center gap-1.5"
                        >
                            <span>Register School</span>
                            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>

                        {/* Mobile Drawer Toggle */}
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-2 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-full transition cursor-pointer"
                            aria-label="Toggle Navigation Menu"
                            aria-expanded={mobileMenuOpen}
                        >
                            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                {mobileMenuOpen && (
                    <div className="lg:hidden mt-3 p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-xl max-h-[82vh] overflow-y-auto animate-fadeIn">
                        <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1 text-sm font-semibold text-slate-700">
                            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition flex items-center gap-2.5">
                                <School className="h-4 w-4 text-indigo-600" />
                                <span>School Modules</span>
                            </a>
                            <a href="#solutions" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition flex items-center gap-2.5">
                                <Users className="h-4 w-4 text-blue-600" />
                                <span>For Principals, Teachers &amp; Parents</span>
                            </a>
                            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition flex items-center gap-2.5">
                                <Star className="h-4 w-4 text-amber-500" />
                                <span>School Pricing Plans</span>
                            </a>
                            <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition flex items-center gap-2.5">
                                <Award className="h-4 w-4 text-rose-500" />
                                <span>School Reviews</span>
                            </a>
                            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition flex items-center gap-2.5">
                                <HelpCircle className="h-4 w-4 text-cyan-600" />
                                <span>Frequently Asked Questions</span>
                            </a>
                        </nav>

                        <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                            <button
                                type="button"
                                onClick={() => { setMobileMenuOpen(false); setIsDemoModalOpen(true); }}
                                className="w-full py-2.5 text-center text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                            >
                                <Calendar className="h-4 w-4 text-indigo-600" />
                                <span>Book School Demo</span>
                            </button>
                            <Link
                                to="/login"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full py-2.5 text-center text-xs font-bold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
                            >
                                School Login
                            </Link>
                            <Link
                                to="/register-school"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full py-2.5 text-center text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl shadow-md transition"
                            >
                                Start 14-Day Free Trial &rarr;
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* Hero Section — Airy Academic Editorial Design */}
            <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 overflow-hidden bg-gradient-to-b from-white via-slate-50/70 to-[#f8fafc]">
                <div className="absolute inset-0 bg-dot-pattern opacity-60 pointer-events-none" />
                <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[800px] h-[360px] bg-gradient-to-r from-indigo-200/40 via-sky-200/35 to-purple-200/35 blur-[100px] rounded-full pointer-events-none" />

                <div className="max-w-6xl mx-auto text-center relative z-10">
                    {/* Pill Badge */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-4 py-1.5 text-xs text-indigo-700 font-semibold mb-6 shadow-2xs">
                        <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" />
                        <span>Cloud ERP for K-12, CBSE, ICSE &amp; International Schools &bull; NEP 2020 Ready</span>
                    </div>

                    {/* Hero Headline */}
                    <h1 className="text-3xl xs:text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.12] text-slate-900 max-w-4xl mx-auto">
                        One Unified Cloud OS for{" "}
                        <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
                            Modern Digital Schools
                        </span>
                    </h1>

                    {/* Clean Centered Subtitle */}
                    <p className="mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
                        Empower your principal, teachers, parents, and students on one intuitive platform. Automate admissions, daily attendance, CBSE/ICSE report cards, WhatsApp UPI fee collection, and live school bus GPS.
                    </p>

                    {/* Hero CTAs */}
                    <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-xl mx-auto sm:max-w-none">
                        <Link
                            to="/register-school"
                            className="w-full sm:w-auto justify-center group rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-6 sm:px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-indigo-600/25 hover:shadow-xl hover:shadow-indigo-600/30 transition-all flex items-center gap-2"
                        >
                            <span>Start 14-Day Free Trial</span>
                            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </Link>

                        <button
                            type="button"
                            onClick={() => setIsDemoModalOpen(true)}
                            className="w-full sm:w-auto justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-6 py-3.5 text-sm sm:text-base font-semibold text-slate-800 transition flex items-center gap-2 shadow-xs cursor-pointer"
                        >
                            <Calendar className="h-4 w-4 text-indigo-600" />
                            <span>Book Guided Demo</span>
                        </button>

                        <a
                            href="#interactive-demo"
                            className="w-full sm:w-auto justify-center rounded-xl px-4 py-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/70 transition flex items-center gap-1.5"
                        >
                            <Zap className="h-4 w-4 text-amber-500" />
                            <span>Try Interactive Sandbox</span>
                        </a>
                    </div>

                    {/* Trust Checklist */}
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-slate-600 font-medium">
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> No Credit Card Required
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Free Excel Data Migration
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> CBSE, ICSE &amp; State Board Ready
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> AES-256 Encrypted Cloud
                        </span>
                    </div>

                    {/* Elevated Product Preview Frame */}
                    <div className="mt-12 sm:mt-14 relative max-w-5xl mx-auto text-left">
                        <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] overflow-hidden">
                            {/* Browser Chrome */}
                            <div className="bg-slate-100/90 border-b border-slate-200 text-slate-800 px-4 sm:px-5 py-3 flex items-center justify-between gap-3 flex-wrap">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
                                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400"></span>
                                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                                    </div>
                                    <span className="h-4 w-px bg-slate-300 hidden sm:inline-block" />
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
                                        <span className="text-xs font-bold text-slate-900 truncate">Delhi Public International School</span>
                                        <span className="text-[10px] bg-white text-slate-600 font-mono px-2 py-0.5 rounded border border-slate-200 hidden md:inline">
                                            Session 2026-27
                                        </span>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Campus Live &bull; 98.4% Attendance
                                </span>
                            </div>

                            {/* 3 Clean Preview Cards */}
                            <div className="p-4 sm:p-6 md:p-7 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 bg-slate-50/70">
                                {/* Card 1: CBSE Report Card */}
                                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                                                <Award className="h-3.5 w-3.5" /> CBSE Report Card
                                            </span>
                                            <span className="text-[10px] bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-full border border-purple-200">
                                                Term-1 2026
                                            </span>
                                        </div>

                                        <div className="mt-3.5 flex items-center gap-3">
                                            <img src={studentImg} alt="Aarav Sharma" decoding="async" className="h-10 w-10 rounded-full object-cover ring-2 ring-purple-100" />
                                            <div>
                                                <p className="text-xs font-bold text-slate-900">Aarav Sharma</p>
                                                <p className="text-[11px] text-slate-500">Class 10-A &bull; Roll #14</p>
                                            </div>
                                        </div>

                                        <div className="mt-3.5 space-y-1.5 text-xs">
                                            <div className="flex justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                                <span className="text-slate-600">Mathematics</span>
                                                <span className="font-bold text-emerald-700 font-mono">96/100 (A1)</span>
                                            </div>
                                            <div className="flex justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                                <span className="text-slate-600">Science</span>
                                                <span className="font-bold text-emerald-700 font-mono">94/100 (A1)</span>
                                            </div>
                                            <div className="flex justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                                <span className="text-slate-600">English Core</span>
                                                <span className="font-bold text-emerald-700 font-mono">92/100 (A1)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <div>
                                            <span className="text-[10px] text-slate-500 block">Aggregate</span>
                                            <span className="text-sm font-extrabold text-slate-900 font-mono">94.2% (Rank #2)</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setIsReportCardModalOpen(true)}
                                            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                                        >
                                            <FileText className="h-3 w-3" /> Sample PDF
                                        </button>
                                    </div>
                                </div>

                                {/* Card 2: Fee Counter */}
                                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                                                <CreditCard className="h-3.5 w-3.5" /> Fee Collection
                                            </span>
                                            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                                                Instant UPI
                                            </span>
                                        </div>

                                        <div className="mt-3.5">
                                            <div className="flex justify-between items-baseline">
                                                <span className="text-xs text-slate-600 font-medium">Q3 Tuition Fees</span>
                                                <span className="text-sm font-extrabold text-emerald-700 font-mono">93% Collected</span>
                                            </div>
                                            <div className="mt-2 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: "93%" }} />
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-1.5 font-mono">₹42.8 Lakhs / ₹46 Lakhs</p>
                                        </div>

                                        <div className="mt-3.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-slate-900">Pooja Hegde &bull; 10-A</span>
                                                <span className="font-extrabold text-emerald-700 font-mono">₹14,500</span>
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-0.5">Paid via Google Pay &bull; #REC-8041</p>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100">
                                        {whatsAppSimulated ? (
                                            <div className="py-2 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold text-center border border-emerald-200">
                                                ✓ 32 WhatsApp Fee Reminders Delivered
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={triggerWhatsAppSimulation}
                                                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                            >
                                                <Send className="h-3 w-3" /> Send WhatsApp Fee Reminders
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Card 3: Live Bus Fleet */}
                                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                                                <Bus className="h-3.5 w-3.5" /> Fleet GPS Radar
                                            </span>
                                            <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full border border-blue-200 font-mono">
                                                34 km/h
                                            </span>
                                        </div>

                                        <div className="mt-3.5">
                                            <p className="text-xs font-bold text-slate-900">School Bus Route #4</p>
                                            <p className="text-[11px] text-slate-500">South Extension &rarr; Main Campus</p>
                                        </div>

                                        <div className="mt-3.5 space-y-2 text-xs">
                                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100">
                                                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[11px] font-bold text-slate-800 truncate">Stop 1: Metro Gate</p>
                                                    <p className="text-[10px] text-slate-500">14 Students Boarded</p>
                                                </div>
                                                <span className="text-[10px] font-mono text-emerald-700 font-semibold">07:50 AM</span>
                                            </div>

                                            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-amber-50/70 border border-amber-200">
                                                <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[11px] font-bold text-amber-900 truncate">Stop 2: Green Park</p>
                                                    <p className="text-[10px] text-amber-700">Arriving in 3 mins</p>
                                                </div>
                                                <span className="text-[10px] font-mono text-amber-700 font-semibold">ETA 08:02</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                                        <span className="font-medium">28 Students on Board</span>
                                        <span className="text-blue-700 font-semibold flex items-center gap-1">
                                            <PhoneCall className="h-3 w-3" /> R. Pal
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Principal / Trustee Social Proof Bar */}
                    <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                        <div className="flex -space-x-2">
                            <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover shadow-xs" src={principalImg} alt="Dr. Rajesh Sharma" decoding="async" />
                            <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover shadow-xs" src={teacherImg} alt="Sunita Verma" decoding="async" />
                            <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover shadow-xs" src={trusteeImg} alt="Amitabh Mukherjee" decoding="async" />
                            <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover shadow-xs" src={studentImg} alt="Aarav Sharma" decoding="async" />
                        </div>
                        <div>
                            <div className="flex items-center gap-1 text-amber-500 justify-center sm:justify-start">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-4 w-4 fill-current" />
                                ))}
                                <span className="text-slate-900 font-bold text-sm ml-1.5">4.9/5 Rating</span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">Trusted by 150+ CBSE, ICSE, Cambridge &amp; State Board Schools</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Boards & Compliance Strip */}
            <section className="border-y border-slate-200 bg-white py-5 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:flex lg:justify-between gap-4 text-center text-[11px] sm:text-xs text-slate-600 font-bold uppercase tracking-wider">
                    <div className="flex items-center justify-center gap-2">
                        <Award className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>CBSE Aligned (1st – 12th)</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <Award className="h-4 w-4 text-purple-600 shrink-0" />
                        <span>ICSE / ISC Grading</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <GraduationCap className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>State Board Standards</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <Globe className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>Cambridge / IB Friendly</span>
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2">
                        <Shield className="h-4 w-4 text-indigo-600 shrink-0" />
                        <span>NEP 2020 Compliant</span>
                    </div>
                </div>
            </section>

            {/* School Stats Impact Grid */}
            <section className="bg-slate-50 py-10 sm:py-12 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 text-center">
                    <div className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                        <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tabular-nums">150+</p>
                        <p className="text-xs font-bold text-indigo-600 mt-1.5 uppercase tracking-wider">Partner Schools</p>
                        <p className="text-[11px] text-slate-500 mt-1">Across 18+ States &amp; UTs</p>
                    </div>
                    <div className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                        <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tabular-nums">75,000+</p>
                        <p className="text-xs font-bold text-blue-600 mt-1.5 uppercase tracking-wider">Students &amp; Parents</p>
                        <p className="text-[11px] text-slate-500 mt-1">Daily Active Users</p>
                    </div>
                    <div className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                        <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tabular-nums">₹45 Cr+</p>
                        <p className="text-xs font-bold text-emerald-600 mt-1.5 uppercase tracking-wider">Fees Processed</p>
                        <p className="text-[11px] text-slate-500 mt-1">Direct via UPI / NetBanking</p>
                    </div>
                    <div className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                        <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tabular-nums">99.99%</p>
                        <p className="text-xs font-bold text-purple-600 mt-1.5 uppercase tracking-wider">Cloud Uptime</p>
                        <p className="text-[11px] text-slate-500 mt-1">Automated Daily Backups</p>
                    </div>
                </div>
            </section>

            {/* Live Activity Marquee */}
            <div className="bg-white border-y border-slate-200 py-3 overflow-hidden select-none">
                <div className="animate-marquee items-center gap-10 text-xs font-medium text-slate-500 whitespace-nowrap">
                    {marqueeItems.map((item, idx) => (
                        <div key={`marquee-a-${idx}`} className="flex items-center gap-10">
                            <span className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                                <span className="text-slate-900 font-semibold">{item.school}</span> {item.text}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">&bull;</span>
                        </div>
                    ))}
                    {marqueeItems.map((item, idx) => (
                        <div key={`marquee-b-${idx}`} className="flex items-center gap-10" aria-hidden="true">
                            <span className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                                <span className="text-slate-900 font-semibold">{item.school}</span> {item.text}
                            </span>
                            <span className="text-slate-300">&bull;</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Interactive Live School Sandbox */}
            <section id="interactive-demo" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-1 rounded-full">
                        Interactive Walkthrough
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Experience Daily School Operations Live
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Click through real workflows used daily by principals, subject teachers, accounts teams, transport coordinators, and parents.
                    </p>
                </div>

                <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 overflow-hidden">
                    {/* Sandbox Top Chrome */}
                    <div className="bg-slate-100/90 border-b border-slate-200 text-slate-700 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                            <span className="ml-2 text-xs font-mono text-slate-500 bg-white border border-slate-200 px-2.5 py-0.5 rounded-md hidden sm:inline">
                                https://dps-delhi.nexora.app/school-portal
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span>School Cloud Synced</span>
                        </div>
                    </div>

                    {/* 6 Sandbox Tabs */}
                    <div className="bg-slate-50 border-b border-slate-200 px-3 sm:px-6 py-2.5 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
                        {[
                            { id: "principal", label: "1. Principal's Office", icon: Building2 },
                            { id: "teacher", label: "2. Teacher's Classroom", icon: GraduationCap },
                            { id: "report-card", label: "3. Report Card Studio", icon: Award },
                            { id: "finance", label: "4. Fee Counter", icon: Receipt },
                            { id: "transport", label: "5. Bus GPS", icon: Bus },
                            { id: "parent", label: "6. Parent App", icon: Smartphone }
                        ].map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeDemoTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveDemoTab(tab.id as typeof activeDemoTab)}
                                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                                        isActive
                                            ? "bg-indigo-600 text-white shadow-sm"
                                            : "text-slate-600 hover:text-slate-900 hover:bg-white"
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Sandbox Body */}
                    <div className="p-4 sm:p-8 bg-white min-h-[420px]">
                        {sandboxFeedback && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 animate-fadeIn"
                            >
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                    {sandboxFeedback}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSandboxFeedback(null)}
                                    className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
                                    aria-label="Dismiss notification"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        )}

                        {activeDemoTab === "principal" && (
                            <div className="space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 flex flex-wrap items-center gap-2">
                                            <span>Good Morning, Dr. Rajesh Sharma</span>
                                            <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">CBSE #213098</span>
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">Session 2026-27 &bull; Classes 1st to 12th &bull; 98.6% Staff On Duty</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => showSandboxFeedback("Emergency School Circular broadcast to all 2,480 Parents & Staff.")}
                                            className="px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Bell className="h-3.5 w-3.5" /> Broadcast Notice
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => showSandboxFeedback("Campus Daily Executive Summary PDF generated and ready.")}
                                            className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl transition cursor-pointer"
                                        >
                                            Daily Summary PDF
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <div className="flex items-center justify-between text-slate-500">
                                            <span className="text-[11px] font-bold uppercase">Enrolled Students</span>
                                            <Users className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <p className="text-2xl font-extrabold text-slate-900 mt-2">2,480</p>
                                        <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 mt-1">
                                            <TrendingUp className="h-3 w-3" /> +140 New Admissions
                                        </span>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <div className="flex items-center justify-between text-slate-500">
                                            <span className="text-[11px] font-bold uppercase">Today's Collection</span>
                                            <CreditCard className="h-4 w-4 text-emerald-600" />
                                        </div>
                                        <p className="text-2xl font-extrabold text-emerald-700 mt-2">₹3,84,500</p>
                                        <span className="text-[11px] font-medium text-slate-500 mt-1 block">Q3 Term Fee (88% Cleared)</span>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <div className="flex items-center justify-between text-slate-500">
                                            <span className="text-[11px] font-bold uppercase">Student Attendance</span>
                                            <CheckCircle2 className="h-4 w-4 text-purple-600" />
                                        </div>
                                        <p className="text-2xl font-extrabold text-slate-900 mt-2">98.4%</p>
                                        <span className="text-[11px] font-medium text-slate-500 mt-1 block">2,440 Present &bull; 40 Leave</span>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <div className="flex items-center justify-between text-slate-500">
                                            <span className="text-[11px] font-bold uppercase">Teaching Faculty</span>
                                            <Award className="h-4 w-4 text-amber-600" />
                                        </div>
                                        <p className="text-2xl font-extrabold text-slate-900 mt-2">114 / 118</p>
                                        <span className="text-[11px] font-semibold text-emerald-700 mt-1 block">All 48 Periods Assigned</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center justify-between">
                                            <span>Recent Fee Collections</span>
                                            <span className="text-emerald-700 text-[10px] font-mono bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Bank Synced</span>
                                        </h4>
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80">
                                                <div>
                                                    <p className="font-bold text-slate-900">Aarav Sharma &bull; Class 10-A</p>
                                                    <p className="text-[11px] text-slate-500">Tuition + Lab Fee via Google Pay</p>
                                                </div>
                                                <span className="font-extrabold text-emerald-700">₹14,500</span>
                                            </div>
                                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80">
                                                <div>
                                                    <p className="font-bold text-slate-900">Ananya Sen &bull; Class 8-B</p>
                                                    <p className="text-[11px] text-slate-500">Annual Transport Fee via PhonePe</p>
                                                </div>
                                                <span className="font-extrabold text-emerald-700">₹22,000</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center justify-between">
                                            <span>Campus &amp; Bus Safety Feed</span>
                                            <span className="text-blue-700 text-[10px] font-mono bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">GPS Active</span>
                                        </h4>
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200/80">
                                                <Bus className="h-4 w-4 text-emerald-600 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-slate-900">School Bus Route #3</p>
                                                    <p className="text-[11px] text-slate-500">All 32 students safely arrived at Main Gate</p>
                                                </div>
                                                <span className="text-[10px] text-slate-400 font-mono">08:14 AM</span>
                                            </div>
                                            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200/80">
                                                <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-slate-900">Class 10 Biometric Sync</p>
                                                    <p className="text-[11px] text-slate-500">Roll call sent to parents via WhatsApp</p>
                                                </div>
                                                <span className="text-[10px] text-slate-400 font-mono">08:30 AM</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeDemoTab === "teacher" && (
                            <div className="space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900">Mrs. Sunita Verma &bull; Class Teacher (10-A)</h3>
                                        <p className="text-xs text-slate-500">Period 1: Mathematics (Trigonometry) &bull; Period 3: Physics Lab</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setAttendanceMarked(!attendanceMarked)}
                                        className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                                            attendanceMarked ? "bg-emerald-600 text-white" : "bg-indigo-600 hover:bg-indigo-700 text-white"
                                        }`}
                                    >
                                        <Check className="h-4 w-4" />
                                        {attendanceMarked ? "✓ Roll Call Locked (38/40 Present)" : "1-Click Classroom Roll Call"}
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center justify-between">
                                            <span>Quick Student Roll Call</span>
                                            <span className="text-emerald-700 text-[11px] font-mono">38 Present &bull; 2 Absent</span>
                                        </h4>
                                        <div className="space-y-2 text-xs">
                                            {[
                                                { roll: "01", name: "Aarav Sharma", status: "Present", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
                                                { roll: "02", name: "Ananya Sen", status: "Present", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
                                                { roll: "03", name: "Devansh Patel", status: "Absent", color: "text-rose-700 bg-rose-50 border-rose-200" },
                                                { roll: "04", name: "Ishaan Reddy", status: "Present", color: "text-emerald-700 bg-emerald-50 border-emerald-200" }
                                            ].map((st, i) => (
                                                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">#{st.roll}</span>
                                                        <span className="font-bold text-slate-900">{st.name}</span>
                                                    </div>
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.color}`}>
                                                        {st.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                                        <div>
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2 flex items-center gap-1.5">
                                                <BookOpen className="h-4 w-4" /> Broadcast Homework Assignment
                                            </h4>
                                            <p className="text-xs text-slate-600">Class 10-A Mathematics: Exercise 8.2 &amp; 8.3 Heights &amp; Distances</p>

                                            <div className="mt-4 p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5">
                                                <div className="flex justify-between text-slate-800 font-semibold">
                                                    <span>Attachment: Math_Ch8_Problems.pdf</span>
                                                    <span className="text-indigo-600">1.2 MB</span>
                                                </div>
                                                <div className="flex justify-between text-[11px] text-slate-500">
                                                    <span>Submission Due Date:</span>
                                                    <span className="text-amber-700 font-mono font-semibold">Tomorrow 05:00 PM</span>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => showSandboxFeedback("Homework broadcast sent to 40 students & parents via Mobile Portal & SMS.")}
                                            className="mt-4 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <Send className="h-3.5 w-3.5" /> Send Homework to 40 Students &amp; Parents
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeDemoTab === "report-card" && (
                            <div className="space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                                    <div>
                                        <span className="text-[11px] font-bold uppercase text-purple-700">Automated CBSE Grading Engine</span>
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900">Student: Aarav Sharma &bull; Class 10-A (Roll #14)</h3>
                                        <p className="text-xs text-slate-500">CBSE Affiliation #213098 &bull; 8-Point Grading Scale &bull; Term-1 Examination</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsReportCardModalOpen(true)}
                                        className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-2 cursor-pointer"
                                    >
                                        <Printer className="h-4 w-4" />
                                        <span>Preview Printable Marksheet PDF</span>
                                    </button>
                                </div>

                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                                    <div>
                                        <div className="flex items-center justify-between text-sm font-bold text-slate-800 mb-2">
                                            <span>Adjust Mathematics Score (Max: 100 Marks):</span>
                                            <span className="text-indigo-700 font-mono text-xl">{teacherGrade} / 100</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="40"
                                            max="100"
                                            value={teacherGrade}
                                            onChange={(e) => setTeacherGrade(Number(e.target.value))}
                                            aria-label="Adjust Mathematics Score"
                                            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                        />
                                        <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
                                            <span>Pass Mark: 40</span>
                                            <span>Average: 70</span>
                                            <span>Outstanding: 91 – 100</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                                        <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                                            <span className="text-[10px] text-slate-500 uppercase font-bold">CBSE Auto Grade</span>
                                            <p className="text-lg font-extrabold text-emerald-700">
                                                {mathGradeInfo.grade} (Grade Point {mathGradeInfo.point})
                                            </p>
                                        </div>
                                        <div className="p-3.5 bg-white border border-slate-200 rounded-xl sm:col-span-2">
                                            <span className="text-[10px] text-slate-500 uppercase font-bold">Auto-Generated Teacher Remark</span>
                                            <p className="text-xs text-slate-700 italic mt-0.5">
                                                {teacherGrade >= 91
                                                    ? '"Exemplary problem-solving skills in Trigonometry & Algebra. Highly recommended for National Science Olympiad."'
                                                    : teacherGrade >= 81
                                                    ? '"Strong conceptual grasp with good speed in calculus problems. Keep up the high standard."'
                                                    : '"Consistent effort shown. Recommend additional revision in quadratic equations before finals."'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeDemoTab === "finance" && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 md:col-span-2 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <span className="text-xs font-bold uppercase text-emerald-700">School Accounts Desk</span>
                                            <h4 className="text-base font-bold text-slate-900">Q3 School Tuition Fee Collection</h4>
                                        </div>
                                        <span className="text-xs sm:text-sm font-extrabold text-emerald-700 font-mono">₹48,20,000 / ₹52,00,000 (92.6%)</span>
                                    </div>

                                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                                        <div className="bg-emerald-500 h-3 rounded-full" style={{ width: "92.6%" }} />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center pt-2">
                                        <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">UPI (GPay/PhonePe)</p>
                                            <p className="text-sm font-extrabold text-slate-900 mt-0.5">₹34.5 Lakhs</p>
                                        </div>
                                        <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">NetBanking / Card</p>
                                            <p className="text-sm font-extrabold text-slate-900 mt-0.5">₹11.2 Lakhs</p>
                                        </div>
                                        <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase">Cash at Counter</p>
                                            <p className="text-sm font-extrabold text-slate-900 mt-0.5">₹2.5 Lakhs</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-bold uppercase text-indigo-700">WhatsApp Automation</span>
                                        <h4 className="text-sm font-bold text-slate-900 mt-1">1-Click Fee Reminders</h4>
                                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                            Dispatches personalized fee payment links with breakdown directly to 32 pending parents on WhatsApp.
                                        </p>
                                    </div>
                                    <div className="mt-4">
                                        {whatsAppSimulated ? (
                                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
                                                ✓ 32 WhatsApp Payment Links Sent
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={triggerWhatsAppSimulation}
                                                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <Send className="h-3.5 w-3.5" /> Broadcast Dues on WhatsApp
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeDemoTab === "transport" && (
                            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                                    <div>
                                        <span className="text-xs font-bold uppercase text-amber-700">School Bus Fleet Safety</span>
                                        <h4 className="text-base font-bold text-slate-900">School Bus #4 &bull; South Extension to Main Campus</h4>
                                    </div>
                                    <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-mono font-bold self-start sm:self-auto">
                                        Speed: 36 km/h &bull; Moving
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                                        <div className="flex items-center gap-2 text-emerald-700 font-bold mb-1">
                                            <CheckCircle2 className="h-4 w-4" /> Stop 1: Green Park Metro
                                        </div>
                                        <p className="text-slate-600 text-[11px]">Departed on schedule at 07:45 AM</p>
                                        <p className="text-slate-500 text-[10px] mt-1 font-mono">12 Students Boarded (RFID)</p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-amber-50/70 border-2 border-amber-400 relative">
                                        <span className="absolute -top-2.5 right-3 bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                                            Next Stop (2 Mins)
                                        </span>
                                        <div className="flex items-center gap-2 text-amber-800 font-bold mb-1">
                                            <Bus className="h-4 w-4" /> Stop 2: Sector 14 Gate
                                        </div>
                                        <p className="text-amber-900 text-[11px]">Approaching &bull; 8 Parents Alerted</p>
                                        <p className="text-amber-700 text-[10px] mt-1 font-mono">Est: 08:02 AM</p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                                        <div className="flex items-center gap-2 text-slate-700 font-bold mb-1">
                                            <MapPin className="h-4 w-4 text-slate-500" /> Stop 3: School Main Gate
                                        </div>
                                        <p className="text-slate-600 text-[11px]">Final Drop &bull; Expected at 08:15 AM</p>
                                        <p className="text-slate-500 text-[10px] mt-1 font-mono">Total on board: 28 Students</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeDemoTab === "parent" && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                                    <div className="text-center">
                                        <img className="h-16 w-16 mx-auto rounded-full object-cover ring-2 ring-indigo-200" src={studentImg} alt="Aarav Sharma" loading="lazy" decoding="async" />
                                        <h4 className="mt-3 text-base font-bold text-slate-900">Aarav Sharma</h4>
                                        <p className="text-xs text-slate-500">Class 10-A &bull; Roll #14 &bull; #DPS-9042</p>
                                        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                                            Rank #2 in Class 10
                                        </div>
                                    </div>
                                    <div className="mt-5 pt-4 border-t border-slate-200 space-y-2 text-xs">
                                        <div className="flex justify-between text-slate-600">
                                            <span>Attendance</span>
                                            <span className="font-bold text-slate-900">96.8%</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600">
                                            <span>Term-1 Score</span>
                                            <span className="font-bold text-emerald-700">94.6% (Distinction)</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 md:col-span-2 space-y-4">
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                            <Smartphone className="h-4 w-4 text-indigo-600" />
                                            <span>Parent Mobile Dashboard</span>
                                        </h4>
                                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                            Daily Alerts Active
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="p-4 rounded-xl bg-white border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold text-slate-500">Tuition Fee Due</span>
                                                <span className="text-xs text-amber-700 font-bold">Due in 5 Days</span>
                                            </div>
                                            <p className="text-xl font-extrabold text-slate-900 mt-1">₹14,500</p>
                                            <button
                                                type="button"
                                                onClick={() => showSandboxFeedback("UPI Checkout initialized for Google Pay, PhonePe, and Paytm (₹14,500).")}
                                                className="mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                                            >
                                                Pay 1-Click via UPI
                                            </button>
                                        </div>

                                        <div className="p-4 rounded-xl bg-white border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold text-slate-500">School Bus Status</span>
                                                <span className="text-xs text-emerald-700 font-bold">On Route</span>
                                            </div>
                                            <p className="text-base font-extrabold text-slate-900 mt-1">ETA: 4 Mins to Stop</p>
                                            <p className="text-[11px] text-slate-500 mt-1">Stop #3: Green Valley Main Gate</p>
                                            <div className="mt-3 flex items-center gap-1.5 text-xs text-indigo-600 font-semibold">
                                                <MapPin className="h-3.5 w-3.5" /> Driver: Mr. R. Pal
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* School Modular Feature Suite */}
            <section id="features" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-1 rounded-full">
                        Complete School ERP Suite
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Everything Your Campus Needs
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Engineered specifically for CBSE, ICSE, and State Board schools, private academies, and multi-campus trusts.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                        {[
                            { key: "all", label: "All Modules" },
                            { key: "academics", label: "Admissions & Academics" },
                            { key: "finance", label: "Fees & Invoicing" },
                            { key: "mobile", label: "Parent App" },
                            { key: "transport", label: "Bus GPS" },
                            { key: "communication", label: "Attendance & Notices" }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setFeatureFilter(tab.key)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                                    featureFilter === tab.key
                                        ? "bg-slate-900 text-white shadow-sm"
                                        : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {filteredFeatures.map((f) => {
                        const Icon = f.icon;
                        return (
                            <div
                                key={f.id}
                                className="group p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/90 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    <div className={`h-11 w-11 rounded-xl border ${f.accentBg} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="mt-5 text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                                        {f.title}
                                    </h3>
                                    <p className="mt-2.5 text-slate-600 text-xs sm:text-sm leading-relaxed">
                                        {f.desc}
                                    </p>
                                </div>

                                <div className="mt-5 pt-4 border-t border-slate-100">
                                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                                        {f.highlights.map((h, i) => (
                                            <span key={i} className="text-[11px] text-slate-700 flex items-center gap-1.5 font-medium">
                                                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                                <span className="truncate">{h}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Role Portals */}
            <section id="solutions" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-1 rounded-full">
                        Built for Every Role
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Dedicated Portals for Every Stakeholder
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Tailored dashboards designed specifically for school principals, teachers, parents, and trustees.
                    </p>

                    <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 max-w-full">
                        {roleTabs.map((role) => (
                            <button
                                key={role.key}
                                type="button"
                                onClick={() => setSelectedRoleTab(role.key)}
                                className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                                    selectedRoleTab === role.key
                                        ? "bg-white text-slate-900 shadow-xs"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {role.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-lg shadow-slate-200/40">
                    {selectedRoleTab === "principals" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-600 tracking-wider">Campus Leadership</span>
                                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                                    360° Academic Supervision &amp; Control
                                </h3>
                                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                                    Ensure classrooms are staffed, syllabi stay on schedule, and parent inquiries are resolved quickly. View instant class averages and daily staff attendance from one dashboard.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Automated master timetable conflict solver</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Real-time teacher substitute allocation</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Instant CBSE/ICSE marksheet verification</li>
                                </ul>
                            </div>
                            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                    <span className="text-xs font-bold text-slate-800">Principal Daily Snapshot</span>
                                    <span className="text-xs text-blue-700 font-mono font-semibold">100% On Time</span>
                                </div>
                                <div className="mt-4 space-y-2.5 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Total Student Attendance:</span>
                                        <span className="font-bold text-slate-900">98.4% (2,440 Present)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Timetable Coverage:</span>
                                        <span className="font-bold text-emerald-700">48 / 48 Periods Assigned</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Open Parent Queries:</span>
                                        <span className="font-bold text-indigo-700">0 Pending</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedRoleTab === "teachers" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-600 tracking-wider">Faculty Experience</span>
                                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                                    Save 8+ Hours Weekly on Registers &amp; Marks
                                </h3>
                                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                                    Replace manual attendance registers and repetitive grade calculations. Record daily classroom attendance in 30 seconds, assign digital homework, and share lesson notes effortlessly.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> 1-Click roll call with instant parent alerts</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Automated CBSE grade &amp; remark suggestions</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Digital homework uploads with due dates</li>
                                </ul>
                            </div>
                            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                    <span className="text-xs font-bold text-slate-800">Teacher Digital Dashboard</span>
                                    <span className="text-xs text-purple-700 font-mono font-semibold">Synced</span>
                                </div>
                                <div className="mt-4 space-y-2.5 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Class 10-A Syllabus:</span>
                                        <span className="font-bold text-slate-900">Ch 7 (85% completed)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Homework Submissions:</span>
                                        <span className="font-bold text-emerald-700">38 / 40 Received</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Grading Time Saved:</span>
                                        <span className="font-bold text-indigo-700">6.5 hrs this week</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedRoleTab === "parents" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-600 tracking-wider">Parent Transparency</span>
                                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                                    Complete Child Updates on Your Phone
                                </h3>
                                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                                    Parents stay informed with real-time updates on daily attendance, fee receipts, live bus GPS location, daily homework, and teacher notices from one mobile-friendly portal.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Instant fee payment via UPI, GPay &amp; Cards</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Live bus GPS tracking with 5-min ETA alerts</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Online leave requests with quick approval</li>
                                </ul>
                            </div>
                            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                    <span className="text-xs font-bold text-slate-800">Parent Mobile App</span>
                                    <span className="text-xs text-emerald-700 font-mono font-semibold">Live</span>
                                </div>
                                <div className="mt-4 space-y-2.5 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Today's Attendance:</span>
                                        <span className="font-bold text-emerald-700">✓ Present (07:55 AM)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Term 1 Report Card:</span>
                                        <span className="font-bold text-slate-900">94.6% (Rank #2)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Bus Arrival Alert:</span>
                                        <span className="font-bold text-indigo-700">4 Mins Away</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedRoleTab === "trustees" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-600 tracking-wider">School Management &amp; Trustees</span>
                                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                                    Multi-Campus Oversight &amp; Financial Auditing
                                </h3>
                                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                                    Maintain complete financial and academic visibility across every school branch without waiting for manual spreadsheets. Track fee collections, admissions, and audit logs live.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Multi-branch consolidated revenue ledger</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Role-based staff permissions &amp; audit logs</li>
                                    <li className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Custom school branding and domain binding</li>
                                </ul>
                            </div>
                            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                    <span className="text-xs font-bold text-slate-800">Trustee Executive Hub</span>
                                    <span className="text-xs text-emerald-700 font-mono font-semibold">Q3 Session</span>
                                </div>
                                <div className="mt-4 space-y-2.5 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">3-Campus Revenue:</span>
                                        <span className="font-bold text-emerald-700">₹1,42,80,000 (94%)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Admission Enquiries:</span>
                                        <span className="font-bold text-slate-900">480 (82% conversion)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                                        <span className="text-slate-600">Faculty Retention:</span>
                                        <span className="font-bold text-indigo-700">97.2%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Comparison Table */}
            <section className="py-16 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-1 rounded-full">
                        Why Upgrade
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Nexora Cloud ERP vs. Legacy Desktop Software
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        See why modern schools are replacing offline office computers and paper registers with Nexora.
                    </p>
                </div>

                <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-lg shadow-slate-200/40">
                    <div className="hidden sm:grid sm:grid-cols-12 bg-slate-50 border-b border-slate-200 p-4 sm:p-5 text-xs font-bold uppercase text-slate-500 tracking-wider">
                        <div className="col-span-4">School Operation</div>
                        <div className="col-span-4 text-center text-indigo-700 flex items-center justify-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" /> Nexora School Cloud
                        </div>
                        <div className="col-span-4 text-center text-slate-500">Old Desktop Software</div>
                    </div>

                    <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                        {[
                            {
                                feature: "Data Access on Mobile & Web",
                                nexora: "100% Cloud, accessible anytime on phone & laptop",
                                old: "Tied to a single desktop in the school office"
                            },
                            {
                                feature: "Fee Collection & Invoicing",
                                nexora: "Automated WhatsApp links & instant UPI payments",
                                old: "Manual cash counter queues & paper receipts"
                            },
                            {
                                feature: "CBSE / ICSE Report Cards",
                                nexora: "1-Click automated generation in 3 seconds",
                                old: "Weeks of manual Excel formulas & error risks"
                            },
                            {
                                feature: "School Bus GPS & Safety",
                                nexora: "Live moving map with parent ETA alerts",
                                old: "Parents call drivers or reception for updates"
                            },
                            {
                                feature: "Daily Attendance Alerts",
                                nexora: "Instant SMS & WhatsApp alerts to parents",
                                old: "Paper registers with no real-time updates"
                            },
                            {
                                feature: "Data Security & Backups",
                                nexora: "AES-256 encryption with automated daily backups",
                                old: "Risk of total data loss if office PC fails"
                            }
                        ].map((row, idx) => (
                            <div key={idx} className="p-4 sm:p-5 hover:bg-slate-50/70 transition">
                                <div className="hidden sm:grid sm:grid-cols-12 items-center gap-4">
                                    <div className="col-span-4 font-bold text-slate-900">{row.feature}</div>
                                    <div className="col-span-4 text-emerald-700 font-semibold flex items-center justify-center gap-2 text-center">
                                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                                        <span>{row.nexora}</span>
                                    </div>
                                    <div className="col-span-4 text-slate-500 flex items-center justify-center gap-2 text-center">
                                        <X className="h-4 w-4 shrink-0 text-rose-500" />
                                        <span>{row.old}</span>
                                    </div>
                                </div>
                                <div className="sm:hidden space-y-2.5">
                                    <p className="font-bold text-slate-900 text-sm">{row.feature}</p>
                                    <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 font-semibold">
                                        <Check className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                                        <span>{row.nexora}</span>
                                    </div>
                                    <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-500">
                                        <X className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                                        <span>{row.old}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ROI Calculator */}
            <section id="roi-calculator" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1 rounded-full">
                        Operational Savings
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Calculate Your School's Annual Savings
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Adjust your student strength and average annual fee to estimate yearly time and revenue gains.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                    <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-7">
                        <div>
                            <div className="flex items-center justify-between mb-3 gap-2">
                                <label htmlFor="roi-student-count" className="text-sm font-bold text-slate-800">Total Enrolled Students</label>
                                <span className="text-lg sm:text-xl font-extrabold text-indigo-600 font-mono">{studentCount.toLocaleString()}</span>
                            </div>
                            <input
                                id="roi-student-count"
                                type="range"
                                min="100"
                                max="4000"
                                step="50"
                                value={studentCount}
                                onChange={(e) => setStudentCount(Number(e.target.value))}
                                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                            <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1.5">
                                <span>100</span>
                                <span>2,000</span>
                                <span>4,000+ Students</span>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-3 gap-2">
                                <label htmlFor="roi-annual-fee" className="text-sm font-bold text-slate-800">Avg. Annual Fee / Student</label>
                                <span className="text-lg sm:text-xl font-extrabold text-emerald-700 font-mono">₹{avgAnnualFee.toLocaleString()}</span>
                            </div>
                            <input
                                id="roi-annual-fee"
                                type="range"
                                min="12000"
                                max="150000"
                                step="2000"
                                value={avgAnnualFee}
                                onChange={(e) => setAvgAnnualFee(Number(e.target.value))}
                                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                            />
                            <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1.5">
                                <span>₹12,000</span>
                                <span>₹75,000</span>
                                <span>₹1,50,000</span>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                            <p className="font-bold text-slate-800">How this is estimated:</p>
                            <p className="leading-relaxed">Based on partner school benchmarks: reducing late fee defaults via automated WhatsApp reminders, cutting paper/diary printing costs, and saving teacher grading hours.</p>
                        </div>
                    </div>

                    <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-900 text-white shadow-xl">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">Estimated Annual Impact</span>
                        <div className="mt-3 pb-6 border-b border-slate-800">
                            <p className="text-xs text-slate-400">Projected Operational Value</p>
                            <p className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mt-1 break-words tabular-nums">
                                ₹{netAnnualValue.toLocaleString()}
                                <span className="text-xs text-emerald-400 font-bold ml-2 font-mono">/ Year</span>
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                                <Clock className="h-5 w-5 text-indigo-400 mb-2" />
                                <p className="text-xl font-extrabold text-white">{hoursSavedPerWeek} hrs</p>
                                <p className="text-[11px] text-slate-300 mt-0.5">Staff Hours Saved / Wk</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                                <CreditCard className="h-5 w-5 text-emerald-400 mb-2" />
                                <p className="text-xl font-extrabold text-emerald-400">₹{(feeRecoveryBoost / 100000).toFixed(1)} L</p>
                                <p className="text-[11px] text-slate-300 mt-0.5">Fee Recovery / Yr</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                                <FileText className="h-5 w-5 text-purple-400 mb-2" />
                                <p className="text-xl font-extrabold text-purple-300">₹{(paperlessSavings / 1000).toFixed(0)}k</p>
                                <p className="text-[11px] text-slate-300 mt-0.5">Paper Print Savings</p>
                            </div>
                        </div>

                        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3">
                            <Link
                                to="/register-school"
                                className="w-full sm:w-auto flex-1 text-center py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition"
                            >
                                Start Free Trial
                            </Link>
                            <button
                                type="button"
                                onClick={() => setIsDemoModalOpen(true)}
                                className="w-full sm:w-auto px-5 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold rounded-xl transition cursor-pointer"
                            >
                                Book Demo Call
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Transparent School Pricing */}
            <section id="pricing" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1 rounded-full">
                        Transparent Plans
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Simple, Predictable School Pricing
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Choose a plan that fits your campus size. Every paid plan includes free Excel migration and staff onboarding.
                    </p>

                    <div className="mt-7 inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200 p-1.5 rounded-2xl">
                        <button
                            type="button"
                            onClick={() => setBillingCycle("monthly")}
                            className={`px-4 sm:px-5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                                billingCycle === "monthly" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            Monthly
                        </button>
                        <button
                            type="button"
                            onClick={() => setBillingCycle("yearly")}
                            className={`flex items-center gap-2 px-4 sm:px-5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                                billingCycle === "yearly" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            <span>Yearly</span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                SAVE 20%
                            </span>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
                    {/* Free Trial */}
                    <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 flex flex-col justify-between shadow-xs">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                                Free School Pilot
                            </span>
                            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">Free Trial</h3>
                            <p className="mt-2 text-slate-600 text-xs leading-relaxed">Evaluate the full platform with your faculty and office team.</p>

                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold text-slate-900">₹0</span>
                                <span className="text-slate-500 text-xs font-semibold">/ 14 Days</span>
                            </div>

                            <ul className="mt-7 space-y-3 text-xs sm:text-sm text-slate-700">
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-blue-600 shrink-0" /> Full School Modules Access</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-blue-600 shrink-0" /> Up to 50 Active Students</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-blue-600 shrink-0" /> Timetable &amp; Exam Marksheets</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-blue-600 shrink-0" /> Email &amp; Phone Support</li>
                            </ul>
                        </div>

                        <Link
                            to="/register-school?plan=FREE"
                            className="mt-8 block w-full rounded-xl bg-slate-100 hover:bg-slate-200 text-center py-3 text-xs sm:text-sm font-bold text-slate-800 transition"
                        >
                            Start Free School Trial
                        </Link>
                    </div>

                    {/* Standard Plan */}
                    <div className="mt-4 lg:mt-0 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white border-2 border-indigo-600 flex flex-col justify-between relative shadow-xl shadow-indigo-600/10">
                        <div className="absolute top-0 right-6 -translate-y-1/2 rounded-full bg-indigo-600 px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-md">
                            Most Popular
                        </div>
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                                Standard School
                            </span>
                            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">Standard Plan</h3>
                            <p className="mt-2 text-slate-600 text-xs leading-relaxed">Ideal for single-campus schools &amp; academies.</p>

                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold text-slate-900">
                                    {billingCycle === "monthly" ? "₹4,999" : "₹3,999"}
                                </span>
                                <span className="text-slate-500 text-xs font-semibold">/ month</span>
                            </div>
                            {billingCycle === "yearly" && (
                                <p className="text-[11px] text-emerald-700 font-bold mt-1 font-mono">Billed annually (Save ₹12,000/yr)</p>
                            )}

                            <ul className="mt-7 space-y-3 text-xs sm:text-sm text-slate-700">
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-emerald-600 shrink-0" /> Up to 500 Active Students</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-emerald-600 shrink-0" /> Custom Subdomain (<code className="font-mono text-indigo-700 text-xs">school.nexora.app</code>)</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-emerald-600 shrink-0" /> Online Fee Gateway (UPI / GPay)</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-emerald-600 shrink-0" /> Automated WhatsApp Fee Reminders</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-emerald-600 shrink-0" /> 24/7 Priority Onboarding Support</li>
                            </ul>
                        </div>

                        <Link
                            to={`/register-school?plan=STANDARD&cycle=${billingCycle.toUpperCase()}`}
                            className="mt-8 block w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-center py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition"
                        >
                            Register Standard School
                        </Link>
                    </div>

                    {/* Premium Plan */}
                    <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 flex flex-col justify-between shadow-xs">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full">
                                Institutional / Multi-Branch
                            </span>
                            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">Premium Plan</h3>
                            <p className="mt-2 text-slate-600 text-xs leading-relaxed">Built for large schools &amp; multi-branch education trusts.</p>

                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold text-slate-900">
                                    {billingCycle === "monthly" ? "₹9,999" : "₹7,999"}
                                </span>
                                <span className="text-slate-500 text-xs font-semibold">/ month</span>
                            </div>
                            {billingCycle === "yearly" && (
                                <p className="text-[11px] text-emerald-700 font-bold mt-1 font-mono">Billed annually (Save ₹24,000/yr)</p>
                            )}

                            <ul className="mt-7 space-y-3 text-xs sm:text-sm text-slate-700">
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-purple-600 shrink-0" /> Unlimited Students &amp; Teachers</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-purple-600 shrink-0" /> Custom Domain (<code className="font-mono text-purple-700 text-xs">portal.yourschool.edu</code>)</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-purple-600 shrink-0" /> Live School Bus GPS Fleet Tracking</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-purple-600 shrink-0" /> Multi-Branch Consolidated Audit Hub</li>
                                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-purple-600 shrink-0" /> Dedicated Success Manager</li>
                            </ul>
                        </div>

                        <Link
                            to={`/register-school?plan=PREMIUM&cycle=${billingCycle.toUpperCase()}`}
                            className="mt-8 block w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-center py-3 text-xs sm:text-sm font-bold text-white transition"
                        >
                            Get Premium School Plan
                        </Link>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section id="testimonials" className="py-16 sm:py-24 px-4 sm:px-6 max-w-5xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-1 rounded-full">
                        School Reviews
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Trusted by 150+ Principals &amp; Educators
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Verified feedback from school leaders who modernized their campuses with Nexora.
                    </p>
                </div>

                <div className="p-6 sm:p-10 md:p-12 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-lg shadow-slate-200/40">
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
                        <div className="flex items-center gap-1 text-amber-500">
                            {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                                <Star key={i} className="h-4 w-4 fill-current" />
                            ))}
                        </div>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-mono">
                            {testimonials[activeTestimonial].stats}
                        </span>
                    </div>

                    <blockquote className="text-base sm:text-xl font-medium text-slate-800 leading-relaxed">
                        "{testimonials[activeTestimonial].quote}"
                    </blockquote>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                            <img
                                src={testimonials[activeTestimonial].avatar}
                                alt={testimonials[activeTestimonial].author}
                                loading="lazy"
                                decoding="async"
                                className="h-12 w-12 rounded-full object-cover ring-2 ring-indigo-100"
                            />
                            <div>
                                <h4 className="text-sm sm:text-base font-bold text-slate-900">{testimonials[activeTestimonial].author}</h4>
                                <p className="text-xs text-slate-500">{testimonials[activeTestimonial].role} &bull; {testimonials[activeTestimonial].school}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                                className="p-2.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                                aria-label="Previous Testimonial"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                                className="p-2.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                                aria-label="Next Testimonial"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 mt-6">
                    {testimonials.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveTestimonial(idx)}
                            className={`h-2.5 rounded-full transition-all cursor-pointer ${
                                activeTestimonial === idx ? "w-8 bg-indigo-600" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                            }`}
                            aria-label={`Go to slide ${idx + 1}`}
                        />
                    ))}
                </div>
            </section>

            {/* FAQs */}
            <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 max-w-4xl mx-auto border-t border-slate-200">
                <div className="text-center max-w-2xl mx-auto mb-10">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest text-cyan-700 bg-cyan-50 border border-cyan-200 px-3.5 py-1 rounded-full">
                        School Queries
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-4 text-slate-900">
                        Frequently Asked Questions
                    </h2>
                    <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                        Everything you need to know about deploying Nexora School ERP on your campus.
                    </p>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search questions (e.g. data migration, report cards, fees, bus GPS)..."
                            value={faqSearch}
                            onChange={(e) => setFaqSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-2xs transition"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {[
                            { key: "all", label: "All Questions" },
                            { key: "setup", label: "Data Migration" },
                            { key: "features", label: "Report Cards & Fees" },
                            { key: "security", label: "Data Security" },
                            { key: "pricing", label: "Pricing & Trial" }
                        ].map((cat) => (
                            <button
                                key={cat.key}
                                type="button"
                                onClick={() => setFaqCategory(cat.key)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                                    faqCategory === cat.key
                                        ? "bg-slate-900 text-white"
                                        : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    {filteredFaqs.length === 0 ? (
                        <p className="text-center py-8 text-slate-500 text-xs sm:text-sm">No matching school questions found.</p>
                    ) : (
                        filteredFaqs.map((faq, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div
                                    key={idx}
                                    className="rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition overflow-hidden shadow-2xs"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left font-bold text-xs sm:text-sm text-slate-900 cursor-pointer gap-4"
                                    >
                                        <span>{faq.q}</span>
                                        <ChevronDown
                                            className={`h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                                                isOpen ? "rotate-180 text-indigo-600" : ""
                                            }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                                            {faq.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </section>

            {/* Final CTA Banner */}
            <section className="py-12 sm:py-20 px-4 sm:px-6 max-w-6xl mx-auto">
                <div className="relative rounded-3xl overflow-hidden p-7 sm:p-14 text-center bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-800 text-white shadow-2xl shadow-indigo-600/20">
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-white/10 rounded-full blur-[100px] pointer-events-none" />
                    <div className="relative z-10 max-w-2xl mx-auto">
                        <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-100 bg-white/15 border border-white/25 px-4 py-1 rounded-full">
                            Modernize Your School
                        </span>
                        <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mt-5">
                            Ready to Transform Your Campus?
                        </h2>
                        <p className="mt-4 text-sm sm:text-base text-indigo-100 leading-relaxed">
                            Join 150+ forward-thinking schools. Activate your free 14-day full-access school trial in under 5 minutes.
                        </p>

                        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                            <Link
                                to="/register-school"
                                className="w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base font-bold text-indigo-700 rounded-xl bg-white hover:bg-indigo-50 shadow-lg transition text-center"
                            >
                                Register Your School (Free Trial)
                            </Link>
                            <button
                                type="button"
                                onClick={() => setIsDemoModalOpen(true)}
                                className="w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base font-semibold text-white rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 transition cursor-pointer"
                            >
                                Schedule 1-on-1 Demo
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Elevated Royal Academic Navy Footer */}
            <footer className="relative border-t border-slate-200 bg-[#0f172a] py-14 sm:py-16 px-4 sm:px-6 text-slate-300 text-xs">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-500" />
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12">
                        <div className="lg:col-span-4 space-y-4">
                            <Link to="/" className="inline-flex items-center group">
                                <img
                                    src={logoDarkImg}
                                    alt="Nexora Lab Technologies"
                                    loading="lazy"
                                    decoding="async"
                                    className="h-12 sm:h-14 w-auto object-contain group-hover:scale-[1.02] transition-transform"
                                />
                            </Link>
                            <p className="leading-relaxed text-slate-300 text-xs max-w-sm">
                                <span className="text-white font-bold block mb-1.5 text-sm tracking-tight">Nexora Lab Technologies</span>
                                Empowering schools, principals, teachers, and parents with a secure, modern cloud ERP built for Indian K-12 &amp; international campuses.
                            </p>
                            <div className="pt-1 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/90 border border-slate-700 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    99.99% Cloud Uptime
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/90 border border-slate-700 px-3 py-1 text-[11px] font-semibold text-indigo-300">
                                    NEP 2020 Ready
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-3">
                            <p className="font-bold text-white uppercase tracking-wider text-[11px] mb-4">Core School Modules</p>
                            <ul className="space-y-2.5 font-medium text-xs text-slate-300">
                                <li><a href="#features" className="hover:text-white transition">Student Admissions &amp; Enrollment</a></li>
                                <li><a href="#features" className="hover:text-white transition">Timetable &amp; Lesson Plans</a></li>
                                <li><a href="#features" className="hover:text-white transition">CBSE/ICSE Exam Report Cards</a></li>
                                <li><a href="#features" className="hover:text-white transition">Tuition Fee &amp; WhatsApp UPI</a></li>
                                <li><a href="#features" className="hover:text-white transition">Live School Bus GPS Tracking</a></li>
                                <li><a href="#features" className="hover:text-white transition">Parent &amp; Student Mobile App</a></li>
                            </ul>
                        </div>

                        <div className="lg:col-span-2">
                            <p className="font-bold text-white uppercase tracking-wider text-[11px] mb-4">Trust &amp; Security</p>
                            <ul className="space-y-2.5 font-medium text-xs text-slate-300">
                                <li className="flex items-center gap-2"><Lock className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> AES-256 Encrypted DB</li>
                                <li className="flex items-center gap-2"><Shield className="h-3.5 w-3.5 text-sky-400 shrink-0" /> ISO 27001 Cloud Host</li>
                                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" /> Daily Auto Backups</li>
                                <li className="flex items-center gap-2"><HelpCircle className="h-3.5 w-3.5 text-purple-400 shrink-0" /> 24/7 School Support</li>
                            </ul>
                        </div>

                        <div className="lg:col-span-3">
                            <p className="font-bold text-white uppercase tracking-wider text-[11px] mb-4">Contact School Support</p>
                            <ul className="space-y-3 font-medium text-xs text-slate-300">
                                <li>
                                    <a
                                        href="mailto:nexoralabtechnologies@gmail.com"
                                        className="flex items-start gap-2.5 hover:text-white transition break-all"
                                    >
                                        <Mail className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                                        <span>nexoralabtechnologies@gmail.com</span>
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="tel:+917079884369"
                                        className="flex items-center gap-2.5 hover:text-white transition"
                                    >
                                        <PhoneCall className="h-4 w-4 text-emerald-400 shrink-0" />
                                        <span>+91 70798 84369</span>
                                    </a>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <MapPin className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                                    <span>Siwan, Bihar 841226, India</span>
                                </li>
                            </ul>
                            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3.5 py-2 text-xs font-semibold text-white transition"
                                >
                                    School Login
                                </Link>
                                <Link
                                    to="/register-school"
                                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white transition"
                                >
                                    Free Trial &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-800 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
                        <p>&copy; {new Date().getFullYear()} Nexora Lab Technologies. All rights reserved.</p>
                        <div className="flex flex-wrap items-center justify-center gap-5 font-semibold text-slate-300">
                            <a href="#features" className="hover:text-white transition">Modules</a>
                            <a href="#solutions" className="hover:text-white transition">Portals</a>
                            <a href="#pricing" className="hover:text-white transition">Pricing</a>
                            <a href="#faq" className="hover:text-white transition">FAQ</a>
                        </div>
                    </div>
                </div>
            </footer>
            </div>

            {/* Official CBSE Report Card Preview Modal */}
            {isReportCardModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="cbse-modal-title"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsReportCardModalOpen(false);
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn overflow-y-auto print:static print:bg-white print:p-0 print:overflow-visible"
                >
                    <div className="relative w-full max-w-3xl my-6 sm:my-8 max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-4 sm:p-8 md:p-10 print:my-0 print:max-h-none print:border-0 print:shadow-none print:p-0 print:overflow-visible">
                        <button
                            type="button"
                            onClick={() => setIsReportCardModalOpen(false)}
                            aria-label="Close Report Card Preview"
                            className="print:hidden absolute top-4 right-4 sm:top-5 sm:right-5 p-2 text-slate-500 hover:text-slate-900 rounded-full bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="print:hidden flex items-center justify-between border-b border-slate-200 pb-4 mb-6 pr-10 sm:pr-0 flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                                <Award className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 shrink-0" />
                                <div>
                                    <h3 id="cbse-modal-title" className="text-sm sm:text-base font-extrabold text-slate-900">Official CBSE Report Card Generator</h3>
                                    <p className="text-[11px] sm:text-xs text-slate-500">Live Preview &bull; CBSE Standards &bull; 2026-27</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                            >
                                <Printer className="h-4 w-4" /> Print / Save PDF
                            </button>
                        </div>

                        <div className="border-2 sm:border-4 border-indigo-900/80 p-3.5 sm:p-6 rounded-2xl bg-amber-50/20 text-slate-800 font-serif">
                            <div className="text-center border-b-2 border-indigo-900 pb-3 sm:pb-4">
                                <p className="text-[10px] sm:text-xs font-sans font-bold tracking-widest uppercase text-indigo-900">CENTRAL BOARD OF SECONDARY EDUCATION (NEW DELHI)</p>
                                <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-indigo-950 font-sans tracking-tight mt-1">
                                    DELHI PUBLIC INTERNATIONAL SCHOOL
                                </h2>
                                <p className="text-[11px] sm:text-xs text-slate-600 font-sans mt-0.5">
                                    Affiliation No: 213098 &bull; School Code: 89042 &bull; Sector 12, R.K. Puram, New Delhi - 110022
                                </p>
                                <div className="mt-2 inline-block bg-indigo-900 text-white font-sans text-[10px] sm:text-xs font-bold px-3 sm:px-4 py-1 rounded-full uppercase tracking-wider">
                                    Annual Academic Performance Report Card (Class X) &bull; 2026-27
                                </div>
                            </div>

                            <div className="my-4 sm:my-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs font-sans">
                                <div>
                                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Student Name</span>
                                    <span className="font-bold text-slate-900 text-xs sm:text-sm">Aarav Sharma</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Class &amp; Section</span>
                                    <span className="font-bold text-slate-900">Class 10 - A</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Roll / Adm No.</span>
                                    <span className="font-mono font-bold text-slate-900">Roll #14 / DP-9042</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Date of Birth</span>
                                    <span className="font-bold text-slate-900">14-Aug-2010</span>
                                </div>
                            </div>

                            <div className="border border-slate-300 rounded-xl overflow-x-auto font-sans text-xs mb-4">
                                <table className="w-full min-w-[500px] text-left">
                                    <thead className="bg-indigo-950 text-white text-[11px] uppercase tracking-wider">
                                        <tr>
                                            <th className="p-2.5">Subject Code &amp; Name</th>
                                            <th className="p-2.5 text-center">Max Marks</th>
                                            <th className="p-2.5 text-center">Marks Obtained</th>
                                            <th className="p-2.5 text-center">CBSE Grade</th>
                                            <th className="p-2.5 text-center">Grade Point</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        <tr>
                                            <td className="p-2.5 font-bold">041 - Mathematics Standard</td>
                                            <td className="p-2.5 text-center font-mono">100</td>
                                            <td className="p-2.5 text-center font-mono font-bold text-indigo-700">{teacherGrade}</td>
                                            <td className="p-2.5 text-center font-bold text-emerald-700">{mathGradeInfo.grade}</td>
                                            <td className="p-2.5 text-center font-mono">{mathGradeInfo.point}</td>
                                        </tr>
                                        <tr className="bg-slate-50/50">
                                            <td className="p-2.5 font-bold">086 - Science (Theory + Practical)</td>
                                            <td className="p-2.5 text-center font-mono">100</td>
                                            <td className="p-2.5 text-center font-mono font-bold text-indigo-700">94</td>
                                            <td className="p-2.5 text-center font-bold text-emerald-700">A1</td>
                                            <td className="p-2.5 text-center font-mono">10.0</td>
                                        </tr>
                                        <tr>
                                            <td className="p-2.5 font-bold">184 - English Language &amp; Literature</td>
                                            <td className="p-2.5 text-center font-mono">100</td>
                                            <td className="p-2.5 text-center font-mono font-bold text-indigo-700">92</td>
                                            <td className="p-2.5 text-center font-bold text-emerald-700">A1</td>
                                            <td className="p-2.5 text-center font-mono">10.0</td>
                                        </tr>
                                        <tr className="bg-slate-50/50">
                                            <td className="p-2.5 font-bold">087 - Social Science</td>
                                            <td className="p-2.5 text-center font-mono">100</td>
                                            <td className="p-2.5 text-center font-mono font-bold text-indigo-700">91</td>
                                            <td className="p-2.5 text-center font-bold text-emerald-700">A1</td>
                                            <td className="p-2.5 text-center font-mono">10.0</td>
                                        </tr>
                                        <tr>
                                            <td className="p-2.5 font-bold">417 - Artificial Intelligence &amp; Coding</td>
                                            <td className="p-2.5 text-center font-mono">100</td>
                                            <td className="p-2.5 text-center font-mono font-bold text-indigo-700">98</td>
                                            <td className="p-2.5 text-center font-bold text-emerald-700">A1</td>
                                            <td className="p-2.5 text-center font-mono">10.0</td>
                                        </tr>
                                    </tbody>
                                    <tfoot className="bg-indigo-50 font-bold border-t-2 border-indigo-900">
                                        <tr>
                                            <td className="p-2.5">Grand Total / Overall Percentage:</td>
                                            <td className="p-2.5 text-center font-mono">500</td>
                                            <td className="p-2.5 text-center font-mono text-indigo-900 font-black">{grandTotalMarks} / 500</td>
                                            <td className="p-2.5 text-center text-emerald-700 font-black">{overallGradeInfo.grade}</td>
                                            <td className="p-2.5 text-center font-mono text-indigo-900 font-black">{grandPercentage}%</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans mb-4">
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                    <span className="font-bold text-slate-700 block uppercase text-[10px]">Co-Scholastic Activities (3-Point Scale)</span>
                                    <div className="mt-1 space-y-1 text-slate-600">
                                        <p>&bull; Work Education / Social Service: <strong className="text-slate-900">A (Outstanding)</strong></p>
                                        <p>&bull; Art Education: <strong className="text-slate-900">A (Outstanding)</strong></p>
                                        <p>&bull; Health &amp; Physical Education: <strong className="text-slate-900">A (Outstanding)</strong></p>
                                    </div>
                                </div>
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                    <span className="font-bold text-slate-700 block uppercase text-[10px]">Attendance &amp; Overall Result</span>
                                    <div className="mt-1 space-y-1 text-slate-600">
                                        <p>&bull; Student Attendance: <strong className="text-slate-900">184 / 190 Days (96.8%)</strong></p>
                                        <p>&bull; Class Rank: <strong className="text-indigo-700 font-bold">Rank #2 in Class 10-A</strong></p>
                                        <p>&bull; Result Status: <strong className="text-emerald-700 font-bold">PASSED WITH DISTINCTION</strong></p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-4 border-t-2 border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-6 text-center font-sans text-xs">
                                <div>
                                    <div className="h-10 w-28 mx-auto flex items-end justify-center pb-1">
                                        <span className="font-serif italic text-slate-600 text-sm">Sunita Verma</span>
                                    </div>
                                    <p className="font-bold text-slate-800 border-t border-slate-400 pt-1">Class Teacher Signature</p>
                                </div>
                                <div className="flex flex-col items-center">
                                    <div className="h-12 w-12 border-2 border-dashed border-indigo-900/60 rounded-full flex items-center justify-center text-[8px] font-bold text-indigo-900 uppercase">
                                        School Seal
                                    </div>
                                    <p className="text-[9px] text-slate-500 mt-1">Official CBSE Crest</p>
                                </div>
                                <div>
                                    <div className="h-10 w-28 mx-auto flex items-end justify-center pb-1">
                                        <span className="font-serif italic text-indigo-950 font-bold text-sm">Dr. R. Sharma</span>
                                    </div>
                                    <p className="font-bold text-slate-800 border-t border-slate-400 pt-1">Principal Signature</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Schedule School Demo Modal (Clean Light Theme Matching Page) */}
            {isDemoModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="demo-modal-title"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsDemoModalOpen(false);
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn overflow-y-auto print:hidden"
                >
                    <div className="relative w-full max-w-lg my-6 max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-2xl text-slate-900">
                        <button
                            type="button"
                            onClick={() => setIsDemoModalOpen(false)}
                            aria-label="Close Schedule Demo Dialog"
                            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 text-slate-400 hover:text-slate-800 rounded-full bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>

                        {demoSubmitted ? (
                            <div className="py-8 text-center space-y-4">
                                <div className="h-14 w-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                                    <Check className="h-7 w-7" />
                                </div>
                                <h3 className="text-2xl font-extrabold text-slate-900">School Demo Scheduled</h3>
                                <p className="text-xs sm:text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
                                    Thank you{demoForm.name ? `, ${demoForm.name}` : ""}. Our Nexora Lab Technologies team will contact {demoForm.schoolName || "your school"} on WhatsApp and email within 30 minutes.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleDemoSubmit} className="space-y-4">
                                <div>
                                    <span className="text-xs font-bold uppercase text-indigo-600">Personalized Walkthrough</span>
                                    <h3 id="demo-modal-title" className="text-xl font-extrabold text-slate-900 mt-1">Schedule a 15-Minute Live School Demo</h3>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">See how Nexora Lab Technologies fits your school's fee, academic, timetable, and bus workflow.</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">Full Name / Designation *</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="e.g. Dr. Rajesh Sharma"
                                            value={demoForm.name}
                                            onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">School Email Address *</label>
                                        <input
                                            required
                                            type="email"
                                            placeholder="principal@school.edu.in"
                                            value={demoForm.email}
                                            onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">Phone / WhatsApp *</label>
                                        <input
                                            required
                                            type="tel"
                                            placeholder="+91 98765-43210"
                                            value={demoForm.phone}
                                            onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">School Name *</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="e.g. St. Xavier's High School"
                                            value={demoForm.schoolName}
                                            onChange={(e) => setDemoForm({ ...demoForm, schoolName: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">Enrolled Students</label>
                                        <select
                                            value={demoForm.studentStrength}
                                            onChange={(e) => setDemoForm({ ...demoForm, studentStrength: e.target.value })}
                                            className="w-full mt-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                        >
                                            <option value="under-250">Under 250 Students</option>
                                            <option value="250-750">250 - 750 Students</option>
                                            <option value="750-2000">750 - 2,000 Students</option>
                                            <option value="2000-plus">2,000+ Students</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">Preferred Demo Time</label>
                                        <select
                                            value={demoForm.preferredTime}
                                            onChange={(e) => setDemoForm({ ...demoForm, preferredTime: e.target.value })}
                                            className="w-full mt-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                        >
                                            <option value="morning">Morning (10:00 AM - 01:00 PM)</option>
                                            <option value="afternoon">Afternoon (02:00 PM - 05:00 PM)</option>
                                            <option value="evening">Evening (05:00 PM - 08:00 PM)</option>
                                        </select>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full mt-2 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
                                >
                                    Confirm &amp; Book Live Demo
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}
