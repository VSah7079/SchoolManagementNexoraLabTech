import 'package:flutter/material.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class ApprovalCenterScreen extends StatefulWidget {
  const ApprovalCenterScreen({super.key});

  @override
  State<ApprovalCenterScreen> createState() => _ApprovalCenterScreenState();
}

class _ApprovalCenterScreenState extends State<ApprovalCenterScreen> {
  bool _loading = true;
  bool _saving = false;
  String? _error;
  List<Map<String, dynamic>> _admissions = [];
  List<Map<String, dynamic>> _leaveRequests = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canReviewAdmissions =>
      _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';
  bool get _canReviewLeaves =>
      _user.role == 'DIRECTOR' ||
      _user.role == 'PRINCIPAL' ||
      _user.role == 'ADMIN';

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
      final responses = await Future.wait([
        ApiService.get('/admissions', token: _token),
        ApiService.get(
          '/teachers/leaves',
          token: _token,
          queryParameters: const {'status': 'PENDING'},
        ),
      ]);
      if (!mounted) return;
      setState(() {
        _admissions = asList(responses[0])
            .where(
              (item) => item['status']?.toString().toUpperCase() == 'VERIFIED',
            )
            .toList();
        _leaveRequests = asList(responses[1])
            .where(
              (item) => item['status']?.toString().toUpperCase() == 'PENDING',
            )
            .toList();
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
        _error = 'Unable to load pending approvals: $error';
        _loading = false;
      });
    }
  }

  Future<void> _updateAdmission(
    Map<String, dynamic> admission,
    String status,
  ) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(
          '${status == 'APPROVED' ? 'Approve' : 'Reject'} admission?',
        ),
        content: Text(
          '${admission['studentName'] ?? 'This applicant'} will be marked ${status.toLowerCase()}.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(status == 'APPROVED' ? 'Approve' : 'Reject'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    final id = idOf(admission);
    if (id.isEmpty) {
      _showMessage('This admission request is missing its record ID.');
      return;
    }
    await _runReview(
      () => ApiService.patch(
        '/admissions/$id/status',
        token: _token,
        body: {'status': status},
      ),
      successMessage: 'Admission ${status.toLowerCase()}.',
    );
  }

  Future<void> _updateLeave(Map<String, dynamic> request, String status) async {
    final remarksController = TextEditingController();
    final remarks = await showDialog<String?>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('${status == 'APPROVED' ? 'Approve' : 'Reject'} leave?'),
        content: TextField(
          controller: remarksController,
          maxLines: 3,
          decoration: const InputDecoration(
            labelText: 'Remarks (optional)',
            alignLabelWithHint: true,
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () =>
                Navigator.pop(context, remarksController.text.trim()),
            child: Text(status == 'APPROVED' ? 'Approve' : 'Reject'),
          ),
        ],
      ),
    );
    remarksController.dispose();
    if (remarks == null) return;
    final id = idOf(request);
    if (id.isEmpty) {
      _showMessage('This leave request is missing its record ID.');
      return;
    }
    await _runReview(
      () => ApiService.patch(
        '/teachers/leaves/$id/status',
        token: _token,
        body: {'status': status, if (remarks.isNotEmpty) 'remarks': remarks},
      ),
      successMessage: 'Leave request ${status.toLowerCase()}.',
    );
  }

  Future<void> _runReview(
    Future<dynamic> Function() action, {
    required String successMessage,
  }) async {
    setState(() => _saving = true);
    try {
      await action();
      if (!mounted) return;
      _showMessage(successMessage);
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not update approval: $error');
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
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Approval center'),
          actions: [
            IconButton(
              tooltip: 'Refresh approvals',
              onPressed: _loading ? null : _load,
              icon: const Icon(Icons.refresh),
            ),
          ],
          bottom: const TabBar(
            tabs: [
              Tab(text: 'All'),
              Tab(text: 'Admissions'),
              Tab(text: 'Leave'),
            ],
          ),
        ),
        body: _loading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
            ? AppErrorView(message: _error!, onRetry: _load)
            : TabBarView(
                children: [
                  _approvalList(
                    admissions: _admissions,
                    leaves: _leaveRequests,
                    showEmpty: true,
                  ),
                  _approvalList(admissions: _admissions),
                  _approvalList(leaves: _leaveRequests),
                ],
              ),
      ),
    );
  }

  Widget _approvalList({
    List<Map<String, dynamic>> admissions = const [],
    List<Map<String, dynamic>> leaves = const [],
    bool showEmpty = false,
  }) {
    if (admissions.isEmpty && leaves.isEmpty) {
      return const Center(
        child: AppEmptyCard(
          message: 'There are no pending approvals.',
          icon: Icons.task_alt_outlined,
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          if (showEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    Expanded(
                      child: _ApprovalCount(
                        label: 'Admissions',
                        count: admissions.length,
                      ),
                    ),
                    Expanded(
                      child: _ApprovalCount(
                        label: 'Leave requests',
                        count: leaves.length,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          for (final admission in admissions) _admissionCard(admission),
          for (final request in leaves) _leaveCard(request),
        ],
      ),
    );
  }

  Widget _admissionCard(Map<String, dynamic> admission) {
    final canReview = _canReviewAdmissions;
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.how_to_reg_outlined),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    admission['studentName']?.toString() ?? 'Admission request',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                const Chip(label: Text('VERIFIED')),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              [
                    admission['applicationNumber']?.toString(),
                    admission['interestedClass']?.toString(),
                    admission['parentName']?.toString(),
                    admission['phone']?.toString(),
                  ]
                  .whereType<String>()
                  .where((text) => text.isNotEmpty)
                  .join(' • '),
            ),
            if (canReview) ...[
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                children: [
                  OutlinedButton(
                    onPressed: _saving
                        ? null
                        : () => _updateAdmission(admission, 'REJECTED'),
                    child: const Text('Reject'),
                  ),
                  FilledButton(
                    onPressed: _saving
                        ? null
                        : () => _updateAdmission(admission, 'APPROVED'),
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

  Widget _leaveCard(Map<String, dynamic> request) {
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.event_busy_outlined),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    request['applicantName']?.toString() ??
                        request['teacherName']?.toString() ??
                        request['studentName']?.toString() ??
                        'Leave request',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                const Chip(label: Text('PENDING')),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              [
                request['leaveType']?.toString(),
                request['classSection']?.toString(),
                '${asDate(request['startDate'])} – ${asDate(request['endDate'])}',
                '${request['durationDays'] ?? 1} day(s)',
              ].whereType<String>().where((text) => text.trim().isNotEmpty).join(' • '),
            ),
            if ((request['reason']?.toString() ?? '').isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(request['reason'].toString()),
            ],
            if (_canReviewLeaves) ...[
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                children: [
                  OutlinedButton(
                    onPressed: _saving
                        ? null
                        : () => _updateLeave(request, 'REJECTED'),
                    child: const Text('Reject'),
                  ),
                  FilledButton(
                    onPressed: _saving
                        ? null
                        : () => _updateLeave(request, 'APPROVED'),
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

class _ApprovalCount extends StatelessWidget {
  final String label;
  final int count;

  const _ApprovalCount({required this.label, required this.count});

  @override
  Widget build(BuildContext context) => Column(
    children: [
      Text('$count', style: Theme.of(context).textTheme.titleLarge),
      Text(label, textAlign: TextAlign.center),
    ],
  );
}
