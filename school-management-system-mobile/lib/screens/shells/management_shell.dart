import 'package:flutter/material.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../widgets/app_shell.dart';
import '../approval_center_screen.dart';
import '../academics_screen.dart';
import '../add_teacher_screen.dart';
import '../admissions_screen.dart';
import '../analytics_screen.dart';
import '../at_risk_insights_screen.dart';
import '../audit_logs_screen.dart';
import '../automation_center_screen.dart';
import '../certificates_screen.dart';
import '../directory_screen.dart';
import '../fee_defaulters_screen.dart';
import '../finance_management_screen.dart';
import '../leave_requests_screen.dart';
import '../notifications_screen.dart';
import '../notices_screen.dart';
import '../progress_reports_screen.dart';
import '../school_administration_screen.dart';
import '../school_branding_screen.dart';
import '../school_calendar_screen.dart';
import '../school_messages_screen.dart';
import '../school_services_screen.dart';
import 'management_home.dart';
import 'more_screen.dart';

/// Director / Principal / School admin shell.
class ManagementShell extends StatelessWidget {
  final UserModel user;

  const ManagementShell({super.key, required this.user});

  @override
  Widget build(BuildContext context) {
    final role = RoleStyle.of(user);
    final modules = <ShellModule>[
      ShellModule(
        label: 'Approval center',
        subtitle: 'Review pending admissions and leave requests',
        icon: Icons.approval_outlined,
        builder: (_) => const ApprovalCenterScreen(),
      ),
      ShellModule(
        label: 'Library & transport',
        subtitle: 'Manage book loans, student routes and bus updates',
        icon: Icons.directions_bus_outlined,
        builder: (_) => const SchoolServicesScreen(),
      ),
      ShellModule(
        label: 'Add teacher',
        subtitle: 'Create a staff login and assign class access',
        icon: Icons.person_add_alt_1_rounded,
        builder: (_) => const AddTeacherScreen(),
      ),
      ShellModule(
        label: 'Analytics',
        subtitle: 'Fees, academics and admission charts',
        icon: Icons.insights_rounded,
        builder: (_) => const AnalyticsScreen(),
      ),
      ShellModule(
        label: 'Retention & risk radar',
        subtitle: 'Early-warning scan for attendance, fees & scores',
        icon: Icons.radar_rounded,
        builder: (_) => const AtRiskInsightsScreen(),
      ),
      ShellModule(
        label: 'Security audit log',
        subtitle: 'Staff actions, compliance & IP activity',
        icon: Icons.verified_user_outlined,
        builder: (_) => const AuditLogsScreen(),
      ),
      ShellModule(
        label: 'School Auto-Pilot',
        subtitle: 'Automated absentee, fee & daily digest rules',
        icon: Icons.auto_awesome_rounded,
        builder: (_) => const AutomationCenterScreen(),
      ),
      ShellModule(
        label: 'Fee follow-ups',
        subtitle: 'Pending fees and WhatsApp reminders',
        icon: Icons.notifications_active_outlined,
        builder: (_) => const FeeDefaultersScreen(),
      ),
      ShellModule(
        label: 'Admissions',
        subtitle: 'Enquiries, stages and student registration',
        icon: Icons.how_to_reg_outlined,
        builder: (_) => const AdmissionsScreen(),
      ),
      ShellModule(
        label: 'School branding & logo',
        subtitle: 'Customize logo, address, colors & digital signatures',
        icon: Icons.palette_outlined,
        builder: (_) => const SchoolBrandingScreen(),
      ),
      ShellModule(
        label: 'School administration',
        subtitle: 'Profile, classes, sections, subjects and years',
        icon: Icons.settings_suggest_outlined,
        builder: (_) => const SchoolAdministrationScreen(),
      ),
      ShellModule(
        label: 'Progress reports',
        subtitle: 'Exam results and student performance',
        icon: Icons.insights_outlined,
        builder: (_) => const ProgressReportsScreen(),
      ),
      ShellModule(
        label: 'School certificates',
        subtitle: 'Issue Bonafide, Character, TC & No-Dues PDFs',
        icon: Icons.workspace_premium_outlined,
        builder: (_) => const CertificatesScreen(),
      ),
      ShellModule(
        label: 'Calendar & reminders',
        subtitle: 'School events and event registration',
        icon: Icons.event_note_outlined,
        builder: (_) => const SchoolCalendarScreen(),
      ),
      ShellModule(
        label: 'Leave requests',
        subtitle: 'Review and approve leave applications',
        icon: Icons.event_busy_outlined,
        builder: (_) => const LeaveRequestsScreen(),
      ),
      ShellModule(
        label: 'School messages',
        subtitle: 'Conversations with staff and families',
        icon: Icons.chat_bubble_outline,
        builder: (_) => const SchoolMessagesScreen(),
      ),
      ShellModule(
        label: 'Notices',
        subtitle: 'Publish, pin and moderate notices',
        icon: Icons.campaign_outlined,
        builder: (_) => const NoticesScreen(),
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
        child: ManagementHome(user: user, role: role),
      ),
      const ShellTab(
        label: 'People',
        icon: Icons.groups_outlined,
        child: DirectoryScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Academics',
        icon: Icons.menu_book_outlined,
        child: AcademicsScreen(embedded: true),
      ),
      const ShellTab(
        label: 'Finance',
        icon: Icons.account_balance_wallet_outlined,
        child: FinanceManagementScreen(embedded: true),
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
