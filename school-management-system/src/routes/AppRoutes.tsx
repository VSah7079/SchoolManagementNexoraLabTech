import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import Dashboard from "../pages/dashboard/Dashboard";
import NotFound from "../pages/NotFound";

import PlatformLanding from "../pages/PlatformLanding";
import RegisterSchool from "../pages/auth/RegisterSchool";
import SuperAdminDashboard from "../pages/super-admin/SuperAdminDashboard";
import SubscriptionSettings from "../pages/settings/SubscriptionSettings";
import SubscriptionExpired from "../pages/SubscriptionExpired";
import { useTenant } from "../context/TenantProvider";

// Skeletons Page Imports
import SchoolProfile from "../pages/school/SchoolProfile";
import AcademicYears from "../pages/school/AcademicYears";
import Classes from "../pages/school/Classes";
import Sections from "../pages/school/Sections";
import Subjects from "../pages/school/Subjects";
import Transport from "../pages/school/Transport";

import AllStudents from "../pages/students/AllStudents";
import Attendance from "../pages/students/Attendance";
import Performance from "../pages/students/Performance";
import IdCardGenerator from "../pages/students/IdCardGenerator";

import AllParents from "../pages/parents/AllParents";

import AllTeachers from "../pages/teachers/AllTeachers";
import TeacherActivity from "../pages/teachers/TeacherActivity";
import TeacherAttendance from "../pages/teachers/TeacherAttendance";
import TeacherPerformance from "../pages/teachers/TeacherPerformance";

import Timetable from "../pages/academics/Timetable";
import LessonPlans from "../pages/academics/LessonPlans";
import Examinations from "../pages/academics/Examinations";
import Results from "../pages/academics/Results";
import AcademicReports from "../pages/academics/AcademicReports";
import ReportCardGenerator from "../pages/academics/ReportCardGenerator";
import MyReportCard from "../pages/academics/MyReportCard";
import MyAttendance from "../pages/academics/MyAttendance";
import StudentSubjects from "../pages/academics/StudentSubjects";
import Homework from "../pages/academics/Homework";
import Assignments from "../pages/academics/Assignments";
import StudyMaterials from "../pages/academics/StudyMaterials";

import FeeOverview from "../pages/finance/FeeOverview";
import Payments from "../pages/finance/Payments";
import PendingFees from "../pages/finance/PendingFees";
import Expenses from "../pages/finance/Expenses";
import FinanceReports from "../pages/finance/FinanceReports";
import PayFees from "../pages/finance/PayFees";
import PaymentHistory from "../pages/finance/PaymentHistory";
import Receipts from "../pages/finance/Receipts";

import Enquiries from "../pages/admissions/Enquiries";
import Applications from "../pages/admissions/Applications";
import Approved from "../pages/admissions/Approved";
import AdmissionReports from "../pages/admissions/AdmissionReports";

import Notices from "../pages/communication/Notices";
import Announcements from "../pages/communication/Announcements";
import Messages from "../pages/communication/Messages";
import EventsCalendar from "../pages/communication/EventsCalendar";
import PTM from "../pages/communication/PTM";

import MyBooks from "../pages/library/MyBooks";
import IssuedBooks from "../pages/library/IssuedBooks";
import FineDetails from "../pages/library/FineDetails";

import MyBus from "../pages/transport/MyBus";
import BusRoute from "../pages/transport/BusRoute";
import BusTracking from "../pages/transport/BusTracking";

import LeaveApplication from "../pages/student-services/LeaveApplication";
import Documents from "../pages/student-services/Documents";
import Certificates from "../pages/student-services/Certificates";

import Analytics from "../pages/analytics/Analytics";
import Reports from "../pages/reports/Reports";
import Notifications from "../pages/notifications/Notifications";
import AuditLogs from "../pages/audit-logs/AuditLogs";

import ProfileSettings from "../pages/settings/Profile";
import RolesPermissions from "../pages/settings/RolesPermissions";
import NotificationSettings from "../pages/settings/NotificationSettings";
import SystemSettings from "../pages/settings/SystemSettings";

import ProtectedRoute from "./ProtectedRoute";
import DirectorLayout from "../layouts/DirectorLayout";

const AppRoutes = () => {
    const { isPlatformRoot } = useTenant();

    return (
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
    );
};

export default AppRoutes;