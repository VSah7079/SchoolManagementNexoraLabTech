import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class SchoolMessagesScreen extends StatefulWidget {
  const SchoolMessagesScreen({super.key});

  @override
  State<SchoolMessagesScreen> createState() => _SchoolMessagesScreenState();
}

class _SchoolMessagesScreenState extends State<SchoolMessagesScreen> {
  final TextEditingController _searchController = TextEditingController();
  List<Map<String, dynamic>> _contacts = [];
  String _search = '';
  bool _loading = true;
  String? _error;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;

  @override
  void initState() {
    super.initState();
    _loadContacts();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadContacts() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await ApiService.get(
        '/communication/messages/contacts',
        token: _token,
      );
      if (!mounted) return;
      setState(() {
        _contacts = asList(response);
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
        _error = 'Unable to load contacts: $error';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> get _visibleContacts {
    final term = _search.trim().toLowerCase();
    if (term.isEmpty) return _contacts;
    return _contacts.where((c) {
      return [
        c['name'],
        c['role'],
        c['email'],
      ].join(' ').toLowerCase().contains(term);
    }).toList();
  }

  Color _roleColor(String role) => switch (role.toUpperCase()) {
    'DIRECTOR' || 'PRINCIPAL' => const Color(0xFF4F46E5),
    'TEACHER' => const Color(0xFF0D9488),
    'PARENT' => const Color(0xFFD97706),
    _ => const Color(0xFF2563EB),
  };

  @override
  Widget build(BuildContext context) {
    final contacts = _visibleContacts;

    return Scaffold(
      appBar: AppBar(
        title: const Text('School Messages'),
        actions: [
          IconButton(
            tooltip: 'Refresh contacts',
            onPressed: _loading ? null : _loadContacts,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadContacts,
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
                      icon: Icons.chat_bubble_rounded,
                      title: 'Campus Messaging',
                      subtitle:
                          'Direct communication with faculty, administration, and parents.',
                      accent: const Color(0xFF0284C7),
                      pills: [
                        AppBannerPill(
                          icon: Icons.people_outline_rounded,
                          label: '${_contacts.length} Contacts',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppSearchField(
                      controller: _searchController,
                      hintText: 'Search name or role',
                      onChanged: (value) => setState(() => _search = value),
                      onClear: _search.isEmpty
                          ? null
                          : () {
                              _searchController.clear();
                              setState(() => _search = '');
                            },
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
                  child: AppErrorView(message: _error!, onRetry: _loadContacts),
                ),
              )
            else if (contacts.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: Icons.forum_outlined,
                    message: _search.isEmpty
                        ? 'No school contacts are available right now.'
                        : 'No contacts match "$_search".',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
                sliver: SliverList.separated(
                  itemCount: contacts.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) {
                    final contact = contacts[index];
                    final id = contact['_id']?.toString() ?? '';
                    if (id.isEmpty) return const SizedBox.shrink();
                    final name =
                        contact['name']?.toString() ?? 'School contact';
                    final role = (contact['role']?.toString() ?? 'MEMBER')
                        .toUpperCase();
                    final accent = _roleColor(role);
                    return Material(
                      color: Colors.transparent,
                      child: InkWell(
                        borderRadius: BorderRadius.circular(20),
                        onTap: () async {
                          await Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => _ConversationScreen(
                                contact: contact,
                                currentUserId: _user.id,
                                token: _token,
                                accent: accent,
                              ),
                            ),
                          );
                        },
                        child: AppCard(
                          padding: const EdgeInsets.all(14),
                          child: Row(
                            children: [
                              Container(
                                width: 44,
                                height: 44,
                                decoration: BoxDecoration(
                                  color: accent.withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(14),
                                ),
                                alignment: Alignment.center,
                                child: Text(
                                  initialOf(name),
                                  style: GoogleFonts.outfit(
                                    color: accent,
                                    fontSize: 16,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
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
                                    const SizedBox(height: 3),
                                    AppStatusPill(label: role, color: accent),
                                  ],
                                ),
                              ),
                              Icon(
                                Icons.chevron_right_rounded,
                                color: appTextFaint,
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _ConversationScreen extends StatefulWidget {
  const _ConversationScreen({
    required this.contact,
    required this.currentUserId,
    required this.token,
    required this.accent,
  });

  final Map<String, dynamic> contact;
  final String currentUserId;
  final String token;
  final Color accent;

  @override
  State<_ConversationScreen> createState() => _ConversationScreenState();
}

class _ConversationScreenState extends State<_ConversationScreen> {
  final _messageController = TextEditingController();
  List<Map<String, dynamic>> _messages = [];
  bool _loading = true;
  bool _sending = false;
  String? _error;

  String get _contactId => widget.contact['_id']?.toString() ?? '';

  @override
  void initState() {
    super.initState();
    _loadMessages();
  }

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  Future<void> _loadMessages() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await ApiService.get(
        '/communication/messages/$_contactId',
        token: widget.token,
      );
      if (!mounted) return;
      setState(() {
        _messages = asList(response);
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
        _error = 'Unable to load conversation: $error';
        _loading = false;
      });
    }
  }

  String _idOfValue(dynamic value) {
    if (value is Map) {
      return value['_id']?.toString() ?? value['id']?.toString() ?? '';
    }
    return value?.toString() ?? '';
  }

  Future<void> _send() async {
    final text = _messageController.text.trim();
    if (text.isEmpty || _sending) return;
    setState(() => _sending = true);
    try {
      await ApiService.post(
        '/communication/messages',
        token: widget.token,
        body: {'recipientId': _contactId, 'text': text},
      );
      if (!mounted) return;
      _messageController.clear();
      await _loadMessages();
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error.message)));
      }
    } on Exception catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not send message: $error')),
        );
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final contactName = widget.contact['name']?.toString() ?? 'School contact';
    final role = widget.contact['role']?.toString() ?? '';
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0,
        title: Row(
          children: [
            Container(
              width: 34,
              height: 34,
              decoration: BoxDecoration(
                color: widget.accent.withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(10),
              ),
              alignment: Alignment.center,
              child: Text(
                initialOf(contactName),
                style: GoogleFonts.outfit(
                  color: widget.accent,
                  fontSize: 13,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    contactName,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  if (role.isNotEmpty)
                    Text(
                      role,
                      style: GoogleFonts.plusJakartaSans(
                        color: appTextFaint,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Refresh conversation',
            onPressed: _loading ? null : _loadMessages,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(child: _buildMessages()),
          Container(
            decoration: BoxDecoration(
              color: appSurface,
              border: Border(top: BorderSide(color: appCardBorder)),
            ),
            child: SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _messageController,
                        minLines: 1,
                        maxLines: 4,
                        textCapitalization: TextCapitalization.sentences,
                        decoration: InputDecoration(
                          hintText: 'Message $contactName...',
                          isDense: true,
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 11,
                          ),
                        ),
                        onSubmitted: (_) => _send(),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      tooltip: 'Send message',
                      onPressed: _sending ? null : _send,
                      icon: _sending
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.send_rounded, size: 19),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMessages() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Padding(
        padding: const EdgeInsets.all(16),
        child: Center(
          child: AppErrorView(message: _error!, onRetry: _loadMessages),
        ),
      );
    }
    if (_messages.isEmpty) {
      return const Padding(
        padding: EdgeInsets.all(24),
        child: Center(
          child: AppEmptyCard(
            icon: Icons.chat_bubble_outline_rounded,
            message: 'No messages yet. Say hello to start this thread.',
          ),
        ),
      );
    }
    return ListView.separated(
      reverse: true,
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
      itemCount: _messages.length,
      separatorBuilder: (_, _) => const SizedBox(height: 8),
      itemBuilder: (context, index) {
        final message = _messages[_messages.length - 1 - index];
        final isMine = _idOfValue(message['senderId']) == widget.currentUserId;
        final createdAt = DateTime.tryParse(
          message['createdAt']?.toString() ?? '',
        );
        return Align(
          alignment: isMine ? Alignment.centerRight : Alignment.centerLeft,
          child: ConstrainedBox(
            constraints: BoxConstraints(
              maxWidth: MediaQuery.sizeOf(context).width * 0.78,
            ),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: isMine ? const Color(0xFF2563EB) : appSurface,
                borderRadius: BorderRadius.only(
                  topLeft: const Radius.circular(18),
                  topRight: const Radius.circular(18),
                  bottomLeft: Radius.circular(isMine ? 18 : 5),
                  bottomRight: Radius.circular(isMine ? 5 : 18),
                ),
                border: isMine ? null : Border.all(color: appCardBorder),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      message['text']?.toString() ?? '',
                      style: GoogleFonts.plusJakartaSans(
                        color: isMine ? Colors.white : appTextStrong,
                        fontSize: 13.5,
                        height: 1.4,
                      ),
                    ),
                  ),
                  if (createdAt != null) ...[
                    const SizedBox(height: 4),
                    Text(
                      DateFormat('h:mm a').format(createdAt),
                      style: GoogleFonts.plusJakartaSans(
                        color: isMine
                            ? Colors.white.withValues(alpha: 0.78)
                            : appTextFaint,
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
