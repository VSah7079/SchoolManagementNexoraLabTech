import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class NoticesScreen extends StatefulWidget {
  final bool embedded;

  const NoticesScreen({super.key, this.embedded = false});

  @override
  State<NoticesScreen> createState() => _NoticesScreenState();
}

class _NoticesScreenState extends State<NoticesScreen> {
  bool _loading = true;
  bool _stale = false;
  bool _saving = false;
  String? _error;
  List<Map<String, dynamic>> _notices = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;

  bool get _canPublish =>
      _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL' || _user.isTeacher;
  bool get _canModerate =>
      _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';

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
      final result = await ApiService.getWithCache(
        '/communication/notices',
        token: _token,
        cacheKey: '${_user.id}_notices',
      );
      if (!mounted) return;
      setState(() {
        _notices = asList(result.data);
        _stale = result.isStale;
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
        _error = 'Unable to load notices: $error';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> get _visibleNotices {
    if (_user.isDirector || _user.role == 'PRINCIPAL') return _notices;
    final roleAudience = _user.isTeacher
        ? 'TEACHERS'
        : _user.isStudent
        ? 'STUDENTS'
        : 'PARENTS';
    return _notices.where((notice) {
      final audience = (notice['audience'] ?? notice['targetAudience'] ?? 'ALL')
          .toString()
          .toUpperCase();
      return audience == 'ALL' || audience == roleAudience;
    }).toList();
  }

  Future<void> _createNotice() async {
    final titleController = TextEditingController();
    final contentController = TextEditingController();
    final categoryController = TextEditingController(text: 'General');
    final validUntilController = TextEditingController();
    var audience = 'ALL';
    var priority = 'INFO';
    var pinned = false;
    final formKey = GlobalKey<FormState>();

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Publish school notice'),
          content: SizedBox(
            width: 440,
            child: Form(
              key: formKey,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    TextFormField(
                      controller: titleController,
                      decoration: const InputDecoration(labelText: 'Title'),
                      validator: (value) =>
                          value == null || value.trim().isEmpty
                          ? 'Enter a notice title'
                          : null,
                    ),
                    TextFormField(
                      controller: contentController,
                      minLines: 3,
                      maxLines: 5,
                      decoration: const InputDecoration(
                        labelText: 'Notice details',
                      ),
                      validator: (value) =>
                          value == null || value.trim().isEmpty
                          ? 'Enter the notice details'
                          : null,
                    ),
                    TextFormField(
                      controller: categoryController,
                      decoration: const InputDecoration(labelText: 'Category'),
                    ),
                    DropdownButtonFormField<String>(
                      initialValue: audience,
                      decoration: const InputDecoration(labelText: 'Audience'),
                      items: const [
                        DropdownMenuItem(value: 'ALL', child: Text('Everyone')),
                        DropdownMenuItem(
                          value: 'TEACHERS',
                          child: Text('Teachers'),
                        ),
                        DropdownMenuItem(
                          value: 'STUDENTS',
                          child: Text('Students'),
                        ),
                        DropdownMenuItem(
                          value: 'PARENTS',
                          child: Text('Parents'),
                        ),
                      ],
                      onChanged: (value) {
                        if (value != null) {
                          setDialogState(() => audience = value);
                        }
                      },
                    ),
                    DropdownButtonFormField<String>(
                      initialValue: priority,
                      decoration: const InputDecoration(labelText: 'Priority'),
                      items: const [
                        DropdownMenuItem(value: 'INFO', child: Text('Info')),
                        DropdownMenuItem(
                          value: 'WARNING',
                          child: Text('Warning'),
                        ),
                        DropdownMenuItem(
                          value: 'CRITICAL',
                          child: Text('Critical'),
                        ),
                      ],
                      onChanged: (value) {
                        if (value != null) {
                          setDialogState(() => priority = value);
                        }
                      },
                    ),
                    TextFormField(
                      controller: validUntilController,
                      decoration: const InputDecoration(
                        labelText: 'Valid until (optional, YYYY-MM-DD)',
                      ),
                    ),
                    CheckboxListTile(
                      contentPadding: EdgeInsets.zero,
                      value: pinned,
                      title: const Text('Pin this notice'),
                      onChanged: (value) =>
                          setDialogState(() => pinned = value ?? false),
                    ),
                  ],
                ),
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                if (formKey.currentState!.validate()) {
                  Navigator.pop(context, true);
                }
              },
              child: const Text('Publish'),
            ),
          ],
        ),
      ),
    );

    if (confirmed != true) {
      titleController.dispose();
      contentController.dispose();
      categoryController.dispose();
      validUntilController.dispose();
      return;
    }

    try {
      final validUntil = validUntilController.text.trim();
      if (validUntil.isNotEmpty && DateTime.tryParse(validUntil) == null) {
        _showMessage('Enter the valid-until date as YYYY-MM-DD.');
        return;
      }
      setState(() => _saving = true);
      await ApiService.post(
        '/communication/notices',
        token: _token,
        body: {
          'title': titleController.text.trim(),
          'content': contentController.text.trim(),
          'category': categoryController.text.trim().isEmpty
              ? 'General'
              : categoryController.text.trim(),
          'audience': audience,
          'priority': priority,
          'pinned': pinned,
          if (validUntil.isNotEmpty) 'validUntil': validUntil,
        },
      );
      if (!mounted) return;
      _showMessage('Notice published.');
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } finally {
      titleController.dispose();
      contentController.dispose();
      categoryController.dispose();
      validUntilController.dispose();
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _togglePin(Map<String, dynamic> notice) async {
    final noticeId = idOf(notice);
    if (noticeId.isEmpty) return;
    try {
      await ApiService.patch(
        '/communication/notices/$noticeId/pin',
        token: _token,
        body: const {},
      );
      if (mounted) await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    }
  }

  Future<void> _deleteNotice(String noticeId) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete notice?'),
        content: const Text('This notice will no longer be visible to users.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    try {
      await ApiService.delete(
        '/communication/notices/$noticeId',
        token: _token,
      );
      if (!mounted) return;
      _showMessage('Notice deleted.');
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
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
      appBar: widget.embedded ? null : AppBar(title: const Text('Notices')),
      body: Column(
        children: [
          if (_stale)
            MaterialBanner(
              content: const Text('Offline — showing saved notices.'),
              leading: const Icon(Icons.cloud_off_outlined),
              actions: [
                TextButton(onPressed: _load, child: const Text('Refresh')),
              ],
            ),
          Expanded(child: _buildBody()),
        ],
      ),
      floatingActionButton: _canPublish
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createNotice,
              icon: const Icon(Icons.campaign_outlined),
              label: Text(_saving ? 'Publishing...' : 'Publish notice'),
            )
          : null,
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return AppErrorView(message: _error!, onRetry: _load);

    final notices = _visibleNotices;
    if (notices.isEmpty) {
      return RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: const [
            AppEmptyCard(
              message: 'There are no notices to show right now.',
              icon: Icons.campaign_outlined,
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 96),
        itemCount: notices.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (context, index) => _buildNoticeCard(notices[index]),
      ),
    );
  }

  Widget _buildNoticeCard(Map<String, dynamic> notice) {
    final noticeId = idOf(notice);
    final pinned = notice['pinned'] == true;
    final createdAt = notice['publishDate'] ?? notice['createdAt'];
    final meta = [
      notice['category']?.toString(),
      asDate(createdAt),
      notice['audience']?.toString(),
    ].whereType<String>().where((text) => text.isNotEmpty).join(' • ');

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  notice['title']?.toString() ?? 'School notice',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              if (pinned)
                const Padding(
                  padding: EdgeInsets.only(left: 6),
                  child: Icon(
                    Icons.push_pin_outlined,
                    size: 17,
                    color: Color(0xFF2563EB),
                  ),
                ),
              if (_canModerate && noticeId.isNotEmpty)
                PopupMenuButton<String>(
                  tooltip: 'Manage notice',
                  onSelected: (action) {
                    if (action == 'pin') _togglePin(notice);
                    if (action == 'delete') _deleteNotice(noticeId);
                  },
                  itemBuilder: (context) => [
                    PopupMenuItem(
                      value: 'pin',
                      child: Text(pinned ? 'Unpin' : 'Pin to top'),
                    ),
                    const PopupMenuItem(
                      value: 'delete',
                      child: Text('Delete notice'),
                    ),
                  ],
                ),
            ],
          ),
          const SizedBox(height: 7),
          Text(
            notice['content']?.toString() ?? '',
            style: GoogleFonts.outfit(
              color: const Color(0xFF334155),
              fontSize: 12,
              height: 1.45,
            ),
          ),
          if (meta.isNotEmpty) ...[
            const SizedBox(height: 10),
            Text(
              meta,
              style: GoogleFonts.outfit(color: appTextFaint, fontSize: 10),
            ),
          ],
        ],
      ),
    );
  }
}
