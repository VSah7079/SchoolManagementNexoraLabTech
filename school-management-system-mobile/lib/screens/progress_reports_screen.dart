import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class _CbseGrade {
  final String grade;
  final String point;
  final Color color;

  const _CbseGrade(this.grade, this.point, this.color);

  static _CbseGrade fromPercentage(double pct) {
    if (pct >= 91) return const _CbseGrade('A1', '10.0', Color(0xFF059669));
    if (pct >= 81) return const _CbseGrade('A2', '9.0', Color(0xFF10B981));
    if (pct >= 71) return const _CbseGrade('B1', '8.0', Color(0xFF2563EB));
    if (pct >= 61) return const _CbseGrade('B2', '7.0', Color(0xFF4F46E5));
    if (pct >= 51) return const _CbseGrade('C1', '6.0', Color(0xFFD97706));
    if (pct >= 41) return const _CbseGrade('C2', '5.0', Color(0xFFEA580C));
    if (pct >= 33) return const _CbseGrade('D', '4.0', Color(0xFF9333EA));
    return const _CbseGrade('E', 'Needs Care', Color(0xFFDC2626));
  }
}

class _ReportCardEntry {
  final String key;
  final Map<String, dynamic>? exam;
  final Map<String, dynamic> student;
  final List<Map<String, dynamic>> subjects;

  _ReportCardEntry({
    required this.key,
    required this.exam,
    required this.student,
    required this.subjects,
  });

  double get totalObtained =>
      subjects.fold(0, (sum, r) => sum + asNumber(r['marksObtained']));

  double get totalMaximum {
    final max = subjects.fold<double>(
      0,
      (sum, r) => sum + asNumber(r['maximumMarks']),
    );
    return max > 0 ? max : subjects.length * 100.0;
  }

  double get percentage =>
      totalMaximum <= 0 ? 0 : (totalObtained * 100 / totalMaximum).clamp(0, 100);
}

class ProgressReportsScreen extends StatefulWidget {
  final bool embedded;

  const ProgressReportsScreen({super.key, this.embedded = false});

  @override
  State<ProgressReportsScreen> createState() => _ProgressReportsScreenState();
}

class _ProgressReportsScreenState extends State<ProgressReportsScreen> {
  List<Map<String, dynamic>> _results = [];
  List<Map<String, dynamic>> _exams = [];
  List<Map<String, dynamic>> _children = [];
  List<Map<String, dynamic>> _students = [];
  Map<String, dynamic> _schoolProfile = {};
  Map<String, dynamic> _myStudentProfile = {};

  bool _loading = true;
  bool _exporting = false;
  String? _error;
  String? _selectedStudentId;
  String _search = '';

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canSeeAll => _user.isDirector || _user.isTeacher;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({String? studentId}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final requests = <Future<dynamic>>[
        ApiService.get(
          '/academics/results',
          token: _token,
          queryParameters: _user.isParent && studentId != null
              ? {'studentId': studentId}
              : null,
        ),
        ApiService.get('/academics/exams', token: _token),
        ApiService.get('/school/profile', token: _token).catchError((_) => null),
      ];
      if (_user.isParent) {
        requests.add(ApiService.get('/parents/profile/me', token: _token));
      } else if (_canSeeAll) {
        requests.add(ApiService.get('/students', token: _token));
      } else if (_user.isStudent) {
        requests.add(
          ApiService.get('/students/profile/me', token: _token)
              .catchError((_) => null),
        );
      }

      final responses = await Future.wait(requests);
      if (!mounted) return;

      final schoolProfile = asMap(responses[2]);
      final rolePayload = responses.length > 3 ? responses[3] : null;
      final List<Map<String, dynamic>> children = _user.isParent && rolePayload is Map
          ? asList(rolePayload['children'])
          : <Map<String, dynamic>>[];

      final nextStudentId = _user.isParent
          ? studentId ?? (children.isNotEmpty ? idOf(children.first) : null)
          : _selectedStudentId;

      if (_user.isParent &&
          studentId == null &&
          nextStudentId != null &&
          nextStudentId.isNotEmpty &&
          children.length > 1) {
        final filtered = await ApiService.get(
          '/academics/results',
          token: _token,
          queryParameters: {'studentId': nextStudentId},
        );
        if (!mounted) return;
        setState(() {
          _results = asList(filtered);
          _exams = asList(responses[1]);
          _schoolProfile = schoolProfile;
          _children = children;
          _selectedStudentId = nextStudentId;
          _loading = false;
        });
        return;
      }

      setState(() {
        _results = asList(responses[0]);
        _exams = asList(responses[1]);
        _schoolProfile = schoolProfile;
        _children = children;
        _students = _canSeeAll ? asList(rolePayload) : [];
        _myStudentProfile = _user.isStudent ? asMap(rolePayload) : {};
        _selectedStudentId = nextStudentId;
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
        _error = 'Unable to load progress reports: $error';
        _loading = false;
      });
    }
  }

  Map<String, dynamic> _resolveStudent(dynamic rawStudent) {
    final map = asMap(rawStudent);
    final id = idOf(rawStudent);
    if (map.isNotEmpty && (map['name']?.toString().isNotEmpty == true)) {
      return map;
    }
    if (_user.isStudent && _myStudentProfile.isNotEmpty) {
      return _myStudentProfile;
    }
    for (final child in _children) {
      if (idOf(child) == id) return child;
    }
    for (final student in _students) {
      if (idOf(student) == id) return student;
    }
    return {
      '_id': id,
      'name': _user.isStudent ? _user.name : 'Student',
    };
  }

  List<_ReportCardEntry> _buildEntries() {
    final examsById = {for (final exam in _exams) idOf(exam): exam};
    final grouped = <String, _ReportCardEntry>{};

    for (final result in _results) {
      final examId = idOf(result['examId']);
      final student = _resolveStudent(result['studentId']);
      final studentId = idOf(student);

      if (_canSeeAll &&
          _selectedStudentId != null &&
          _selectedStudentId!.isNotEmpty &&
          studentId != _selectedStudentId) {
        continue;
      }

      if (_search.trim().isNotEmpty) {
        final q = _search.trim().toLowerCase();
        final examName = examsById[examId]?['name']?.toString() ?? '';
        final blob = [
          student['name']?.toString() ?? '',
          student['className']?.toString() ?? '',
          student['admissionNumber']?.toString() ?? '',
          result['subject']?.toString() ?? '',
          examName,
        ].join(' ').toLowerCase();
        if (!blob.contains(q)) continue;
      }

      final key = '${examId}_$studentId';
      grouped
          .putIfAbsent(
            key,
            () => _ReportCardEntry(
              key: key,
              exam: examsById[examId],
              student: student,
              subjects: [],
            ),
          )
          .subjects
          .add(result);
    }

    final entries = grouped.values.toList()
      ..sort((a, b) {
        final d1 = a.exam?['startDate']?.toString() ?? '';
        final d2 = b.exam?['startDate']?.toString() ?? '';
        final dateCmp = d2.compareTo(d1);
        if (dateCmp != 0) return dateCmp;
        return (a.student['name']?.toString() ?? '').compareTo(
          b.student['name']?.toString() ?? '',
        );
      });
    return entries;
  }

  Future<void> _selectChild(String? studentId) async {
    if (studentId == null || studentId == _selectedStudentId) return;
    setState(() => _selectedStudentId = studentId);
    await _load(studentId: studentId);
  }

  Future<void> _exportReportCardPdf(_ReportCardEntry entry) async {
    if (_exporting) return;
    setState(() => _exporting = true);
    try {
      final schoolName =
          _schoolProfile['name']?.toString().isNotEmpty == true
          ? _schoolProfile['name'].toString()
          : (_user.schoolName ?? 'ABC Public School');
      final board = _schoolProfile['affiliationBoard']?.toString() ?? 'CBSE';
      final schoolCode =
          _schoolProfile['affiliationNo']?.toString().isNotEmpty == true
              ? _schoolProfile['affiliationNo'].toString()
              : (_schoolProfile['code']?.toString() ?? '');
      final address = [
        _schoolProfile['address']?.toString() ?? '',
        _schoolProfile['city']?.toString() ?? '',
        _schoolProfile['state']?.toString() ?? '',
        _schoolProfile['pinCode']?.toString() ?? '',
      ].map((s) => s.trim()).where((s) => s.isNotEmpty).join(', ');
      final rawLogo =
          _schoolProfile['logo']?.toString().isNotEmpty == true
              ? _schoolProfile['logo'].toString()
              : _user.schoolLogo;

      pw.MemoryImage? logoImage;
      try {
        final uploadedBytes = await ApiService.loadAssetBytes(rawLogo);
        if (uploadedBytes != null && uploadedBytes.isNotEmpty) {
          logoImage = pw.MemoryImage(uploadedBytes);
        } else {
          final data = await rootBundle.load('assets/images/nexora_mark.png');
          logoImage = pw.MemoryImage(data.buffer.asUint8List());
        }
      } catch (_) {
        logoImage = null;
      }

      final studentName = entry.student['name']?.toString() ?? 'Student';
      final classLabel = [
        entry.student['className']?.toString() ?? '',
        if ((entry.student['section']?.toString() ?? '').isNotEmpty)
          'Sec ${entry.student['section']}',
      ].where((s) => s.isNotEmpty).join(' • ');
      final admNo = entry.student['admissionNumber']?.toString() ?? '—';
      final examName = entry.exam?['name']?.toString() ?? 'Academic Assessment';
      final examType = entry.exam?['type']?.toString() ?? 'TERM EXAM';
      final startDate = DateTime.tryParse(
        entry.exam?['startDate']?.toString() ?? '',
      );
      final examDateText = startDate != null
          ? DateFormat('d MMM yyyy').format(startDate)
          : DateFormat('d MMM yyyy').format(DateTime.now());

      final overallPct = entry.percentage;
      final overallGrade = _CbseGrade.fromPercentage(overallPct);
      final passed = overallPct >= 33;

      final doc = pw.Document();
      doc.addPage(
        pw.Page(
          pageFormat: PdfPageFormat.a4,
          margin: const pw.EdgeInsets.all(28),
          build: (context) => pw.Column(
            crossAxisAlignment: pw.CrossAxisAlignment.stretch,
            children: [
              // Executive School Header Banner
              pw.Container(
                padding: const pw.EdgeInsets.all(18),
                decoration: pw.BoxDecoration(
                  color: PdfColor.fromInt(0xFF0B1C3D),
                  borderRadius: pw.BorderRadius.circular(10),
                ),
                child: pw.Row(
                  children: [
                    if (logoImage != null) ...[
                      pw.Container(
                        height: 44,
                        width: 44,
                        padding: const pw.EdgeInsets.all(6),
                        decoration: pw.BoxDecoration(
                          color: PdfColors.white,
                          borderRadius: pw.BorderRadius.circular(8),
                        ),
                        child: pw.Image(logoImage),
                      ),
                      pw.SizedBox(width: 12),
                    ],
                    pw.Expanded(
                      child: pw.Column(
                        crossAxisAlignment: pw.CrossAxisAlignment.start,
                        children: [
                          pw.Text(
                            schoolName.toUpperCase(),
                            style: pw.TextStyle(
                              color: PdfColors.white,
                              fontSize: 16,
                              fontWeight: pw.FontWeight.bold,
                            ),
                          ),
                          pw.SizedBox(height: 3),
                          pw.Text(
                            [
                              '$board Affiliated',
                              if (schoolCode.isNotEmpty) 'Code: $schoolCode',
                              if (address.isNotEmpty) address,
                            ].join(' • '),
                            style: const pw.TextStyle(
                              color: PdfColor.fromInt(0xFFCBD5E1),
                              fontSize: 9,
                            ),
                          ),
                        ],
                      ),
                    ),
                    pw.Container(
                      padding: const pw.EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 5,
                      ),
                      decoration: pw.BoxDecoration(
                        color: PdfColor.fromInt(0xFF1D4ED8),
                        borderRadius: pw.BorderRadius.circular(6),
                      ),
                      child: pw.Text(
                        'REPORT CARD\n2026–27',
                        textAlign: pw.TextAlign.center,
                        style: pw.TextStyle(
                          color: PdfColors.white,
                          fontSize: 9,
                          fontWeight: pw.FontWeight.bold,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              pw.SizedBox(height: 16),
              // Student & Exam Info Grid
              pw.Container(
                padding: const pw.EdgeInsets.all(14),
                decoration: pw.BoxDecoration(
                  color: PdfColor.fromInt(0xFFF8FAFC),
                  border: pw.Border.all(color: PdfColor.fromInt(0xFFE2E8F0)),
                  borderRadius: pw.BorderRadius.circular(8),
                ),
                child: pw.Row(
                  mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                  children: [
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        _pdfInfoPair('Student Name', studentName),
                        pw.SizedBox(height: 5),
                        _pdfInfoPair(
                          'Class & Section',
                          classLabel.isEmpty ? '—' : classLabel,
                        ),
                        pw.SizedBox(height: 5),
                        _pdfInfoPair('Admission No.', admNo),
                      ],
                    ),
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        _pdfInfoPair('Examination', examName),
                        pw.SizedBox(height: 5),
                        _pdfInfoPair('Assessment Type', examType),
                        pw.SizedBox(height: 5),
                        _pdfInfoPair('Exam Date', examDateText),
                      ],
                    ),
                  ],
                ),
              ),
              pw.SizedBox(height: 16),
              pw.Text(
                'SCHOLASTIC PERFORMANCE',
                style: pw.TextStyle(
                  fontSize: 10,
                  fontWeight: pw.FontWeight.bold,
                  color: PdfColor.fromInt(0xFF475569),
                ),
              ),
              pw.SizedBox(height: 8),
              // Subject Table
              pw.TableHelper.fromTextArray(
                headerDecoration: const pw.BoxDecoration(
                  color: PdfColor.fromInt(0xFF1E3A8A),
                ),
                headerStyle: pw.TextStyle(
                  color: PdfColors.white,
                  fontSize: 9.5,
                  fontWeight: pw.FontWeight.bold,
                ),
                cellStyle: const pw.TextStyle(fontSize: 9.5),
                cellPadding: const pw.EdgeInsets.symmetric(
                  horizontal: 8,
                  vertical: 7,
                ),
                border: pw.TableBorder.all(
                  color: PdfColor.fromInt(0xFFE2E8F0),
                  width: 0.7,
                ),
                headers: const [
                  'Subject',
                  'Max Marks',
                  'Obtained',
                  'Percentage',
                  'Grade',
                  'Grade Pt',
                ],
                data: entry.subjects.map((sub) {
                  final obt = asNumber(sub['marksObtained']);
                  final max = asNumber(sub['maximumMarks']) > 0
                      ? asNumber(sub['maximumMarks'])
                      : 100.0;
                  final pct = (obt * 100 / max).clamp(0, 100).toDouble();
                  final g = _CbseGrade.fromPercentage(pct);
                  return [
                    sub['subject']?.toString() ?? 'Subject',
                    max.toStringAsFixed(0),
                    obt.toStringAsFixed(0),
                    '${pct.toStringAsFixed(1)}%',
                    g.grade,
                    g.point,
                  ];
                }).toList(),
              ),
              pw.SizedBox(height: 16),
              // Overall Result Summary Box
              pw.Container(
                padding: const pw.EdgeInsets.all(14),
                decoration: pw.BoxDecoration(
                  color: passed
                      ? PdfColor.fromInt(0xFFECFDF5)
                      : PdfColor.fromInt(0xFFFEF2F2),
                  border: pw.Border.all(
                    color: passed
                        ? PdfColor.fromInt(0xFF10B981)
                        : PdfColor.fromInt(0xFFEF4444),
                  ),
                  borderRadius: pw.BorderRadius.circular(8),
                ),
                child: pw.Row(
                  mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                  children: [
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        pw.Text(
                          'GRAND TOTAL',
                          style: const pw.TextStyle(
                            fontSize: 8.5,
                            color: PdfColor.fromInt(0xFF475569),
                          ),
                        ),
                        pw.Text(
                          '${entry.totalObtained.toStringAsFixed(0)} / ${entry.totalMaximum.toStringAsFixed(0)}',
                          style: pw.TextStyle(
                            fontSize: 14,
                            fontWeight: pw.FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        pw.Text(
                          'PERCENTAGE',
                          style: const pw.TextStyle(
                            fontSize: 8.5,
                            color: PdfColor.fromInt(0xFF475569),
                          ),
                        ),
                        pw.Text(
                          '${overallPct.toStringAsFixed(1)}%',
                          style: pw.TextStyle(
                            fontSize: 14,
                            fontWeight: pw.FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        pw.Text(
                          'CBSE GRADE',
                          style: const pw.TextStyle(
                            fontSize: 8.5,
                            color: PdfColor.fromInt(0xFF475569),
                          ),
                        ),
                        pw.Text(
                          '${overallGrade.grade} (${overallGrade.point})',
                          style: pw.TextStyle(
                            fontSize: 14,
                            fontWeight: pw.FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    pw.Container(
                      padding: const pw.EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 5,
                      ),
                      decoration: pw.BoxDecoration(
                        color: passed
                            ? PdfColor.fromInt(0xFF059669)
                            : PdfColor.fromInt(0xFFDC2626),
                        borderRadius: pw.BorderRadius.circular(20),
                      ),
                      child: pw.Text(
                        passed ? 'PASSED' : 'NEEDS IMPROVEMENT',
                        style: pw.TextStyle(
                          color: PdfColors.white,
                          fontSize: 9,
                          fontWeight: pw.FontWeight.bold,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              pw.Spacer(),
              // Signatures & Nexora Footer
              pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  _pdfSignature('Class Teacher'),
                  _pdfSignature('Controller of Examinations'),
                  _pdfSignature('Principal'),
                ],
              ),
              pw.SizedBox(height: 16),
              pw.Divider(color: PdfColor.fromInt(0xFFE2E8F0)),
              pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  pw.Text(
                    'Generated via Nexora School Cloud ERP • NexoraLab Technologies',
                    style: const pw.TextStyle(
                      fontSize: 8,
                      color: PdfColor.fromInt(0xFF64748B),
                    ),
                  ),
                  pw.Text(
                    'Issued ${DateFormat('d MMM yyyy').format(DateTime.now())}',
                    style: const pw.TextStyle(
                      fontSize: 8,
                      color: PdfColor.fromInt(0xFF64748B),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      );

      await Printing.layoutPdf(
        onLayout: (_) async => doc.save(),
        name:
            'ReportCard_${studentName.replaceAll(' ', '_')}_${examName.replaceAll(' ', '_')}.pdf',
      );
    } on Exception catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Could not export report card PDF: $error'),
          backgroundColor: Colors.redAccent,
        ),
      );
    } finally {
      if (mounted) setState(() => _exporting = false);
    }
  }

  pw.Widget _pdfInfoPair(String label, String value) {
    return pw.RichText(
      text: pw.TextSpan(
        children: [
          pw.TextSpan(
            text: '$label: ',
            style: pw.TextStyle(
              fontSize: 9.5,
              fontWeight: pw.FontWeight.bold,
              color: PdfColor.fromInt(0xFF334155),
            ),
          ),
          pw.TextSpan(
            text: value,
            style: const pw.TextStyle(
              fontSize: 9.5,
              color: PdfColor.fromInt(0xFF0F172A),
            ),
          ),
        ],
      ),
    );
  }

  pw.Widget _pdfSignature(String roleLabel) {
    return pw.Column(
      children: [
        pw.Container(
          width: 120,
          height: 1,
          color: PdfColor.fromInt(0xFF94A3B8),
        ),
        pw.SizedBox(height: 4),
        pw.Text(
          roleLabel,
          style: const pw.TextStyle(
            fontSize: 8.5,
            color: PdfColor.fromInt(0xFF475569),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Text('Report cards & progress'),
              actions: [
                IconButton(
                  tooltip: 'Refresh results',
                  onPressed: _loading
                      ? null
                      : () => _load(studentId: _selectedStudentId),
                  icon: const Icon(Icons.refresh_rounded),
                ),
              ],
            ),
      body: Column(
        children: [
          if (_user.isParent && _children.isNotEmpty)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
              child: DropdownButtonFormField<String>(
                initialValue: _selectedStudentId,
                decoration: const InputDecoration(
                  labelText: 'Select student',
                  prefixIcon: Icon(Icons.face_rounded),
                ),
                items: _children
                    .map((child) {
                      final id = idOf(child);
                      if (id.isEmpty) return null;
                      return DropdownMenuItem(
                        value: id,
                        child: Text(child['name']?.toString() ?? 'Student'),
                      );
                    })
                    .whereType<DropdownMenuItem<String>>()
                    .toList(),
                onChanged: _loading ? null : _selectChild,
              ),
            ),
          if (_canSeeAll && !_loading && _error == null)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final searchField = TextField(
                    onChanged: (v) => setState(() => _search = v),
                    decoration: const InputDecoration(
                      hintText: 'Search student, exam or subject...',
                      prefixIcon: Icon(Icons.search_rounded, size: 19),
                    ),
                  );
                  final studentFilter = DropdownButtonFormField<String>(
                    initialValue: _selectedStudentId ?? '',
                    decoration: const InputDecoration(labelText: 'Student'),
                    items: [
                      const DropdownMenuItem(
                        value: '',
                        child: Text('All students'),
                      ),
                      ..._students.map((s) {
                        final id = idOf(s);
                        return DropdownMenuItem(
                          value: id,
                          child: Text(
                            s['name']?.toString() ?? 'Student',
                            overflow: TextOverflow.ellipsis,
                          ),
                        );
                      }),
                    ],
                    onChanged: (val) => setState(
                      () => _selectedStudentId = (val == null || val.isEmpty)
                          ? null
                          : val,
                    ),
                  );
                  if (constraints.maxWidth >= 560) {
                    return Row(
                      children: [
                        Expanded(flex: 3, child: searchField),
                        const SizedBox(width: 10),
                        Expanded(flex: 2, child: studentFilter),
                      ],
                    );
                  }
                  return Column(
                    children: [
                      searchField,
                      const SizedBox(height: 8),
                      studentFilter,
                    ],
                  );
                },
              ),
            ),
          Expanded(child: _buildBody()),
        ],
      ),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return AppErrorView(
        message: _error!,
        onRetry: () => _load(studentId: _selectedStudentId),
      );
    }

    final entries = _buildEntries();
    if (entries.isEmpty) {
      return RefreshIndicator(
        onRefresh: () => _load(studentId: _selectedStudentId),
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: const [
            SizedBox(height: 80),
            AppEmptyCard(
              message: 'No published exam results match your selection yet.',
              icon: Icons.school_outlined,
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () => _load(studentId: _selectedStudentId),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        children: [
          for (final entry in entries) _buildReportCard(entry),
        ],
      ),
    );
  }

  Widget _buildReportCard(_ReportCardEntry entry) {
    final pct = entry.percentage;
    final grade = _CbseGrade.fromPercentage(pct);
    final studentName = entry.student['name']?.toString() ?? 'Student';
    final classText = [
      entry.student['className']?.toString() ?? '',
      if ((entry.student['section']?.toString() ?? '').isNotEmpty)
        'Sec ${entry.student['section']}',
      if ((entry.student['admissionNumber']?.toString() ?? '').isNotEmpty)
        'Adm ${entry.student['admissionNumber']}',
    ].where((s) => s.isNotEmpty).join(' • ');
    final startDate = DateTime.tryParse(
      entry.exam?['startDate']?.toString() ?? '',
    );

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: AppCard(
        padding: EdgeInsets.zero,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Executive Report Card Header
            Container(
              padding: const EdgeInsets.fromLTRB(16, 15, 16, 15),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    const Color(0xFF0B1C3D),
                    const Color(0xFF152E5E),
                    grade.color,
                  ],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(20),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              entry.exam?['name']?.toString() ?? 'Examination',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: GoogleFonts.outfit(
                                color: Colors.white,
                                fontSize: 16.5,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              [
                                entry.exam?['type']?.toString() ?? 'ASSESSMENT',
                                if (startDate != null)
                                  DateFormat('d MMM yyyy').format(startDate),
                              ].where((t) => t.isNotEmpty).join(' • '),
                              style: GoogleFonts.plusJakartaSans(
                                color: Colors.white.withValues(alpha: 0.8),
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 11,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.25),
                          ),
                        ),
                        child: Column(
                          children: [
                            Text(
                              grade.grade,
                              style: GoogleFonts.outfit(
                                color: Colors.white,
                                fontSize: 16,
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                            Text(
                              '${pct.toStringAsFixed(1)}%',
                              style: GoogleFonts.outfit(
                                color: const Color(0xFFD1FAE5),
                                fontSize: 9.5,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      const Icon(
                        Icons.person_outline_rounded,
                        size: 14,
                        color: Colors.white70,
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          classText.isEmpty
                              ? studentName
                              : '$studentName ($classText)',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.plusJakartaSans(
                            color: Colors.white.withValues(alpha: 0.92),
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      Text(
                        '${entry.totalObtained.toStringAsFixed(0)}/${entry.totalMaximum.toStringAsFixed(0)}',
                        style: GoogleFonts.outfit(
                          color: Colors.white,
                          fontSize: 12.5,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            // Subject Bars
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
              child: Column(
                children: [
                  for (final result in entry.subjects) _subjectRow(result),
                ],
              ),
            ),
            // Action Footer
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
              child: SizedBox(
                width: double.infinity,
                child: Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    AppStatusPill(
                      label: pct >= 33 ? 'PASSED • GP ${grade.point}' : 'REVIEW',
                      color: grade.color,
                    ),
                    FilledButton.tonalIcon(
                      onPressed: _exporting
                          ? null
                          : () => _exportReportCardPdf(entry),
                      icon: const Icon(Icons.picture_as_pdf_rounded, size: 17),
                      label: Text(
                        _exporting ? 'Preparing...' : 'Report Card PDF',
                        style: GoogleFonts.outfit(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _subjectRow(Map<String, dynamic> result) {
    final obtained = asNumber(result['marksObtained']);
    final max = asNumber(result['maximumMarks']) > 0
        ? asNumber(result['maximumMarks'])
        : 100.0;
    final pct = (obtained * 100 / max).clamp(0, 100).toDouble();
    final grade = _CbseGrade.fromPercentage(pct);

    return Padding(
      padding: const EdgeInsets.only(bottom: 11),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  result['subject']?.toString() ?? 'Subject',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              Text(
                '${obtained.toStringAsFixed(0)}/${max.toStringAsFixed(0)}',
                style: GoogleFonts.outfit(
                  color: appTextStrong,
                  fontSize: 12.5,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(width: 8),
              AppStatusPill(label: grade.grade, color: grade.color),
            ],
          ),
          const SizedBox(height: 5),
          ClipRRect(
            borderRadius: BorderRadius.circular(6),
            child: LinearProgressIndicator(
              value: pct / 100,
              minHeight: 6,
              backgroundColor: appSurfaceMuted,
              color: grade.color,
            ),
          ),
        ],
      ),
    );
  }
}
