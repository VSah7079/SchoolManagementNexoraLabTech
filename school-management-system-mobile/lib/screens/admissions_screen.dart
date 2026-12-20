import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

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

  bool _loading = true;
  bool _saving = false;
  String? _error;
  String _search = '';
  List<Map<String, dynamic>> _admissions = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canManage => _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';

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
      final response = await ApiService.get('/admissions', token: _token);
      if (!mounted) return;
      setState(() {
        _admissions = _asList(response);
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

  List<Map<String, dynamic>> _asList(dynamic value) {
    if (value is! List) return [];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
  }

  List<Map<String, dynamic>> get _visibleAdmissions {
    final term = _search.trim().toLowerCase();
    if (term.isEmpty) return _admissions;
    return _admissions.where((admission) {
      return [
        admission['studentName'],
        admission['parentName'],
        admission['phone'],
        admission['applicationNumber'],
        admission['interestedClass'],
        admission['status'],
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
                if (value.isNotEmpty) values[field.key] = value;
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
    final values = await _showFieldsDialog(
      title: 'New admission enquiry',
      submitLabel: 'Save enquiry',
      fields: const [
        _AdmissionField(
          'studentName',
          'Student name',
          textCapitalization: TextCapitalization.words,
        ),
        _AdmissionField(
          'parentName',
          'Parent / guardian name',
          textCapitalization: TextCapitalization.words,
        ),
        _AdmissionField(
          'phone',
          'Contact phone',
          keyboardType: TextInputType.phone,
        ),
        _AdmissionField(
          'interestedClass',
          'Interested class',
          textCapitalization: TextCapitalization.words,
        ),
      ],
    );
    if (values == null) return;

    await _runMutation(
      () => ApiService.post('/admissions', token: _token, body: values),
      successMessage: 'Admission enquiry saved.',
    );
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

    final values = await _showFieldsDialog(
      title: 'Complete student registration',
      submitLabel: 'Register student',
      fields: [
        _AdmissionField(
          'section',
          'Section',
          textCapitalization: TextCapitalization.characters,
        ),
        const _AdmissionField(
          'gender',
          'Gender (MALE / FEMALE / OTHER)',
          initial: 'OTHER',
        ),
        _AdmissionField(
          'dateOfBirth',
          'Date of birth (YYYY-MM-DD)',
          initial: DateFormat(
            'yyyy-MM-dd',
          ).format(DateTime(DateTime.now().year - 10, DateTime.now().month, 1)),
          keyboardType: TextInputType.datetime,
        ),
        _AdmissionField(
          'motherName',
          'Mother / guardian name',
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
    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Admissions'),
            Text(
              'Enquiries and application stages',
              style: TextStyle(fontSize: 11, color: Color(0xFF718096)),
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
            child: TextField(
              onChanged: (value) => setState(() => _search = value),
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.search_rounded),
                hintText: 'Search student, parent, phone or class',
              ),
            ),
          ),
          Expanded(child: _buildBody(admissions)),
        ],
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

  Widget _buildBody(List<Map<String, dynamic>> admissions) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.cloud_off_outlined, size: 40),
              const SizedBox(height: 12),
              Text(_error!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: _load,
                icon: const Icon(Icons.refresh_rounded),
                label: const Text('Try again'),
              ),
            ],
          ),
        ),
      );
    }
    if (admissions.isEmpty) {
      return RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(28),
          children: [
            const SizedBox(height: 90),
            Icon(
              Icons.how_to_reg_outlined,
              size: 54,
              color: Theme.of(context).colorScheme.primary,
            ),
            const SizedBox(height: 12),
            Text(
              _search.isEmpty
                  ? 'No admission enquiries yet.'
                  : 'No matching enquiries.',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 6),
            const Text(
              'New family enquiries will appear here.',
              textAlign: TextAlign.center,
            ),
          ],
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(12, 0, 12, 88),
        itemCount: admissions.length,
        itemBuilder: (context, index) => _buildAdmissionCard(admissions[index]),
      ),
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

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(14, 14, 8, 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    admission['studentName']?.toString() ?? 'Student enquiry',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: statusColor.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    _label(status),
                    style: TextStyle(
                      color: statusColor,
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              [
                if (admission['applicationNumber'] != null)
                  admission['applicationNumber'].toString(),
                if (admission['interestedClass'] != null)
                  'Interested in ${admission['interestedClass']}',
                if (createdAt != null)
                  DateFormat('d MMM yyyy').format(createdAt),
              ].join(' • '),
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 6),
            Text(
              '${admission['parentName'] ?? 'Parent/guardian'} • ${admission['phone'] ?? 'No phone'}',
              style: Theme.of(context).textTheme.bodyMedium,
            ),
            if (_canManage) ...[
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 4,
                children: [
                  OutlinedButton.icon(
                    onPressed: _saving || id.isEmpty
                        ? null
                        : () => _showStageMenu(admission),
                    icon: const Icon(Icons.timeline_rounded, size: 17),
                    label: const Text('Update stage'),
                  ),
                  if (canConvert)
                    FilledButton.tonalIcon(
                      onPressed: _saving
                          ? null
                          : () => _convertToStudent(admission),
                      icon: const Icon(
                        Icons.person_add_alt_1_rounded,
                        size: 17,
                      ),
                      label: const Text('Register student'),
                    ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }

  Future<void> _showStageMenu(Map<String, dynamic> admission) async {
    final status = admission['status']?.toString().toUpperCase() ?? 'ENQUIRY';
    final selected = await showModalBottomSheet<String>(
      context: context,
      showDragHandle: true,
      builder: (context) => SafeArea(
        child: ListView(
          shrinkWrap: true,
          children: [
            const ListTile(
              title: Text('Update application stage'),
              subtitle: Text('Choose the latest admission progress'),
            ),
            ..._stages
                .where((stage) => stage != status)
                .map(
                  (stage) => ListTile(
                    leading: Icon(
                      Icons.circle,
                      color: _statusColor(stage),
                      size: 14,
                    ),
                    title: Text(_label(stage)),
                    onTap: () => Navigator.pop(context, stage),
                  ),
                ),
          ],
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
