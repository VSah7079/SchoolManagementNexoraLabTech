import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

/// 360° faculty profile: identity, contact, subjects, rating and leave history.
class TeacherProfileScreen extends StatefulWidget {
  final Map<String, dynamic> teacher;
  final bool embedded;

  const TeacherProfileScreen({
    super.key,
    required this.teacher,
    this.embedded = false,
  });

  @override
  State<TeacherProfileScreen> createState() => _TeacherProfileScreenState();
}

class _TeacherProfileScreenState extends State<TeacherProfileScreen> {
  bool _loading = true;
  List<Map<String, dynamic>> _leaves = [];

  String get _token => AuthService().currentUser?.token ?? '';
  String get _id => idOf(widget.teacher);

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final response = await ApiService.get('/teachers/leaves', token: _token);
      if (!mounted) return;
      setState(() {
        _leaves = asList(
          response,
        ).where((leave) => idOf(leave['teacherId']) == _id).toList();
        _loading = false;
      });
    } on Exception {
      if (!mounted) return;
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Text('Teacher profile'),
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
    final teacher = widget.teacher;
    final name = teacher['name']?.toString() ?? 'Teacher';
    final department = teacher['department']?.toString() ?? '';
    final status = (teacher['status'] ?? 'ACTIVE').toString().toUpperCase();
    final subjects =
        (teacher['subjects'] as List?)
            ?.map((subject) => subject.toString())
            .where((subject) => subject.trim().isNotEmpty)
            .toList() ??
        <String>[];
    final rating = asNumber(teacher['performanceRating']);
    final designation = teacher['designation']?.toString() ?? '';
    final assignments =
        (teacher['assignedClasses'] as List?)
            ?.whereType<Map>()
            .map((entry) => Map<String, dynamic>.from(entry))
            .where((entry) => (entry['className']?.toString() ?? '').isNotEmpty)
            .toList() ??
        <Map<String, dynamic>>[];

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [Color(0xFF10213D), Color(0xFF059669)],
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
                    if (department.isNotEmpty) ...[
                      const SizedBox(height: 2),
                      Text(
                        designation.isEmpty
                            ? department
                            : '$designation • $department',
                        style: GoogleFonts.outfit(
                          color: Colors.white.withValues(alpha: 0.82),
                          fontSize: 11,
                        ),
                      ),
                    ],
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        _headerChip(status),
                        const SizedBox(width: 6),
                        _headerChip('${rating.toStringAsFixed(1)} ★ rating'),
                      ],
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
              label: 'Subjects',
              value: subjects.isEmpty ? '—' : subjects.length.toString(),
              icon: Icons.menu_book_outlined,
              color: const Color(0xFF2563EB),
            ),
            AppMetricTile(
              label: 'Leave requests',
              value: _loading ? '…' : _leaves.length.toString(),
              icon: Icons.event_busy_outlined,
              color: const Color(0xFFD97706),
            ),
            AppMetricTile(
              label: 'Rating',
              value: '${rating.toStringAsFixed(1)} / 5',
              icon: Icons.star_outline_rounded,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Class access',
              value: assignments.isEmpty ? '—' : assignments.length.toString(),
              icon: Icons.class_outlined,
              color: const Color(0xFF0891B2),
            ),
            AppMetricTile(
              label: 'Wing',
              value: (teacher['wing']?.toString().isEmpty ?? true)
                  ? '—'
                  : teacher['wing'].toString(),
              icon: Icons.apartment_outlined,
              color: const Color(0xFF059669),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Faculty details',
          subtitle: 'Employment and contact information',
        ),
        const SizedBox(height: 10),
        AppCard(
          child: Column(
            children: [
              _detailRow(
                Icons.badge_outlined,
                'Employee ID',
                teacher['employeeId']?.toString(),
              ),
              _detailRow(
                Icons.work_outline_rounded,
                'Designation',
                designation,
              ),
              _detailRow(
                Icons.phone_outlined,
                'Phone',
                teacher['phone']?.toString(),
              ),
              _detailRow(
                Icons.mail_outline_rounded,
                'Email',
                teacher['email']?.toString(),
              ),
              _detailRow(
                Icons.school_outlined,
                'Qualification',
                teacher['qualification']?.toString(),
              ),
              _detailRow(
                Icons.event_available_outlined,
                'Joining date',
                asDate(teacher['joiningDate']),
                last: true,
              ),
            ],
          ),
        ),
        if (subjects.isNotEmpty) ...[
          const SizedBox(height: 20),
          const AppSectionHeading(
            title: 'Teaching subjects',
            subtitle: 'Assigned subject portfolio',
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final subject in subjects)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 11,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFF059669).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      subject,
                      style: GoogleFonts.outfit(
                        color: const Color(0xFF059669),
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Class access',
          subtitle: 'Classes and sections this teacher can open',
        ),
        const SizedBox(height: 10),
        if (assignments.isEmpty)
          const AppEmptyCard(
            message:
                'No class access assigned yet. The teacher can see the whole school.',
            icon: Icons.class_outlined,
          )
        else
          AppCard(
            child: Column(
              children: [
                for (var index = 0; index < assignments.length; index++)
                  _assignmentRow(
                    assignments[index],
                    last: index == assignments.length - 1,
                  ),
              ],
            ),
          ),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Leave history',
          subtitle: 'Requests filed by this teacher',
        ),
        const SizedBox(height: 10),
        _leaveSection(),
      ],
    );
  }

  Widget _assignmentRow(Map<String, dynamic> entry, {required bool last}) {
    final className = entry['className']?.toString() ?? '';
    final section = entry['section']?.toString() ?? '';
    final subject = entry['subject']?.toString() ?? '';
    final label = [
      className,
      if (section.isNotEmpty) 'Section $section',
    ].join(' • ');
    return Padding(
      padding: EdgeInsets.only(bottom: last ? 0 : 10),
      child: Row(
        children: [
          Container(
            height: 34,
            width: 34,
            decoration: BoxDecoration(
              color: const Color(0xFF0891B2).withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Icon(
              Icons.class_outlined,
              color: Color(0xFF0891B2),
              size: 17,
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                Text(
                  subject.isEmpty || subject == 'All subjects'
                      ? 'All subjects'
                      : subject,
                  style: GoogleFonts.outfit(color: appTextMuted, fontSize: 10),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _headerChip(String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        label,
        style: GoogleFonts.outfit(
          color: Colors.white,
          fontSize: 9,
          fontWeight: FontWeight.w700,
        ),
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
        children: [
          Icon(icon, size: 16, color: appTextMuted),
          const SizedBox(width: 9),
          SizedBox(
            width: 106,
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

  Widget _leaveSection() {
    if (_loading) {
      return const Padding(
        padding: EdgeInsets.all(20),
        child: Center(child: CircularProgressIndicator()),
      );
    }
    if (_leaves.isEmpty) {
      return const AppEmptyCard(
        message: 'No leave requests filed by this teacher.',
        icon: Icons.event_busy_outlined,
      );
    }
    return Column(
      children: [
        for (final leave in _leaves.take(8))
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: AppCard(
              padding: const EdgeInsets.all(13),
              child: Row(
                children: [
                  Container(
                    height: 36,
                    width: 36,
                    decoration: BoxDecoration(
                      color: const Color(0xFFD97706).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(
                      Icons.event_busy_outlined,
                      color: Color(0xFFD97706),
                      size: 18,
                    ),
                  ),
                  const SizedBox(width: 11),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          leave['leaveType']?.toString() ?? 'Leave',
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          '${asDate(leave['startDate'])} → ${asDate(leave['endDate'])}',
                          style: GoogleFonts.outfit(
                            color: appTextMuted,
                            fontSize: 9,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    (leave['status'] ?? 'PENDING').toString(),
                    style: GoogleFonts.outfit(
                      color: _leaveColor(leave['status']),
                      fontSize: 9,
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

  Color _leaveColor(dynamic status) {
    return switch ((status ?? '').toString().toUpperCase()) {
      'APPROVED' => const Color(0xFF059669),
      'REJECTED' => const Color(0xFFDC2626),
      _ => const Color(0xFFD97706),
    };
  }
}
