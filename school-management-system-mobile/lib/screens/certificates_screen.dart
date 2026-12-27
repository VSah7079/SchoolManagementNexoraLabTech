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

class CertificatesScreen extends StatefulWidget {
  const CertificatesScreen({super.key});

  @override
  State<CertificatesScreen> createState() => _CertificatesScreenState();
}

class _CertificatesScreenState extends State<CertificatesScreen> {
  bool _loading = true;
  bool _busy = false;
  String? _error;
  String _statusFilter = 'ALL';
  String _search = '';
  List<Map<String, dynamic>> _certificates = [];
  List<Map<String, dynamic>> _students = [];
  List<Map<String, dynamic>> _children = [];
  Map<String, dynamic> _schoolProfile = {};

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token ?? '';
  bool get _isManagement => _user.isDirector || _user.role == 'ADMIN';

  static const _certTypes = <String, String>{
    'BONAFIDE': 'Bonafide Student Certificate',
    'CHARACTER': 'Character & Conduct Certificate',
    'TRANSFER': 'Transfer Certificate (TC)',
    'FEE_CLEARANCE': 'Fee Clearance / No-Dues Certificate',
    'MERIT': 'Academic Merit Certificate',
  };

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
      final requests = <Future<dynamic>>[
        ApiService.get('/certificates', token: _token),
        ApiService.get('/school/profile', token: _token).catchError((_) => null),
      ];
      if (_isManagement) {
        requests.add(ApiService.get('/students', token: _token));
      } else if (_user.isParent) {
        requests.add(ApiService.get('/parents/profile/me', token: _token));
      }

      final responses = await Future.wait(requests);
      if (!mounted) return;

      final third = responses.length > 2 ? responses[2] : null;
      setState(() {
        _certificates = asList(responses[0]);
        _schoolProfile = asMap(responses[1]);
        _students = _isManagement ? asList(third) : [];
        _children = _user.isParent ? asList(asMap(third)['children']) : [];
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
        _error = 'Unable to load school certificates: $error';
        _loading = false;
      });
    }
  }

  Future<void> _openRequestDialog() async {
    String selectedType = 'BONAFIDE';
    String? selectedStudentId;
    if (_isManagement && _students.isNotEmpty) {
      selectedStudentId = idOf(_students.first);
    } else if (_user.isParent && _children.isNotEmpty) {
      selectedStudentId = idOf(_children.first);
    }
    bool urgent = false;
    final purposeController = TextEditingController();

    final submitted = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: Text(
            _isManagement ? 'Issue school certificate' : 'Request certificate',
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if ((_isManagement && _students.isNotEmpty) ||
                    (_user.isParent && _children.isNotEmpty)) ...[
                  DropdownButtonFormField<String>(
                    initialValue: selectedStudentId,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Student'),
                    items: (_isManagement ? _students : _children)
                        .map((s) {
                          final id = idOf(s);
                          return DropdownMenuItem(
                            value: id,
                            child: Text(
                              '${s['name'] ?? 'Student'} (${s['className'] ?? ''})',
                              overflow: TextOverflow.ellipsis,
                            ),
                          );
                        })
                        .toList(),
                    onChanged: (v) =>
                        setDialogState(() => selectedStudentId = v),
                  ),
                  const SizedBox(height: 12),
                ],
                DropdownButtonFormField<String>(
                  initialValue: selectedType,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Certificate type',
                  ),
                  items: _certTypes.entries
                      .map(
                        (e) => DropdownMenuItem(
                          value: e.key,
                          child: Text(e.value),
                        ),
                      )
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setDialogState(() => selectedType = v);
                  },
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: purposeController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Purpose / reason',
                    hintText: 'e.g. Passport verification or scholarship',
                  ),
                ),
                const SizedBox(height: 8),
                SwitchListTile.adaptive(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Mark urgent priority'),
                  value: urgent,
                  onChanged: (val) => setDialogState(() => urgent = val),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                final purpose = purposeController.text.trim();
                if (purpose.isEmpty) return;
                Navigator.pop(dialogContext, {
                  'type': selectedType,
                  'purpose': purpose,
                  'urgent': urgent,
                  'studentId': ?selectedStudentId,
                });
              },
              child: Text(_isManagement ? 'Approve & Issue' : 'Submit request'),
            ),
          ],
        ),
      ),
    );
    purposeController.dispose();
    if (submitted == null) return;

    setState(() => _busy = true);
    try {
      await ApiService.post('/certificates', token: _token, body: submitted);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            _isManagement
                ? 'Certificate issued and logged to security journal.'
                : 'Certificate request submitted to school office.',
          ),
          backgroundColor: const Color(0xFF059669),
        ),
      );
      await _load();
    } on ApiException catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error.message), backgroundColor: Colors.redAccent),
      );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _updateStatus(Map<String, dynamic> cert, String nextStatus) async {
    String remarks = '';
    if (nextStatus == 'REJECTED') {
      final controller = TextEditingController();
      final entered = await showDialog<String>(
        context: context,
        builder: (dialogContext) => AlertDialog(
          title: const Text('Reject certificate request'),
          content: TextField(
            controller: controller,
            decoration: const InputDecoration(
              labelText: 'Remarks for student/parent',
              hintText: 'e.g. Pending library book clearance',
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () =>
                  Navigator.pop(dialogContext, controller.text.trim()),
              child: const Text('Reject'),
            ),
          ],
        ),
      );
      controller.dispose();
      if (entered == null) return;
      remarks = entered;
    }

    setState(() => _busy = true);
    try {
      await ApiService.patch(
        '/certificates/${idOf(cert)}/status',
        token: _token,
        body: {
          'status': nextStatus,
          if (remarks.isNotEmpty) 'remarks': remarks,
        },
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            nextStatus == 'ISSUED'
                ? 'Certificate approved & issued.'
                : 'Certificate request rejected.',
          ),
          backgroundColor: nextStatus == 'ISSUED'
              ? const Color(0xFF059669)
              : Colors.redAccent,
        ),
      );
      await _load();
    } on ApiException catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error.message), backgroundColor: Colors.redAccent),
      );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  String _certificateStatement(
    String type,
    Map<String, dynamic> student,
    String schoolName,
    String purpose,
  ) {
    final name = student['name']?.toString() ?? 'the student';
    final father = student['fatherName']?.toString() ?? 'Guardian';
    final className = [
      student['className']?.toString() ?? '',
      if ((student['section']?.toString() ?? '').isNotEmpty)
        'Section ${student['section']}',
    ].where((s) => s.isNotEmpty).join(' ');
    final admNo = student['admissionNumber']?.toString() ?? '—';

    switch (type.toUpperCase()) {
      case 'CHARACTER':
        return 'This is to certify that $name, son/daughter of $father (Admission No. $admNo), studying in ${className.isEmpty ? 'our institution' : className} at $schoolName, bears a good moral character and exemplary discipline during the academic session 2026–27. Issued for: $purpose.';
      case 'TRANSFER':
        return 'This certifies that $name, ward of $father (Admission No. $admNo), has been enrolled in ${className.isEmpty ? 'our institution' : className} at $schoolName and is cleared by academic and administrative departments for transfer processing. Reason: $purpose.';
      case 'FEE_CLEARANCE':
        return 'This is to certify that all tuition, examination, and institutional dues for $name, ward of $father (Admission No. $admNo, $className), at $schoolName stand cleared up to the current billing cycle. Purpose: $purpose.';
      case 'MERIT':
        return 'Awarded to $name, ward of $father (Admission No. $admNo, $className), in recognition of outstanding academic dedication and holistic excellence at $schoolName during Session 2026–27. Occasion: $purpose.';
      default:
        return 'This is to certify that $name, son/daughter of $father (Admission No. $admNo), is a bonafide full-time student of ${className.isEmpty ? 'our institution' : className} at $schoolName for the academic session 2026–27. This certificate is issued upon request for: $purpose.';
    }
  }

  Future<void> _exportCertificatePdf(Map<String, dynamic> cert) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      final student = asMap(cert['studentId']);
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
      final type = (cert['type'] ?? 'BONAFIDE').toString().toUpperCase();
      final title = _certTypes[type] ?? 'Official School Certificate';
      final certNo = cert['certificateNumber']?.toString() ?? 'PENDING-REF';
      final issuedDate = asDate(cert['issuedAt'] ?? cert['createdAt']);
      final studentName = student['name']?.toString() ?? 'Student';
      final qrData =
          'NEXORA-CERT|$certNo|$schoolName|$studentName|${student['admissionNumber'] ?? ''}|$type';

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

      final doc = pw.Document();
      doc.addPage(
        pw.Page(
          pageFormat: PdfPageFormat.a4,
          margin: const pw.EdgeInsets.all(28),
          build: (context) => pw.Container(
            padding: const pw.EdgeInsets.all(24),
            decoration: pw.BoxDecoration(
              border: pw.Border.all(
                color: PdfColor.fromInt(0xFF0B1C3D),
                width: 2.5,
              ),
              borderRadius: pw.BorderRadius.circular(10),
            ),
            child: pw.Column(
              crossAxisAlignment: pw.CrossAxisAlignment.stretch,
              children: [
                pw.Row(
                  children: [
                    if (logoImage != null) ...[
                      pw.Container(
                        height: 46,
                        width: 46,
                        padding: const pw.EdgeInsets.all(5),
                        decoration: pw.BoxDecoration(
                          color: PdfColor.fromInt(0xFF0B1C3D),
                          borderRadius: pw.BorderRadius.circular(8),
                        ),
                        child: pw.Image(logoImage),
                      ),
                      pw.SizedBox(width: 14),
                    ],
                    pw.Expanded(
                      child: pw.Column(
                        crossAxisAlignment: pw.CrossAxisAlignment.start,
                        children: [
                          pw.Text(
                            schoolName.toUpperCase(),
                            style: pw.TextStyle(
                              fontSize: 18,
                              fontWeight: pw.FontWeight.bold,
                              color: PdfColor.fromInt(0xFF0B1C3D),
                            ),
                          ),
                          pw.SizedBox(height: 3),
                          pw.Text(
                            [
                              '$board Affiliated Institution',
                              if (schoolCode.isNotEmpty) 'Code: $schoolCode',
                              if (address.isNotEmpty) address,
                            ].join(' • '),
                            style: const pw.TextStyle(
                              fontSize: 9.5,
                              color: PdfColor.fromInt(0xFF475569),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                pw.SizedBox(height: 14),
                pw.Divider(color: PdfColor.fromInt(0xFFCBD5E1)),
                pw.SizedBox(height: 14),
                pw.Row(
                  mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                  children: [
                    pw.Text(
                      'Ref No: $certNo',
                      style: pw.TextStyle(
                        fontSize: 10,
                        fontWeight: pw.FontWeight.bold,
                      ),
                    ),
                    pw.Text(
                      'Date: ${issuedDate.isEmpty ? DateFormat('d MMM yyyy').format(DateTime.now()) : issuedDate}',
                      style: pw.TextStyle(
                        fontSize: 10,
                        fontWeight: pw.FontWeight.bold,
                      ),
                    ),
                  ],
                ),
                pw.SizedBox(height: 22),
                pw.Center(
                  child: pw.Container(
                    padding: const pw.EdgeInsets.symmetric(
                      horizontal: 18,
                      vertical: 8,
                    ),
                    decoration: pw.BoxDecoration(
                      color: PdfColor.fromInt(0xFF0B1C3D),
                      borderRadius: pw.BorderRadius.circular(20),
                    ),
                    child: pw.Text(
                      title.toUpperCase(),
                      style: pw.TextStyle(
                        color: PdfColors.white,
                        fontSize: 13,
                        fontWeight: pw.FontWeight.bold,
                        letterSpacing: 1.0,
                      ),
                    ),
                  ),
                ),
                pw.SizedBox(height: 26),
                pw.Text(
                  'TO WHOMSOEVER IT MAY CONCERN',
                  textAlign: pw.TextAlign.center,
                  style: pw.TextStyle(
                    fontSize: 11.5,
                    fontWeight: pw.FontWeight.bold,
                    letterSpacing: 0.8,
                    color: PdfColor.fromInt(0xFF1E3A8A),
                  ),
                ),
                pw.SizedBox(height: 20),
                pw.Text(
                  _certificateStatement(
                    type,
                    student,
                    schoolName,
                    cert['purpose']?.toString() ?? 'Official Verification',
                  ),
                  textAlign: pw.TextAlign.justify,
                  style: const pw.TextStyle(
                    fontSize: 12,
                    lineSpacing: 6,
                    color: PdfColor.fromInt(0xFF0F172A),
                  ),
                ),
                pw.SizedBox(height: 24),
                pw.Container(
                  padding: const pw.EdgeInsets.all(14),
                  decoration: pw.BoxDecoration(
                    color: PdfColor.fromInt(0xFFF8FAFC),
                    border: pw.Border.all(color: PdfColor.fromInt(0xFFE2E8F0)),
                    borderRadius: pw.BorderRadius.circular(8),
                  ),
                  child: pw.Column(
                    crossAxisAlignment: pw.CrossAxisAlignment.start,
                    children: [
                      pw.Text(
                        'STUDENT RECORD SUMMARY',
                        style: pw.TextStyle(
                          fontSize: 9,
                          fontWeight: pw.FontWeight.bold,
                          color: PdfColor.fromInt(0xFF475569),
                        ),
                      ),
                      pw.SizedBox(height: 8),
                      pw.Text(
                        'Student: $studentName  |  Admission No: ${student['admissionNumber'] ?? '—'}',
                        style: const pw.TextStyle(fontSize: 10),
                      ),
                      pw.SizedBox(height: 4),
                      pw.Text(
                        'Class: ${student['className'] ?? '—'} ${student['section'] ?? ''}  |  Guardian: ${student['fatherName'] ?? '—'}',
                        style: const pw.TextStyle(fontSize: 10),
                      ),
                    ],
                  ),
                ),
                pw.Spacer(),
                pw.Row(
                  mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: pw.CrossAxisAlignment.end,
                  children: [
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        pw.BarcodeWidget(
                          barcode: pw.Barcode.qrCode(),
                          data: qrData,
                          width: 68,
                          height: 68,
                        ),
                        pw.SizedBox(height: 4),
                        pw.Text(
                          'QR Verified Digital Record',
                          style: const pw.TextStyle(
                            fontSize: 8,
                            color: PdfColor.fromInt(0xFF64748B),
                          ),
                        ),
                      ],
                    ),
                    pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.center,
                      children: [
                        pw.Container(
                          width: 140,
                          height: 1,
                          color: PdfColor.fromInt(0xFF64748B),
                        ),
                        pw.SizedBox(height: 5),
                        pw.Text(
                          'Authorized Signatory / Principal',
                          style: pw.TextStyle(
                            fontSize: 9.5,
                            fontWeight: pw.FontWeight.bold,
                          ),
                        ),
                        if ((cert['issuedBy']?.toString() ?? '').isNotEmpty)
                          pw.Text(
                            'Issued by: ${cert['issuedBy']}',
                            style: const pw.TextStyle(
                              fontSize: 8,
                              color: PdfColor.fromInt(0xFF64748B),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
                pw.SizedBox(height: 14),
                pw.Divider(color: PdfColor.fromInt(0xFFE2E8F0)),
                pw.Text(
                  'Generated via Nexora School Cloud ERP • NexoraLab Technologies',
                  textAlign: pw.TextAlign.center,
                  style: const pw.TextStyle(
                    fontSize: 8,
                    color: PdfColor.fromInt(0xFF64748B),
                  ),
                ),
              ],
            ),
          ),
        ),
      );

      await Printing.layoutPdf(
        onLayout: (_) async => doc.save(),
        name: '${type}_${studentName.replaceAll(' ', '_')}_$certNo.pdf',
      );
    } on Exception catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Could not export certificate PDF: $error'),
          backgroundColor: Colors.redAccent,
        ),
      );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  List<Map<String, dynamic>> get _visible {
    final q = _search.trim().toLowerCase();
    return _certificates.where((c) {
      final status = (c['status'] ?? 'PENDING').toString().toUpperCase();
      if (_statusFilter != 'ALL' && status != _statusFilter) return false;
      if (q.isEmpty) return true;
      final student = asMap(c['studentId']);
      return [
        student['name']?.toString() ?? '',
        student['admissionNumber']?.toString() ?? '',
        c['type']?.toString() ?? '',
        c['purpose']?.toString() ?? '',
        c['certificateNumber']?.toString() ?? '',
      ].join(' ').toLowerCase().contains(q);
    }).toList();
  }

  Color _statusColor(String status) {
    switch (status.toUpperCase()) {
      case 'ISSUED':
        return const Color(0xFF059669);
      case 'REJECTED':
        return const Color(0xFFDC2626);
      default:
        return const Color(0xFFD97706);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('School certificates'),
        actions: [
          IconButton(
            tooltip: _isManagement ? 'Issue certificate' : 'Request certificate',
            onPressed: _busy || _loading ? null : _openRequestDialog,
            icon: const Icon(Icons.add_circle_outline_rounded),
          ),
          IconButton(
            tooltip: 'Refresh',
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
    final issuedCount = _certificates
        .where((c) => (c['status'] ?? '').toString().toUpperCase() == 'ISSUED')
        .length;
    final pendingCount = _certificates
        .where((c) => (c['status'] ?? '').toString().toUpperCase() == 'PENDING')
        .length;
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
                  Color(0xFF102452),
                  Color(0xFF059669),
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
                        Icons.workspace_premium_rounded,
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
                            'Official School Certificates',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'QR-verified Bonafide, Character, TC & No-Dues PDFs',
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
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          AppStatusPill(
                            label: '$issuedCount ISSUED',
                            color: const Color(0xFFD1FAE5),
                          ),
                          const SizedBox(width: 8),
                          AppStatusPill(
                            label: '$pendingCount PENDING',
                            color: const Color(0xFFFEF3C7),
                          ),
                        ],
                      ),
                      FilledButton.icon(
                        onPressed: _busy ? null : _openRequestDialog,
                        style: FilledButton.styleFrom(
                          backgroundColor: Colors.white,
                          foregroundColor: const Color(0xFF0F2147),
                        ),
                        icon: const Icon(Icons.add_rounded, size: 17),
                        label: Text(
                          _isManagement ? 'Issue New' : 'Request',
                          style: GoogleFonts.outfit(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          if (_isManagement) ...[
            TextField(
              onChanged: (v) => setState(() => _search = v),
              decoration: const InputDecoration(
                hintText: 'Search student, certificate ref or type...',
                prefixIcon: Icon(Icons.search_rounded, size: 20),
              ),
            ),
            const SizedBox(height: 10),
          ],
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: ['ALL', 'ISSUED', 'PENDING', 'REJECTED'].map((s) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    selected: _statusFilter == s,
                    label: Text(s == 'ALL' ? 'All' : s),
                    onSelected: (_) => setState(() => _statusFilter = s),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 14),
          if (visible.isEmpty)
            const AppEmptyCard(
              message: 'No school certificates match this filter yet.',
              icon: Icons.workspace_premium_outlined,
            )
          else
            ...visible.map((cert) {
              final student = asMap(cert['studentId']);
              final type = (cert['type'] ?? 'BONAFIDE').toString().toUpperCase();
              final status = (cert['status'] ?? 'PENDING')
                  .toString()
                  .toUpperCase();
              final sColor = _statusColor(status);
              final certNo = cert['certificateNumber']?.toString() ?? '';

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
                              color: sColor.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(11),
                            ),
                            child: Icon(
                              Icons.workspace_premium_outlined,
                              color: sColor,
                              size: 20,
                            ),
                          ),
                          const SizedBox(width: 11),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _certTypes[type] ?? type,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: GoogleFonts.outfit(
                                    color: appTextStrong,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                Text(
                                  '${student['name'] ?? _user.name} • ${student['className'] ?? ''}',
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
                          AppStatusPill(label: status, color: sColor),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'Purpose: ${cert['purpose'] ?? '—'}',
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextStrong,
                          fontSize: 12,
                          height: 1.4,
                        ),
                      ),
                      if (certNo.isNotEmpty) ...[
                        const SizedBox(height: 5),
                        Text(
                          'Ref: $certNo • Issued ${asDate(cert['issuedAt'] ?? cert['createdAt'])}',
                          style: GoogleFonts.outfit(
                            color: appTextMuted,
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                      if ((cert['remarks']?.toString() ?? '').isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(
                          'Remarks: ${cert['remarks']}',
                          style: GoogleFonts.plusJakartaSans(
                            color: appTextMuted,
                            fontSize: 11,
                          ),
                        ),
                      ],
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          if (status == 'ISSUED')
                            FilledButton.tonalIcon(
                              onPressed: _busy
                                  ? null
                                  : () => _exportCertificatePdf(cert),
                              icon: const Icon(
                                Icons.picture_as_pdf_rounded,
                                size: 17,
                              ),
                              label: const Text('Download Official PDF'),
                            ),
                          if (_isManagement && status == 'PENDING') ...[
                            FilledButton.icon(
                              onPressed: _busy
                                  ? null
                                  : () => _updateStatus(cert, 'ISSUED'),
                              icon: const Icon(Icons.check_rounded, size: 17),
                              label: const Text('Approve & Issue'),
                            ),
                            OutlinedButton.icon(
                              onPressed: _busy
                                  ? null
                                  : () => _updateStatus(cert, 'REJECTED'),
                              icon: const Icon(Icons.close_rounded, size: 17),
                              label: const Text('Reject'),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
