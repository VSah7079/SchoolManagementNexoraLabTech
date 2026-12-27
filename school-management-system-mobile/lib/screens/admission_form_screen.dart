import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../widgets/dashboard_kit.dart';

class AdmissionFormScreen extends StatefulWidget {
  const AdmissionFormScreen({super.key});

  @override
  State<AdmissionFormScreen> createState() => _AdmissionFormScreenState();
}

class _AdmissionFormScreenState extends State<AdmissionFormScreen> {
  final _formKey = GlobalKey<FormState>();

  final _studentNameCtrl = TextEditingController();
  final _interestedClassCtrl = TextEditingController(text: 'Class 1');
  final _previousSchoolCtrl = TextEditingController();
  final _studentAadharCtrl = TextEditingController();

  final _parentNameCtrl = TextEditingController();
  final _motherNameCtrl = TextEditingController();
  final _guardianNameCtrl = TextEditingController();
  final _occupationCtrl = TextEditingController();
  final _guardianAadharCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _altPhoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();

  final _addressCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _stateCtrl = TextEditingController();
  final _pinCtrl = TextEditingController();
  final _testScoreCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();

  String _gender = 'MALE';
  DateTime? _dob;
  String _bloodGroup = '';
  String _category = 'GENERAL';
  String _guardianRelation = 'Father';
  String _stage = 'APPLICATION';

  String _studentPhotoUrl = '';
  String _studentAadharUrl = '';
  String _guardianAadharUrl = '';
  String? _uploadingField;
  bool _saving = false;

  String get _token => AuthService().currentUser?.token ?? '';

  @override
  void dispose() {
    for (final ctrl in [
      _studentNameCtrl,
      _interestedClassCtrl,
      _previousSchoolCtrl,
      _studentAadharCtrl,
      _parentNameCtrl,
      _motherNameCtrl,
      _guardianNameCtrl,
      _occupationCtrl,
      _guardianAadharCtrl,
      _phoneCtrl,
      _altPhoneCtrl,
      _emailCtrl,
      _addressCtrl,
      _cityCtrl,
      _stateCtrl,
      _pinCtrl,
      _testScoreCtrl,
      _notesCtrl,
    ]) {
      ctrl.dispose();
    }
    super.dispose();
  }

  Future<void> _pickAndUpload({
    required String fieldKey,
    required bool imagesOnly,
  }) async {
    try {
      final file = await FilePicker.pickFile(
        type: FileType.custom,
        allowedExtensions: imagesOnly
            ? const ['jpg', 'jpeg', 'png', 'webp']
            : const ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
      );
      if (file == null) return;
      final bytes = await file.readAsBytes();

      setState(() => _uploadingField = fieldKey);
      final uploaded = await ApiService.uploadFileBytes(
        token: _token,
        bytes: bytes,
        filename: file.name,
      );
      final url =
          uploaded['url']?.toString() ?? uploaded['fullUrl']?.toString() ?? '';
      if (url.isEmpty) {
        throw const ApiException('Server did not return uploaded file URL.');
      }
      if (!mounted) return;
      setState(() {
        if (fieldKey == 'studentPhoto') _studentPhotoUrl = url;
        if (fieldKey == 'studentAadhar') _studentAadharUrl = url;
        if (fieldKey == 'guardianAadhar') _guardianAadharUrl = url;
      });
      _showMessage('Document uploaded successfully.');
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not upload file: $error');
    } finally {
      if (mounted) setState(() => _uploadingField = null);
    }
  }

  Future<void> _pickDob() async {
    final now = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _dob ?? DateTime(now.year - 10, now.month, 1),
      firstDate: DateTime(1995),
      lastDate: now,
    );
    if (picked != null) {
      setState(() => _dob = picked);
    }
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;

    final studentAadhar = _studentAadharCtrl.text.replaceAll(RegExp(r'\s+'), '');
    if (studentAadhar.isNotEmpty && !RegExp(r'^\d{12}$').hasMatch(studentAadhar)) {
      _showMessage('Student Aadhar must be exactly 12 digits.');
      return;
    }
    final guardianAadhar = _guardianAadharCtrl.text.replaceAll(RegExp(r'\s+'), '');
    if (guardianAadhar.isNotEmpty &&
        !RegExp(r'^\d{12}$').hasMatch(guardianAadhar)) {
      _showMessage('Guardian Aadhar must be exactly 12 digits.');
      return;
    }

    setState(() => _saving = true);
    try {
      final body = <String, dynamic>{
        'studentName': _studentNameCtrl.text.trim(),
        'interestedClass': _interestedClassCtrl.text.trim(),
        'gender': _gender,
        if (_dob != null) 'dateOfBirth': _dob!.toIso8601String(),
        if (_bloodGroup.isNotEmpty) 'bloodGroup': _bloodGroup,
        'category': _category,
        'previousSchool': _previousSchoolCtrl.text.trim(),
        'aadharNumber': studentAadhar,
        'parentName': _parentNameCtrl.text.trim(),
        'motherName': _motherNameCtrl.text.trim(),
        'guardianName': _guardianNameCtrl.text.trim().isNotEmpty
            ? _guardianNameCtrl.text.trim()
            : _parentNameCtrl.text.trim(),
        'guardianRelation': _guardianRelation,
        'guardianOccupation': _occupationCtrl.text.trim(),
        'guardianAadharNumber': guardianAadhar,
        'phone': _phoneCtrl.text.trim(),
        'alternatePhone': _altPhoneCtrl.text.trim(),
        'email': _emailCtrl.text.trim(),
        'address': _addressCtrl.text.trim(),
        'city': _cityCtrl.text.trim(),
        'state': _stateCtrl.text.trim(),
        'pinCode': _pinCtrl.text.trim(),
        'studentPhotoUrl': _studentPhotoUrl,
        'studentAadharUrl': _studentAadharUrl,
        'guardianAadharUrl': _guardianAadharUrl,
        'status': _stage,
        if (_testScoreCtrl.text.trim().isNotEmpty)
          'testScore': double.tryParse(_testScoreCtrl.text.trim()),
        'notes': _notesCtrl.text.trim(),
      };

      await ApiService.post('/admissions', token: _token, body: body);
      if (!mounted) return;
      Navigator.of(context).pop(true);
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Unable to save admission form: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _showMessage(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  @override
  Widget build(BuildContext context) {
    final photoUrl = ApiService.resolveUrl(_studentPhotoUrl);

    return Scaffold(
      appBar: AppBar(title: const Text('New Admission Form')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 36),
          children: [
            const AppPageBanner(
              icon: Icons.how_to_reg_rounded,
              title: 'Student Registration & KYC',
              subtitle:
                  'Capture student photo, 12-digit Aadhar, and full parent/guardian details.',
              accent: Color(0xFF0D9488),
              pills: [
                AppBannerPill(icon: Icons.photo_camera_rounded, label: 'Photo'),
                AppBannerPill(icon: Icons.badge_rounded, label: 'Aadhar KYC'),
                AppBannerPill(
                  icon: Icons.family_restroom_rounded,
                  label: 'Guardian Info',
                ),
              ],
            ),
            const SizedBox(height: 16),

            // 1. STUDENT PHOTO & PROFILE
            const AppSectionHeading(
              title: '1. Student Profile & Photo',
              subtitle: 'Identity, class & Aadhar verification',
            ),
            const SizedBox(height: 10),
            AppCard(
              padding: const EdgeInsets.all(15),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      GestureDetector(
                        onTap: _uploadingField == null
                            ? () => _pickAndUpload(
                                fieldKey: 'studentPhoto',
                                imagesOnly: true,
                              )
                            : null,
                        child: Container(
                          width: 84,
                          height: 96,
                          decoration: BoxDecoration(
                            color: appSurfaceMuted,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: photoUrl.isNotEmpty
                                  ? const Color(0xFF059669)
                                  : appCardBorder,
                              width: 1.5,
                            ),
                          ),
                          clipBehavior: Clip.antiAlias,
                          child: _uploadingField == 'studentPhoto'
                              ? const Center(
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                )
                              : photoUrl.isNotEmpty
                              ? Image.network(
                                  photoUrl,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, _, _) => const Icon(
                                    Icons.person_rounded,
                                    size: 32,
                                  ),
                                )
                              : Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Icon(
                                      Icons.add_a_photo_rounded,
                                      size: 24,
                                      color: appTextMuted,
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      'Photo',
                                      style: GoogleFonts.outfit(
                                        fontSize: 10.5,
                                        fontWeight: FontWeight.w700,
                                        color: appTextMuted,
                                      ),
                                    ),
                                  ],
                                ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Passport Size Photograph',
                              style: GoogleFonts.outfit(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                                color: appTextStrong,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Tap photo frame to upload student image (JPG, PNG, WEBP).',
                              style: GoogleFonts.plusJakartaSans(
                                fontSize: 11.5,
                                color: appTextMuted,
                              ),
                            ),
                            const SizedBox(height: 8),
                            OutlinedButton.icon(
                              onPressed: _uploadingField == null
                                  ? () => _pickAndUpload(
                                      fieldKey: 'studentPhoto',
                                      imagesOnly: true,
                                    )
                                  : null,
                              icon: const Icon(Icons.upload_rounded, size: 16),
                              label: Text(
                                _studentPhotoUrl.isNotEmpty
                                    ? 'Change photo'
                                    : 'Upload photo',
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _studentNameCtrl,
                    textCapitalization: TextCapitalization.words,
                    decoration: const InputDecoration(
                      labelText: 'Student Full Name *',
                    ),
                    validator: (v) => (v == null || v.trim().length < 2)
                        ? 'Enter student name'
                        : null,
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _interestedClassCtrl,
                          textCapitalization: TextCapitalization.words,
                          decoration: const InputDecoration(
                            labelText: 'Target Class *',
                          ),
                          validator: (v) => (v == null || v.trim().isEmpty)
                              ? 'Required'
                              : null,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _gender,
                          isExpanded: true,
                          decoration: const InputDecoration(labelText: 'Gender'),
                          items: const [
                            DropdownMenuItem(value: 'MALE', child: Text('Male')),
                            DropdownMenuItem(
                              value: 'FEMALE',
                              child: Text('Female'),
                            ),
                            DropdownMenuItem(
                              value: 'OTHER',
                              child: Text('Other'),
                            ),
                          ],
                          onChanged: (v) {
                            if (v != null) setState(() => _gender = v);
                          },
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: _pickDob,
                          icon: const Icon(Icons.cake_outlined, size: 16),
                          label: Text(
                            _dob == null
                                ? 'Date of Birth'
                                : DateFormat('d MMM yyyy').format(_dob!),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _bloodGroup,
                          isExpanded: true,
                          decoration: const InputDecoration(
                            labelText: 'Blood Group',
                          ),
                          items: const [
                            DropdownMenuItem(value: '', child: Text('Optional')),
                            DropdownMenuItem(value: 'A+', child: Text('A+')),
                            DropdownMenuItem(value: 'A-', child: Text('A-')),
                            DropdownMenuItem(value: 'B+', child: Text('B+')),
                            DropdownMenuItem(value: 'B-', child: Text('B-')),
                            DropdownMenuItem(value: 'O+', child: Text('O+')),
                            DropdownMenuItem(value: 'O-', child: Text('O-')),
                            DropdownMenuItem(value: 'AB+', child: Text('AB+')),
                            DropdownMenuItem(value: 'AB-', child: Text('AB-')),
                          ],
                          onChanged: (v) {
                            if (v != null) setState(() => _bloodGroup = v);
                          },
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _category,
                          isExpanded: true,
                          decoration: const InputDecoration(
                            labelText: 'Category',
                          ),
                          items: const ['GENERAL', 'OBC', 'SC', 'ST', 'OTHER']
                              .map(
                                (c) => DropdownMenuItem(value: c, child: Text(c)),
                              )
                              .toList(),
                          onChanged: (v) {
                            if (v != null) setState(() => _category = v);
                          },
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextFormField(
                          controller: _previousSchoolCtrl,
                          decoration: const InputDecoration(
                            labelText: 'Previous School',
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _studentAadharCtrl,
                    keyboardType: TextInputType.number,
                    maxLength: 14,
                    decoration: const InputDecoration(
                      labelText: 'Student Aadhar Number (12 digits)',
                      counterText: '',
                      prefixIcon: Icon(Icons.badge_outlined),
                    ),
                  ),
                  const SizedBox(height: 10),
                  _docUploadRow(
                    label: 'Student Aadhar Card (Photo / PDF)',
                    uploadedUrl: _studentAadharUrl,
                    uploading: _uploadingField == 'studentAadhar',
                    onTap: () => _pickAndUpload(
                      fieldKey: 'studentAadhar',
                      imagesOnly: false,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 18),
            // 2. PARENT & GUARDIAN DETAILS
            const AppSectionHeading(
              title: '2. Parent & Guardian Details',
              subtitle: 'Guardian KYC, occupation & contact details',
            ),
            const SizedBox(height: 10),
            AppCard(
              padding: const EdgeInsets.all(15),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextFormField(
                    controller: _parentNameCtrl,
                    textCapitalization: TextCapitalization.words,
                    decoration: const InputDecoration(
                      labelText: 'Father / Primary Parent Name *',
                    ),
                    validator: (v) => (v == null || v.trim().length < 2)
                        ? 'Enter parent name'
                        : null,
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _motherNameCtrl,
                    textCapitalization: TextCapitalization.words,
                    decoration: const InputDecoration(labelText: 'Mother Name'),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _guardianNameCtrl,
                          textCapitalization: TextCapitalization.words,
                          decoration: const InputDecoration(
                            labelText: 'Guardian Name',
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _guardianRelation,
                          isExpanded: true,
                          decoration: const InputDecoration(
                            labelText: 'Relation',
                          ),
                          items: const [
                            'Father',
                            'Mother',
                            'Grandparent',
                            'Uncle / Aunt',
                            'Legal Guardian',
                          ]
                              .map(
                                (r) => DropdownMenuItem(value: r, child: Text(r)),
                              )
                              .toList(),
                          onChanged: (v) {
                            if (v != null) {
                              setState(() => _guardianRelation = v);
                            }
                          },
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _occupationCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Guardian Occupation',
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _phoneCtrl,
                          keyboardType: TextInputType.phone,
                          decoration: const InputDecoration(
                            labelText: 'Primary Phone *',
                          ),
                          validator: (v) =>
                              (v == null || v.trim().length < 10)
                              ? 'Min 10 digits'
                              : null,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextFormField(
                          controller: _altPhoneCtrl,
                          keyboardType: TextInputType.phone,
                          decoration: const InputDecoration(
                            labelText: 'Alternate Phone',
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _emailCtrl,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(
                      labelText: 'Guardian Email (optional)',
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _guardianAadharCtrl,
                    keyboardType: TextInputType.number,
                    maxLength: 14,
                    decoration: const InputDecoration(
                      labelText: 'Guardian Aadhar Number (12 digits)',
                      counterText: '',
                      prefixIcon: Icon(Icons.verified_user_outlined),
                    ),
                  ),
                  const SizedBox(height: 10),
                  _docUploadRow(
                    label: 'Guardian Aadhar Card (Photo / PDF)',
                    uploadedUrl: _guardianAadharUrl,
                    uploading: _uploadingField == 'guardianAadhar',
                    onTap: () => _pickAndUpload(
                      fieldKey: 'guardianAadhar',
                      imagesOnly: false,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 18),
            // 3. ADDRESS & ADMISSION STAGE
            const AppSectionHeading(
              title: '3. Address & Application Info',
              subtitle: 'Residential address, stage & counselor notes',
            ),
            const SizedBox(height: 10),
            AppCard(
              padding: const EdgeInsets.all(15),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextFormField(
                    controller: _addressCtrl,
                    maxLines: 2,
                    decoration: const InputDecoration(
                      labelText: 'Residential Address',
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _cityCtrl,
                          decoration: const InputDecoration(labelText: 'City'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextFormField(
                          controller: _stateCtrl,
                          decoration: const InputDecoration(labelText: 'State'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextFormField(
                          controller: _pinCtrl,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(labelText: 'PIN'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          initialValue: _stage,
                          isExpanded: true,
                          decoration: const InputDecoration(
                            labelText: 'Initial Stage',
                          ),
                          items: const [
                            DropdownMenuItem(
                              value: 'ENQUIRY',
                              child: Text('Enquiry Lead'),
                            ),
                            DropdownMenuItem(
                              value: 'APPLICATION',
                              child: Text('Application'),
                            ),
                          ],
                          onChanged: (v) {
                            if (v != null) setState(() => _stage = v);
                          },
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextFormField(
                          controller: _testScoreCtrl,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(
                            labelText: 'Test Score (%)',
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _notesCtrl,
                    maxLines: 2,
                    decoration: const InputDecoration(
                      labelText: 'Notes / Remarks (optional)',
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),
            FilledButton.icon(
              onPressed: _saving || _uploadingField != null ? null : _submit,
              style: FilledButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 15),
              ),
              icon: _saving
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : const Icon(Icons.check_circle_outline_rounded),
              label: Text(
                _saving
                    ? 'Saving Admission...'
                    : 'Save Complete Admission Form',
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _docUploadRow({
    required String label,
    required String uploadedUrl,
    required bool uploading,
    required VoidCallback onTap,
  }) {
    final uploaded = uploadedUrl.isNotEmpty;
    return InkWell(
      onTap: uploading ? null : onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: uploaded
              ? const Color(0xFF059669).withValues(alpha: 0.08)
              : appSurfaceMuted,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: uploaded ? const Color(0xFF059669) : appCardBorder,
          ),
        ),
        child: Row(
          children: [
            Icon(
              uploaded
                  ? Icons.check_circle_rounded
                  : Icons.upload_file_rounded,
              color: uploaded ? const Color(0xFF059669) : appTextMuted,
              size: 19,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: GoogleFonts.plusJakartaSans(
                  color: appTextStrong,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            const SizedBox(width: 8),
            if (uploading)
              const SizedBox(
                width: 16,
                height: 16,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
            else
              AppStatusPill(
                label: uploaded ? 'UPLOADED' : 'UPLOAD',
                color: uploaded
                    ? const Color(0xFF059669)
                    : const Color(0xFF2563EB),
              ),
          ],
        ),
      ),
    );
  }
}
