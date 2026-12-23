import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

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
    final pendingCount = _entries
        .where((e) => e.type != 'Exam' && e.status == 'PENDING')
        .length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Study Planner'),
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
              sliver: SliverToBoxAdapter(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    AppPageBanner(
                      icon: Icons.view_timeline_rounded,
                      title: 'Study Timeline',
                      subtitle:
                          'Upcoming homework deadlines, assignments, and exam countdowns.',
                      accent: const Color(0xFF7C3AED),
                      pills: [
                        AppBannerPill(
                          icon: Icons.checklist_rounded,
                          label: '$pendingCount To Do',
                        ),
                        AppBannerPill(
                          icon: Icons.school_rounded,
                          label:
                              '${_entries.where((e) => e.type == 'Exam').length} Exams',
                        ),
                      ],
                    ),
                    if (nextExam != null) ...[
                      const SizedBox(height: 12),
                      _nextExamCard(nextExam),
                    ],
                    const SizedBox(height: 12),
                    AppFilterChipBar<String>(
                      selected: _filter,
                      accent: const Color(0xFF7C3AED),
                      onSelected: (value) => setState(() => _filter = value),
                      items: const [
                        (value: 'All', label: 'All'),
                        (value: 'Upcoming', label: 'Upcoming'),
                        (value: 'Overdue', label: 'Overdue'),
                        (value: 'Submitted', label: 'Submitted'),
                        (value: 'Exams', label: 'Exams'),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            if (_loading)
              const SliverFillRemaining(
                hasScrollBody: false,
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_error != null)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppErrorView(message: _error!, onRetry: _load),
                ),
              )
            else if (_visibleEntries.isEmpty)
              const SliverPadding(
                padding: EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    message: 'Nothing is scheduled for this filter.',
                    icon: Icons.event_available_rounded,
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
                sliver: SliverList.separated(
                  itemCount: _visibleEntries.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) =>
                      _entryCard(_visibleEntries[index]),
                ),
              ),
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
    return AppInfoCard(
      title: 'Next exam: ${exam.title}',
      subtitle: exam.date == null
          ? 'Date not announced'
          : days != null && days >= 0
          ? 'In $days day${days == 1 ? '' : 's'} • ${asDate(exam.date)}'
          : asDate(exam.date),
      icon: Icons.school_rounded,
      color: const Color(0xFF4F46E5),
    );
  }

  Widget _entryCard(_PlannerEntry entry) {
    final isOverdue =
        entry.status == 'PENDING' &&
        entry.type != 'Exam' &&
        entry.date != null &&
        entry.date!.isBefore(DateTime.now());
    final badgeLabel = switch (entry.status) {
      'GRADED' => 'GRADED',
      'SUBMITTED' => 'SUBMITTED',
      _ => isOverdue
          ? 'OVERDUE'
          : entry.type == 'Exam'
          ? 'EXAM'
          : 'TO DO',
    };
    final badgeColor = switch (badgeLabel) {
      'GRADED' || 'SUBMITTED' => const Color(0xFF059669),
      'OVERDUE' => const Color(0xFFDC2626),
      'EXAM' => const Color(0xFF4F46E5),
      _ => const Color(0xFFD97706),
    };
    final icon = entry.type == 'Exam'
        ? Icons.school_outlined
        : entry.type == 'Homework'
        ? Icons.menu_book_outlined
        : Icons.assignment_outlined;

    return AppCard(
      padding: const EdgeInsets.all(14),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: badgeColor.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(11),
            ),
            child: Icon(icon, color: badgeColor, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  entry.title,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 14.5,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  [
                    entry.type,
                    if (entry.subject.isNotEmpty) entry.subject,
                    if (entry.date != null)
                      '${entry.type == 'Exam' ? 'Starts' : 'Due'} ${asDate(entry.date)}',
                  ].join(' • '),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.plusJakartaSans(
                    color: appTextMuted,
                    fontSize: 11.5,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          AppStatusPill(label: badgeLabel, color: badgeColor),
        ],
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
