import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

const _accent = Color(0xFF2563EB);
const _wings = [
  'Pre-Primary',
  'Primary',
  'Middle',
  'Secondary',
  'Senior Secondary',
];

/// One class/section/subject grant stored on the teacher record.
class _ClassAccess {
  final String className;
  final String section;
  final String subject;

  const _ClassAccess({
    required this.className,
    required this.section,
    required this.subject,
  });

  String get label {
    final parts = [
      className,
      if (section.isNotEmpty) 'Section $section',
      if (subject.isNotEmpty && subject != 'All subjects') subject,
    ];
    return parts.join(' • ');
  }

  Map<String, dynamic> toJson() => {
    'className': className,
    'section': section,
    'subject': subject,
  };
}

/// Director flow for creating a teacher login plus the classes that teacher
/// is allowed to work with.
class AddTeacherScreen extends StatefulWidget {
  const AddTeacherScreen({super.key});

  @override
  State<AddTeacherScreen> createState() => _AddTeacherScreenState();
}

class _AddTeacherScreenState extends State<AddTeacherScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _employeeId = TextEditingController();
  final _department = TextEditingController();
  final _designation = TextEditingController();
  final _phone = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _qualification = TextEditingController();
  final _subjectInput = TextEditingController();

  bool _loading = true;
  bool _saving = false;
  bool _obscurePassword = true;
  String? _loadError;
  String _wing = '';
  DateTime? _joiningDate;
  List<Map<String, dynamic>> _classes = [];
  List<Map<String, dynamic>> _subjectMaster = [];
  final List<String> _subjects = [];
  final List<_ClassAccess> _access = [];

  String? _selectedClass;
  final Set<String> _selectedSections = {};
  String _selectedSubject = 'All subjects';

  String get _token => AuthService().currentUser?.token ?? '';

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _name.dispose();
    _employeeId.dispose();
    _department.dispose();
    _designation.dispose();
    _phone.dispose();
    _email.dispose();
    _password.dispose();
    _qualification.dispose();
    _subjectInput.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = null;
    });
    try {
      final results = await Future.wait([
        ApiService.get('/school/classes', token: _token),
        ApiService.get('/school/subjects', token: _token),
      ]);
      if (!mounted) return;
      final classes = asList(results[0]);
      final subjects = asList(results[1]);
      setState(() {
        _classes = classes;
        _subjectMaster = subjects;
        _loading = false;
        if (_classes.isNotEmpty) {
          _selectedClass = _classes.first['name']?.toString();
          final classWing = _classes.first['wing']?.toString() ?? '';
          if (_wings.contains(classWing)) _wing = classWing;
          _syncSections();
        }
      });
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _loadError = error.message;
        _loading = false;
      });
    } on Exception catch (error) {
      if (!mounted) return;
      setState(() {
        _loadError = 'Could not load classes and subjects: $error';
        _loading = false;
      });
    }
  }

  void _syncSections() {
    _selectedSections.clear();
    _selectedSubject = 'All subjects';
  }

  List<String> _sectionsFor(String? className) {
    if (className == null) return const [];
    final match = _classes.firstWhere(
      (item) => item['name']?.toString() == className,
      orElse: () => <String, dynamic>{},
    );
    final sections = match['sections'];
    if (sections is List) {
      return sections
          .map((section) => section.toString())
          .where((section) => section.trim().isNotEmpty)
          .toList();
    }
    return const [];
  }

  List<String> _subjectSuggestions() {
    final names = <String>{};
    for (final subject in _subjectMaster) {
      final className = subject['className']?.toString();
      if (_selectedClass != null &&
          className != null &&
          className != _selectedClass &&
          className != 'All Classes') {
        continue;
      }
      final name = subject['name']?.toString().trim();
      if (name != null && name.isNotEmpty) names.add(name);
    }
    return names.toList()..sort();
  }

  void _addSubject([String? value]) {
    final subject = (value ?? _subjectInput.text).trim();
    if (subject.isEmpty) return;
    if (_subjects.any((item) => item.toLowerCase() == subject.toLowerCase())) {
      _subjectInput.clear();
      return;
    }
    setState(() => _subjects.add(subject));
    _subjectInput.clear();
  }

  void _addClassAccess() {
    if (_selectedClass == null) {
      _showMessage('Pick a class first.');
      return;
    }
    final sections = _selectedSections.toList();
    final entries = sections.isEmpty
        ? [
            _ClassAccess(
              className: _selectedClass!,
              section: '',
              subject: _selectedSubject,
            ),
          ]
        : [
            for (final section in sections)
              _ClassAccess(
                className: _selectedClass!,
                section: section,
                subject: _selectedSubject,
              ),
          ];
    for (final entry in entries) {
      final exists = _access.any(
        (item) =>
            item.className == entry.className &&
            item.section == entry.section &&
            item.subject == entry.subject,
      );
      if (!exists) _access.add(entry);
    }
    setState(() {});
  }

  String _generatePassword() {
    const alphabet =
        'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#%&';
    final random = Random.secure();
    return List.generate(
      10,
      (_) => alphabet[random.nextInt(alphabet.length)],
    ).join();
  }

  Future<void> _pickJoiningDate() async {
    final now = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _joiningDate ?? now,
      firstDate: DateTime(now.year - 30),
      lastDate: DateTime(now.year + 2),
      helpText: 'Joining date',
    );
    if (picked != null) setState(() => _joiningDate = picked);
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    if (_password.text.trim().isNotEmpty && _password.text.trim().length < 6) {
      _showMessage('Password must be at least 6 characters.');
      return;
    }

    final body = <String, dynamic>{
      'name': _name.text.trim(),
      'employeeId': _employeeId.text.trim(),
      'department': _department.text.trim(),
      'designation': _designation.text.trim(),
      'phone': _phone.text.trim(),
      'email': _email.text.trim().toLowerCase(),
      'qualification': _qualification.text.trim(),
      'subjects': _subjects,
      'assignedClasses': _access.map((entry) => entry.toJson()).toList(),
      if (_wing.isNotEmpty) 'wing': _wing,
      if (_joiningDate != null) 'joiningDate': _joiningDate!.toIso8601String(),
      if (_password.text.trim().isNotEmpty) 'password': _password.text.trim(),
    };

    setState(() => _saving = true);
    try {
      final response = await ApiService.post(
        '/teachers',
        token: _token,
        body: body,
      );
      if (!mounted) return;
      final data = response is Map ? response : const <String, dynamic>{};
      final login = data['login'] is Map
          ? Map<String, dynamic>.from(data['login'] as Map)
          : <String, dynamic>{};
      final email = login['email']?.toString() ?? _email.text.trim();
      final password = login['password']?.toString() ?? _password.text.trim();
      final credentialsSent = data['credentialsSent'] == true;
      final warning = data['emailWarning']?.toString() ?? '';

      await _showCredentials(
        email: email,
        password: password,
        credentialsSent: credentialsSent,
        warning: warning,
      );
      if (mounted) Navigator.of(context).pop(true);
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not create the teacher: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _showCredentials({
    required String email,
    required String password,
    required bool credentialsSent,
    required String warning,
  }) async {
    await showDialog<void>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Teacher account ready'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                credentialsSent
                    ? 'The login details were emailed to the teacher.'
                    : 'Share these login details with the teacher. Email delivery is not configured on the server.',
                style: GoogleFonts.outfit(
                  color: appTextMuted,
                  fontSize: 12,
                  height: 1.4,
                ),
              ),
              if (!credentialsSent && warning.isNotEmpty) ...[
                const SizedBox(height: 8),
                Text(
                  warning,
                  style: GoogleFonts.outfit(
                    color: const Color(0xFFD97706),
                    fontSize: 11,
                    height: 1.4,
                  ),
                ),
              ],
              const SizedBox(height: 16),
              _credentialRow('Login email', email),
              const SizedBox(height: 8),
              _credentialRow('Password', password),
              const SizedBox(height: 16),
              OutlinedButton.icon(
                onPressed: () async {
                  final text = 'Login email: $email\nPassword: $password';
                  var copied = true;
                  try {
                    await Clipboard.setData(ClipboardData(text: text));
                  } on Exception {
                    copied = false;
                  }
                  if (!context.mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        copied
                            ? 'Login details copied.'
                            : 'Could not copy. Select the text manually.',
                      ),
                    ),
                  );
                },
                icon: const Icon(Icons.copy_rounded, size: 16),
                label: const Text('Copy login details'),
              ),
            ],
          ),
        ),
        actions: [
          FilledButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Done'),
          ),
        ],
      ),
    );
  }

  Widget _credentialRow(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: GoogleFonts.outfit(
            color: appTextMuted,
            fontSize: 10,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 2),
        SelectableText(
          value,
          style: GoogleFonts.outfit(
            color: appTextStrong,
            fontSize: 14,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    );
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Add teacher'),
        actions: [
          IconButton(
            tooltip: 'Reload classes',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _loadError != null
          ? _buildError()
          : _buildForm(),
    );
  }

  Widget _buildError() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.cloud_off_rounded, size: 42),
            const SizedBox(height: 12),
            Text(_loadError!, textAlign: TextAlign.center),
            const SizedBox(height: 16),
            FilledButton(onPressed: _load, child: const Text('Try again')),
          ],
        ),
      ),
    );
  }

  Widget _buildForm() {
    return Form(
      key: _formKey,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
        children: [
          const AppSectionHeading(
            title: 'Teacher identity',
            subtitle: 'Staff record shown in the school directory',
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Column(
              children: [
                _field(
                  _name,
                  'Full name',
                  hint: 'e.g. Ms. Ananya Verma',
                  textCapitalization: TextCapitalization.words,
                ),
                _field(_employeeId, 'Employee ID', hint: 'e.g. EMP-2026-014'),
                _field(
                  _department,
                  'Department',
                  hint: 'e.g. Science',
                  textCapitalization: TextCapitalization.words,
                ),
                _field(
                  _designation,
                  'Designation (optional)',
                  hint: 'e.g. PGT Physics',
                  textCapitalization: TextCapitalization.words,
                  optional: true,
                ),
                _field(
                  _qualification,
                  'Qualification (optional)',
                  hint: 'e.g. M.Sc, B.Ed',
                  optional: true,
                ),
                DropdownButtonFormField<String>(
                  initialValue: _wing.isEmpty ? null : _wing,
                  decoration: const InputDecoration(
                    labelText: 'Wing (optional)',
                  ),
                  items: [
                    for (final wing in _wings)
                      DropdownMenuItem(value: wing, child: Text(wing)),
                  ],
                  onChanged: (value) => setState(() => _wing = value ?? ''),
                ),
                const SizedBox(height: 12),
                InkWell(
                  onTap: _pickJoiningDate,
                  borderRadius: BorderRadius.circular(10),
                  child: InputDecorator(
                    decoration: const InputDecoration(
                      labelText: 'Joining date (optional)',
                      suffixIcon: Icon(Icons.calendar_today_outlined, size: 18),
                    ),
                    child: Text(
                      _joiningDate == null
                          ? 'Not set'
                          : _formatDate(_joiningDate!),
                      style: GoogleFonts.outfit(
                        color: _joiningDate == null
                            ? appTextFaint
                            : appTextStrong,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          const AppSectionHeading(
            title: 'Login account',
            subtitle: 'The email becomes the username for the app and website',
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Column(
              children: [
                _field(
                  _email,
                  'School email (username)',
                  hint: 'teacher@school.com',
                  keyboardType: TextInputType.emailAddress,
                  validator: (value) {
                    final text = value?.trim() ?? '';
                    if (text.isEmpty) return 'Email is required';
                    if (!RegExp(r'^[\w.+-]+@[\w-]+\.[\w.-]+$').hasMatch(text)) {
                      return 'Enter a valid email address';
                    }
                    return null;
                  },
                ),
                _field(
                  _phone,
                  'Phone',
                  hint: '+91 98765 43210',
                  keyboardType: TextInputType.phone,
                ),
                TextFormField(
                  controller: _password,
                  obscureText: _obscurePassword,
                  decoration: InputDecoration(
                    labelText: 'Password',
                    hintText: 'Set a password or generate one',
                    helperText:
                        'Minimum 6 characters. Leave blank to auto-generate.',
                    suffixIcon: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          tooltip: _obscurePassword
                              ? 'Show password'
                              : 'Hide password',
                          onPressed: () => setState(
                            () => _obscurePassword = !_obscurePassword,
                          ),
                          icon: Icon(
                            _obscurePassword
                                ? Icons.visibility_outlined
                                : Icons.visibility_off_outlined,
                            size: 18,
                          ),
                        ),
                        TextButton(
                          onPressed: () {
                            setState(() {
                              _password.text = _generatePassword();
                              _obscurePassword = false;
                            });
                          },
                          child: const Text('Generate'),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'Subjects taught',
            subtitle: _subjects.isEmpty
                ? 'Add every subject this teacher handles'
                : '${_subjects.length} subject(s) added',
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _subjectInput,
                        textCapitalization: TextCapitalization.words,
                        decoration: const InputDecoration(
                          labelText: 'Subject name',
                          hintText: 'e.g. Mathematics',
                        ),
                        onSubmitted: (_) => _addSubject(),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      tooltip: 'Add subject',
                      onPressed: _addSubject,
                      icon: const Icon(Icons.add_rounded),
                    ),
                  ],
                ),
                if (_subjects.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final subject in _subjects)
                        InputChip(
                          label: Text(subject),
                          onDeleted: () =>
                              setState(() => _subjects.remove(subject)),
                        ),
                    ],
                  ),
                ],
                if (_subjectSuggestions().isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(
                    'Suggestions',
                    style: GoogleFonts.outfit(
                      color: appTextMuted,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: [
                      for (final subject in _subjectSuggestions().take(10))
                        ActionChip(
                          label: Text(subject),
                          onPressed: () => _addSubject(subject),
                        ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 20),
          AppSectionHeading(
            title: 'Class access',
            subtitle: _access.isEmpty
                ? 'Pick the classes and sections this teacher can open'
                : '${_access.length} class grant(s) added',
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                DropdownButtonFormField<String>(
                  initialValue: _selectedClass,
                  decoration: const InputDecoration(labelText: 'Class'),
                  items: [
                    for (final item in _classes)
                      DropdownMenuItem(
                        value: item['name']?.toString(),
                        child: Text(item['name']?.toString() ?? 'Class'),
                      ),
                  ],
                  onChanged: (value) => setState(() {
                    _selectedClass = value;
                    final match = _classes.firstWhere(
                      (item) => item['name']?.toString() == value,
                      orElse: () => <String, dynamic>{},
                    );
                    final classWing = match['wing']?.toString() ?? '';
                    if (_wings.contains(classWing)) _wing = classWing;
                    _syncSections();
                  }),
                ),
                const SizedBox(height: 10),
                Text(
                  'Sections',
                  style: GoogleFonts.outfit(
                    color: appTextMuted,
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 4),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final section in _sectionsFor(_selectedClass))
                      FilterChip(
                        label: Text('Section $section'),
                        selected: _selectedSections.contains(section),
                        onSelected: (selected) => setState(() {
                          if (selected) {
                            _selectedSections.add(section);
                          } else {
                            _selectedSections.remove(section);
                          }
                        }),
                      ),
                  ],
                ),
                if (_selectedSections.isEmpty) ...[
                  const SizedBox(height: 4),
                  Text(
                    'No section picked means access to the whole class.',
                    style: GoogleFonts.outfit(
                      color: appTextFaint,
                      fontSize: 10,
                    ),
                  ),
                ],
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  key: ValueKey(
                    'subject-$_selectedClass-${_subjects.length}-${_subjectSuggestions().length}',
                  ),
                  initialValue: _selectedSubject,
                  decoration: const InputDecoration(
                    labelText: 'Subject access',
                  ),
                  items: [
                    const DropdownMenuItem(
                      value: 'All subjects',
                      child: Text('All subjects'),
                    ),
                    for (final subject in _subjectSuggestions())
                      DropdownMenuItem(value: subject, child: Text(subject)),
                    for (final subject in _subjects)
                      if (!_subjectSuggestions().contains(subject))
                        DropdownMenuItem(value: subject, child: Text(subject)),
                  ],
                  onChanged: (value) => setState(
                    () => _selectedSubject = value ?? 'All subjects',
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: _addClassAccess,
                    icon: const Icon(Icons.add_task_rounded, size: 18),
                    label: const Text('Add class access'),
                  ),
                ),
                if (_access.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final entry in _access)
                        InputChip(
                          avatar: const Icon(
                            Icons.class_outlined,
                            size: 16,
                            color: _accent,
                          ),
                          label: Text(entry.label),
                          onDeleted: () =>
                              setState(() => _access.remove(entry)),
                        ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 22),
          FilledButton.icon(
            onPressed: _saving ? null : _submit,
            icon: _saving
                ? const SizedBox(
                    height: 16,
                    width: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.person_add_alt_1_rounded),
            label: Text(
              _saving ? 'Creating account…' : 'Create teacher account',
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'The teacher signs in with the email and password above. Their '
            'class access limits which students they can see and mark.',
            textAlign: TextAlign.center,
            style: GoogleFonts.outfit(
              color: appTextMuted,
              fontSize: 10,
              height: 1.4,
            ),
          ),
        ],
      ),
    );
  }

  Widget _field(
    TextEditingController controller,
    String label, {
    String? hint,
    TextInputType? keyboardType,
    TextCapitalization textCapitalization = TextCapitalization.none,
    bool optional = false,
    String? Function(String?)? validator,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: TextFormField(
        controller: controller,
        keyboardType: keyboardType,
        textCapitalization: textCapitalization,
        decoration: InputDecoration(labelText: label, hintText: hint),
        validator:
            validator ??
            (value) {
              if (optional) return null;
              if ((value ?? '').trim().isEmpty) return '$label is required';
              return null;
            },
      ),
    );
  }

  String _formatDate(DateTime date) {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return '${date.day} ${months[date.month - 1]} ${date.year}';
  }
}
