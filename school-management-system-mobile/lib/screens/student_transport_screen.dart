import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class StudentTransportScreen extends StatefulWidget {
  const StudentTransportScreen({super.key});

  @override
  State<StudentTransportScreen> createState() => _StudentTransportScreenState();
}

class _StudentTransportScreenState extends State<StudentTransportScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic>? _assignment;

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
      final response = await ApiService.get('/transport/me', token: _token);
      if (!mounted) return;
      final assignment = asMap(response);
      setState(() {
        _assignment = assignment.isEmpty ? null : assignment;
        _loading = false;
      });
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.message;
        _assignment = null;
        _loading = false;
      });
    } on Exception catch (error) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load your transport details: $error';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final assignment = _assignment;
    final status = assignment?['status']?.toString() ?? 'NOT ASSIGNED';
    final updatedAt = asDate(
      assignment?['statusUpdatedAt'] ?? assignment?['updatedAt'],
    );
    return Scaffold(
      appBar: AppBar(
        title: const Text('School transport'),
        actions: [
          IconButton(
            tooltip: 'Refresh status',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : assignment == null
          ? const Center(
              child: AppEmptyCard(
                message:
                    'No school transport has been assigned to your profile.',
                icon: Icons.directions_bus_outlined,
              ),
            )
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(
                                Icons.directions_bus_filled_outlined,
                                size: 32,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  assignment['routeName']?.toString() ??
                                      'Assigned route',
                                  style: Theme.of(context).textTheme.titleLarge,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          _detailRow(
                            'Vehicle',
                            assignment['vehicleNumber']?.toString(),
                          ),
                          _detailRow(
                            'Pickup stop',
                            assignment['pickupStop']?.toString(),
                          ),
                          _detailRow(
                            'Pickup time',
                            assignment['pickupTime']?.toString(),
                          ),
                          _detailRow(
                            'Drop-off stop',
                            assignment['dropoffStop']?.toString(),
                          ),
                          _detailRow(
                            'Drop-off time',
                            assignment['dropoffTime']?.toString(),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Card(
                    child: ListTile(
                      leading: const Icon(Icons.info_outline),
                      title: const Text('Bus status'),
                      subtitle: Text(
                        updatedAt.isEmpty
                            ? 'Status is updated by school staff.'
                            : 'Updated $updatedAt',
                      ),
                      trailing: Chip(label: Text(status.replaceAll('_', ' '))),
                    ),
                  ),
                  if ((assignment['estimatedArrival']?.toString() ?? '')
                      .isNotEmpty)
                    Card(
                      child: ListTile(
                        leading: const Icon(Icons.schedule_outlined),
                        title: const Text('Estimated arrival'),
                        subtitle: Text(
                          assignment['estimatedArrival'].toString(),
                        ),
                      ),
                    ),
                  const Padding(
                    padding: EdgeInsets.all(12),
                    child: Text(
                      'Bus updates are entered manually by school staff. Live GPS tracking is not enabled.',
                      textAlign: TextAlign.center,
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _detailRow(String label, String? value) {
    if (value == null || value.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: 7),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 115,
            child: Text(label, style: Theme.of(context).textTheme.labelMedium),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }
}
