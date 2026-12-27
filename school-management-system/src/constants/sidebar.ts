export interface SidebarItem {
    id: string;
    title: string;
    icon: string;
    path?: string;
    roles?: string[]; // If undefined, visible to all
    permissionKey?: "manageProfile" | "manageFinances" | "manageAcademics" | "viewLogs";
    children?: SidebarItem[];
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
    {
        id: "saas-overview",
        title: "Platform Overview",
        icon: "Sparkles",
        path: "/super-admin?tab=overview",
        roles: ["SUPER_ADMIN"]
    },
    {
        id: "saas-schools",
        title: "School Tenants",
        icon: "Building2",
        path: "/super-admin?tab=schools",
        roles: ["SUPER_ADMIN"]
    },
    {
        id: "saas-plans",
        title: "Subscription Plans",
        icon: "Layers",
        path: "/super-admin?tab=plans",
        roles: ["SUPER_ADMIN"]
    },
    {
        id: "saas-billing",
        title: "Billing & Invoices",
        icon: "CreditCard",
        path: "/super-admin?tab=billing",
        roles: ["SUPER_ADMIN"]
    },
    {
        id: "saas-users",
        title: "Platform Users",
        icon: "Users",
        path: "/super-admin?tab=users",
        roles: ["SUPER_ADMIN"]
    },
    {
        id: "saas-settings",
        title: "SaaS Settings",
        icon: "Settings",
        path: "/super-admin?tab=settings",
        roles: ["SUPER_ADMIN"]
    },
    {
        id: "dashboard",
        title: "Dashboard",
        icon: "LayoutDashboard",
        path: "/dashboard",
        roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"]
    },
    {
        id: "school",
        title: "School",
        icon: "School",
        roles: ["DIRECTOR", "PRINCIPAL"],
        permissionKey: "manageProfile",
        children: [
            { id: "school-profile", title: "School Branding & Profile", icon: "Building", path: "/school/profile" },
            { id: "director-access-hub", title: "ID, Pass & Assignments", icon: "Key", path: "/school/credentials" },
            { id: "academic-years", title: "Academic Years", icon: "Calendar", path: "/school/years" },
            { id: "classes", title: "Classes", icon: "FolderOpen", path: "/school/classes" },
            { id: "sections", title: "Sections", icon: "Layers", path: "/school/sections" },
            { id: "subjects", title: "Subjects", icon: "Book", path: "/school/subjects" },
            { id: "transport-tracking", title: "Transport Tracking", icon: "Bus", path: "/school/transport" }
        ]
    },
    {
        id: "students",
        title: "Students",
        icon: "GraduationCap",
        roles: ["DIRECTOR", "PRINCIPAL", "TEACHER"],
        permissionKey: "manageAcademics",
        children: [
            { id: "all-students", title: "All Students", icon: "Users", path: "/students/all" },
            { id: "student-attendance", title: "Attendance", icon: "CheckSquare", path: "/students/attendance" },
            { id: "student-performance", title: "Performance", icon: "TrendingUp", path: "/students/performance" },
            { id: "student-id-cards", title: "Generate ID Card", icon: "Contact", path: "/students/id-cards" }
        ]
    },
    {
        id: "teachers",
        title: "Teachers",
        icon: "Users",
        roles: ["DIRECTOR", "PRINCIPAL"],
        permissionKey: "manageAcademics",
        children: [
            { id: "all-teachers", title: "All Teachers", icon: "UserCheck", path: "/teachers/all" },
            { id: "teacher-activity", title: "Activity", icon: "Activity", path: "/teachers/activity" },
            { id: "teacher-attendance", title: "Attendance", icon: "CheckSquare", path: "/teachers/attendance" },
            { id: "teacher-performance", title: "Performance", icon: "TrendingUp", path: "/teachers/performance" }
        ]
    },
    {
        id: "parents",
        title: "Parents",
        icon: "UserSquare2",
        roles: ["DIRECTOR", "PRINCIPAL", "TEACHER"],
        permissionKey: "manageAcademics",
        children: [
            { id: "all-parents", title: "All Parents", icon: "Users", path: "/parents/all" }
        ]
    },
    {
        id: "academics",
        title: "Academics",
        icon: "BookOpen",
        roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"],
        children: [
            { id: "subjects", title: "Subjects", icon: "Book", path: "/academics/subjects", roles: ["STUDENT", "PARENT"] },
            { id: "timetable", title: "Timetable", icon: "Clock", path: "/academics/timetable" },
            { id: "homework", title: "Homework", icon: "ClipboardList", path: "/academics/homework", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"] },
            { id: "assignments", title: "Assignments", icon: "Trophy", path: "/academics/assignments", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"] },
            { id: "study-materials", title: "Study Materials", icon: "FolderOpen", path: "/academics/study-materials", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"] },
            { id: "lesson-plans", title: "Lesson Plans", icon: "Map", path: "/academics/lessons", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER"], permissionKey: "manageAcademics" },
            { id: "examinations", title: "Examinations", icon: "FileEdit", path: "/academics/exams", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER"], permissionKey: "manageAcademics" },
            { id: "exams", title: "Exams", icon: "CalendarDays", path: "/academics/exams", roles: ["STUDENT", "PARENT"] },
            { id: "results", title: "Results", icon: "Medal", path: "/academics/results" },
            { id: "my-report-card", title: "My Report Card", icon: "FileSpreadsheet", path: "/academics/my-report-card", roles: ["STUDENT", "PARENT"] },
            { id: "my-attendance", title: "My Attendance", icon: "Calendar", path: "/academics/my-attendance", roles: ["STUDENT", "PARENT"] },
            { id: "academic-reports", title: "Reports", icon: "FileText", path: "/academics/reports", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER"], permissionKey: "manageAcademics" },
            { id: "academic-report-cards", title: "Generate Report Card", icon: "ClipboardSignature", path: "/academics/report-cards", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER"], permissionKey: "manageAcademics" }
        ]
    },
    {
        id: "finance",
        title: "Fees",
        icon: "CreditCard",
        roles: ["DIRECTOR", "PRINCIPAL", "PARENT", "STUDENT"],
        children: [
            { id: "fee-overview", title: "Fee Overview", icon: "DollarSign", path: "/finance/fees", permissionKey: "manageFinances" },
            { id: "pay-fees", title: "Pay Fees", icon: "Wallet", path: "/finance/pay", roles: ["STUDENT", "PARENT"] },
            { id: "payment-history", title: "Payment History", icon: "History", path: "/finance/payment-history", roles: ["STUDENT", "PARENT"] },
            { id: "receipts", title: "Receipts", icon: "Receipt", path: "/finance/receipts", roles: ["STUDENT", "PARENT"] },
            { id: "payments", title: "Payments", icon: "Receipt", path: "/finance/payments", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "manageFinances" },
            { id: "pending-fees", title: "Pending Fees", icon: "AlertCircle", path: "/finance/pending", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "manageFinances" },
            { id: "expenses", title: "Expenses", icon: "TrendingDown", path: "/finance/expenses", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "manageFinances" },
            { id: "financial-reports", title: "Reports", icon: "FileText", path: "/finance/reports", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "manageFinances" }
        ]
    },
    {
        id: "library",
        title: "Library",
        icon: "BookMarked",
        roles: ["STUDENT"],
        children: [
            { id: "my-books", title: "My Books", icon: "Book", path: "/library/my-books" },
            { id: "issued-books", title: "Issued Books", icon: "Bookmark", path: "/library/issued-books" },
            { id: "fine-details", title: "Fine Details", icon: "Coins", path: "/library/fines" }
        ]
    },
    {
        id: "transport",
        title: "Transport",
        icon: "Bus",
        roles: ["STUDENT", "PARENT"],
        children: [
            { id: "my-bus", title: "My Bus", icon: "Bus", path: "/transport/my-bus" },
            { id: "bus-route", title: "Bus Route", icon: "Map", path: "/transport/routes" },
            { id: "bus-tracking", title: "Bus Tracking", icon: "Navigation", path: "/transport/tracking" }
        ]
    },
    {
        id: "student-services",
        title: "Student Services",
        icon: "Briefcase",
        roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"],
        children: [
            { id: "leave-application", title: "Leave Application", icon: "FileText", path: "/student-services/leave" },
            { id: "documents", title: "Documents", icon: "Folder", path: "/student-services/documents" },
            { id: "certificates", title: "Certificates", icon: "FileCheck", path: "/student-services/certificates" }
        ]
    },
    {
        id: "admissions",
        title: "Admissions",
        icon: "UserPlus",
        roles: ["DIRECTOR", "PRINCIPAL"],
        permissionKey: "manageAcademics",
        children: [
            { id: "enquiries", title: "Enquiries", icon: "MessageSquare", path: "/admissions/enquiries" },
            { id: "applications", title: "Applications", icon: "FileText", path: "/admissions/applications" },
            { id: "approved", title: "Approved", icon: "CheckCircle", path: "/admissions/approved" },
            { id: "admission-reports", title: "Reports", icon: "FileText", path: "/admissions/reports" }
        ]
    },
    {
        id: "communication",
        title: "Communication",
        icon: "Megaphone",
        roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"],
        children: [
            { id: "notices", title: "Notices", icon: "Bell", path: "/communication/notices" },
            { id: "announcements", title: "Announcements", icon: "Volume2", path: "/communication/announcements" },
            { id: "messages", title: "Messages", icon: "MessageSquare", path: "/communication/messages", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"] },
            { id: "events-calendar", title: "Events & Calendar", icon: "CalendarRange", path: "/communication/events", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"] },
            { id: "ptm", title: "PTM", icon: "Handshake", path: "/communication/ptm", roles: ["DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"] }
        ]
    },
    {
        id: "analytics",
        title: "Analytics",
        icon: "BarChart3",
        path: "/analytics",
        roles: ["DIRECTOR", "PRINCIPAL"],
        permissionKey: "manageAcademics"
    },
    {
        id: "reports",
        title: "Reports",
        icon: "FileBarChart",
        path: "/reports",
        roles: ["DIRECTOR", "PRINCIPAL"],
        permissionKey: "manageAcademics"
    },
    {
        id: "notifications",
        title: "Notifications",
        icon: "Bell",
        path: "/notifications"
    },
    {
        id: "audit-logs",
        title: "Audit Logs",
        icon: "History",
        path: "/audit-logs",
        roles: ["DIRECTOR", "PRINCIPAL"],
        permissionKey: "viewLogs"
    },
    {
        id: "settings",
        title: "Settings",
        icon: "Settings",
        children: [
            { id: "settings-profile", title: "Profile", icon: "User", path: "/settings/profile" },
            { id: "settings-subscription", title: "Billing & Subscription", icon: "CreditCard", path: "/settings/subscription", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "manageProfile" },
            { id: "settings-roles", title: "Roles & Permissions", icon: "Shield", path: "/settings/roles", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "viewLogs" },
            { id: "settings-notifications", title: "Notifications", icon: "BellRing", path: "/settings/notifications" },
            { id: "settings-system", title: "System Settings", icon: "Sliders", path: "/settings/system", roles: ["DIRECTOR", "PRINCIPAL"], permissionKey: "manageProfile" }
        ]
    }
];