import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

class LeaveRequestsScreen extends StatefulWidget {
  const LeaveRequestsScreen({super.key});

  @override
  State<LeaveRequestsScreen> createState() => _LeaveRequestsScreenState();
}

class _LeaveRequestsScreenState extends State<LeaveRequestsScreen> {
  final _dateFormat = DateFormat('d MMM yyyy');
  List<Map<String, dynamic>> _requests = [];
  List<Map<String, dynamic>> _children = [];
  bool _loading = true;
  bool _saving = false;
  String? _error;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canReview => _user.isDirector;
  bool get _canApply => _user.isTeacher || _user.isStudent || _user.isParent;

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
      final requestsFuture = ApiService.get('/teachers/leaves', token: _token);
      final childrenFuture = _user.isParent
          ? ApiService.get('/parents/profile/me', token: _token)
          : Future<dynamic>.value(null);
      final results = await Future.wait([requestsFuture, childrenFuture]);
      if (!mounted) return;
      final parentProfile = results[1];
      setState(() {
        _requests = _asList(results[0]);
        _children = parentProfile is Map
            ? _asList(parentProfile['children'])
            : [];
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
        _error = 'Unable to load leave requests: $error';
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

  Future<void> _apply() async {
    final reasonController = TextEditingController();
    final contactController = TextEditingController(text: _user.phone ?? '');
    var leaveType = 'Casual Leave';
    var startDate = DateTime.now();
    var endDate = DateTime.now();
    var studentId = _children.isEmpty
        ? null
        : _children.first['_id']?.toString() ??
              _children.first['id']?.toString();

    final request = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Apply for leave'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_user.isParent) ...[
                    DropdownButtonFormField<String>(
                      initialValue: studentId,
                      decoration: const InputDecoration(labelText: 'Child'),
                      items: _children
                          .map((child) {
                            final id =
                                child['_id']?.toString() ??
                                child['id']?.toString();
                            if (id == null || id.isEmpty) return null;
                            return DropdownMenuItem(
                              value: id,
                              child: Text(child['name']?.toString() ?? 'Child'),
                            );
                          })
                          .whereType<DropdownMenuItem<String>>()
                          .toList(),
                      onChanged: (value) =>
                          setDialogState(() => studentId = value),
                    ),
                    const SizedBox(height: 12),
                  ],
                  DropdownButtonFormField<String>(
                    initialValue: leaveType,
                    decoration: const InputDecoration(labelText: 'Leave type'),
                    items:
                        const [
                              'Casual Leave',
                              'Medical Leave',
                              'Family Leave',
                              'Other',
                            ]
                            .map(
                              (type) => DropdownMenuItem(
                                value: type,
                                child: Text(type),
                              ),
                            )
                            .toList(),
                    onChanged: (value) {
                      if (value != null) {
                        setDialogState(() => leaveType = value);
                      }
                    },
                  ),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () async {
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: startDate,
                        firstDate: DateTime(2000),
                        lastDate: DateTime(2100),
                      );
                      if (picked != null) {
                        setDialogState(() {
                          startDate = picked;
                          if (endDate.isBefore(startDate)) endDate = picked;
                        });
                      }
                    },
                    icon: const Icon(Icons.event_outlined),
                    label: Text('From ${_dateFormat.format(startDate)}'),
                  ),
                  OutlinedButton.icon(
                    onPressed: () async {
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: endDate.isBefore(startDate)
                            ? startDate
                            : endDate,
                        firstDate: startDate,
                        lastDate: DateTime(2100),
                      );
                      if (picked != null) {
                        setDialogState(() => endDate = picked);
                      }
                    },
                    icon: const Icon(Icons.event_available_outlined),
                    label: Text('To ${_dateFormat.format(endDate)}'),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: reasonController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Reason',
                      alignLabelWithHint: true,
                    ),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: contactController,
                    keyboardType: TextInputType.phone,
                    decoration: const InputDecoration(
                      labelText: 'Contact phone (optional)',
                    ),
                  ),
                ],
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                final reason = reasonController.text.trim();
                if (reason.isEmpty ||
                    endDate.isBefore(startDate) ||
                    (_user.isParent && studentId == null)) {
                  return;
                }
                Navigator.pop(dialogContext, {
                  'leaveType': leaveType,
                  'startDate': DateFormat('yyyy-MM-dd').format(startDate),
                  'endDate': DateFormat('yyyy-MM-dd').format(endDate),
                  'reason': reason,
                  'contactPhone': contactController.text.trim(),
                  if (_user.isParent) 'studentId': studentId,
                });
              },
              child: const Text('Submit'),
            ),
          ],
        ),
      ),
    );
    reasonController.dispose();
    contactController.dispose();
    if (request == null) return;

    setState(() => _saving = true);
    try {
      await ApiService.post('/teachers/leaves', token: _token, body: request);
      if (!mounted) return;
      _showMessage('Leave request submitted.');
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not submit leave request: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _updateStatus(
    Map<String, dynamic> request,
    String status,
  ) async {
    final id = request['_id']?.toString() ?? '';
    if (id.isEmpty) return;
    setState(() => _saving = true);
    try {
      await ApiService.patch(
        '/teachers/leaves/$id/status',
        token: _token,
        body: {'status': status},
      );
      if (mounted) await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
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
    return Scaffold(
      appBar: AppBar(title: const Text('Leave requests')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Padding(
                    padding: const EdgeInsets.all(24),
                    child: Text(_error!, textAlign: TextAlign.center),
                  ),
                  OutlinedButton.icon(
                    onPressed: _load,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Retry'),
                  ),
                ],
              ),
            )
          : _requests.isEmpty
          ? RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                children: const [
                  SizedBox(height: 180),
                  Center(child: Text('No leave requests yet.')),
                ],
              ),
            )
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView.builder(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(12),
                itemCount: _requests.length,
                itemBuilder: (context, index) =>
                    _buildRequestCard(_requests[index]),
              ),
            ),
      floatingActionButton: _canApply
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _apply,
              icon: const Icon(Icons.add),
              label: Text(_saving ? 'Saving...' : 'Apply'),
            )
          : null,
    );
  }

  Widget _buildRequestCard(Map<String, dynamic> request) {
    final start = DateTime.tryParse(request['startDate']?.toString() ?? '');
    final end = DateTime.tryParse(request['endDate']?.toString() ?? '');
    final status = (request['status'] ?? 'PENDING').toString().toUpperCase();
    final applicant = request['studentName']?.toString().isNotEmpty == true
        ? request['studentName'].toString()
        : request['teacherName']?.toString() ??
              request['applicantName']?.toString() ??
              'Applicant';
    final dateText = start == null
        ? 'Dates unavailable'
        : '${_dateFormat.format(start)}${end != null && end != start ? ' – ${_dateFormat.format(end)}' : ''}';
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    applicant,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                Chip(label: Text(status), visualDensity: VisualDensity.compact),
              ],
            ),
            Text('${request['leaveType'] ?? 'Leave'} • $dateText'),
            if (request['classSection'] != null)
              Text(request['classSection'].toString()),
            const SizedBox(height: 8),
            Text(request['reason']?.toString() ?? ''),
            if (_canReview && status == 'PENDING') ...[
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  TextButton(
                    onPressed: _saving
                        ? null
                        : () => _updateStatus(request, 'REJECTED'),
                    child: const Text('Reject'),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: _saving
                        ? null
                        : () => _updateStatus(request, 'APPROVED'),
                    child: const Text('Approve'),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}
