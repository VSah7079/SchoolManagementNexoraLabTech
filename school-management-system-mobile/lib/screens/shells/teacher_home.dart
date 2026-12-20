import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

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
  List<Map<String, dynamic>> _homework = [];
  List<Map<String, dynamic>> _pendingSubmissions = [];
  List<Map<String, dynamic>> _leaves = [];
  List<Map<String, dynamic>> _notices = [];
  List<Map<String, dynamic>> _timetables = [];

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
      final results = await Future.wait([
        ApiService.get('/teachers', token: _token),
        ApiService.get('/academics/homework', token: _token).catchError((_) => []),
        ApiService.get('/academics/homework/submissions', token: _token)
            .catchError((_) => []),
        ApiService.get('/academics/assignments/submissions', token: _token)
            .catchError((_) => []),
        ApiService.get('/teachers/leaves', token: _token).catchError((_) => []),
        ApiService.get('/communication/notices', token: _token).catchError((_) => []),
        ApiService.get('/academics/timetable', token: _token).catchError((_) => []),
      ]);
      if (!mounted) return;
      final teachers = asList(results[0]);
      Map<String, dynamic> profile = {};
      for (final teacher in teachers) {
        if (teacher['userId']?.toString() == widget.user.id ||
            teacher['email']?.toString().toLowerCase() ==
                widget.user.email.toLowerCase()) {
          profile = teacher;
          break;
        }
      }

      final hwSubs = asList(results[2]);
      final asgSubs = asList(results[3]);
      final ungraded = [
        ...hwSubs.where((s) => s['status'] != 'GRADED'),
        ...asgSubs.where((s) => s['status'] != 'GRADED'),
      ];

      setState(() {
        _profile = profile;
        _homework = asList(results[1]);
        _pendingSubmissions = ungraded;
        _leaves = asList(results[4]);
        _notices = asList(results[5]);
        _timetables = asList(results[6]);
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

  List<Map<String, String>> _todaysPeriods() {
    final todayName = DateFormat('EEEE').format(DateTime.now());
    final teacherName =
        (_profile['name']?.toString() ?? widget.user.name).toLowerCase();
    final lastName = teacherName.split(' ').last;
    final periods = <Map<String, String>>[];

    for (final tt in _timetables) {
      final schedule = asMap(tt['schedule']);
      final daySchedule = asMap(schedule[todayName]);
      daySchedule.forEach((periodKey, rawSlot) {
        final slot = asMap(rawSlot);
        final slotTeacher = slot['teacher']?.toString().toLowerCase() ?? '';
        if (slot.isNotEmpty &&
            (slotTeacher.contains(teacherName) ||
                (lastName.isNotEmpty && slotTeacher.contains(lastName)))) {
          periods.add({
            'period': 'Period $periodKey',
            'subject': slot['subject']?.toString() ?? 'Class',
            'class': '${tt['className'] ?? ''} ${tt['section'] ?? ''}'.trim(),
            'room': slot['room']?.toString() ?? '',
          });
        }
      });
    }
    return periods;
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
    final rating = _profile['performanceRating'];
    final subjects = (_profile['subjects'] as List?)
            ?.map((s) => s.toString())
            .where((s) => s.isNotEmpty)
            .toList() ??
        <String>[];
    final detail = [
      if (department != null && department.isNotEmpty) department,
      if (employeeId != null && employeeId.isNotEmpty) 'ID $employeeId',
      if (rating != null) 'Rating $rating★',
    ].join(' • ');
    final assignments =
        (_profile['assignedClasses'] as List?)
            ?.whereType<Map>()
            .map((entry) => Map<String, dynamic>.from(entry))
            .where((entry) => (entry['className']?.toString() ?? '').isNotEmpty)
            .toList() ??
        <Map<String, dynamic>>[];

    final periods = _todaysPeriods();

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppHeroCard(
          role: widget.role,
          greeting: greetingForNow(),
          name: firstNameOf(name),
          schoolName: widget.user.schoolName ?? 'ABC Public School',
          caption: department != null && department.isNotEmpty
              ? '$department Department'
              : widget.role.tagline,
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Classroom pulse',
          subtitle: 'Live teaching tasks & school activity',
        ),
        const SizedBox(height: 11),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Assigned classes',
              value: '${assignments.isEmpty ? subjects.length : assignments.length}',
              icon: Icons.class_outlined,
              color: const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Pending grading',
              value: '${_pendingSubmissions.length}',
              icon: Icons.grading_rounded,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Active homework',
              value: '${_homework.length}',
              icon: Icons.assignment_outlined,
              color: const Color(0xFF2563EB),
            ),
            AppMetricTile(
              label: 'My leaves',
              value: '${_leaves.length}',
              icon: Icons.event_busy_outlined,
              color: const Color(0xFFD97706),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Faculty profile',
          subtitle: 'Staff credentials & subjects on record',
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
            subtitle: [
              if (detail.isNotEmpty) detail,
              if (subjects.isNotEmpty) 'Subjects: ${subjects.join(', ')}',
              email,
            ].join('\n'),
            icon: Icons.badge_outlined,
            color: widget.role.color,
          ),
        if (assignments.isNotEmpty) ...[
          const SizedBox(height: 14),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Assigned class access',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 13,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final entry in assignments)
                      AppStatusPill(
                        label: [
                          entry['className']?.toString() ?? '',
                          if ((entry['section']?.toString() ?? '').isNotEmpty)
                            'Sec ${entry['section']}',
                          if ((entry['subject']?.toString() ?? '').isNotEmpty &&
                              entry['subject']?.toString() != 'All subjects')
                            entry['subject'].toString(),
                        ].join(' • '),
                        color: const Color(0xFF0891B2),
                      ),
                  ],
                ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 20),
        AppSectionHeading(
          title: "Today's timetable",
          subtitle: DateFormat('EEEE, d MMM').format(DateTime.now()),
          trailing: TextButton(
            onPressed: () => _open(const TimetableScreen()),
            child: const Text('Full schedule'),
          ),
        ),
        const SizedBox(height: 8),
        if (periods.isEmpty)
          AppCampusRowTile(
            icon: Icons.calendar_month_outlined,
            color: const Color(0xFF2563EB),
            title: 'Open class timetable',
            subtitle: 'View weekly class & period allocations',
            onTap: () => _open(const TimetableScreen()),
          )
        else
          ...periods.take(4).map(
                (p) => AppCampusRowTile(
                  icon: Icons.schedule_rounded,
                  color: const Color(0xFF059669),
                  title: p['subject'] ?? 'Subject',
                  subtitle: '${p['class']} • ${p['room']}',
                  badgeText: p['period'],
                  badgeColor: const Color(0xFF059669),
                  onTap: () => _open(const TimetableScreen()),
                ),
              ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Classroom shortcuts',
          subtitle: 'Daily faculty tools',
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
        if (_notices.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'Campus notices',
            subtitle: 'Recent school circulars',
            trailing: TextButton(
              onPressed: () => _open(const NoticesScreen()),
              child: const Text('View all'),
            ),
          ),
          const SizedBox(height: 8),
          ..._notices.take(3).map(
                (n) => AppCampusRowTile(
                  icon: Icons.campaign_outlined,
                  color: const Color(0xFFD97706),
                  title: n['title']?.toString() ?? 'Notice',
                  subtitle: asDate(n['publishDate'] ?? n['createdAt']),
                  badgeText: (n['priority'] ?? 'INFO').toString().toUpperCase(),
                  badgeColor: const Color(0xFFD97706),
                  onTap: () => _open(const NoticesScreen()),
                ),
              ),
        ],
      ],
    );
  }
}
