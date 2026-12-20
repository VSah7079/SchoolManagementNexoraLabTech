import 'package:flutter/material.dart';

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
import '../student_attendance_screen.dart';
import '../student_id_screen.dart';
import '../student_library_screen.dart';
import '../student_planner_screen.dart';
import '../student_transport_screen.dart';
import '../timetable_screen.dart';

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
  List<Map<String, dynamic>> _fees = [];
  List<Map<String, dynamic>> _homework = [];
  List<Map<String, dynamic>> _assignments = [];
  List<Map<String, dynamic>> _results = [];
  List<Map<String, dynamic>> _notices = [];
  Map<String, dynamic> _transport = {};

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
        ApiService.get('/students/profile/me', token: _token),
        ApiService.get('/finance/fees', token: _token).catchError((_) => []),
        ApiService.get('/academics/homework', token: _token).catchError((_) => []),
        ApiService.get('/academics/assignments', token: _token).catchError((_) => []),
        ApiService.get('/academics/results', token: _token).catchError((_) => []),
        ApiService.get('/communication/notices', token: _token).catchError((_) => []),
        ApiService.get('/transport/me', token: _token).catchError((_) => null),
      ]);
      if (!mounted) return;
      setState(() {
        _profile = asMap(results[0]);
        _fees = asList(results[1]);
        _homework = asList(results[2]);
        _assignments = asList(results[3]);
        _results = asList(results[4]);
        _notices = asList(results[5]);
        _transport = asMap(results[6]);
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
      if (admission != null && admission.isNotEmpty) 'Adm $admission',
    ].join(' • ');

    final totalDue = _fees.fold<double>(0, (sum, fee) {
      final amount = asNumber(fee['amount']);
      final paid = asNumber(fee['paidAmount']);
      return sum + (amount - paid).clamp(0, amount);
    });

    double? avgPct;
    if (_results.isNotEmpty) {
      final obtained = _results.fold<double>(
        0,
        (s, r) => s + asNumber(r['marksObtained']),
      );
      final maximum = _results.fold<double>(
        0,
        (s, r) => s + (asNumber(r['maximumMarks']) > 0 ? asNumber(r['maximumMarks']) : 100),
      );
      if (maximum > 0) avgPct = (obtained / maximum) * 100;
    }

    final totalTasks = _homework.length + _assignments.length;

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppHeroCard(
          role: widget.role,
          greeting: greetingForNow(),
          name: firstNameOf(name),
          schoolName: widget.user.schoolName ?? 'ABC Public School',
          caption: details.isNotEmpty ? details : widget.role.tagline,
        ),
        const SizedBox(height: 16),
        AppInfoCard(
          title: name,
          subtitle: details.isEmpty ? 'Student profile' : details,
          icon: Icons.badge_outlined,
          color: widget.role.color,
          trailing: IconButton(
            tooltip: 'Open QR ID card',
            onPressed: () => _open(const StudentIdScreen()),
            icon: Icon(Icons.qr_code_2_rounded, color: widget.role.color, size: 28),
          ),
        ),
        const SizedBox(height: 16),
        const AppSectionHeading(
          title: 'Academic summary',
          subtitle: 'Live figures from your student ledger',
        ),
        const SizedBox(height: 10),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Attendance',
              value: attendance == null ? '—' : '${attendance.toStringAsFixed(0)}%',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
            ),
            AppMetricTile(
              label: totalDue > 0 ? 'Fee balance due' : 'Fee status',
              value: totalDue > 0 ? asCurrency(totalDue) : 'Cleared',
              icon: Icons.account_balance_wallet_outlined,
              color: totalDue > 0
                  ? const Color(0xFFDC2626)
                  : const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Tasks & homework',
              value: '$totalTasks',
              icon: Icons.assignment_outlined,
              color: const Color(0xFF2563EB),
            ),
            AppMetricTile(
              label: 'Exam average',
              value: avgPct == null ? '—' : '${avgPct.toStringAsFixed(1)}%',
              icon: Icons.insights_outlined,
              color: const Color(0xFF7C3AED),
            ),
          ],
        ),
        const SizedBox(height: 14),
        AppProgressCard(
          label: 'Attendance eligibility (75% CBSE norm)',
          value: attendance ?? 0,
          valueLabel: attendance == null
              ? '—'
              : '${attendance.toStringAsFixed(0)}%',
          color: (attendance ?? 0) >= 75
              ? const Color(0xFF059669)
              : const Color(0xFFD97706),
          caption: attendance == null
              ? 'Attendance details are not available yet.'
              : (attendance >= 75
                    ? 'Great consistency! You meet the 75% attendance requirement.'
                    : 'Attend regularly to reach the 75% attendance milestone.'),
        ),
        if (_transport.isNotEmpty) ...[
          const SizedBox(height: 16),
          AppCampusRowTile(
            icon: Icons.directions_bus_outlined,
            color: const Color(0xFFD97706),
            title: _transport['routeName']?.toString() ?? 'School bus route',
            subtitle:
                '${_transport['busNumber'] ?? 'Bus'} • Stop: ${_transport['pickupStop'] ?? 'Assigned'} • ETA: ${_transport['eta'] ?? 'On schedule'}',
            badgeText:
                (_transport['status'] ?? 'ON_ROUTE').toString().toUpperCase(),
            badgeColor: const Color(0xFF059669),
            onTap: () => _open(const StudentTransportScreen()),
          ),
        ],
        if (_homework.isNotEmpty || _assignments.isNotEmpty) ...[
          const SizedBox(height: 18),
          AppSectionHeading(
            title: 'Homework & assignments',
            subtitle: 'Active tasks published by your teachers',
            trailing: TextButton(
              onPressed: () => _open(const AcademicsScreen()),
              child: const Text('Open all'),
            ),
          ),
          const SizedBox(height: 8),
          ..._homework.take(2).map(
                (hw) => AppCampusRowTile(
                  icon: Icons.menu_book_outlined,
                  color: const Color(0xFF2563EB),
                  title: hw['title']?.toString() ?? 'Homework',
                  subtitle:
                      '${hw['subject'] ?? 'Subject'} • Due ${asDate(hw['dueDate'])}',
                  badgeText: 'HOMEWORK',
                  badgeColor: const Color(0xFF2563EB),
                  onTap: () => _open(const AcademicsScreen()),
                ),
              ),
          ..._assignments.take(2).map(
                (asg) => AppCampusRowTile(
                  icon: Icons.assignment_turned_in_outlined,
                  color: const Color(0xFF7C3AED),
                  title: asg['title']?.toString() ?? 'Assignment',
                  subtitle:
                      '${asg['subject'] ?? 'Subject'} • Max ${asg['maxMarks'] ?? 100} • Due ${asDate(asg['dueDate'])}',
                  badgeText: 'ASSIGNMENT',
                  badgeColor: const Color(0xFF7C3AED),
                  onTap: () => _open(const AcademicsScreen()),
                ),
              ),
        ],
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Your school day',
          subtitle: 'Learning tools & campus services',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
            AppQuickAction(
              title: 'Attendance',
              subtitle: 'Monthly calendar',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const StudentAttendanceScreen()),
            ),
            AppQuickAction(
              title: 'Study planner',
              subtitle: 'Tasks & exams',
              icon: Icons.event_note_outlined,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const StudentPlannerScreen()),
            ),
            AppQuickAction(
              title: 'Student ID',
              subtitle: 'QR identity card',
              icon: Icons.badge_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const StudentIdScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'Today’s periods',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const TimetableScreen()),
            ),
            AppQuickAction(
              title: 'Academics',
              subtitle: 'Homework & notes',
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
              subtitle: 'Marks & results',
              icon: Icons.insights_outlined,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const ProgressReportsScreen()),
            ),
            AppQuickAction(
              title: 'Library',
              subtitle: 'Books & loans',
              icon: Icons.local_library_outlined,
              color: const Color(0xFF4F46E5),
              onTap: () => _open(const StudentLibraryScreen()),
            ),
            AppQuickAction(
              title: 'Notices',
              subtitle: 'School circulars',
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
        if (_notices.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'School notices',
            subtitle: 'Latest announcements for students',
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
