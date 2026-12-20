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
import '../student_transport_screen.dart';
import '../timetable_screen.dart';
import 'more_screen.dart';
import 'parent_home.dart';

/// Parent shell centred on children, progress and fee payments.
class ParentShell extends StatelessWidget {
  final UserModel user;

  const ParentShell({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    final role = RoleStyle.of(user);
    final modules = <ShellModule>[
      ShellModule(
        label: 'School transport',
        subtitle: 'Live bus route, stops & trip status',
        icon: Icons.directions_bus_outlined,
        builder: (_) => const StudentTransportScreen(),
      ),
      ShellModule(
        label: 'School certificates',
        subtitle: 'Request & download Bonafide, TC & Character PDFs',
        icon: Icons.workspace_premium_outlined,
        builder: (_) => const CertificatesScreen(),
      ),
      ShellModule(
        label: 'Timetable',
        subtitle: 'Your child’s class schedule',
        icon: Icons.calendar_month_outlined,
        builder: (_) => const TimetableScreen(),
      ),
      ShellModule(
        label: 'Academics',
        subtitle: 'Homework, materials and results',
        icon: Icons.menu_book_outlined,
        builder: (_) => const AcademicsScreen(),
      ),
      ShellModule(
        label: 'Calendar & reminders',
        subtitle: 'School events',
        icon: Icons.event_note_outlined,
        builder: (_) => const SchoolCalendarScreen(),
      ),
      ShellModule(
        label: 'Leave requests',
        subtitle: 'Apply for your child',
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
        child: ParentHome(user: user, role: role),
      ),
      const ShellTab(
        label: 'Progress',
        icon: Icons.insights_outlined,
        child: ProgressReportsScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Fees',
        icon: Icons.account_balance_wallet_outlined,
        child: FeesScreen(embedded: true),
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
