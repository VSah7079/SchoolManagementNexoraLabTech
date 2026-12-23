import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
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
  final TextEditingController _searchController = TextEditingController();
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
      final results = await Future.wait([
        ApiService.get('/students', token: _token),
        ApiService.get('/teachers', token: _token),
      ]);
      if (!mounted) return;
      setState(() {
        _students = asList(results[0]);
        _teachers = asList(results[1]);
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
    final isStudent = _selectedDirectory == 0;
    final accent = isStudent
        ? const Color(0xFF2563EB)
        : const Color(0xFF0D9488);

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(title: const Text('School directory')),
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
                      icon: Icons.groups_rounded,
                      title: 'Campus Directory',
                      subtitle:
                          'Student profiles, faculty roles, and live enrollment status.',
                      accent: accent,
                      pills: [
                        AppBannerPill(
                          icon: Icons.school_rounded,
                          label: '${_students.length} Students',
                        ),
                        AppBannerPill(
                          icon: Icons.badge_rounded,
                          label: '${_teachers.length} Faculty',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppSegmentedBar<int>(
                      selected: _selectedDirectory,
                      accent: accent,
                      onChanged: (value) =>
                          setState(() => _selectedDirectory = value),
                      options: [
                        (
                          value: 0,
                          label: 'Students (${_students.length})',
                          icon: Icons.person_outline_rounded,
                        ),
                        (
                          value: 1,
                          label: 'Teachers (${_teachers.length})',
                          icon: Icons.school_outlined,
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    AppSearchField(
                      controller: _searchController,
                      hintText: isStudent
                          ? 'Search student name, class, or admission ID'
                          : 'Search teacher name, department, or email',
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
            else if (visibleItems.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: isStudent
                        ? Icons.person_search_rounded
                        : Icons.school_outlined,
                    message: _search.isEmpty
                        ? 'No ${isStudent ? 'students' : 'teachers'} found yet.'
                        : 'No matching ${isStudent ? 'students' : 'teachers'} for "$_search".',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: visibleItems.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) =>
                      _buildDirectoryItem(visibleItems[index], isStudent),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: _canManage
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createRecord,
              icon: const Icon(Icons.person_add_alt_1_rounded),
              label: Text(
                _saving
                    ? 'Saving...'
                    : isStudent
                    ? 'Add student'
                    : 'Add teacher',
              ),
            )
          : null,
    );
  }

  Widget _buildDirectoryItem(Map<String, dynamic> item, bool isStudent) {
    final name = item['name']?.toString() ?? 'No name';
    final status = (item['status'] ?? 'ACTIVE').toString().toUpperCase();
    final isActive = status == 'ACTIVE';
    final statusColor = isActive
        ? const Color(0xFF059669)
        : const Color(0xFF64748B);
    final accent = isStudent
        ? const Color(0xFF2563EB)
        : const Color(0xFF0D9488);

    final primaryTag = isStudent
        ? [
            item['className']?.toString() ?? '',
            item['section']?.toString() ?? '',
          ].where((part) => part.isNotEmpty).join(' • ')
        : (item['department']?.toString() ?? 'Faculty');

    final secondaryTag = isStudent
        ? (item['admissionNumber']?.toString() ?? '')
        : (item['employeeId']?.toString() ?? '');

    final email = item['email']?.toString() ?? '';

    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => isStudent
                ? StudentProfileScreen(student: item)
                : TeacherProfileScreen(teacher: item),
          ),
        ),
        child: AppCard(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      accent.withValues(alpha: 0.16),
                      accent.withValues(alpha: 0.06),
                    ],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: accent.withValues(alpha: 0.22)),
                ),
                alignment: Alignment.center,
                child: Text(
                  initialOf(name),
                  style: GoogleFonts.outfit(
                    color: accent,
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Wrap(
                      spacing: 6,
                      runSpacing: 4,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        if (primaryTag.isNotEmpty)
                          Text(
                            primaryTag,
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextMuted,
                              fontSize: 11.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        if (secondaryTag.isNotEmpty)
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 7,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: appSurfaceMuted,
                              borderRadius: BorderRadius.circular(6),
                              border: Border.all(color: appCardBorder),
                            ),
                            child: Text(
                              secondaryTag,
                              style: GoogleFonts.plusJakartaSans(
                                color: appTextFaint,
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                      ],
                    ),
                    if (!isStudent && email.isNotEmpty) ...[
                      const SizedBox(height: 3),
                      Text(
                        email,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextFaint,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(width: 8),
              if (_canManage)
                PopupMenuButton<String>(
                  tooltip: 'Manage record',
                  onSelected: (_) => _toggleStatus(item),
                  itemBuilder: (context) => [
                    PopupMenuItem(
                      value: 'status',
                      child: Row(
                        children: [
                          Icon(
                            isActive
                                ? Icons.pause_circle_outline_rounded
                                : Icons.check_circle_outline_rounded,
                            size: 18,
                          ),
                          const SizedBox(width: 8),
                          Text(isActive ? 'Deactivate' : 'Activate'),
                        ],
                      ),
                    ),
                  ],
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      AppStatusPill(label: status, color: statusColor),
                      const SizedBox(width: 2),
                      Icon(
                        Icons.more_vert_rounded,
                        size: 16,
                        color: appTextFaint,
                      ),
                    ],
                  ),
                )
              else
                AppStatusPill(label: status, color: statusColor),
            ],
          ),
        ),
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
