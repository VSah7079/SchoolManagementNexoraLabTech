import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class SchoolCalendarScreen extends StatefulWidget {
  const SchoolCalendarScreen({super.key});

  @override
  State<SchoolCalendarScreen> createState() => _SchoolCalendarScreenState();
}

class _SchoolCalendarScreenState extends State<SchoolCalendarScreen> {
  final _dateFormat = DateFormat('EEE, d MMM yyyy');
  List<Map<String, dynamic>> _events = [];
  String _categoryFilter = 'ALL';
  bool _loading = true;
  bool _saving = false;
  String? _error;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canPublish => _user.isDirector || _user.isTeacher;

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
        '/communication/events',
        token: _token,
      );
      if (!mounted) return;
      setState(() {
        _events = asList(response);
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
        _error = 'Unable to load the school calendar: $error';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> get _visibleEvents {
    if (_categoryFilter == 'ALL') return _events;
    return _events
        .where(
          (e) => (e['type'] ?? '').toString().toUpperCase() == _categoryFilter,
        )
        .toList();
  }

  Future<void> _toggleReminder(Map<String, dynamic> event) async {
    final id = event['_id']?.toString() ?? '';
    if (id.isEmpty) return;
    setState(() => _saving = true);
    try {
      final response = await ApiService.post(
        '/communication/events/$id/register',
        token: _token,
        body: const {},
      );
      if (!mounted) return;
      final result = response is Map ? response : const <String, dynamic>{};
      setState(() => event['joined'] = result['joined'] == true);
      _showMessage(
        event['joined'] == true
            ? 'Event reminder added.'
            : 'Event reminder removed.',
      );
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _createEvent() async {
    final titleController = TextEditingController();
    final descriptionController = TextEditingController();
    final timeController = TextEditingController(text: '09:00 AM');
    final venueController = TextEditingController();
    var type = 'ACADEMIC';
    var date = DateTime.now();

    final event = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Add school event'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextField(
                    controller: titleController,
                    decoration: const InputDecoration(labelText: 'Title'),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: descriptionController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Description',
                      alignLabelWithHint: true,
                    ),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: type,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Category'),
                    items: const ['ACADEMIC', 'SPORTS', 'HOLIDAY', 'CULTURAL']
                        .map(
                          (item) =>
                              DropdownMenuItem(value: item, child: Text(item)),
                        )
                        .toList(),
                    onChanged: (value) {
                      if (value != null) setDialogState(() => type = value);
                    },
                  ),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () async {
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: date,
                        firstDate: DateTime(2000),
                        lastDate: DateTime(2100),
                      );
                      if (picked != null) setDialogState(() => date = picked);
                    },
                    icon: const Icon(Icons.calendar_today_outlined),
                    label: Text(_dateFormat.format(date)),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: timeController,
                    decoration: const InputDecoration(labelText: 'Time'),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: venueController,
                    decoration: const InputDecoration(labelText: 'Venue'),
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
                final title = titleController.text.trim();
                final description = descriptionController.text.trim();
                final time = timeController.text.trim();
                final venue = venueController.text.trim();
                if (title.isEmpty ||
                    description.isEmpty ||
                    time.isEmpty ||
                    venue.isEmpty) {
                  return;
                }
                Navigator.pop(dialogContext, {
                  'title': title,
                  'description': description,
                  'type': type,
                  'date': DateFormat('yyyy-MM-dd').format(date),
                  'time': time,
                  'venue': venue,
                });
              },
              child: const Text('Publish'),
            ),
          ],
        ),
      ),
    );
    titleController.dispose();
    descriptionController.dispose();
    timeController.dispose();
    venueController.dispose();
    if (event == null) return;

    setState(() => _saving = true);
    try {
      await ApiService.post(
        '/communication/events',
        token: _token,
        body: event,
      );
      if (mounted) {
        _showMessage('Event published.');
        await _load();
      }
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

  Color _categoryColor(String type) => switch (type.toUpperCase()) {
    'SPORTS' => const Color(0xFF059669),
    'HOLIDAY' => const Color(0xFFDC2626),
    'CULTURAL' => const Color(0xFF7C3AED),
    _ => const Color(0xFF2563EB),
  };

  @override
  Widget build(BuildContext context) {
    final visible = _visibleEvents;
    final reminderCount = _events.where((e) => e['joined'] == true).length;

    return Scaffold(
      appBar: AppBar(title: const Text('Campus Calendar')),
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
                      icon: Icons.event_note_rounded,
                      title: 'Calendar & Reminders',
                      subtitle:
                          'Academic milestones, holidays, sports meets, and campus celebrations.',
                      accent: const Color(0xFF4F46E5),
                      pills: [
                        AppBannerPill(
                          icon: Icons.calendar_month_rounded,
                          label: '${_events.length} Events',
                        ),
                        AppBannerPill(
                          icon: Icons.notifications_active_rounded,
                          label: '$reminderCount Reminders',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppFilterChipBar<String>(
                      selected: _categoryFilter,
                      accent: const Color(0xFF4F46E5),
                      onSelected: (value) =>
                          setState(() => _categoryFilter = value),
                      items: const [
                        (value: 'ALL', label: 'All'),
                        (value: 'ACADEMIC', label: 'Academic'),
                        (value: 'SPORTS', label: 'Sports'),
                        (value: 'CULTURAL', label: 'Cultural'),
                        (value: 'HOLIDAY', label: 'Holiday'),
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
                    message: _categoryFilter == 'ALL'
                        ? 'No school events are scheduled yet.'
                        : 'No ${_categoryFilter.toLowerCase()} events scheduled.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: visible.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) => _buildEvent(visible[index]),
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: _canPublish
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createEvent,
              icon: const Icon(Icons.add_rounded),
              label: Text(_saving ? 'Saving...' : 'Add event'),
            )
          : null,
    );
  }

  Widget _buildEvent(Map<String, dynamic> event) {
    final date = DateTime.tryParse(event['date']?.toString() ?? '');
    final isJoined = event['joined'] == true;
    final type = (event['type'] ?? 'ACADEMIC').toString().toUpperCase();
    final accent = _categoryColor(type);

    return AppCard(
      padding: const EdgeInsets.all(15),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 48,
                padding: const EdgeInsets.symmetric(vertical: 7),
                decoration: BoxDecoration(
                  color: accent.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(13),
                  border: Border.all(color: accent.withValues(alpha: 0.25)),
                ),
                child: Column(
                  children: [
                    Text(
                      date == null
                          ? 'TBA'
                          : DateFormat('MMM').format(date).toUpperCase(),
                      style: GoogleFonts.outfit(
                        color: accent,
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Text(
                      date == null ? '--' : DateFormat('d').format(date),
                      style: GoogleFonts.outfit(
                        color: accent,
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        height: 1.1,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      event['title']?.toString() ?? 'School event',
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Wrap(
                      spacing: 8,
                      runSpacing: 4,
                      children: [
                        if (event['time'] != null)
                          Text(
                            '🕒 ${event['time']}',
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextMuted,
                              fontSize: 11.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        if (event['venue'] != null)
                          Text(
                            '📍 ${event['venue']}',
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextMuted,
                              fontSize: 11.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              AppStatusPill(label: type, color: accent),
            ],
          ),
          if ((event['description']?.toString() ?? '').isNotEmpty) ...[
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
                event['description'].toString(),
                style: GoogleFonts.plusJakartaSans(
                  color: appTextMuted,
                  fontSize: 12.5,
                  height: 1.4,
                ),
              ),
            ),
          ],
          const SizedBox(height: 10),
          Align(
            alignment: Alignment.centerRight,
            child: isJoined
                ? FilledButton.tonalIcon(
                    onPressed: _saving ? null : () => _toggleReminder(event),
                    icon: const Icon(
                      Icons.notifications_active_rounded,
                      size: 16,
                    ),
                    label: const Text('Reminder set'),
                  )
                : OutlinedButton.icon(
                    onPressed: _saving ? null : () => _toggleReminder(event),
                    icon: const Icon(
                      Icons.notifications_none_rounded,
                      size: 16,
                    ),
                    label: const Text('Remind me'),
                  ),
          ),
        ],
      ),
    );
  }
}
