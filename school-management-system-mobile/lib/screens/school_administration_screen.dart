import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class SchoolAdministrationScreen extends StatefulWidget {
  const SchoolAdministrationScreen({super.key});

  @override
  State<SchoolAdministrationScreen> createState() =>
      _SchoolAdministrationScreenState();
}

class _SchoolAdministrationScreenState
    extends State<SchoolAdministrationScreen> {
  static const _sections = [
    'School profile',
    'Classes',
    'Sections',
    'Subjects',
    'Academic years',
  ];

  int _selectedSection = 0;
  bool _loading = true;
  bool _saving = false;
  String? _error;
  Map<String, dynamic> _profile = {};
  List<Map<String, dynamic>> _records = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canManage => _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';

  @override
  void initState() {
    super.initState();
    _load();
  }

  String get _path => switch (_selectedSection) {
    0 => '/school/profile',
    1 => '/school/classes',
    2 => '/school/sections',
    3 => '/school/subjects',
    _ => '/school/academic-years',
  };

  IconData get _sectionIcon => switch (_selectedSection) {
    0 => Icons.account_balance_rounded,
    1 => Icons.class_rounded,
    2 => Icons.meeting_room_rounded,
    3 => Icons.menu_book_rounded,
    _ => Icons.event_available_rounded,
  };

  Color get _sectionAccent => switch (_selectedSection) {
    0 => const Color(0xFF2563EB),
    1 => const Color(0xFF0D9488),
    2 => const Color(0xFF7C3AED),
    3 => const Color(0xFFD97706),
    _ => const Color(0xFF059669),
  };

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await ApiService.get(_path, token: _token);
      if (!mounted) return;
      setState(() {
        if (_selectedSection == 0) {
          _profile = asMap(response);
          _records = [];
        } else {
          _records = asList(response);
        }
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
        _error = 'Unable to load ${_sections[_selectedSection]}: $error';
        _loading = false;
      });
    }
  }

  Future<Map<String, String>?> _showForm({
    required String title,
    required List<_SetupField> fields,
    required String submitLabel,
  }) async {
    final controllers = {
      for (final field in fields)
        field.key: TextEditingController(text: field.initial),
    };
    final values = await showDialog<Map<String, String>>(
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
                        maxLines: field.maxLines,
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
              final result = <String, String>{};
              for (final field in fields) {
                final value = controllers[field.key]!.text.trim();
                if (!field.optional && value.isEmpty) return;
                result[field.key] = value;
              }
              Navigator.pop(context, result);
            },
            child: Text(submitLabel),
          ),
        ],
      ),
    );
    for (final controller in controllers.values) {
      controller.dispose();
    }
    return values;
  }

  Future<void> _editProfile() async {
    final values = await _showForm(
      title: 'School profile',
      submitLabel: 'Save profile',
      fields: [
        _SetupField('name', 'School name', initial: _value('name')),
        _SetupField(
          'email',
          'School email',
          initial: _value('email'),
          keyboardType: TextInputType.emailAddress,
        ),
        _SetupField(
          'phone',
          'Phone',
          initial: _value('phone'),
          keyboardType: TextInputType.phone,
        ),
        _SetupField(
          'address',
          'Address',
          initial: _value('address'),
          maxLines: 2,
        ),
        _SetupField('city', 'City', initial: _value('city'), optional: true),
        _SetupField('state', 'State', initial: _value('state'), optional: true),
        _SetupField(
          'pinCode',
          'PIN code',
          initial: _value('pinCode'),
          optional: true,
        ),
        _SetupField(
          'affiliationBoard',
          'Affiliation board',
          initial: _value('affiliationBoard'),
          optional: true,
        ),
        _SetupField(
          'principalName',
          'Principal name',
          initial: _value('principalName'),
          optional: true,
        ),
        _SetupField(
          'description',
          'About the school',
          initial: _value('description'),
          optional: true,
          maxLines: 3,
        ),
      ],
    );
    if (values == null) return;
    await _runMutation(
      () => ApiService.put('/school/profile', token: _token, body: values),
      successMessage: 'School profile updated.',
    );
  }

  String _value(String key) => _profile[key]?.toString() ?? '';

  Future<void> _createRecord() async {
    final fields = switch (_selectedSection) {
      1 => const [
        _SetupField('name', 'Class name (e.g. Class 8)'),
        _SetupField('code', 'Unique class code'),
        _SetupField('wing', 'Wing', initial: 'Primary'),
        _SetupField('sections', 'Sections (comma separated)', initial: 'A, B'),
      ],
      2 => const [
        _SetupField('className', 'Class name'),
        _SetupField('name', 'Section name'),
        _SetupField('classTeacher', 'Class teacher', optional: true),
        _SetupField('roomNumber', 'Room number', optional: true),
        _SetupField('capacity', 'Capacity', initial: '45'),
      ],
      3 => const [
        _SetupField('className', 'Class name'),
        _SetupField('name', 'Subject name'),
        _SetupField('code', 'Subject code'),
        _SetupField(
          'type',
          'Type (THEORY / PRACTICAL / BOTH)',
          initial: 'THEORY',
        ),
        _SetupField('maxMarks', 'Maximum marks', initial: '100'),
        _SetupField('passingMarks', 'Passing marks', initial: '33'),
      ],
      _ => [
        _SetupField(
          'name',
          'Academic year (e.g. 2026-27)',
          initial: '${DateTime.now().year}-${(DateTime.now().year + 1) % 100}',
        ),
        _SetupField(
          'startDate',
          'Start date (YYYY-MM-DD)',
          initial: '${DateTime.now().year}-04-01',
        ),
        _SetupField(
          'endDate',
          'End date (YYYY-MM-DD)',
          initial: '${DateTime.now().year + 1}-03-31',
        ),
      ],
    };
    final values = await _showForm(
      title: 'Add ${_sections[_selectedSection].toLowerCase()}',
      submitLabel: 'Save',
      fields: fields,
    );
    if (values == null) return;

    final body = Map<String, dynamic>.from(values);
    if (_selectedSection == 1) {
      body['sections'] = (values['sections'] ?? '')
          .split(',')
          .map((section) => section.trim())
          .where((section) => section.isNotEmpty)
          .toList();
    } else if (_selectedSection == 2) {
      final capacity = int.tryParse(values['capacity'] ?? '');
      if (capacity == null || capacity <= 0) {
        _showMessage('Capacity must be a positive number.');
        return;
      }
      body['capacity'] = capacity;
    } else if (_selectedSection == 3) {
      final maxMarks = double.tryParse(values['maxMarks'] ?? '');
      final passingMarks = double.tryParse(values['passingMarks'] ?? '');
      if (maxMarks == null ||
          maxMarks <= 0 ||
          passingMarks == null ||
          passingMarks < 0 ||
          passingMarks > maxMarks) {
        _showMessage('Enter valid maximum and passing marks.');
        return;
      }
      body['maxMarks'] = maxMarks;
      body['passingMarks'] = passingMarks;
    } else {
      final startDate = DateTime.tryParse(values['startDate'] ?? '');
      final endDate = DateTime.tryParse(values['endDate'] ?? '');
      if (startDate == null || endDate == null || !endDate.isAfter(startDate)) {
        _showMessage('Enter valid academic year dates.');
        return;
      }
      body['startDate'] = startDate.toIso8601String();
      body['endDate'] = endDate.toIso8601String();
      body['makeActive'] = false;
    }

    await _runMutation(
      () => ApiService.post(_path, token: _token, body: body),
      successMessage: '${_sections[_selectedSection]} created.',
    );
  }

  Future<void> _editRecord(Map<String, dynamic> item) async {
    final id = item['_id']?.toString() ?? item['id']?.toString() ?? '';
    if (id.isEmpty) {
      _showMessage('This record has no ID and cannot be edited.');
      return;
    }
    final fields = switch (_selectedSection) {
      1 => [
        _SetupField('name', 'Class name', initial: _valueFrom(item, 'name')),
        _SetupField('code', 'Class code', initial: _valueFrom(item, 'code')),
        _SetupField('wing', 'Wing', initial: _valueFrom(item, 'wing')),
        _SetupField(
          'sections',
          'Sections (comma separated)',
          initial: item['sections'] is List
              ? (item['sections'] as List).join(', ')
              : '',
        ),
      ],
      2 => [
        _SetupField('name', 'Section name', initial: _valueFrom(item, 'name')),
        _SetupField(
          'classTeacher',
          'Class teacher',
          initial: _valueFrom(item, 'classTeacher'),
          optional: true,
        ),
        _SetupField(
          'roomNumber',
          'Room number',
          initial: _valueFrom(item, 'roomNumber'),
          optional: true,
        ),
        _SetupField(
          'capacity',
          'Capacity',
          initial: _valueFrom(item, 'capacity'),
        ),
      ],
      3 => [
        _SetupField(
          'className',
          'Class name',
          initial: _valueFrom(item, 'className'),
        ),
        _SetupField('name', 'Subject name', initial: _valueFrom(item, 'name')),
        _SetupField('code', 'Subject code', initial: _valueFrom(item, 'code')),
        _SetupField(
          'type',
          'Type',
          initial: _valueFrom(item, 'type', fallback: 'THEORY'),
        ),
        _SetupField(
          'maxMarks',
          'Maximum marks',
          initial: _valueFrom(item, 'maxMarks', fallback: '100'),
        ),
        _SetupField(
          'passingMarks',
          'Passing marks',
          initial: _valueFrom(item, 'passingMarks', fallback: '33'),
        ),
      ],
      _ => const <_SetupField>[],
    };
    if (fields.isEmpty) return;

    final values = await _showForm(
      title: 'Edit ${_sections[_selectedSection].toLowerCase()}',
      submitLabel: 'Save changes',
      fields: fields,
    );
    if (values == null) return;
    final body = Map<String, dynamic>.from(values);
    if (_selectedSection == 1) {
      body['sections'] = (values['sections'] ?? '')
          .split(',')
          .map((section) => section.trim())
          .where((section) => section.isNotEmpty)
          .toList();
    } else if (_selectedSection == 2) {
      final capacity = int.tryParse(values['capacity'] ?? '');
      if (capacity == null || capacity <= 0) {
        _showMessage('Capacity must be a positive number.');
        return;
      }
      body['capacity'] = capacity;
    } else {
      final maxMarks = double.tryParse(values['maxMarks'] ?? '');
      final passingMarks = double.tryParse(values['passingMarks'] ?? '');
      if (maxMarks == null ||
          maxMarks <= 0 ||
          passingMarks == null ||
          passingMarks < 0 ||
          passingMarks > maxMarks) {
        _showMessage('Enter valid maximum and passing marks.');
        return;
      }
      body['maxMarks'] = maxMarks;
      body['passingMarks'] = passingMarks;
    }

    final path = switch (_selectedSection) {
      1 => '/school/classes/$id',
      2 => '/school/sections/$id',
      _ => '/school/subjects/$id',
    };
    await _runMutation(
      () => ApiService.put(path, token: _token, body: body),
      successMessage: '${_sections[_selectedSection]} updated.',
    );
  }

  String _valueFrom(
    Map<String, dynamic> item,
    String key, {
    String fallback = '',
  }) => item[key]?.toString() ?? fallback;

  Future<void> _activateYear(Map<String, dynamic> year) async {
    final id = year['_id']?.toString() ?? year['id']?.toString() ?? '';
    if (id.isEmpty) {
      _showMessage('This academic year has no ID and cannot be activated.');
      return;
    }
    await _runMutation(
      () => ApiService.put(
        '/school/academic-years/$id/active',
        token: _token,
        body: const {},
      ),
      successMessage: 'Academic year activated.',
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
      if (mounted) _showMessage('Unable to save school changes: $error');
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
    if (!_canManage) {
      return Scaffold(
        appBar: AppBar(title: const Text('School administration')),
        body: const Padding(
          padding: EdgeInsets.all(24),
          child: Center(
            child: AppEmptyCard(
              icon: Icons.lock_outline_rounded,
              message:
                  'Only a director or principal can manage school settings.',
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('School Administration')),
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
                      icon: _sectionIcon,
                      title: 'Campus Setup',
                      subtitle:
                          'Configure institutional profile, classes, sections, subjects, and terms.',
                      accent: _sectionAccent,
                      pills: [
                        AppBannerPill(
                          icon: _sectionIcon,
                          label: _sections[_selectedSection],
                        ),
                        if (_selectedSection > 0)
                          AppBannerPill(
                            icon: Icons.layers_rounded,
                            label: '${_records.length} Configured',
                          ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppFilterChipBar<int>(
                      selected: _selectedSection,
                      accent: _sectionAccent,
                      onSelected: (index) {
                        setState(() => _selectedSection = index);
                        _load();
                      },
                      items: List.generate(
                        _sections.length,
                        (index) => (value: index, label: _sections[index]),
                      ),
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
            else if (_selectedSection == 0)
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverToBoxAdapter(child: _buildProfile()),
              )
            else if (_records.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: _sectionIcon,
                    message:
                        'No ${_sections[_selectedSection].toLowerCase()} configured yet.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: _records.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) =>
                      _buildRecordCard(_records[index]),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: _selectedSection == 0
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _editProfile,
              icon: const Icon(Icons.edit_outlined),
              label: Text(_saving ? 'Saving...' : 'Edit profile'),
            )
          : FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createRecord,
              icon: const Icon(Icons.add_rounded),
              label: Text(_saving ? 'Saving...' : 'Add'),
            ),
    );
  }

  Widget _buildProfile() {
    final fields = <(String, String, IconData)>[
      ('School name', _value('name'), Icons.account_balance_outlined),
      ('Official email', _value('email'), Icons.email_outlined),
      ('Phone number', _value('phone'), Icons.phone_outlined),
      ('Campus address', _value('address'), Icons.location_on_outlined),
      (
        'City / State',
        [
          _value('city'),
          _value('state'),
        ].where((value) => value.isNotEmpty).join(', '),
        Icons.map_outlined,
      ),
      ('Affiliation board', _value('affiliationBoard'), Icons.verified_outlined),
      ('Principal', _value('principalName'), Icons.person_outline_rounded),
      ('About school', _value('description'), Icons.info_outline_rounded),
    ].where((field) => field.$2.isNotEmpty).toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AppCard(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: const Color(0xFF2563EB).withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Icon(
                  Icons.account_balance_rounded,
                  color: Color(0xFF2563EB),
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      _value('name').isEmpty ? 'School profile' : _value('name'),
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 17,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    if (_value('affiliationBoard').isNotEmpty) ...[
                      const SizedBox(height: 3),
                      AppStatusPill(
                        label: _value('affiliationBoard'),
                        color: const Color(0xFF2563EB),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        if (fields.isEmpty)
          const AppEmptyCard(
            icon: Icons.account_balance_outlined,
            message: 'Tap Edit profile to configure campus identity details.',
          )
        else
          ...fields.map(
            (field) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: AppCard(
                padding: const EdgeInsets.all(14),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: appSurfaceMuted,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: appCardBorder),
                      ),
                      child: Icon(field.$3, size: 18, color: appTextMuted),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            field.$1,
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextFaint,
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            field.$2,
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextStrong,
                              fontSize: 13.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildRecordCard(Map<String, dynamic> item) {
    final isYear = _selectedSection == 4;
    final title = switch (_selectedSection) {
      1 => item['name']?.toString() ?? 'Class',
      2 => '${item['className'] ?? 'Class'} • ${item['name'] ?? 'Section'}',
      3 => item['name']?.toString() ?? 'Subject',
      _ => item['name']?.toString() ?? 'Academic year',
    };
    final subtitle = switch (_selectedSection) {
      1 => [
        if (item['code'] != null) 'Code ${item['code']}',
        if (item['wing'] != null) item['wing'].toString(),
        if (item['studentsCount'] != null) '${item['studentsCount']} students',
        if (item['sections'] is List)
          'Sections ${(item['sections'] as List).join(', ')}',
      ].join(' • '),
      2 => [
        if (item['classTeacher'] != null) 'Teacher ${item['classTeacher']}',
        if (item['roomNumber'] != null) 'Room ${item['roomNumber']}',
        if (item['enrolled'] != null) '${item['enrolled']} enrolled',
        if (item['capacity'] != null) 'Capacity ${item['capacity']}',
      ].join(' • '),
      3 => [
        if (item['className'] != null) item['className'].toString(),
        if (item['code'] != null) 'Code ${item['code']}',
        if (item['maxMarks'] != null) '${item['maxMarks']} marks',
      ].join(' • '),
      _ => [
        if (item['startDate'] != null) _date(item['startDate']),
        if (item['endDate'] != null) _date(item['endDate']),
      ].where((value) => value.isNotEmpty).join(' – '),
    };
    final id = item['_id']?.toString() ?? item['id']?.toString() ?? '';
    final isActive = item['status']?.toString().toUpperCase() == 'ACTIVE';

    return AppCard(
      padding: const EdgeInsets.all(14),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: _sectionAccent.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(11),
            ),
            child: Icon(_sectionIcon, color: _sectionAccent, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 14.5,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                if (subtitle.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextMuted,
                      fontSize: 11.5,
                    ),
                  ),
                ],
              ],
            ),
          ),
          if (isYear && item['status'] != null) ...[
            const SizedBox(width: 8),
            AppStatusPill(
              label: item['status'].toString().toUpperCase(),
              color: isActive
                  ? const Color(0xFF059669)
                  : const Color(0xFF64748B),
            ),
          ],
          PopupMenuButton<String>(
            tooltip: 'Options',
            onSelected: (action) {
              if (action == 'edit') _editRecord(item);
              if (action == 'activate' && id.isNotEmpty) _activateYear(item);
            },
            itemBuilder: (context) => [
              if (!isYear)
                const PopupMenuItem(value: 'edit', child: Text('Edit')),
              if (isYear && !isActive)
                const PopupMenuItem(
                  value: 'activate',
                  child: Text('Make active'),
                ),
              if (isYear && isActive)
                const PopupMenuItem(
                  enabled: false,
                  value: 'active',
                  child: Text('Active academic year'),
                ),
            ],
          ),
        ],
      ),
    );
  }

  String _date(dynamic value) {
    final date = DateTime.tryParse(value.toString());
    if (date == null) return '';
    return '${date.day.toString().padLeft(2, '0')}/${date.month.toString().padLeft(2, '0')}/${date.year}';
  }
}

class _SetupField {
  final String key;
  final String label;
  final String initial;
  final bool optional;
  final int maxLines;
  final TextInputType keyboardType;

  const _SetupField(
    this.key,
    this.label, {
    this.initial = '',
    this.optional = false,
    this.maxLines = 1,
    this.keyboardType = TextInputType.text,
  });
}
