import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

/// A single 360° view of a student: profile, guardians, attendance, fees and
/// results. Data is loaded lazily from the endpoints that already exist.
class StudentProfileScreen extends StatefulWidget {
  final Map<String, dynamic> student;
  final bool embedded;

  const StudentProfileScreen({
    super.key,
    required this.student,
    this.embedded = false,
  });

  @override
  State<StudentProfileScreen> createState() => _StudentProfileScreenState();
}

class _StudentProfileScreenState extends State<StudentProfileScreen> {
  bool _loading = true;
  String? _note;
  List<Map<String, dynamic>> _attendance = [];
  List<Map<String, dynamic>> _fees = [];
  List<Map<String, dynamic>> _results = [];
  List<Map<String, dynamic>> _exams = [];

  String get _token => AuthService().currentUser?.token ?? '';
  String get _id => idOf(widget.student);

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (_id.isEmpty) {
      setState(() {
        _loading = false;
        _note = 'This student record is missing an id.';
      });
      return;
    }
    setState(() {
      _loading = true;
      _note = null;
    });

    var failures = 0;
    Future<List<Map<String, dynamic>>> fetch(
      String path, {
      Map<String, String>? query,
    }) async {
      try {
        final response = await ApiService.get(
          path,
          token: _token,
          queryParameters: query,
        );
        return asList(response);
      } on Exception {
        failures++;
        return <Map<String, dynamic>>[];
      }
    }

    final results = await Future.wait([
      fetch('/students/$_id/attendance'),
      fetch('/finance/fees', query: {'studentId': _id}),
      fetch('/academics/results', query: {'studentId': _id}),
      fetch('/academics/exams'),
    ]);

    if (!mounted) return;
    setState(() {
      _attendance = results[0];
      _fees = results[1];
      _results = results[2];
      _exams = results[3];
      _loading = false;
      if (failures == results.length) {
        _note = 'Some details could not be loaded for this student.';
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Text('Student profile'),
              actions: [
                IconButton(
                  tooltip: 'Refresh',
                  onPressed: _load,
                  icon: const Icon(Icons.refresh_rounded),
                ),
              ],
            ),
      body: RefreshIndicator(onRefresh: _load, child: _buildBody()),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());

    final student = widget.student;
    final name = student['name']?.toString() ?? 'Student';
    final className = student['className']?.toString() ?? '';
    final section = student['section']?.toString() ?? '';
    final status = (student['status'] ?? 'ACTIVE').toString().toUpperCase();
    final attendancePct = _attendancePercentage();

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        _header(name, className, section, status),
        if (_note != null) ...[
          const SizedBox(height: 10),
          AppEmptyCard(message: _note!, icon: Icons.info_outline_rounded),
        ],
        const SizedBox(height: 16),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Attendance',
              value: '${attendancePct.toStringAsFixed(0)}%',
              icon: Icons.fact_check_outlined,
              color: attendancePct >= 75
                  ? const Color(0xFF059669)
                  : const Color(0xFFD97706),
            ),
            AppMetricTile(
              label: 'Outstanding fees',
              value: asCurrency(_outstanding()),
              icon: Icons.account_balance_wallet_outlined,
              color: _outstanding() > 0
                  ? const Color(0xFFDC2626)
                  : const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Subjects graded',
              value: _results.length.toString(),
              icon: Icons.insights_outlined,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Fee records',
              value: _fees.length.toString(),
              icon: Icons.receipt_long_outlined,
              color: const Color(0xFF2563EB),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Student details',
          subtitle: 'Admission and guardian information',
        ),
        const SizedBox(height: 10),
        AppCard(
          child: Column(
            children: [
              _detailRow(
                Icons.badge_outlined,
                'Admission number',
                student['admissionNumber']?.toString(),
              ),
              _detailRow(
                Icons.wc_outlined,
                'Gender',
                student['gender']?.toString(),
              ),
              _detailRow(
                Icons.cake_outlined,
                'Date of birth',
                asDate(student['dateOfBirth']),
              ),
              _detailRow(
                Icons.phone_outlined,
                'Contact',
                student['phone']?.toString(),
              ),
              _detailRow(
                Icons.man_outlined,
                'Father / guardian',
                student['fatherName']?.toString(),
              ),
              _detailRow(
                Icons.woman_outlined,
                'Mother / guardian',
                student['motherName']?.toString(),
                last: true,
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Attendance',
          subtitle: 'Recent class register entries',
        ),
        const SizedBox(height: 10),
        _attendanceCard(attendancePct),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Fees',
          subtitle: 'Billed, paid and outstanding',
        ),
        const SizedBox(height: 10),
        _feesCard(),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Results',
          subtitle: 'Subject-wise exam performance',
        ),
        const SizedBox(height: 10),
        _resultsCard(),
      ],
    );
  }

  Widget _header(String name, String className, String section, String status) {
    final details = [
      if (className.isNotEmpty) className,
      if (section.isNotEmpty) 'Section $section',
    ].join(' • ');
    final active = status == 'ACTIVE';

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF10213D), Color(0xFF2563EB)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(22),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 30,
            backgroundColor: Colors.white.withValues(alpha: 0.16),
            child: Text(
              initialOf(name),
              style: GoogleFonts.outfit(
                color: Colors.white,
                fontSize: 24,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                if (details.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    details,
                    style: GoogleFonts.outfit(
                      color: Colors.white.withValues(alpha: 0.82),
                      fontSize: 11,
                    ),
                  ),
                ],
                const SizedBox(height: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 9,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: (active ? const Color(0xFF10B981) : Colors.white)
                        .withValues(alpha: active ? 0.22 : 0.16),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    status,
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 9,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.6,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _detailRow(
    IconData icon,
    String label,
    String? value, {
    bool last = false,
  }) {
    if (value == null || value.trim().isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: EdgeInsets.only(bottom: last ? 0 : 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 16, color: appTextMuted),
          const SizedBox(width: 9),
          SizedBox(
            width: 118,
            child: Text(
              label,
              style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: GoogleFonts.outfit(
                color: appTextStrong,
                fontSize: 12,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  double _attendancePercentage() {
    if (_attendance.isEmpty) {
      return asNumber(widget.student['attendancePercentage']);
    }
    final present = _attendance
        .where((log) => (log['status'] ?? '').toString() == 'PRESENT')
        .length;
    return (present / _attendance.length) * 100;
  }

  Widget _attendanceCard(double percentage) {
    if (_attendance.isEmpty) {
      return const AppEmptyCard(
        message: 'No attendance has been recorded for this student yet.',
        icon: Icons.event_available_outlined,
      );
    }
    final present = _attendance
        .where((log) => (log['status'] ?? '').toString() == 'PRESENT')
        .length;
    final absent = _attendance
        .where((log) => (log['status'] ?? '').toString() == 'ABSENT')
        .length;
    final late = _attendance
        .where((log) => (log['status'] ?? '').toString() == 'LATE')
        .length;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  '${percentage.toStringAsFixed(0)}% present',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              Text(
                '${_attendance.length} entries',
                style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
              ),
            ],
          ),
          const SizedBox(height: 10),
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: LinearProgressIndicator(
              value: (percentage / 100).clamp(0, 1),
              minHeight: 8,
              backgroundColor: appSurfaceMuted,
              color: percentage >= 75
                  ? const Color(0xFF059669)
                  : const Color(0xFFD97706),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              _countPill('Present', present, const Color(0xFF059669)),
              const SizedBox(width: 8),
              _countPill('Absent', absent, const Color(0xFFDC2626)),
              const SizedBox(width: 8),
              _countPill('Late', late, const Color(0xFFD97706)),
            ],
          ),
          const SizedBox(height: 12),
          const Divider(height: 1),
          const SizedBox(height: 6),
          ..._attendance.take(5).map((log) {
            final status = (log['status'] ?? '').toString();
            final color = switch (status) {
              'PRESENT' => const Color(0xFF059669),
              'ABSENT' => const Color(0xFFDC2626),
              'LATE' => const Color(0xFFD97706),
              _ => appTextMuted,
            };
            return Padding(
              padding: const EdgeInsets.only(top: 7),
              child: Row(
                children: [
                  Icon(Icons.circle, size: 7, color: color),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      asDate(log['date'], pattern: 'EEE, d MMM yyyy'),
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 11,
                      ),
                    ),
                  ),
                  Text(
                    status.replaceAll('_', ' '),
                    style: GoogleFonts.outfit(
                      color: color,
                      fontSize: 9,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _countPill(String label, int count, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Column(
          children: [
            Text(
              count.toString(),
              style: GoogleFonts.outfit(
                color: color,
                fontSize: 15,
                fontWeight: FontWeight.w800,
              ),
            ),
            Text(label, style: GoogleFonts.outfit(color: color, fontSize: 9)),
          ],
        ),
      ),
    );
  }

  double _outstanding() {
    var due = 0.0;
    for (final fee in _fees) {
      final remaining = asNumber(fee['amount']) - asNumber(fee['paidAmount']);
      if (remaining > 0) due += remaining;
    }
    return due;
  }

  Widget _feesCard() {
    if (_fees.isEmpty) {
      return const AppEmptyCard(
        message: 'No fee records for this student.',
        icon: Icons.account_balance_wallet_outlined,
      );
    }
    var billed = 0.0;
    var paid = 0.0;
    for (final fee in _fees) {
      billed += asNumber(fee['amount']);
      paid += asNumber(fee['paidAmount']);
    }

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(child: _feeFigure('Billed', asCurrency(billed))),
              Expanded(child: _feeFigure('Paid', asCurrency(paid))),
              Expanded(
                child: _feeFigure(
                  'Due',
                  asCurrency(_outstanding()),
                  highlight: _outstanding() > 0,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          const Divider(height: 1),
          const SizedBox(height: 6),
          ..._fees.map((fee) {
            final status = (fee['status'] ?? 'UNPAID').toString();
            final color = switch (status) {
              'PAID' => const Color(0xFF059669),
              'PARTIALLY_PAID' => const Color(0xFFD97706),
              _ => const Color(0xFFDC2626),
            };
            return Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          fee['title']?.toString() ?? 'Fee',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        Text(
                          'Due ${asDate(fee['dueDate'])}',
                          style: GoogleFonts.outfit(
                            color: appTextMuted,
                            fontSize: 9,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    asCurrency(fee['amount']),
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 7,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: color.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      status.replaceAll('_', ' '),
                      style: GoogleFonts.outfit(
                        color: color,
                        fontSize: 8,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _feeFigure(String label, String value, {bool highlight = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: GoogleFonts.outfit(
            color: highlight ? const Color(0xFFDC2626) : appTextStrong,
            fontSize: 14,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }

  String _examName(String? examId) {
    for (final exam in _exams) {
      if (idOf(exam) == examId) return exam['name']?.toString() ?? 'Exam';
    }
    return 'Exam';
  }

  Widget _resultsCard() {
    if (_results.isEmpty) {
      return const AppEmptyCard(
        message: 'No results have been published for this student yet.',
        icon: Icons.insights_outlined,
      );
    }
    return Column(
      children: [
        for (final result in _results)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: AppCard(
              padding: const EdgeInsets.all(13),
              child: Row(
                children: [
                  Container(
                    height: 38,
                    width: 38,
                    decoration: BoxDecoration(
                      color: const Color(0xFF7C3AED).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(11),
                    ),
                    child: Center(
                      child: Text(
                        _gradeLetter(result),
                        style: GoogleFonts.outfit(
                          color: const Color(0xFF7C3AED),
                          fontSize: 14,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 11),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          result['subject']?.toString() ?? 'Subject',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          _examName(result['examId']?.toString()),
                          style: GoogleFonts.outfit(
                            color: appTextMuted,
                            fontSize: 9,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    '${asNumber(result['marksObtained']).toStringAsFixed(0)} / ${asNumber(result['maximumMarks']).toStringAsFixed(0)}',
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }

  String _gradeLetter(Map<String, dynamic> result) {
    final obtained = asNumber(result['marksObtained']);
    final maximum = asNumber(result['maximumMarks']);
    final pct = maximum <= 0 ? 0.0 : (obtained / maximum) * 100;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 60) return 'C';
    if (pct >= 40) return 'D';
    return 'E';
  }
}
