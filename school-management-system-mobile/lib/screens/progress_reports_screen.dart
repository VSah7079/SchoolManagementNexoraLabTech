import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

class ProgressReportsScreen extends StatefulWidget {
  final bool embedded;

  const ProgressReportsScreen({super.key, this.embedded = false});

  @override
  State<ProgressReportsScreen> createState() => _ProgressReportsScreenState();
}

class _ProgressReportsScreenState extends State<ProgressReportsScreen> {
  List<Map<String, dynamic>> _results = [];
  List<Map<String, dynamic>> _exams = [];
  List<Map<String, dynamic>> _children = [];
  List<Map<String, dynamic>> _students = [];
  bool _loading = true;
  String? _error;
  String? _selectedStudentId;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canSeeAll => _user.isDirector || _user.isTeacher;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({String? studentId}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final requests = <Future<dynamic>>[
        ApiService.get(
          '/academics/results',
          token: _token,
          queryParameters: _user.isParent && studentId != null
              ? {'studentId': studentId}
              : null,
        ),
        ApiService.get('/academics/exams', token: _token),
      ];
      if (_user.isParent) {
        requests.add(ApiService.get('/parents/profile/me', token: _token));
      } else if (_canSeeAll) {
        requests.add(ApiService.get('/students', token: _token));
      }
      final responses = await Future.wait(requests);
      if (!mounted) return;
      final parentData = _user.isParent ? responses[2] : null;
      final studentData = _canSeeAll ? responses[2] : null;
      final List<Map<String, dynamic>> children = parentData is Map
          ? _asList(parentData['children'])
          : <Map<String, dynamic>>[];
      final nextStudentId = _user.isParent
          ? studentId ??
                (children.isNotEmpty
                    ? children.first['_id']?.toString() ??
                          children.first['id']?.toString()
                    : null)
          : null;
      if (_user.isParent &&
          studentId == null &&
          nextStudentId != null &&
          children.length > 1) {
        final filtered = await ApiService.get(
          '/academics/results',
          token: _token,
          queryParameters: {'studentId': nextStudentId},
        );
        if (!mounted) return;
        setState(() {
          _results = _asList(filtered);
          _exams = _asList(responses[1]);
          _children = children;
          _selectedStudentId = nextStudentId;
          _loading = false;
        });
        return;
      }
      setState(() {
        _results = _asList(responses[0]);
        _exams = _asList(responses[1]);
        _children = children;
        _students = _asList(studentData);
        _selectedStudentId = nextStudentId;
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
        _error = 'Unable to load progress reports: $error';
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

  String _idOf(dynamic value) {
    if (value is Map) {
      return value['_id']?.toString() ?? value['id']?.toString() ?? '';
    }
    return value?.toString() ?? '';
  }

  String _studentName(dynamic value) {
    if (value is Map) return value['name']?.toString() ?? 'Student';
    final id = _idOf(value);
    for (final student in _students) {
      if (_idOf(student) == id) return student['name']?.toString() ?? 'Student';
    }
    return _user.isStudent ? _user.name : 'Student';
  }

  Future<void> _selectChild(String? studentId) async {
    if (studentId == null || studentId == _selectedStudentId) return;
    setState(() => _selectedStudentId = studentId);
    await _load(studentId: studentId);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(title: const Text('Progress reports')),
      body: Column(
        children: [
          if (_user.isParent && _children.isNotEmpty)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
              child: DropdownButtonFormField<String>(
                initialValue: _selectedStudentId,
                decoration: const InputDecoration(labelText: 'Student'),
                items: _children
                    .map((child) {
                      final id = _idOf(child);
                      if (id.isEmpty) return null;
                      return DropdownMenuItem(
                        value: id,
                        child: Text(child['name']?.toString() ?? 'Student'),
                      );
                    })
                    .whereType<DropdownMenuItem<String>>()
                    .toList(),
                onChanged: _loading ? null : _selectChild,
              ),
            ),
          Expanded(child: _buildBody()),
        ],
      ),
    );
  }

  Widget _buildBody() {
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
                onPressed: () => _load(studentId: _selectedStudentId),
                icon: const Icon(Icons.refresh),
                label: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }
    if (_results.isEmpty) {
      return RefreshIndicator(
        onRefresh: () => _load(studentId: _selectedStudentId),
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          children: const [
            SizedBox(height: 180),
            Center(child: Text('No published results yet.')),
          ],
        ),
      );
    }

    final grouped = <String, List<Map<String, dynamic>>>{};
    for (final result in _results) {
      grouped.putIfAbsent(_idOf(result['examId']), () => []).add(result);
    }
    final examsById = {for (final exam in _exams) _idOf(exam): exam};
    final examIds = grouped.keys.toList()
      ..sort((a, b) {
        final first = examsById[a]?['startDate']?.toString() ?? '';
        final second = examsById[b]?['startDate']?.toString() ?? '';
        return second.compareTo(first);
      });

    return RefreshIndicator(
      onRefresh: () => _load(studentId: _selectedStudentId),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(12),
        children: [
          for (final examId in examIds)
            _buildExamCard(examsById[examId], grouped[examId]!),
        ],
      ),
    );
  }

  Widget _buildExamCard(
    Map<String, dynamic>? exam,
    List<Map<String, dynamic>> results,
  ) {
    final totalObtained = results.fold<double>(
      0,
      (total, result) => total + _number(result['marksObtained']),
    );
    final totalMaximum = results.fold<double>(
      0,
      (total, result) => total + _number(result['maximumMarks']),
    );
    final percentage = totalMaximum <= 0
        ? 0
        : totalObtained * 100 / totalMaximum;
    final startDate = DateTime.tryParse(exam?['startDate']?.toString() ?? '');
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              exam?['name']?.toString() ?? 'Examination',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 4),
            Text(
              [
                    exam?['type']?.toString(),
                    if (startDate != null)
                      DateFormat('d MMM yyyy').format(startDate),
                  ]
                  .whereType<String>()
                  .where((text) => text.isNotEmpty)
                  .join(' • '),
            ),
            const SizedBox(height: 8),
            Text(
              '${totalObtained.toStringAsFixed(0)} / ${totalMaximum.toStringAsFixed(0)} marks • ${percentage.toStringAsFixed(1)}%',
              style: Theme.of(context).textTheme.titleSmall,
            ),
            const Divider(height: 20),
            for (final result in results)
              ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(result['subject']?.toString() ?? 'Subject'),
                subtitle: _canSeeAll
                    ? Text(_studentName(result['studentId']))
                    : null,
                trailing: Text(
                  '${_number(result['marksObtained']).toStringAsFixed(0)} / ${_number(result['maximumMarks']).toStringAsFixed(0)}',
                ),
              ),
          ],
        ),
      ),
    );
  }

  double _number(dynamic value) =>
      value is num ? value.toDouble() : double.tryParse('$value') ?? 0;
}
