import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class AuditLogsScreen extends StatefulWidget {
  const AuditLogsScreen({super.key});

  @override
  State<AuditLogsScreen> createState() => _AuditLogsScreenState();
}

class _AuditLogsScreenState extends State<AuditLogsScreen> {
  bool _loading = true;
  bool _saving = false;
  String? _error;
  String _search = '';
  String _roleFilter = 'ALL';
  List<Map<String, dynamic>> _logs = [];

  String get _token => AuthService().currentUser?.token ?? '';

  static const _roles = ['ALL', 'DIRECTOR', 'PRINCIPAL', 'TEACHER', 'ADMIN'];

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
      final response = await ApiService.get('/audit-logs', token: _token);
      if (!mounted) return;
      setState(() {
        _logs = asList(response);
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
        _error = 'Unable to load security audit logs: $error';
        _loading = false;
      });
    }
  }

  Future<void> _recordComplianceEntry() async {
    final controller = TextEditingController();
    final eventText = await showDialog<String>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Record compliance event'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Log an official administrative or inspection action into the immutable school audit trail.',
            ),
            const SizedBox(height: 12),
            TextField(
              controller: controller,
              maxLines: 3,
              decoration: const InputDecoration(
                labelText: 'Action description',
                hintText: 'e.g. Monthly fee register & receipts verified',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              final text = controller.text.trim();
              if (text.isNotEmpty) Navigator.pop(dialogContext, text);
            },
            child: const Text('Record log'),
          ),
        ],
      ),
    );
    controller.dispose();
    if (eventText == null || eventText.isEmpty) return;

    setState(() => _saving = true);
    try {
      await ApiService.post(
        '/audit-logs',
        token: _token,
        body: {'actionEvent': eventText},
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Audit entry recorded in security journal.'),
          backgroundColor: Color(0xFF059669),
        ),
      );
      await _load();
    } on ApiException catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error.message), backgroundColor: Colors.redAccent),
      );
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  List<Map<String, dynamic>> get _filtered {
    final q = _search.trim().toLowerCase();
    return _logs.where((log) {
      final role = (log['actorRole'] ?? '').toString().toUpperCase();
      if (_roleFilter != 'ALL' && role != _roleFilter) return false;
      if (q.isEmpty) return true;
      return [
        log['actorName']?.toString() ?? '',
        log['actorRole']?.toString() ?? '',
        log['actionEvent']?.toString() ?? '',
        log['ipAddress']?.toString() ?? '',
      ].join(' ').toLowerCase().contains(q);
    }).toList();
  }

  Color _roleColor(String role) {
    switch (role.toUpperCase()) {
      case 'DIRECTOR':
      case 'SUPER_ADMIN':
        return const Color(0xFF7C3AED);
      case 'PRINCIPAL':
        return const Color(0xFF2563EB);
      case 'TEACHER':
        return const Color(0xFF059669);
      default:
        return const Color(0xFF0891B2);
    }
  }

  String _formatDateTime(dynamic raw) {
    final parsed = DateTime.tryParse(raw?.toString() ?? '');
    if (parsed == null) return '';
    return DateFormat('d MMM yyyy, h:mm a').format(parsed.toLocal());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Security audit log'),
        actions: [
          IconButton(
            tooltip: 'Record compliance event',
            onPressed: _saving ? null : _recordComplianceEntry,
            icon: const Icon(Icons.add_moderator_outlined),
          ),
          IconButton(
            tooltip: 'Refresh journal',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : _buildContent(),
    );
  }

  Widget _buildContent() {
    final visible = _filtered;
    final uniqueRoles = _logs
        .map((e) => (e['actorRole'] ?? '').toString().toUpperCase())
        .where((r) => r.isNotEmpty)
        .toSet()
        .length;
    final latestTime = _logs.isNotEmpty
        ? _formatDateTime(_logs.first['createdAt'])
        : '—';

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [
                  Color(0xFF070D1D),
                  Color(0xFF102452),
                  Color(0xFF4F46E5),
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(22),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(9),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(
                        Icons.verified_user_rounded,
                        color: Colors.white,
                        size: 22,
                      ),
                    ),
                    const SizedBox(width: 11),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Security & Compliance Journal',
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Immutable campus activity synced with web portal',
                            style: GoogleFonts.plusJakartaSans(
                              color: Colors.white.withValues(alpha: 0.85),
                              fontSize: 11,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Align(
                  alignment: Alignment.centerRight,
                  child: FilledButton.icon(
                    onPressed: _saving ? null : _recordComplianceEntry,
                    style: FilledButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: const Color(0xFF0F2147),
                    ),
                    icon: const Icon(Icons.note_add_outlined, size: 17),
                    label: Text(
                      'Log Entry',
                      style: GoogleFonts.outfit(
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          AppMetricGrid(
            children: [
              AppMetricTile(
                label: 'Recorded events',
                value: '${_logs.length}',
                icon: Icons.history_edu_rounded,
                color: const Color(0xFF2563EB),
              ),
              AppMetricTile(
                label: 'Active staff roles',
                value: '$uniqueRoles',
                icon: Icons.admin_panel_settings_outlined,
                color: const Color(0xFF059669),
              ),
              const AppMetricTile(
                label: 'Journal integrity',
                value: 'Sealed',
                icon: Icons.lock_outline_rounded,
                color: Color(0xFF7C3AED),
              ),
              AppMetricTile(
                label: 'Latest activity',
                value: latestTime.isEmpty ? 'Today' : latestTime.split(',').first,
                icon: Icons.schedule_rounded,
                color: const Color(0xFFD97706),
              ),
            ],
          ),
          const SizedBox(height: 16),
          TextField(
            onChanged: (val) => setState(() => _search = val),
            decoration: const InputDecoration(
              hintText: 'Search staff name, action or IP...',
              prefixIcon: Icon(Icons.search_rounded, size: 20),
            ),
          ),
          const SizedBox(height: 10),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: _roles.map((role) {
                final selected = _roleFilter == role;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    selected: selected,
                    label: Text(role == 'ALL' ? 'All roles' : role),
                    onSelected: (_) => setState(() => _roleFilter = role),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 14),
          AppSectionHeading(
            title: 'Activity log (${visible.length})',
            subtitle: 'Recent authenticated administrative events',
          ),
          const SizedBox(height: 10),
          if (visible.isEmpty)
            const AppEmptyCard(
              message: 'No audit log entries match the active filters.',
              icon: Icons.shield_outlined,
            )
          else
            ...visible.map((log) {
              final role = (log['actorRole'] ?? 'STAFF').toString();
              final color = _roleColor(role);
              final timeText = _formatDateTime(log['createdAt']);
              final ip = log['ipAddress']?.toString() ?? '127.0.0.1';
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: AppCard(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            height: 34,
                            width: 34,
                            decoration: BoxDecoration(
                              color: color.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Icon(
                              Icons.security_rounded,
                              color: color,
                              size: 18,
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  log['actorName']?.toString() ?? 'System Staff',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: GoogleFonts.outfit(
                                    color: appTextStrong,
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                if (timeText.isNotEmpty)
                                  Text(
                                    timeText,
                                    style: GoogleFonts.plusJakartaSans(
                                      color: appTextMuted,
                                      fontSize: 10.5,
                                    ),
                                  ),
                              ],
                            ),
                          ),
                          AppStatusPill(
                            label: role.toUpperCase(),
                            color: color,
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Text(
                        log['actionEvent']?.toString() ?? 'Activity recorded',
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextStrong,
                          fontSize: 12.5,
                          height: 1.45,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Icon(
                            Icons.public_rounded,
                            size: 13,
                            color: appTextFaint,
                          ),
                          const SizedBox(width: 5),
                          Text(
                            'IP: $ip',
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextFaint,
                              fontSize: 10.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
