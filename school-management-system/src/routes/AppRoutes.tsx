import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import PlatformLanding from "../pages/PlatformLanding";
import ProtectedRoute from "./ProtectedRoute";
import { useTenant } from "../context/TenantProvider";

const DirectorLayout = lazy(() => import("../layouts/DirectorLayout"));

const Login = lazy(() => import("../pages/auth/Login"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const NotFound = lazy(() => import("../pages/NotFound"));

const RegisterSchool = lazy(() => import("../pages/auth/RegisterSchool"));
const SuperAdminDashboard = lazy(() => import("../pages/super-admin/SuperAdminDashboard"));
const SubscriptionSettings = lazy(() => import("../pages/settings/SubscriptionSettings"));
const SubscriptionExpired = lazy(() => import("../pages/SubscriptionExpired"));

// School Module Pages
const SchoolProfile = lazy(() => import("../pages/school/SchoolProfile"));
const AcademicYears = lazy(() => import("../pages/school/AcademicYears"));
const Classes = lazy(() => import("../pages/school/Classes"));
const Sections = lazy(() => import("../pages/school/Sections"));
const Subjects = lazy(() => import("../pages/school/Subjects"));
const Transport = lazy(() => import("../pages/school/Transport"));
const DirectorAccessHub = lazy(() => import("../pages/school/DirectorAccessHub"));

const AllStudents = lazy(() => import("../pages/students/AllStudents"));
const Attendance = lazy(() => import("../pages/students/Attendance"));
const Performance = lazy(() => import("../pages/students/Performance"));
const IdCardGenerator = lazy(() => import("../pages/students/IdCardGenerator"));

const AllParents = lazy(() => import("../pages/parents/AllParents"));

const AllTeachers = lazy(() => import("../pages/teachers/AllTeachers"));
const TeacherActivity = lazy(() => import("../pages/teachers/TeacherActivity"));
const TeacherAttendance = lazy(() => import("../pages/teachers/TeacherAttendance"));
const TeacherPerformance = lazy(() => import("../pages/teachers/TeacherPerformance"));

const Timetable = lazy(() => import("../pages/academics/Timetable"));
const LessonPlans = lazy(() => import("../pages/academics/LessonPlans"));
const Examinations = lazy(() => import("../pages/academics/Examinations"));
const Results = lazy(() => import("../pages/academics/Results"));
const AcademicReports = lazy(() => import("../pages/academics/AcademicReports"));
const ReportCardGenerator = lazy(() => import("../pages/academics/ReportCardGenerator"));
const MyReportCard = lazy(() => import("../pages/academics/MyReportCard"));
const MyAttendance = lazy(() => import("../pages/academics/MyAttendance"));
const StudentSubjects = lazy(() => import("../pages/academics/StudentSubjects"));
const Homework = lazy(() => import("../pages/academics/Homework"));
const Assignments = lazy(() => import("../pages/academics/Assignments"));
const StudyMaterials = lazy(() => import("../pages/academics/StudyMaterials"));

const FeeOverview = lazy(() => import("../pages/finance/FeeOverview"));
const Payments = lazy(() => import("../pages/finance/Payments"));
const PendingFees = lazy(() => import("../pages/finance/PendingFees"));
const Expenses = lazy(() => import("../pages/finance/Expenses"));
const FinanceReports = lazy(() => import("../pages/finance/FinanceReports"));
const PayFees = lazy(() => import("../pages/finance/PayFees"));
const PaymentHistory = lazy(() => import("../pages/finance/PaymentHistory"));
const Receipts = lazy(() => import("../pages/finance/Receipts"));

const Enquiries = lazy(() => import("../pages/admissions/Enquiries"));
const Applications = lazy(() => import("../pages/admissions/Applications"));
const Approved = lazy(() => import("../pages/admissions/Approved"));
const AdmissionReports = lazy(() => import("../pages/admissions/AdmissionReports"));

const Notices = lazy(() => import("../pages/communication/Notices"));
const Announcements = lazy(() => import("../pages/communication/Announcements"));
const Messages = lazy(() => import("../pages/communication/Messages"));
const EventsCalendar = lazy(() => import("../pages/communication/EventsCalendar"));
const PTM = lazy(() => import("../pages/communication/PTM"));

const MyBooks = lazy(() => import("../pages/library/MyBooks"));
const IssuedBooks = lazy(() => import("../pages/library/IssuedBooks"));
const FineDetails = lazy(() => import("../pages/library/FineDetails"));

const MyBus = lazy(() => import("../pages/transport/MyBus"));
const BusRoute = lazy(() => import("../pages/transport/BusRoute"));
const BusTracking = lazy(() => import("../pages/transport/BusTracking"));

const LeaveApplication = lazy(() => import("../pages/student-services/LeaveApplication"));
const Documents = lazy(() => import("../pages/student-services/Documents"));
const Certificates = lazy(() => import("../pages/student-services/Certificates"));

const Analytics = lazy(() => import("../pages/analytics/Analytics"));
const Reports = lazy(() => import("../pages/reports/Reports"));
const Notifications = lazy(() => import("../pages/notifications/Notifications"));
const AuditLogs = lazy(() => import("../pages/audit-logs/AuditLogs"));

const ProfileSettings = lazy(() => import("../pages/settings/Profile"));
const RolesPermissions = lazy(() => import("../pages/settings/RolesPermissions"));
const NotificationSettings = lazy(() => import("../pages/settings/NotificationSettings"));
const SystemSettings = lazy(() => import("../pages/settings/SystemSettings"));

const RouteLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-[#070b14] text-slate-300 text-sm font-semibold">
        <div className="flex items-center gap-3">
            <span className="h-4 w-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
            <span>Loading Nexora Lab Technologies...</span>
        </div>
    </div>
);

const AppRoutes = () => {
    const { isPlatformRoot } = useTenant();

    return (
        <Suspense fallback={<RouteLoader />}>
            <Routes>
                {/* Public / Landing Pages */}
                <Route path="/" element={isPlatformRoot ? <PlatformLanding /> : <Navigate to="/login" replace />} />
                <Route path="/register-school" element={isPlatformRoot ? <RegisterSchool /> : <NotFound />} />

                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/subscription-expired" element={<SubscriptionExpired />} />

                {/* Protected */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<DirectorLayout />}>
                        <Route path="/dashboard" element={<Dashboard />} />

                        {/* SaaS Platform Admin Route */}
                        <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
                            <Route path="/super-admin" element={<SuperAdminDashboard />} />
                        </Route>

                        {/* General Read-Only / Profile pages accessible to all authenticated roles */}
                        <Route path="/notifications" element={<Notifications />} />
                        <Route path="/settings/profile" element={<ProfileSettings />} />
                        <Route path="/settings/subscription" element={<SubscriptionSettings />} />
                        <Route path="/settings/notifications" element={<NotificationSettings />} />
                        <Route path="/academics/timetable" element={<Timetable />} />
                        <Route path="/academics/results" element={<Results />} />
                        <Route path="/academics/my-report-card" element={<MyReportCard />} />
                        <Route path="/academics/my-attendance" element={<MyAttendance />} />
                        <Route path="/academics/homework" element={<Homework />} />
                        <Route path="/academics/assignments" element={<Assignments />} />
                        <Route path="/academics/study-materials" element={<StudyMaterials />} />
                        <Route path="/academics/exams" element={<Examinations />} />

                        <Route path="/communication/notices" element={<Notices />} />
                        <Route path="/communication/announcements" element={<Announcements />} />
                        <Route path="/communication/messages" element={<Messages />} />
                        <Route path="/communication/events" element={<EventsCalendar />} />
                        <Route path="/communication/ptm" element={<PTM />} />
                        <Route path="/student-services/leave" element={<LeaveApplication />} />
                        <Route path="/student-services/documents" element={<Documents />} />
                        <Route path="/student-services/certificates" element={<Certificates />} />

                        {/* Finance routes accessible to PARENTS, STUDENTS & ADMINS */}
                        <Route element={<ProtectedRoute allowedRoles={["DIRECTOR", "PRINCIPAL", "PARENT", "STUDENT"]} permissionKey="manageFinances" />}>
                            <Route path="/finance/fees" element={<FeeOverview />} />
                            <Route path="/finance/payments" element={<Payments />} />
                        </Route>

                        {/* Student & Parent Portal Dedicated Routes */}
                        <Route element={<ProtectedRoute allowedRoles={["STUDENT", "PARENT"]} />}>
                            <Route path="/academics/subjects" element={<StudentSubjects />} />
                            <Route path="/finance/pay" element={<PayFees />} />
                            <Route path="/finance/payment-history" element={<PaymentHistory />} />
                            <Route path="/finance/receipts" element={<Receipts />} />

                            <Route path="/transport/my-bus" element={<MyBus />} />
                            <Route path="/transport/routes" element={<BusRoute />} />
                            <Route path="/transport/tracking" element={<BusTracking />} />
                        </Route>

                        {/* Student-Only Routes */}
                        <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
                            <Route path="/library/my-books" element={<MyBooks />} />
                            <Route path="/library/issued-books" element={<IssuedBooks />} />
                            <Route path="/library/fines" element={<FineDetails />} />
                        </Route>

                        {/* Staff & Admin Only (Director, Principal, Teacher) */}
                        <Route element={<ProtectedRoute allowedRoles={["DIRECTOR", "PRINCIPAL", "TEACHER"]} permissionKey="manageAcademics" />}>
                            {/* Students Module */}
                            <Route path="/students/all" element={<AllStudents />} />
                            <Route path="/students/attendance" element={<Attendance />} />
                            <Route path="/students/performance" element={<Performance />} />
                            <Route path="/students/id-cards" element={<IdCardGenerator />} />

                            {/* Parents Module */}
                            <Route path="/parents/all" element={<AllParents />} />

                            {/* Academics: Lessons, Exams, Report Cards */}
                            <Route path="/academics/lessons" element={<LessonPlans />} />
                            <Route path="/academics/reports" element={<AcademicReports />} />
                            <Route path="/academics/report-cards" element={<ReportCardGenerator />} />
                        </Route>

                        {/* Management: Profile & System Parameters */}
                        <Route element={<ProtectedRoute allowedRoles={["DIRECTOR", "PRINCIPAL"]} permissionKey="manageProfile" />}>
                            {/* School Module */}
                            <Route path="/school/profile" element={<SchoolProfile />} />
                            <Route path="/school/years" element={<AcademicYears />} />
                            <Route path="/school/classes" element={<Classes />} />
                            <Route path="/school/sections" element={<Sections />} />
                            <Route path="/school/subjects" element={<Subjects />} />
                            <Route path="/school/transport" element={<Transport />} />
                            <Route path="/school/credentials" element={<DirectorAccessHub />} />
                            <Route path="/settings/system" element={<SystemSettings />} />
                        </Route>

                        {/* Management: Academics & Teacher/Admissions Tracking */}
                        <Route element={<ProtectedRoute allowedRoles={["DIRECTOR", "PRINCIPAL"]} permissionKey="manageAcademics" />}>
                            {/* Teachers Module */}
                            <Route path="/teachers/all" element={<AllTeachers />} />
                            <Route path="/teachers/activity" element={<TeacherActivity />} />
                            <Route path="/teachers/attendance" element={<TeacherAttendance />} />
                            <Route path="/teachers/performance" element={<TeacherPerformance />} />

                            {/* Admissions Module */}
                            <Route path="/admissions/enquiries" element={<Enquiries />} />
                            <Route path="/admissions/applications" element={<Applications />} />
                            <Route path="/admissions/approved" element={<Approved />} />
                            <Route path="/admissions/reports" element={<AdmissionReports />} />

                            {/* Analytics & Reports */}
                            <Route path="/analytics" element={<Analytics />} />
                            <Route path="/reports" element={<Reports />} />
                        </Route>

                        {/* Management: Finances & Expenses */}
                        <Route element={<ProtectedRoute allowedRoles={["DIRECTOR", "PRINCIPAL"]} permissionKey="manageFinances" />}>
                            <Route path="/finance/pending" element={<PendingFees />} />
                            <Route path="/finance/expenses" element={<Expenses />} />
                            <Route path="/finance/reports" element={<FinanceReports />} />
                        </Route>

                        {/* Management: Logs & Privileges */}
                        <Route element={<ProtectedRoute allowedRoles={["DIRECTOR", "PRINCIPAL"]} permissionKey="viewLogs" />}>
                            <Route path="/audit-logs" element={<AuditLogs />} />
                            <Route path="/settings/roles" element={<RolesPermissions />} />
                        </Route>
                    </Route>
                </Route>

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
};

export default AppRoutes;
