import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../services/api_service.dart';
import '../../services/auth_service.dart';
import '../../utils/json_utils.dart';
import '../../widgets/dashboard_kit.dart';
import '../../widgets/nexora_brand.dart';
import '../add_teacher_screen.dart';
import '../admissions_screen.dart';
import '../analytics_screen.dart';
import '../approval_center_screen.dart';
import '../at_risk_insights_screen.dart';
import '../attendance_screen.dart';
import '../audit_logs_screen.dart';
import '../automation_center_screen.dart';
import '../directory_screen.dart';
import '../fee_defaulters_screen.dart';
import '../finance_management_screen.dart';
import '../leave_requests_screen.dart';
import '../notices_screen.dart';
import '../school_administration_screen.dart';
import '../school_branding_screen.dart';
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
  Map<String, dynamic> _schoolProfile = {};
  Map<String, dynamic> _riskSummary = {};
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
        ApiService.get('/school/profile', token: _token).catchError((_) => null),
        ApiService.get('/academics/at-risk-insights', token: _token)
            .catchError((_) => null),
      ]);
      if (!mounted) return;
      final notices = results[1] as OfflineData;
      final riskPayload = asMap(results[3]);
      final profile = asMap(results[2]);
      if (profile.isNotEmpty) {
        await AuthService().updateSchoolBranding(profile);
      }
      if (!mounted) return;
      setState(() {
        _summary = asMap(results[0]);
        _notices = asList(notices.data);
        _stale = notices.isStale;
        _schoolProfile = profile;
        _riskSummary = asMap(riskPayload['summary']);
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

  Future<T?> _open<T>(Widget screen) {
    return Navigator.of(
      context,
    ).push<T>(MaterialPageRoute<T>(builder: (_) => screen));
  }

  Color _parseHexColor(String? hex, Color fallback) {
    if (hex == null || hex.isEmpty) return fallback;
    final clean = hex.replaceFirst('#', '');
    if (clean.length != 6) return fallback;
    final value = int.tryParse('FF$clean', radix: 16);
    return value == null ? fallback : Color(value);
  }

  Color _priorityColor(String priority) {
    switch (priority.toUpperCase()) {
      case 'CRITICAL':
      case 'URGENT':
        return const Color(0xFFDC2626);
      case 'WARNING':
      case 'HIGH':
        return const Color(0xFFD97706);
      default:
        return const Color(0xFF2563EB);
    }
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
    final wings = asList(_summary['wingDistribution']);
    final funnel = asList(_summary['admissionFunnel']);
    final leaveRequests = asList(_summary['leaveRequests']);
    final recentTransactions = asList(_summary['recentTransactions']);

    final schoolName =
        _schoolProfile['name']?.toString().isNotEmpty == true
        ? _schoolProfile['name'].toString()
        : (widget.user.schoolName ?? 'ABC Public School');
    final schoolCode = _schoolProfile['code']?.toString() ?? '';
    final board = _schoolProfile['affiliationBoard']?.toString() ?? '';
    final schoolLogo =
        _schoolProfile['logo']?.toString().isNotEmpty == true
        ? _schoolProfile['logo'].toString()
        : widget.user.schoolLogo;
    final schoolTagline =
        _schoolProfile['tagline']?.toString().isNotEmpty == true
        ? _schoolProfile['tagline'].toString()
        : widget.user.schoolTagline;
    final schoolSettings = asMap(_schoolProfile['settings']);
    final schoolBrandColor = schoolSettings['themeColor']?.toString().isNotEmpty == true
        ? parseBrandColor(schoolSettings['themeColor'].toString(), fallback: widget.role.color)
        : null;
    final schoolAddress = [
      _schoolProfile['address']?.toString() ?? '',
      _schoolProfile['city']?.toString() ?? '',
      _schoolProfile['state']?.toString() ?? '',
    ].map((s) => s.trim()).where((s) => s.isNotEmpty).join(', ');
    final needsBrandingSetup =
        (schoolLogo == null || schoolLogo.isEmpty) ||
        (_schoolProfile['city']?.toString().trim().isEmpty ?? true) ||
        (_schoolProfile['affiliationNo']?.toString().trim().isEmpty ?? true);
    final captionParts = <String>[
      widget.role.tagline,
      if (schoolCode.isNotEmpty) 'Code $schoolCode',
      if (board.isNotEmpty) board,
    ];

    final attendanceAvg = attendance['avgAttendance'];
    final presentToday = attendance['presentToday'] ?? 0;
    final totalToday = attendance['totalToday'] ?? counts['activeStudents'] ?? 0;
    final totalStudents = counts['totalStudents'] ?? 0;
    final activeStudents = counts['activeStudents'] ?? totalStudents;
    final totalTeachers = counts['totalTeachers'] ?? 0;
    final activeTeachers = counts['activeTeachers'] ?? totalTeachers;
    final pendingAdmissions = counts['pendingAdmissions'] ?? 0;
    final pendingLeaves = counts['pendingLeaves'] ?? 0;

    final feeTarget = asNumber(finance['totalFeeTarget']);
    final feeCollected = asNumber(finance['totalFeeCollected']);
    final feePending = asNumber(finance['totalFeePending']);
    final totalExpenses = asNumber(finance['totalExpenses']);
    final collectionRate = asNumber(finance['collectionRate']);

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppHeroCard(
          role: widget.role,
          greeting: greetingForNow(),
          name: firstNameOf(widget.user.name),
          schoolName: schoolName,
          caption: captionParts.join(' • '),
          schoolLogo: schoolLogo,
          schoolAddress: schoolAddress,
          schoolTagline: schoolTagline,
          brandColor: schoolBrandColor,
        ),
        if (needsBrandingSetup) ...[
          const SizedBox(height: 12),
          AppCampusRowTile(
            icon: Icons.palette_outlined,
            color: const Color(0xFF4F46E5),
            title: 'Complete school branding & logo',
            subtitle:
                'Upload logo, campus address & affiliation to sync across all portals',
            badgeText: 'SETUP',
            badgeColor: const Color(0xFF4F46E5),
            onTap: () async {
              final updated = await _open(const SchoolBrandingScreen());
              if (updated == true && mounted) _load();
            },
          ),
        ],
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Campus overview',
          subtitle: 'Live school figures synced with web portal',
        ),
        const SizedBox(height: 11),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Students ($activeStudents active)',
              value: '$totalStudents',
              icon: Icons.school_outlined,
              color: const Color(0xFF2563EB),
            ),
            AppMetricTile(
              label: 'Faculty ($activeTeachers active)',
              value: '$totalTeachers',
              icon: Icons.groups_outlined,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Present ($presentToday/$totalToday)',
              value: attendanceAvg == null ? '—' : '$attendanceAvg%',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Fees (${collectionRate.toStringAsFixed(0)}% collected)',
              value: asCurrency(feeCollected),
              icon: Icons.payments_outlined,
              color: const Color(0xFFD97706),
            ),
          ],
        ),
        const SizedBox(height: 11),
        LayoutBuilder(
          builder: (context, constraints) {
            final tiles = [
              AppCampusRowTile(
                icon: Icons.how_to_reg_outlined,
                color: const Color(0xFF0891B2),
                title: 'Admissions',
                subtitle: 'Active pipeline',
                trailingText: '$pendingAdmissions',
                onTap: () => _open(const AdmissionsScreen()),
              ),
              AppCampusRowTile(
                icon: Icons.approval_outlined,
                color: const Color(0xFFDC2626),
                title: 'Pending leaves',
                subtitle: 'Needs review',
                trailingText: '$pendingLeaves',
                onTap: () => _open(const LeaveRequestsScreen()),
              ),
            ];
            if (constraints.maxWidth < 340) {
              return Column(children: tiles);
            }
            return Row(
              children: [
                Expanded(child: tiles[0]),
                const SizedBox(width: 10),
                Expanded(child: tiles[1]),
              ],
            );
          },
        ),
        const SizedBox(height: 14),
        AppProgressCard(
          label: 'Fee collection velocity',
          value: collectionRate,
          valueLabel: '${collectionRate.toStringAsFixed(0)}%',
          color: const Color(0xFF2563EB),
          caption:
              'Target ${asCurrency(feeTarget)} • Pending ${asCurrency(feePending)} • Expenses ${asCurrency(totalExpenses)}',
        ),
        const SizedBox(height: 11),
        AppCampusRowTile(
          icon: Icons.radar_rounded,
          color: asNumber(_riskSummary['totalFlagged']) > 0
              ? const Color(0xFFDC2626)
              : const Color(0xFF059669),
          title: 'Retention & risk radar',
          subtitle: _riskSummary.isEmpty
              ? 'Scan attendance (<75%), overdue fees & exam scores'
              : '${asNumber(_riskSummary['totalFlagged']).round()} student(s) flagged • Overdue ${asCurrency(asNumber(_riskSummary['totalOverdueExposure']))}',
          trailingText: _riskSummary.isEmpty
              ? null
              : '${asNumber(_riskSummary['totalFlagged']).round()}',
          badgeText: asNumber(_riskSummary['totalFlagged']) > 0
              ? 'REVIEW'
              : 'HEALTHY',
          badgeColor: asNumber(_riskSummary['totalFlagged']) > 0
              ? const Color(0xFFDC2626)
              : const Color(0xFF059669),
          onTap: () => _open(const AtRiskInsightsScreen()),
        ),
        if (wings.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'School wings distribution',
            subtitle: 'Student enrollment across academic wings',
            trailing: TextButton(
              onPressed: () => _open(const DirectoryScreen()),
              child: const Text('Directory'),
            ),
          ),
          const SizedBox(height: 8),
          AppCard(
            child: Column(
              children: wings
                  .map(
                    (w) => AppWingBar(
                      label: w['wing']?.toString() ?? 'Wing',
                      count: asNumber(w['count']).round(),
                      percentage: asNumber(w['percentage']),
                      color: _parseHexColor(
                        w['color']?.toString(),
                        widget.role.color,
                      ),
                    ),
                  )
                  .toList(),
            ),
          ),
        ],
        if (funnel.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'Admissions funnel',
            subtitle: 'Enquiry to confirmed enrollment',
            trailing: TextButton(
              onPressed: () => _open(const AdmissionsScreen()),
              child: const Text('Open CRM'),
            ),
          ),
          const SizedBox(height: 8),
          AppCard(
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: funnel.map((stage) {
                final color = _parseHexColor(
                  stage['fill']?.toString(),
                  const Color(0xFF2563EB),
                );
                return Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 11,
                    vertical: 8,
                  ),
                  decoration: BoxDecoration(
                    color: color.withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: color.withValues(alpha: 0.25)),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        stage['name']?.toString() ?? '',
                        style: GoogleFonts.outfit(
                          color: appTextStrong,
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(width: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 6,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: color,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          '${stage['count'] ?? 0}',
                          style: GoogleFonts.outfit(
                            color: Colors.white,
                            fontSize: 10.5,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
        ],
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Quick actions',
          subtitle: 'School operations & administration',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
            AppQuickAction(
              title: 'Attendance',
              subtitle: 'Daily class register',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const AttendanceScreen()),
            ),
            AppQuickAction(
              title: 'Approval center',
              subtitle: 'Admissions & leaves',
              icon: Icons.approval_outlined,
              color: const Color(0xFFDC2626),
              onTap: () => _open(const ApprovalCenterScreen()),
            ),
            AppQuickAction(
              title: 'Add teacher',
              subtitle: 'Login & class access',
              icon: Icons.person_add_alt_1_rounded,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const AddTeacherScreen()),
            ),
            AppQuickAction(
              title: 'Fee follow-ups',
              subtitle: 'Pending dues & WA',
              icon: Icons.notifications_active_outlined,
              color: const Color(0xFFB45309),
              onTap: () => _open(const FeeDefaultersScreen()),
            ),
            AppQuickAction(
              title: 'Analytics',
              subtitle: 'Trends & insights',
              icon: Icons.insights_rounded,
              color: const Color(0xFF4F46E5),
              onTap: () => _open(const AnalyticsScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'Published periods',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const TimetableScreen()),
            ),
            AppQuickAction(
              title: 'Security audit',
              subtitle: 'Logs & compliance',
              icon: Icons.verified_user_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const AuditLogsScreen()),
            ),
            AppQuickAction(
              title: 'Auto-Pilot',
              subtitle: 'Alerts & daily cron',
              icon: Icons.auto_awesome_rounded,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const AutomationCenterScreen()),
            ),
            AppQuickAction(
              title: 'School branding',
              subtitle: 'Logo, address & setup',
              icon: Icons.palette_outlined,
              color: const Color(0xFF4F46E5),
              onTap: () async {
                final updated = await _open(const SchoolBrandingScreen());
                if (updated == true && mounted) _load();
              },
            ),
            AppQuickAction(
              title: 'School setup',
              subtitle: 'Classes & subjects',
              icon: Icons.settings_suggest_outlined,
              color: const Color(0xFF475569),
              onTap: () => _open(const SchoolAdministrationScreen()),
            ),
          ],
        ),
        if (leaveRequests.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'Leave queue',
            subtitle: 'Recent staff & student leave petitions',
            trailing: TextButton(
              onPressed: () => _open(const LeaveRequestsScreen()),
              child: const Text('Review all'),
            ),
          ),
          const SizedBox(height: 8),
          ...leaveRequests.take(3).map((req) {
            final applicant =
                req['applicantName']?.toString() ??
                req['teacherName']?.toString() ??
                req['studentName']?.toString() ??
                'Applicant';
            final status = (req['status'] ?? 'PENDING').toString().toUpperCase();
            final statusColor = status == 'APPROVED'
                ? const Color(0xFF059669)
                : status == 'REJECTED'
                ? const Color(0xFFDC2626)
                : const Color(0xFFD97706);
            return AppCampusRowTile(
              icon: Icons.event_busy_outlined,
              color: statusColor,
              title: applicant,
              subtitle:
                  '${req['leaveType'] ?? 'Leave'} • ${req['durationDays'] ?? 1} day(s)',
              badgeText: status,
              badgeColor: statusColor,
              onTap: () => _open(const LeaveRequestsScreen()),
            );
          }),
        ],
        if (recentTransactions.isNotEmpty) ...[
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'Recent fee receipts',
            subtitle: 'Latest verified school payments',
            trailing: TextButton(
              onPressed: () => _open(const FinanceManagementScreen()),
              child: const Text('Ledger'),
            ),
          ),
          const SizedBox(height: 8),
          ...recentTransactions.take(4).map((txn) {
            return AppCampusRowTile(
              icon: Icons.receipt_long_outlined,
              color: const Color(0xFF059669),
              title: txn['student']?.toString() ?? 'Student',
              subtitle:
                  '${txn['class'] ?? ''} • ${txn['method'] ?? 'UPI'} • ${txn['time'] ?? ''}',
              trailingText: txn['amount']?.toString(),
              badgeText: txn['id']?.toString(),
              badgeColor: const Color(0xFF059669),
              onTap: () => _open(const FinanceManagementScreen()),
            );
          }),
        ],
        const SizedBox(height: 20),
        AppSectionHeading(
          title: 'Campus notices',
          subtitle: 'Latest circulars & announcements',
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
          ..._notices.take(3).map((notice) {
            final priority = (notice['priority'] ?? 'INFO').toString();
            final pColor = _priorityColor(priority);
            final meta = [
              notice['category']?.toString(),
              asDate(notice['publishDate'] ?? notice['createdAt']),
              notice['audience']?.toString(),
            ].whereType<String>().where((t) => t.isNotEmpty).join(' • ');
            return AppCampusRowTile(
              icon: notice['pinned'] == true
                  ? Icons.push_pin_rounded
                  : Icons.campaign_outlined,
              color: pColor,
              title: notice['title']?.toString() ?? 'School notice',
              subtitle: meta,
              badgeText: priority.toUpperCase(),
              badgeColor: pColor,
              onTap: () => _open(const NoticesScreen()),
            );
          }),
      ],
    );
  }
}
