import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  List<Map<String, dynamic>> _notifications = [];
  bool _loading = true;
  String? _error;

  UserModel get _user => AuthService().currentUser!;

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
        '/notifications',
        token: _user.token!,
      );
      if (!mounted) return;
      setState(() {
        _notifications = response is List
            ? response
                  .whereType<Map>()
                  .map((item) => Map<String, dynamic>.from(item))
                  .toList()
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
        _error = 'Unable to load notifications: $error';
        _loading = false;
      });
    }
  }

  Future<void> _markAllRead() async {
    try {
      await ApiService.patch(
        '/notifications/read-all',
        token: _user.token!,
        body: const {},
      );
      if (mounted) {
        setState(() {
          for (final item in _notifications) {
            item['read'] = true;
          }
        });
      }
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    }
  }

  Future<void> _markRead(Map<String, dynamic> item) async {
    if (item['read'] == true) return;
    final id = item['_id']?.toString() ?? '';
    if (id.isEmpty) return;
    try {
      await ApiService.patch(
        '/notifications/$id/read',
        token: _user.token!,
        body: const {},
      );
      if (mounted) setState(() => item['read'] = true);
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
    final unreadCount = _notifications
        .where((item) => item['read'] != true)
        .length;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          if (unreadCount > 0)
            TextButton(
              onPressed: _markAllRead,
              child: const Text('Mark all read'),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(_error!, textAlign: TextAlign.center),
                  const SizedBox(height: 12),
                  OutlinedButton(onPressed: _load, child: const Text('Retry')),
                ],
              ),
            )
          : _notifications.isEmpty
          ? const Center(child: Text('No notifications yet.'))
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView.builder(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(12),
                itemCount: _notifications.length,
                itemBuilder: (context, index) {
                  final item = _notifications[index];
                  final createdAt = DateTime.tryParse(
                    item['createdAt']?.toString() ?? '',
                  );
                  final isRead = item['read'] == true;
                  return Card(
                    child: ListTile(
                      onTap: () => _markRead(item),
                      leading: CircleAvatar(
                        backgroundColor: isRead
                            ? const Color(0xFFF1F5F9)
                            : const Color(0xFFEFF6FF),
                        child: Icon(
                          isRead
                              ? Icons.notifications_none
                              : Icons.notifications_active_outlined,
                          color: isRead
                              ? const Color(0xFF64748B)
                              : const Color(0xFF2563EB),
                        ),
                      ),
                      title: Text(
                        item['title']?.toString() ?? 'Notification',
                        style: TextStyle(
                          fontWeight: isRead
                              ? FontWeight.w500
                              : FontWeight.bold,
                        ),
                      ),
                      subtitle: Padding(
                        padding: const EdgeInsets.only(top: 6),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(item['message']?.toString() ?? ''),
                            if (createdAt != null) ...[
                              const SizedBox(height: 6),
                              Text(
                                DateFormat('d MMM, h:mm a').format(createdAt),
                                style: Theme.of(context).textTheme.labelSmall,
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
    );
  }
}
