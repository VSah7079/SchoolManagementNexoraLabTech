import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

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
  int _tabIndex = 0;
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
        content: SizedBox(
          width: 400,
          child: TextField(
            controller: remarksController,
            maxLines: 3,
            decoration: const InputDecoration(
              labelText: 'Remarks (optional)',
              alignLabelWithHint: true,
            ),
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
    final visibleAdmissions = _tabIndex == 2
        ? const <Map<String, dynamic>>[]
        : _admissions;
    final visibleLeaves = _tabIndex == 1
        ? const <Map<String, dynamic>>[]
        : _leaveRequests;
    final totalPending = _admissions.length + _leaveRequests.length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Approval Center'),
        actions: [
          IconButton(
            tooltip: 'Refresh approvals',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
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
                      icon: Icons.verified_user_rounded,
                      title: 'Pending Sign-offs',
                      subtitle:
                          'Review verified student admissions and staff/student leave requests.',
                      accent: const Color(0xFF7C3AED),
                      pills: [
                        AppBannerPill(
                          icon: Icons.pending_actions_rounded,
                          label: '$totalPending Pending',
                        ),
                        AppBannerPill(
                          icon: Icons.how_to_reg_rounded,
                          label: '${_admissions.length} Admissions',
                        ),
                        AppBannerPill(
                          icon: Icons.event_busy_rounded,
                          label: '${_leaveRequests.length} Leaves',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppSegmentedBar<int>(
                      selected: _tabIndex,
                      accent: const Color(0xFF7C3AED),
                      onChanged: (value) => setState(() => _tabIndex = value),
                      options: [
                        (value: 0, label: 'All ($totalPending)', icon: null),
                        (
                          value: 1,
                          label: 'Admissions (${_admissions.length})',
                          icon: null,
                        ),
                        (
                          value: 2,
                          label: 'Leaves (${_leaveRequests.length})',
                          icon: null,
                        ),
                      ],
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
            else if (visibleAdmissions.isEmpty && visibleLeaves.isEmpty)
              const SliverPadding(
                padding: EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: Icons.task_alt_rounded,
                    message: 'All clear! No pending approvals in this queue.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
                sliver: SliverList(
                  delegate: SliverChildListDelegate([
                    if (_tabIndex == 0) ...[
                      AppMetricGrid(
                        children: [
                          AppMetricTile(
                            label: 'Verified Admissions',
                            value: '${_admissions.length}',
                            icon: Icons.how_to_reg_rounded,
                            color: const Color(0xFF2563EB),
                          ),
                          AppMetricTile(
                            label: 'Leave Requests',
                            value: '${_leaveRequests.length}',
                            icon: Icons.event_busy_rounded,
                            color: const Color(0xFFD97706),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                    ],
                    for (final admission in visibleAdmissions)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: _admissionCard(admission),
                      ),
                    for (final request in visibleLeaves)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: _leaveCard(request),
                      ),
                  ]),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _admissionCard(Map<String, dynamic> admission) {
    const accent = Color(0xFF2563EB);
    final name = admission['studentName']?.toString() ?? 'Admission request';
    return AppCard(
      padding: const EdgeInsets.all(15),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: accent.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.how_to_reg_rounded,
                  color: accent,
                  size: 20,
                ),
              ),
              const SizedBox(width: 11),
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
                        fontSize: 14.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 2),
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
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.plusJakartaSans(
                        color: appTextMuted,
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              const AppStatusPill(label: 'VERIFIED', color: accent),
            ],
          ),
          if (_canReviewAdmissions) ...[
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                OutlinedButton(
                  onPressed: _saving
                      ? null
                      : () => _updateAdmission(admission, 'REJECTED'),
                  child: const Text('Reject'),
                ),
                const SizedBox(width: 8),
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
    );
  }

  Widget _leaveCard(Map<String, dynamic> request) {
    const accent = Color(0xFFD97706);
    final name =
        request['applicantName']?.toString() ??
        request['teacherName']?.toString() ??
        request['studentName']?.toString() ??
        'Leave request';

    return AppCard(
      padding: const EdgeInsets.all(15),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: accent.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.event_busy_rounded,
                  color: accent,
                  size: 20,
                ),
              ),
              const SizedBox(width: 11),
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
                        fontSize: 14.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      [
                            request['leaveType']?.toString(),
                            request['classSection']?.toString(),
                            '${asDate(request['startDate'])} – ${asDate(request['endDate'])}',
                            '${request['durationDays'] ?? 1} day(s)',
                          ]
                          .whereType<String>()
                          .where((text) => text.trim().isNotEmpty)
                          .join(' • '),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.plusJakartaSans(
                        color: appTextMuted,
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              const AppStatusPill(label: 'PENDING', color: accent),
            ],
          ),
          if ((request['reason']?.toString() ?? '').isNotEmpty) ...[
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
                request['reason'].toString(),
                style: GoogleFonts.plusJakartaSans(
                  color: appTextMuted,
                  fontSize: 12.5,
                  height: 1.4,
                ),
              ),
            ),
          ],
          if (_canReviewLeaves) ...[
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                OutlinedButton(
                  onPressed: _saving
                      ? null
                      : () => _updateLeave(request, 'REJECTED'),
                  child: const Text('Reject'),
                ),
                const SizedBox(width: 8),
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
    );
  }
}
