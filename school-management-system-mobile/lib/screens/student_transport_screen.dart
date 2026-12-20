import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class StudentTransportScreen extends StatefulWidget {
  final String? initialStudentId;

  const StudentTransportScreen({super.key, this.initialStudentId});

  @override
  State<StudentTransportScreen> createState() => _StudentTransportScreenState();
}

class _StudentTransportScreenState extends State<StudentTransportScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic>? _assignment;
  List<Map<String, dynamic>> _children = [];
  String? _selectedStudentId;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token ?? '';

  @override
  void initState() {
    super.initState();
    _selectedStudentId = widget.initialStudentId;
    _load();
  }

  Future<void> _load({String? studentId}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      List<Map<String, dynamic>> children = _children;
      String? targetStudentId = studentId ?? _selectedStudentId;

      if (_user.isParent && children.isEmpty) {
        final parentProfile = await ApiService.get(
          '/parents/profile/me',
          token: _token,
        );
        children = asList(asMap(parentProfile)['children']);
        if ((targetStudentId == null || targetStudentId.isEmpty) &&
            children.isNotEmpty) {
          targetStudentId = idOf(children.first);
        }
      }

      final response = await ApiService.get(
        '/transport/me',
        token: _token,
        queryParameters:
            _user.isParent && targetStudentId != null && targetStudentId.isNotEmpty
            ? {'studentId': targetStudentId}
            : null,
      );
      if (!mounted) return;
      final assignment = asMap(response);
      setState(() {
        _children = children;
        _selectedStudentId = targetStudentId;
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
        _error = 'Unable to load school transport details: $error';
        _loading = false;
      });
    }
  }

  Color _statusColor(String status) {
    switch (status.toUpperCase()) {
      case 'ON_THE_WAY':
        return const Color(0xFF2563EB);
      case 'PICKED_UP':
        return const Color(0xFF0891B2);
      case 'DROPPED_OFF':
        return const Color(0xFF059669);
      case 'DELAYED':
        return const Color(0xFFD97706);
      case 'CANCELLED':
        return const Color(0xFFDC2626);
      default:
        return const Color(0xFF4F46E5);
    }
  }

  int _stepIndex(String status) {
    switch (status.toUpperCase()) {
      case 'SCHEDULED':
        return 0;
      case 'ON_THE_WAY':
      case 'DELAYED':
        return 1;
      case 'PICKED_UP':
        return 2;
      case 'DROPPED_OFF':
        return 3;
      default:
        return -1;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('School transport'),
        actions: [
          IconButton(
            tooltip: 'Refresh live status',
            onPressed: _loading
                ? null
                : () => _load(studentId: _selectedStudentId),
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: Column(
        children: [
          if (_user.isParent && _children.length > 1)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 4),
              child: DropdownButtonFormField<String>(
                initialValue: _selectedStudentId,
                decoration: const InputDecoration(
                  labelText: 'Select child',
                  prefixIcon: Icon(Icons.face_rounded),
                ),
                items: _children
                    .map((child) {
                      final id = idOf(child);
                      if (id.isEmpty) return null;
                      return DropdownMenuItem(
                        value: id,
                        child: Text(child['name']?.toString() ?? 'Student'),
                      );
                    })
                    .whereType<DropdownMenuItem<String>>()
                    .toList(),
                onChanged: _loading
                    ? null
                    : (val) {
                        if (val != null) {
                          setState(() => _selectedStudentId = val);
                          _load(studentId: val);
                        }
                      },
              ),
            ),
          Expanded(child: _buildBody()),
        ],
      ),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return AppErrorView(
        message: _error!,
        onRetry: () => _load(studentId: _selectedStudentId),
      );
    }
    final assignment = _assignment;
    if (assignment == null) {
      return RefreshIndicator(
        onRefresh: () => _load(studentId: _selectedStudentId),
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(20),
          children: const [
            SizedBox(height: 80),
            AppEmptyCard(
              message:
                  'No school bus route has been assigned to this student profile yet.',
              icon: Icons.directions_bus_outlined,
            ),
          ],
        ),
      );
    }

    final status = (assignment['status']?.toString() ?? 'SCHEDULED').toUpperCase();
    final statusColor = _statusColor(status);
    final eta = assignment['estimatedArrival']?.toString() ?? '';
    final updatedAt = asDate(
      assignment['statusUpdatedAt'] ?? assignment['updatedAt'],
    );
    final studentMap = asMap(assignment['studentId']);
    final studentLabel = studentMap['name']?.toString() ?? '';

    return RefreshIndicator(
      onRefresh: () => _load(studentId: _selectedStudentId),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
        children: [
          // Executive Bus Route Hero Banner
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  const Color(0xFF070D1D),
                  const Color(0xFF102452),
                  statusColor,
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(24),
              boxShadow: [
                BoxShadow(
                  color: statusColor.withValues(alpha: 0.25),
                  blurRadius: 18,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.16),
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: const Icon(
                        Icons.directions_bus_filled_rounded,
                        color: Colors.white,
                        size: 24,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            assignment['routeName']?.toString() ?? 'Assigned route',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Vehicle ${assignment['vehicleNumber'] ?? '—'}${studentLabel.isNotEmpty ? ' • $studentLabel' : ''}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.plusJakartaSans(
                              color: Colors.white.withValues(alpha: 0.85),
                              fontSize: 11.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 5,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        status.replaceAll('_', ' '),
                        style: GoogleFonts.outfit(
                          color: statusColor,
                          fontSize: 10.5,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    if (eta.isNotEmpty)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          'ETA: $eta',
                          style: GoogleFonts.outfit(
                            color: Colors.white,
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    if (updatedAt.isNotEmpty)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          'Updated $updatedAt',
                          style: GoogleFonts.plusJakartaSans(
                            color: Colors.white.withValues(alpha: 0.9),
                            fontSize: 10,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                  ],
                ),
              ],
            ),
          ),
          if (status == 'DELAYED' || status == 'CANCELLED') ...[
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: statusColor.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: statusColor.withValues(alpha: 0.3)),
              ),
              child: Row(
                children: [
                  Icon(Icons.warning_amber_rounded, color: statusColor),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      status == 'DELAYED'
                          ? 'This route is currently running behind schedule.${eta.isNotEmpty ? ' Revised ETA: $eta.' : ''}'
                          : 'This bus trip has been marked cancelled for today. Please contact the school transport desk.',
                      style: GoogleFonts.plusJakartaSans(
                        color: appTextStrong,
                        fontSize: 12,
                        height: 1.4,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 18),
          const AppSectionHeading(
            title: 'Live trip progress',
            subtitle: 'Updated in real time by school transport staff',
          ),
          const SizedBox(height: 10),
          _buildTripTimeline(status, assignment),
          const SizedBox(height: 18),
          const AppSectionHeading(
            title: 'Stop & schedule details',
            subtitle: 'Assigned morning pickup and afternoon drop-off',
          ),
          const SizedBox(height: 10),
          AppCampusRowTile(
            icon: Icons.wb_sunny_outlined,
            color: const Color(0xFFD97706),
            title: 'Pickup • ${assignment['pickupStop'] ?? 'Assigned stop'}',
            subtitle: 'Morning boarding stop',
            trailingText: assignment['pickupTime']?.toString(),
          ),
          AppCampusRowTile(
            icon: Icons.home_outlined,
            color: const Color(0xFF059669),
            title: 'Drop-off • ${assignment['dropoffStop'] ?? 'Assigned stop'}',
            subtitle: 'Afternoon return stop',
            trailingText: assignment['dropoffTime']?.toString(),
          ),
        ],
      ),
    );
  }

  Widget _buildTripTimeline(String status, Map<String, dynamic> assignment) {
    final currentIdx = _stepIndex(status);
    final steps = [
      (
        'Trip scheduled',
        'Departure planned for ${assignment['pickupTime'] ?? 'morning'}',
        Icons.schedule_rounded,
      ),
      (
        status == 'DELAYED' ? 'Bus delayed en route' : 'Bus on the way',
        'Approaching ${assignment['pickupStop'] ?? 'your pickup stop'}',
        Icons.directions_bus_outlined,
      ),
      (
        'Student picked up',
        'Boarded at ${assignment['pickupStop'] ?? 'pickup stop'}',
        Icons.how_to_reg_rounded,
      ),
      (
        'Dropped off safely',
        'Completed at ${assignment['dropoffStop'] ?? 'drop-off stop'}',
        Icons.verified_rounded,
      ),
    ];

    return AppCard(
      child: Column(
        children: [
          for (var i = 0; i < steps.length; i++) ...[
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Column(
                  children: [
                    Container(
                      height: 30,
                      width: 30,
                      decoration: BoxDecoration(
                        color: currentIdx >= i
                            ? _statusColor(status).withValues(alpha: 0.14)
                            : appSurfaceMuted,
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: currentIdx >= i
                              ? _statusColor(status)
                              : appCardBorder,
                          width: currentIdx == i ? 2 : 1,
                        ),
                      ),
                      child: Icon(
                        currentIdx > i ? Icons.check_rounded : steps[i].$3,
                        size: 16,
                        color: currentIdx >= i
                            ? _statusColor(status)
                            : appTextFaint,
                      ),
                    ),
                    if (i < steps.length - 1)
                      Container(
                        width: 2,
                        height: 24,
                        color: currentIdx > i
                            ? _statusColor(status)
                            : appCardBorder,
                      ),
                  ],
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.only(top: 3),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          steps[i].$1,
                          style: GoogleFonts.outfit(
                            color: currentIdx >= i
                                ? appTextStrong
                                : appTextMuted,
                            fontSize: 13.5,
                            fontWeight: currentIdx == i
                                ? FontWeight.w800
                                : FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          steps[i].$2,
                          style: GoogleFonts.plusJakartaSans(
                            color: appTextMuted,
                            fontSize: 11,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                if (currentIdx == i)
                  AppStatusPill(
                    label: status == 'DELAYED' ? 'DELAYED' : 'LIVE',
                    color: _statusColor(status),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
