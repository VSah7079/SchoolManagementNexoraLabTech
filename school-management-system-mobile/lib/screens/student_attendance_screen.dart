import 'package:flutter/material.dart';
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Attendance calendar')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                children: [
                  _monthHeader(),
                  const SizedBox(height: 12),
                  _monthSummary(),
                  const SizedBox(height: 16),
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
                  const SizedBox(height: 20),
                  Text(
                    'Recent attendance',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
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
    return Row(
      children: [
        IconButton(
          tooltip: 'Previous month',
          onPressed: () =>
              setState(() => _month = DateTime(_month.year, _month.month - 1)),
          icon: const Icon(Icons.chevron_left),
        ),
        Expanded(
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.titleLarge,
          ),
        ),
        IconButton(
          tooltip: 'Next month',
          onPressed: isCurrentMonth
              ? null
              : () => setState(
                  () => _month = DateTime(_month.year, _month.month + 1),
                ),
          icon: const Icon(Icons.chevron_right),
        ),
      ],
    );
  }

  Widget _monthSummary() {
    final statuses = _attendanceByDay.entries
        .where(
          (entry) =>
              entry.key.year == _month.year && entry.key.month == _month.month,
        )
        .map((entry) => entry.value);
    final counts = <String, int>{};
    for (final status in statuses) {
      counts.update(status, (count) => count + 1, ifAbsent: () => 1);
    }
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _CountLabel(label: 'Present', count: counts['PRESENT'] ?? 0),
            _CountLabel(label: 'Absent', count: counts['ABSENT'] ?? 0),
            _CountLabel(label: 'Late', count: counts['LATE'] ?? 0),
            _CountLabel(label: 'Leave', count: counts['LEAVE'] ?? 0),
          ],
        ),
      ),
    );
  }

  Widget _calendarGrid() {
    final dayLabels = const ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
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
                    style: Theme.of(context).textTheme.labelSmall,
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
            final color = switch (status) {
              'PRESENT' => const Color(0xFF059669),
              'ABSENT' => const Color(0xFFDC2626),
              'LATE' => const Color(0xFFD97706),
              'LEAVE' => const Color(0xFF64748B),
              _ => Theme.of(context).colorScheme.surfaceContainerHighest,
            };
            return Tooltip(
              message: status ?? 'No attendance recorded',
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: color.withValues(alpha: status == null ? 0.45 : 0.18),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: status == null ? Colors.transparent : color,
                  ),
                ),
                child: Center(child: Text('$day')),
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
      final status = record['status']?.toString() ?? 'Unknown';
      return ListTile(
        contentPadding: EdgeInsets.zero,
        leading: const Icon(Icons.event_available_outlined),
        title: Text(date.isEmpty ? 'Date unavailable' : date),
        trailing: Text(status),
      );
    }).toList();
  }
}

class _CountLabel extends StatelessWidget {
  final String label;
  final int count;

  const _CountLabel({required this.label, required this.count});

  @override
  Widget build(BuildContext context) => Column(
    children: [
      Text('$count', style: Theme.of(context).textTheme.titleMedium),
      Text(label, style: Theme.of(context).textTheme.labelSmall),
    ],
  );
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
      Text(label, style: Theme.of(context).textTheme.labelSmall),
    ],
  );
}
