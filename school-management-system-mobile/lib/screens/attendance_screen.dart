import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class _AssignedClassOption {
  final String className;
  final String section;
  final String subject;

  const _AssignedClassOption({
    required this.className,
    this.section = '',
    this.subject = '',
  });

  String get key => '${className.toLowerCase()}|${section.toLowerCase()}';

  String get label =>
      section.isEmpty ? className : '$className • Sec $section';
}

class AttendanceScreen extends StatefulWidget {
  final bool embedded;
  final String? initialClassName;
  final String? initialSection;

  const AttendanceScreen({
    super.key,
    this.embedded = false,
    this.initialClassName,
    this.initialSection,
  });

  @override
  State<AttendanceScreen> createState() => _AttendanceScreenState();
}

class _AttendanceScreenState extends State<AttendanceScreen> {
  bool _loading = true;
  bool _sheetLoading = false;
  bool _saving = false;
  bool _scanning = false;
  String? _error;

  List<_AssignedClassOption> _assignedClasses = [];
  List<Map<String, dynamic>> _allStudents = [];
  List<Map<String, dynamic>> _sheetStudents = [];
  Map<String, dynamic> _sheetCounts = {};
  final Map<String, String> _changes = {};

  String _search = '';
  String _selectedClassName = '';
  String _selectedSection = '';
  DateTime _selectedDate = DateTime.now();

  String _gateMode = 'ENTRY';
  final _gateCodeController = TextEditingController();
  Map<String, dynamic>? _lastGateResult;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _isStaff => _user.isDirector || _user.isTeacher;

  String get _dateKey => DateFormat('yyyy-MM-dd').format(_selectedDate);

  @override
  void initState() {
    super.initState();
    _selectedClassName = widget.initialClassName?.trim() ?? '';
    _selectedSection = widget.initialSection?.trim() ?? '';
    _loadInitial();
  }

  @override
  void dispose() {
    _gateCodeController.dispose();
    super.dispose();
  }

  Future<void> _loadInitial() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final futures = <Future<dynamic>>[
        ApiService.get('/students', token: _token),
        if (_user.isTeacher)
          ApiService.get('/teachers/profile/me', token: _token)
              .catchError((_) => null),
      ];
      final results = await Future.wait(futures);
      if (!mounted) return;

      final allStudents = asList(results[0]);
      final teacherProfile = results.length > 1 ? asMap(results[1]) : {};
      final rawAssigned =
          (teacherProfile['assignedClasses'] as List?)
              ?.whereType<Map>()
              .map((m) => Map<String, dynamic>.from(m))
              .where((m) => (m['className']?.toString().trim() ?? '').isNotEmpty)
              .toList() ??
          [];

      final assignedOptions = rawAssigned
          .map(
            (m) => _AssignedClassOption(
              className: m['className']?.toString().trim() ?? '',
              section: m['section']?.toString().trim() ?? '',
              subject: m['subject']?.toString().trim() ?? '',
            ),
          )
          .toList();

      // Default to first assigned class (or first student cohort) when opened directly
      String initClass = _selectedClassName;
      String initSection = _selectedSection;
      if (initClass.isEmpty) {
        if (assignedOptions.isNotEmpty) {
          initClass = assignedOptions.first.className;
          initSection = assignedOptions.first.section;
        } else if (allStudents.isNotEmpty) {
          initClass = allStudents.first['className']?.toString() ?? '';
          initSection = allStudents.first['section']?.toString() ?? '';
        }
      }

      setState(() {
        _allStudents = allStudents;
        _assignedClasses = assignedOptions;
        _selectedClassName = initClass;
        _selectedSection = initSection;
        _loading = false;
      });

      await _loadSheet();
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

  Future<void> _loadSheet() async {
    setState(() => _sheetLoading = true);
    try {
      final params = <String, String>{'date': _dateKey};
      if (_selectedClassName.isNotEmpty) params['className'] = _selectedClassName;
      if (_selectedSection.isNotEmpty) params['section'] = _selectedSection;

      final response = await ApiService.get(
        '/students/attendance-sheet',
        token: _token,
        queryParameters: params,
      );
      if (!mounted) return;

      final data = asMap(response);
      final students = asList(data['students']);
      final counts = asMap(data['counts']);

      _changes.clear();
      for (final s in students) {
        final sid = idOf(s);
        final saved = s['attendanceStatus']?.toString().toUpperCase();
        if (sid.isNotEmpty &&
            saved != null &&
            ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'].contains(saved)) {
          _changes[sid] = saved;
        }
      }

      setState(() {
        _sheetStudents = students;
        _sheetCounts = counts;
        _sheetLoading = false;
      });
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.message;
        _sheetLoading = false;
      });
    } on Exception catch (error) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load class attendance sheet: $error';
        _sheetLoading = false;
      });
    }
  }

  List<_AssignedClassOption> get _classChoices {
    if (_assignedClasses.isNotEmpty) return _assignedClasses;
    final seen = <String>{};
    final list = <_AssignedClassOption>[];
    for (final s in _allStudents) {
      final cls = s['className']?.toString().trim() ?? '';
      final sec = s['section']?.toString().trim() ?? '';
      if (cls.isEmpty) continue;
      final opt = _AssignedClassOption(className: cls, section: sec);
      if (seen.add(opt.key)) list.add(opt);
    }
    list.sort((a, b) => a.label.compareTo(b.label));
    return list;
  }

  List<Map<String, dynamic>> get _visibleStudents {
    final term = _search.trim().toLowerCase();
    if (term.isEmpty) return _sheetStudents;
    return _sheetStudents.where((student) {
      final text = [
        student['name'],
        student['className'],
        student['section'],
        student['admissionNumber'],
        student['rollNumber'],
        student['phone'],
      ].join(' ').toLowerCase();
      return text.contains(term);
    }).toList();
  }

  Future<void> _selectClassOption(_AssignedClassOption option) async {
    setState(() {
      _selectedClassName = option.className;
      _selectedSection = option.section;
    });
    await _loadSheet();
  }

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime(2024, 1, 1),
      lastDate: DateTime.now().add(const Duration(days: 7)),
    );
    if (picked == null) return;
    setState(() => _selectedDate = picked);
    await _loadSheet();
  }

  void _markAllVisible(String status) {
    final visible = _visibleStudents;
    if (visible.isEmpty) return;
    setState(() {
      for (final student in visible) {
        final id = idOf(student);
        if (id.isNotEmpty) _changes[id] = status;
      }
    });
    _showMessage(
      'Marked ${visible.length} student${visible.length == 1 ? '' : 's'} as $status. Tap Save Attendance to update.',
    );
  }

  Future<void> _save() async {
    final entries = <Map<String, String>>[];
    for (final student in _sheetStudents) {
      final sid = idOf(student);
      final status = _changes[sid];
      if (sid.isNotEmpty && status != null) {
        entries.add({'studentId': sid, 'status': status});
      }
    }
    if (entries.isEmpty) {
      _showMessage('Select attendance status for at least one student.');
      return;
    }

    setState(() => _saving = true);
    try {
      await ApiService.post(
        '/students/attendance-bulk',
        token: _token,
        body: {'date': _dateKey, 'entries': entries},
      );
      if (!mounted) return;
      _showMessage(
        'Saved attendance for ${entries.length} student${entries.length == 1 ? '' : 's'} on $_dateKey.',
      );
      await _loadSheet();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not save attendance: $error');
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
      await _loadSheet();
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
                actions: [
                  IconButton(
                    tooltip: 'Refresh roster',
                    onPressed: _loading ? null : _loadSheet,
                    icon: const Icon(Icons.refresh_rounded),
                  ),
                ],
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
    if (_error != null) {
      return AppErrorView(message: _error!, onRetry: _loadInitial);
    }

    final classes = _classChoices;
    final students = _visibleStudents;
    final activeKey =
        '${_selectedClassName.toLowerCase()}|${_selectedSection.toLowerCase()}';
    final markedPresent = _changes.values.where((v) => v == 'PRESENT').length;
    final markedAbsent = _changes.values.where((v) => v == 'ABSENT').length;

    return RefreshIndicator(
      onRefresh: _loadSheet,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 28),
        children: [
          // Class Teacher / Assigned Classes Bar
          if (classes.isNotEmpty) ...[
            Row(
              children: [
                Expanded(
                  child: Text(
                    _assignedClasses.isNotEmpty
                        ? 'MY ASSIGNED CLASSES (${classes.length})'
                        : 'SCHOOL CLASSES (${classes.length})',
                    style: GoogleFonts.outfit(
                      color: const Color(0xFF2563EB),
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.9,
                    ),
                  ),
                ),
                InkWell(
                  onTap: _pickDate,
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 5,
                    ),
                    decoration: BoxDecoration(
                      color: appSurface,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: appCardBorder),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.calendar_today_rounded,
                          size: 13,
                          color: Color(0xFF2563EB),
                        ),
                        const SizedBox(width: 6),
                        Text(
                          DateFormat('d MMM yyyy').format(_selectedDate),
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  if (_assignedClasses.isEmpty)
                    Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        selected: _selectedClassName.isEmpty,
                        label: const Text('All students'),
                        onSelected: (_) => _selectClassOption(
                          const _AssignedClassOption(className: ''),
                        ),
                      ),
                    ),
                  for (final opt in classes)
                    Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: InkWell(
                        onTap: _sheetLoading
                            ? null
                            : () => _selectClassOption(opt),
                        borderRadius: BorderRadius.circular(14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 9,
                          ),
                          decoration: BoxDecoration(
                            color: opt.key == activeKey
                                ? const Color(0xFF1D4ED8)
                                : appSurface,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: opt.key == activeKey
                                  ? const Color(0xFF1D4ED8)
                                  : appCardBorder,
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                opt.label,
                                style: GoogleFonts.outfit(
                                  color: opt.key == activeKey
                                      ? Colors.white
                                      : appTextStrong,
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              if (opt.subject.isNotEmpty)
                                Text(
                                  opt.subject,
                                  style: GoogleFonts.plusJakartaSans(
                                    color: opt.key == activeKey
                                        ? Colors.white.withValues(alpha: 0.85)
                                        : appTextMuted,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 12),
          ],
          TextField(
            onChanged: (value) => setState(() => _search = value),
            decoration: const InputDecoration(
              prefixIcon: Icon(Icons.search_rounded),
              hintText: 'Search student name, roll no or admission no.',
            ),
          ),
          const SizedBox(height: 10),
          // Summary Strip + Bulk Mark Controls
          AppCard(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 8,
                  runSpacing: 6,
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(
                      _selectedClassName.isEmpty
                          ? 'All Classes (${students.length})'
                          : '$_selectedClassName ${_selectedSection.isEmpty ? '' : 'Sec $_selectedSection'} • ${students.length} students',
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 13.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Wrap(
                      spacing: 6,
                      children: [
                        AppStatusPill(
                          label: '$markedPresent Present',
                          color: const Color(0xFF059669),
                        ),
                        if (markedAbsent > 0)
                          AppStatusPill(
                            label: '$markedAbsent Absent',
                            color: const Color(0xFFDC2626),
                          ),
                        if (asNumber(_sheetCounts['unmarked']).round() > 0 &&
                            _changes.length < _sheetStudents.length)
                          AppStatusPill(
                            label:
                                '${asNumber(_sheetCounts['unmarked']).round()} Unmarked',
                            color: const Color(0xFF64748B),
                          ),
                      ],
                    ),
                  ],
                ),
                if (students.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    children: [
                      OutlinedButton.icon(
                        onPressed: _saving
                            ? null
                            : () => _markAllVisible('PRESENT'),
                        icon: const Icon(Icons.done_all_rounded, size: 16),
                        label: const Text('Mark All Present'),
                      ),
                      OutlinedButton.icon(
                        onPressed: _saving
                            ? null
                            : () => _markAllVisible('ABSENT'),
                        icon: const Icon(Icons.cancel_outlined, size: 16),
                        label: const Text('Mark All Absent'),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 10),
          if (_sheetLoading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Center(child: CircularProgressIndicator()),
            )
          else if (students.isEmpty)
            const AppEmptyCard(
              message:
                  'No students enrolled in this selected class/section yet.',
              icon: Icons.people_outline_rounded,
            )
          else
            ...students.map(_buildStudentCard),
          if (students.isNotEmpty) ...[
            const SizedBox(height: 12),
            SizedBox(
              height: 50,
              child: ElevatedButton.icon(
                onPressed: _saving || _sheetLoading ? null : _save,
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
                      : _changes.isNotEmpty
                      ? 'Save Attendance (${_changes.length})'
                      : 'Save Attendance',
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildSmartGateTab() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return AppErrorView(message: _error!, onRetry: _loadInitial);
    }

    final result = _lastGateResult;
    final alertText = result?['messageText']?.toString() ?? '';
    final quickStudents =
        _sheetStudents.isNotEmpty ? _sheetStudents : _allStudents;

    return RefreshIndicator(
      onRefresh: _loadInitial,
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
                    hintText: 'e.g. ADM00123 or NEXORA-STUDENT:ADM00123',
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
                      const AppStatusPill(
                        label: 'PRESENT',
                        color: Color(0xFF059669),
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
          if (quickStudents.isNotEmpty) ...[
            const SizedBox(height: 18),
            const AppSectionHeading(
              title: 'Quick tap student check-in',
              subtitle: 'Tap any student to log instant Smart Gate check-in',
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: quickStudents.take(12).map((student) {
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
    final savedDb = student['attendanceStatus']?.toString().toUpperCase();
    final roll = student['rollNumber']?.toString().trim();
    final adm = student['admissionNumber']?.toString() ?? '';
    final phone = student['phone']?.toString() ?? '';
    final father = student['fatherName']?.toString() ?? '';
    final attRate = student['attendancePercentage'] == null
        ? null
        : asNumber(student['attendancePercentage']);

    final subtitleLine1 = [
      if (roll != null && roll.isNotEmpty) 'Roll #$roll',
      if (adm.isNotEmpty) adm,
      '${student['className'] ?? ''} ${student['section'] ?? ''}'.trim(),
    ].where((t) => t.isNotEmpty).join(' • ');

    final subtitleLine2 = [
      if (father.isNotEmpty) 'Guardian: $father',
      if (phone.isNotEmpty) phone,
    ].where((t) => t.isNotEmpty).join(' • ');

    const options = [
      ('PRESENT', 'Present', Color(0xFF059669)),
      ('ABSENT', 'Absent', Color(0xFFDC2626)),
      ('LATE', 'Late', Color(0xFFD97706)),
      ('LEAVE', 'Leave', Color(0xFF4F46E5)),
    ];

    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: AppCard(
        padding: const EdgeInsets.fromLTRB(14, 12, 12, 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CircleAvatar(
                  radius: 19,
                  backgroundColor: const Color(0xFF2563EB).withValues(alpha: 0.1),
                  child: Text(
                    initialOf(student['name']?.toString() ?? 'S'),
                    style: GoogleFonts.outfit(
                      color: const Color(0xFF2563EB),
                      fontSize: 14,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
                const SizedBox(width: 10),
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
                      if (subtitleLine1.isNotEmpty)
                        Text(
                          subtitleLine1,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.plusJakartaSans(
                            color: appTextMuted,
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      if (subtitleLine2.isNotEmpty)
                        Text(
                          subtitleLine2,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.plusJakartaSans(
                            color: appTextFaint,
                            fontSize: 10.5,
                          ),
                        ),
                    ],
                  ),
                ),
                const SizedBox(width: 6),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    if (attRate != null)
                      AppStatusPill(
                        label: '${attRate.toStringAsFixed(0)}%',
                        color: attRate < 75
                            ? const Color(0xFFDC2626)
                            : const Color(0xFF059669),
                      ),
                    if (savedDb != null && savedDb.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        'Saved: $savedDb',
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextMuted,
                          fontSize: 9.5,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
            const SizedBox(height: 10),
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
                      : (_) => setState(() {
                          if (selected) {
                            _changes.remove(id);
                          } else {
                            _changes[id] = entry.$1;
                          }
                        }),
                );
              }).toList(),
            ),
          ],
        ),
      ),
    );
  }
}
