import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class StudentAttendanceScreen extends StatefulWidget {
  const StudentAttendanceScreen({super.key});

  @override
  State<StudentAttendanceScreen> createState() =>
      _StudentAttendanceScreenState();
}

class _StudentAttendanceScreenState extends State<StudentAttendanceScreen> {
  bool _loading = true;
  String? _error;
  List<Map<String, dynamic>> _records = [];
  DateTime _month = DateTime(DateTime.now().year, DateTime.now().month);

  String get _token => AuthService().currentUser?.token ?? '';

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
      final profile = asMap(
        await ApiService.get('/students/profile/me', token: _token),
      );
      final studentId = idOf(profile);
      if (studentId.isEmpty) {
        throw const ApiException('Your student profile could not be found.');
      }
      final response = await ApiService.get(
        '/students/$studentId/attendance',
        token: _token,
      );
      if (!mounted) return;
      setState(() {
        _records = asList(response);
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
        _error = 'Unable to load attendance: $error';
        _loading = false;
      });
    }
  }

  Map<DateTime, String> get _attendanceByDay {
    final result = <DateTime, String>{};
    for (final record in _records) {
      final date = DateTime.tryParse(record['date']?.toString() ?? '');
      if (date != null) {
        result[DateTime(date.year, date.month, date.day)] =
            record['status']?.toString().toUpperCase() ?? '';
      }
    }
    return result;
  }

  Color _statusColor(String? status) => switch (status) {
    'PRESENT' => const Color(0xFF059669),
    'ABSENT' => const Color(0xFFDC2626),
    'LATE' => const Color(0xFFD97706),
    'LEAVE' => const Color(0xFF64748B),
    _ => const Color(0xFF64748B),
  };

  @override
  Widget build(BuildContext context) {
    final statuses = _attendanceByDay.entries
        .where(
          (entry) =>
              entry.key.year == _month.year && entry.key.month == _month.month,
        )
        .map((entry) => entry.value)
        .toList();
    final counts = <String, int>{};
    for (final status in statuses) {
      counts.update(status, (count) => count + 1, ifAbsent: () => 1);
    }
    final totalMarked = statuses.length;
    final presentOrLate = (counts['PRESENT'] ?? 0) + (counts['LATE'] ?? 0);
    final pct = totalMarked > 0
        ? ((presentOrLate / totalMarked) * 100).round()
        : 0;

    return Scaffold(
      appBar: AppBar(title: const Text('Attendance Calendar')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Padding(
              padding: const EdgeInsets.all(16),
              child: Center(
                child: AppErrorView(message: _error!, onRetry: _load),
              ),
            )
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 32),
                children: [
                  AppPageBanner(
                    icon: Icons.calendar_month_rounded,
                    title: 'Monthly Attendance',
                    subtitle:
                        'Track daily attendance status, late marks, and approved leaves.',
                    accent: const Color(0xFF059669),
                    pills: [
                      AppBannerPill(
                        icon: Icons.verified_rounded,
                        label: '$pct% Presence (${DateFormat.MMM().format(_month)})',
                      ),
                      AppBannerPill(
                        icon: Icons.event_available_rounded,
                        label: '$totalMarked Marked Days',
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  _monthHeader(),
                  const SizedBox(height: 12),
                  AppMetricGrid(
                    children: [
                      AppMetricTile(
                        label: 'Present',
                        value: '${counts['PRESENT'] ?? 0}',
                        icon: Icons.check_circle_outline_rounded,
                        color: const Color(0xFF059669),
                      ),
                      AppMetricTile(
                        label: 'Absent',
                        value: '${counts['ABSENT'] ?? 0}',
                        icon: Icons.cancel_outlined,
                        color: const Color(0xFFDC2626),
                      ),
                      AppMetricTile(
                        label: 'Late',
                        value: '${counts['LATE'] ?? 0}',
                        icon: Icons.schedule_rounded,
                        color: const Color(0xFFD97706),
                      ),
                      AppMetricTile(
                        label: 'Leave',
                        value: '${counts['LEAVE'] ?? 0}',
                        icon: Icons.event_busy_outlined,
                        color: const Color(0xFF64748B),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  AppCard(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      children: [
                        _calendarGrid(),
                        const SizedBox(height: 14),
                        const Wrap(
                          spacing: 14,
                          runSpacing: 8,
                          children: [
                            _AttendanceLegend(
                              color: Color(0xFF059669),
                              label: 'Present',
                            ),
                            _AttendanceLegend(
                              color: Color(0xFFDC2626),
                              label: 'Absent',
                            ),
                            _AttendanceLegend(
                              color: Color(0xFFD97706),
                              label: 'Late',
                            ),
                            _AttendanceLegend(
                              color: Color(0xFF64748B),
                              label: 'Leave',
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                  const AppSectionHeading(
                    title: 'Recent Attendance',
                    subtitle: 'Latest 10 daily entries',
                  ),
                  const SizedBox(height: 10),
                  ..._recentRecords(),
                ],
              ),
            ),
    );
  }

  Widget _monthHeader() {
    final label = DateFormat.yMMMM().format(_month);
    final isCurrentMonth =
        _month.year == DateTime.now().year &&
        _month.month == DateTime.now().month;
    return AppCard(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
      child: Row(
        children: [
          IconButton(
            tooltip: 'Previous month',
            onPressed: () => setState(
              () => _month = DateTime(_month.year, _month.month - 1),
            ),
            icon: const Icon(Icons.chevron_left_rounded),
          ),
          Expanded(
            child: Text(
              label,
              textAlign: TextAlign.center,
              style: GoogleFonts.outfit(
                color: appTextStrong,
                fontSize: 16,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
          IconButton(
            tooltip: 'Next month',
            onPressed: isCurrentMonth
                ? null
                : () => setState(
                    () => _month = DateTime(_month.year, _month.month + 1),
                  ),
            icon: const Icon(Icons.chevron_right_rounded),
          ),
        ],
      ),
    );
  }

  Widget _calendarGrid() {
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    final firstWeekday = DateTime(_month.year, _month.month, 1).weekday - 1;
    final daysInMonth = DateTime(_month.year, _month.month + 1, 0).day;
    final statuses = _attendanceByDay;
    return Column(
      children: [
        Row(
          children: [
            for (final label in dayLabels)
              Expanded(
                child: Center(
                  child: Text(
                    label,
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextFaint,
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 7,
            mainAxisSpacing: 6,
            crossAxisSpacing: 6,
          ),
          itemCount: 42,
          itemBuilder: (context, index) {
            final day = index - firstWeekday + 1;
            if (day < 1 || day > daysInMonth) return const SizedBox.shrink();
            final date = DateTime(_month.year, _month.month, day);
            final status = statuses[date];
            final color = _statusColor(status);
            return Tooltip(
              message: status ?? 'No attendance recorded',
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: status == null
                      ? appSurfaceMuted
                      : color.withValues(alpha: 0.16),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: status == null ? appCardBorder : color,
                  ),
                ),
                child: Center(
                  child: Text(
                    '$day',
                    style: GoogleFonts.outfit(
                      color: status == null ? appTextMuted : color,
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ],
    );
  }

  List<Widget> _recentRecords() {
    final sorted = [..._records]
      ..sort((a, b) {
        final dateA = DateTime.tryParse(a['date']?.toString() ?? '');
        final dateB = DateTime.tryParse(b['date']?.toString() ?? '');
        return (dateB ?? DateTime(0)).compareTo(dateA ?? DateTime(0));
      });
    if (sorted.isEmpty) {
      return const [
        AppEmptyCard(
          message: 'No attendance has been recorded yet.',
          icon: Icons.fact_check_outlined,
        ),
      ];
    }
    return sorted.take(10).map((record) {
      final date = asDate(record['date']);
      final status = (record['status']?.toString() ?? 'Unknown').toUpperCase();
      final color = _statusColor(status);
      return AppCampusRowTile(
        icon: Icons.event_available_rounded,
        color: color,
        title: date.isEmpty ? 'Date unavailable' : date,
        subtitle: 'Daily campus register',
        badgeText: status,
        badgeColor: color,
      );
    }).toList();
  }
}

class _AttendanceLegend extends StatelessWidget {
  final Color color;
  final String label;

  const _AttendanceLegend({required this.color, required this.label});

  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      Container(
        width: 10,
        height: 10,
        decoration: BoxDecoration(color: color, shape: BoxShape.circle),
      ),
      const SizedBox(width: 5),
      Text(
        label,
        style: GoogleFonts.plusJakartaSans(
          color: appTextMuted,
          fontSize: 11.5,
          fontWeight: FontWeight.w600,
        ),
      ),
    ],
  );
}
