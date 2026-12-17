import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
import 'academics_screen.dart';
import 'add_teacher_screen.dart';
import 'admissions_screen.dart';
import 'analytics_screen.dart';
import 'attendance_screen.dart';
import 'directory_screen.dart';
import 'fee_defaulters_screen.dart';
import 'fees_screen.dart';
import 'finance_management_screen.dart';
import 'leave_requests_screen.dart';
import 'notices_screen.dart';
import 'notifications_screen.dart';
import 'progress_reports_screen.dart';
import 'school_administration_screen.dart';
import 'school_calendar_screen.dart';
import 'school_messages_screen.dart';
import 'student_profile_screen.dart';
import 'teacher_profile_screen.dart';
import 'timetable_screen.dart';

/// One search box for the whole app: people, notices and every module the
/// signed-in role can open.
class GlobalSearchScreen extends StatefulWidget {
  const GlobalSearchScreen({super.key});

  @override
  State<GlobalSearchScreen> createState() => _GlobalSearchScreenState();
}

class _GlobalSearchScreenState extends State<GlobalSearchScreen> {
  final TextEditingController _controller = TextEditingController();
  bool _loading = true;
  String _query = '';
  List<Map<String, dynamic>> _students = [];
  List<Map<String, dynamic>> _teachers = [];
  List<Map<String, dynamic>> _notices = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token ?? '';
  bool get _isStaff =>
      const ['DIRECTOR', 'PRINCIPAL', 'ADMIN', 'TEACHER'].contains(_user.role);

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    Future<List<Map<String, dynamic>>> fetch(String path) async {
      try {
        return asList(await ApiService.get(path, token: _token));
      } on Exception {
        return <Map<String, dynamic>>[];
      }
    }

    final results = await Future.wait([
      if (_isStaff)
        fetch('/students')
      else
        Future.value(<Map<String, dynamic>>[]),
      if (_isStaff)
        fetch('/teachers')
      else
        Future.value(<Map<String, dynamic>>[]),
      fetch('/communication/notices'),
    ]);

    if (!mounted) return;
    setState(() {
      _students = results[0];
      _teachers = results[1];
      _notices = results[2];
      _loading = false;
    });
  }

  List<_SearchScreen> get _screens {
    final role = _user.role;
    final management = const ['DIRECTOR', 'PRINCIPAL', 'ADMIN'].contains(role);
    final staff = management || role == 'TEACHER';
    final screens = <_SearchScreen>[
      if (management)
        _SearchScreen(
          label: 'Analytics',
          subtitle: 'Fees, academics and admission charts',
          icon: Icons.insights_rounded,
          color: const Color(0xFF2563EB),
          builder: (_) => const AnalyticsScreen(),
        ),
      if (staff)
        _SearchScreen(
          label: 'Attendance',
          subtitle: 'Mark or review the class register',
          icon: Icons.fact_check_outlined,
          color: const Color(0xFF059669),
          builder: (_) => const AttendanceScreen(),
        ),
      if (staff)
        _SearchScreen(
          label: 'School directory',
          subtitle: 'Students and faculty records',
          icon: Icons.groups_outlined,
          color: const Color(0xFF2563EB),
          builder: (_) => const DirectoryScreen(),
        ),
      if (management)
        _SearchScreen(
          label: 'Add teacher',
          subtitle: 'Create a staff login and class access',
          icon: Icons.person_add_alt_1_rounded,
          color: const Color(0xFF0891B2),
          builder: (_) => const AddTeacherScreen(),
        ),
      if (management)
        _SearchScreen(
          label: 'Fee follow-ups',
          subtitle: 'Pending fees and WhatsApp reminders',
          icon: Icons.notifications_active_outlined,
          color: const Color(0xFFDC2626),
          builder: (_) => const FeeDefaultersScreen(),
        ),
      if (management)
        _SearchScreen(
          label: 'Finance',
          subtitle: 'Fee ledger, payments and expenses',
          icon: Icons.account_balance_outlined,
          color: const Color(0xFFB45309),
          builder: (_) => const FinanceManagementScreen(),
        )
      else if (role == 'STUDENT' || role == 'PARENT')
        _SearchScreen(
          label: 'Fees',
          subtitle: 'View dues and pay online',
          icon: Icons.account_balance_wallet_outlined,
          color: const Color(0xFF059669),
          builder: (_) => const FeesScreen(),
        ),
      _SearchScreen(
        label: 'Academics',
        subtitle: 'Homework, materials and exams',
        icon: Icons.menu_book_outlined,
        color: const Color(0xFF7C3AED),
        builder: (_) => const AcademicsScreen(),
      ),
      _SearchScreen(
        label: 'Timetable',
        subtitle: 'Class periods and teachers',
        icon: Icons.calendar_month_outlined,
        color: const Color(0xFF4F46E5),
        builder: (_) => const TimetableScreen(),
      ),
      _SearchScreen(
        label: 'Progress reports',
        subtitle: 'Exam results and performance',
        icon: Icons.insights_outlined,
        color: const Color(0xFF0891B2),
        builder: (_) => const ProgressReportsScreen(),
      ),
      _SearchScreen(
        label: 'Notices',
        subtitle: 'School announcements',
        icon: Icons.campaign_outlined,
        color: const Color(0xFFD97706),
        builder: (_) => const NoticesScreen(),
      ),
      _SearchScreen(
        label: 'Calendar & reminders',
        subtitle: 'School events and registrations',
        icon: Icons.event_note_outlined,
        color: const Color(0xFFD97706),
        builder: (_) => const SchoolCalendarScreen(),
      ),
      _SearchScreen(
        label: 'Leave requests',
        subtitle: 'Apply and track leave',
        icon: Icons.event_busy_outlined,
        color: const Color(0xFFB45309),
        builder: (_) => const LeaveRequestsScreen(),
      ),
      _SearchScreen(
        label: 'School messages',
        subtitle: 'Conversations with the school',
        icon: Icons.chat_bubble_outline,
        color: const Color(0xFF059669),
        builder: (_) => const SchoolMessagesScreen(),
      ),
      if (management)
        _SearchScreen(
          label: 'Admissions',
          subtitle: 'Enquiries, stages and registration',
          icon: Icons.how_to_reg_outlined,
          color: const Color(0xFF0891B2),
          builder: (_) => const AdmissionsScreen(),
        ),
      if (management)
        _SearchScreen(
          label: 'School administration',
          subtitle: 'Profile, classes, sections and years',
          icon: Icons.settings_suggest_outlined,
          color: const Color(0xFF475569),
          builder: (_) => const SchoolAdministrationScreen(),
        ),
      _SearchScreen(
        label: 'Notifications',
        subtitle: 'Your account alerts',
        icon: Icons.notifications_none_rounded,
        color: const Color(0xFF2563EB),
        builder: (_) => const NotificationsScreen(),
      ),
    ];
    return screens;
  }

  bool _matches(String value) =>
      value.toLowerCase().contains(_query.trim().toLowerCase());

  List<_SearchScreen> get _visibleScreens {
    if (_query.trim().isEmpty) return _screens;
    return _screens
        .where((screen) => _matches('${screen.label} ${screen.subtitle}'))
        .toList();
  }

  List<Map<String, dynamic>> get _visibleStudents => _query.trim().isEmpty
      ? <Map<String, dynamic>>[]
      : _students
            .where((student) {
              final text = [
                student['name'],
                student['className'],
                student['section'],
                student['admissionNumber'],
                student['phone'],
              ].join(' ');
              return _matches(text);
            })
            .take(8)
            .toList();

  List<Map<String, dynamic>> get _visibleTeachers => _query.trim().isEmpty
      ? <Map<String, dynamic>>[]
      : _teachers
            .where((teacher) {
              final text = [
                teacher['name'],
                teacher['department'],
                teacher['employeeId'],
                teacher['email'],
                (teacher['subjects'] as List?)?.join(' '),
              ].join(' ');
              return _matches(text);
            })
            .take(8)
            .toList();

  List<Map<String, dynamic>> get _visibleNotices => _query.trim().isEmpty
      ? <Map<String, dynamic>>[]
      : _notices
            .where((notice) {
              final text = [
                notice['title'],
                notice['content'],
                notice['category'],
              ].join(' ');
              return _matches(text);
            })
            .take(8)
            .toList();

  Future<void> _open(Widget screen) async {
    await Navigator.of(
      context,
    ).push(MaterialPageRoute<void>(builder: (_) => screen));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          controller: _controller,
          autofocus: true,
          textInputAction: TextInputAction.search,
          onChanged: (value) => setState(() => _query = value),
          decoration: const InputDecoration(
            hintText: 'Search students, notices or a screen…',
            border: InputBorder.none,
            enabledBorder: InputBorder.none,
            focusedBorder: InputBorder.none,
            filled: false,
          ),
        ),
        actions: [
          if (_query.isNotEmpty)
            IconButton(
              tooltip: 'Clear search',
              onPressed: () {
                _controller.clear();
                setState(() => _query = '');
              },
              icon: const Icon(Icons.close_rounded),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(onRefresh: _load, child: _buildResults()),
    );
  }

  Widget _buildResults() {
    final screens = _visibleScreens;
    final students = _visibleStudents;
    final teachers = _visibleTeachers;
    final notices = _visibleNotices;
    final hasQuery = _query.trim().isNotEmpty;
    final noMatches =
        hasQuery &&
        screens.isEmpty &&
        students.isEmpty &&
        teachers.isEmpty &&
        notices.isEmpty;

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        if (!hasQuery)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: AppInfoCard(
              title: 'Search everything',
              subtitle:
                  'Start typing a name, admission number, notice or module.',
              icon: Icons.search_rounded,
              color: const Color(0xFF2563EB),
            ),
          ),
        if (noMatches)
          const AppEmptyCard(
            message: 'No students, notices or screens match this search.',
            icon: Icons.search_off_rounded,
          ),
        if (students.isNotEmpty) ...[
          const AppSectionHeading(
            title: 'Students',
            subtitle: 'Tap to open the 360° profile',
          ),
          const SizedBox(height: 8),
          ...students.map(
            (student) => _personTile(
              name: student['name']?.toString() ?? 'Student',
              subtitle: [
                student['className'],
                student['section'],
                student['admissionNumber'],
              ].whereType<String>().join(' • '),
              icon: Icons.person_outline,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(StudentProfileScreen(student: student)),
            ),
          ),
          const SizedBox(height: 14),
        ],
        if (teachers.isNotEmpty) ...[
          const AppSectionHeading(
            title: 'Teachers',
            subtitle: 'Tap to open the faculty profile',
          ),
          const SizedBox(height: 8),
          ...teachers.map(
            (teacher) => _personTile(
              name: teacher['name']?.toString() ?? 'Teacher',
              subtitle: [
                teacher['department'],
                teacher['employeeId'],
                teacher['email'],
              ].whereType<String>().join(' • '),
              icon: Icons.school_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(TeacherProfileScreen(teacher: teacher)),
            ),
          ),
          const SizedBox(height: 14),
        ],
        if (notices.isNotEmpty) ...[
          const AppSectionHeading(
            title: 'Notices',
            subtitle: 'Matching announcements',
          ),
          const SizedBox(height: 8),
          ...notices.map(
            (notice) => _personTile(
              name: notice['title']?.toString() ?? 'Notice',
              subtitle: [
                notice['category'],
                asDate(notice['publishDate'] ?? notice['createdAt']),
              ].whereType<String>().join(' • '),
              icon: Icons.campaign_outlined,
              color: const Color(0xFFD97706),
              onTap: () => _showNotice(notice),
            ),
          ),
          const SizedBox(height: 14),
        ],
        if (screens.isNotEmpty) ...[
          AppSectionHeading(
            title: hasQuery ? 'Screens' : 'Jump to',
            subtitle: 'Modules available for your role',
          ),
          const SizedBox(height: 8),
          ...screens.map(
            (screen) => _personTile(
              name: screen.label,
              subtitle: screen.subtitle,
              icon: screen.icon,
              color: screen.color,
              onTap: () => _open(screen.builder(context)),
            ),
          ),
        ],
      ],
    );
  }

  Widget _personTile({
    required String name,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: AppCard(
        padding: EdgeInsets.zero,
        child: Material(
          type: MaterialType.transparency,
          child: ListTile(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(18),
            ),
            leading: CircleAvatar(
              radius: 19,
              backgroundColor: color.withValues(alpha: 0.1),
              child: Icon(icon, color: color, size: 19),
            ),
            title: Text(
              name,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: GoogleFonts.outfit(
                color: appTextStrong,
                fontSize: 13,
                fontWeight: FontWeight.w700,
              ),
            ),
            subtitle: subtitle.isEmpty
                ? null
                : Text(
                    subtitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.outfit(
                      color: appTextMuted,
                      fontSize: 10,
                    ),
                  ),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: onTap,
          ),
        ),
      ),
    );
  }

  Future<void> _showNotice(Map<String, dynamic> notice) async {
    await showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.sizeOf(context).height * 0.8,
          ),
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  notice['title']?.toString() ?? 'Notice',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  [
                    notice['category'],
                    asDate(notice['publishDate'] ?? notice['createdAt']),
                  ].whereType<String>().join(' • '),
                  style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
                ),
                const SizedBox(height: 14),
                Text(
                  notice['content']?.toString() ?? '',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 12,
                    height: 1.5,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SearchScreen {
  final String label;
  final String subtitle;
  final IconData icon;
  final Color color;
  final WidgetBuilder builder;

  const _SearchScreen({
    required this.label,
    required this.subtitle,
    required this.icon,
    required this.color,
    required this.builder,
  });
}
