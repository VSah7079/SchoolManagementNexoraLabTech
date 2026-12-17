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
    FileCheck,
    Menu
} from "lucide-react";
import logoImg from "../assets/nexora-logo.png";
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

    // --- Calculated School ROI Metrics ---
    const hoursSavedPerWeek = useMemo(() => {
        return Math.round((studentCount / 100) * 4.5 + 12);
    }, [studentCount]);

    const feeRecoveryBoost = useMemo(() => {
        // approx 4% fee leakage prevented through automated WhatsApp fee reminders to parents
        return Math.round((studentCount * avgAnnualFee * 0.04) / 1000) * 1000;
    }, [studentCount, avgAnnualFee]);

    const paperlessSavings = useMemo(() => {
        // ~₹180 per student saved on printed report cards, school diaries, fee slips, circulars & exam answer sheets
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
            school: "Delhi Public Global School",
            location: "New Delhi",
            rating: 5,
            stats: "45% Faster School Fee Collection",
            avatar: principalImg
        },
        {
            quote: "The automated CBSE format Report Card Generator and digital timetable scheduler have saved our teachers 8+ hours every week. Preparing unit test marksheets now takes 3 minutes instead of 2 weeks of manual Excel calculations!",
            author: "Sunita Verma",
            role: "Senior Academic Coordinator",
            school: "St. Xavier's Senior Secondary School",
            location: "Chandigarh",
            rating: 5,
            stats: "8+ Hours Saved / Teacher / Week",
            avatar: teacherImg
        },
        {
            quote: "Live school bus GPS tracking and morning biometric roll-call SMS alerts have given our parents total peace of mind. Morning panic calls to school reception dropped by 70% within the first month.",
            author: "Amitabh Mukherjee",
            role: "School Chairman & Trustee",
            school: "Cambridge Heritage International School",
            location: "Kolkata",
            rating: 5,
            stats: "70% Drop in Reception Calls",
            avatar: trusteeImg
        },
        {
            quote: "As a parent of a Class 10 student, I get instant morning attendance alerts at 8:00 AM, homework on my phone, and can pay school tuition fees in 10 seconds via Google Pay with automatic GST receipts.",
            author: "Pooja Hegde",
            role: "School Parent (Class 10-A)",
            school: "Modern Public Academy",
            location: "Bangalore",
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
            color: "from-blue-500 to-indigo-600",
            title: "Student Admissions & Enrollment",
            desc: "Complete digital admission desk with online inquiry forms, applicant verification, class-section allocation, student registration IDs, and parent document uploads.",
            highlights: ["Online Admission Portal", "Automated Roll Number Allocation", "Parent Document Archive", "Enquiry to Enrollment Funnel"]
        },
        {
            id: "academics",
            category: "academics",
            icon: BookOpen,
            color: "from-indigo-500 to-purple-600",
            title: "Timetable, Homework & Lesson Plans",
            desc: "Automated clash-free class timetable scheduler, teacher substitute allocator, daily homework broadcasts with file attachments, and digital syllabus tracker.",
            highlights: ["Clash-Free Timetable Engine", "Daily Homework with PDF Uploads", "Syllabus Progress Tracker", "Subject Teacher Allocation"]
        },
        {
            id: "exams",
            category: "academics",
            icon: Award,
            color: "from-purple-500 to-pink-600",
            title: "Exams, Marks & Digital Report Cards",
            desc: "Create Unit Tests, Term-1 & Final Exams. Generate 1-click automated CBSE/ICSE format digital report cards with 8-point grading, rank, and printable PDF marksheets.",
            highlights: ["CBSE/ICSE Grading Standards", "1-Click Report Card PDF", "Student Rank & Percentile", "Printable Certificates"]
        },
        {
            id: "fees",
            category: "finance",
            icon: CreditCard,
            color: "from-emerald-500 to-teal-600",
            title: "School Fee Collection & WhatsApp UPI",
            desc: "Manage tuition fees, term fees, bus charges, and late fines. Send automated WhatsApp fee dues reminders with 1-click UPI (GPay/PhonePe) payment links.",
            highlights: ["Instant UPI & QR Code Fee Pay", "Automated WhatsApp Fee Dues", "Flexible Installment Schedules", "Instant Digital Fee Receipts"]
        },
        {
            id: "attendance",
            category: "communication",
            icon: CheckCircle2,
            color: "from-amber-500 to-orange-600",
            title: "Biometric & RFID Attendance Sync",
            desc: "1-Click classroom roll call or biometric/RFID machine sync. Sends instant SMS/WhatsApp alerts to parents the moment their child arrives or is absent from school.",
            highlights: ["Instant Parent Absence SMS", "Biometric / RFID Integration", "Class-wise Attendance Percentile", "Teacher Leave Management"]
        },
        {
            id: "transport",
            category: "transport",
            icon: Bus,
            color: "from-cyan-500 to-blue-600",
            title: "School Bus Live GPS & Fleet Radar",
            desc: "Real-time moving school bus tracking with parent ETA alerts, route stop management, student boarding RFID verification, and driver emergency roster.",
            highlights: ["Live Moving Bus GPS Map", "Geofenced Parent Arrival SMS", "Route Stops & Timelines", "Driver Emergency Contact"]
        },
        {
            id: "parent-portal",
            category: "mobile",
            icon: Smartphone,
            color: "from-pink-500 to-rose-600",
            title: "Dedicated Parent & Student Mobile App",
            desc: "Parents check child attendance, view exam marks, download report cards, pay tuition fees, apply for leave, and view school notices directly on their mobile.",
            highlights: ["Daily Child Progress 360°", "Online Leave Applications", "Digital Student ID Card", "School Notice Board Alerts"]
        },
        {
            id: "library",
            category: "academics",
            icon: Layers,
            color: "from-teal-500 to-emerald-600",
            title: "School Library & Barcode Circulation",
            desc: "Catalog thousands of school books, scan student ID barcodes for instant book issue/return, and automatically calculate overdue fines.",
            highlights: ["Barcode Scanner Ready", "Automatic Overdue Fine System", "Category & Author Search", "Student Borrowing History"]
        },
        {
            id: "branding",
            category: "branding",
            icon: Globe,
            color: "from-violet-500 to-indigo-600",
            title: "Custom School Subdomain & Branding",
            desc: "Personalize your school portal with your school crest, logo, theme colors, and custom school web address (e.g., yourschool.nexora.app).",
            highlights: ["School Crest & Logo Branding", "Custom Subdomain Setup", "Branded Fee Receipts & ID Cards", "Multi-Branch Control"]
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
            a: "We provide simple Excel/CSV templates. Our school technical support team migrates all your past student records, class lists, parent contact numbers, and fee ledger history within 24-48 hours with zero data loss."
        },
        {
            category: "features",
            q: "Does the system support official CBSE, ICSE, and State Board Report Card formats?",
            a: "Yes! Nexora comes with pre-configured templates for CBSE (Term 1 & Term 2, 8-point grading scale A1 to E), ICSE, and custom State Board formats. You can also print official report cards with school crest and digital signatures with one click."
        },
        {
            category: "features",
            q: "How do school parents receive fee reminders and pay tuition fees?",
            a: "Parents automatically receive personalized fee reminders on WhatsApp and SMS with a secure 1-click payment link. They can pay instantly using Google Pay, PhonePe, Paytm, UPI, or NetBanking, and an instant digital school fee receipt is generated."
        },
        {
            category: "features",
            q: "How does the live School Bus GPS tracking work for parents?",
            a: "Each school bus is mapped to its specific route and stops. Parents can open the school mobile portal to watch the bus move in real time on the map and receive an automated notification when the bus is 5-10 minutes away from their child's stop."
        },
        {
            category: "security",
            q: "Is our school's student and financial data safe and private?",
            a: "Yes. Nexora uses bank-grade AES-256 database encryption, ISO 27001 certified cloud infrastructure, isolated school databases, and automated daily backups to guarantee that your school's data remains private and secure."
        },
        {
            category: "pricing",
            q: "What is included in the 14-day free school trial?",
            a: "The free trial gives your school full access to all core school management modules: Student Admissions, Timetable, Attendance, Online Fee Collection, Exams, Parent Portal, and Bus GPS simulation for up to 50 students without requiring a credit card."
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
        { dot: "bg-emerald-400 animate-pulse", school: "Delhi Public School", text: "collected ₹1,85,000 in Q3 Tuition Fees via UPI" },
        { dot: "bg-blue-400", school: "School Bus Route #4", text: "safely reached North Campus Gate" },
        { dot: "bg-purple-400", school: "St. Xavier's High School", text: "generated 420 Class 10 Report Cards in 3.2 seconds" },
        { dot: "bg-emerald-400", school: "99.4% Student Attendance", text: "logged across Class 1st to 12th" },
        { dot: "bg-amber-400", school: "Cambridge International", text: "sent Winter Vacation Notice to 1,200 Parents" }
    ];

    const roleTabs = [
        { key: "principals", label: "For Principals" },
        { key: "teachers", label: "For Teachers" },
        { key: "parents", label: "For Parents & Students" },
        { key: "trustees", label: "For School Trustees" }
    ] as const;

    return (
        <div className="min-h-screen bg-[#070b14] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white relative w-full overflow-x-clip">
            <div className={isReportCardModalOpen ? "print:hidden" : ""}>
            
            {/* Top School Live Announcement Ticker - Fully Responsive */}
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border-b border-indigo-500/20 text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 text-center text-indigo-200 flex items-center justify-center gap-2 shadow-inner relative z-50">
                <span className="flex h-2 w-2 relative shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-extrabold text-white flex items-center gap-1.5 truncate">
                    <School className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    <span className="hidden sm:inline">Complete School Management Cloud ERP:</span>
                    <span className="sm:hidden">Nexora School ERP:</span>
                </span>
                <span className="text-slate-300 hidden md:inline">CBSE/ICSE Report Cards, WhatsApp Fee Invoicing & Live School Bus GPS.</span>
                <a 
                    href="#interactive-demo" 
                    className="font-bold text-indigo-400 hover:text-white underline underline-offset-2 ml-0.5 sm:ml-1 inline-flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
                >
                    <span className="hidden xs:inline">Test Live Sandbox</span>
                    <span className="xs:hidden">Sandbox</span>
                    <ArrowRight className="h-3 w-3" />
                </a>
            </div>

            {/* Glassmorphic Navigation Header - Adaptive Across All Screen Sizes */}
            <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#090e1c]/90 border-b border-indigo-500/15 px-3 sm:px-6 py-2.5 sm:py-3 transition-all shadow-xl">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                    
                    {/* Brand Logo Container */}
                    <div className="flex items-center shrink-0">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl shadow-md border border-slate-200/90 flex items-center group-hover:scale-105 transition-transform duration-200">
                                <img 
                                    src={logoImg} 
                                    alt="Nexora School Management System" 
                                    className="h-6 sm:h-7 md:h-8 w-auto object-contain" 
                                />
                            </div>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links - Responsively adapted for lg & xl */}
                    <nav className="hidden lg:flex items-center gap-3 xl:gap-5 2xl:gap-6 text-xs xl:text-sm font-semibold text-slate-300">
                        <a href="#features" className="hover:text-indigo-400 transition-colors whitespace-nowrap">
                            School Modules
                        </a>
                        <a href="#interactive-demo" className="hover:text-indigo-400 transition-colors flex items-center gap-1.5 whitespace-nowrap">
                            <span>Live Sandbox</span>
                            <span className="bg-indigo-950 text-indigo-300 border border-indigo-500/40 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">Interactive</span>
                        </a>
                        <button 
                            onClick={() => setIsReportCardModalOpen(true)}
                            className="hidden xl:flex hover:text-indigo-400 transition-colors items-center gap-1 whitespace-nowrap cursor-pointer text-slate-300"
                        >
                            <FileCheck className="h-3.5 w-3.5 text-purple-400" />
                            <span>CBSE Marksheet</span>
                        </button>
                        <a href="#solutions" className="hover:text-indigo-400 transition-colors whitespace-nowrap">
                            Role Portals
                        </a>
                        <a href="#roi-calculator" className="hover:text-indigo-400 transition-colors whitespace-nowrap">
                            Savings Calculator
                        </a>
                        <a href="#pricing" className="hover:text-indigo-400 transition-colors whitespace-nowrap">
                            Pricing
                        </a>
                        <a href="#testimonials" className="hidden 2xl:inline-block hover:text-indigo-400 transition-colors whitespace-nowrap">
                            Reviews
                        </a>
                        <a href="#faq" className="hidden xl:inline-block hover:text-indigo-400 transition-colors whitespace-nowrap">
                            FAQ
                        </a>
                    </nav>

                    {/* Header Action Buttons */}
                    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                        <button
                            onClick={() => setIsDemoModalOpen(true)}
                            className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/30 rounded-xl transition whitespace-nowrap cursor-pointer"
                        >
                            <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                            <span>Book Demo</span>
                        </button>
                        <Link 
                            to="/login" 
                            className="hidden sm:inline-flex px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl transition whitespace-nowrap"
                        >
                            School Login
                        </Link>
                        <Link
                            to="/register-school"
                            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-blue-600 to-purple-600 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap flex items-center gap-1.5"
                        >
                            <span>Register School</span>
                            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>

                        {/* Mobile & Tablet Hamburger Toggle */}
                        <button 
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-1.5 sm:p-2 text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-xl transition focus:outline-none cursor-pointer"
                            aria-label="Toggle Navigation Menu"
                            aria-expanded={mobileMenuOpen}
                        >
                            {mobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer Menu - Sleek Glassmorphic Sheet */}
                {mobileMenuOpen && (
                    <div className="lg:hidden mt-2 p-4 bg-slate-950/95 border border-indigo-500/20 rounded-2xl space-y-3 shadow-2xl backdrop-blur-2xl max-h-[82vh] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                        <nav className="flex flex-col space-y-1 text-sm font-semibold text-slate-300">
                            <a 
                                href="#features" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center gap-2.5"
                            >
                                <School className="h-4 w-4 text-indigo-400" />
                                <span>School Modules</span>
                            </a>
                            <a 
                                href="#interactive-demo" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center justify-between"
                            >
                                <span className="flex items-center gap-2.5">
                                    <Zap className="h-4 w-4 text-amber-400" />
                                    <span>Live School Sandbox</span>
                                </span>
                                <span className="text-[10px] bg-indigo-950 text-indigo-400 font-bold px-2 py-0.5 rounded border border-indigo-500/40">Interactive</span>
                            </a>
                            <button 
                                onClick={() => { setMobileMenuOpen(false); setIsReportCardModalOpen(true); }} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 text-left flex items-center justify-between text-indigo-300 cursor-pointer"
                            >
                                <span className="flex items-center gap-2.5">
                                    <FileCheck className="h-4 w-4 text-purple-400" />
                                    <span>CBSE Report Card Preview</span>
                                </span>
                                <span className="text-[10px] bg-purple-950/80 text-purple-300 font-bold px-1.5 py-0.5 rounded border border-purple-500/30">CBSE</span>
                            </button>
                            <a 
                                href="#solutions" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center gap-2.5"
                            >
                                <Users className="h-4 w-4 text-blue-400" />
                                <span>For Principals, Teachers & Parents</span>
                            </a>
                            <a 
                                href="#roi-calculator" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center gap-2.5"
                            >
                                <CreditCard className="h-4 w-4 text-emerald-400" />
                                <span>School Savings Calculator</span>
                            </a>
                            <a 
                                href="#pricing" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center gap-2.5"
                            >
                                <Star className="h-4 w-4 text-yellow-400" />
                                <span>School Pricing Plans</span>
                            </a>
                            <a 
                                href="#testimonials" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center gap-2.5"
                            >
                                <Award className="h-4 w-4 text-rose-400" />
                                <span>School Reviews</span>
                            </a>
                            <a 
                                href="#faq" 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="px-3 py-2 rounded-xl hover:bg-slate-800/80 hover:text-white transition flex items-center gap-2.5"
                            >
                                <HelpCircle className="h-4 w-4 text-cyan-400" />
                                <span>Frequently Asked Questions</span>
                            </a>
                        </nav>
                        
                        <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                            <button
                                onClick={() => { setMobileMenuOpen(false); setIsDemoModalOpen(true); }}
                                className="w-full py-2.5 text-center text-xs font-bold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                            >
                                <Calendar className="h-4 w-4 text-indigo-400" />
                                <span>Book School Demo</span>
                            </button>
                            <Link 
                                to="/login" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full py-2.5 text-center text-xs font-bold text-slate-200 border border-slate-800 rounded-xl hover:bg-slate-800/60 transition"
                            >
                                School Login
                            </Link>
                            <Link
                                to="/register-school"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full py-2.5 text-center text-xs font-extrabold text-white bg-gradient-to-r from-indigo-500 to-blue-600 rounded-xl shadow-md hover:from-indigo-600 hover:to-blue-700 transition"
                            >
                                Start 14-Day Free School Trial &rarr;
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* School Hero Section with Dynamic Floating Badges and Interactive Command Center */}
            <section className="relative pt-12 pb-20 md:pt-16 md:pb-28 px-4 sm:px-6 overflow-hidden">
                {/* Background Ambient Glow & Grid Pattern */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] md:w-[1200px] h-[600px] bg-gradient-to-b from-indigo-600/25 via-purple-600/15 to-transparent blur-[140px] pointer-events-none rounded-full" />
                <div className="absolute -top-32 right-10 w-96 h-96 bg-blue-600/20 rounded-full blur-[130px] pointer-events-none" />
                <div className="absolute top-40 -left-20 w-80 h-80 bg-purple-600/20 rounded-full blur-[130px] pointer-events-none" />
                <div className="absolute inset-0 bg-grid-pattern opacity-45 pointer-events-none" />

                <div className="max-w-6xl mx-auto text-center relative z-10">
                    
                    {/* Announcement Pill */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/40 bg-indigo-950/70 backdrop-blur-md px-4 py-1.5 text-xs text-indigo-300 font-bold mb-6 shadow-xl shadow-indigo-950/50 hover:border-indigo-400/60 transition">
                        <GraduationCap className="h-4 w-4 text-indigo-400" />
                        <span>Next-Gen Cloud ERP for K-12, CBSE, ICSE & International Schools &bull; NEP 2020 Aligned</span>
                        <ChevronRight className="h-3.5 w-3.5 text-indigo-400" />
                    </div>

                    {/* Main School Hero Headline */}
                    <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] text-white max-w-5xl mx-auto px-2">
                        Transform Your Campus into a <br className="hidden sm:inline" />
                        <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                            Smart Digital School
                        </span>
                    </h1>

                    {/* School Subtitle */}
                    <p className="mt-5 sm:mt-8 text-sm sm:text-base md:text-lg lg:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal px-2 text-justify [text-align-last:center]">
                        Empower your school principal, teachers, parents, and students with one unified cloud operating system. Automate student admissions, 1-click attendance roll calls, CBSE/ICSE report cards, WhatsApp fee dues collection, and live school bus GPS tracking.
                    </p>

                    {/* Hero CTAs */}
                    <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                        <Link
                            to="/register-school"
                            className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-blue-600 to-purple-600 px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-extrabold text-white shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Register Your School (Free Trial)
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                        </Link>
                        
                        <a
                            href="#interactive-demo"
                            className="rounded-2xl border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 hover:border-slate-600 backdrop-blur-md px-5 sm:px-7 py-3.5 sm:py-4 text-sm sm:text-base font-bold text-slate-200 hover:text-white transition flex items-center gap-2 shadow-lg"
                        >
                            <Zap className="h-4 w-4 text-amber-400" />
                            Explore Live Sandbox
                        </a>

                        <button
                            onClick={() => setIsDemoModalOpen(true)}
                            className="rounded-2xl border border-indigo-500/40 bg-indigo-950/40 hover:bg-indigo-900/60 px-5 sm:px-6 py-3.5 sm:py-4 text-sm sm:text-base font-bold text-indigo-300 hover:text-white transition flex items-center gap-2 cursor-pointer"
                        >
                            <Calendar className="h-4 w-4 text-indigo-400" />
                            Book School Demo
                        </button>
                    </div>

                    {/* School Trust Signals */}
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] sm:text-xs text-slate-300 font-semibold px-2">
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> 14-Day Free School Trial
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> Free Student Data Migration from Excel
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> CBSE, ICSE & State Board Ready
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> ISO 27001 Student Privacy Encrypted
                        </span>
                    </div>

                    {/* ========================================================================= */}
                    {/* HERO VISUAL SHOWCASE: 3D-PERSPECTIVE SCHOOL COMMAND CENTER (THE WOW FACTOR) */}
                    {/* ========================================================================= */}
                    <div className="mt-12 sm:mt-14 relative max-w-5xl mx-auto text-left">
                        
                        {/* 4 Floating Badges surrounding the Hero Showcase */}
                        <div className="hidden xl:flex absolute -top-5 -left-4 2xl:-left-8 z-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-emerald-500/40 text-xs font-bold text-slate-100 shadow-2xl backdrop-blur-md animate-float">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                            <span>99.4% Student Attendance Synced (2,420 Present)</span>
                        </div>

                        <div className="hidden xl:flex absolute -top-5 -right-4 2xl:-right-8 z-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-indigo-500/40 text-xs font-bold text-slate-100 shadow-2xl backdrop-blur-md animate-float" style={{ animationDelay: "1.5s" }}>
                            <Smartphone className="h-4 w-4 text-indigo-400" />
                            <span>WhatsApp: Aarav entered school at 07:55 AM</span>
                        </div>

                        <div className="hidden xl:flex absolute -bottom-5 -left-4 2xl:-left-8 z-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-purple-500/40 text-xs font-bold text-slate-100 shadow-2xl backdrop-blur-md animate-float" style={{ animationDelay: "2.5s" }}>
                            <Award className="h-4 w-4 text-purple-400" />
                            <span>CBSE Term-1: 420 Marksheets Generated in 3.2s</span>
                        </div>

                        <div className="hidden xl:flex absolute -bottom-5 -right-4 2xl:-right-8 z-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-amber-500/40 text-xs font-bold text-slate-100 shadow-2xl backdrop-blur-md animate-float" style={{ animationDelay: "3.5s" }}>
                            <CreditCard className="h-4 w-4 text-amber-400" />
                            <span>₹1,85,000 School Fees Collected Today via UPI</span>
                        </div>

                        {/* Main Glassmorphic School Command Center Window */}
                        <div className="rounded-2xl sm:rounded-3xl border border-indigo-500/30 bg-slate-950/80 shadow-2xl shadow-indigo-950/80 backdrop-blur-2xl overflow-hidden card-glow-indigo">
                            
                            {/* Window Chrome Header */}
                            <div className="bg-slate-900/90 border-b border-slate-800 px-3.5 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="flex items-center gap-1.5">
                                        <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-rose-500"></div>
                                        <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-amber-500"></div>
                                        <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-emerald-500"></div>
                                    </div>
                                    <div className="h-4 w-px bg-slate-700 mx-0.5 sm:mx-1"></div>
                                    <div className="flex items-center gap-1.5 sm:gap-2">
                                        <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-400 shrink-0" />
                                        <span className="text-xs sm:text-xs font-extrabold text-white truncate">Delhi Public International School</span>
                                        <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded border border-slate-700 hidden md:inline">
                                            CBSE Affiliated #213098 &bull; Session 2026-27
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full">
                                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                        Campus Live: 08:45 AM &bull; Morning Assembly Concluded
                                    </span>
                                </div>
                            </div>

                            {/* 3 Showcase Panels inside Hero Showcase */}
                            <div className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-5 bg-gradient-to-b from-slate-900/90 to-slate-950/90">
                                
                                {/* 1. CBSE DIGITAL REPORT CARD WIDGET */}
                                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between hover:border-indigo-500/40 transition">
                                    <div>
                                        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
                                                <Award className="h-3.5 w-3.5" /> CBSE Report Card
                                            </span>
                                            <span className="text-[10px] bg-purple-950 text-purple-300 font-bold px-1.5 py-0.5 rounded border border-purple-500/30 font-mono">
                                                Term-1 2026
                                            </span>
                                        </div>

                                        <div className="mt-3 flex items-center gap-2.5">
                                            <img src={studentImg} alt="Aarav Sharma" className="h-10 w-10 rounded-full object-cover ring-2 ring-purple-500/60" />
                                            <div>
                                                <p className="text-xs font-bold text-white">Aarav Sharma</p>
                                                <p className="text-[10px] text-slate-400">Class 10-A &bull; Roll #14</p>
                                            </div>
                                        </div>

                                        {/* Marks Breakdown mini-table */}
                                        <div className="mt-3 space-y-1.5 text-[11px]">
                                            <div className="flex justify-between p-1.5 rounded-lg bg-slate-900 border border-slate-800/80">
                                                <span className="text-slate-300">Mathematics</span>
                                                <span className="font-bold text-emerald-400 font-mono">96/100 (A1)</span>
                                            </div>
                                            <div className="flex justify-between p-1.5 rounded-lg bg-slate-900 border border-slate-800/80">
                                                <span className="text-slate-300">Science (Theory+Lab)</span>
                                                <span className="font-bold text-emerald-400 font-mono">94/100 (A1)</span>
                                            </div>
                                            <div className="flex justify-between p-1.5 rounded-lg bg-slate-900 border border-slate-800/80">
                                                <span className="text-slate-300">English Core</span>
                                                <span className="font-bold text-emerald-400 font-mono">92/100 (A1)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                                        <div>
                                            <span className="text-[10px] text-slate-400 block">Class Rank & Aggregate</span>
                                            <span className="text-sm font-black text-purple-300 font-mono">94.2% (Rank #2)</span>
                                        </div>
                                        <button 
                                            onClick={() => setIsReportCardModalOpen(true)}
                                            className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                                        >
                                            <FileText className="h-3 w-3" /> View Official Marksheet
                                        </button>
                                    </div>
                                </div>

                                {/* 2. WHATSAPP FEE INVOICING & UPI DESK */}
                                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between hover:border-emerald-500/40 transition">
                                    <div>
                                        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                                                <CreditCard className="h-3.5 w-3.5" /> WhatsApp Fee Counter
                                            </span>
                                            <span className="text-[10px] bg-emerald-950 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30 font-mono">
                                                Instant UPI
                                            </span>
                                        </div>

                                        <div className="mt-3">
                                            <div className="flex justify-between items-baseline">
                                                <span className="text-xs text-slate-400 font-medium">Q3 Tuition Fees</span>
                                                <span className="text-sm font-black text-emerald-400 font-mono">93% Collected</span>
                                            </div>
                                            <div className="mt-1.5 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                                                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full" style={{ width: "93%" }}></div>
                                            </div>
                                            <p className="text-[10px] text-slate-400 mt-1 font-mono">₹42.8 Lakhs / ₹46 Lakhs</p>
                                        </div>

                                        {/* Recent Transaction */}
                                        <div className="mt-3 p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 text-[11px]">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-white">Pooja Hegde &bull; Class 10-A</span>
                                                <span className="font-black text-emerald-400 font-mono">₹14,500</span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 mt-0.5">Paid via Google Pay UPI &bull; Slip #REC-8041</p>
                                        </div>
                                    </div>

                                    <div className="mt-3 pt-3 border-t border-slate-800">
                                        {whatsAppSimulated ? (
                                            <div className="py-1.5 rounded-lg bg-emerald-950/80 text-emerald-300 text-[10px] font-bold text-center border border-emerald-500/40 animate-pulse">
                                                ✓ 32 WhatsApp Fee Reminders Delivered!
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={triggerWhatsAppSimulation}
                                                className="w-full py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1.5 shadow transition cursor-pointer"
                                            >
                                                <Send className="h-3 w-3" /> Broadcast Fee Reminders on WhatsApp
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* 3. LIVE SCHOOL BUS GPS FLEET */}
                                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between hover:border-cyan-500/40 transition">
                                    <div>
                                        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                                                <Bus className="h-3.5 w-3.5" /> Fleet GPS Radar
                                            </span>
                                            <span className="text-[10px] bg-cyan-950 text-cyan-300 font-bold px-1.5 py-0.5 rounded border border-cyan-500/30 font-mono">
                                                34 km/h &bull; Moving
                                            </span>
                                        </div>

                                        <div className="mt-3">
                                            <p className="text-xs font-bold text-white">School Bus Route #4</p>
                                            <p className="text-[10px] text-slate-400">South Extension &rarr; School Main Campus</p>
                                        </div>

                                        {/* Route Timeline */}
                                        <div className="mt-3 space-y-2 text-[11px]">
                                            <div className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-900 border border-slate-800/80">
                                                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0"></span>
                                                <div className="flex-1">
                                                    <p className="text-[10px] font-bold text-slate-300">Stop 1: Metro Gate</p>
                                                    <p className="text-[9px] text-slate-400">14 Students Boarded (RFID Checked)</p>
                                                </div>
                                                <span className="text-[9px] font-mono text-emerald-400">07:50 AM</span>
                                            </div>

                                            <div className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-900 border border-amber-500/50">
                                                <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping shrink-0"></span>
                                                <div className="flex-1">
                                                    <p className="text-[10px] font-bold text-amber-300">Stop 2: Green Park</p>
                                                    <p className="text-[9px] text-slate-400">Arriving in 3 mins (SMS dispatched)</p>
                                                </div>
                                                <span className="text-[9px] font-mono text-amber-400">ETA 08:02</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                                        <span>28 Students on Board</span>
                                        <span className="text-cyan-400 font-semibold flex items-center gap-1">
                                            <PhoneCall className="h-3 w-3" /> Driver: R. Pal
                                        </span>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* School Director/Principal Trust Stack */}
                    <div className="mt-14 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                        <div className="flex -space-x-2">
                            <img className="inline-block h-11 w-11 rounded-full ring-2 ring-indigo-500 object-cover" src={principalImg} alt="Dr. Rajesh Sharma - Principal" />
                            <img className="inline-block h-11 w-11 rounded-full ring-2 ring-indigo-500 object-cover" src={teacherImg} alt="Sunita Verma - Senior Teacher" />
                            <img className="inline-block h-11 w-11 rounded-full ring-2 ring-indigo-500 object-cover" src={trusteeImg} alt="Amitabh Mukherjee - School Trustee" />
                            <img className="inline-block h-11 w-11 rounded-full ring-2 ring-indigo-500 object-cover" src={studentImg} alt="Aarav Sharma - Student" />
                        </div>
                        <div>
                            <div className="flex items-center gap-1 text-amber-400 justify-center sm:justify-start">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-4 w-4 fill-current" />
                                ))}
                                <span className="text-white font-extrabold text-sm ml-1.5">4.9/5 Rating</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">Trusted by 150+ Leading CBSE, ICSE, Cambridge & International Schools</p>
                        </div>
                    </div>

                </div>
            </section>

            {/* School Boards & Compliance Bar */}
            <section className="border-y border-slate-800 bg-[#090e1c] py-5 sm:py-6 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:flex lg:justify-around gap-4 sm:gap-6 text-center text-[11px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                    <div className="flex items-center justify-center gap-2">
                        <Award className="h-4 w-4 text-blue-400 shrink-0" />
                        <span>CBSE Aligned (1st - 12th)</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <Award className="h-4 w-4 text-purple-400 shrink-0" />
                        <span>ICSE / ISC Grading</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <GraduationCap className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>State Board Standards</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <Globe className="h-4 w-4 text-amber-400 shrink-0" />
                        <span>Cambridge / IB Friendly</span>
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2">
                        <Shield className="h-4 w-4 text-cyan-400 shrink-0" />
                        <span>NEP 2020 Compliant</span>
                    </div>
                </div>
            </section>

            {/* School Stats Impact Grid */}
            <section className="bg-slate-950/70 py-10 sm:py-12 px-4 sm:px-6 relative">
                <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 text-center">
                    <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-md">
                        <p className="text-2xl sm:text-3xl md:text-5xl font-black bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">150+</p>
                        <p className="text-xs md:text-sm text-slate-400 font-bold mt-1.5 sm:mt-2 uppercase tracking-wider">Registered Schools</p>
                        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Across 18+ States & UTs</p>
                    </div>
                    <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-md">
                        <p className="text-2xl sm:text-3xl md:text-5xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">75,000+</p>
                        <p className="text-xs md:text-sm text-slate-400 font-bold mt-1.5 sm:mt-2 uppercase tracking-wider">Students & Parents</p>
                        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Daily Active Users</p>
                    </div>
                    <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-md">
                        <p className="text-2xl sm:text-3xl md:text-5xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">₹45 Cr+</p>
                        <p className="text-xs md:text-sm text-slate-400 font-bold mt-1.5 sm:mt-2 uppercase tracking-wider">Fees Collected</p>
                        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Direct via UPI / NetBanking</p>
                    </div>
                    <div className="p-3.5 sm:p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 shadow-md">
                        <p className="text-2xl sm:text-3xl md:text-5xl font-black bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">99.99%</p>
                        <p className="text-xs md:text-sm text-slate-400 font-bold mt-1.5 sm:mt-2 uppercase tracking-wider">Cloud Uptime</p>
                        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Automated Daily Backups</p>
                    </div>
                </div>
            </section>

            {/* School Live Marquee Ticker */}
            <div className="bg-slate-950 border-y border-slate-800 py-3 overflow-hidden select-none">
                <div className="animate-marquee items-center gap-12 text-xs font-semibold text-slate-400 whitespace-nowrap">
                    {marqueeItems.map((item, idx) => (
                        <div key={`marquee-a-${idx}`} className="flex items-center gap-12">
                            <span className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${item.dot}`}></span>
                                <span className="text-white">{item.school}</span> {item.text}
                            </span>
                            <span className="text-slate-700" aria-hidden="true">•</span>
                        </div>
                    ))}
                    {marqueeItems.map((item, idx) => (
                        <div key={`marquee-b-${idx}`} className="flex items-center gap-12" aria-hidden="true">
                            <span className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${item.dot}`}></span>
                                <span className="text-white">{item.school}</span> {item.text}
                            </span>
                            <span className="text-slate-700">•</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ========================================================================= */}
            {/* INTERACTIVE LIVE SCHOOL SANDBOX SHOWCASE (6 RICH SCHOOL MODULE TABS) */}
            {/* ========================================================================= */}
            <section id="interactive-demo" className="py-24 px-4 sm:px-6 max-w-7xl mx-auto relative">
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/80 border border-indigo-500/30 px-4 py-1.5 rounded-full">
                        Interactive School Operating System
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Experience Daily School Operations Live
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Test live interactive previews of school modules used daily by school principals, subject teachers, accounts officers, transport drivers, and parents.
                    </p>
                </div>

                {/* School Browser Sandbox Window */}
                <div className="rounded-3xl border border-slate-700/80 bg-slate-900/90 shadow-2xl shadow-indigo-950/50 backdrop-blur-xl overflow-hidden">
                    
                    {/* Browser Toolbar Chrome */}
                    <div className="bg-slate-950/90 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-rose-500/80"></div>
                            <div className="h-3 w-3 rounded-full bg-amber-500/80"></div>
                            <div className="h-3 w-3 rounded-full bg-emerald-500/80"></div>
                            <span className="ml-2 text-xs font-mono text-slate-400 hidden sm:inline">
                                https://dps-delhi.nexora.app/school-portal
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-3 py-1 rounded-full">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            <span>School Cloud Server: 100% Synced</span>
                        </div>
                    </div>

                    {/* School Module Tab Switcher (6 TABS) */}
                    <div className="bg-slate-950/50 border-b border-slate-800/80 px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
                        <button
                            onClick={() => setActiveDemoTab("principal")}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                                activeDemoTab === "principal"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                        >
                            <Building2 className="h-4 w-4" />
                            <span>1. Principal's Office</span>
                        </button>

                        <button
                            onClick={() => setActiveDemoTab("teacher")}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                                activeDemoTab === "teacher"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                        >
                            <GraduationCap className="h-4 w-4" />
                            <span>2. Teacher's Classroom</span>
                        </button>

                        <button
                            onClick={() => setActiveDemoTab("report-card")}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                                activeDemoTab === "report-card"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                        >
                            <Award className="h-4 w-4" />
                            <span>3. CBSE Report Card Studio</span>
                        </button>

                        <button
                            onClick={() => setActiveDemoTab("finance")}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                                activeDemoTab === "finance"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                        >
                            <Receipt className="h-4 w-4" />
                            <span>4. School Fee Counter</span>
                        </button>

                        <button
                            onClick={() => setActiveDemoTab("transport")}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                                activeDemoTab === "transport"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                        >
                            <Bus className="h-4 w-4" />
                            <span>5. School Bus GPS</span>
                        </button>

                        <button
                            onClick={() => setActiveDemoTab("parent")}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                                activeDemoTab === "parent"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                        >
                            <Smartphone className="h-4 w-4" />
                            <span>6. Parent Mobile App</span>
                        </button>
                    </div>

                    {/* Interactive Sandbox Screen Body */}
                    <div className="p-6 sm:p-8 bg-slate-900 min-h-[460px] relative">
                        {sandboxFeedback && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/85 px-4 py-2.5 text-xs font-bold text-emerald-200 shadow-lg animate-fadeIn"
                            >
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                                    {sandboxFeedback}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSandboxFeedback(null)}
                                    className="text-emerald-300 hover:text-white cursor-pointer"
                                    aria-label="Dismiss notification"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        )}

                        {/* TAB 1: PRINCIPAL'S OFFICE */}
                        {activeDemoTab === "principal" && (
                            <div className="space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
                                    <div>
                                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                            <span>Good Morning, Principal Dr. Rajesh Sharma</span>
                                            <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded">CBSE Affiliation #213098</span>
                                        </h3>
                                        <p className="text-xs text-slate-400 mt-0.5">Session 2026-27 &bull; Classes 1st to 12th &bull; 98.6% Staff On Duty</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            type="button"
                                            onClick={() => showSandboxFeedback("Emergency School Circular broadcast to all 2,480 Parents & Staff.")}
                                            className="px-3 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow transition flex items-center gap-1 cursor-pointer"
                                        >
                                            <Bell className="h-3.5 w-3.5" /> Broadcast Notice
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => showSandboxFeedback("Campus Daily Executive Summary PDF generated and ready for download.")}
                                            className="px-3 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition cursor-pointer"
                                        >
                                            Daily Summary PDF
                                        </button>
                                    </div>
                                </div>

                                {/* 4 Live School Metric Cards */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                                        <div className="flex items-center justify-between text-slate-400">
                                            <span className="text-xs font-bold uppercase">Enrolled Students</span>
                                            <Users className="h-4 w-4 text-blue-400" />
                                        </div>
                                        <p className="text-2xl font-black text-white mt-2">2,480</p>
                                        <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 mt-1">
                                            <TrendingUp className="h-3 w-3" /> +140 New Admissions
                                        </span>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                                        <div className="flex items-center justify-between text-slate-400">
                                            <span className="text-xs font-bold uppercase">Today's Fee Collection</span>
                                            <CreditCard className="h-4 w-4 text-emerald-400" />
                                        </div>
                                        <p className="text-2xl font-black text-emerald-400 mt-2">₹3,84,500</p>
                                        <span className="text-[11px] font-bold text-slate-400 mt-1 block">
                                            Q3 Term Fee (88% Cleared)
                                        </span>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                                        <div className="flex items-center justify-between text-slate-400">
                                            <span className="text-xs font-bold uppercase">Student Attendance</span>
                                            <CheckCircle2 className="h-4 w-4 text-purple-400" />
                                        </div>
                                        <p className="text-2xl font-black text-white mt-2">98.4%</p>
                                        <span className="text-[11px] font-bold text-slate-400 mt-1 block">
                                            2,440 Present &bull; 40 on Leave
                                        </span>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                                        <div className="flex items-center justify-between text-slate-400">
                                            <span className="text-xs font-bold uppercase">Teaching Faculty</span>
                                            <Award className="h-4 w-4 text-amber-400" />
                                        </div>
                                        <p className="text-2xl font-black text-white mt-2">114 / 118</p>
                                        <span className="text-[11px] font-bold text-emerald-400 mt-1 block">
                                            All 48 Periods Assigned
                                        </span>
                                    </div>
                                </div>

                                {/* School Feeds */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                                            <span>School Fee Collections (Live Bank Synced)</span>
                                            <span className="text-emerald-400 text-[10px] font-mono">Bank Synced</span>
                                        </h4>
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                                                <div>
                                                    <p className="font-bold text-white">Aarav Sharma &bull; Class 10-A</p>
                                                    <p className="text-[10px] text-slate-400">Tuition + Science Lab Fee via Google Pay</p>
                                                </div>
                                                <span className="font-black text-emerald-400">₹14,500</span>
                                            </div>
                                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                                                <div>
                                                    <p className="font-bold text-white">Ananya Sen &bull; Class 8-B</p>
                                                    <p className="text-[10px] text-slate-400">Annual School Transport Fee via PhonePe</p>
                                                </div>
                                                <span className="font-black text-emerald-400">₹22,000</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                                            <span>Campus & Bus Safety Feed</span>
                                            <span className="text-blue-400 text-[10px] font-mono">GPS Active</span>
                                        </h4>
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                                                <Bus className="h-4 w-4 text-emerald-400 shrink-0" />
                                                <div className="flex-1">
                                                    <p className="font-bold text-white">School Bus Route #3</p>
                                                    <p className="text-[10px] text-slate-400">All 32 students safely deboarded at Main Gate</p>
                                                </div>
                                                <span className="text-[10px] text-slate-500 font-mono">08:14 AM</span>
                                            </div>
                                            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800/80">
                                                <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0" />
                                                <div className="flex-1">
                                                    <p className="font-bold text-white">Class 10 Biometric Attendance</p>
                                                    <p className="text-[10px] text-slate-400">Roll call synced & dispatched to parents on WhatsApp</p>
                                                </div>
                                                <span className="text-[10px] text-slate-500 font-mono">08:30 AM</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: TEACHER & CLASSROOM */}
                        {activeDemoTab === "teacher" && (
                            <div className="space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
                                    <div>
                                        <h3 className="text-lg font-bold text-white">Mrs. Sunita Verma &bull; Class Teacher (Grade 10-A)</h3>
                                        <p className="text-xs text-slate-400">Class 10-A &bull; Period 1: Mathematics (Trigonometry) &bull; Period 3: Physics Lab</p>
                                    </div>
                                    <button 
                                        onClick={() => setAttendanceMarked(!attendanceMarked)}
                                        className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                                            attendanceMarked ? "bg-emerald-600 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"
                                        }`}
                                    >
                                        <Check className="h-4 w-4" />
                                        {attendanceMarked ? "✓ Roll Call Locked (38/40 Present)" : "1-Click Classroom Roll Call"}
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Class 10-A Roll Call Simulation */}
                                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                                            <span>Quick Student Roll Call</span>
                                            <span className="text-emerald-400 text-[10px] font-mono">38 Present &bull; 2 Absent</span>
                                        </h4>
                                        <div className="space-y-2 text-xs">
                                            {[
                                                { roll: "01", name: "Aarav Sharma", status: "Present", color: "text-emerald-400 bg-emerald-950/50" },
                                                { roll: "02", name: "Ananya Sen", status: "Present", color: "text-emerald-400 bg-emerald-950/50" },
                                                { roll: "03", name: "Devansh Patel", status: "Absent", color: "text-rose-400 bg-rose-950/50" },
                                                { roll: "04", name: "Ishaan Reddy", status: "Present", color: "text-emerald-400 bg-emerald-950/50" }
                                            ].map((st, i) => (
                                                <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800/80">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">#{st.roll}</span>
                                                        <span className="font-bold text-white">{st.name}</span>
                                                    </div>
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border border-slate-700 ${st.color}`}>
                                                        {st.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Digital Homework Uploader */}
                                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                                        <div>
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-2 flex items-center gap-1.5">
                                                <BookOpen className="h-4 w-4" /> Broadcast Homework Assignment
                                            </h4>
                                            <p className="text-xs text-slate-400">Class 10-A Mathematics: Exercise 8.2 & 8.3 Heights & Distances</p>
                                            
                                            <div className="mt-4 p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1.5">
                                                <div className="flex justify-between text-slate-300 font-semibold">
                                                    <span>Attachment: Math_Ch8_Problems.pdf</span>
                                                    <span className="text-indigo-400">1.2 MB</span>
                                                </div>
                                                <div className="flex justify-between text-[11px] text-slate-400">
                                                    <span>Submission Due Date:</span>
                                                    <span className="text-amber-400 font-mono">Tomorrow 05:00 PM</span>
                                                </div>
                                            </div>
                                        </div>

                                        <button 
                                            type="button"
                                            onClick={() => showSandboxFeedback("Homework broadcast sent to 40 students & parents via Mobile Portal & SMS.")}
                                            className="mt-4 w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-extrabold shadow transition flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <Send className="h-3.5 w-3.5" /> Send Homework to 40 Students & Parents
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 3: CBSE & ICSE REPORT CARD STUDIO */}
                        {activeDemoTab === "report-card" && (
                            <div className="space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
                                    <div>
                                        <span className="text-xs font-bold uppercase text-purple-400">Automated CBSE Grading Engine</span>
                                        <h3 className="text-lg font-bold text-white">Student: Aarav Sharma &bull; Class 10-A (Roll #14)</h3>
                                        <p className="text-xs text-slate-400">CBSE Affiliation #213098 &bull; 8-Point Grading Scale &bull; Term-1 Examination</p>
                                    </div>
                                    <button 
                                        onClick={() => setIsReportCardModalOpen(true)}
                                        className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-extrabold shadow-lg transition flex items-center gap-2 cursor-pointer"
                                    >
                                        <Printer className="h-4 w-4" />
                                        <span>Preview Printable CBSE Marksheet PDF</span>
                                    </button>
                                </div>

                                {/* Interactive Score Slider */}
                                <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                                    <div>
                                        <div className="flex items-center justify-between text-sm font-bold text-slate-300 mb-2">
                                            <span>Adjust Mathematics Score (Max: 100 Marks):</span>
                                            <span className="text-indigo-400 font-mono text-xl">{teacherGrade} / 100</span>
                                        </div>
                                        <input 
                                            type="range" 
                                            min="40" 
                                            max="100" 
                                            value={teacherGrade} 
                                            onChange={(e) => setTeacherGrade(Number(e.target.value))}
                                            aria-label="Adjust Mathematics Score"
                                            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                        />
                                        <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
                                            <span>Pass Mark: 40</span>
                                            <span>Average: 70</span>
                                            <span>Outstanding: 91 - 100</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                                            <span className="text-[10px] text-slate-400 uppercase font-bold">CBSE Auto Grade</span>
                                            <p className="text-lg font-black text-emerald-400">
                                                {teacherGrade >= 91 ? "A1 (Grade Point 10.0)" : teacherGrade >= 81 ? "A2 (Grade Point 9.0)" : "B1 (Grade Point 8.0)"}
                                            </p>
                                        </div>
                                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl sm:col-span-2">
                                            <span className="text-[10px] text-slate-400 uppercase font-bold">Auto-Generated Teacher Report Card Remark</span>
                                            <p className="text-xs text-slate-300 italic mt-0.5">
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

                        {/* TAB 4: SCHOOL FEE COUNTER */}
                        {activeDemoTab === "finance" && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 md:col-span-2 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-bold uppercase text-emerald-400">School Accounts Desk</span>
                                                <h4 className="text-base font-bold text-white">Q3 School Tuition Fee Collection</h4>
                                            </div>
                                            <span className="text-sm font-black text-emerald-400 font-mono">₹48,20,000 / ₹52,00,000 (92.6%)</span>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                                            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-3 rounded-full" style={{ width: "92.6%" }}></div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3 text-center pt-2">
                                            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                                                <p className="text-[10px] text-slate-400 font-bold uppercase">UPI (GPay/PhonePe)</p>
                                                <p className="text-sm font-black text-white mt-0.5">₹34.5 Lakhs</p>
                                            </div>
                                            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                                                <p className="text-[10px] text-slate-400 font-bold uppercase">NetBanking/Card</p>
                                                <p className="text-sm font-black text-white mt-0.5">₹11.2 Lakhs</p>
                                            </div>
                                            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                                                <p className="text-[10px] text-slate-400 font-bold uppercase">Cash at Counter</p>
                                                <p className="text-sm font-black text-white mt-0.5">₹2.5 Lakhs</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* WhatsApp Fee Broadcast Simulation */}
                                    <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                                        <div>
                                            <span className="text-xs font-bold uppercase text-indigo-400">Instant WhatsApp Automation</span>
                                            <h4 className="text-sm font-bold text-white mt-1">Send 1-Click Fee Reminders</h4>
                                            <p className="text-xs text-slate-400 mt-2 text-justify leading-relaxed">
                                                Dispatches personalized fee payment links with fee breakdown directly to 32 pending parents on WhatsApp.
                                            </p>
                                        </div>

                                        <div className="mt-4">
                                            {whatsAppSimulated ? (
                                                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center animate-pulse">
                                                    ✓ 32 WhatsApp Fee Payment Links Delivered!
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={triggerWhatsAppSimulation}
                                                    className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-extrabold shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
                                                >
                                                    <Send className="h-4 w-4" />
                                                    Broadcast Dues on WhatsApp
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 5: SCHOOL BUS GPS */}
                        {activeDemoTab === "transport" && (
                            <div className="space-y-6">
                                <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                                        <div>
                                            <span className="text-xs font-bold uppercase text-amber-400">School Bus Fleet Safety</span>
                                            <h4 className="text-base font-bold text-white">School Bus #4 &bull; Morning Route: South Extension to School Campus</h4>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full font-mono font-bold">
                                                Speed: 36 km/h &bull; Moving
                                            </span>
                                        </div>
                                    </div>

                                    {/* Route Timeline */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                                            <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
                                                <CheckCircle2 className="h-4 w-4" /> Stop 1: Green Park Metro
                                            </div>
                                            <p className="text-slate-400 text-[11px]">Departed on schedule at 07:45 AM</p>
                                            <p className="text-slate-500 text-[10px] mt-1 font-mono">12 Students Boarded (RFID Verified)</p>
                                        </div>

                                        <div className="p-3.5 rounded-xl bg-slate-900 border-2 border-amber-500/60 relative">
                                            <span className="absolute -top-2.5 right-3 bg-amber-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                                                Next Stop (2 Mins)
                                            </span>
                                            <div className="flex items-center gap-2 text-amber-400 font-bold mb-1">
                                                <Bus className="h-4 w-4 animate-bounce" /> Stop 2: Sector 14 Gate
                                            </div>
                                            <p className="text-slate-400 text-[11px]">Approaching &bull; 8 Parents Alerted via SMS</p>
                                            <p className="text-slate-500 text-[10px] mt-1 font-mono">Est: 08:02 AM</p>
                                        </div>

                                        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                                            <div className="flex items-center gap-2 text-slate-400 font-bold mb-1">
                                                <MapPin className="h-4 w-4 text-slate-500" /> Stop 3: School Main Gate
                                            </div>
                                            <p className="text-slate-400 text-[11px]">Final Drop &bull; Expected at 08:15 AM</p>
                                            <p className="text-slate-500 text-[10px] mt-1 font-mono">Total on board: 28 Students</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 6: PARENT & STUDENT APP */}
                        {activeDemoTab === "parent" && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Student Card */}
                                    <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                                        <div className="text-center">
                                            <div className="h-16 w-16 mx-auto rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-0.5">
                                                <img className="h-full w-full rounded-full object-cover" src={studentImg} alt="Aarav Sharma - Student" loading="lazy" decoding="async" />
                                            </div>
                                            <h4 className="mt-3 text-base font-bold text-white">Aarav Sharma</h4>
                                            <p className="text-xs text-slate-400 font-medium">Class 10-A &bull; Roll #14 &bull; Student ID #DPS-9042</p>
                                            
                                            <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                                                <span>Rank #2 in Class 10</span>
                                            </div>
                                        </div>

                                        <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2 text-xs">
                                            <div className="flex justify-between text-slate-400">
                                                <span>School Attendance</span>
                                                <span className="font-bold text-white">96.8%</span>
                                            </div>
                                            <div className="flex justify-between text-slate-400">
                                                <span>Term-1 Result Score</span>
                                                <span className="font-bold text-emerald-400">94.6% (Distinction)</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Parent Quick Action Preview */}
                                    <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 md:col-span-2 space-y-4">
                                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                                <Smartphone className="h-4 w-4 text-indigo-400" />
                                                <span>Parent Mobile Dashboard</span>
                                            </h4>
                                            <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                                                Daily Alerts Active
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-400">School Tuition Fee Due</span>
                                                    <span className="text-xs text-amber-400 font-bold">Due in 5 Days</span>
                                                </div>
                                                <p className="text-xl font-black text-white mt-1">₹14,500</p>
                                                <button 
                                                    type="button"
                                                    onClick={() => showSandboxFeedback("UPI Checkout initialized for Google Pay, PhonePe, and Paytm (₹14,500).")}
                                                    className="mt-3 w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-lg text-xs font-extrabold shadow transition cursor-pointer"
                                                >
                                                    Pay 1-Click via UPI
                                                </button>
                                            </div>

                                            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-400">School Bus Status</span>
                                                    <span className="text-xs text-emerald-400 font-bold">On Route</span>
                                                </div>
                                                <p className="text-base font-black text-white mt-1">ETA: 4 Mins to Your Stop</p>
                                                <p className="text-[11px] text-slate-400 mt-1">Stop #3: Green Valley Main Gate</p>
                                                <div className="mt-3 flex items-center gap-2 text-xs text-indigo-400 font-semibold">
                                                    <MapPin className="h-3.5 w-3.5" /> Driver: Mr. R. Pal (+91 98XXX-XXXXX)
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </section>

            {/* School ROI & Time Savings Calculator */}
            <section id="roi-calculator" className="py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-4 py-1.5 rounded-full">
                        School Operational Savings
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Calculate Your School's Time & Fee Gains
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Select your school's total student strength and average annual tuition fee to see calculated savings.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Left: Sliders */}
                    <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-slate-950/60 border border-slate-800 space-y-8">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <label htmlFor="roi-student-count" className="text-sm font-bold text-slate-200">Total Enrolled School Students</label>
                                <span className="text-xl font-black text-indigo-400 font-mono">{studentCount.toLocaleString()} Students</span>
                            </div>
                            <input 
                                id="roi-student-count"
                                type="range" 
                                min="100" 
                                max="4000" 
                                step="50"
                                value={studentCount} 
                                onChange={(e) => setStudentCount(Number(e.target.value))}
                                className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                            <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                                <span>100</span>
                                <span>2,000</span>
                                <span>4,000+ Students</span>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <label htmlFor="roi-annual-fee" className="text-sm font-bold text-slate-200">Average Annual Tuition Fee per Student</label>
                                <span className="text-xl font-black text-emerald-400 font-mono">₹{avgAnnualFee.toLocaleString()} / year</span>
                            </div>
                            <input 
                                id="roi-annual-fee"
                                type="range" 
                                min="12000" 
                                max="150000" 
                                step="2000"
                                value={avgAnnualFee} 
                                onChange={(e) => setAvgAnnualFee(Number(e.target.value))}
                                className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                            />
                            <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                                <span>₹12,000</span>
                                <span>₹75,000</span>
                                <span>₹1,50,000</span>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 text-xs text-slate-400 space-y-1.5">
                            <p className="font-bold text-slate-200">💡 How this is calculated:</p>
                            <p className="text-justify leading-relaxed">Based on verified historical data across 150+ schools eliminating unpaid fee defaults through automated WhatsApp reminders, saving paper printing costs, and speeding up teacher grading.</p>
                        </div>
                    </div>

                    {/* Right: Calculated Impact Card */}
                    <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/30 shadow-2xl relative">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Total School Annual Savings</span>
                        
                        <div className="mt-4 pb-6 border-b border-slate-800">
                            <p className="text-xs text-slate-400">Calculated Annual Operational Value</p>
                            <p className="text-4xl sm:text-5xl font-black text-white mt-1">
                                ₹{netAnnualValue.toLocaleString()}
                                <span className="text-xs text-emerald-400 font-bold ml-2 font-mono">/ Year</span>
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                                <Clock className="h-5 w-5 text-indigo-400 mb-2" />
                                <p className="text-xl font-black text-white">{hoursSavedPerWeek} hrs</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">Teacher Admin & Grading Hours Saved / Wk</p>
                            </div>

                            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                                <CreditCard className="h-5 w-5 text-emerald-400 mb-2" />
                                <p className="text-xl font-black text-emerald-400">₹{(feeRecoveryBoost / 100000).toFixed(1)} L</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">Zero-Default Fee Recovery / Yr</p>
                            </div>

                            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                                <FileText className="h-5 w-5 text-purple-400 mb-2" />
                                <p className="text-xl font-black text-purple-400">₹{(paperlessSavings / 1000).toFixed(0)}k</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">Paper & School Diary Print Savings</p>
                            </div>
                        </div>

                        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
                            <Link
                                to="/register-school"
                                className="w-full sm:w-auto flex-1 text-center py-3.5 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white rounded-xl text-sm font-bold shadow-lg transition"
                            >
                                Register Your School Now
                            </Link>
                            <button
                                onClick={() => setIsDemoModalOpen(true)}
                                className="w-full sm:w-auto px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold rounded-xl transition cursor-pointer"
                            >
                                Book Demo Call
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* School Modular Feature Suite Bento Grid */}
            <section id="features" className="py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/80 border border-indigo-500/30 px-4 py-1.5 rounded-full">
                        Complete School ERP Suite
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Everything Your School Campus Needs
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Engineered specifically for CBSE, ICSE, and State Board schools, private academies, and multi-campus trusts.
                    </p>

                    {/* School Filter Tabs */}
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                        {[
                            { key: "all", label: "All School Modules" },
                            { key: "academics", label: "Admissions & Academics" },
                            { key: "finance", label: "Tuition Fees & Invoicing" },
                            { key: "mobile", label: "Parent Mobile App" },
                            { key: "transport", label: "School Bus GPS" },
                            { key: "communication", label: "Attendance & Notices" }
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setFeatureFilter(tab.key)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                                    featureFilter === tab.key 
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" 
                                        : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredFeatures.map((f) => {
                        const Icon = f.icon;
                        return (
                            <div 
                                key={f.id}
                                className="group p-6 sm:p-8 rounded-3xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 hover:shadow-2xl hover:shadow-indigo-950/40 transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <h3 className="mt-6 text-xl font-extrabold text-white group-hover:text-indigo-300 transition-colors">
                                        {f.title}
                                    </h3>
                                    <p className="mt-3 text-slate-400 text-xs sm:text-sm leading-relaxed text-justify">
                                        {f.desc}
                                    </p>
                                </div>

                                <div className="mt-6 pt-5 border-t border-slate-800/80">
                                    <div className="grid grid-cols-2 gap-2">
                                        {f.highlights.map((h, i) => (
                                            <span key={i} className="text-[11px] text-slate-300 flex items-center gap-1.5 font-medium">
                                                <Check className="h-3 w-3 text-emerald-400 shrink-0" />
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

            {/* Nexora School ERP vs Old Offline Software Comparison */}
            <section className="py-24 px-4 sm:px-6 max-w-6xl mx-auto border-t border-slate-800">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/80 border border-indigo-500/30 px-4 py-1.5 rounded-full">
                        School Technology Upgrade
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Nexora School ERP vs. Old Desktop Software
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Why modern schools retired offline computers and paper registers for Nexora Cloud ERP.
                    </p>
                </div>

                <div className="rounded-3xl border border-slate-800 bg-slate-950/60 overflow-hidden shadow-2xl">
                    <div className="grid grid-cols-12 bg-slate-900/90 border-b border-slate-800 p-4 sm:p-5 text-xs font-bold uppercase text-slate-400 tracking-wider">
                        <div className="col-span-5 sm:col-span-4">School Operation</div>
                        <div className="col-span-4 sm:col-span-4 text-center text-indigo-400 flex items-center justify-center gap-1">
                            <Sparkles className="h-3.5 w-3.5" /> Nexora School Cloud
                        </div>
                        <div className="col-span-3 sm:col-span-4 text-center text-slate-500">Old Desktop Software</div>
                    </div>

                    <div className="divide-y divide-slate-800/80 text-xs sm:text-sm">
                        {[
                            {
                                feature: "School Data Access on Mobile & Web",
                                nexora: "100% Cloud, Accessible anytime on mobile & laptop",
                                old: "Tied to a single desktop in school office"
                            },
                            {
                                feature: "Tuition Fee Collection & Invoicing",
                                nexora: "Automated WhatsApp payment links & instant UPI",
                                old: "Manual counter cash queues & handwritten receipts"
                            },
                            {
                                feature: "CBSE/ICSE Marksheets & Report Cards",
                                nexora: "1-Click automated generation in 3 seconds",
                                old: "Weeks of manual Excel calculations & error risks"
                            },
                            {
                                feature: "School Bus GPS & Safety Tracking",
                                nexora: "Real-time moving map with parent ETA alerts",
                                old: "Parents make panicked phone calls to school drivers"
                            },
                            {
                                feature: "Daily Student Attendance Alerts",
                                nexora: "Instant SMS/WhatsApp notification to parents",
                                old: "Paper registers with zero real-time parent updates"
                            },
                            {
                                feature: "School Records Security & Backups",
                                nexora: "AES-256 Cloud Encryption with daily auto-backup",
                                old: "Risk of complete data loss if office computer crashes"
                            }
                        ].map((row, idx) => (
                            <div key={idx} className="grid grid-cols-12 p-4 sm:p-5 items-center hover:bg-slate-900/40 transition">
                                <div className="col-span-5 sm:col-span-4 font-bold text-white pr-2">
                                    {row.feature}
                                </div>
                                <div className="col-span-4 sm:col-span-4 text-center text-emerald-400 font-semibold px-2 flex items-center justify-center gap-1.5">
                                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                                    <span className="hidden sm:inline">{row.nexora}</span>
                                    <span className="sm:hidden">✓ Supported</span>
                                </div>
                                <div className="col-span-3 sm:col-span-4 text-center text-slate-400 px-2 flex items-center justify-center gap-1.5">
                                    <X className="h-4 w-4 shrink-0 text-rose-500" />
                                    <span className="hidden sm:inline">{row.old}</span>
                                    <span className="sm:hidden">✕ Limited</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* School Stakeholders Solutions Section */}
            <section id="solutions" className="py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/80 border border-indigo-500/30 px-4 py-1.5 rounded-full">
                        Built for Schools
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Designed for Every School Stakeholder
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Dedicated workflows for school principals, class teachers, parents, and school trustees.
                    </p>

                    {/* School Role Tabs - Responsive Flex */}
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800 max-w-full">
                        {roleTabs.map((role) => (
                            <button
                                key={role.key}
                                type="button"
                                onClick={() => setSelectedRoleTab(role.key)}
                                className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                                    selectedRoleTab === role.key 
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" 
                                        : "text-slate-400 hover:text-white hover:bg-slate-900/60"
                                }`}
                            >
                                {role.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* School Role Display Card */}
                <div className="p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl bg-slate-950/60 border border-slate-800 shadow-2xl">
                    {selectedRoleTab === "principals" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider">Campus Leadership</span>
                                <h3 className="text-2xl sm:text-3xl font-black text-white mt-2">
                                    360° Academic Supervision & Administration
                                </h3>
                                <p className="mt-4 text-slate-300 text-sm leading-relaxed text-justify">
                                    Ensure that all classrooms are staffed, syllabi are completed on time, and parent inquiries are addressed within minutes. Access instant reports on class performance averages and school staff attendance.
                                </p>
                                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Automated master school timetable conflict solver
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Real-time teacher substitute manager
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Instant CBSE/ICSE marksheet verification & approval
                                    </li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                    <span className="text-xs font-bold text-slate-300">Principal Daily Control</span>
                                    <span className="text-xs text-blue-400 font-mono">100% On Time</span>
                                </div>
                                <div className="mt-4 space-y-3 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Total Student Attendance:</span>
                                        <span className="font-bold text-white">98.4% (2,440 Present)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Timetable Coverage:</span>
                                        <span className="font-bold text-emerald-400">48 / 48 Periods Assigned</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Open Parent Grievances:</span>
                                        <span className="font-bold text-indigo-400">0 Pending (All Resolved)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedRoleTab === "teachers" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider">Faculty Experience</span>
                                <h3 className="text-2xl sm:text-3xl font-black text-white mt-2">
                                    Save 8+ Hours Weekly on School Registers & Marks Entry
                                </h3>
                                <p className="mt-4 text-slate-300 text-sm leading-relaxed text-justify">
                                    Say goodbye to manual paper attendance registers and repetitive calculation of marks. Record daily classroom attendance in 30 seconds, assign digital homework, and broadcast lesson notes with ease.
                                </p>
                                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 1-Click attendance roll call with instant save
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> AI-assisted student report card remark suggestions
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Digital homework uploads with submission deadlines
                                    </li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                    <span className="text-xs font-bold text-slate-300">Teacher Digital Dashboard</span>
                                    <span className="text-xs text-purple-400 font-mono">Synced</span>
                                </div>
                                <div className="mt-4 space-y-3 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Class 10-A Lesson Plan:</span>
                                        <span className="font-bold text-white">Ch 7: Coordinate Geometry (85% completed)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Homework Submissions:</span>
                                        <span className="font-bold text-emerald-400">38 / 40 Received Online</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Grading Time Saved:</span>
                                        <span className="font-bold text-indigo-400">6.5 hrs this week</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedRoleTab === "parents" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider">Parent Transparency</span>
                                <h3 className="text-2xl sm:text-3xl font-black text-white mt-2">
                                    Complete Child Updates Directly on Your Phone
                                </h3>
                                <p className="mt-4 text-slate-300 text-sm leading-relaxed text-justify">
                                    School parents enjoy real-time updates regarding their child's daily attendance, school fee receipts, bus GPS tracking, homework assignments, and teacher messages from a sleek mobile web portal.
                                </p>
                                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Instant school fee payment via UPI, Google Pay & Cards
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Live school bus GPS tracking with 5-minute ETA alerts
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Digital student leave applications with 1-click teacher approval
                                    </li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                    <span className="text-xs font-bold text-slate-300">Parent Mobile App</span>
                                    <span className="text-xs text-emerald-400 font-mono">Live</span>
                                </div>
                                <div className="mt-4 space-y-3 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Child's Attendance Today:</span>
                                        <span className="font-bold text-emerald-400">✓ Present (School Entry 07:55 AM)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Term 1 Report Card:</span>
                                        <span className="font-bold text-white">94.6% (Rank #2 in Class 10-A)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">School Bus Arrival Alert:</span>
                                        <span className="font-bold text-indigo-400">4 Mins Away from Home Stop</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedRoleTab === "trustees" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider">School Management & Trustees</span>
                                <h3 className="text-2xl sm:text-3xl font-black text-white mt-2">
                                    Multi-Campus School Oversight & Revenue Auditing
                                </h3>
                                <p className="mt-4 text-slate-300 text-sm leading-relaxed text-justify">
                                    Maintain complete financial and academic transparency across all school branches without waiting for manual accounting files. Track daily fee collections, admission funnels, and staff payroll from your phone.
                                </p>
                                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Multi-branch school fee collection balance sheet
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Granular school staff role permissions & audit logs
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Custom school branding and domain binding
                                    </li>
                                </ul>
                            </div>
                            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                    <span className="text-xs font-bold text-slate-300">Trustee Board Executive Dashboard</span>
                                    <span className="text-xs text-emerald-400 font-mono">Q3 Session</span>
                                </div>
                                <div className="mt-4 space-y-3 text-xs">
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Total 3-Campus School Revenue:</span>
                                        <span className="font-bold text-emerald-400">₹1,42,80,000 (94% collected)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">New Admission Enquiries:</span>
                                        <span className="font-bold text-white">480 Applications (82% conversion)</span>
                                    </div>
                                    <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                                        <span className="text-slate-400">Teacher Retention Rate:</span>
                                        <span className="font-bold text-indigo-400">97.2%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* School Pricing Plans */}
            <section id="pricing" className="py-24 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-4 py-1.5 rounded-full">
                        Transparent School Plans
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Simple, Predictable School Pricing
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Choose the right plan for your school size. Includes free data migration from Excel and dedicated staff onboarding.
                    </p>

                    {/* Monthly vs Yearly Switcher */}
                    <div className="mt-8 inline-flex items-center gap-3 bg-slate-950 border border-slate-800 p-1.5 rounded-2xl">
                        <button
                            onClick={() => setBillingCycle("monthly")}
                            className={`px-4 sm:px-5 py-2 text-xs font-extrabold rounded-xl transition cursor-pointer ${
                                billingCycle === "monthly"
                                    ? "bg-indigo-600 text-white shadow-md"
                                    : "text-slate-400 hover:text-white"
                            }`}
                        >
                            Monthly Billing
                        </button>
                        <button
                            onClick={() => setBillingCycle("yearly")}
                            className={`flex items-center gap-2 px-4 sm:px-5 py-2 text-xs font-extrabold rounded-xl transition cursor-pointer ${
                                billingCycle === "yearly"
                                    ? "bg-indigo-600 text-white shadow-md"
                                    : "text-slate-400 hover:text-white"
                            }`}
                        >
                            Yearly Billing
                            <span className="text-[10px] font-black text-emerald-300 bg-emerald-950 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                                SAVE 20%
                            </span>
                        </button>
                    </div>
                </div>

                {/* 3 School Pricing Cards - Responsive for Mobile & Tablet */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
                    {/* Trial Plan */}
                    <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-950/60 border border-blue-500/30 px-3 py-1 rounded-full">
                                Free School Pilot
                            </span>
                            <h3 className="mt-4 text-2xl font-black text-white">Free Trial</h3>
                            <p className="mt-2 text-slate-400 text-xs">Test the complete school system with your teachers & staff.</p>
                            
                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-4xl sm:text-5xl font-black text-white">₹0</span>
                                <span className="text-slate-400 text-xs font-bold">/ 14 Days</span>
                            </div>

                            <ul className="mt-8 space-y-3.5 text-xs sm:text-sm text-slate-300">
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-blue-400 shrink-0" /> Full School Modules Access
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-blue-400 shrink-0" /> Up to 50 Active Students
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-blue-400 shrink-0" /> Timetable & Exam Marksheets
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-blue-400 shrink-0" /> Standard Email & Phone Support
                                </li>
                            </ul>
                        </div>

                        <Link
                            to="/register-school"
                            className="mt-8 block w-full rounded-2xl bg-slate-800 hover:bg-slate-700 text-center py-3.5 text-xs sm:text-sm font-bold text-white transition"
                        >
                            Start Free School Trial
                        </Link>
                    </div>

                    {/* Standard School Plan */}
                    <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-indigo-950/90 via-slate-900 to-slate-950 border-2 border-indigo-500 flex flex-col justify-between relative shadow-2xl shadow-indigo-950/80 lg:hover:scale-[1.02] transition duration-300">
                        <div className="absolute top-0 right-8 -translate-y-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-1 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">
                            Most Popular for Schools
                        </div>
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 bg-indigo-950 border border-indigo-500/40 px-3 py-1 rounded-full">
                                Standard School
                            </span>
                            <h3 className="mt-4 text-2xl font-black text-white">Standard Plan</h3>
                            <p className="mt-2 text-slate-300 text-xs">Perfect for single-campus private schools & academies.</p>
                            
                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-4xl sm:text-5xl font-black text-white">
                                    {billingCycle === "monthly" ? "₹4,999" : "₹3,999"}
                                </span>
                                <span className="text-slate-400 text-xs font-bold">/ month</span>
                            </div>
                            {billingCycle === "yearly" && (
                                <p className="text-[11px] text-emerald-400 font-bold mt-1 font-mono">Billed annually (Save ₹12,000/yr)</p>
                            )}

                            <ul className="mt-8 space-y-3.5 text-xs sm:text-sm text-slate-200">
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-emerald-400 shrink-0" /> Up to 500 Active Students
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-emerald-400 shrink-0" /> Custom School Subdomain (<code className="font-mono text-indigo-300 text-[11px]">school.nexora.app</code>)
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-emerald-400 shrink-0" /> Online Tuition Fee Gateway (UPI/GPay)
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-emerald-400 shrink-0" /> Automated WhatsApp Fee Dues Reminders
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-emerald-400 shrink-0" /> 24/7 Priority Support & Onboarding
                                </li>
                            </ul>
                        </div>

                        <Link
                            to="/register-school"
                            className="mt-8 block w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-blue-600 to-purple-600 hover:from-indigo-600 hover:to-blue-700 text-center py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-xl shadow-indigo-600/30 transition"
                        >
                            Register Standard School
                        </Link>
                    </div>

                    {/* Premium Enterprise School Plan */}
                    <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-950/60 border border-purple-500/30 px-3 py-1 rounded-full">
                                Institutional / Multi-Branch
                            </span>
                            <h3 className="mt-4 text-2xl font-black text-white">Premium Plan</h3>
                            <p className="mt-2 text-slate-400 text-xs">For large schools & multi-branch education trusts.</p>
                            
                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-4xl sm:text-5xl font-black text-white">
                                    {billingCycle === "monthly" ? "₹9,999" : "₹7,999"}
                                </span>
                                <span className="text-slate-400 text-xs font-bold">/ month</span>
                            </div>
                            {billingCycle === "yearly" && (
                                <p className="text-[11px] text-emerald-400 font-bold mt-1 font-mono">Billed annually (Save ₹24,000/yr)</p>
                            )}

                            <ul className="mt-8 space-y-3.5 text-xs sm:text-sm text-slate-300">
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-purple-400 shrink-0" /> Unlimited Students & Teachers
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-purple-400 shrink-0" /> Custom School Domain (<code className="font-mono text-purple-300 text-[11px]">portal.yourschool.edu</code>)
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-purple-400 shrink-0" /> Live School Bus GPS Fleet Tracking
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-purple-400 shrink-0" /> Multi-Branch Consolidated School Audit Hub
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <Check className="h-4 w-4 text-purple-400 shrink-0" /> Dedicated Key Account Success Manager
                                </li>
                            </ul>
                        </div>

                        <Link
                            to="/register-school"
                            className="mt-8 block w-full rounded-2xl bg-slate-800 hover:bg-slate-700 text-center py-3.5 text-xs sm:text-sm font-bold text-white transition"
                        >
                            Get Premium School Plan
                        </Link>
                    </div>
                </div>
            </section>

            {/* School Testimonials Carousel */}
            <section id="testimonials" className="py-24 px-4 sm:px-6 max-w-5xl mx-auto border-t border-slate-800">
                <div className="text-center mb-16">
                    <span className="text-xs font-bold uppercase tracking-widest text-pink-400 bg-pink-950/80 border border-pink-500/30 px-4 py-1.5 rounded-full">
                        School Reviews
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Trusted by 150+ Leading Principals & Teachers
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Real feedback from school educators who transformed their campus management with Nexora.
                    </p>
                </div>

                {/* Testimonial Active Slide Card */}
                <div className="p-8 sm:p-12 rounded-3xl bg-slate-950/70 border border-slate-800 relative shadow-2xl">
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
                        <div className="flex items-center gap-1 text-amber-400">
                            {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                                <Star key={i} className="h-4 w-4 fill-current" />
                            ))}
                        </div>
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/30 px-3 py-1 rounded-full font-mono">
                            {testimonials[activeTestimonial].stats}
                        </span>
                    </div>

                    <p className="text-base sm:text-xl font-medium text-slate-200 leading-relaxed italic text-justify">
                        "{testimonials[activeTestimonial].quote}"
                    </p>

                    <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                            <img 
                                src={testimonials[activeTestimonial].avatar} 
                                alt={testimonials[activeTestimonial].author}
                                loading="lazy"
                                decoding="async"
                                className="h-12 w-12 rounded-full object-cover ring-2 ring-indigo-500" 
                            />
                            <div>
                                <h4 className="text-base font-black text-white">{testimonials[activeTestimonial].author}</h4>
                                <p className="text-xs text-slate-400">{testimonials[activeTestimonial].role} &bull; {testimonials[activeTestimonial].school}</p>
                            </div>
                        </div>

                        {/* Navigation Arrows */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                                className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                                aria-label="Previous Testimonial"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                                className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                                aria-label="Next Testimonial"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Dot Indicators */}
                <div className="flex items-center justify-center gap-2 mt-8">
                    {testimonials.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setActiveTestimonial(idx)}
                            className={`h-2.5 rounded-full transition-all cursor-pointer ${
                                activeTestimonial === idx ? "w-8 bg-indigo-500" : "w-2.5 bg-slate-800 hover:bg-slate-700"
                            }`}
                            aria-label={`Go to slide ${idx + 1}`}
                        />
                    ))}
                </div>
            </section>

            {/* School FAQs Accordion with Search */}
            <section id="faq" className="py-24 px-4 sm:px-6 max-w-4xl mx-auto border-t border-slate-800">
                <div className="text-center mb-12">
                    <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-4 py-1.5 rounded-full">
                        School Queries
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-5 text-white">
                        Frequently Asked Questions
                    </h2>
                    <p className="mt-4 text-slate-300 text-sm sm:text-base text-justify [text-align-last:center] leading-relaxed">
                        Everything you need to know about implementing Nexora School ERP in your school.
                    </p>
                </div>

                {/* Search Bar & Category Filters */}
                <div className="space-y-4 mb-8">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input 
                            type="text"
                            placeholder="Search school questions (e.g. data migration, report cards, fees, bus GPS)..."
                            value={faqSearch}
                            onChange={(e) => setFaqSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-2xl text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {[
                            { key: "all", label: "All Questions" },
                            { key: "setup", label: "Student Data Migration" },
                            { key: "features", label: "Report Cards & Fees" },
                            { key: "security", label: "School Data Security" },
                            { key: "pricing", label: "School Pricing & Trial" }
                        ].map((cat) => (
                            <button
                                key={cat.key}
                                onClick={() => setFaqCategory(cat.key)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                    faqCategory === cat.key
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                                }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* FAQ List */}
                <div className="space-y-3">
                    {filteredFaqs.length === 0 ? (
                        <p className="text-center py-8 text-slate-500 text-xs sm:text-sm">No matching school questions found.</p>
                    ) : (
                        filteredFaqs.map((faq, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div
                                    key={idx}
                                    className="rounded-2xl border border-slate-800 bg-slate-950/50 hover:border-slate-700 transition overflow-hidden shadow-sm"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                        className="w-full px-6 py-4.5 flex items-center justify-between text-left font-bold text-xs sm:text-sm text-slate-200 hover:text-white cursor-pointer gap-4"
                                    >
                                        <span>{faq.q}</span>
                                        <ChevronDown
                                            className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                                                isOpen ? "rotate-180 text-indigo-400" : ""
                                            }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="px-6 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3 text-justify">
                                            {faq.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </section>

            {/* School CTA Banner */}
            <section className="relative py-20 px-4 sm:px-6 max-w-6xl mx-auto mb-24">
                <div className="relative rounded-3xl overflow-hidden p-8 sm:p-16 text-center border border-indigo-500/40 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 shadow-2xl">
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>

                    <div className="relative z-10 max-w-3xl mx-auto">
                        <span className="text-xs font-bold uppercase tracking-widest text-indigo-300 bg-indigo-900/60 border border-indigo-400/30 px-4 py-1 rounded-full">
                            Modernize Your School
                        </span>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mt-5">
                            Ready to Transform Your School into a Smart Campus?
                        </h2>
                        <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto text-justify [text-align-last:center]">
                            Join 150+ forward-thinking schools. Activate your free 14-day full access school trial in under 5 minutes. No credit card required.
                        </p>

                        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                            <Link
                                to="/register-school"
                                className="px-8 py-4 text-sm sm:text-base font-extrabold text-white rounded-2xl bg-gradient-to-r from-indigo-500 via-blue-600 to-purple-600 hover:from-indigo-600 hover:to-blue-700 shadow-2xl shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
                            >
                                Register Your School (Free Trial)
                            </Link>
                            <button
                                onClick={() => setIsDemoModalOpen(true)}
                                className="px-8 py-4 text-sm sm:text-base font-bold text-slate-200 hover:text-white rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
                            >
                                Schedule 1-on-1 Guided Demo
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* School SaaS Footer */}
            <footer className="border-t border-slate-800 bg-slate-950 py-16 px-4 sm:px-6 text-slate-400 text-xs">
                <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                    <div className="space-y-4">
                        <div className="inline-flex items-center bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-sm">
                            <img 
                                src={logoImg} 
                                alt="Nexora Lab Technologies" 
                                loading="lazy"
                                decoding="async"
                                className="h-8 sm:h-9 w-auto object-contain" 
                            />
                        </div>
                        <p className="leading-relaxed text-slate-400 text-xs max-w-sm text-justify">
                            <span className="text-white font-extrabold block mb-1 text-sm tracking-tight text-left">Nexora Lab Technologies</span>
                            Powering next-generation digital schools and educational academies globally with secure, high-performance cloud ERP solutions.
                        </p>
                    </div>

                    <div>
                        <p className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-4">Core School Modules</p>
                        <ul className="space-y-2.5 font-medium text-xs">
                            <li><a href="#features" className="hover:text-white transition">Student Admissions & Enrollment</a></li>
                            <li><a href="#features" className="hover:text-white transition">Timetable & Lesson Plans</a></li>
                            <li><a href="#features" className="hover:text-white transition">CBSE/ICSE Exam Report Cards</a></li>
                            <li><a href="#features" className="hover:text-white transition">School Tuition Fee & WhatsApp UPI</a></li>
                            <li><a href="#features" className="hover:text-white transition">Live School Bus GPS Tracking</a></li>
                            <li><a href="#features" className="hover:text-white transition">Parent & Student Mobile App</a></li>
                        </ul>
                    </div>

                    <div>
                        <p className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-4">School Security & Compliance</p>
                        <ul className="space-y-2.5 font-medium text-xs">
                            <li className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-400" /> AES-256 Encrypted School DB</li>
                            <li className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-blue-400" /> ISO 27001 Certified Host</li>
                            <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-indigo-400" /> 99.99% Server SLA Guarantee</li>
                            <li className="flex items-center gap-1.5"><HelpCircle className="h-3.5 w-3.5 text-purple-400" /> 24/7 Dedicated Support for Schools</li>
                        </ul>
                    </div>

                    <div>
                        <p className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-4">Contact School Support</p>
                        <p className="leading-relaxed text-slate-400 text-xs">
                            support@nexoralabs.com<br />
                            +91 (011) 4920-8000<br />
                            Nexora Towers, New Delhi, India
                        </p>
                        <div className="mt-4 flex items-center gap-3">
                            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-bold">
                                School Portal Sign In &rarr;
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-800/80 pt-8 flex flex-col sm:flex-row items-center justify-between text-center gap-4 text-[11px]">
                    <p>&copy; {new Date().getFullYear()} Nexora Lab Technologies. All rights reserved.</p>
                    <p className="text-slate-400 font-bold uppercase tracking-wider">
                        Next-Gen School Management Cloud Platform
                    </p>
                </div>
                </div>
            </footer>
            </div>

            {/* ========================================================================= */}
            {/* OFFICIAL CBSE REPORT CARD PREVIEW MODAL */}
            {/* ========================================================================= */}
            {isReportCardModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="cbse-modal-title"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsReportCardModalOpen(false);
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto print:static print:bg-white print:p-0 print:overflow-visible"
                >
                    <div className="relative w-full max-w-3xl my-6 sm:my-8 max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white text-slate-900 border border-slate-300 shadow-2xl p-4 sm:p-8 md:p-10 print:my-0 print:max-h-none print:border-0 print:shadow-none print:p-0 print:overflow-visible">
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => setIsReportCardModalOpen(false)}
                            aria-label="Close Report Card Preview"
                            className="print:hidden absolute top-4 right-4 sm:top-5 sm:right-5 p-2 text-slate-500 hover:text-slate-900 rounded-full bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        {/* Top Action Bar */}
                        <div className="print:hidden flex items-center justify-between border-b border-slate-200 pb-4 mb-6 pr-10 sm:pr-0 flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                                <Award className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 shrink-0" />
                                <div>
                                    <h3 id="cbse-modal-title" className="text-sm sm:text-base font-black text-slate-900">Official CBSE Report Card Generator</h3>
                                    <p className="text-[11px] sm:text-xs text-slate-500">Live Preview &bull; CBSE Standards &bull; 2026-27</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"
                            >
                                <Printer className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Print / Save PDF
                            </button>
                        </div>

                        {/* Actual Printable Report Card Document */}
                        <div className="border-2 sm:border-4 border-indigo-900/80 p-3.5 sm:p-6 rounded-2xl bg-amber-50/20 text-slate-800 font-serif">
                            {/* School Header */}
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

                            {/* Student Profile Info */}
                            <div className="my-4 sm:my-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs font-sans">
                                <div>
                                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Student Name</span>
                                    <span className="font-black text-slate-900 text-xs sm:text-sm">Aarav Sharma</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Class & Section</span>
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

                            {/* Scholastic Marks Table */}
                            <div className="border border-slate-300 rounded-xl overflow-x-auto font-sans text-xs mb-4">
                                <table className="w-full min-w-[500px] text-left">
                                    <thead className="bg-indigo-950 text-white text-[11px] uppercase tracking-wider">
                                        <tr>
                                            <th className="p-2.5">Subject Code & Name</th>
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
                                            <td className="p-2.5 font-bold">184 - English Language & Literature</td>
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
                                            <td className="p-2.5 font-bold">417 - Artificial Intelligence & Coding</td>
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

                            {/* Co-Scholastic & Remarks */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans mb-4">
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                    <span className="font-bold text-slate-700 block uppercase text-[10px]">Co-Scholastic Activities (3-Point Scale)</span>
                                    <div className="mt-1 space-y-1 text-slate-600">
                                        <p>&bull; Work Education / Social Service: <strong className="text-slate-900">A (Outstanding)</strong></p>
                                        <p>&bull; Art Education: <strong className="text-slate-900">A (Outstanding)</strong></p>
                                        <p>&bull; Health & Physical Education: <strong className="text-slate-900">A (Outstanding)</strong></p>
                                    </div>
                                </div>
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                    <span className="font-bold text-slate-700 block uppercase text-[10px]">Attendance & Overall Result</span>
                                    <div className="mt-1 space-y-1 text-slate-600">
                                        <p>&bull; Student Attendance: <strong className="text-slate-900">184 / 190 Days (96.8%)</strong></p>
                                        <p>&bull; Class Rank: <strong className="text-indigo-700 font-black">Rank #2 in Class 10-A</strong></p>
                                        <p>&bull; Result Status: <strong className="text-emerald-700 font-black">PASSED WITH DISTINCTION</strong></p>
                                    </div>
                                </div>
                            </div>

                            {/* Signatures */}
                            <div className="mt-8 pt-4 border-t-2 border-slate-300 flex items-center justify-between text-center font-sans text-xs">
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

            {/* Interactive "Schedule School Demo" Modal */}
            {isDemoModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="demo-modal-title"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsDemoModalOpen(false);
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto print:hidden"
                >
                    <div className="relative w-full max-w-lg my-6 max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-700/80 p-5 sm:p-8 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setIsDemoModalOpen(false)}
                            aria-label="Close Schedule Demo Dialog"
                            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800 transition cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>

                        {demoSubmitted ? (
                            <div className="py-8 text-center space-y-4">
                                <div className="h-16 w-16 mx-auto rounded-full bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400 animate-bounce">
                                    <Check className="h-8 w-8" />
                                </div>
                                <h3 className="text-2xl font-black text-white">School Demo Scheduled!</h3>
                                <p className="text-xs text-slate-300 max-w-xs mx-auto text-justify [text-align-last:center] leading-relaxed">
                                    Thank you{demoForm.name ? `, ${demoForm.name}` : ""}. Our Nexora Lab Technologies school solutions team will connect regarding {demoForm.schoolName || "your school"} via WhatsApp and email within 30 minutes.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleDemoSubmit} className="space-y-4">
                                <div>
                                    <span className="text-xs font-bold uppercase text-indigo-400">Personalized School Walkthrough</span>
                                    <h3 id="demo-modal-title" className="text-xl font-black text-white mt-1">Schedule a 15-Minute Live School Demo</h3>
                                    <p className="text-xs text-slate-400 mt-1 text-justify leading-relaxed">See how Nexora Lab Technologies fits your school's specific fee, academic, timetable, and bus workflow.</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-300">Your Full Name / Designation *</label>
                                        <input 
                                            required 
                                            type="text" 
                                            placeholder="e.g. Dr. Rajesh Sharma (Principal)"
                                            value={demoForm.name}
                                            onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-300">School Email Address *</label>
                                        <input 
                                            required 
                                            type="email" 
                                            placeholder="principal@school.edu.in"
                                            value={demoForm.email}
                                            onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-300">Phone / WhatsApp Number *</label>
                                        <input 
                                            required 
                                            type="tel" 
                                            placeholder="+91 98765-43210"
                                            value={demoForm.phone}
                                            onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-300">School / Institution Name *</label>
                                        <input 
                                            required 
                                            type="text" 
                                            placeholder="e.g. St. Xavier's High School"
                                            value={demoForm.schoolName}
                                            onChange={(e) => setDemoForm({ ...demoForm, schoolName: e.target.value })}
                                            className="w-full mt-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-300">Total Enrolled Students</label>
                                        <select
                                            value={demoForm.studentStrength}
                                            onChange={(e) => setDemoForm({ ...demoForm, studentStrength: e.target.value })}
                                            className="w-full mt-1 px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                                        >
                                            <option value="under-250">Under 250 Students</option>
                                            <option value="250-750">250 - 750 Students</option>
                                            <option value="750-2000">750 - 2,000 Students</option>
                                            <option value="2000-plus">2,000+ Students (Multi-Branch Trust)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-bold text-slate-300">Preferred Demo Time</label>
                                        <select
                                            value={demoForm.preferredTime}
                                            onChange={(e) => setDemoForm({ ...demoForm, preferredTime: e.target.value })}
                                            className="w-full mt-1 px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                                        >
                                            <option value="morning">Morning (10:00 AM - 01:00 PM)</option>
                                            <option value="afternoon">Afternoon (02:00 PM - 05:00 PM)</option>
                                            <option value="evening">Evening (05:00 PM - 08:00 PM)</option>
                                        </select>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full mt-2 py-3.5 bg-gradient-to-r from-indigo-500 via-blue-600 to-purple-600 hover:from-indigo-600 hover:to-blue-700 text-white rounded-xl text-xs font-extrabold shadow-lg transition cursor-pointer"
                                >
                                    Confirm & Book Live School Demo
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}
