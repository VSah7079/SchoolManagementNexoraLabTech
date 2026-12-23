import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';
import '../widgets/nexora_brand.dart';

class PlatformAdminScreen extends StatefulWidget {
  const PlatformAdminScreen({super.key});

  @override
  State<PlatformAdminScreen> createState() => _PlatformAdminScreenState();
}

class _PlatformAdminScreenState extends State<PlatformAdminScreen> {
  final TextEditingController _searchController = TextEditingController();
  int _selectedPage = 0;
  bool _loading = true;
  String? _error;
  dynamic _data;
  String _schoolSearch = '';
  String? _updatingSchoolId;

  String get _token => AuthService().currentUser!.token!;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final path = _selectedPage == 0
          ? '/super-admin/stats'
          : '/super-admin/schools';
      final response = await ApiService.get(path, token: _token);
      if (!mounted) return;
      setState(() {
        _data = response;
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
        _error = 'Unable to load platform data: $error';
        _loading = false;
      });
    }
  }

  void _signOut() => AuthService().logout();

  Future<void> _toggleSchoolStatus(Map<String, dynamic> school) async {
    final id = school['_id']?.toString() ?? '';
    if (id.isEmpty) return;
    final currentStatus =
        school['status']?.toString().toUpperCase() ?? 'ACTIVE';
    final nextStatus = currentStatus == 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('$nextStatus school?'),
        content: Text(
          'This will set ${school['name'] ?? 'this school'} to $nextStatus.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(nextStatus),
          ),
        ],
      ),
    );
    if (confirmed != true) return;

    setState(() => _updatingSchoolId = id);
    try {
      await ApiService.put(
        '/super-admin/schools/$id/status',
        token: _token,
        body: {'status': nextStatus},
      );
      if (!mounted) return;
      await _load();
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error.message)));
      }
    } finally {
      if (mounted) setState(() => _updatingSchoolId = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            NexoraBrandMark(size: 30),
            SizedBox(width: 10),
            Expanded(child: Text('Nexora Cloud Console')),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
          IconButton(
            tooltip: 'Sign out',
            onPressed: _signOut,
            icon: const Icon(Icons.logout_rounded),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Padding(
              padding: const EdgeInsets.all(16),
              child: Center(
                child: AppErrorView(message: _error!, onRetry: _load),
              ),
            )
          : RefreshIndicator(
              onRefresh: _load,
              child: _selectedPage == 0
                  ? _buildOverview(asMap(_data))
                  : _buildSchools(asList(_data)),
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedPage,
        onDestinationSelected: (index) {
          setState(() => _selectedPage = index);
          _load();
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.insights_outlined),
            selectedIcon: Icon(Icons.insights_rounded),
            label: 'Overview',
          ),
          NavigationDestination(
            icon: Icon(Icons.apartment_outlined),
            selectedIcon: Icon(Icons.apartment_rounded),
            label: 'Schools',
          ),
        ],
      ),
    );
  }

  Widget _buildOverview(Map<String, dynamic> stats) {
    final plans = asMap(stats['plans']);
    final recentSchools = asList(stats['recentSchools']);

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 32),
      children: [
        AppPageBanner(
          icon: Icons.cloud_done_rounded,
          title: 'Multi-Tenant SaaS Health',
          subtitle:
              'Monitor active school tenants, subscriptions, and platform MRR.',
          accent: const Color(0xFF4F46E5),
          pills: [
            AppBannerPill(
              icon: Icons.apartment_rounded,
              label: '${stats['totalSchools'] ?? 0} Schools',
            ),
            AppBannerPill(
              icon: Icons.trending_up_rounded,
              label: 'MRR ${asCurrency(stats['estimatedMRR'])}',
            ),
          ],
        ),
        const SizedBox(height: 14),
        AppMetricGrid(
          children: [
            AppMetricTile(
              label: 'Total Schools',
              value: '${stats['totalSchools'] ?? 0}',
              icon: Icons.apartment_rounded,
              color: const Color(0xFF2563EB),
            ),
            AppMetricTile(
              label: 'Active Tenants',
              value: '${stats['activeSchools'] ?? 0}',
              icon: Icons.check_circle_outline_rounded,
              color: const Color(0xFF059669),
            ),
            AppMetricTile(
              label: 'Expired',
              value: '${stats['expiredSchools'] ?? 0}',
              icon: Icons.timer_off_outlined,
              color: const Color(0xFFDC2626),
            ),
            AppMetricTile(
              label: 'Total Users',
              value: '${stats['totalUsers'] ?? 0}',
              icon: Icons.people_outline_rounded,
              color: const Color(0xFF7C3AED),
            ),
            AppMetricTile(
              label: 'Students',
              value: '${stats['totalStudents'] ?? 0}',
              icon: Icons.school_outlined,
              color: const Color(0xFF0D9488),
            ),
            AppMetricTile(
              label: 'Teachers',
              value: '${stats['totalTeachers'] ?? 0}',
              icon: Icons.groups_outlined,
              color: const Color(0xFF4F46E5),
            ),
            AppMetricTile(
              label: 'Total Revenue',
              value: asCurrency(stats['totalRevenue']),
              icon: Icons.payments_outlined,
              color: const Color(0xFFD97706),
            ),
            AppMetricTile(
              label: 'Estimated MRR',
              value: asCurrency(stats['estimatedMRR']),
              icon: Icons.trending_up_rounded,
              color: const Color(0xFF0284C7),
            ),
          ],
        ),
        const SizedBox(height: 14),
        AppCard(
          padding: const EdgeInsets.all(15),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Subscription Mix',
                style: GoogleFonts.outfit(
                  color: appTextStrong,
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  AppStatusPill(
                    label: 'FREE: ${plans['FREE'] ?? 0}',
                    color: const Color(0xFF64748B),
                  ),
                  AppStatusPill(
                    label: 'STANDARD: ${plans['STANDARD'] ?? 0}',
                    color: const Color(0xFF2563EB),
                  ),
                  AppStatusPill(
                    label: 'PREMIUM: ${plans['PREMIUM'] ?? 0}',
                    color: const Color(0xFF7C3AED),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const AppSectionHeading(
          title: 'Recently Onboarded',
          subtitle: 'Latest tenant institutions',
        ),
        const SizedBox(height: 10),
        if (recentSchools.isEmpty)
          const AppEmptyCard(
            icon: Icons.apartment_outlined,
            message: 'No recent school onboardings yet.',
          )
        else
          ...recentSchools.map((school) {
            final status = (school['status'] ?? 'ACTIVE')
                .toString()
                .toUpperCase();
            final statusColor = status == 'ACTIVE'
                ? const Color(0xFF059669)
                : const Color(0xFFDC2626);
            return AppCampusRowTile(
              icon: Icons.apartment_rounded,
              color: const Color(0xFF2563EB),
              title: school['name']?.toString() ?? 'School',
              subtitle:
                  '${school['code'] ?? ''} • ${school['subscriptionPlan'] ?? 'FREE'}',
              badgeText: status,
              badgeColor: statusColor,
            );
          }),
      ],
    );
  }

  Widget _buildSchools(List<Map<String, dynamic>> schools) {
    final term = _schoolSearch.trim().toLowerCase();
    final visibleSchools = schools.where((school) {
      if (term.isEmpty) return true;
      final director = asMap(school['director']);
      return [
        school['name'],
        school['code'],
        school['subdomain'],
        director['name'],
        director['email'],
      ].join(' ').toLowerCase().contains(term);
    }).toList();

    return CustomScrollView(
      physics: const AlwaysScrollableScrollPhysics(),
      slivers: [
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
          sliver: SliverToBoxAdapter(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                AppPageBanner(
                  icon: Icons.apartment_rounded,
                  title: 'School Tenants',
                  subtitle:
                      'Manage tenant access, subdomains, and subscription tiers.',
                  accent: const Color(0xFF2563EB),
                  pills: [
                    AppBannerPill(
                      icon: Icons.layers_rounded,
                      label: '${schools.length} Tenants',
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                AppSearchField(
                  controller: _searchController,
                  hintText: 'Search schools, subdomains, or directors',
                  onChanged: (value) => setState(() => _schoolSearch = value),
                  onClear: _schoolSearch.isEmpty
                      ? null
                      : () {
                          _searchController.clear();
                          setState(() => _schoolSearch = '');
                        },
                ),
              ],
            ),
          ),
        ),
        if (visibleSchools.isEmpty)
          const SliverPadding(
            padding: EdgeInsets.symmetric(horizontal: 16),
            sliver: SliverToBoxAdapter(
              child: AppEmptyCard(
                icon: Icons.apartment_outlined,
                message: 'No matching school tenants found.',
              ),
            ),
          )
        else
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
            sliver: SliverList.separated(
              itemCount: visibleSchools.length,
              separatorBuilder: (_, _) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final school = visibleSchools[index];
                final director = asMap(school['director']);
                final id = school['_id']?.toString();
                final status =
                    school['status']?.toString().toUpperCase() ?? 'ACTIVE';
                final isActive = status == 'ACTIVE';
                final statusColor = isActive
                    ? const Color(0xFF059669)
                    : const Color(0xFFDC2626);
                final plan =
                    school['subscriptionPlan']?.toString().toUpperCase() ??
                    'FREE';

                return AppCard(
                  padding: const EdgeInsets.all(14),
                  child: Row(
                    children: [
                      Container(
                        width: 42,
                        height: 42,
                        decoration: BoxDecoration(
                          color: statusColor.withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Icon(
                          Icons.apartment_rounded,
                          color: statusColor,
                          size: 20,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              school['name']?.toString() ?? 'School',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: GoogleFonts.outfit(
                                color: appTextStrong,
                                fontSize: 14.5,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              [
                                school['code']?.toString(),
                                school['subdomain']?.toString(),
                                director['name']?.toString(),
                              ]
                                  .whereType<String>()
                                  .where((t) => t.isNotEmpty)
                                  .join(' • '),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: GoogleFonts.plusJakartaSans(
                                color: appTextMuted,
                                fontSize: 11.5,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Wrap(
                              spacing: 6,
                              runSpacing: 4,
                              children: [
                                AppStatusPill(
                                  label: status,
                                  color: statusColor,
                                ),
                                AppStatusPill(
                                  label: plan,
                                  color: const Color(0xFF4F46E5),
                                ),
                                AppStatusPill(
                                  label:
                                      '${school['studentCount'] ?? 0} Students • ${school['teacherCount'] ?? 0} Staff',
                                  color: const Color(0xFF64748B),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 6),
                      IconButton.filledTonal(
                        tooltip: isActive
                            ? 'Deactivate school'
                            : 'Activate school',
                        onPressed: _updatingSchoolId == id
                            ? null
                            : () => _toggleSchoolStatus(school),
                        icon: _updatingSchoolId == id
                            ? const SizedBox(
                                width: 18,
                                height: 18,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                ),
                              )
                            : Icon(
                                isActive
                                    ? Icons.pause_circle_outline_rounded
                                    : Icons.play_circle_outline_rounded,
                                color: statusColor,
                              ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
      ],
    );
  }
}
