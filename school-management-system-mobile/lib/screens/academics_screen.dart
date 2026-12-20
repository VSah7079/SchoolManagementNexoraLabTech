import 'dart:io';

import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:http/http.dart' as http;
import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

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
        _items = _asList(response);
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

  List<Map<String, dynamic>> _asList(dynamic value) {
    if (value is! List) return [];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
  }

  Future<List<Map<String, dynamic>>> _loadSubmissions() async {
    final responses = await Future.wait([
      ApiService.get('/academics/homework/submissions', token: _token),
      ApiService.get('/academics/assignments/submissions', token: _token),
    ]);
    return [
      ..._asList(
        responses[0],
      ).map((submission) => {...submission, 'submissionType': 'homework'}),
      ..._asList(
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
        content: SingleChildScrollView(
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
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: urlController,
              keyboardType: TextInputType.url,
              decoration: const InputDecoration(
                labelText: 'File link (https://...)',
              ),
            ),
            TextField(
              controller: nameController,
              decoration: const InputDecoration(labelText: 'File name'),
            ),
          ],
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
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: marksController,
              keyboardType: const TextInputType.numberWithOptions(
                decimal: true,
              ),
              decoration: const InputDecoration(labelText: 'Marks'),
            ),
            TextField(
              controller: feedbackController,
              minLines: 2,
              maxLines: 4,
              decoration: const InputDecoration(labelText: 'Feedback'),
            ),
          ],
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
      body: Column(
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(
              children: List.generate(visibleSectionCount, (index) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(_sections[index]),
                    selected: _selectedSection == index,
                    onSelected: (_) {
                      setState(() => _selectedSection = index);
                      _load();
                    },
                  ),
                );
              }),
            ),
          ),
          Expanded(child: _buildBody(canSubmit, canGrade)),
        ],
      ),
      floatingActionButton: canCreate
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createRecord,
              icon: Icon(_selectedSection == 4 ? Icons.upload_file : Icons.add),
              label: Text(
                _saving
                    ? 'Saving'
                    : _selectedSection == 4
                    ? 'Add material'
                    : 'Create',
              ),
            )
          : null,
    );
  }

  Widget _buildBody(bool canSubmit, bool canGrade) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(_error!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: _load,
                icon: const Icon(Icons.refresh),
                label: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }
    if (_items.isEmpty) {
      return Center(
        child: Text(
          'No ${_sections[_selectedSection].toLowerCase()} available.',
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: _items
            .map((item) => _buildItem(item, canSubmit, canGrade))
            .toList(),
      ),
    );
  }

  Widget _buildItem(Map<String, dynamic> item, bool canSubmit, bool canGrade) {
    final homework = _asMap(item['homeworkId']);
    final assignment = _asMap(item['assignmentId']);
    final student = _asMap(item['studentId']);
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
        '${item['subject'] ?? ''} • ${item['className'] ?? ''} ${item['section'] ?? ''}',
      2 => item['type']?.toString() ?? '',
      3 => 'Exam ${item['examId'] ?? ''}',
      4 =>
        '${item['subject'] ?? ''} • ${item['fileType'] ?? ''} • ${item['className'] ?? 'All classes'}',
      5 =>
        '${item['subject'] ?? ''} • ${item['className'] ?? ''} • ${item['status'] ?? 'PLANNED'}',
      6 =>
        '${student['name'] ?? 'Student'} • ${item['submissionType'] ?? ''} • ${item['status'] ?? 'SUBMITTED'}',
      _ => '',
    };
    final description = switch (_selectedSection) {
      0 || 1 => item['description']?.toString() ?? '',
      2 =>
        '${_formatDate(item['startDate'])} – ${_formatDate(item['endDate'])}',
      3 =>
        '${item['marksObtained'] ?? 0} / ${item['maximumMarks'] ?? 100} marks',
      4 => item['description']?.toString() ?? item['url']?.toString() ?? '',
      5 => '${item['progressPercentage'] ?? 0}% complete',
      6 =>
        item['feedback']?.toString() ??
            'Submitted ${_formatDate(item['submittedAt'])}',
      _ => '',
    };

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 4),
            Text(subtitle, style: Theme.of(context).textTheme.labelMedium),
            if (description.isNotEmpty) ...[
              const SizedBox(height: 8),
              Text(description),
            ],
            if (item['dueDate'] != null) ...[
              const SizedBox(height: 8),
              Text('Due ${_formatDate(item['dueDate'])}'),
            ],
            if (canSubmit ||
                canGrade ||
                (_selectedSection == 4 && (_canPublish || _user.isStudent)))
              Align(
                alignment: Alignment.centerRight,
                child: Wrap(
                  spacing: 8,
                  children: [
                    if (canSubmit)
                      TextButton.icon(
                        onPressed: _saving ? null : () => _submitLink(item),
                        icon: const Icon(Icons.upload_file_outlined),
                        label: const Text('Submit link'),
                      ),
                    if (canGrade)
                      TextButton.icon(
                        onPressed: _saving
                            ? null
                            : () => _gradeSubmission(item),
                        icon: const Icon(Icons.fact_check_outlined),
                        label: const Text('Grade'),
                      ),
                    if (_selectedSection == 4 && _canPublish)
                      TextButton.icon(
                        onPressed: _saving
                            ? null
                            : () => _archiveMaterial(item),
                        icon: const Icon(Icons.archive_outlined),
                        label: const Text('Archive'),
                      ),
                    if (_selectedSection == 4 && _user.isStudent)
                      TextButton.icon(
                        onPressed:
                            _downloadingMaterialId == item['_id']?.toString()
                            ? null
                            : () => _saveMaterialOffline(item),
                        icon: _downloadingMaterialId == item['_id']?.toString()
                            ? const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                ),
                              )
                            : const Icon(Icons.download_for_offline_outlined),
                        label: Text(
                          _downloadingMaterialId == item['_id']?.toString()
                              ? 'Saving'
                              : 'Open / save offline',
                        ),
                      ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }

  Map<String, dynamic> _asMap(dynamic value) {
    if (value is Map) return Map<String, dynamic>.from(value);
    return {};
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
