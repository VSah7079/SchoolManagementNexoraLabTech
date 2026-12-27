import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class AutomationCenterScreen extends StatefulWidget {
  const AutomationCenterScreen({super.key});

  @override
  State<AutomationCenterScreen> createState() => _AutomationCenterScreenState();
}

class _AutomationCenterScreenState extends State<AutomationCenterScreen> {
  bool _loading = true;
  bool _saving = false;
  bool _running = false;
  String? _error;

  Map<String, dynamic> _settings = {};
  Map<String, dynamic> _summary = {};
  List<Map<String, dynamic>> _logs = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canEdit => _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';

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
      final response = await ApiService.get(
        '/automation/settings',
        token: _token,
      );
      if (!mounted) return;
      final data = asMap(response);
      setState(() {
        _settings = asMap(data['settings']);
        _summary = asMap(data['summary']);
        _logs = asList(data['recentLogs']);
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
        _error = 'Unable to load automation center: $error';
        _loading = false;
      });
    }
  }

  bool _flag(String key, {bool fallback = true}) {
    final val = _settings[key];
    return val is bool ? val : fallback;
  }

  Future<void> _saveSettings() async {
    if (!_canEdit || _saving) return;
    setState(() => _saving = true);
    try {
      final updated = await ApiService.put(
        '/automation/settings',
        token: _token,
        body: {
          'absenteeAlertsEnabled': _flag('absenteeAlertsEnabled'),
          'absenteeWhatsAppEnabled': _flag(
            'absenteeWhatsAppEnabled',
            fallback: false,
          ),
          'feeReminderEnabled': _flag('feeReminderEnabled'),
          'feeReminderDaysBefore': asNumber(
            _settings['feeReminderDaysBefore'],
          ).round().clamp(0, 30),
          'libraryOverdueAlertEnabled': _flag('libraryOverdueAlertEnabled'),
          'dailyDigestEnabled': _flag('dailyDigestEnabled'),
          'subscriptionWatchdogEnabled': _flag('subscriptionWatchdogEnabled'),
        },
      );
      if (!mounted) return;
      setState(() => _settings = asMap(updated));
      _showMessage('Automation rules saved & active.');
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not save settings: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _runNow({String scope = 'ALL'}) async {
    if (!_canEdit || _running) return;
    setState(() => _running = true);
    try {
      final result = asMap(
        await ApiService.post(
          '/automation/run-now',
          token: _token,
          body: {'scope': scope},
        ),
      );
      if (!mounted) return;
      final fees = asNumber(result['feeRemindersSent']).round();
      final libs = asNumber(result['libraryAlertsSent']).round();
      final digest = result['digestSent'] == true ? 'Yes' : 'No';
      _showMessage(
        'Auto-Pilot finished: $fees fee alert(s), $libs library alert(s), Digest: $digest',
      );
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not run automation cycle: $error');
    } finally {
      if (mounted) setState(() => _running = false);
    }
  }

  void _showMessage(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  @override
  Widget build(BuildContext context) {
    const accent = Color(0xFF2563EB);
    final whatsappReady = _summary['whatsappConfigured'] == true;
    final smtpReady = _summary['smtpConfigured'] == true;

    return Scaffold(
      appBar: AppBar(
        title: const Text('School Auto-Pilot'),
        actions: [
          IconButton(
            tooltip: 'Refresh',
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
                      icon: Icons.auto_awesome_rounded,
                      title: 'Auto-Pilot Engine',
                      subtitle:
                          'Automated absentee alerts, daily fee due reminders, library watchdogs & executive digests.',
                      accent: accent,
                      pills: [
                        AppBannerPill(
                          icon: Icons.schedule_rounded,
                          label: '30m Scheduler',
                        ),
                        AppBannerPill(
                          icon: whatsappReady
                              ? Icons.check_circle_rounded
                              : Icons.info_outline_rounded,
                          label: whatsappReady ? 'WhatsApp Live' : 'In-App Ready',
                        ),
                        AppBannerPill(
                          icon: smtpReady
                              ? Icons.mark_email_read_rounded
                              : Icons.mail_outline_rounded,
                          label: smtpReady ? 'SMTP Active' : 'SMTP Optional',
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
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 40),
                sliver: SliverList(
                  delegate: SliverChildListDelegate([
                    AppMetricGrid(
                      children: [
                        AppMetricTile(
                          label: 'Overdue Fees',
                          value:
                              '${asNumber(_summary['overdueFeesCount']).round()}',
                          icon: Icons.warning_amber_rounded,
                          color: const Color(0xFFDC2626),
                        ),
                        AppMetricTile(
                          label: 'Due Soon',
                          value:
                              '${asNumber(_summary['upcomingFeesCount']).round()}',
                          icon: Icons.payments_outlined,
                          color: const Color(0xFFD97706),
                        ),
                        AppMetricTile(
                          label: 'Absent Alerts Today',
                          value:
                              '${asNumber(_summary['absenteeAlertsToday']).round()}',
                          icon: Icons.notifications_active_outlined,
                          color: const Color(0xFF2563EB),
                        ),
                        AppMetricTile(
                          label: 'Overdue Books',
                          value:
                              '${asNumber(_summary['overdueLoansCount']).round()}',
                          icon: Icons.menu_book_outlined,
                          color: const Color(0xFF7C3AED),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    if (_canEdit) ...[
                      Wrap(
                        spacing: 10,
                        runSpacing: 10,
                        children: [
                          FilledButton.icon(
                            onPressed: _running ? null : () => _runNow(),
                            icon: _running
                                ? const SizedBox(
                                    width: 16,
                                    height: 16,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                      color: Colors.white,
                                    ),
                                  )
                                : const Icon(Icons.play_arrow_rounded, size: 19),
                            label: Text(
                              _running
                                  ? 'Running cycle...'
                                  : 'Run Auto-Pilot Now',
                            ),
                          ),
                          OutlinedButton.icon(
                            onPressed: _saving ? null : _saveSettings,
                            icon: _saving
                                ? const SizedBox(
                                    width: 15,
                                    height: 15,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                    ),
                                  )
                                : const Icon(Icons.save_outlined, size: 18),
                            label: Text(_saving ? 'Saving...' : 'Save Rules'),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                    ],
                    const AppSectionHeading(
                      title: 'Automation Triggers',
                      subtitle: 'Toggle automatic campus workflows',
                    ),
                    const SizedBox(height: 10),
                    _ruleTile(
                      keyName: 'absenteeAlertsEnabled',
                      icon: Icons.person_off_outlined,
                      color: const Color(0xFFDC2626),
                      title: 'Instant Absentee Parent Alerts',
                      subtitle:
                          'Notify parents & student immediately when marked ABSENT in daily register.',
                    ),
                    _ruleTile(
                      keyName: 'absenteeWhatsAppEnabled',
                      fallback: false,
                      icon: Icons.chat_outlined,
                      color: const Color(0xFF059669),
                      title: 'WhatsApp Absentee Dispatch',
                      subtitle: whatsappReady
                          ? 'Send WhatsApp Cloud message alongside in-app notification.'
                          : 'Requires WHATSAPP_ACCESS_TOKEN in backend .env to send externally.',
                    ),
                    _ruleTile(
                      keyName: 'feeReminderEnabled',
                      icon: Icons.receipt_long_outlined,
                      color: const Color(0xFFD97706),
                      title: 'Automated Fee Due Reminders',
                      subtitle:
                          'Daily check for upcoming & overdue fee invoices (${asNumber(_settings['feeReminderDaysBefore']).round()} day(s) notice).',
                    ),
                    _ruleTile(
                      keyName: 'libraryOverdueAlertEnabled',
                      icon: Icons.local_library_outlined,
                      color: const Color(0xFF7C3AED),
                      title: 'Library Book Return Watchdog',
                      subtitle:
                          'Remind students & parents daily about overdue library loans.',
                    ),
                    _ruleTile(
                      keyName: 'dailyDigestEnabled',
                      icon: Icons.summarize_outlined,
                      color: const Color(0xFF2563EB),
                      title: 'Principal & Director Daily Digest',
                      subtitle:
                          'Consolidated daily pulse: attendance %, unpaid fees & pending leaves.',
                    ),
                    _ruleTile(
                      keyName: 'subscriptionWatchdogEnabled',
                      icon: Icons.verified_user_outlined,
                      color: const Color(0xFF0891B2),
                      title: 'Subscription Renewal Watchdog',
                      subtitle:
                          'Monitor tenant subscription expiry and alert management automatically.',
                    ),
                    if (_logs.isNotEmpty) ...[
                      const SizedBox(height: 16),
                      const AppSectionHeading(
                        title: 'Recent Automation Activity',
                        subtitle: 'Latest triggered system runs & updates',
                      ),
                      const SizedBox(height: 10),
                      ..._logs.map((log) {
                        final ts = DateTime.tryParse(
                          log['createdAt']?.toString() ?? '',
                        );
                        return AppCampusRowTile(
                          icon: Icons.bolt_rounded,
                          color: const Color(0xFF2563EB),
                          title: log['actionEvent']?.toString() ?? 'Automation',
                          subtitle:
                              '${log['actorName'] ?? 'System'} • ${ts != null ? DateFormat('d MMM, h:mm a').format(ts.toLocal()) : ''}',
                          badgeText: 'LOG',
                          badgeColor: const Color(0xFF2563EB),
                        );
                      }),
                    ],
                  ]),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _ruleTile({
    required String keyName,
    required IconData icon,
    required Color color,
    required String title,
    required String subtitle,
    bool fallback = true,
  }) {
    final enabled = _flag(keyName, fallback: fallback);
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: AppCard(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(11),
              ),
              child: Icon(icon, color: color, size: 19),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 13.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextMuted,
                      fontSize: 11,
                      height: 1.35,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Switch.adaptive(
              value: enabled,
              onChanged: _canEdit
                  ? (val) => setState(() => _settings[keyName] = val)
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}
