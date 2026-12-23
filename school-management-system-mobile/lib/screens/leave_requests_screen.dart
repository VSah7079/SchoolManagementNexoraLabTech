import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class LeaveRequestsScreen extends StatefulWidget {
  const LeaveRequestsScreen({super.key});

  @override
  State<LeaveRequestsScreen> createState() => _LeaveRequestsScreenState();
}

class _LeaveRequestsScreenState extends State<LeaveRequestsScreen> {
  final _dateFormat = DateFormat('d MMM yyyy');
  List<Map<String, dynamic>> _requests = [];
  List<Map<String, dynamic>> _children = [];
  String _statusFilter = 'ALL';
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
        _requests = asList(results[0]);
        _children = parentProfile is Map
            ? asList(parentProfile['children'])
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

  List<Map<String, dynamic>> get _visibleRequests {
    if (_statusFilter == 'ALL') return _requests;
    return _requests
        .where(
          (item) =>
              (item['status'] ?? 'PENDING').toString().toUpperCase() ==
              _statusFilter,
        )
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
                      isExpanded: true,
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
                    isExpanded: true,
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
                  const SizedBox(height: 8),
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
                  const SizedBox(height: 12),
                  TextField(
                    controller: reasonController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Reason',
                      alignLabelWithHint: true,
                    ),
                  ),
                  const SizedBox(height: 12),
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

  Color _statusColor(String status) => switch (status.toUpperCase()) {
    'APPROVED' => const Color(0xFF059669),
    'REJECTED' => const Color(0xFFDC2626),
    _ => const Color(0xFFD97706),
  };

  @override
  Widget build(BuildContext context) {
    final visible = _visibleRequests;
    final pendingCount = _requests
        .where((r) => (r['status'] ?? 'PENDING').toString().toUpperCase() == 'PENDING')
        .length;
    final approvedCount = _requests
        .where((r) => (r['status'] ?? '').toString().toUpperCase() == 'APPROVED')
        .length;

    return Scaffold(
      appBar: AppBar(title: const Text('Leave Requests')),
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
                      icon: Icons.event_busy_rounded,
                      title: 'Leave Management',
                      subtitle:
                          'Submit applications, check approval dates, and track responses.',
                      accent: const Color(0xFFD97706),
                      pills: [
                        AppBannerPill(
                          icon: Icons.layers_rounded,
                          label: '${_requests.length} Total',
                        ),
                        AppBannerPill(
                          icon: Icons.pending_actions_rounded,
                          label: '$pendingCount Pending',
                        ),
                        AppBannerPill(
                          icon: Icons.check_circle_rounded,
                          label: '$approvedCount Approved',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppFilterChipBar<String>(
                      selected: _statusFilter,
                      accent: const Color(0xFFD97706),
                      onSelected: (value) =>
                          setState(() => _statusFilter = value),
                      items: const [
                        (value: 'ALL', label: 'All'),
                        (value: 'PENDING', label: 'Pending'),
                        (value: 'APPROVED', label: 'Approved'),
                        (value: 'REJECTED', label: 'Rejected'),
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
            else if (visible.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: Icons.event_available_rounded,
                    message: _statusFilter == 'ALL'
                        ? 'No leave requests submitted yet.'
                        : 'No ${_statusFilter.toLowerCase()} leave requests.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: visible.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) =>
                      _buildRequestCard(visible[index]),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: _canApply
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _apply,
              icon: const Icon(Icons.add_rounded),
              label: Text(_saving ? 'Saving...' : 'Apply leave'),
            )
          : null,
    );
  }

  Widget _buildRequestCard(Map<String, dynamic> request) {
    final start = DateTime.tryParse(request['startDate']?.toString() ?? '');
    final end = DateTime.tryParse(request['endDate']?.toString() ?? '');
    final status = (request['status'] ?? 'PENDING').toString().toUpperCase();
    final statusColor = _statusColor(status);
    final applicant = request['studentName']?.toString().isNotEmpty == true
        ? request['studentName'].toString()
        : request['teacherName']?.toString() ??
              request['applicantName']?.toString() ??
              'Applicant';
    final dateText = start == null
        ? 'Dates unavailable'
        : '${_dateFormat.format(start)}${end != null && end != start ? ' – ${_dateFormat.format(end)}' : ''}';
    final reason = request['reason']?.toString() ?? '';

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
                  color: statusColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                alignment: Alignment.center,
                child: Text(
                  initialOf(applicant),
                  style: GoogleFonts.outfit(
                    color: statusColor,
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      applicant,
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
                            request['leaveType']?.toString() ?? 'Leave',
                            if (request['classSection'] != null)
                              request['classSection'].toString(),
                          ].join(' • '),
                      maxLines: 1,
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
              AppStatusPill(label: status, color: statusColor),
            ],
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
            decoration: BoxDecoration(
              color: appSurfaceMuted,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: appCardBorder),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(Icons.date_range_rounded, size: 15, color: appTextMuted),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        dateText,
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextStrong,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ],
                ),
                if (reason.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(
                    reason,
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextMuted,
                      fontSize: 12.5,
                      height: 1.4,
                    ),
                  ),
                ],
              ],
            ),
          ),
          if (_canReview && status == 'PENDING') ...[
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                OutlinedButton(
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
    );
  }
}
