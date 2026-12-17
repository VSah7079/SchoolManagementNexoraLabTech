import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

/// Fee follow-up desk. Groups unpaid fee records per student and lets the
/// office send a WhatsApp reminder (with a clipboard fallback when the WhatsApp
/// Cloud API is not configured on the server).
class FeeDefaultersScreen extends StatefulWidget {
  final bool embedded;

  const FeeDefaultersScreen({super.key, this.embedded = false});

  @override
  State<FeeDefaultersScreen> createState() => _FeeDefaultersScreenState();
}

class _FeeDefaultersScreenState extends State<FeeDefaultersScreen> {
  bool _loading = true;
  bool _sending = false;
  String? _error;
  String _query = '';
  int _filter = 0; // 0 = all, 1 = overdue, 2 = partial
  List<_Defaulter> _defaulters = [];
  final Set<String> _selected = {};

  String get _token => AuthService().currentUser?.token ?? '';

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
      final results = await Future.wait([
        ApiService.get('/finance/fees', token: _token),
        ApiService.get('/students', token: _token),
      ]);
      final fees = asList(results[0]);
      final students = asList(results[1]);

      final studentById = <String, Map<String, dynamic>>{
        for (final student in students) idOf(student): student,
      };

      final grouped = <String, _Defaulter>{};
      for (final fee in fees) {
        final remaining = asNumber(fee['amount']) - asNumber(fee['paidAmount']);
        if (remaining <= 0) continue;

        final studentRef = fee['studentId'];
        final studentId = idOf(studentRef);
        final student = studentById[studentId] ?? asMap(studentRef);
        final dueDate = DateTime.tryParse(fee['dueDate']?.toString() ?? '');
        final entry = grouped.putIfAbsent(
          studentId.isEmpty ? fee['_id'].toString() : studentId,
          () => _Defaulter(
            id: studentId,
            name: student['name']?.toString() ?? 'Student',
            className: student['className']?.toString() ?? '',
            section: student['section']?.toString() ?? '',
            admissionNumber: student['admissionNumber']?.toString() ?? '',
            phone: student['phone']?.toString() ?? '',
            outstanding: 0,
            feeCount: 0,
            oldestDue: dueDate,
            partial: false,
          ),
        );
        entry.outstanding += remaining;
        entry.feeCount += 1;
        entry.partial = entry.partial || asNumber(fee['paidAmount']) > 0;
        if (dueDate != null &&
            (entry.oldestDue == null || dueDate.isBefore(entry.oldestDue!))) {
          entry.oldestDue = dueDate;
        }
      }

      final list = grouped.values.toList()
        ..sort((a, b) => b.outstanding.compareTo(a.outstanding));

      if (!mounted) return;
      setState(() {
        _defaulters = list;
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
        _error = 'Unable to load fee follow-ups: $error';
        _loading = false;
      });
    }
  }

  bool _isOverdue(_Defaulter item) {
    final due = item.oldestDue;
    return due != null && due.isBefore(DateTime.now());
  }

  List<_Defaulter> get _visible {
    final term = _query.trim().toLowerCase();
    return _defaulters.where((item) {
      if (_filter == 1 && !_isOverdue(item)) return false;
      if (_filter == 2 && !item.partial) return false;
      if (term.isEmpty) return true;
      return [
        item.name,
        item.className,
        item.section,
        item.admissionNumber,
        item.phone,
      ].join(' ').toLowerCase().contains(term);
    }).toList();
  }

  double get _totalOutstanding =>
      _defaulters.fold(0, (sum, item) => sum + item.outstanding);

  double get _selectedOutstanding => _defaulters
      .where((item) => _selected.contains(item.key))
      .fold(0, (sum, item) => sum + item.outstanding);

  String _message(_Defaulter item) {
    final due = item.oldestDue;
    final formattedDate = due == null ? '—' : asDate(due);
    return 'Dear Parent/Guardian,\n\n'
        'This is a friendly reminder regarding the outstanding fee of '
        '₹${item.outstanding.toStringAsFixed(0)} for your ward ${item.name} '
        '(Adm: ${item.admissionNumber}), which was due on $formattedDate.\n\n'
        'Please clear the balance at the earliest. Kindly contact the school '
        'office if you have already paid.\n\n'
        'Thank you,\nAdministration Office';
  }

  Future<bool> _copyReminders(Iterable<_Defaulter> items) async {
    final text = items.map(_message).join('\n\n----------\n\n');
    var copied = true;
    try {
      await Clipboard.setData(ClipboardData(text: text));
    } on Exception {
      copied = false;
    }
    if (!mounted) return copied;
    _showMessage(
      copied
          ? '${items.length} reminder(s) copied to clipboard.'
          : 'Could not access the clipboard. Open a reminder preview to copy '
                'the message manually.',
    );
    return copied;
  }

  Future<void> _sendReminders([Iterable<_Defaulter>? targets]) async {
    final items =
        (targets ?? _defaulters.where((d) => _selected.contains(d.key)))
            .toList();
    if (items.isEmpty) return;
    setState(() => _sending = true);

    var sent = 0;
    var failed = 0;
    for (final item in items) {
      try {
        await ApiService.post(
          '/finance/send-whatsapp-reminder',
          token: _token,
          body: {
            'studentName': item.name,
            'admissionNo': item.admissionNumber,
            'outstandingAmount': item.outstanding.round(),
            'dueDate':
                item.oldestDue?.toIso8601String() ??
                DateTime.now().toIso8601String(),
            'phone': item.phone,
          },
        );
        sent++;
      } on Exception {
        failed++;
      }
    }

    if (!mounted) return;
    setState(() {
      _sending = false;
      if (failed == 0) _selected.clear();
    });

    if (failed > 0) {
      await _copyReminders(items);
      if (!mounted) return;
      _showMessage(
        'Sent $sent reminder(s). $failed could not be sent, so all messages '
        'were copied to the clipboard as a fallback.',
      );
    } else {
      _showMessage('Sent $sent WhatsApp reminder(s).');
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
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Text('Fee follow-ups'),
              actions: [
                IconButton(
                  tooltip: 'Refresh',
                  onPressed: _load,
                  icon: const Icon(Icons.refresh_rounded),
                ),
              ],
            ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: AppErrorView(message: _error!, onRetry: _load),
        ),
      );
    }

    final visible = _visible;

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
          child: Column(
            children: [
              AppCard(
                child: Row(
                  children: [
                    Container(
                      height: 42,
                      width: 42,
                      decoration: BoxDecoration(
                        color: const Color(0xFFDC2626).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(
                        Icons.notifications_active_outlined,
                        color: Color(0xFFDC2626),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            asCurrency(_totalOutstanding),
                            style: GoogleFonts.outfit(
                              color: appTextStrong,
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            '${_defaulters.length} student(s) with pending fees',
                            style: GoogleFonts.outfit(
                              color: appTextMuted,
                              fontSize: 10,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                onChanged: (value) => setState(() => _query = value),
                decoration: const InputDecoration(
                  prefixIcon: Icon(Icons.search),
                  hintText: 'Search student, class or phone',
                ),
              ),
              const SizedBox(height: 10),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _filterChip('All', 0),
                    const SizedBox(width: 8),
                    _filterChip('Overdue', 1),
                    const SizedBox(width: 8),
                    _filterChip('Partial', 2),
                    const SizedBox(width: 8),
                    TextButton.icon(
                      onPressed: _defaulters.isEmpty
                          ? null
                          : () => _copyReminders(visible),
                      icon: const Icon(Icons.copy_all_outlined, size: 16),
                      label: const Text('Copy'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: visible.isEmpty
              ? ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.all(16),
                  children: const [
                    SizedBox(height: 24),
                    AppEmptyCard(
                      message: 'No pending fees match this view. Great job!',
                      icon: Icons.task_alt_rounded,
                    ),
                  ],
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.builder(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                    itemCount: visible.length,
                    itemBuilder: (context, index) => _buildRow(visible[index]),
                  ),
                ),
        ),
        _buildActionBar(),
      ],
    );
  }

  Widget _filterChip(String label, int value) {
    final selected = _filter == value;
    return ChoiceChip(
      label: Text(label),
      selected: selected,
      onSelected: (_) => setState(() => _filter = value),
    );
  }

  Widget _buildRow(_Defaulter item) {
    final overdue = _isOverdue(item);
    final selected = _selected.contains(item.key);
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: AppCard(
        padding: EdgeInsets.zero,
        child: Material(
          type: MaterialType.transparency,
          child: InkWell(
            borderRadius: BorderRadius.circular(18),
            onTap: () => _showPreview(item),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(10, 10, 12, 10),
              child: Row(
                children: [
                  Checkbox(
                    value: selected,
                    onChanged: (value) => setState(() {
                      if (value == true) {
                        _selected.add(item.key);
                      } else {
                        _selected.remove(item.key);
                      }
                    }),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                item.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.outfit(
                                  color: appTextStrong,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            if (overdue)
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 7,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: const Color(
                                    0xFFDC2626,
                                  ).withValues(alpha: 0.1),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Text(
                                  '${item.overdueDays} days late',
                                  style: GoogleFonts.outfit(
                                    color: const Color(0xFFDC2626),
                                    fontSize: 8,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                          ],
                        ),
                        Text(
                          [
                            item.className,
                            if (item.section.isNotEmpty) item.section,
                            item.admissionNumber,
                          ].where((text) => text.isNotEmpty).join(' • '),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            color: appTextMuted,
                            fontSize: 9,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${asCurrency(item.outstanding)} due • ${item.feeCount} fee record(s)',
                          style: GoogleFonts.outfit(
                            color: const Color(0xFFD97706),
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    tooltip: 'Send reminder',
                    onPressed: _sending ? null : () => _sendReminders([item]),
                    icon: const Icon(Icons.send_rounded, size: 18),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildActionBar() {
    if (_defaulters.isEmpty) return const SizedBox.shrink();
    final count = _selected.length;
    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 4, 12, 10),
        child: Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                onPressed: () => setState(() {
                  if (_selected.length == _visible.length) {
                    _selected.clear();
                  } else {
                    _selected
                      ..clear()
                      ..addAll(_visible.map((item) => item.key));
                  }
                }),
                icon: const Icon(Icons.select_all_rounded, size: 18),
                label: Text(
                  _selected.length == _visible.length && _visible.isNotEmpty
                      ? 'Clear'
                      : 'Select all',
                ),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              flex: 2,
              child: FilledButton.icon(
                onPressed: count == 0 || _sending
                    ? null
                    : () => _sendReminders(),
                icon: _sending
                    ? const SizedBox(
                        height: 16,
                        width: 16,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.send_rounded, size: 18),
                label: Text(
                  count == 0
                      ? 'Select students'
                      : 'Send $count • ${asCurrency(_selectedOutstanding)}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _showPreview(_Defaulter item) async {
    await showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.sizeOf(context).height * 0.8,
          ),
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.name,
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  [
                    item.className,
                    if (item.section.isNotEmpty) 'Section ${item.section}',
                    item.admissionNumber,
                  ].where((text) => text.isNotEmpty).join(' • '),
                  style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
                ),
                const SizedBox(height: 14),
                _previewLine('Outstanding', asCurrency(item.outstanding)),
                _previewLine('Fee records', item.feeCount.toString()),
                _previewLine(
                  'Oldest due date',
                  item.oldestDue == null ? '—' : asDate(item.oldestDue),
                ),
                _previewLine(
                  'Guardian phone',
                  item.phone.isEmpty ? 'Not recorded' : item.phone,
                ),
                const SizedBox(height: 16),
                Text(
                  'Message preview',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 6),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: appSurfaceMuted,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: SelectableText(
                    _message(item),
                    style: GoogleFonts.outfit(
                      color: appTextMuted,
                      fontSize: 10,
                      height: 1.4,
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () => _copyReminders([item]),
                        icon: const Icon(Icons.copy_rounded, size: 16),
                        label: const Text('Copy'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: FilledButton.icon(
                        onPressed: _sending
                            ? null
                            : () async {
                                Navigator.pop(context);
                                await _sendReminders([item]);
                              },
                        icon: const Icon(Icons.send_rounded, size: 16),
                        label: const Text('Send reminder'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _previewLine(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
            ),
          ),
          Text(
            value,
            style: GoogleFonts.outfit(
              color: appTextStrong,
              fontSize: 11,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

class _Defaulter {
  final String id;
  final String name;
  final String className;
  final String section;
  final String admissionNumber;
  final String phone;
  double outstanding;
  int feeCount;
  DateTime? oldestDue;
  bool partial;

  _Defaulter({
    required this.id,
    required this.name,
    required this.className,
    required this.section,
    required this.admissionNumber,
    required this.phone,
    required this.outstanding,
    required this.feeCount,
    required this.oldestDue,
    required this.partial,
  });

  String get key => id.isEmpty ? name : id;

  int get overdueDays {
    if (oldestDue == null) return 0;
    final days = DateTime.now().difference(oldestDue!).inDays;
    return days < 0 ? 0 : days;
  }
}
