import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';

class PlatformAdminScreen extends StatefulWidget {
  const PlatformAdminScreen({super.key});

  @override
  State<PlatformAdminScreen> createState() => _PlatformAdminScreenState();
}

class _PlatformAdminScreenState extends State<PlatformAdminScreen> {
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

  Map<String, dynamic> _asMap(dynamic value) {
    if (value is Map) return Map<String, dynamic>.from(value);
    return {};
  }

  List<Map<String, dynamic>> _asList(dynamic value) {
    if (value is! List) return [];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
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
        title: const Text('Platform console'),
        actions: [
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
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(_error!, textAlign: TextAlign.center),
                    const SizedBox(height: 12),
                    OutlinedButton(
                      onPressed: _load,
                      child: const Text('Retry'),
                    ),
                  ],
                ),
              ),
            )
          : RefreshIndicator(
              onRefresh: _load,
              child: _selectedPage == 0
                  ? _buildOverview(_asMap(_data))
                  : _buildSchools(_asList(_data)),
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
            label: 'Overview',
          ),
          NavigationDestination(
            icon: Icon(Icons.apartment_outlined),
            label: 'Schools',
          ),
        ],
      ),
    );
  }

  Widget _buildOverview(Map<String, dynamic> stats) {
    final plans = _asMap(stats['plans']);
    final recentSchools = _asList(stats['recentSchools']);
    final values = <(String, dynamic, IconData)>[
      ('Schools', stats['totalSchools'], Icons.apartment_outlined),
      ('Active schools', stats['activeSchools'], Icons.check_circle_outline),
      ('Expired schools', stats['expiredSchools'], Icons.timer_off_outlined),
      ('Users', stats['totalUsers'], Icons.people_outline),
      ('Students', stats['totalStudents'], Icons.school_outlined),
      ('Teachers', stats['totalTeachers'], Icons.groups_outlined),
      (
        'Platform revenue',
        _currency(stats['totalRevenue']),
        Icons.payments_outlined,
      ),
      ('Estimated MRR', _currency(stats['estimatedMRR']), Icons.trending_up),
    ];
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      children: [
        Text('Platform health', style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        ...values.map(
          (item) => Card(
            child: ListTile(
              leading: Icon(
                item.$3,
                color: Theme.of(context).colorScheme.primary,
              ),
              title: Text(item.$2?.toString() ?? '0'),
              subtitle: Text(item.$1),
            ),
          ),
        ),
        Card(
          child: ListTile(
            title: const Text('Subscription plans'),
            subtitle: Text(
              'Free ${plans['FREE'] ?? 0} • Standard ${plans['STANDARD'] ?? 0} • Premium ${plans['PREMIUM'] ?? 0}',
            ),
          ),
        ),
        const SizedBox(height: 12),
        Text(
          'Recently added schools',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        ...recentSchools.map(
          (school) => ListTile(
            title: Text(school['name']?.toString() ?? 'School'),
            subtitle: Text(
              '${school['code'] ?? ''} • ${school['subscriptionPlan'] ?? 'FREE'}',
            ),
            trailing: Text(school['status']?.toString() ?? ''),
          ),
        ),
      ],
    );
  }

  Widget _buildSchools(List<Map<String, dynamic>> schools) {
    final term = _schoolSearch.trim().toLowerCase();
    final visibleSchools = schools.where((school) {
      if (term.isEmpty) return true;
      final director = _asMap(school['director']);
      return [
        school['name'],
        school['code'],
        school['subdomain'],
        director['name'],
        director['email'],
      ].join(' ').toLowerCase().contains(term);
    }).toList();
    if (schools.isEmpty) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: const [
          SizedBox(height: 180),
          Center(child: Text('No schools are registered yet.')),
        ],
      );
    }
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(12),
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: TextField(
            onChanged: (value) => setState(() => _schoolSearch = value),
            decoration: const InputDecoration(
              prefixIcon: Icon(Icons.search),
              hintText: 'Search schools, subdomains, or directors',
            ),
          ),
        ),
        if (visibleSchools.isEmpty)
          const Padding(
            padding: EdgeInsets.all(24),
            child: Center(child: Text('No matching schools.')),
          ),
        ...visibleSchools.map((school) {
          final director = _asMap(school['director']);
          final id = school['_id']?.toString();
          final status = school['status']?.toString().toUpperCase() ?? '';
          return Card(
            child: ListTile(
              title: Text(school['name']?.toString() ?? 'School'),
              subtitle: Text(
                [
                  school['code']?.toString(),
                  school['subdomain']?.toString(),
                  director['name']?.toString(),
                  '${school['studentCount'] ?? 0} students • ${school['teacherCount'] ?? 0} teachers',
                ].whereType<String>().where((text) => text.isNotEmpty).join('\n'),
              ),
              isThreeLine: true,
              trailing: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(status),
                  Text(school['subscriptionPlan']?.toString() ?? 'FREE'),
                  IconButton(
                    tooltip: status == 'ACTIVE'
                        ? 'Deactivate school'
                        : 'Activate school',
                    onPressed: _updatingSchoolId == id
                        ? null
                        : () => _toggleSchoolStatus(school),
                    icon: _updatingSchoolId == id
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : Icon(
                            status == 'ACTIVE'
                                ? Icons.pause_circle_outline
                                : Icons.play_circle_outline,
                          ),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  String _currency(dynamic amount) => NumberFormat.currency(
    locale: 'en_IN',
    symbol: '₹',
    decimalDigits: 0,
  ).format(amount is num ? amount : 0);
}
