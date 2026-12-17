import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../services/api_service.dart';
import '../../utils/json_utils.dart';
import '../../widgets/dashboard_kit.dart';
import '../academics_screen.dart';
import '../attendance_screen.dart';
import '../leave_requests_screen.dart';
import '../notices_screen.dart';
import '../school_calendar_screen.dart';
import '../school_messages_screen.dart';
import '../timetable_screen.dart';

class TeacherHome extends StatefulWidget {
  final UserModel user;
  final RoleStyle role;

  const TeacherHome({super.key, required this.user, required this.role});

  @override
  State<TeacherHome> createState() => _TeacherHomeState();
}

class _TeacherHomeState extends State<TeacherHome> {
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
      final response = await ApiService.get('/teachers', token: _token);
      if (!mounted) return;
      final teachers = asList(response);
      Map<String, dynamic> profile = {};
      for (final teacher in teachers) {
        if (teacher['userId']?.toString() == widget.user.id) {
          profile = teacher;
          break;
        }
      }
      setState(() {
        _profile = profile;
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
        _error = 'Unable to load your teacher profile: $error';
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
    final department = _profile['department']?.toString();
    final employeeId = _profile['employeeId']?.toString();
    final email = _profile['email']?.toString() ?? widget.user.email;
    final detail = [
      if (department != null && department.isNotEmpty) department,
      if (employeeId != null && employeeId.isNotEmpty) 'ID $employeeId',
    ].join(' • ');
    final assignments =
        (_profile['assignedClasses'] as List?)
            ?.whereType<Map>()
            .map((entry) => Map<String, dynamic>.from(entry))
            .where((entry) => (entry['className']?.toString() ?? '').isNotEmpty)
            .toList() ??
        <Map<String, dynamic>>[];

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
        const AppSectionHeading(
          title: 'Your teaching profile',
          subtitle: 'Faculty details on record',
        ),
        const SizedBox(height: 11),
        if (_profile.isEmpty)
          const AppEmptyCard(
            message:
                'Your teacher profile is not linked yet. Please contact the school administrator.',
            icon: Icons.badge_outlined,
          )
        else
          AppInfoCard(
            title: name,
            subtitle: [if (detail.isNotEmpty) detail, email].join('\n'),
            icon: Icons.badge_outlined,
            color: widget.role.color,
          ),
        if (assignments.isNotEmpty) ...[
          const SizedBox(height: 20),
          const AppSectionHeading(
            title: 'My class access',
            subtitle: 'Classes assigned by the school office',
          ),
          const SizedBox(height: 11),
          AppCard(
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final entry in assignments)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 11,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0891B2).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      [
                        entry['className']?.toString() ?? '',
                        if ((entry['section']?.toString() ?? '').isNotEmpty)
                          'Section ${entry['section']}',
                        if ((entry['subject']?.toString() ?? '').isNotEmpty &&
                            entry['subject']?.toString() != 'All subjects')
                          entry['subject'].toString(),
                      ].join(' • '),
                      style: GoogleFonts.outfit(
                        color: const Color(0xFF0891B2),
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Today at a glance',
          subtitle: 'Your classroom shortcuts',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
            AppQuickAction(
              title: 'Attendance',
              subtitle: 'Mark your class',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const AttendanceScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'View periods',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const TimetableScreen()),
            ),
            AppQuickAction(
              title: 'Academics',
              subtitle: 'Homework & grading',
              icon: Icons.menu_book_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const AcademicsScreen()),
            ),
            AppQuickAction(
              title: 'Notices',
              subtitle: 'Publish updates',
              icon: Icons.campaign_outlined,
              color: const Color(0xFFD97706),
              onTap: () => _open(const NoticesScreen()),
            ),
            AppQuickAction(
              title: 'Messages',
              subtitle: 'Contact families',
              icon: Icons.chat_bubble_outline,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const SchoolMessagesScreen()),
            ),
            AppQuickAction(
              title: 'Leave',
              subtitle: 'Apply for leave',
              icon: Icons.event_busy_outlined,
              color: const Color(0xFFB45309),
              onTap: () => _open(const LeaveRequestsScreen()),
            ),
            AppQuickAction(
              title: 'Calendar',
              subtitle: 'School events',
              icon: Icons.event_note_outlined,
              color: const Color(0xFF475569),
              onTap: () => _open(const SchoolCalendarScreen()),
            ),
          ],
        ),
      ],
    );
  }
}
