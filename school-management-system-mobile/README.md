# Nexora School Management Mobile

Flutter client for the school-management-system backend.

## Run locally

1. Start the backend and its database on port `5000`.
2. From this directory, run `flutter pub get` and `flutter run`.
3. On the Android emulator, the app uses `http://10.0.2.2:5000/api/v1` by default.
   For a physical device, open Server Connection Settings and enter the backend's
   reachable host address followed by `/api/v1` (for example,
   `http://192.168.1.20:5000/api/v1`).
   For a debug build, you can also set the default with
   `flutter run --dart-define=API_BASE_URL=http://<host-ip>:5000/api/v1`.
4. Sign in with an account already registered in the backend. The login shortcuts
   only fill the email and password fields; they do not bypass authentication.

Debug Android builds allow cleartext HTTP for local development. Use an HTTPS
backend URL for production builds.

## Role-based shells

After sign-in, `AppRouter` (`lib/screens/app_router.dart`) picks a dedicated
shell for the account role. Every shell shares the same design kit
(`lib/widgets/dashboard_kit.dart`) and app shell (`lib/widgets/app_shell.dart`),
but exposes its own bottom navigation, module launcher and home dashboard.

| Role | Shell | Bottom tabs |
| --- | --- | --- |
| Director, Principal, School admin | `ManagementShell` | Home, People, Academics, Finance, More |
| Teacher | `TeacherShell` | Home, Attendance, Academics, Notices, More |
| Student | `StudentShell` | Home, Timetable, Academics, Fees, More |
| Parent | `ParentShell` | Home, Progress, Fees, Notices, More |
| Platform super-admin | `PlatformAdminScreen` | —

Capabilities by role:

- Director/principal/admin: live school summary, student attendance register,
  leave request review, admissions, school profile and academic setup, fee
  collection, payment records, expense logging, notice moderation, and academic
  submission review.
- Teacher: teacher profile, student attendance register, leave requests, notice
  publishing, study-material publishing, and academic submission grading.
- Student: student profile, fee ledger with online payment, progress reports,
  academic tasks, study materials, attendance calendar, homework/exam planner,
  digital QR ID, library loans, manual bus updates, fee PDF reports, and leave
  requests. Downloadable study files can be opened later from offline storage.
- Parent: linked children, fee ledger with online payment, progress reports,
  timetable, notices, messaging, and leave requests for linked children.
- Platform super-admin: overview and school listing/status.

The `More` tab lists every module available to the current role, so no
capability is hidden behind a tab that does not fit the role.

Attendance is saved to the backend for the selected students. Other account data
is loaded from the authenticated backend APIs; the mobile app does not silently
switch to demo accounts when the server is unavailable.
Event reminders currently record event registration in the app; they do not
send scheduled push notifications.
Library catalog and loan actions, plus student transport assignments and manual
status/ETA updates, are available to school staff in the `Library & transport`
module. Bus status is manually maintained; live GPS tracking is not enabled.
Homework and exam due dates appear as in-app planner reminders; scheduled push
notifications are not configured.
Student fee reports include the fee ledger and payment history and open the
system share/print sheet as a PDF.

The mobile modules follow the authenticated backend APIs. Exact one-to-one
website parity, particularly for platform super-admin tools, still requires a
role-wise website menu comparison.

## Advanced workspace

The leadership workspace includes a first "advanced" pack built entirely on
existing backend endpoints:

- **School analytics** (`lib/screens/analytics_screen.dart`): fee-collection
  donut, monthly financial flow, admission funnel, academic trend, wing
  distribution, teacher activity and recent transactions, all sourced from
  `/academics/dashboard-summary`.
- **Global search** (`lib/screens/global_search_screen.dart`): available from
  every app bar. Searches students, teachers, notices and the modules the
  signed-in role can open.
- **Dark mode**: toggle from the app-bar overflow menu or `More > Preferences`.
  The choice is persisted in `SharedPreferences`; the adaptive palette lives in
  `lib/config/palette.dart` and the dark theme in `lib/config/app_theme.dart`.
- **Fee follow-ups** (`lib/screens/fee_defaulters_screen.dart`): groups unpaid
  fee records per student with overdue filters, bulk selection and WhatsApp
  reminders through `/finance/send-whatsapp-reminder`. If the server's WhatsApp
  Cloud API credentials are not configured, the app copies the reminder text to
  the clipboard instead.
- **360° profiles**: `student_profile_screen.dart` (attendance, fees, results)
  and `teacher_profile_screen.dart` (contact, subjects, rating, leave history),
  opened from the directory or global search.
- **Wide-screen layout**: pushed routes are centred at 560 logical pixels on
  web and desktop, matching the shell.
- Floating action buttons use `heroTag: null`, which prevents duplicate-hero
  errors now that several dashboard tabs stay alive in the shell.

WhatsApp reminders require `WHATSAPP_ACCESS_TOKEN` and
`WHATSAPP_PHONE_NUMBER_ID` on the backend. Without them the endpoint returns
`503` and the app falls back to clipboard copy.

## Staff onboarding

Directors, principals and school admins can create a teacher login from
`People > Teachers > Add teacher` (`lib/screens/add_teacher_screen.dart`).

- The email becomes the username. The director can set a password or generate
  a strong one; the backend stores it hashed and returns the credentials once
  so they can be shared even when SMTP is not configured.
- Class access is optional and explicit: pick a class, one or more sections
  (or leave sections empty for the whole class) and a subject, then add the
  grant. Grants are stored on the teacher record as `assignedClasses`.
- Subjects taught, designation, wing, qualification and joining date are part
  of the staff record and appear in the 360° teacher profile.
- Class access is enforced by the backend: a teacher only receives students
  from the assigned classes/sections and cannot mark attendance outside them.
- When the backend has SMTP settings the credentials are emailed; otherwise the
  app shows a copyable credentials dialog instead of failing the request.

## Validate

Run `flutter analyze` and `flutter test` from this directory.
