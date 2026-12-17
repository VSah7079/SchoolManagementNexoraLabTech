import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../services/api_service.dart';
import '../../utils/json_utils.dart';
import '../../widgets/dashboard_kit.dart';
import '../academics_screen.dart';
import '../add_teacher_screen.dart';
import '../admissions_screen.dart';
import '../analytics_screen.dart';
import '../attendance_screen.dart';
import '../directory_screen.dart';
import '../fee_defaulters_screen.dart';
import '../finance_management_screen.dart';
import '../notices_screen.dart';
import '../school_administration_screen.dart';
import '../school_calendar_screen.dart';
import '../timetable_screen.dart';

class ManagementHome extends StatefulWidget {
  final UserModel user;
  final RoleStyle role;

  const ManagementHome({super.key, required this.user, required this.role});

  @override
  State<ManagementHome> createState() => _ManagementHomeState();
}

class _ManagementHomeState extends State<ManagementHome> {
  bool _loading = true;
  bool _stale = false;
  String? _error;
  Map<String, dynamic> _summary = {};
  List<Map<String, dynamic>> _notices = [];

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
        ApiService.get('/academics/dashboard-summary', token: _token),
        ApiService.getWithCache(
          '/communication/notices',
          token: _token,
          cacheKey: '${widget.user.id}_notices',
        ),
      ]);
      if (!mounted) return;
      final notices = results[1] as OfflineData;
      setState(() {
        _summary = asMap(results[0]);
        _notices = asList(notices.data);
        _stale = notices.isStale;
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
        _error = 'Unable to load the school overview: $error';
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

    final counts = asMap(_summary['counts']);
    final attendance = asMap(_summary['attendance']);
    final finance = asMap(_summary['finance']);
    final attendanceAvg = attendance['avgAttendance'];
    final feeCollected = finance['totalFeeCollected'];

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
          title: 'School at a glance',
          subtitle: 'Live figures from your campus',
        ),
        const SizedBox(height: 11),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Students',
              value: counts['totalStudents']?.toString() ?? '—',
              icon: Icons.school_outlined,
              color: const Color(0xFF2563EB),
            ),
            AppMetricTile(
              label: 'Teachers',
              value: counts['totalTeachers']?.toString() ?? '—',
              icon: Icons.groups_outlined,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Attendance',
              value: attendanceAvg == null ? '—' : '$attendanceAvg%',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Fees collected',
              value: feeCollected == null ? '—' : asCurrency(feeCollected),
              icon: Icons.payments_outlined,
              color: const Color(0xFFD97706),
            ),
          ],
        ),
        const SizedBox(height: 16),
        AppProgressCard(
          label: 'Average attendance',
          value: asNumber(attendanceAvg),
          valueLabel: attendanceAvg == null ? '—' : '$attendanceAvg%',
          color: const Color(0xFF059669),
          caption: 'Across all classes for the current term',
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Quick actions',
          subtitle: 'Common leadership tasks',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
            AppQuickAction(
              title: 'Attendance',
              subtitle: 'Review the register',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const AttendanceScreen()),
            ),
            AppQuickAction(
              title: 'People',
              subtitle: 'Students & faculty',
              icon: Icons.groups_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const DirectoryScreen()),
            ),
            AppQuickAction(
              title: 'Add teacher',
              subtitle: 'Login & class access',
              icon: Icons.person_add_alt_1_rounded,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const AddTeacherScreen()),
            ),
            AppQuickAction(
              title: 'Academics',
              subtitle: 'Courses & results',
              icon: Icons.menu_book_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const AcademicsScreen()),
            ),
            AppQuickAction(
              title: 'Calendar',
              subtitle: 'School events',
              icon: Icons.event_note_outlined,
              color: const Color(0xFFD97706),
              onTap: () => _open(const SchoolCalendarScreen()),
            ),
            AppQuickAction(
              title: 'Admissions',
              subtitle: 'New enquiries',
              icon: Icons.how_to_reg_outlined,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const AdmissionsScreen()),
            ),
            AppQuickAction(
              title: 'Analytics',
              subtitle: 'Trends & insights',
              icon: Icons.insights_rounded,
              color: const Color(0xFF4F46E5),
              onTap: () => _open(const AnalyticsScreen()),
            ),
            AppQuickAction(
              title: 'Fee follow-ups',
              subtitle: 'Pending dues',
              icon: Icons.notifications_active_outlined,
              color: const Color(0xFFDC2626),
              onTap: () => _open(const FeeDefaultersScreen()),
            ),
            AppQuickAction(
              title: 'School setup',
              subtitle: 'Classes & subjects',
              icon: Icons.settings_suggest_outlined,
              color: const Color(0xFF475569),
              onTap: () => _open(const SchoolAdministrationScreen()),
            ),
            AppQuickAction(
              title: 'Finance',
              subtitle: 'Fees & expenses',
              icon: Icons.account_balance_outlined,
              color: const Color(0xFFB45309),
              onTap: () => _open(const FinanceManagementScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'Published periods',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF4F46E5),
              onTap: () => _open(const TimetableScreen()),
            ),
          ],
        ),
        const SizedBox(height: 20),
        AppSectionHeading(
          title: 'Recent notices',
          subtitle: 'Latest campus communication',
          trailing: TextButton(
            onPressed: () => _open(const NoticesScreen()),
            child: const Text('View all'),
          ),
        ),
        const SizedBox(height: 8),
        if (_stale)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(
              children: [
                const Icon(Icons.cloud_off_outlined, size: 14),
                const SizedBox(width: 6),
                Text(
                  'Showing saved notices',
                  style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
                ),
              ],
            ),
          ),
        if (_notices.isEmpty)
          const AppEmptyCard(
            message: 'No notices have been published yet.',
            icon: Icons.campaign_outlined,
          )
        else
          ..._notices.take(3).map(_buildNoticePreview),
      ],
    );
  }

  Widget _buildNoticePreview(Map<String, dynamic> notice) {
    final meta = [
      notice['category']?.toString(),
      asDate(notice['publishDate'] ?? notice['createdAt']),
    ].whereType<String>().where((text) => text.isNotEmpty).join(' • ');

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: AppCard(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            Container(
              height: 36,
              width: 36,
              decoration: BoxDecoration(
                color: widget.role.color.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(11),
              ),
              child: Icon(
                Icons.campaign_outlined,
                color: widget.role.color,
                size: 19,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    notice['title']?.toString() ?? 'School notice',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  if (meta.isNotEmpty)
                    Text(
                      meta,
                      style: GoogleFonts.outfit(
                        color: appTextMuted,
                        fontSize: 10,
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
