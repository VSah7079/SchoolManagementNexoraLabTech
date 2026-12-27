import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
import '../widgets/nexora_brand.dart';

class SchoolBrandingScreen extends StatefulWidget {
  const SchoolBrandingScreen({super.key});

  @override
  State<SchoolBrandingScreen> createState() => _SchoolBrandingScreenState();
}

class _SchoolBrandingScreenState extends State<SchoolBrandingScreen> {
  static const _swatches = <(String, String)>[
    ('Sapphire', '#2563EB'),
    ('Indigo', '#4F46E5'),
    ('Emerald', '#059669'),
    ('Teal', '#0D9488'),
    ('Amber', '#D97706'),
    ('Crimson', '#DC2626'),
    ('Midnight', '#0F172A'),
  ];

  final _formKey = GlobalKey<FormState>();

  final _nameCtrl = TextEditingController();
  final _taglineCtrl = TextEditingController();
  final _establishedYearCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _websiteCtrl = TextEditingController();
  final _addressCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _stateCtrl = TextEditingController();
  final _pinCodeCtrl = TextEditingController();
  final _countryCtrl = TextEditingController(text: 'India');
  final _directorCtrl = TextEditingController();
  final _principalCtrl = TextEditingController();
  final _boardCtrl = TextEditingController();
  final _affiliationNoCtrl = TextEditingController();
  final _accreditationCtrl = TextEditingController();
  final _descriptionCtrl = TextEditingController();

  bool _loading = true;
  bool _saving = false;
  String? _uploadingField;
  String? _error;

  String _schoolCode = '';
  String _logoUrl = '';
  String _principalSigUrl = '';
  String _directorSigUrl = '';
  String _themeColorHex = '#2563EB';

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token ?? '';
  bool get _canManage => _user.isDirector;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    for (final c in [
      _nameCtrl,
      _taglineCtrl,
      _establishedYearCtrl,
      _emailCtrl,
      _phoneCtrl,
      _websiteCtrl,
      _addressCtrl,
      _cityCtrl,
      _stateCtrl,
      _pinCodeCtrl,
      _countryCtrl,
      _directorCtrl,
      _principalCtrl,
      _boardCtrl,
      _affiliationNoCtrl,
      _accreditationCtrl,
      _descriptionCtrl,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final profile = asMap(await ApiService.get('/school/profile', token: _token));
      if (!mounted) return;
      final settings = asMap(profile['settings']);
      setState(() {
        _schoolCode = profile['code']?.toString() ?? _user.schoolCode ?? '';
        _logoUrl =
            profile['logo']?.toString().isNotEmpty == true
                ? profile['logo'].toString()
                : settings['logoUrl']?.toString() ?? '';
        _principalSigUrl = profile['principalSignatureUrl']?.toString() ?? '';
        _directorSigUrl = profile['directorSignatureUrl']?.toString() ?? '';
        final rawTheme = settings['themeColor']?.toString() ?? '#2563EB';
        _themeColorHex = rawTheme.startsWith('#') ? rawTheme : '#2563EB';

        _nameCtrl.text = profile['name']?.toString() ?? _user.schoolName ?? '';
        _taglineCtrl.text =
            profile['tagline']?.toString().isNotEmpty == true
                ? profile['tagline'].toString()
                : settings['tagline']?.toString() ?? '';
        _establishedYearCtrl.text =
            profile['establishedYear']?.toString() ?? '';
        _emailCtrl.text = profile['email']?.toString() ?? '';
        _phoneCtrl.text = profile['phone']?.toString() ?? '';
        _websiteCtrl.text = profile['website']?.toString() ?? '';
        _addressCtrl.text = profile['address']?.toString() ?? '';
        _cityCtrl.text = profile['city']?.toString() ?? '';
        _stateCtrl.text = profile['state']?.toString() ?? '';
        _pinCodeCtrl.text = profile['pinCode']?.toString() ?? '';
        _countryCtrl.text =
            profile['country']?.toString().isNotEmpty == true
                ? profile['country'].toString()
                : 'India';
        _directorCtrl.text = profile['directorName']?.toString() ?? '';
        _principalCtrl.text = profile['principalName']?.toString() ?? '';
        _boardCtrl.text = profile['affiliationBoard']?.toString() ?? '';
        _affiliationNoCtrl.text = profile['affiliationNo']?.toString() ?? '';
        _accreditationCtrl.text = profile['accreditation']?.toString() ?? '';
        _descriptionCtrl.text = profile['description']?.toString() ?? '';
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
        _error = 'Unable to load school branding: $error';
        _loading = false;
      });
    }
  }

  Future<void> _pickAndUploadImage(String field) async {
    final result = await FilePicker.pickFile(
      type: FileType.custom,
      allowedExtensions: ['png', 'jpg', 'jpeg', 'webp'],
    );
    if (result == null) return;

    final bytes = await result.readAsBytes();
    if (bytes.length > 2 * 1024 * 1024) {
      if (mounted) {
        _showMessage('Please choose an image under 2 MB.');
      }
      return;
    }

    setState(() => _uploadingField = field);
    try {
      final uploaded = await ApiService.uploadFileBytes(
        token: _token,
        bytes: bytes,
        filename: result.name,
      );
      final url =
          uploaded['url']?.toString() ?? uploaded['fullUrl']?.toString() ?? '';
      if (url.isEmpty) {
        throw const ApiException('Server did not return an uploaded image URL.');
      }
      if (!mounted) return;
      setState(() {
        if (field == 'logo') {
          _logoUrl = url;
        } else if (field == 'principalSig') {
          _principalSigUrl = url;
        } else if (field == 'directorSig') {
          _directorSigUrl = url;
        }
      });
      _showMessage('Image uploaded cleanly. Tap Save & Sync to publish.');
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not upload image: $error');
    } finally {
      if (mounted) setState(() => _uploadingField = null);
    }
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);
    try {
      final parsedYear = int.tryParse(_establishedYearCtrl.text.trim());
      final body = <String, dynamic>{
        'name': _nameCtrl.text.trim(),
        'tagline': _taglineCtrl.text.trim(),
        'email': _emailCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim(),
        'website': _websiteCtrl.text.trim(),
        'address': _addressCtrl.text.trim(),
        'city': _cityCtrl.text.trim(),
        'state': _stateCtrl.text.trim(),
        'pinCode': _pinCodeCtrl.text.trim(),
        'country': _countryCtrl.text.trim(),
        'directorName': _directorCtrl.text.trim(),
        'principalName': _principalCtrl.text.trim(),
        'affiliationBoard': _boardCtrl.text.trim(),
        'affiliationNo': _affiliationNoCtrl.text.trim(),
        'accreditation': _accreditationCtrl.text.trim(),
        'description': _descriptionCtrl.text.trim(),
        'logo': _logoUrl,
        'principalSignatureUrl': _principalSigUrl,
        'directorSignatureUrl': _directorSigUrl,
        if (parsedYear != null && parsedYear > 1800)
          'establishedYear': parsedYear,
        'settings': {
          'themeColor': _themeColorHex,
          'logoUrl': _logoUrl,
          'customName': _nameCtrl.text.trim(),
          'tagline': _taglineCtrl.text.trim(),
        },
      };
      final updated = asMap(
        await ApiService.put('/school/profile', token: _token, body: body),
      );
      await AuthService().updateSchoolBranding(updated);
      if (!mounted) return;
      _showMessage(
        'School logo, address & branding synced across all panels!',
      );
      Navigator.pop(context, true);
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Unable to save branding: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  String get _previewAddress {
    final parts = <String>[
      _addressCtrl.text.trim(),
      _cityCtrl.text.trim(),
      [
        _stateCtrl.text.trim(),
        _pinCodeCtrl.text.trim(),
      ].where((s) => s.isNotEmpty).join(' - '),
    ].where((s) => s.isNotEmpty).toList();
    return parts.join(', ');
  }

  @override
  Widget build(BuildContext context) {
    if (!_canManage) {
      return Scaffold(
        appBar: AppBar(title: const Text('School branding')),
        body: const Padding(
          padding: EdgeInsets.all(24),
          child: Center(
            child: AppEmptyCard(
              icon: Icons.lock_outline_rounded,
              message:
                  'Only the school Director or Principal can customize school branding.',
            ),
          ),
        ),
      );
    }

    final accent = parseBrandColor(_themeColorHex);

    return Scaffold(
      appBar: AppBar(
        title: const Text('School Branding & Setup'),
        actions: [
          if (!_loading)
            TextButton.icon(
              onPressed: _saving ? null : _save,
              icon: const Icon(Icons.check_circle_outline_rounded, size: 18),
              label: Text(_saving ? 'Saving' : 'Save'),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : Form(
              key: _formKey,
              child: ListView(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 36),
                children: [
                  _buildLivePreviewCard(accent),
                  const SizedBox(height: 16),
                  _buildLogoAndThemeCard(accent),
                  const SizedBox(height: 16),
                  _buildIdentityCard(),
                  const SizedBox(height: 16),
                  _buildAddressContactCard(),
                  const SizedBox(height: 16),
                  _buildLeadershipAffiliationCard(),
                  const SizedBox(height: 22),
                  FilledButton.icon(
                    onPressed: _saving ? null : _save,
                    style: FilledButton.styleFrom(
                      backgroundColor: accent,
                      padding: const EdgeInsets.symmetric(vertical: 15),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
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
                        : const Icon(Icons.sync_rounded),
                    label: Text(
                      _saving
                          ? 'Syncing across portals...'
                          : 'Save & Sync Across All Panels',
                      style: GoogleFonts.outfit(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildLivePreviewCard(Color accent) {
    final displayName = _nameCtrl.text.trim().isEmpty
        ? 'Your School Name'
        : _nameCtrl.text.trim();
    final displayTagline = _taglineCtrl.text.trim();
    final displayAddress = _previewAddress.isEmpty
        ? 'Campus address will appear across all portals & PDFs'
        : _previewAddress;
    final boardShort = _boardCtrl.text.trim().split('(').first.trim();

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [const Color(0xFF070D1D), const Color(0xFF102452), accent],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(22),
        boxShadow: [
          BoxShadow(
            color: accent.withValues(alpha: 0.22),
            blurRadius: 18,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  'LIVE MULTI-PANEL PREVIEW',
                  style: GoogleFonts.outfit(
                    color: const Color(0xFFA5F3FC),
                    fontSize: 9,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 0.8,
                  ),
                ),
              ),
              const Spacer(),
              if (_schoolCode.isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.14),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    'Code: $_schoolCode',
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              SchoolBrandLogo(
                logoUrl: _logoUrl,
                schoolName: displayName,
                size: 56,
                accentColor: accent,
                borderRadius: 15,
              ),
              const SizedBox(width: 13),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      displayName,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.outfit(
                        color: Colors.white,
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        height: 1.15,
                      ),
                    ),
                    if (displayTagline.isNotEmpty) ...[
                      const SizedBox(height: 2),
                      Text(
                        displayTagline,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.plusJakartaSans(
                          color: const Color(0xFFBAE6FD),
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Icon(
                Icons.location_on_outlined,
                size: 14,
                color: Colors.white.withValues(alpha: 0.8),
              ),
              const SizedBox(width: 5),
              Expanded(
                child: Text(
                  displayAddress,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.plusJakartaSans(
                    color: Colors.white.withValues(alpha: 0.88),
                    fontSize: 11.5,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
          ),
          if (boardShort.isNotEmpty || _phoneCtrl.text.trim().isNotEmpty) ...[
            const SizedBox(height: 8),
            Text(
              [
                if (boardShort.isNotEmpty) boardShort,
                if (_affiliationNoCtrl.text.trim().isNotEmpty)
                  'Aff. ${_affiliationNoCtrl.text.trim()}',
                if (_phoneCtrl.text.trim().isNotEmpty)
                  _phoneCtrl.text.trim(),
              ].join(' • '),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: GoogleFonts.outfit(
                color: Colors.white.withValues(alpha: 0.78),
                fontSize: 10.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildLogoAndThemeCard(Color accent) {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const AppSectionHeading(
            title: 'Logo & Brand Theme',
            subtitle: 'Shown across Director, Principal, Teacher, Student & Parent panels',
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              SchoolBrandLogo(
                logoUrl: _logoUrl,
                schoolName: _nameCtrl.text.trim().isEmpty
                    ? 'School'
                    : _nameCtrl.text.trim(),
                size: 68,
                accentColor: accent,
                borderRadius: 18,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      _logoUrl.isEmpty
                          ? 'No custom logo uploaded yet'
                          : 'School crest logo active',
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 13.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      children: [
                        OutlinedButton.icon(
                          onPressed: _uploadingField != null
                              ? null
                              : () => _pickAndUploadImage('logo'),
                          icon: Icon(
                            _uploadingField == 'logo'
                                ? Icons.hourglass_top_rounded
                                : Icons.upload_rounded,
                            size: 16,
                          ),
                          label: Text(
                            _uploadingField == 'logo'
                                ? 'Uploading...'
                                : _logoUrl.isEmpty
                                ? 'Upload Logo'
                                : 'Change Logo',
                          ),
                        ),
                        if (_logoUrl.isNotEmpty)
                          TextButton(
                            onPressed: () => setState(() => _logoUrl = ''),
                            child: const Text(
                              'Remove',
                              style: TextStyle(color: Color(0xFFDC2626)),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            'Brand Accent Color',
            style: GoogleFonts.outfit(
              color: appTextStrong,
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: _swatches.map((swatch) {
              final swatchColor = parseBrandColor(swatch.$2);
              final selected =
                  _themeColorHex.toUpperCase() == swatch.$2.toUpperCase();
              return GestureDetector(
                onTap: () => setState(() => _themeColorHex = swatch.$2),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: swatchColor,
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: selected ? appTextStrong : Colors.white,
                          width: selected ? 3 : 2,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: swatchColor.withValues(alpha: 0.25),
                            blurRadius: 6,
                          ),
                        ],
                      ),
                      child: selected
                          ? const Icon(
                              Icons.check_rounded,
                              color: Colors.white,
                              size: 17,
                            )
                          : null,
                    ),
                    const SizedBox(height: 3),
                    Text(
                      swatch.$1,
                      style: GoogleFonts.outfit(
                        fontSize: 9.5,
                        fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
                        color: selected ? appTextStrong : appTextMuted,
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildIdentityCard() {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const AppSectionHeading(
            title: 'School Identity',
            subtitle: 'Official institution name, motto & foundation year',
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _nameCtrl,
            onChanged: (_) => setState(() {}),
            decoration: const InputDecoration(
              labelText: 'School Name *',
              prefixIcon: Icon(Icons.account_balance_outlined),
            ),
            validator: (v) =>
                v == null || v.trim().isEmpty ? 'School name is required' : null,
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _taglineCtrl,
            onChanged: (_) => setState(() {}),
            decoration: const InputDecoration(
              labelText: 'Tagline / School Motto',
              hintText: 'e.g. Empowering Excellence Since 2010',
              prefixIcon: Icon(Icons.format_quote_outlined),
            ),
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _establishedYearCtrl,
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(
              labelText: 'Established Year',
              hintText: 'e.g. 2010',
              prefixIcon: Icon(Icons.calendar_today_outlined),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAddressContactCard() {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const AppSectionHeading(
            title: 'Campus Address & Contact',
            subtitle: 'Displayed on headers, student ID cards, receipts & notices',
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _addressCtrl,
            onChanged: (_) => setState(() {}),
            maxLines: 2,
            decoration: const InputDecoration(
              labelText: 'Street / Campus Address *',
              prefixIcon: Icon(Icons.location_on_outlined),
            ),
            validator: (v) =>
                v == null || v.trim().isEmpty ? 'Address is required' : null,
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _cityCtrl,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(labelText: 'City'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: TextFormField(
                  controller: _stateCtrl,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(labelText: 'State'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _pinCodeCtrl,
                  keyboardType: TextInputType.number,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(labelText: 'PIN Code'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: TextFormField(
                  controller: _countryCtrl,
                  decoration: const InputDecoration(labelText: 'Country'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _phoneCtrl,
            keyboardType: TextInputType.phone,
            onChanged: (_) => setState(() {}),
            decoration: const InputDecoration(
              labelText: 'Official Phone / Helpline *',
              prefixIcon: Icon(Icons.phone_outlined),
            ),
            validator: (v) =>
                v == null || v.trim().isEmpty ? 'Phone number is required' : null,
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _emailCtrl,
            keyboardType: TextInputType.emailAddress,
            decoration: const InputDecoration(
              labelText: 'Official Email *',
              prefixIcon: Icon(Icons.email_outlined),
            ),
            validator: (v) =>
                v == null || v.trim().isEmpty ? 'Email is required' : null,
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _websiteCtrl,
            keyboardType: TextInputType.url,
            decoration: const InputDecoration(
              labelText: 'Website URL',
              hintText: 'https://yourschool.edu.in',
              prefixIcon: Icon(Icons.language_outlined),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLeadershipAffiliationCard() {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const AppSectionHeading(
            title: 'Leadership, Affiliation & Signatures',
            subtitle: 'Printed on Report Cards, Transfer Certificates & Receipts',
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _directorCtrl,
            decoration: const InputDecoration(
              labelText: 'Director / Chairperson Name',
              prefixIcon: Icon(Icons.person_outline_rounded),
            ),
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _principalCtrl,
            decoration: const InputDecoration(
              labelText: 'Principal Name',
              prefixIcon: Icon(Icons.badge_outlined),
            ),
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _boardCtrl,
            onChanged: (_) => setState(() {}),
            decoration: const InputDecoration(
              labelText: 'Affiliation Board (CBSE / ICSE / State)',
              prefixIcon: Icon(Icons.verified_outlined),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _affiliationNoCtrl,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(labelText: 'Affiliation No.'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: TextFormField(
                  controller: _accreditationCtrl,
                  decoration: const InputDecoration(labelText: 'Accreditation'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextFormField(
            controller: _descriptionCtrl,
            maxLines: 3,
            decoration: const InputDecoration(
              labelText: 'About School',
              alignLabelWithHint: true,
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: _buildSignatureTile(
                  label: 'Principal Signature',
                  url: _principalSigUrl,
                  field: 'principalSig',
                  onClear: () => setState(() => _principalSigUrl = ''),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _buildSignatureTile(
                  label: 'Director Signature',
                  url: _directorSigUrl,
                  field: 'directorSig',
                  onClear: () => setState(() => _directorSigUrl = ''),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSignatureTile({
    required String label,
    required String url,
    required String field,
    required VoidCallback onClear,
  }) {
    final busy = _uploadingField == field;
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: appSurfaceMuted,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: appCardBorder),
      ),
      child: Column(
        children: [
          Text(
            label,
            style: GoogleFonts.outfit(
              color: appTextStrong,
              fontSize: 11,
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 8),
          Container(
            height: 44,
            width: double.infinity,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: appCardBorder),
            ),
            child: url.isNotEmpty
                ? SchoolBrandLogo(
                    logoUrl: url,
                    schoolName: 'Sig',
                    size: 40,
                    borderRadius: 6,
                  )
                : Text(
                    'Not uploaded',
                    style: GoogleFonts.outfit(
                      color: appTextFaint,
                      fontSize: 10.5,
                    ),
                  ),
          ),
          const SizedBox(height: 6),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              TextButton(
                onPressed: _uploadingField != null
                    ? null
                    : () => _pickAndUploadImage(field),
                child: Text(busy ? 'Uploading...' : (url.isEmpty ? 'Upload' : 'Change')),
              ),
              if (url.isNotEmpty)
                IconButton(
                  iconSize: 16,
                  onPressed: onClear,
                  icon: const Icon(Icons.close_rounded, color: Color(0xFFDC2626)),
                ),
            ],
          ),
        ],
      ),
    );
  }
}
