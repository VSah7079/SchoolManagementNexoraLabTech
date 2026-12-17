import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

class SchoolCalendarScreen extends StatefulWidget {
  const SchoolCalendarScreen({super.key});

  @override
  State<SchoolCalendarScreen> createState() => _SchoolCalendarScreenState();
}

class _SchoolCalendarScreenState extends State<SchoolCalendarScreen> {
  final _dateFormat = DateFormat('EEE, d MMM yyyy');
  List<Map<String, dynamic>> _events = [];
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
        _events = _asList(response);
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

  List<Map<String, dynamic>> _asList(dynamic value) {
    if (value is! List) return [];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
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
                children: [
                  TextField(
                    controller: titleController,
                    decoration: const InputDecoration(labelText: 'Title'),
                  ),
                  TextField(
                    controller: descriptionController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Description',
                      alignLabelWithHint: true,
                    ),
                  ),
                  const SizedBox(height: 8),
                  DropdownButtonFormField<String>(
                    initialValue: type,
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
                  TextField(
                    controller: timeController,
                    decoration: const InputDecoration(labelText: 'Time'),
                  ),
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Calendar & reminders')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(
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
            )
          : _events.isEmpty
          ? RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                children: const [
                  SizedBox(height: 180),
                  Center(child: Text('No school events are scheduled.')),
                ],
              ),
            )
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView.builder(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(12),
                itemCount: _events.length,
                itemBuilder: (context, index) => _buildEvent(_events[index]),
              ),
            ),
      floatingActionButton: _canPublish
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createEvent,
              icon: const Icon(Icons.add),
              label: Text(_saving ? 'Saving...' : 'Add event'),
            )
          : null,
    );
  }

  Widget _buildEvent(Map<String, dynamic> event) {
    final date = DateTime.tryParse(event['date']?.toString() ?? '');
    final isJoined = event['joined'] == true;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Icon(Icons.event_note_outlined),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    event['title']?.toString() ?? 'School event',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                Chip(
                  label: Text(event['type']?.toString() ?? 'EVENT'),
                  visualDensity: VisualDensity.compact,
                ),
              ],
            ),
            if (date != null) Text(_dateFormat.format(date)),
            if (event['time'] != null) Text('Time: ${event['time']}'),
            if (event['venue'] != null) Text('Venue: ${event['venue']}'),
            if (event['description'] != null) ...[
              const SizedBox(height: 8),
              Text(event['description'].toString()),
            ],
            const SizedBox(height: 8),
            Align(
              alignment: Alignment.centerRight,
              child: OutlinedButton.icon(
                onPressed: _saving ? null : () => _toggleReminder(event),
                icon: Icon(
                  isJoined
                      ? Icons.notifications_active_outlined
                      : Icons.notifications_none_outlined,
                ),
                label: Text(isJoined ? 'Reminder set' : 'Remind me'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
