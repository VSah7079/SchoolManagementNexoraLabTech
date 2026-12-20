import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
import 'fee_defaulters_screen.dart';
import 'progress_reports_screen.dart';

class AtRiskInsightsScreen extends StatefulWidget {
  const AtRiskInsightsScreen({super.key});

  @override
  State<AtRiskInsightsScreen> createState() => _AtRiskInsightsScreenState();
}

class _AtRiskInsightsScreenState extends State<AtRiskInsightsScreen> {
  bool _loading = true;
  String? _error;
  String _search = '';
  String _filter = 'ALL';
  Map<String, dynamic> _summary = {};
  List<Map<String, dynamic>> _flagged = [];

  String get _token => AuthService().currentUser?.token ?? '';

  static const _filters = [
    ('ALL', 'All Alerts'),
    ('HIGH', 'High Priority'),
    ('ATTENDANCE', 'Attendance <75%'),
    ('FEES', 'Overdue Fees'),
    ('ACADEMICS', 'Academics'),
  ];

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
        '/academics/at-risk-insights',
        token: _token,
      );
      if (!mounted) return;
      final map = asMap(response);
      setState(() {
        _summary = asMap(map['summary']);
        _flagged = asList(map['flaggedStudents']);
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
        _error = 'Unable to load student retention alerts: $error';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> get _visible {
    final q = _search.trim().toLowerCase();
    return _flagged.where((item) {
      final riskLevel = (item['riskLevel'] ?? 'MEDIUM').toString().toUpperCase();
      final categories = (item['categories'] is List)
          ? (item['categories'] as List).map((e) => e.toString().toUpperCase()).toSet()
          : <String>{};

      if (_filter == 'HIGH' && riskLevel != 'HIGH') return false;
      if (_filter != 'ALL' &&
          _filter != 'HIGH' &&
          !categories.contains(_filter)) {
        return false;
      }

      if (q.isEmpty) return true;
      final reasons = (item['reasons'] is List)
          ? (item['reasons'] as List).join(' ')
          : '';
      return [
        item['name']?.toString() ?? '',
        item['className']?.toString() ?? '',
        item['section']?.toString() ?? '',
        item['admissionNumber']?.toString() ?? '',
        reasons,
      ].join(' ').toLowerCase().contains(q);
    }).toList();
  }

  Future<void> _copyOutreach(Map<String, dynamic> student) async {
    final name = student['name']?.toString() ?? 'your ward';
    final school = AuthService().currentUser?.schoolName ?? 'the school';
    final reasons = (student['reasons'] is List)
        ? (student['reasons'] as List).join('; ')
        : 'academic/attendance attention needed';
    final msg =
        'Dear Parent, from $school Principal Desk regarding $name (${student['className'] ?? ''} ${student['section'] ?? ''}): $reasons. Kindly coordinate with the school office at your earliest convenience.';
    await Clipboard.setData(ClipboardData(text: msg));
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Copied guardian alert for $name.'),
        backgroundColor: const Color(0xFF059669),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Retention & risk radar'),
        actions: [
          IconButton(
            tooltip: 'Re-scan campus data',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : _buildContent(),
    );
  }

  Widget _buildContent() {
    final totalFlagged = asNumber(_summary['totalFlagged']).round();
    final attendanceRisk = asNumber(_summary['attendanceRiskCount']).round();
    final academicRisk = asNumber(_summary['academicRiskCount']).round();
    final overdueExposure = asNumber(_summary['totalOverdueExposure']);
    final visible = _visible;

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [
                  Color(0xFF070D1D),
                  Color(0xFF1E293B),
                  Color(0xFFDC2626),
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(22),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(13),
                      ),
                      child: const Icon(
                        Icons.radar_rounded,
                        color: Colors.white,
                        size: 24,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Principal Early-Warning Radar',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Live cross-module scan of attendance, marks & overdue dues',
                            style: GoogleFonts.plusJakartaSans(
                              color: Colors.white.withValues(alpha: 0.86),
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          AppMetricGrid(
            children: [
              AppMetricTile(
                label: 'Students flagged',
                value: '$totalFlagged',
                icon: Icons.warning_amber_rounded,
                color: const Color(0xFFDC2626),
              ),
              AppMetricTile(
                label: 'Attendance <75%',
                value: '$attendanceRisk',
                icon: Icons.fact_check_outlined,
                color: const Color(0xFFD97706),
              ),
              AppMetricTile(
                label: 'Overdue exposure',
                value: asCurrency(overdueExposure),
                icon: Icons.account_balance_wallet_outlined,
                color: const Color(0xFFB45309),
              ),
              AppMetricTile(
                label: 'Academic watch',
                value: '$academicRisk',
                icon: Icons.school_outlined,
                color: const Color(0xFF7C3AED),
              ),
            ],
          ),
          const SizedBox(height: 16),
          TextField(
            onChanged: (val) => setState(() => _search = val),
            decoration: const InputDecoration(
              hintText: 'Search student, class, admission no or reason...',
              prefixIcon: Icon(Icons.search_rounded, size: 20),
            ),
          ),
          const SizedBox(height: 10),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: _filters.map((entry) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    selected: _filter == entry.$1,
                    label: Text(entry.$2),
                    onSelected: (_) => setState(() => _filter = entry.$1),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 14),
          AppSectionHeading(
            title: 'Actionable alerts (${visible.length})',
            subtitle: 'Ranked highest risk score first',
          ),
          const SizedBox(height: 10),
          if (visible.isEmpty)
            const AppEmptyCard(
              message:
                  'All active students look healthy under the selected filter.',
              icon: Icons.verified_rounded,
            )
          else
            ...visible.map((student) => _buildRiskCard(student)),
        ],
      ),
    );
  }

  Widget _buildRiskCard(Map<String, dynamic> student) {
    final riskLevel = (student['riskLevel'] ?? 'MEDIUM').toString().toUpperCase();
    final isHigh = riskLevel == 'HIGH';
    final color = isHigh ? const Color(0xFFDC2626) : const Color(0xFFD97706);
    final reasons = (student['reasons'] is List)
        ? (student['reasons'] as List).map((e) => e.toString()).toList()
        : <String>[];
    final attendance = asNumber(student['attendancePercentage']);
    final overdue = asNumber(student['overdueBalance']);
    final examAvg = student['examAverage'] == null
        ? null
        : asNumber(student['examAverage']);

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: AppCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  height: 38,
                  width: 38,
                  decoration: BoxDecoration(
                    color: color.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(11),
                  ),
                  child: Icon(
                    isHigh ? Icons.priority_high_rounded : Icons.insights_rounded,
                    color: color,
                    size: 20,
                  ),
                ),
                const SizedBox(width: 11),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        student['name']?.toString() ?? 'Student',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.outfit(
                          color: appTextStrong,
                          fontSize: 14.5,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      Text(
                        '${student['className'] ?? ''} ${student['section'] ?? ''} • Adm ${student['admissionNumber'] ?? '—'}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextMuted,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                ),
                AppStatusPill(
                  label: isHigh ? 'HIGH RISK' : 'WATCH',
                  color: color,
                ),
              ],
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                AppStatusPill(
                  label: 'Attendance ${attendance.toStringAsFixed(0)}%',
                  color: attendance < 75
                      ? const Color(0xFFDC2626)
                      : const Color(0xFF059669),
                ),
                if (examAvg != null)
                  AppStatusPill(
                    label: 'Exam Avg ${examAvg.toStringAsFixed(1)}%',
                    color: examAvg < 50
                        ? const Color(0xFFDC2626)
                        : const Color(0xFF2563EB),
                  ),
                if (overdue > 0)
                  AppStatusPill(
                    label: 'Overdue ${asCurrency(overdue)}',
                    color: const Color(0xFFB45309),
                  ),
              ],
            ),
            if (reasons.isNotEmpty) ...[
              const SizedBox(height: 10),
              for (final reason in reasons)
                Padding(
                  padding: const EdgeInsets.only(bottom: 3),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(Icons.circle, size: 6, color: color),
                      const SizedBox(width: 7),
                      Expanded(
                        child: Text(
                          reason,
                          style: GoogleFonts.plusJakartaSans(
                            color: appTextStrong,
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
            ],
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                FilledButton.tonalIcon(
                  onPressed: () => _copyOutreach(student),
                  icon: const Icon(Icons.content_copy_rounded, size: 15),
                  label: const Text('Copy Guardian Alert'),
                ),
                if (overdue > 0)
                  OutlinedButton.icon(
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => const FeeDefaultersScreen(),
                      ),
                    ),
                    icon: const Icon(Icons.payments_outlined, size: 15),
                    label: const Text('Fee Desk'),
                  ),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => const ProgressReportsScreen(),
                    ),
                  ),
                  icon: const Icon(Icons.assessment_outlined, size: 15),
                  label: const Text('Reports'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
