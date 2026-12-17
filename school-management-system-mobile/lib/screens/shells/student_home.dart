import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../services/api_service.dart';
import '../../utils/json_utils.dart';
import '../../widgets/dashboard_kit.dart';
import '../academics_screen.dart';
import '../fees_screen.dart';
import '../leave_requests_screen.dart';
import '../notices_screen.dart';
import '../progress_reports_screen.dart';
import '../timetable_screen.dart';
import '../student_attendance_screen.dart';
import '../student_id_screen.dart';
import '../student_planner_screen.dart';

class StudentHome extends StatefulWidget {
  final UserModel user;
  final RoleStyle role;

  const StudentHome({super.key, required this.user, required this.role});

  @override
  State<StudentHome> createState() => _StudentHomeState();
}

class _StudentHomeState extends State<StudentHome> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic> _profile = {};

  String get _token => widget.user.token!;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await ApiService.get(
        '/students/profile/me',
        token: _token,
      );
      if (!mounted) return;
      setState(() {
        _profile = asMap(response);
        _loading = false;
      });
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.message;
        _loading = false;
      });
    } on Exception catch (error) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load your student profile: $error';
        _loading = false;
      });
    }
  }

  Future<void> _open(Widget screen) {
    return Navigator.of(
      context,
    ).push(MaterialPageRoute<void>(builder: (_) => screen));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(onRefresh: _load, child: _buildBody()),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          const SizedBox(height: 40),
          AppErrorView(message: _error!, onRetry: _load),
        ],
      );
    }

    final name = _profile['name']?.toString() ?? widget.user.name;
    final className = _profile['className']?.toString();
    final section = _profile['section']?.toString();
    final admission = _profile['admissionNumber']?.toString();
    final attendance = _profile['attendancePercentage'] == null
        ? null
        : asNumber(_profile['attendancePercentage']).clamp(0, 100).toDouble();
    final details = [
      if (className != null && className.isNotEmpty) className,
      if (section != null && section.isNotEmpty) 'Section $section',
      if (admission != null && admission.isNotEmpty) 'Admission $admission',
    ].join(' • ');

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppHeroCard(
          role: widget.role,
          greeting: greetingForNow(),
          name: firstNameOf(widget.user.name),
          schoolName: widget.user.schoolName ?? 'Your school',
          caption: widget.role.tagline,
        ),
        const SizedBox(height: 20),
        AppInfoCard(
          title: name,
          subtitle: details.isEmpty ? 'Student profile' : details,
          icon: Icons.auto_stories_outlined,
          color: widget.role.color,
          trailing: CircleAvatar(
            radius: 18,
            backgroundColor: widget.role.color.withValues(alpha: 0.12),
            child: Text(
              initialOf(name),
              style: GoogleFonts.outfit(
                color: widget.role.color,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ),
        const SizedBox(height: 14),
        AppProgressCard(
          label: 'Attendance',
          value: attendance ?? 0,
          valueLabel: attendance == null
              ? '—'
              : '${attendance.toStringAsFixed(0)}%',
          color: widget.role.color,
          caption: attendance == null
              ? 'Attendance details are not available yet.'
              : 'Keep showing up and learning every day.',
        ),
        const SizedBox(height: 12),
        _AttendanceAchievement(attendance: attendance),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Your school day',
          subtitle: 'Learning updates and essentials',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
            AppQuickAction(
              title: 'Attendance',
              subtitle: 'Monthly attendance calendar',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const StudentAttendanceScreen()),
            ),
            AppQuickAction(
              title: 'Study planner',
              subtitle: 'Upcoming tasks and exams',
              icon: Icons.event_note_outlined,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const StudentPlannerScreen()),
            ),
            AppQuickAction(
              title: 'Student ID',
              subtitle: 'Show your QR ID card',
              icon: Icons.badge_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const StudentIdScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'Today’s classes',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const TimetableScreen()),
            ),
            AppQuickAction(
              title: 'Academics',
              subtitle: 'Homework & materials',
              icon: Icons.menu_book_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const AcademicsScreen()),
            ),
            AppQuickAction(
              title: 'Fees',
              subtitle: 'View or pay dues',
              icon: Icons.account_balance_wallet_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const FeesScreen()),
            ),
            AppQuickAction(
              title: 'Progress',
              subtitle: 'Reports & results',
              icon: Icons.insights_outlined,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const ProgressReportsScreen()),
            ),
            AppQuickAction(
              title: 'Notices',
              subtitle: 'School updates',
              icon: Icons.campaign_outlined,
              color: const Color(0xFFD97706),
              onTap: () => _open(const NoticesScreen()),
            ),
            AppQuickAction(
              title: 'Leave',
              subtitle: 'Apply for leave',
              icon: Icons.event_busy_outlined,
              color: const Color(0xFFB45309),
              onTap: () => _open(const LeaveRequestsScreen()),
            ),
          ],
        ),
      ],
    );
  }
}

class _AttendanceAchievement extends StatelessWidget {
  final double? attendance;

  const _AttendanceAchievement({required this.attendance});

  @override
  Widget build(BuildContext context) {
    final title = attendance == null
        ? 'Attendance in progress'
        : attendance! >= 90
        ? 'Attendance Star'
        : attendance! >= 75
        ? 'Consistent Learner'
        : 'Attendance in progress';
    final description = attendance == null
        ? 'Your attendance achievement will appear when the school shares your attendance.'
        : attendance! >= 75
        ? 'Great work showing up consistently. Keep it going!'
        : 'Attend regularly to reach the 75% attendance milestone.';
    return Card(
      child: ListTile(
        leading: Icon(
          attendance != null && attendance! >= 75
              ? Icons.emoji_events_outlined
              : Icons.flag_outlined,
          color: const Color(0xFFD97706),
        ),
        title: Text(title),
        subtitle: Text(description),
        trailing: attendance == null
            ? null
            : Text('${attendance!.toStringAsFixed(0)}%'),
      ),
    );
  }
}
