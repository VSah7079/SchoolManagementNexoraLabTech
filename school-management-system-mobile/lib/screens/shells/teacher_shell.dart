import 'package:flutter/material.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../widgets/app_shell.dart';
import '../academics_screen.dart';
import '../attendance_screen.dart';
import '../directory_screen.dart';
import '../leave_requests_screen.dart';
import '../notifications_screen.dart';
import '../notices_screen.dart';
import '../progress_reports_screen.dart';
import '../school_calendar_screen.dart';
import '../school_messages_screen.dart';
import '../school_services_screen.dart';
import '../timetable_screen.dart';
import 'more_screen.dart';
import 'teacher_home.dart';

/// Teacher shell focused on daily classroom work.
class TeacherShell extends StatelessWidget {
  final UserModel user;

  const TeacherShell({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    final role = RoleStyle.of(user);
    final modules = <ShellModule>[
      ShellModule(
        label: 'Library & transport',
        subtitle: 'Manage book loans, student routes and bus updates',
        icon: Icons.directions_bus_outlined,
        builder: (_) => const SchoolServicesScreen(),
      ),
      ShellModule(
        label: 'Timetable',
        subtitle: 'Published class schedule',
        icon: Icons.calendar_month_outlined,
        builder: (_) => const TimetableScreen(),
      ),
      ShellModule(
        label: 'School directory',
        subtitle: 'Students and faculty records',
        icon: Icons.people_outline,
        builder: (_) => const DirectoryScreen(),
      ),
      ShellModule(
        label: 'Progress reports',
        subtitle: 'Exam results and performance',
        icon: Icons.insights_outlined,
        builder: (_) => const ProgressReportsScreen(),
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
        subtitle: 'Contact families and staff',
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
        child: TeacherHome(user: user, role: role),
      ),
      const ShellTab(
        label: 'Attendance',
        icon: Icons.fact_check_outlined,
        child: AttendanceScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Academics',
        icon: Icons.menu_book_outlined,
        child: AcademicsScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Notices',
        icon: Icons.campaign_outlined,
        child: NoticesScreen(embedded: true),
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
