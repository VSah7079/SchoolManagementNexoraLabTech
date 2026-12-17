import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/role_style.dart';
import '../../models/user_model.dart';
import '../../services/api_service.dart';
import '../../utils/json_utils.dart';
import '../../widgets/dashboard_kit.dart';
import '../fees_screen.dart';
import '../leave_requests_screen.dart';
import '../notices_screen.dart';
import '../progress_reports_screen.dart';
import '../school_messages_screen.dart';
import '../timetable_screen.dart';

class ParentHome extends StatefulWidget {
  final UserModel user;
  final RoleStyle role;

  const ParentHome({super.key, required this.user, required this.role});

  @override
  State<ParentHome> createState() => _ParentHomeState();
}

class _ParentHomeState extends State<ParentHome> {
  bool _loading = true;
  String? _error;
  List<Map<String, dynamic>> _children = [];

  String get _token => widget.user.token!;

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
        '/parents/profile/me',
        token: _token,
      );
      if (!mounted) return;
      setState(() {
        _children = asList(asMap(response)['children']);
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
        _error = 'Unable to load your family profile: $error';
        _loading = false;
      });
    }
  }

  Future<void> _open(Widget screen) {
    return Navigator.of(
      context,
    ).push(MaterialPageRoute<void>(builder: (_) => screen));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(onRefresh: _load, child: _buildBody()),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          const SizedBox(height: 40),
          AppErrorView(message: _error!, onRetry: _load),
        ],
      );
    }

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        AppHeroCard(
          role: widget.role,
          greeting: greetingForNow(),
          name: firstNameOf(widget.user.name),
          schoolName: widget.user.schoolName ?? 'Your school',
          caption: widget.role.tagline,
        ),
        const SizedBox(height: 20),
        AppSectionHeading(
          title: 'Your children',
          subtitle: _children.isEmpty
              ? 'Student accounts linked to your family'
              : '${_children.length} linked student${_children.length == 1 ? '' : 's'}',
        ),
        const SizedBox(height: 11),
        if (_children.isEmpty)
          const AppEmptyCard(
            message:
                'No student account is linked yet. Contact the school office to connect your child.',
            icon: Icons.family_restroom_outlined,
          )
        else
          ..._children.map(_buildChildCard),
        const SizedBox(height: 20),
        const AppSectionHeading(
          title: 'Family shortcuts',
          subtitle: 'Stay up to date with school life',
        ),
        const SizedBox(height: 11),
        AppQuickActionGrid(
          actions: [
            AppQuickAction(
              title: 'Fees',
              subtitle: 'View or pay dues',
              icon: Icons.account_balance_wallet_outlined,
              color: const Color(0xFF059669),
              onTap: () => _open(const FeesScreen()),
            ),
            AppQuickAction(
              title: 'Progress',
              subtitle: 'Reports & results',
              icon: Icons.insights_outlined,
              color: const Color(0xFF7C3AED),
              onTap: () => _open(const ProgressReportsScreen()),
            ),
            AppQuickAction(
              title: 'Timetable',
              subtitle: 'Class schedules',
              icon: Icons.calendar_month_outlined,
              color: const Color(0xFF2563EB),
              onTap: () => _open(const TimetableScreen()),
            ),
            AppQuickAction(
              title: 'Notices',
              subtitle: 'School updates',
              icon: Icons.campaign_outlined,
              color: const Color(0xFFD97706),
              onTap: () => _open(const NoticesScreen()),
            ),
            AppQuickAction(
              title: 'Messages',
              subtitle: 'Contact the school',
              icon: Icons.chat_bubble_outline,
              color: const Color(0xFF0891B2),
              onTap: () => _open(const SchoolMessagesScreen()),
            ),
            AppQuickAction(
              title: 'Leave',
              subtitle: 'Apply for your child',
              icon: Icons.event_busy_outlined,
              color: const Color(0xFFB45309),
              onTap: () => _open(const LeaveRequestsScreen()),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildChildCard(Map<String, dynamic> child) {
    final name = child['name']?.toString() ?? 'Student';
    final details = [
      child['className']?.toString(),
      if (child['section'] != null) 'Section ${child['section']}',
      if (child['admissionNumber'] != null)
        'Admission ${child['admissionNumber']}',
    ].whereType<String>().where((text) => text.isNotEmpty).join(' • ');

    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: AppCard(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            CircleAvatar(
              radius: 22,
              backgroundColor: widget.role.color.withValues(alpha: 0.1),
              child: Text(
                initialOf(name),
                style: GoogleFonts.outfit(
                  color: widget.role.color,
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
                      fontSize: 14,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    details.isEmpty ? 'Student account' : details,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.outfit(
                      color: appTextMuted,
                      fontSize: 10,
                    ),
                  ),
                ],
              ),
            ),
            IconButton(
              tooltip: 'View progress reports',
              onPressed: () => _open(const ProgressReportsScreen()),
              icon: Icon(Icons.chevron_right_rounded, color: widget.role.color),
            ),
          ],
        ),
      ),
    );
  }
}
