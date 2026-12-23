import 'dart:io';

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:http/http.dart' as http;
import 'package:intl/intl.dart';
import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class AcademicsScreen extends StatefulWidget {
  final bool embedded;

  const AcademicsScreen({super.key, this.embedded = false});

  @override
  State<AcademicsScreen> createState() => _AcademicsScreenState();
}

class _AcademicsScreenState extends State<AcademicsScreen> {
  static const _sections = [
    'Homework',
    'Assignments',
    'Exams',
    'Results',
    'Study materials',
    'Lesson plans',
    'Submissions',
  ];

  int _selectedSection = 0;
  bool _loading = true;
  bool _saving = false;
  String? _downloadingMaterialId;
  String? _error;
  List<Map<String, dynamic>> _items = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canPublish =>
      _user.role == 'DIRECTOR' ||
      _user.role == 'PRINCIPAL' ||
      _user.role == 'TEACHER';
  bool get _canGrade => _canPublish;

  Color get _sectionAccent => switch (_selectedSection) {
    0 => const Color(0xFF2563EB),
    1 => const Color(0xFF7C3AED),
    2 => const Color(0xFFD97706),
    3 => const Color(0xFF059669),
    4 => const Color(0xFF0D9488),
    5 => const Color(0xFF4F46E5),
    _ => const Color(0xFF0284C7),
  };

  IconData get _sectionIcon => switch (_selectedSection) {
    0 => Icons.edit_note_rounded,
    1 => Icons.assignment_rounded,
    2 => Icons.fact_check_rounded,
    3 => Icons.emoji_events_rounded,
    4 => Icons.menu_book_rounded,
    5 => Icons.view_timeline_rounded,
    _ => Icons.inbox_rounded,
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
      final response = switch (_selectedSection) {
        0 => await ApiService.get('/academics/homework', token: _token),
        1 => await ApiService.get('/academics/assignments', token: _token),
        2 => await ApiService.get('/academics/exams', token: _token),
        3 => await ApiService.get('/academics/results', token: _token),
        4 => await ApiService.get('/academics/study-materials', token: _token),
        5 => await ApiService.get('/academics/lesson-plans', token: _token),
        6 => await _loadSubmissions(),
        _ => throw const ApiException('Unknown academics section.'),
      };
      if (!mounted) return;
      setState(() {
        _items = asList(response);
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

  Future<List<Map<String, dynamic>>> _loadSubmissions() async {
    final responses = await Future.wait([
      ApiService.get('/academics/homework/submissions', token: _token),
      ApiService.get('/academics/assignments/submissions', token: _token),
    ]);
    return [
      ...asList(
        responses[0],
      ).map((submission) => {...submission, 'submissionType': 'homework'}),
      ...asList(
        responses[1],
      ).map((submission) => {...submission, 'submissionType': 'assignments'}),
    ];
  }

  Future<void> _createRecord() async {
    final fields = switch (_selectedSection) {
      0 => <_FormField>[
        const _FormField('subject', 'Subject'),
        const _FormField('title', 'Homework title'),
        const _FormField('description', 'Instructions'),
        const _FormField('className', 'Class (e.g. Class 8)'),
        const _FormField('section', 'Section (optional)', optional: true),
        _FormField(
          'dueDate',
          'Due date (YYYY-MM-DD)',
          initial: DateFormat(
            'yyyy-MM-dd',
          ).format(DateTime.now().add(const Duration(days: 3))),
        ),
      ],
      1 => <_FormField>[
        const _FormField('subject', 'Subject'),
        const _FormField('title', 'Assignment title'),
        const _FormField('description', 'Instructions'),
        const _FormField('className', 'Class (e.g. Class 8)'),
        const _FormField('section', 'Section (optional)', optional: true),
        const _FormField('maxMarks', 'Maximum marks', initial: '100'),
        _FormField(
          'dueDate',
          'Due date (YYYY-MM-DD)',
          initial: DateFormat(
            'yyyy-MM-dd',
          ).format(DateTime.now().add(const Duration(days: 7))),
        ),
      ],
      2 => <_FormField>[
        const _FormField('name', 'Exam name'),
        const _FormField('type', 'Exam type', initial: 'UNIT_TEST'),
        _FormField(
          'startDate',
          'Start date (YYYY-MM-DD)',
          initial: DateFormat('yyyy-MM-dd').format(DateTime.now()),
        ),
        _FormField(
          'endDate',
          'End date (YYYY-MM-DD)',
          initial: DateFormat(
            'yyyy-MM-dd',
          ).format(DateTime.now().add(const Duration(days: 1))),
        ),
      ],
      4 => <_FormField>[
        const _FormField('subject', 'Subject'),
        const _FormField('title', 'Material title'),
        const _FormField('description', 'Description'),
        const _FormField('fileType', 'File type (PDF, VIDEO, LINK)'),
        const _FormField('url', 'Material URL (https://...)'),
        const _FormField('fileName', 'File name (optional)', optional: true),
        const _FormField('className', 'Class (optional)', optional: true),
        const _FormField('section', 'Section (optional)', optional: true),
      ],
      _ => <_FormField>[],
    };

    final controllers = {
      for (final field in fields)
        field.key: TextEditingController(text: field.initial),
    };
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Create ${_sections[_selectedSection].toLowerCase()}'),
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
                        maxLines: field.key == 'description' ? 3 : 1,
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
                if (value.isNotEmpty) result[field.key] = value;
              }
              Navigator.pop(context, result);
            },
            child: const Text('Publish'),
          ),
        ],
      ),
    );
    for (final controller in controllers.values) {
      controller.dispose();
    }
    if (values == null) return;

    final paths = {
      0: '/academics/homework',
      1: '/academics/assignments',
      2: '/academics/exams',
      4: '/academics/study-materials',
    };
    if (_selectedSection == 1) {
      final maxMarks = double.tryParse(values['maxMarks'] ?? '');
      if (maxMarks == null || maxMarks <= 0) {
        _showMessage('Maximum marks must be greater than zero.');
        return;
      }
      values['maxMarks'] = maxMarks.toString();
    }
    if (_selectedSection == 2 && values['type'] != null) {
      values['type'] = values['type']!.toUpperCase();
    }
    if (_selectedSection == 4) {
      if (values['fileType'] != null) {
        values['fileType'] = values['fileType']!.toUpperCase();
      }
      final uri = Uri.tryParse(values['url'] ?? '');
      if (uri == null ||
          !uri.hasScheme ||
          !['https', 'http'].contains(uri.scheme)) {
        _showMessage('Enter a valid http or https material URL.');
        return;
      }
      values['url'] = uri.toString();
    }

    setState(() => _saving = true);
    try {
      await ApiService.post(
        paths[_selectedSection]!,
        token: _token,
        body: values,
      );
      if (mounted) {
        _showMessage('${_sections[_selectedSection]} published.');
        await _load();
      }
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _submitLink(Map<String, dynamic> item) async {
    final urlController = TextEditingController();
    final nameController = TextEditingController();
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Submit your work'),
        content: SizedBox(
          width: 400,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: urlController,
                keyboardType: TextInputType.url,
                decoration: const InputDecoration(
                  labelText: 'File link (https://...)',
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: nameController,
                decoration: const InputDecoration(labelText: 'File name'),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              final uri = Uri.tryParse(urlController.text.trim());
              if (uri == null ||
                  !uri.hasScheme ||
                  !['https', 'http'].contains(uri.scheme) ||
                  nameController.text.trim().isEmpty) {
                return;
              }
              Navigator.pop(context, {
                'fileUrl': uri.toString(),
                'fileName': nameController.text.trim(),
              });
            },
            child: const Text('Submit'),
          ),
        ],
      ),
    );
    urlController.dispose();
    nameController.dispose();
    if (values == null) return;

    final id = item['_id']?.toString() ?? '';
    if (id.isEmpty) {
      _showMessage('This item cannot be submitted because it has no ID.');
      return;
    }
    final resource = _selectedSection == 0 ? 'homework' : 'assignments';
    setState(() => _saving = true);
    try {
      await ApiService.post(
        '/academics/$resource/$id/submissions',
        token: _token,
        body: values,
      );
      if (mounted) _showMessage('Work submitted successfully.');
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _gradeSubmission(Map<String, dynamic> item) async {
    final marksController = TextEditingController();
    final feedbackController = TextEditingController();
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Grade submission'),
        content: SizedBox(
          width: 400,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: marksController,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                decoration: const InputDecoration(labelText: 'Marks'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: feedbackController,
                minLines: 2,
                maxLines: 4,
                decoration: const InputDecoration(labelText: 'Feedback'),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              final marks = double.tryParse(marksController.text.trim());
              final feedback = feedbackController.text.trim();
              if (marks == null || marks <= 0 || feedback.isEmpty) return;
              Navigator.pop(context, {
                'marks': marks.toString(),
                'feedback': feedback,
              });
            },
            child: const Text('Save grade'),
          ),
        ],
      ),
    );
    marksController.dispose();
    feedbackController.dispose();
    if (values == null) return;

    final id = item['_id']?.toString() ?? '';
    final type = item['submissionType']?.toString();
    if (id.isEmpty || !['homework', 'assignments'].contains(type)) {
      _showMessage(
        'This submission cannot be graded because its details are invalid.',
      );
      return;
    }
    final body = type == 'homework'
        ? {'score': values['marks'], 'feedback': values['feedback']}
        : {'marksObtained': values['marks'], 'feedback': values['feedback']};
    setState(() => _saving = true);
    try {
      await ApiService.patch(
        '/academics/$type/submissions/$id/grade',
        token: _token,
        body: body,
      );
      if (mounted) {
        _showMessage('Submission graded.');
        await _load();
      }
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _archiveMaterial(Map<String, dynamic> item) async {
    final id = item['_id']?.toString() ?? '';
    if (id.isEmpty) return;
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Archive study material?'),
        content: const Text('Archived material will no longer be published.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Archive'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    try {
      await ApiService.delete('/academics/study-materials/$id', token: _token);
      if (mounted) {
        _showMessage('Study material archived.');
        await _load();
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

  Future<void> _saveMaterialOffline(Map<String, dynamic> item) async {
    final id = item['_id']?.toString() ?? item['url']?.toString() ?? '';
    final rawUrl = item['url']?.toString() ?? '';
    final uri = Uri.tryParse(rawUrl);
    final fileName =
        (item['fileName']?.toString().isNotEmpty == true
                ? item['fileName'].toString()
                : uri == null || uri.pathSegments.isEmpty
                ? ''
                : uri.pathSegments.last)
            .replaceAll(RegExp(r'[^A-Za-z0-9._-]'), '_');
    final extension = fileName.contains('.') ? fileName.split('.').last : '';
    final safeName = fileName.isEmpty || extension.length > 8
        ? 'material.bin'
        : fileName;
    final safeId = id.replaceAll(RegExp(r'[^A-Za-z0-9_-]'), '_');

    setState(() => _downloadingMaterialId = id);
    try {
      final directory = await getApplicationSupportDirectory();
      final offlineDirectory = Directory(
        '${directory.path}${Platform.pathSeparator}offline_materials',
      );
      await offlineDirectory.create(recursive: true);
      final localFile = File(
        '${offlineDirectory.path}${Platform.pathSeparator}${safeId}_$safeName',
      );
      if (!await localFile.exists()) {
        if (uri == null ||
            !{'http', 'https'}.contains(uri.scheme.toLowerCase()) ||
            uri.host.isEmpty ||
            uri.userInfo.isNotEmpty) {
          throw const FormatException(
            'This material has no valid downloadable URL.',
          );
        }
        if (extension.isEmpty || extension.length > 8) {
          throw const FormatException(
            'Only direct file links can be saved for offline use.',
          );
        }
        final response = await http.get(uri).timeout(const Duration(seconds: 60));
        if (response.statusCode < 200 || response.statusCode >= 300) {
          throw HttpException(
            'The material server returned ${response.statusCode}.',
          );
        }
        if (response.bodyBytes.isEmpty) {
          throw const FormatException('The downloaded file is empty.');
        }
        if (response.bodyBytes.length > 50 * 1024 * 1024) {
          throw const FormatException(
            'The file is larger than the 50 MB limit.',
          );
        }
        final contentType =
            response.headers['content-type']?.toLowerCase() ?? '';
        if (contentType.contains('text/html')) {
          throw const FormatException(
            'This URL is a web page, not a downloadable file.',
          );
        }
        await localFile.writeAsBytes(response.bodyBytes, flush: true);
      }

      final openResult = await OpenFilex.open(localFile.path);
      if (openResult.type != ResultType.done) {
        throw FileSystemException(openResult.message, localFile.path);
      }
      if (mounted) {
        _showMessage('Opened $safeName. It is saved for offline access.');
      }
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not save this material: $error');
    } finally {
      if (mounted) setState(() => _downloadingMaterialId = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final canSubmit = _user.isStudent && _selectedSection < 2;
    final canCreate =
        _canPublish && (_selectedSection < 3 || _selectedSection == 4);
    final canGrade = _canGrade && _selectedSection == 6;
    final visibleSectionCount = _canGrade
        ? _sections.length
        : _sections.length - 1;

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded ? null : AppBar(title: const Text('Academics')),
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
                      title: 'Academics Hub',
                      subtitle:
                          'Daily homework, exams, grades, and classroom resources.',
                      accent: _sectionAccent,
                      pills: [
                        AppBannerPill(
                          icon: _sectionIcon,
                          label: _sections[_selectedSection],
                        ),
                        AppBannerPill(
                          icon: Icons.layers_rounded,
                          label: '${_items.length} Records',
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
                        visibleSectionCount,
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
            else if (_items.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: _sectionIcon,
                    message:
                        'No ${_sections[_selectedSection].toLowerCase()} available right now.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: _items.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) =>
                      _buildItem(_items[index], canSubmit, canGrade),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: canCreate
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createRecord,
              icon: Icon(
                _selectedSection == 4
                    ? Icons.upload_file_rounded
                    : Icons.add_rounded,
              ),
              label: Text(
                _saving
                    ? 'Saving...'
                    : _selectedSection == 4
                    ? 'Add material'
                    : 'Create',
              ),
            )
          : null,
    );
  }

  Widget _buildItem(Map<String, dynamic> item, bool canSubmit, bool canGrade) {
    final homework = asMap(item['homeworkId']);
    final assignment = asMap(item['assignmentId']);
    final student = asMap(item['studentId']);
    final accent = _sectionAccent;

    final title = switch (_selectedSection) {
      0 || 1 => item['title']?.toString() ?? 'Academic task',
      2 => item['name']?.toString() ?? 'Exam',
      3 => item['subject']?.toString() ?? 'Result',
      4 => item['title']?.toString() ?? 'Study material',
      5 => item['chapterName']?.toString() ?? 'Lesson plan',
      6 =>
        (item['submissionType'] == 'homework'
                    ? homework['title']
                    : assignment['title'])
                ?.toString() ??
            'Submission',
      _ => 'Academic record',
    };
    final subtitle = switch (_selectedSection) {
      0 || 1 =>
        '${item['subject'] ?? ''} • ${item['className'] ?? ''} ${item['section'] ?? ''}'
            .trim(),
      2 => item['type']?.toString() ?? '',
      3 => 'Exam ${item['examId'] ?? ''}',
      4 =>
        '${item['subject'] ?? ''} • ${item['className'] ?? 'All classes'}',
      5 => '${item['subject'] ?? ''} • ${item['className'] ?? ''}',
      6 =>
        '${student['name'] ?? 'Student'} • ${item['submissionType'] ?? ''}',
      _ => '',
    };
    final description = switch (_selectedSection) {
      0 || 1 => item['description']?.toString() ?? '',
      2 =>
        '${_formatDate(item['startDate'])} – ${_formatDate(item['endDate'])}',
      3 =>
        '${item['marksObtained'] ?? 0} / ${item['maximumMarks'] ?? 100} marks',
      4 => item['description']?.toString() ?? item['url']?.toString() ?? '',
      5 => '${item['progressPercentage'] ?? 0}% completed',
      6 =>
        item['feedback']?.toString() ??
            'Submitted ${_formatDate(item['submittedAt'])}',
      _ => '',
    };
    final badgeText = switch (_selectedSection) {
      4 => (item['fileType'] ?? 'RESOURCE').toString().toUpperCase(),
      5 => (item['status'] ?? 'PLANNED').toString().toUpperCase(),
      6 => (item['status'] ?? 'SUBMITTED').toString().toUpperCase(),
      _ => item['dueDate'] != null ? 'Due ${_formatDate(item['dueDate'])}' : '',
    };

    return AppCard(
      padding: const EdgeInsets.all(15),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: accent.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(_sectionIcon, color: accent, size: 20),
              ),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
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
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextMuted,
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (badgeText.isNotEmpty) ...[
                const SizedBox(width: 8),
                AppStatusPill(label: badgeText, color: accent),
              ],
            ],
          ),
          if (description.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: appSurfaceMuted,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: appCardBorder),
              ),
              child: Text(
                description,
                style: GoogleFonts.plusJakartaSans(
                  color: appTextMuted,
                  fontSize: 12.5,
                  height: 1.4,
                ),
              ),
            ),
          ],
          if (canSubmit ||
              canGrade ||
              (_selectedSection == 4 && (_canPublish || _user.isStudent))) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                if (canSubmit)
                  FilledButton.tonalIcon(
                    onPressed: _saving ? null : () => _submitLink(item),
                    icon: const Icon(Icons.upload_file_rounded, size: 16),
                    label: const Text('Submit link'),
                  ),
                if (canGrade)
                  FilledButton.tonalIcon(
                    onPressed: _saving ? null : () => _gradeSubmission(item),
                    icon: const Icon(Icons.fact_check_rounded, size: 16),
                    label: const Text('Grade'),
                  ),
                if (_selectedSection == 4 && _canPublish)
                  OutlinedButton.icon(
                    onPressed: _saving ? null : () => _archiveMaterial(item),
                    icon: const Icon(Icons.archive_outlined, size: 16),
                    label: const Text('Archive'),
                  ),
                if (_selectedSection == 4 && _user.isStudent)
                  OutlinedButton.icon(
                    onPressed:
                        _downloadingMaterialId == item['_id']?.toString()
                        ? null
                        : () => _saveMaterialOffline(item),
                    icon: _downloadingMaterialId == item['_id']?.toString()
                        ? const SizedBox(
                            width: 15,
                            height: 15,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : const Icon(
                            Icons.download_for_offline_outlined,
                            size: 16,
                          ),
                    label: Text(
                      _downloadingMaterialId == item['_id']?.toString()
                          ? 'Saving...'
                          : 'Open / save offline',
                    ),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  String _formatDate(dynamic value) {
    final date = DateTime.tryParse(value?.toString() ?? '');
    return date == null
        ? 'Date not set'
        : DateFormat('d MMM yyyy').format(date);
  }
}

class _FormField {
  final String key;
  final String label;
  final String initial;
  final bool optional;

  const _FormField(
    this.key,
    this.label, {
    this.initial = '',
    this.optional = false,
  });
}
