import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class TimetableScreen extends StatefulWidget {
  final bool embedded;

  const TimetableScreen({super.key, this.embedded = false});

  @override
  State<TimetableScreen> createState() => _TimetableScreenState();
}

class _TimetableScreenState extends State<TimetableScreen> {
  bool _loading = true;
  bool _stale = false;
  String? _error;
  List<Map<String, dynamic>> _entries = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;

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
        '/academics/timetable',
        token: _token,
        cacheKey: '${_user.id}_timetable',
      );
      if (!mounted) return;
      setState(() {
        _entries = asList(result.data);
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
        _error = 'Unable to load the timetable: $error';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded ? null : AppBar(title: const Text('Timetable')),
      body: Column(
        children: [
          if (_stale)
            MaterialBanner(
              content: const Text('Offline — showing saved timetable.'),
              leading: const Icon(Icons.cloud_off_outlined),
              actions: [
                TextButton(onPressed: _load, child: const Text('Refresh')),
              ],
            ),
          Expanded(child: _buildBody()),
        ],
      ),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return AppErrorView(message: _error!, onRetry: _load);
    }
    if (_entries.isEmpty) {
      return RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: const [
            AppEmptyCard(
              message: 'No published timetable is available yet.',
              icon: Icons.calendar_month_outlined,
            ),
          ],
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
        itemCount: _entries.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (context, index) {
          final entry = _entries[index];
          final schedule = entry['schedule'];
          final room = entry['roomNumber']?.toString() ?? '';
          return AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      height: 36,
                      width: 36,
                      decoration: BoxDecoration(
                        color: const Color(0xFF2563EB).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(11),
                      ),
                      child: const Icon(
                        Icons.schedule_rounded,
                        color: Color(0xFF2563EB),
                        size: 19,
                      ),
                    ),
                    const SizedBox(width: 11),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${entry['className'] ?? 'Class'} ${entry['section'] ?? ''}'
                                .trim(),
                            style: GoogleFonts.outfit(
                              color: appTextStrong,
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          if (room.isNotEmpty)
                            Text(
                              'Room $room',
                              style: GoogleFonts.outfit(
                                color: appTextMuted,
                                fontSize: 11,
                              ),
                            ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  schedule is String
                      ? schedule
                      : const JsonEncoder.withIndent(
                          '  ',
                        ).convert(schedule ?? {}),
                  maxLines: 10,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: const Color(0xFF334155),
                    fontSize: 12,
                    height: 1.4,
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
