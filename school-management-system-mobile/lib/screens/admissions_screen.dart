import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
import 'admission_form_screen.dart';

class AdmissionsScreen extends StatefulWidget {
  const AdmissionsScreen({super.key});

  @override
  State<AdmissionsScreen> createState() => _AdmissionsScreenState();
}

class _AdmissionsScreenState extends State<AdmissionsScreen> {
  static const _stages = [
    'ENQUIRY',
    'APPLICATION',
    'VERIFIED',
    'APPROVED',
    'CONFIRMED',
    'REJECTED',
  ];

  final TextEditingController _searchController = TextEditingController();
  bool _loading = true;
  bool _saving = false;
  String? _error;
  String _search = '';
  String _stageFilter = 'ALL';
  List<Map<String, dynamic>> _admissions = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canManage => _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await ApiService.get('/admissions', token: _token);
      if (!mounted) return;
      setState(() {
        _admissions = asList(response);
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
        _error = 'Unable to load admission enquiries: $error';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> get _visibleAdmissions {
    final term = _search.trim().toLowerCase();
    return _admissions.where((admission) {
      final status = (admission['status'] ?? 'ENQUIRY')
          .toString()
          .toUpperCase();
      if (_stageFilter != 'ALL' && status != _stageFilter) return false;
      if (term.isEmpty) return true;
      return [
        admission['studentName'],
        admission['parentName'],
        admission['phone'],
        admission['applicationNumber'],
        admission['interestedClass'],
        status,
      ].join(' ').toLowerCase().contains(term);
    }).toList();
  }

  Future<Map<String, String>?> _showFieldsDialog({
    required String title,
    required List<_AdmissionField> fields,
    required String submitLabel,
  }) async {
    final controllers = {
      for (final field in fields)
        field.key: TextEditingController(text: field.initial),
    };
    final result = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(title),
        content: SizedBox(
          width: 420,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: fields
                  .map(
                    (field) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: TextField(
                        controller: controllers[field.key],
                        keyboardType: field.keyboardType,
                        textCapitalization: field.textCapitalization,
                        decoration: InputDecoration(labelText: field.label),
                      ),
                    ),
                  )
                  .toList(),
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              final values = <String, String>{};
              for (final field in fields) {
                final value = controllers[field.key]!.text.trim();
                if (value.isEmpty) return;
                values[field.key] = value;
              }
              Navigator.pop(context, values);
            },
            child: Text(submitLabel),
          ),
        ],
      ),
    );
    for (final controller in controllers.values) {
      controller.dispose();
    }
    return result;
  }

  Future<void> _createEnquiry() async {
    final created = await Navigator.of(context).push<bool>(
      MaterialPageRoute<bool>(builder: (_) => const AdmissionFormScreen()),
    );
    if (created == true && mounted) {
      _showMessage('Complete admission application saved.');
      await _load();
    }
  }

  Future<void> _updateStage(
    Map<String, dynamic> admission,
    String status,
  ) async {
    final id = admission['_id']?.toString() ?? '';
    if (id.isEmpty) {
      _showMessage('This admission record has no ID and cannot be updated.');
      return;
    }
    await _runMutation(
      () => ApiService.patch(
        '/admissions/$id/status',
        token: _token,
        body: {'status': status},
      ),
      successMessage: 'Admission stage updated to ${_label(status)}.',
    );
  }

  Future<void> _convertToStudent(Map<String, dynamic> admission) async {
    final id = admission['_id']?.toString() ?? '';
    if (id.isEmpty) {
      _showMessage('This admission record has no ID and cannot be converted.');
      return;
    }

    final existingDob = DateTime.tryParse(
      admission['dateOfBirth']?.toString() ?? '',
    );
    final existingGender = (admission['gender']?.toString() ?? 'OTHER')
        .toUpperCase();

    final values = await _showFieldsDialog(
      title: 'Complete student registration',
      submitLabel: 'Register student',
      fields: [
        const _AdmissionField(
          'section',
          'Section',
          textCapitalization: TextCapitalization.characters,
        ),
        _AdmissionField(
          'gender',
          'Gender (MALE / FEMALE / OTHER)',
          initial: const ['MALE', 'FEMALE', 'OTHER'].contains(existingGender)
              ? existingGender
              : 'OTHER',
        ),
        _AdmissionField(
          'dateOfBirth',
          'Date of birth (YYYY-MM-DD)',
          initial: DateFormat('yyyy-MM-dd').format(
            existingDob ??
                DateTime(DateTime.now().year - 10, DateTime.now().month, 1),
          ),
          keyboardType: TextInputType.datetime,
        ),
        _AdmissionField(
          'motherName',
          'Mother / guardian name',
          initial: admission['motherName']?.toString() ?? '',
          textCapitalization: TextCapitalization.words,
        ),
      ],
    );
    if (values == null) return;

    final gender = values['gender']?.toUpperCase();
    if (!const ['MALE', 'FEMALE', 'OTHER'].contains(gender)) {
      _showMessage('Gender must be MALE, FEMALE, or OTHER.');
      return;
    }
    final dateOfBirth = DateTime.tryParse(values['dateOfBirth'] ?? '');
    if (dateOfBirth == null) {
      _showMessage('Enter the date of birth as YYYY-MM-DD.');
      return;
    }

    values['gender'] = gender!;
    values['dateOfBirth'] = dateOfBirth.toIso8601String();
    await _runMutation(
      () => ApiService.post(
        '/admissions/$id/convert',
        token: _token,
        body: values,
      ),
      successMessage: 'Student registered from the admission enquiry.',
    );
  }

  Future<void> _runMutation(
    Future<dynamic> Function() action, {
    required String successMessage,
  }) async {
    if (!mounted) return;
    setState(() => _saving = true);
    try {
      await action();
      if (!mounted) return;
      _showMessage(successMessage);
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Unable to save admission changes: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  String _label(String value) => value
      .toLowerCase()
      .replaceAll('_', ' ')
      .split(' ')
      .map((word) {
        if (word.isEmpty) return word;
        return '${word[0].toUpperCase()}${word.substring(1)}';
      })
      .join(' ');

  Color _statusColor(String status) => switch (status.toUpperCase()) {
    'APPROVED' || 'CONFIRMED' => const Color(0xFF059669),
    'REJECTED' => const Color(0xFFDC2626),
    'VERIFIED' => const Color(0xFF2563EB),
    _ => const Color(0xFFD97706),
  };

  @override
  Widget build(BuildContext context) {
    final admissions = _visibleAdmissions;
    final confirmedCount = _admissions
        .where((e) => (e['status'] ?? '').toString().toUpperCase() == 'CONFIRMED')
        .length;
    final openCount = _admissions
        .where((e) {
          final s = (e['status'] ?? '').toString().toUpperCase();
          return s != 'CONFIRMED' && s != 'REJECTED';
        })
        .length;

    return Scaffold(
      appBar: AppBar(title: const Text('Admissions CRM')),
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
                      icon: Icons.how_to_reg_rounded,
                      title: 'Admissions Pipeline',
                      subtitle:
                          'Track walk-in enquiries, document verification, and student conversion.',
                      accent: const Color(0xFF0D9488),
                      pills: [
                        AppBannerPill(
                          icon: Icons.layers_rounded,
                          label: '${_admissions.length} Total',
                        ),
                        AppBannerPill(
                          icon: Icons.pending_actions_rounded,
                          label: '$openCount Active',
                        ),
                        AppBannerPill(
                          icon: Icons.verified_rounded,
                          label: '$confirmedCount Enrolled',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppFilterChipBar<String>(
                      selected: _stageFilter,
                      accent: const Color(0xFF0D9488),
                      onSelected: (value) =>
                          setState(() => _stageFilter = value),
                      items: [
                        (value: 'ALL', label: 'All (${_admissions.length})'),
                        for (final stage in _stages)
                          (value: stage, label: _label(stage)),
                      ],
                    ),
                    const SizedBox(height: 10),
                    AppSearchField(
                      controller: _searchController,
                      hintText: 'Search student, parent, phone, or class',
                      onChanged: (value) => setState(() => _search = value),
                      onClear: _search.isEmpty
                          ? null
                          : () {
                              _searchController.clear();
                              setState(() => _search = '');
                            },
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
            else if (admissions.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: Icons.how_to_reg_outlined,
                    message: _search.isEmpty && _stageFilter == 'ALL'
                        ? 'No admission enquiries recorded yet.'
                        : 'No enquiries match your current filter.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: admissions.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) =>
                      _buildAdmissionCard(admissions[index]),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: _canManage
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createEnquiry,
              icon: const Icon(Icons.person_add_alt_1_rounded),
              label: Text(_saving ? 'Saving...' : 'New enquiry'),
            )
          : null,
    );
  }

  Widget _buildAdmissionCard(Map<String, dynamic> admission) {
    final status = admission['status']?.toString().toUpperCase() ?? 'ENQUIRY';
    final statusColor = _statusColor(status);
    final id = admission['_id']?.toString() ?? '';
    final canConvert = _canManage && id.isNotEmpty && status == 'APPROVED';
    final createdAt = DateTime.tryParse(
      admission['createdAt']?.toString() ?? '',
    );
    final studentName = admission['studentName']?.toString() ?? 'Student enquiry';
    final appNumber = admission['applicationNumber']?.toString();
    final interestedClass = admission['interestedClass']?.toString();
    final photoUrl = ApiService.resolveUrl(
      admission['studentPhotoUrl']?.toString(),
    );
    final aadharNo = admission['aadharNumber']?.toString() ?? '';
    final guardianAadharNo = admission['guardianAadharNumber']?.toString() ?? '';
    final hasDocs =
        aadharNo.isNotEmpty ||
        guardianAadharNo.isNotEmpty ||
        (admission['studentAadharUrl']?.toString().isNotEmpty == true) ||
        (admission['guardianAadharUrl']?.toString().isNotEmpty == true);

    return AppCard(
      padding: const EdgeInsets.all(15),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                clipBehavior: Clip.antiAlias,
                alignment: Alignment.center,
                child: photoUrl.isNotEmpty
                    ? Image.network(
                        photoUrl,
                        fit: BoxFit.cover,
                        width: 44,
                        height: 44,
                        errorBuilder: (_, _, _) => Text(
                          initialOf(studentName),
                          style: GoogleFonts.outfit(
                            color: statusColor,
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      )
                    : Text(
                        initialOf(studentName),
                        style: GoogleFonts.outfit(
                          color: statusColor,
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
              ),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      studentName,
                      maxLines: 1,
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
                        if (appNumber != null && appNumber.isNotEmpty) appNumber,
                        if (interestedClass != null && interestedClass.isNotEmpty)
                          'Class $interestedClass',
                        if (createdAt != null)
                          DateFormat('d MMM yyyy').format(createdAt),
                      ].join(' • '),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.plusJakartaSans(
                        color: appTextFaint,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              AppStatusPill(label: _label(status), color: statusColor),
            ],
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
            decoration: BoxDecoration(
              color: appSurfaceMuted,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: appCardBorder),
            ),
            child: Row(
              children: [
                Icon(
                  Icons.family_restroom_rounded,
                  size: 16,
                  color: appTextMuted,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    '${admission['guardianName'] ?? admission['parentName'] ?? 'Parent / guardian'}  •  ${admission['phone'] ?? 'No phone'}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextMuted,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                if (hasDocs) ...[
                  const SizedBox(width: 8),
                  const AppStatusPill(
                    label: 'KYC / AADHAR',
                    color: Color(0xFF059669),
                  ),
                ],
              ],
            ),
          ),
          if (_canManage) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                OutlinedButton.icon(
                  onPressed: _saving || id.isEmpty
                      ? null
                      : () => _showStageMenu(admission),
                  icon: const Icon(Icons.timeline_rounded, size: 16),
                  label: const Text('Update stage'),
                ),
                if (canConvert)
                  FilledButton.tonalIcon(
                    onPressed: _saving
                        ? null
                        : () => _convertToStudent(admission),
                    icon: const Icon(Icons.person_add_alt_1_rounded, size: 16),
                    label: const Text('Register student'),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Future<void> _showStageMenu(Map<String, dynamic> admission) async {
    final status = admission['status']?.toString().toUpperCase() ?? 'ENQUIRY';
    final selected = await showModalBottomSheet<String>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.sizeOf(context).height * 0.78,
          ),
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Update admission stage',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  'Choose the latest progress for ${admission['studentName'] ?? 'student'}',
                  style: GoogleFonts.plusJakartaSans(
                    color: appTextMuted,
                    fontSize: 12,
                  ),
                ),
                const SizedBox(height: 10),
                ..._stages
                    .where((stage) => stage != status)
                    .map((stage) {
                      final color = _statusColor(stage);
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 7),
                        child: Material(
                          color: appSurface,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                            side: BorderSide(color: appCardBorder),
                          ),
                          child: InkWell(
                            onTap: () => Navigator.pop(context, stage),
                            borderRadius: BorderRadius.circular(14),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 13,
                                vertical: 11,
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 30,
                                    height: 30,
                                    decoration: BoxDecoration(
                                      color: color.withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(9),
                                    ),
                                    child: Icon(
                                      Icons.circle,
                                      color: color,
                                      size: 11,
                                    ),
                                  ),
                                  const SizedBox(width: 11),
                                  Expanded(
                                    child: Text(
                                      _label(stage),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: GoogleFonts.outfit(
                                        color: appTextStrong,
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ),
                                  Icon(
                                    Icons.chevron_right_rounded,
                                    color: appTextFaint,
                                    size: 18,
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
              ],
            ),
          ),
        ),
      ),
    );
    if (selected != null && mounted) {
      await _updateStage(admission, selected);
    }
  }
}

class _AdmissionField {
  final String key;
  final String label;
  final String initial;
  final TextInputType keyboardType;
  final TextCapitalization textCapitalization;

  const _AdmissionField(
    this.key,
    this.label, {
    this.initial = '',
    this.keyboardType = TextInputType.text,
    this.textCapitalization = TextCapitalization.none,
  });
}
