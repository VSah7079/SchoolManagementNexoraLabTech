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
import '../school_calendar_screen.dart';
import '../school_messages_screen.dart';
import '../student_transport_screen.dart';
import '../timetable_screen.dart';

class ParentHome extends StatefulWidget {
  final UserModel user;
  final RoleStyle role;

  const ParentHome({super.key, required this.user, required this.role});

  @override
  State<ParentHome> createState() => _ParentHomeState();
}

class _ParentHomeState extends State<ParentHome> {
  bool _loading = true;
  String? _error;
  List<Map<String, dynamic>> _children = [];
  int _selectedChildIndex = 0;
  List<Map<String, dynamic>> _fees = [];
  List<Map<String, dynamic>> _results = [];
  List<Map<String, dynamic>> _homework = [];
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
      final parentProfile = await ApiService.get(
        '/parents/profile/me',
        token: _token,
      );
      final children = asList(asMap(parentProfile)['children']);
      if (_selectedChildIndex >= children.length) {
        _selectedChildIndex = 0;
      }
      final activeChildId = children.isNotEmpty
          ? idOf(children[_selectedChildIndex])
          : null;

      final results = await Future.wait([
        ApiService.get(
          '/finance/fees',
          token: _token,
          queryParameters: activeChildId != null && activeChildId.isNotEmpty
              ? {'studentId': activeChildId}
              : null,
        ).catchError((_) => []),
        ApiService.get(
          '/academics/results',
          token: _token,
          queryParameters: activeChildId != null && activeChildId.isNotEmpty
              ? {'studentId': activeChildId}
              : null,
        ).catchError((_) => []),
        ApiService.get('/academics/homework', token: _token).catchError((_) => []),
        ApiService.get('/communication/notices', token: _token).catchError((_) => []),
        ApiService.get(
          '/transport/me',
          token: _token,
          queryParameters: activeChildId != null && activeChildId.isNotEmpty
              ? {'studentId': activeChildId}
              : null,
        ).catchError((_) => null),
      ]);
      if (!mounted) return;
      setState(() {
        _children = children;
        _fees = asList(results[0]);
        _results = asList(results[1]);
        _homework = asList(results[2]);
        _notices = asList(results[3]);
        _transport = asMap(results[4]);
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
        _error = 'Unable to load your family profile: $error';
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

    final activeChild =
        _children.isNotEmpty ? _children[_selectedChildIndex] : null;
    final attendance = activeChild?['attendancePercentage'] == null
        ? null
        : asNumber(activeChild!['attendancePercentage']).clamp(0, 100).toDouble();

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

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppHeroCard(
          role: widget.role,
          greeting: greetingForNow(),
          name: firstNameOf(widget.user.name),
          schoolName: widget.user.schoolName ?? 'ABC Public School',
          caption: widget.role.tagline,
        ),
        const SizedBox(height: 20),
        AppSectionHeading(
          title: 'Your children',
          subtitle: _children.isEmpty
              ? 'Student accounts linked to your family'
              : '${_children.length} linked student${_children.length == 1 ? '' : 's'}',
        ),
        const SizedBox(height: 11),
        if (_children.isEmpty)
          const AppEmptyCard(
            message:
                'No student account is linked yet. Contact the school office to connect your child.',
            icon: Icons.family_restroom_outlined,
          )
        else ...[
          if (_children.length > 1) ...[
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (var i = 0; i < _children.length; i++)
                  ChoiceChip(
                    selected: i == _selectedChildIndex,
                    label: Text(
                      '${_children[i]['name'] ?? 'Student'} (${_children[i]['className'] ?? ''})',
                    ),
                    onSelected: (_) {
                      setState(() => _selectedChildIndex = i);
                      _load();
                    },
                  ),
              ],
            ),
            const SizedBox(height: 10),
          ],
          _buildChildCard(activeChild!),
          const SizedBox(height: 14),
          AppMetricGrid(
            children: [
              AppMetricTile(
                label: 'Ward attendance',
                value: attendance == null
                    ? '—'
                    : '${attendance.toStringAsFixed(0)}%',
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
                label: 'Academic avg',
                value: avgPct == null ? '—' : '${avgPct.toStringAsFixed(1)}%',
                icon: Icons.insights_outlined,
                color: const Color(0xFF7C3AED),
              ),
              AppMetricTile(
                label: 'Active homework',
                value: '${_homework.length}',
                icon: Icons.assignment_outlined,
                color: const Color(0xFF2563EB),
              ),
            ],
          ),
          if (_transport.isNotEmpty) ...[
            const SizedBox(height: 14),
            AppCampusRowTile(
              icon: Icons.directions_bus_filled_rounded,
              color: const Color(0xFF0891B2),
              title: _transport['routeName']?.toString() ?? 'School bus route',
              subtitle:
                  '${_transport['vehicleNumber'] ?? 'Bus'} • Pickup ${_transport['pickupStop'] ?? 'Stop'} (${_transport['pickupTime'] ?? ''})${(_transport['estimatedArrival']?.toString() ?? '').isNotEmpty ? ' • ETA ${_transport['estimatedArrival']}' : ''}',
              badgeText:
                  (_transport['status'] ?? 'SCHEDULED').toString().replaceAll('_', ' '),
              badgeColor: const Color(0xFF0891B2),
              onTap: () => _open(
                StudentTransportScreen(
                  initialStudentId: idOf(activeChild),
                ),
              ),
            ),
          ],
        ],
        if (_homework.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: "Child's homework",
            subtitle: 'Recent tasks assigned by class teachers',
            trailing: TextButton(
              onPressed: () => _open(const AcademicsScreen()),
              child: const Text('View all'),
            ),
          ),
          const SizedBox(height: 8),
          ..._homework.take(3).map(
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
        ],
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Family shortcuts',
          subtitle: 'Stay up to date with school life',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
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
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const ProgressReportsScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'Class schedules',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const TimetableScreen()),
            ),
            AppQuickAction(
              title: 'Notices',
              subtitle: 'School updates',
              icon: Icons.campaign_outlined,
              color: const Color(0xFFD97706),
              onTap: () => _open(const NoticesScreen()),
            ),
            AppQuickAction(
              title: 'Messages',
              subtitle: 'Contact the school',
              icon: Icons.chat_bubble_outline,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const SchoolMessagesScreen()),
            ),
            AppQuickAction(
              title: 'School bus',
              subtitle: 'Live route & stops',
              icon: Icons.directions_bus_outlined,
              color: const Color(0xFF0891B2),
              onTap: () => _open(
                StudentTransportScreen(
                  initialStudentId: activeChild == null ? null : idOf(activeChild),
                ),
              ),
            ),
            AppQuickAction(
              title: 'Leave',
              subtitle: 'Apply for your child',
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
            subtitle: 'Latest announcements for families',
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

  Widget _buildChildCard(Map<String, dynamic> child) {
    final name = child['name']?.toString() ?? 'Student';
    final details = [
      child['className']?.toString(),
      if (child['section'] != null) 'Section ${child['section']}',
      if (child['admissionNumber'] != null)
        'Admission ${child['admissionNumber']}',
    ].whereType<String>().where((text) => text.isNotEmpty).join(' • ');

    return AppCard(
      padding: const EdgeInsets.all(14),
      child: Row(
        children: [
          CircleAvatar(
            radius: 22,
            backgroundColor: widget.role.color.withValues(alpha: 0.1),
            child: Text(
              initialOf(name),
              style: GoogleFonts.outfit(
                color: widget.role.color,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.outfit(
                          color: appTextStrong,
                          fontSize: 14,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    const SizedBox(width: 6),
                    const AppStatusPill(
                      label: 'ACTIVE',
                      color: Color(0xFF059669),
                    ),
                  ],
                ),
                const SizedBox(height: 3),
                Text(
                  details.isEmpty ? 'Student account' : details,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: appTextMuted,
                    fontSize: 10.5,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            tooltip: 'View progress reports',
            onPressed: () => _open(const ProgressReportsScreen()),
            icon: Icon(Icons.chevron_right_rounded, color: widget.role.color),
          ),
        ],
      ),
    );
  }
}
