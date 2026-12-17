import 'package:flutter/material.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import 'add_teacher_screen.dart';
import 'student_profile_screen.dart';
import 'teacher_profile_screen.dart';

class DirectoryScreen extends StatefulWidget {
  final bool embedded;

  const DirectoryScreen({super.key, this.embedded = false});

  @override
  State<DirectoryScreen> createState() => _DirectoryScreenState();
}

class _DirectoryScreenState extends State<DirectoryScreen> {
  int _selectedDirectory = 0;
  bool _loading = true;
  bool _saving = false;
  String? _error;
  String _search = '';
  List<Map<String, dynamic>> _students = [];
  List<Map<String, dynamic>> _teachers = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canManage => _user.isDirector;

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
      final results = await Future.wait([
        ApiService.get('/students', token: _token),
        ApiService.get('/teachers', token: _token),
      ]);
      if (!mounted) return;
      setState(() {
        _students = _asList(results[0]);
        _teachers = _asList(results[1]);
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
        _error = 'Unable to load the school directory: $error';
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

  List<Map<String, dynamic>> get _visibleItems {
    final source = _selectedDirectory == 0 ? _students : _teachers;
    final term = _search.trim().toLowerCase();
    if (term.isEmpty) return source;
    return source.where((item) {
      final text = [
        item['name'],
        item['className'],
        item['section'],
        item['admissionNumber'],
        item['employeeId'],
        item['department'],
        item['email'],
      ].join(' ').toLowerCase();
      return text.contains(term);
    }).toList();
  }

  Future<void> _createRecord() async {
    final isStudent = _selectedDirectory == 0;
    if (!isStudent) {
      final created = await Navigator.of(context).push<bool>(
        MaterialPageRoute<bool>(builder: (_) => const AddTeacherScreen()),
      );
      if (created == true && mounted) {
        _showMessage('Teacher account created.');
        await _load();
      }
      return;
    }
    const fields = [
      _DirectoryField('name', 'Student name'),
      _DirectoryField('admissionNumber', 'Admission number'),
      _DirectoryField(
        'gender',
        'Gender (MALE / FEMALE / OTHER)',
        initial: 'OTHER',
      ),
      _DirectoryField('dateOfBirth', 'Date of birth (YYYY-MM-DD)'),
      _DirectoryField('className', 'Class (e.g. Class 8)'),
      _DirectoryField('section', 'Section'),
      _DirectoryField('fatherName', 'Father/guardian name'),
      _DirectoryField('motherName', 'Mother/guardian name'),
      _DirectoryField('phone', 'Contact phone'),
    ];
    final controllers = {
      for (final field in fields)
        field.key: TextEditingController(text: field.initial),
    };

    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add student'),
        content: SizedBox(
          width: 420,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: fields
                  .map(
                    (field) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: TextField(
                        controller: controllers[field.key],
                        keyboardType: field.key == 'phone'
                            ? TextInputType.phone
                            : field.key == 'email'
                            ? TextInputType.emailAddress
                            : TextInputType.text,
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
                if (value.isEmpty) return;
                result[field.key] = value;
              }
              Navigator.pop(context, result);
            },
            child: const Text('Create'),
          ),
        ],
      ),
    );
    for (final controller in controllers.values) {
      controller.dispose();
    }
    if (values == null) return;

    final gender = values['gender']?.toUpperCase();
    if (!const ['MALE', 'FEMALE', 'OTHER'].contains(gender)) {
      _showMessage('Gender must be MALE, FEMALE, or OTHER.');
      return;
    }
    final date = DateTime.tryParse(values['dateOfBirth'] ?? '');
    if (date == null) {
      _showMessage('Enter the date of birth as YYYY-MM-DD.');
      return;
    }
    values['gender'] = gender!;
    values['dateOfBirth'] = date.toIso8601String();

    final body = Map<String, dynamic>.from(values);

    setState(() => _saving = true);
    try {
      await ApiService.post('/students', token: _token, body: body);
      if (mounted) {
        _showMessage('Student created.');
        await _load();
      }
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _toggleStatus(Map<String, dynamic> item) async {
    if (!_canManage) return;
    final id = item['_id']?.toString() ?? '';
    if (id.isEmpty) return;
    final isStudent = _selectedDirectory == 0;
    final current = (item['status'] ?? 'ACTIVE').toString().toUpperCase();
    final next = current == 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await ApiService.patch(
        isStudent ? '/students/$id/status' : '/teachers/$id/status',
        token: _token,
        body: {'status': next},
      );
      if (mounted) {
        setState(() => item['status'] = next);
        _showMessage('Status updated to $next.');
      }
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final visibleItems = _visibleItems;
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(title: const Text('School directory')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
            child: Column(
              children: [
                SegmentedButton<int>(
                  segments: const [
                    ButtonSegment(value: 0, label: Text('Students')),
                    ButtonSegment(value: 1, label: Text('Teachers')),
                  ],
                  selected: {_selectedDirectory},
                  onSelectionChanged: (value) =>
                      setState(() => _selectedDirectory = value.first),
                ),
                const SizedBox(height: 12),
                TextField(
                  onChanged: (value) => setState(() => _search = value),
                  decoration: const InputDecoration(
                    prefixIcon: Icon(Icons.search),
                    hintText: 'Search name, class, ID or email',
                  ),
                ),
              ],
            ),
          ),
          Expanded(child: _buildBody(visibleItems)),
        ],
      ),
      floatingActionButton: _canManage
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createRecord,
              icon: Icon(
                _selectedDirectory == 0
                    ? Icons.person_add_alt_1
                    : Icons.person_add_alt_1_rounded,
              ),
              label: Text(
                _saving
                    ? 'Saving'
                    : _selectedDirectory == 0
                    ? 'Add student'
                    : 'Add teacher',
              ),
            )
          : null,
    );
  }

  Widget _buildBody(List<Map<String, dynamic>> visibleItems) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_error!, textAlign: TextAlign.center),
            const SizedBox(height: 12),
            OutlinedButton(onPressed: _load, child: const Text('Retry')),
          ],
        ),
      );
    }
    if (visibleItems.isEmpty) {
      return Center(
        child: Text(
          _search.isEmpty
              ? 'No ${_selectedDirectory == 0 ? 'students' : 'teachers'} found.'
              : 'No matching records.',
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(12, 0, 12, 80),
        itemCount: visibleItems.length,
        itemBuilder: (context, index) {
          final item = visibleItems[index];
          final isStudent = _selectedDirectory == 0;
          final status = (item['status'] ?? 'ACTIVE').toString().toUpperCase();
          return Card(
            child: ListTile(
              leading: CircleAvatar(
                child: Icon(
                  isStudent ? Icons.person_outline : Icons.school_outlined,
                ),
              ),
              title: Text(item['name']?.toString() ?? 'No name'),
              subtitle: Text(
                isStudent
                    ? '${item['className'] ?? ''} ${item['section'] ?? ''} • ${item['admissionNumber'] ?? ''}'
                    : '${item['department'] ?? ''} • ${item['employeeId'] ?? ''}\n${item['email'] ?? ''}',
              ),
              isThreeLine: !isStudent,
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => isStudent
                      ? StudentProfileScreen(student: item)
                      : TeacherProfileScreen(teacher: item),
                ),
              ),
              trailing: _canManage
                  ? PopupMenuButton<String>(
                      tooltip: 'Manage record',
                      onSelected: (_) => _toggleStatus(item),
                      itemBuilder: (context) => [
                        PopupMenuItem(
                          value: 'status',
                          child: Text(
                            status == 'ACTIVE' ? 'Deactivate' : 'Activate',
                          ),
                        ),
                      ],
                      child: Chip(
                        label: Text(status),
                        visualDensity: VisualDensity.compact,
                      ),
                    )
                  : Chip(
                      label: Text(status),
                      visualDensity: VisualDensity.compact,
                    ),
            ),
          );
        },
      ),
    );
  }
}

class _DirectoryField {
  final String key;
  final String label;
  final String initial;

  const _DirectoryField(this.key, this.label, {this.initial = ''});
}
