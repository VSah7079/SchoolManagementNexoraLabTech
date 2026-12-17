import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class StudentPlannerScreen extends StatefulWidget {
  const StudentPlannerScreen({super.key});

  @override
  State<StudentPlannerScreen> createState() => _StudentPlannerScreenState();
}

class _StudentPlannerScreenState extends State<StudentPlannerScreen> {
  bool _loading = true;
  String? _error;
  List<_PlannerEntry> _entries = [];
  String _filter = 'All';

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
      final responses = await Future.wait([
        ApiService.get('/academics/homework', token: _token),
        ApiService.get('/academics/assignments', token: _token),
        ApiService.get('/academics/exams', token: _token),
        ApiService.get('/academics/submissions/me', token: _token),
      ]);
      final submissions = asMap(responses[3]);
      final homeworkStatuses = {
        for (final submission in asList(submissions['homework']))
          idOf(submission['homeworkId']):
              submission['status']?.toString() ?? 'SUBMITTED',
      };
      final assignmentStatuses = {
        for (final submission in asList(submissions['assignments']))
          idOf(submission['assignmentId']):
              submission['status']?.toString() ?? 'SUBMITTED',
      };
      final entries =
          <_PlannerEntry>[
            ...asList(responses[0]).map(
              (item) => _PlannerEntry.fromMap(
                item,
                'Homework',
                status: homeworkStatuses[idOf(item)],
              ),
            ),
            ...asList(responses[1]).map(
              (item) => _PlannerEntry.fromMap(
                item,
                'Assignment',
                status: assignmentStatuses[idOf(item)],
              ),
            ),
            ...asList(
              responses[2],
            ).map((item) => _PlannerEntry.fromMap(item, 'Exam')),
          ]..sort((a, b) {
            if (a.date == null && b.date == null) return 0;
            if (a.date == null) return 1;
            if (b.date == null) return -1;
            return a.date!.compareTo(b.date!);
          });
      if (!mounted) return;
      setState(() {
        _entries = entries;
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
        _error = 'Unable to load your study planner: $error';
        _loading = false;
      });
    }
  }

  List<_PlannerEntry> get _visibleEntries {
    final now = DateTime.now();
    return _entries.where((entry) {
      if (_filter == 'Exams') return entry.type == 'Exam';
      if (_filter == 'Submitted') {
        return entry.status == 'SUBMITTED' || entry.status == 'GRADED';
      }
      if (_filter == 'Upcoming') {
        return entry.date != null &&
            !entry.date!.isBefore(DateTime(now.year, now.month, now.day)) &&
            entry.status == 'PENDING';
      }
      if (_filter == 'Overdue') {
        return entry.type != 'Exam' &&
            entry.date != null &&
            entry.date!.isBefore(DateTime(now.year, now.month, now.day)) &&
            entry.status == 'PENDING';
      }
      return true;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final today = DateUtils.dateOnly(DateTime.now());
    final nextExam = _entries
        .where(
          (item) =>
              item.type == 'Exam' &&
              item.date != null &&
              !DateUtils.dateOnly(item.date!).isBefore(today),
        )
        .firstOrNull;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Study planner'),
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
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
                  if (nextExam != null) _nextExamCard(nextExam),
                  const SizedBox(height: 12),
                  Text(
                    'Deadlines & reminders',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    children:
                        ['All', 'Upcoming', 'Overdue', 'Submitted', 'Exams']
                            .map(
                              (filter) => ChoiceChip(
                                label: Text(filter),
                                selected: _filter == filter,
                                onSelected: (_) =>
                                    setState(() => _filter = filter),
                              ),
                            )
                            .toList(),
                  ),
                  const SizedBox(height: 12),
                  if (_visibleEntries.isEmpty)
                    const AppEmptyCard(
                      message: 'Nothing is scheduled for this filter.',
                      icon: Icons.event_available_outlined,
                    )
                  else
                    ..._visibleEntries.map(_entryCard),
                ],
              ),
            ),
    );
  }

  Widget _nextExamCard(_PlannerEntry exam) {
    final days = exam.date == null
        ? null
        : DateUtils.dateOnly(
            exam.date!,
          ).difference(DateUtils.dateOnly(DateTime.now())).inDays;
    return Card(
      color: Theme.of(context).colorScheme.primaryContainer,
      child: ListTile(
        leading: const Icon(Icons.school_outlined),
        title: Text('Next exam: ${exam.title}'),
        subtitle: Text(
          exam.date == null
              ? 'Date not announced'
              : days != null && days >= 0
              ? 'In $days day${days == 1 ? '' : 's'} • ${asDate(exam.date)}'
              : asDate(exam.date),
        ),
      ),
    );
  }

  Widget _entryCard(_PlannerEntry entry) {
    final isOverdue =
        entry.status == 'PENDING' &&
        entry.type != 'Exam' &&
        entry.date != null &&
        entry.date!.isBefore(DateTime.now());
    return Card(
      child: ListTile(
        leading: Icon(
          entry.type == 'Exam'
              ? Icons.school_outlined
              : entry.type == 'Homework'
              ? Icons.menu_book_outlined
              : Icons.assignment_outlined,
        ),
        title: Text(entry.title),
        subtitle: Text(
          [
            entry.type,
            if (entry.subject.isNotEmpty) entry.subject,
            if (entry.date != null)
              '${entry.type == 'Exam' ? 'Starts' : 'Due'} ${asDate(entry.date)}',
          ].join(' • '),
        ),
        trailing: Chip(
          label: Text(switch (entry.status) {
            'GRADED' => 'Graded',
            'SUBMITTED' => 'Submitted',
            _ =>
              isOverdue
                  ? 'Overdue'
                  : entry.type == 'Exam'
                  ? 'Exam'
                  : 'To do',
          }),
        ),
      ),
    );
  }
}

class _PlannerEntry {
  final String type;
  final String title;
  final String subject;
  final DateTime? date;
  final String status;

  const _PlannerEntry({
    required this.type,
    required this.title,
    required this.subject,
    required this.date,
    required this.status,
  });

  factory _PlannerEntry.fromMap(
    Map<String, dynamic> item,
    String type, {
    String? status,
  }) {
    final dateValue = type == 'Exam' ? item['startDate'] : item['dueDate'];
    return _PlannerEntry(
      type: type,
      title: (item['title'] ?? item['name'] ?? 'Untitled').toString(),
      subject: item['subject']?.toString() ?? '',
      date: DateTime.tryParse(dateValue?.toString() ?? ''),
      status: status ?? 'PENDING',
    );
  }
}
