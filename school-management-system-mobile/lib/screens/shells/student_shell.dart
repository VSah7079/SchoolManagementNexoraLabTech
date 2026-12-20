import 'package:flutter/material.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../widgets/app_shell.dart';
import '../academics_screen.dart';
import '../certificates_screen.dart';
import '../fees_screen.dart';
import '../leave_requests_screen.dart';
import '../notifications_screen.dart';
import '../notices_screen.dart';
import '../progress_reports_screen.dart';
import '../school_calendar_screen.dart';
import '../school_messages_screen.dart';
import '../student_attendance_screen.dart';
import '../student_id_screen.dart';
import '../student_planner_screen.dart';
import '../timetable_screen.dart';
import '../student_library_screen.dart';
import '../student_transport_screen.dart';
import 'more_screen.dart';
import 'student_home.dart';

/// Student shell built around timetable, academics and fees.
class StudentShell extends StatelessWidget {
  final UserModel user;

  const StudentShell({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    final role = RoleStyle.of(user);
    final modules = <ShellModule>[
      ShellModule(
        label: 'Attendance calendar',
        subtitle: 'Daily attendance and monthly summary',
        icon: Icons.fact_check_outlined,
        builder: (_) => const StudentAttendanceScreen(),
      ),
      ShellModule(
        label: 'Study planner',
        subtitle: 'Homework, assignments and exam reminders',
        icon: Icons.event_note_outlined,
        builder: (_) => const StudentPlannerScreen(),
      ),
      ShellModule(
        label: 'Digital student ID',
        subtitle: 'Show your admission QR code',
        icon: Icons.badge_outlined,
        builder: (_) => const StudentIdScreen(),
      ),
      ShellModule(
        label: 'Library',
        subtitle: 'Browse books and track loans',
        icon: Icons.local_library_outlined,
        builder: (_) => const StudentLibraryScreen(),
      ),
      ShellModule(
        label: 'School transport',
        subtitle: 'View your assigned route and bus status',
        icon: Icons.directions_bus_outlined,
        builder: (_) => const StudentTransportScreen(),
      ),
      ShellModule(
        label: 'Progress reports',
        subtitle: 'Exam results and performance',
        icon: Icons.insights_outlined,
        builder: (_) => const ProgressReportsScreen(),
      ),
      ShellModule(
        label: 'School certificates',
        subtitle: 'Request & download Bonafide, TC & Character PDFs',
        icon: Icons.workspace_premium_outlined,
        builder: (_) => const CertificatesScreen(),
      ),
      ShellModule(
        label: 'Notices',
        subtitle: 'School announcements',
        icon: Icons.campaign_outlined,
        builder: (_) => const NoticesScreen(),
      ),
      ShellModule(
        label: 'Calendar & reminders',
        subtitle: 'School events',
        icon: Icons.event_note_outlined,
        builder: (_) => const SchoolCalendarScreen(),
      ),
      ShellModule(
        label: 'Leave requests',
        subtitle: 'Apply and track your leave',
        icon: Icons.event_busy_outlined,
        builder: (_) => const LeaveRequestsScreen(),
      ),
      ShellModule(
        label: 'School messages',
        subtitle: 'Contact teachers and the office',
        icon: Icons.chat_bubble_outline,
        builder: (_) => const SchoolMessagesScreen(),
      ),
      ShellModule(
        label: 'Notifications',
        subtitle: 'Your account alerts',
        icon: Icons.notifications_none_rounded,
        builder: (_) => const NotificationsScreen(),
      ),
    ];

    final tabs = <ShellTab>[
      ShellTab(
        label: 'Home',
        icon: Icons.dashboard_outlined,
        child: StudentHome(user: user, role: role),
      ),
      const ShellTab(
        label: 'Timetable',
        icon: Icons.calendar_month_outlined,
        child: TimetableScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Academics',
        icon: Icons.menu_book_outlined,
        child: AcademicsScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Fees',
        icon: Icons.account_balance_wallet_outlined,
        child: FeesScreen(embedded: true),
      ),
      ShellTab(
        label: 'More',
        icon: Icons.grid_view_rounded,
        child: MoreScreen(user: user, role: role, modules: modules),
      ),
    ];

    return AppShell(user: user, role: role, tabs: tabs, modules: modules);
  }
}
