import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class AttendanceScreen extends StatefulWidget {
  final bool embedded;

  const AttendanceScreen({super.key, this.embedded = false});

  @override
  State<AttendanceScreen> createState() => _AttendanceScreenState();
}

class _AttendanceScreenState extends State<AttendanceScreen> {
  bool _loading = true;
  bool _saving = false;
  String? _error;
  List<Map<String, dynamic>> _students = [];
  final Map<String, String?> _changes = {};
  String _search = '';

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _isStaff => _user.isDirector || _user.isTeacher;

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
      final response = await ApiService.get('/students', token: _token);
      if (!mounted) return;
      setState(() {
        _students = asList(response);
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
        _error = 'Unable to load the attendance register: $error';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> get _visibleStudents {
    final term = _search.trim().toLowerCase();
    if (term.isEmpty) return _students;
    return _students.where((student) {
      final text = [
        student['name'],
        student['className'],
        student['section'],
        student['admissionNumber'],
        student['rollNumber'],
      ].join(' ').toLowerCase();
      return text.contains(term);
    }).toList();
  }

  Future<void> _save() async {
    final pending = _changes.entries
        .where((entry) => entry.value != null)
        .toList();
    if (pending.isEmpty) {
      _showMessage('Choose Present or Absent for at least one student.');
      return;
    }

    setState(() => _saving = true);
    var saved = 0;
    try {
      final now = DateTime.now();
      final dateValue =
          '${now.year.toString().padLeft(4, '0')}-'
          '${now.month.toString().padLeft(2, '0')}-'
          '${now.day.toString().padLeft(2, '0')}';
      for (final entry in pending) {
        await ApiService.post(
          '/students/${entry.key}/attendance',
          token: _token,
          body: {'date': dateValue, 'status': entry.value},
        );
        _changes.remove(entry.key);
        saved++;
      }
      if (!mounted) return;
      _showMessage(
        'Attendance saved for $saved student${saved == 1 ? '' : 's'}.',
      );
    } on ApiException catch (error) {
      if (mounted) _showMessage('Saved $saved students. ${error.message}');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(title: const Text('Attendance register')),
      body: !_isStaff
          ? const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Text(
                  'Attendance can only be marked by school staff.',
                  textAlign: TextAlign.center,
                ),
              ),
            )
          : Column(
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
                  child: TextField(
                    onChanged: (value) => setState(() => _search = value),
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.search_rounded),
                      hintText: 'Search student, class or admission no.',
                    ),
                  ),
                ),
                Expanded(child: _buildBody()),
              ],
            ),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return AppErrorView(message: _error!, onRetry: _load);

    final students = _visibleStudents;
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
        children: [
          Text(
            'Select attendance for today. Only selected students will be saved.',
            style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
          ),
          const SizedBox(height: 12),
          if (students.isEmpty)
            const AppEmptyCard(
              message: 'No student records are available.',
              icon: Icons.people_outline_rounded,
            )
          else
            ...students.map(_buildStudentCard),
          const SizedBox(height: 14),
          SizedBox(
            height: 50,
            child: ElevatedButton.icon(
              onPressed: _saving ? null : _save,
              icon: _saving
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : const Icon(Icons.save_outlined),
              label: Text(_saving ? 'Saving...' : 'Save attendance'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStudentCard(Map<String, dynamic> student) {
    final id = idOf(student);
    final status = _changes[id];
    final details = [
      student['className']?.toString(),
      student['section']?.toString(),
      student['admissionNumber']?.toString(),
    ].whereType<String>().where((text) => text.isNotEmpty).join(' • ');

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: AppCard(
        padding: const EdgeInsets.fromLTRB(14, 12, 10, 10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              student['name']?.toString() ?? 'Student',
              style: GoogleFonts.outfit(
                color: appTextStrong,
                fontSize: 14,
                fontWeight: FontWeight.w800,
              ),
            ),
            if (details.isNotEmpty)
              Text(
                details,
                style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
              ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: ['PRESENT', 'ABSENT'].map((option) {
                final selected = status == option;
                final isPresent = option == 'PRESENT';
                final color = isPresent
                    ? const Color(0xFF059669)
                    : const Color(0xFFDC2626);
                return ChoiceChip(
                  label: Text(isPresent ? 'Present' : 'Absent'),
                  selected: selected,
                  selectedColor: color.withValues(alpha: 0.14),
                  labelStyle: GoogleFonts.outfit(
                    color: selected ? color : appTextMuted,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                  onSelected: id.isEmpty
                      ? null
                      : (_) => setState(
                          () => _changes[id] = selected ? null : option,
                        ),
                );
              }).toList(),
            ),
          ],
        ),
      ),
    );
  }
}
