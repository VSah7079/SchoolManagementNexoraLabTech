import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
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
  bool _scanning = false;
  String? _error;
  List<Map<String, dynamic>> _students = [];
  final Map<String, String?> _changes = {};
  String _search = '';
  String _classFilter = 'ALL';
  String _gateMode = 'ENTRY';
  final _gateCodeController = TextEditingController();
  Map<String, dynamic>? _lastGateResult;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _isStaff => _user.isDirector || _user.isTeacher;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _gateCodeController.dispose();
    super.dispose();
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

  List<String> get _availableClasses {
    final set = _students
        .map((s) => s['className']?.toString() ?? '')
        .where((c) => c.isNotEmpty)
        .toSet()
        .toList()
      ..sort();
    return ['ALL', ...set];
  }

  List<Map<String, dynamic>> get _visibleStudents {
    final term = _search.trim().toLowerCase();
    return _students.where((student) {
      if (_classFilter != 'ALL' &&
          (student['className']?.toString() ?? '') != _classFilter) {
        return false;
      }
      if (term.isEmpty) return true;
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

  void _markAllVisiblePresent() {
    final visible = _visibleStudents;
    if (visible.isEmpty) return;
    setState(() {
      for (final student in visible) {
        final id = idOf(student);
        if (id.isNotEmpty) _changes[id] = 'PRESENT';
      }
    });
    _showMessage(
      'Marked ${visible.length} visible student${visible.length == 1 ? '' : 's'} Present. Tap Save attendance to confirm.',
    );
  }

  Future<void> _save() async {
    final pending = _changes.entries
        .where((entry) => entry.value != null)
        .toList();
    if (pending.isEmpty) {
      _showMessage('Choose a status for at least one student.');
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

  Future<void> _logGateScan([String? presetCode]) async {
    final code = (presetCode ?? _gateCodeController.text).trim();
    if (code.isEmpty) {
      _showMessage('Enter an admission number or NEXORA-STUDENT QR code.');
      return;
    }

    setState(() => _scanning = true);
    try {
      final response = await ApiService.post(
        '/students/simulate-rfid-scan',
        token: _token,
        body: {
          'admissionNo': code,
          'gateMode': _gateMode,
          'timestamp': DateTime.now().toIso8601String(),
        },
      );
      if (!mounted) return;
      final data = asMap(response);
      setState(() {
        _lastGateResult = data;
        if (presetCode == null) _gateCodeController.clear();
      });
      _showMessage(
        '${data['studentName'] ?? code} logged at $_gateMode gate.',
      );
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Unable to log smart gate scan: $error');
    } finally {
      if (mounted) setState(() => _scanning = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    if (!_isStaff) {
      return Scaffold(
        backgroundColor: Colors.transparent,
        appBar: widget.embedded
            ? null
            : AppBar(title: const Text('Attendance register')),
        body: const Center(
          child: Padding(
            padding: EdgeInsets.all(24),
            child: Text(
              'Attendance can only be marked by school staff.',
              textAlign: TextAlign.center,
            ),
          ),
        ),
      );
    }

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: Colors.transparent,
        appBar: widget.embedded
            ? null
            : AppBar(
                title: const Text('Attendance & smart gate'),
                bottom: const TabBar(
                  tabs: [
                    Tab(
                      icon: Icon(Icons.fact_check_outlined, size: 18),
                      text: 'Class Register',
                    ),
                    Tab(
                      icon: Icon(Icons.qr_code_scanner_rounded, size: 18),
                      text: 'Smart Gate',
                    ),
                  ],
                ),
              ),
        body: Column(
          children: [
            if (widget.embedded)
              const Material(
                color: Colors.transparent,
                child: TabBar(
                  tabs: [
                    Tab(
                      icon: Icon(Icons.fact_check_outlined, size: 18),
                      text: 'Class Register',
                    ),
                    Tab(
                      icon: Icon(Icons.qr_code_scanner_rounded, size: 18),
                      text: 'Smart Gate',
                    ),
                  ],
                ),
              ),
            Expanded(
              child: TabBarView(
                children: [_buildRegisterTab(), _buildSmartGateTab()],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRegisterTab() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return AppErrorView(message: _error!, onRetry: _load);

    final students = _visibleStudents;
    final classes = _availableClasses;
    final pendingCount =
        _changes.values.where((status) => status != null).length;

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 6),
          child: TextField(
            onChanged: (value) => setState(() => _search = value),
            decoration: const InputDecoration(
              prefixIcon: Icon(Icons.search_rounded),
              hintText: 'Search student, class or admission no.',
            ),
          ),
        ),
        if (classes.length > 2)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.fromLTRB(16, 2, 16, 6),
            child: Row(
              children: classes.map((cls) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    selected: _classFilter == cls,
                    label: Text(cls == 'ALL' ? 'All classes' : cls),
                    onSelected: (_) => setState(() => _classFilter = cls),
                  ),
                );
              }).toList(),
            ),
          ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _load,
            child: ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        '${students.length} student${students.length == 1 ? '' : 's'} shown • $pendingCount selected',
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextMuted,
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    if (students.isNotEmpty)
                      TextButton.icon(
                        onPressed: _saving ? null : _markAllVisiblePresent,
                        icon: const Icon(Icons.done_all_rounded, size: 17),
                        label: const Text('All Present'),
                      ),
                  ],
                ),
                const SizedBox(height: 8),
                if (students.isEmpty)
                  const AppEmptyCard(
                    message: 'No student records match the current filter.',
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
                    label: Text(
                      _saving
                          ? 'Saving...'
                          : pendingCount > 0
                          ? 'Save attendance ($pendingCount)'
                          : 'Save attendance',
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildSmartGateTab() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return AppErrorView(message: _error!, onRetry: _load);

    final result = _lastGateResult;
    final alertText = result?['messageText']?.toString() ?? '';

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
                  Color(0xFF102452),
                  Color(0xFF0891B2),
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
                        color: Colors.white.withValues(alpha: 0.16),
                        borderRadius: BorderRadius.circular(13),
                      ),
                      child: const Icon(
                        Icons.qr_code_scanner_rounded,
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
                            'Smart Gate & ID Check-In',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Reconciles RFID / Student ID QR codes and prepares guardian safety alerts',
                            style: GoogleFonts.plusJakartaSans(
                              color: Colors.white.withValues(alpha: 0.85),
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 8,
                  children: ['ENTRY', 'EXIT'].map((mode) {
                    final selected = _gateMode == mode;
                    return ChoiceChip(
                      selected: selected,
                      label: Text(
                        mode == 'ENTRY' ? 'Entry Gate' : 'Exit Gate',
                      ),
                      onSelected: (_) => setState(() => _gateMode = mode),
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Enter Admission No. or Student QR Code',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 13.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: _gateCodeController,
                  decoration: const InputDecoration(
                    hintText: 'e.g. ADM-2026-001 or NEXORA-STUDENT:ADM-2026-001',
                    prefixIcon: Icon(Icons.qr_code_2_rounded),
                  ),
                  onSubmitted: (_) => _logGateScan(),
                ),
                const SizedBox(height: 12),
                FilledButton.icon(
                  onPressed: _scanning ? null : () => _logGateScan(),
                  icon: _scanning
                      ? const SizedBox(
                          height: 16,
                          width: 16,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : const Icon(Icons.verified_user_outlined, size: 18),
                  label: Text(
                    _scanning
                        ? 'Recording scan...'
                        : 'Log $_gateMode Gate Scan',
                  ),
                ),
              ],
            ),
          ),
          if (result != null) ...[
            const SizedBox(height: 14),
            AppCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.check_circle_rounded,
                        color: Color(0xFF059669),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          '${result['studentName'] ?? 'Student'} • ${result['gateMode'] ?? _gateMode} (${result['time'] ?? ''})',
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 14,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      AppStatusPill(
                        label: 'PRESENT',
                        color: const Color(0xFF059669),
                      ),
                    ],
                  ),
                  if (alertText.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: appSurfaceMuted,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        alertText,
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextStrong,
                          fontSize: 11.5,
                          height: 1.45,
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Align(
                      alignment: Alignment.centerRight,
                      child: FilledButton.tonalIcon(
                        onPressed: () async {
                          await Clipboard.setData(
                            ClipboardData(text: alertText),
                          );
                          if (!mounted) return;
                          _showMessage('Guardian safety alert copied.');
                        },
                        icon: const Icon(Icons.content_copy_rounded, size: 16),
                        label: const Text('Copy Safety Alert'),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
          if (_students.isNotEmpty) ...[
            const SizedBox(height: 18),
            const AppSectionHeading(
              title: 'Quick tap student check-in',
              subtitle: 'Tap any student to log instant Smart Gate check-in',
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _students.take(12).map((student) {
                final adm = student['admissionNumber']?.toString() ?? '';
                if (adm.isEmpty) return const SizedBox.shrink();
                return ActionChip(
                  avatar: const Icon(Icons.login_rounded, size: 16),
                  label: Text('${student['name'] ?? 'Student'} ($adm)'),
                  onPressed: _scanning ? null : () => _logGateScan(adm),
                );
              }).toList(),
            ),
          ],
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

    const options = [
      ('PRESENT', 'Present', Color(0xFF059669)),
      ('ABSENT', 'Absent', Color(0xFFDC2626)),
      ('LATE', 'Late', Color(0xFFD97706)),
      ('LEAVE', 'Leave', Color(0xFF4F46E5)),
    ];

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
                style: GoogleFonts.plusJakartaSans(
                  color: appTextMuted,
                  fontSize: 11,
                ),
              ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: options.map((entry) {
                final selected = status == entry.$1;
                final color = entry.$3;
                return ChoiceChip(
                  label: Text(entry.$2),
                  selected: selected,
                  selectedColor: color.withValues(alpha: 0.14),
                  labelStyle: GoogleFonts.outfit(
                    color: selected ? color : appTextMuted,
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                  ),
                  onSelected: id.isEmpty
                      ? null
                      : (_) => setState(
                          () => _changes[id] = selected ? null : entry.$1,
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
