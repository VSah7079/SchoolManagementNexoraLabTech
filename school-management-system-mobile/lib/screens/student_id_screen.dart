import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:qr_flutter/qr_flutter.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
import '../widgets/nexora_brand.dart';

class StudentIdScreen extends StatefulWidget {
  const StudentIdScreen({super.key});

  @override
  State<StudentIdScreen> createState() => _StudentIdScreenState();
}

class _StudentIdScreenState extends State<StudentIdScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic> _profile = {};

  String get _token => AuthService().currentUser?.token ?? '';
  String get _schoolName =>
      AuthService().currentUser?.schoolName ?? 'ABC Public School';
  String? get _schoolLogo => AuthService().currentUser?.schoolLogo;
  String get _schoolAddress =>
      AuthService().currentUser?.formattedSchoolAddress ?? '';
  String get _schoolPhone => AuthService().currentUser?.schoolPhone ?? '';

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
      if (!mounted) return;
      setState(() {
        _profile = profile;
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
        _error = 'Unable to load your student ID: $error';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final studentName =
        _profile['name']?.toString() ??
        AuthService().currentUser?.name ??
        'Student';
    final admissionNumber = _profile['admissionNumber']?.toString() ?? '';
    final classDetails = [
      _profile['className']?.toString(),
      if ((_profile['section']?.toString() ?? '').isNotEmpty)
        'Section ${_profile['section']}',
    ].whereType<String>().where((value) => value.isNotEmpty).join(' • ');
    final phone = _profile['phone']?.toString() ?? '';
    final fatherName = _profile['fatherName']?.toString() ?? '';
    final qrValue = admissionNumber.isEmpty
        ? ''
        : 'NEXORA-STUDENT:$admissionNumber';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Digital student ID'),
        actions: [
          IconButton(
            tooltip: 'Refresh ID card',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(20),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 380),
                  child: Container(
                    decoration: BoxDecoration(
                      color: appSurface,
                      borderRadius: BorderRadius.circular(26),
                      border: Border.all(color: appCardBorder),
                      boxShadow: Theme.of(context).brightness == Brightness.dark
                          ? null
                          : [
                              BoxShadow(
                                color: const Color(
                                  0xFF0F2147,
                                ).withValues(alpha: 0.1),
                                blurRadius: 24,
                                offset: const Offset(0, 12),
                              ),
                            ],
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: Column(
                      children: [
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.fromLTRB(20, 20, 20, 18),
                          decoration: const BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                Color(0xFF070D1D),
                                Color(0xFF102452),
                                Color(0xFF1D4ED8),
                              ],
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                            ),
                          ),
                          child: Column(
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  SchoolBrandLogo(
                                    logoUrl: _schoolLogo,
                                    schoolName: _schoolName,
                                    size: 38,
                                    borderRadius: 10,
                                  ),
                                  const SizedBox(width: 10),
                                  Flexible(
                                    child: Text(
                                      _schoolName,
                                      maxLines: 2,
                                      textAlign: TextAlign.center,
                                      style: GoogleFonts.outfit(
                                        color: Colors.white,
                                        fontSize: 16,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              if (_schoolAddress.isNotEmpty) ...[
                                const SizedBox(height: 6),
                                Text(
                                  [
                                    _schoolAddress,
                                    if (_schoolPhone.isNotEmpty) _schoolPhone,
                                  ].join(' • '),
                                  maxLines: 2,
                                  textAlign: TextAlign.center,
                                  style: GoogleFonts.plusJakartaSans(
                                    color: Colors.white.withValues(alpha: 0.8),
                                    fontSize: 10,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ],
                              const SizedBox(height: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.white.withValues(alpha: 0.14),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Text(
                                  'SMART DIGITAL ID • SESSION 2026–27',
                                  style: GoogleFonts.outfit(
                                    color: const Color(0xFFA5F3FC),
                                    fontSize: 9,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: 1.0,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 20),
                        Container(
                          height: 70,
                          width: 70,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            gradient: const LinearGradient(
                              colors: [Color(0xFF2563EB), Color(0xFF06B6D4)],
                            ),
                            shape: BoxShape.circle,
                            boxShadow: [
                              BoxShadow(
                                color: const Color(
                                  0xFF2563EB,
                                ).withValues(alpha: 0.25),
                                blurRadius: 12,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Text(
                            initialOf(studentName),
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 26,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: Text(
                            studentName,
                            textAlign: TextAlign.center,
                            style: GoogleFonts.outfit(
                              color: appTextStrong,
                              fontSize: 21,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        const SizedBox(height: 4),
                        AppStatusPill(
                          label: classDetails.isEmpty ? 'STUDENT' : classDetails,
                          color: const Color(0xFF2563EB),
                        ),
                        const SizedBox(height: 10),
                        Text(
                          admissionNumber.isEmpty
                              ? 'Admission number unavailable'
                              : 'Admission No: $admissionNumber',
                          style: GoogleFonts.outfit(
                            color: appTextStrong,
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        if (fatherName.isNotEmpty || phone.isNotEmpty) ...[
                          const SizedBox(height: 4),
                          Text(
                            [
                              if (fatherName.isNotEmpty) 'Guardian: $fatherName',
                              if (phone.isNotEmpty) phone,
                            ].join(' • '),
                            textAlign: TextAlign.center,
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextMuted,
                              fontSize: 11,
                            ),
                          ),
                        ],
                        if (qrValue.isNotEmpty) ...[
                          const SizedBox(height: 16),
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(18),
                              border: Border.all(
                                color: const Color(0xFFE2E8F0),
                              ),
                            ),
                            child: QrImageView(
                              data: qrValue,
                              version: QrVersions.auto,
                              size: 152,
                              semanticsLabel: 'Student admission QR code',
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.fromLTRB(22, 12, 22, 20),
                            child: Text(
                              'Valid for Smart Gate Attendance Check-In & Library Book Checkout.',
                              textAlign: TextAlign.center,
                              style: GoogleFonts.plusJakartaSans(
                                color: appTextMuted,
                                fontSize: 11,
                                height: 1.4,
                              ),
                            ),
                          ),
                        ] else
                          Padding(
                            padding: const EdgeInsets.all(20),
                            child: Text(
                              'A QR code is unavailable because the admission number is missing.',
                              textAlign: TextAlign.center,
                              style: GoogleFonts.plusJakartaSans(
                                color: appTextMuted,
                                fontSize: 11.5,
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
    );
  }
}
