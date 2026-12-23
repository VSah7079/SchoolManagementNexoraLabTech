import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class SchoolServicesScreen extends StatefulWidget {
  const SchoolServicesScreen({super.key});

  @override
  State<SchoolServicesScreen> createState() => _SchoolServicesScreenState();
}

class _SchoolServicesScreenState extends State<SchoolServicesScreen> {
  int _selectedTab = 0;
  bool _loading = true;
  bool _saving = false;
  String? _error;
  List<Map<String, dynamic>> _books = [];
  List<Map<String, dynamic>> _loans = [];
  List<Map<String, dynamic>> _students = [];
  List<Map<String, dynamic>> _transportAssignments = [];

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
      final responses = await Future.wait([
        ApiService.get('/library/books', token: _token),
        ApiService.get('/library/loans', token: _token),
        ApiService.get('/students', token: _token),
        ApiService.get('/transport/assignments', token: _token),
      ]);
      if (!mounted) return;
      setState(() {
        _books = asList(responses[0]);
        _loans = asList(responses[1]);
        _students = asList(responses[2]);
        _transportAssignments = asList(responses[3]);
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
        _error = 'Unable to load school services: $error';
        _loading = false;
      });
    }
  }

  Future<void> _createBook() async {
    final controllers = {
      'title': TextEditingController(),
      'author': TextEditingController(),
      'category': TextEditingController(),
      'isbn': TextEditingController(),
      'copies': TextEditingController(text: '1'),
    };
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add library book'),
        content: SizedBox(
          width: 420,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                for (final entry in controllers.entries)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: TextField(
                      controller: entry.value,
                      keyboardType: entry.key == 'copies'
                          ? TextInputType.number
                          : TextInputType.text,
                      decoration: InputDecoration(
                        labelText: switch (entry.key) {
                          'title' => 'Book title',
                          'author' => 'Author',
                          'category' => 'Category (optional)',
                          'isbn' => 'ISBN (optional)',
                          _ => 'Copies',
                        },
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, {
              for (final entry in controllers.entries)
                entry.key: entry.value.text.trim(),
            }),
            child: const Text('Add book'),
          ),
        ],
      ),
    );
    for (final controller in controllers.values) {
      controller.dispose();
    }
    if (values == null) return;
    final copies = int.tryParse(values['copies'] ?? '');
    if ((values['title'] ?? '').isEmpty ||
        (values['author'] ?? '').isEmpty ||
        copies == null ||
        copies < 1) {
      _showMessage(
        'Enter a title, author, and a positive whole number of copies.',
      );
      return;
    }

    await _runAction(
      () => ApiService.post(
        '/library/books',
        token: _token,
        body: {
          'title': values['title'],
          'author': values['author'],
          'category': values['category'],
          'isbn': values['isbn'],
          'copies': copies,
        },
      ),
      successMessage: 'Book added to the library catalog.',
    );
  }

  Future<void> _setLoanStatus(Map<String, dynamic> loan, String status) async {
    await _runAction(
      () => ApiService.patch(
        '/library/loans/${idOf(loan)}',
        token: _token,
        body: {'status': status},
      ),
      successMessage: status == 'ISSUED' ? 'Book issued.' : 'Book returned.',
    );
  }

  Future<void> _createTransportAssignment() async {
    final assignedStudentIds = _transportAssignments
        .map((item) => idOf(item['studentId']))
        .toSet();
    final availableStudents = _students
        .where((student) => !assignedStudentIds.contains(idOf(student)))
        .toList();
    if (availableStudents.isEmpty) {
      _showMessage('Every student already has a transport assignment.');
      return;
    }

    final controllers = {
      'routeName': TextEditingController(),
      'vehicleNumber': TextEditingController(),
      'pickupStop': TextEditingController(),
      'dropoffStop': TextEditingController(),
      'pickupTime': TextEditingController(),
      'dropoffTime': TextEditingController(),
    };
    String? selectedStudentId;
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Assign school transport'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  DropdownButtonFormField<String>(
                    initialValue: selectedStudentId,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Student'),
                    items: availableStudents
                        .map(
                          (student) => DropdownMenuItem(
                            value: idOf(student),
                            child: Text(
                              '${student['name'] ?? 'Student'} · ${student['className'] ?? ''}',
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        )
                        .toList(),
                    onChanged: (value) =>
                        setDialogState(() => selectedStudentId = value),
                  ),
                  for (final entry in controllers.entries)
                    Padding(
                      padding: const EdgeInsets.only(top: 10),
                      child: TextField(
                        controller: entry.value,
                        decoration: InputDecoration(
                          labelText: switch (entry.key) {
                            'routeName' => 'Route name',
                            'vehicleNumber' => 'Vehicle number',
                            'pickupStop' => 'Pickup stop',
                            'dropoffStop' => 'Drop-off stop',
                            'pickupTime' => 'Pickup time',
                            _ => 'Drop-off time',
                          },
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, {
                'studentId': selectedStudentId ?? '',
                for (final entry in controllers.entries)
                  entry.key: entry.value.text.trim(),
              }),
              child: const Text('Assign'),
            ),
          ],
        ),
      ),
    );
    for (final controller in controllers.values) {
      controller.dispose();
    }
    if (values == null) return;
    if ((values['studentId'] ?? '').isEmpty ||
        controllers.keys.any((key) => (values[key] ?? '').isEmpty)) {
      _showMessage('Choose a student and complete all route details.');
      return;
    }

    await _runAction(
      () => ApiService.post(
        '/transport/assignments',
        token: _token,
        body: values,
      ),
      successMessage: 'Transport assignment saved.',
    );
  }

  Future<void> _updateTransport(Map<String, dynamic> assignment) async {
    final currentStatus = assignment['status']?.toString() ?? 'SCHEDULED';
    final allowedStatuses = switch (currentStatus) {
      'SCHEDULED' => ['ON_THE_WAY', 'CANCELLED'],
      'ON_THE_WAY' => ['PICKED_UP', 'DELAYED', 'CANCELLED'],
      'DELAYED' => ['ON_THE_WAY', 'PICKED_UP', 'CANCELLED'],
      'PICKED_UP' => ['DROPPED_OFF'],
      'DROPPED_OFF' || 'CANCELLED' => ['SCHEDULED'],
      _ => <String>[],
    };
    if (allowedStatuses.isEmpty) {
      _showMessage(
        'This trip is complete. Reset the bus status to start a new trip.',
      );
      return;
    }

    final etaController = TextEditingController(
      text: assignment['estimatedArrival']?.toString() ?? '',
    );
    String nextStatus = allowedStatuses.first;
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Update bus status'),
          content: SizedBox(
            width: 400,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<String>(
                  initialValue: nextStatus,
                  isExpanded: true,
                  decoration: const InputDecoration(labelText: 'Status'),
                  items: allowedStatuses
                      .map(
                        (status) => DropdownMenuItem(
                          value: status,
                          child: Text(status.replaceAll('_', ' ')),
                        ),
                      )
                      .toList(),
                  onChanged: (value) {
                    if (value != null) {
                      setDialogState(() => nextStatus = value);
                    }
                  },
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: etaController,
                  decoration: const InputDecoration(
                    labelText: 'Estimated arrival (optional)',
                    hintText: 'e.g. 8:25 AM',
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, {
                'status': nextStatus,
                'estimatedArrival': etaController.text.trim(),
              }),
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );
    etaController.dispose();
    if (values == null) return;
    final eta = values['estimatedArrival'] ?? '';
    await _runAction(
      () => ApiService.patch(
        '/transport/assignments/${idOf(assignment)}',
        token: _token,
        body: {
          'status': values['status'],
          'estimatedArrival': values['status'] == 'SCHEDULED'
              ? null
              : eta.isEmpty
              ? null
              : eta,
        },
      ),
      successMessage: 'Bus status updated.',
    );
  }

  Future<void> _updateRouteBatchStatus(String routeName) async {
    final etaController = TextEditingController();
    String nextStatus = 'ON_THE_WAY';
    const statuses = [
      'SCHEDULED',
      'ON_THE_WAY',
      'PICKED_UP',
      'DROPPED_OFF',
      'DELAYED',
      'CANCELLED',
    ];
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: Text('Update $routeName'),
          content: SizedBox(
            width: 400,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<String>(
                  initialValue: nextStatus,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Fleet trip status',
                  ),
                  items: statuses
                      .map(
                        (s) => DropdownMenuItem(
                          value: s,
                          child: Text(s.replaceAll('_', ' ')),
                        ),
                      )
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setDialogState(() => nextStatus = v);
                  },
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: etaController,
                  decoration: const InputDecoration(
                    labelText: 'Estimated arrival (optional)',
                    hintText: 'e.g. 8:15 AM',
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, {
                'status': nextStatus,
                'estimatedArrival': etaController.text.trim(),
              }),
              child: const Text('Update all on route'),
            ),
          ],
        ),
      ),
    );
    etaController.dispose();
    if (values == null) return;
    final eta = values['estimatedArrival'] ?? '';
    await _runAction(
      () => ApiService.patch(
        '/transport/routes/status',
        token: _token,
        body: {
          'routeName': routeName,
          'status': values['status'],
          'estimatedArrival': eta.isEmpty ? null : eta,
        },
      ),
      successMessage: 'Updated $routeName trip status.',
    );
  }

  Future<void> _runAction(
    Future<dynamic> Function() action, {
    required String successMessage,
  }) async {
    setState(() => _saving = true);
    try {
      await action();
      if (!mounted) return;
      _showMessage(successMessage);
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not save changes: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  Color get _tabAccent => switch (_selectedTab) {
    0 => const Color(0xFF0D9488),
    1 => const Color(0xFF7C3AED),
    _ => const Color(0xFF0284C7),
  };

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Library & Transport'),
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _load,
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
                      icon: Icons.directions_bus_rounded,
                      title: 'Campus Services',
                      subtitle:
                          'Library inventory, student book loans, and live school transport routes.',
                      accent: _tabAccent,
                      pills: [
                        AppBannerPill(
                          icon: Icons.menu_book_rounded,
                          label: '${_books.length} Books',
                        ),
                        AppBannerPill(
                          icon: Icons.bookmark_added_rounded,
                          label: '${_loans.length} Loans',
                        ),
                        AppBannerPill(
                          icon: Icons.directions_bus_filled_rounded,
                          label: '${_transportAssignments.length} Bus Riders',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppSegmentedBar<int>(
                      selected: _selectedTab,
                      accent: _tabAccent,
                      onChanged: (value) =>
                          setState(() => _selectedTab = value),
                      options: const [
                        (
                          value: 0,
                          label: 'Books',
                          icon: Icons.menu_book_outlined,
                        ),
                        (
                          value: 1,
                          label: 'Loans',
                          icon: Icons.bookmark_border_rounded,
                        ),
                        (
                          value: 2,
                          label: 'Transport',
                          icon: Icons.directions_bus_outlined,
                        ),
                      ],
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
                  child: AppErrorView(message: _error!, onRetry: _load),
                ),
              )
            else if (_selectedTab == 0)
              ..._bookCatalogSlivers()
            else if (_selectedTab == 1)
              _loanListSliver()
            else
              ..._transportListSlivers(),
          ],
        ),
      ),
      floatingActionButton: _selectedTab == 0
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createBook,
              icon: const Icon(Icons.add_rounded),
              label: const Text('Add book'),
            )
          : _selectedTab == 2
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createTransportAssignment,
              icon: const Icon(Icons.add_rounded),
              label: const Text('Assign student'),
            )
          : null,
    );
  }

  List<Widget> _bookCatalogSlivers() {
    if (_books.isEmpty) {
      return const [
        SliverPadding(
          padding: EdgeInsets.symmetric(horizontal: 16),
          sliver: SliverToBoxAdapter(
            child: AppEmptyCard(
              message: 'No books are in the library catalog yet.',
              icon: Icons.local_library_outlined,
            ),
          ),
        ),
      ];
    }
    return [
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
        sliver: SliverList.separated(
          itemCount: _books.length,
          separatorBuilder: (_, _) => const SizedBox(height: 10),
          itemBuilder: (context, index) {
            final book = _books[index];
            final available = asNumber(book['availableCopies']).toInt();
            final total = asNumber(book['totalCopies']).toInt();
            final accent = available > 0
                ? const Color(0xFF0D9488)
                : const Color(0xFFDC2626);
            return AppCard(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: accent.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(11),
                    ),
                    child: Icon(
                      Icons.menu_book_rounded,
                      color: accent,
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          book['title']?.toString() ?? 'Book',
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
                            book['author']?.toString() ?? 'Author unavailable',
                            if ((book['category']?.toString() ?? '').isNotEmpty)
                              book['category'].toString(),
                          ].join(' • '),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.plusJakartaSans(
                            color: appTextMuted,
                            fontSize: 11.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  AppStatusPill(
                    label: '$available/$total Left',
                    color: accent,
                  ),
                ],
              ),
            );
          },
        ),
      ),
    ];
  }

  Widget _loanListSliver() {
    if (_loans.isEmpty) {
      return const SliverPadding(
        padding: EdgeInsets.symmetric(horizontal: 16),
        sliver: SliverToBoxAdapter(
          child: AppEmptyCard(
            message: 'There are no library requests or loans.',
            icon: Icons.bookmark_border_rounded,
          ),
        ),
      );
    }
    return SliverPadding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
      sliver: SliverList.separated(
        itemCount: _loans.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (context, index) {
          final loan = _loans[index];
          final student = asMap(loan['studentId']);
          final book = asMap(loan['bookId']);
          final status = (loan['status'] ?? 'REQUESTED')
              .toString()
              .toUpperCase();
          final statusColor = status == 'ISSUED'
              ? const Color(0xFF2563EB)
              : status == 'RETURNED'
              ? const Color(0xFF059669)
              : const Color(0xFFD97706);

          return AppCard(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: statusColor.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(11),
                  ),
                  child: Icon(
                    Icons.bookmark_added_rounded,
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
                        book['title']?.toString() ?? 'Library book',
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
                          student['name']?.toString() ?? 'Student',
                          if ((student['className']?.toString() ?? '')
                              .isNotEmpty)
                            student['className'].toString(),
                        ].join(' • '),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextMuted,
                          fontSize: 11.5,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                if (status == 'REQUESTED')
                  FilledButton.tonal(
                    onPressed: _saving
                        ? null
                        : () => _setLoanStatus(loan, 'ISSUED'),
                    child: const Text('Issue'),
                  )
                else if (status == 'ISSUED')
                  OutlinedButton(
                    onPressed: _saving
                        ? null
                        : () => _setLoanStatus(loan, 'RETURNED'),
                    child: const Text('Return'),
                  )
                else
                  AppStatusPill(label: status, color: statusColor),
              ],
            ),
          );
        },
      ),
    );
  }

  List<Widget> _transportListSlivers() {
    final routeNames = _transportAssignments
        .map((a) => a['routeName']?.toString() ?? '')
        .where((r) => r.isNotEmpty)
        .toSet()
        .toList()
      ..sort();

    return [
      if (routeNames.isNotEmpty)
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
          sliver: SliverToBoxAdapter(
            child: AppCard(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Quick Route Broadcast (${routeNames.length} active routes)',
                    style: GoogleFonts.outfit(
                      color: appTextStrong,
                      fontSize: 13.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: routeNames
                        .map(
                          (route) => ActionChip(
                            avatar: const Icon(
                              Icons.directions_bus_filled_rounded,
                              size: 16,
                              color: Color(0xFF0284C7),
                            ),
                            label: Text('Update $route'),
                            onPressed: _saving
                                ? null
                                : () => _updateRouteBatchStatus(route),
                          ),
                        )
                        .toList(),
                  ),
                ],
              ),
            ),
          ),
        ),
      if (_transportAssignments.isEmpty)
        const SliverPadding(
          padding: EdgeInsets.symmetric(horizontal: 16),
          sliver: SliverToBoxAdapter(
            child: AppEmptyCard(
              message: 'No students have a transport assignment yet.',
              icon: Icons.directions_bus_outlined,
            ),
          ),
        )
      else
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
          sliver: SliverList.separated(
            itemCount: _transportAssignments.length,
            separatorBuilder: (_, _) => const SizedBox(height: 10),
            itemBuilder: (context, index) {
              final assignment = _transportAssignments[index];
              final student = asMap(assignment['studentId']);
              final status = (assignment['status'] ?? 'SCHEDULED')
                  .toString()
                  .toUpperCase();
              final statusColor = switch (status) {
                'DROPPED_OFF' || 'PICKED_UP' => const Color(0xFF059669),
                'DELAYED' || 'CANCELLED' => const Color(0xFFDC2626),
                'ON_THE_WAY' => const Color(0xFF0284C7),
                _ => const Color(0xFFD97706),
              };
              return AppCard(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: statusColor.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(11),
                      ),
                      child: Icon(
                        Icons.directions_bus_rounded,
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
                            '${student['name'] ?? 'Student'} • ${assignment['routeName'] ?? 'Route'}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              color: appTextStrong,
                              fontSize: 14,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            '${assignment['vehicleNumber'] ?? ''} • ${assignment['pickupTime'] ?? ''} → ${assignment['dropoffTime'] ?? ''}',
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.plusJakartaSans(
                              color: appTextMuted,
                              fontSize: 11.5,
                            ),
                          ),
                          const SizedBox(height: 6),
                          AppStatusPill(
                            label: status.replaceAll('_', ' '),
                            color: statusColor,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 6),
                    IconButton.filledTonal(
                      tooltip: 'Update status and ETA',
                      onPressed: _saving
                          ? null
                          : () => _updateTransport(assignment),
                      icon: const Icon(Icons.edit_road_rounded, size: 19),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
    ];
  }
}
