import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

/// Leadership analytics built on top of `/academics/dashboard-summary`.
/// The backend already returns chart-ready series, so this screen only shapes
/// and renders them.
class AnalyticsScreen extends StatefulWidget {
  final bool embedded;

  const AnalyticsScreen({super.key, this.embedded = false});

  @override
  State<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends State<AnalyticsScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic> _summary = {};

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;

  static const _chartColors = [
    Color(0xFF2563EB),
    Color(0xFF059669),
    Color(0xFFD97706),
    Color(0xFF7C3AED),
    Color(0xFF0891B2),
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
        '/academics/dashboard-summary',
        token: _token,
      );
      if (!mounted) return;
      setState(() {
        _summary = asMap(response);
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
        _error = 'Unable to load analytics: $error';
        _loading = false;
      });
    }
  }

  Color _hexColor(dynamic value, Color fallback) {
    final raw = value?.toString().replaceFirst('#', '') ?? '';
    if (raw.length != 6) return fallback;
    final parsed = int.tryParse(raw, radix: 16);
    if (parsed == null) return fallback;
    return Color(0xFF000000 | parsed);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Text('School analytics'),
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
    final collectionRate = asNumber(finance['collectionRate']);
    final avgAttendance = asNumber(attendance['avgAttendance']);
    final surplus = asNumber(finance['netSurplus']);

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppCard(
          child: Row(
            children: [
              Container(
                height: 44,
                width: 44,
                decoration: BoxDecoration(
                  color: const Color(0xFF2563EB).withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Icon(
                  Icons.insights_rounded,
                  color: Color(0xFF2563EB),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'School intelligence',
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Text(
                      'Fees, academics, admissions and staffing at a glance',
                      style: GoogleFonts.outfit(
                        color: appTextMuted,
                        fontSize: 11,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Fee collection',
              value: '${collectionRate.toStringAsFixed(0)}%',
              icon: Icons.percent_rounded,
              color: const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Net surplus',
              value: asCurrency(surplus),
              icon: Icons.savings_outlined,
              color: surplus >= 0
                  ? const Color(0xFF2563EB)
                  : const Color(0xFFDC2626),
            ),
            AppMetricTile(
              label: 'Attendance',
              value: '${avgAttendance.toStringAsFixed(0)}%',
              icon: Icons.fact_check_outlined,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Pending admissions',
              value: counts['pendingAdmissions']?.toString() ?? '0',
              icon: Icons.how_to_reg_outlined,
              color: const Color(0xFFD97706),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Fee collection',
          subtitle: 'Collected vs outstanding against the term target',
        ),
        const SizedBox(height: 10),
        _buildCollectionCard(finance),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Financial flow',
          subtitle: 'Monthly inflow and outflow (₹ lakh)',
        ),
        const SizedBox(height: 10),
        _buildFinancialFlow(),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Admission funnel',
          subtitle: 'Enquiries moving towards confirmation',
        ),
        const SizedBox(height: 10),
        _buildAdmissionFunnel(),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Academic trend',
          subtitle: 'Average score and distinction rate',
        ),
        const SizedBox(height: 10),
        _buildAcademicTrend(),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Wing distribution',
          subtitle: 'Where students sit across the campus',
        ),
        const SizedBox(height: 10),
        _buildWingDistribution(),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Teacher activity',
          subtitle: 'Engagement snapshot by faculty member',
        ),
        const SizedBox(height: 10),
        _buildTeacherActivity(),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Recent transactions',
          subtitle: 'Latest fee receipts',
        ),
        const SizedBox(height: 10),
        _buildTransactions(),
      ],
    );
  }

  Widget _buildCollectionCard(Map<String, dynamic> finance) {
    final collected = asNumber(finance['totalFeeCollected']);
    final pending = asNumber(finance['totalFeePending']);
    final target = asNumber(finance['totalFeeTarget']);
    final total = collected + pending;

    if (total <= 0) {
      return const AppEmptyCard(
        message: 'No fee records have been created yet.',
        icon: Icons.pie_chart_outline_rounded,
      );
    }

    return AppCard(
      child: Row(
        children: [
          SizedBox(
            height: 132,
            width: 132,
            child: PieChart(
              PieChartData(
                sectionsSpace: 4,
                centerSpaceRadius: 40,
                startDegreeOffset: -90,
                sections: [
                  PieChartSectionData(
                    value: collected,
                    color: const Color(0xFF059669),
                    radius: 20,
                    showTitle: false,
                  ),
                  PieChartSectionData(
                    value: pending,
                    color: const Color(0xFFF59E0B),
                    radius: 20,
                    showTitle: false,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _legendRow(
                  'Collected',
                  asCurrency(collected),
                  const Color(0xFF059669),
                ),
                const SizedBox(height: 8),
                _legendRow(
                  'Outstanding',
                  asCurrency(pending),
                  const Color(0xFFF59E0B),
                ),
                const SizedBox(height: 8),
                _legendRow('Target', asCurrency(target), appTextMuted),
                const SizedBox(height: 10),
                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: target <= 0 ? 0 : (collected / target).clamp(0, 1),
                    minHeight: 7,
                    backgroundColor: appSurfaceMuted,
                    color: const Color(0xFF059669),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _legendRow(String label, String value, Color color) {
    return Row(
      children: [
        Container(
          height: 8,
          width: 8,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 7),
        Expanded(
          child: Text(
            label,
            style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
          ),
        ),
        Text(
          value,
          style: GoogleFonts.outfit(
            color: appTextStrong,
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    );
  }

  Widget _buildFinancialFlow() {
    final flow = asList(_summary['financialFlow']);
    if (flow.isEmpty) {
      return const AppEmptyCard(
        message: 'No payments or expenses recorded yet.',
        icon: Icons.bar_chart_rounded,
      );
    }

    double maxValue = 0;
    for (final month in flow) {
      maxValue = [
        maxValue,
        asNumber(month['inflow']),
        asNumber(month['outflow']),
      ].reduce((a, b) => a > b ? a : b);
    }
    final maxY = maxValue <= 0 ? 1.0 : (maxValue * 1.2).ceilToDouble();

    return AppCard(
      child: Column(
        children: [
          SizedBox(
            height: 190,
            child: BarChart(
              BarChartData(
                maxY: maxY,
                alignment: BarChartAlignment.spaceAround,
                gridData: FlGridData(
                  show: true,
                  drawVerticalLine: false,
                  horizontalInterval: maxY / 4,
                  getDrawingHorizontalLine: (_) =>
                      FlLine(color: appCardBorder, strokeWidth: 1),
                ),
                borderData: FlBorderData(show: false),
                titlesData: FlTitlesData(
                  leftTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 32,
                      interval: maxY / 4,
                      getTitlesWidget: (value, meta) => Text(
                        value.toStringAsFixed(0),
                        style: GoogleFonts.outfit(
                          color: appTextFaint,
                          fontSize: 9,
                        ),
                      ),
                    ),
                  ),
                  rightTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  topTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 24,
                      interval: 1,
                      getTitlesWidget: (value, meta) {
                        final index = value.round();
                        if ((value - index).abs() > 0.01 ||
                            index < 0 ||
                            index >= flow.length) {
                          return const SizedBox.shrink();
                        }
                        return Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Text(
                            flow[index]['month']?.toString() ?? '',
                            style: GoogleFonts.outfit(
                              color: appTextFaint,
                              fontSize: 9,
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ),
                barGroups: [
                  for (var i = 0; i < flow.length; i++)
                    BarChartGroupData(
                      x: i,
                      barsSpace: 3,
                      barRods: [
                        BarChartRodData(
                          toY: asNumber(flow[i]['inflow']),
                          color: const Color(0xFF059669),
                          width: 8,
                          borderRadius: const BorderRadius.vertical(
                            top: Radius.circular(4),
                          ),
                        ),
                        BarChartRodData(
                          toY: asNumber(flow[i]['outflow']),
                          color: const Color(0xFFEF4444),
                          width: 8,
                          borderRadius: const BorderRadius.vertical(
                            top: Radius.circular(4),
                          ),
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _chartLegend('Inflow', const Color(0xFF059669)),
              const SizedBox(width: 16),
              _chartLegend('Outflow', const Color(0xFFEF4444)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _chartLegend(String label, Color color) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          height: 9,
          width: 9,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(3),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
        ),
      ],
    );
  }

  Widget _buildAdmissionFunnel() {
    final funnel = asList(_summary['admissionFunnel']);
    final total = funnel.fold<double>(
      0,
      (sum, stage) => sum + asNumber(stage['count']),
    );
    if (funnel.isEmpty || total <= 0) {
      return const AppEmptyCard(
        message: 'No admission enquiries in the pipeline yet.',
        icon: Icons.filter_alt_outlined,
      );
    }

    return AppCard(
      child: Column(
        children: [
          for (var i = 0; i < funnel.length; i++) ...[
            if (i > 0) const SizedBox(height: 12),
            Row(
              children: [
                SizedBox(
                  width: 84,
                  child: Text(
                    funnel[i]['name']?.toString() ?? 'Stage',
                    style: GoogleFonts.outfit(
                      color: appTextMuted,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                Expanded(
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(6),
                    child: LinearProgressIndicator(
                      value: asNumber(funnel[i]['count']) / total,
                      minHeight: 12,
                      backgroundColor: appSurfaceMuted,
                      color: _hexColor(
                        funnel[i]['fill'],
                        _chartColors[i % _chartColors.length],
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                SizedBox(
                  width: 28,
                  child: Text(
                    asNumber(funnel[i]['count']).toStringAsFixed(0),
                    textAlign: TextAlign.right,
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            ),
          ],
          const SizedBox(height: 12),
          Text(
            '${total.toStringAsFixed(0)} enquiries across all stages',
            style: GoogleFonts.outfit(color: appTextFaint, fontSize: 10),
          ),
        ],
      ),
    );
  }

  Widget _buildAcademicTrend() {
    final trend = asList(_summary['academicTrend']);
    if (trend.isEmpty) {
      return const AppEmptyCard(
        message: 'Publish exam results to unlock the academic trend.',
        icon: Icons.show_chart_rounded,
      );
    }

    return AppCard(
      child: Column(
        children: [
          SizedBox(
            height: 180,
            child: LineChart(
              LineChartData(
                minY: 0,
                maxY: 100,
                gridData: FlGridData(
                  show: true,
                  drawVerticalLine: false,
                  horizontalInterval: 25,
                  getDrawingHorizontalLine: (_) =>
                      FlLine(color: appCardBorder, strokeWidth: 1),
                ),
                borderData: FlBorderData(show: false),
                titlesData: FlTitlesData(
                  leftTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 30,
                      interval: 25,
                      getTitlesWidget: (value, meta) => Text(
                        value.toStringAsFixed(0),
                        style: GoogleFonts.outfit(
                          color: appTextFaint,
                          fontSize: 9,
                        ),
                      ),
                    ),
                  ),
                  rightTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  topTitles: const AxisTitles(
                    sideTitles: SideTitles(showTitles: false),
                  ),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      reservedSize: 26,
                      interval: 1,
                      getTitlesWidget: (value, meta) {
                        final index = value.round();
                        if ((value - index).abs() > 0.01 ||
                            index < 0 ||
                            index >= trend.length) {
                          return const SizedBox.shrink();
                        }
                        final name = trend[index]['name']?.toString() ?? '';
                        return Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Text(
                            name.length > 9 ? '${name.substring(0, 8)}…' : name,
                            style: GoogleFonts.outfit(
                              color: appTextFaint,
                              fontSize: 9,
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ),
                lineBarsData: [
                  LineChartBarData(
                    spots: [
                      for (var i = 0; i < trend.length; i++)
                        FlSpot(i.toDouble(), asNumber(trend[i]['score'])),
                    ],
                    isCurved: true,
                    barWidth: 3,
                    color: const Color(0xFF2563EB),
                    dotData: const FlDotData(show: true),
                    belowBarData: BarAreaData(
                      show: true,
                      color: const Color(0xFF2563EB).withValues(alpha: 0.12),
                    ),
                  ),
                  LineChartBarData(
                    spots: [
                      for (var i = 0; i < trend.length; i++)
                        FlSpot(i.toDouble(), asNumber(trend[i]['distinction'])),
                    ],
                    isCurved: true,
                    barWidth: 2,
                    color: const Color(0xFF059669),
                    dotData: const FlDotData(show: true),
                    dashArray: const [5, 4],
                  ),
                ],
                extraLinesData: ExtraLinesData(
                  horizontalLines: [
                    HorizontalLine(
                      y: 85,
                      color: const Color(0xFFD97706).withValues(alpha: 0.6),
                      strokeWidth: 1,
                      dashArray: const [6, 4],
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _chartLegend('Avg score', const Color(0xFF2563EB)),
              const SizedBox(width: 16),
              _chartLegend('Distinction %', const Color(0xFF059669)),
              const SizedBox(width: 16),
              _chartLegend('Target', const Color(0xFFD97706)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildWingDistribution() {
    final wings = asList(_summary['wingDistribution']);
    if (wings.isEmpty) {
      return const AppEmptyCard(
        message: 'Add students to see the wing distribution.',
        icon: Icons.groups_outlined,
      );
    }

    return AppCard(
      child: Column(
        children: [
          for (var i = 0; i < wings.length; i++) ...[
            if (i > 0) const SizedBox(height: 14),
            Row(
              children: [
                Container(
                  height: 10,
                  width: 10,
                  decoration: BoxDecoration(
                    color: _hexColor(
                      wings[i]['color'],
                      _chartColors[i % _chartColors.length],
                    ),
                    borderRadius: BorderRadius.circular(3),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    wings[i]['wing']?.toString() ?? 'Wing',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                Text(
                  '${wings[i]['count'] ?? 0} · ${wings[i]['percentage'] ?? 0}%',
                  style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
                ),
              ],
            ),
            const SizedBox(height: 6),
            ClipRRect(
              borderRadius: BorderRadius.circular(6),
              child: LinearProgressIndicator(
                value: (asNumber(wings[i]['percentage']) / 100).clamp(0, 1),
                minHeight: 8,
                backgroundColor: appSurfaceMuted,
                color: _hexColor(
                  wings[i]['color'],
                  _chartColors[i % _chartColors.length],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildTeacherActivity() {
    final teachers = asList(_summary['teacherActivity']);
    if (teachers.isEmpty) {
      return const AppEmptyCard(
        message: 'No faculty records available yet.',
        icon: Icons.school_outlined,
      );
    }

    return Column(
      children: [
        for (final teacher in teachers.take(6))
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: AppCard(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          teacher['name']?.toString() ?? 'Teacher',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color:
                              (teacher['status'] == 'Active'
                                      ? const Color(0xFF059669)
                                      : appTextMuted)
                                  .withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          teacher['status']?.toString() ?? 'Active',
                          style: GoogleFonts.outfit(
                            color: teacher['status'] == 'Active'
                                ? const Color(0xFF059669)
                                : appTextMuted,
                            fontSize: 9,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  Text(
                    teacher['subject']?.toString() ?? '',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.outfit(
                      color: appTextMuted,
                      fontSize: 10,
                    ),
                  ),
                  const SizedBox(height: 9),
                  _miniMetric('Attendance', asNumber(teacher['attendance'])),
                  const SizedBox(height: 5),
                  _miniMetric('Syllabus', asNumber(teacher['syllabus'])),
                  const SizedBox(height: 5),
                  _miniMetric('Grading', asNumber(teacher['grading'])),
                ],
              ),
            ),
          ),
      ],
    );
  }

  Widget _miniMetric(String label, double value) {
    return Row(
      children: [
        SizedBox(
          width: 66,
          child: Text(
            label,
            style: GoogleFonts.outfit(color: appTextMuted, fontSize: 9),
          ),
        ),
        Expanded(
          child: ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: (value / 100).clamp(0, 1),
              minHeight: 5,
              backgroundColor: appSurfaceMuted,
              color: const Color(0xFF2563EB),
            ),
          ),
        ),
        const SizedBox(width: 8),
        SizedBox(
          width: 30,
          child: Text(
            '${value.toStringAsFixed(0)}%',
            textAlign: TextAlign.right,
            style: GoogleFonts.outfit(
              color: appTextStrong,
              fontSize: 9,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildTransactions() {
    final transactions = asList(_summary['recentTransactions']);
    if (transactions.isEmpty) {
      return const AppEmptyCard(
        message: 'No fee payments have been recorded yet.',
        icon: Icons.receipt_long_outlined,
      );
    }

    return Column(
      children: [
        for (final item in transactions.take(6))
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: AppCard(
              padding: const EdgeInsets.all(13),
              child: Row(
                children: [
                  Container(
                    height: 34,
                    width: 34,
                    decoration: BoxDecoration(
                      color: const Color(0xFF059669).withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(
                      Icons.receipt_long_outlined,
                      color: Color(0xFF059669),
                      size: 18,
                    ),
                  ),
                  const SizedBox(width: 11),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['student']?.toString() ?? 'Student',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          [
                            item['class'],
                            item['type'],
                            item['time'],
                          ].whereType<String>().join(' • '),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            color: appTextMuted,
                            fontSize: 9,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    item['amount']?.toString() ?? '',
                    style: GoogleFonts.outfit(
                      color: const Color(0xFF059669),
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
