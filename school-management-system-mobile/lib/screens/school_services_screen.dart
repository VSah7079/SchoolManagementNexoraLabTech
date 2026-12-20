import 'package:flutter/material.dart';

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
        content: SingleChildScrollView(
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
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<String>(
                  initialValue: selectedStudentId,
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
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                initialValue: nextStatus,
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
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                initialValue: nextStatus,
                decoration: const InputDecoration(labelText: 'Fleet trip status'),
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

  @override
  Widget build(BuildContext context) => DefaultTabController(
    length: 3,
    child: Scaffold(
      appBar: AppBar(
        title: const Text('Library & transport'),
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh),
          ),
        ],
        bottom: const TabBar(
          tabs: [
            Tab(text: 'Books'),
            Tab(text: 'Loans'),
            Tab(text: 'Transport'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? AppErrorView(message: _error!, onRetry: _load)
          : TabBarView(
              children: [_bookCatalog(), _loanList(), _transportList()],
            ),
    ),
  );

  Widget _bookCatalog() => Column(
    children: [
      Padding(
        padding: const EdgeInsets.all(12),
        child: Align(
          alignment: Alignment.centerRight,
          child: FilledButton.icon(
            onPressed: _saving ? null : _createBook,
            icon: const Icon(Icons.add),
            label: const Text('Add book'),
          ),
        ),
      ),
      Expanded(
        child: _books.isEmpty
            ? const Center(
                child: AppEmptyCard(
                  message: 'No books are in the library catalog.',
                  icon: Icons.local_library_outlined,
                ),
              )
            : ListView.builder(
                itemCount: _books.length,
                itemBuilder: (context, index) {
                  final book = _books[index];
                  return ListTile(
                    leading: const Icon(Icons.menu_book_outlined),
                    title: Text(book['title']?.toString() ?? 'Book'),
                    subtitle: Text(
                      '${book['author'] ?? 'Author unavailable'} · '
                      '${book['availableCopies'] ?? 0}/${book['totalCopies'] ?? 0} available',
                    ),
                  );
                },
              ),
      ),
    ],
  );

  Widget _loanList() {
    if (_loans.isEmpty) {
      return const Center(
        child: AppEmptyCard(
          message: 'There are no library requests or loans.',
          icon: Icons.bookmark_border,
        ),
      );
    }
    return ListView.builder(
      itemCount: _loans.length,
      itemBuilder: (context, index) {
        final loan = _loans[index];
        final student = asMap(loan['studentId']);
        final book = asMap(loan['bookId']);
        final status = loan['status']?.toString() ?? 'REQUESTED';
        return Card(
          margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
          child: ListTile(
            title: Text(book['title']?.toString() ?? 'Library book'),
            subtitle: Text(
              '${student['name'] ?? 'Student'} · ${student['className'] ?? ''} · $status',
            ),
            trailing: status == 'REQUESTED'
                ? TextButton(
                    onPressed: _saving
                        ? null
                        : () => _setLoanStatus(loan, 'ISSUED'),
                    child: const Text('Issue'),
                  )
                : status == 'ISSUED'
                ? TextButton(
                    onPressed: _saving
                        ? null
                        : () => _setLoanStatus(loan, 'RETURNED'),
                    child: const Text('Return'),
                  )
                : const Chip(label: Text('Returned')),
          ),
        );
      },
    );
  }

  Widget _transportList() {
    final routeNames = _transportAssignments
        .map((a) => a['routeName']?.toString() ?? '')
        .where((r) => r.isNotEmpty)
        .toSet()
        .toList()
      ..sort();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 12, 12, 6),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  '${routeNames.length} active route${routeNames.length == 1 ? '' : 's'} • ${_transportAssignments.length} students',
                  style: Theme.of(context).textTheme.labelMedium,
                ),
              ),
              FilledButton.icon(
                onPressed: _saving ? null : _createTransportAssignment,
                icon: const Icon(Icons.add),
                label: const Text('Assign student'),
              ),
            ],
          ),
        ),
        if (routeNames.isNotEmpty)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.fromLTRB(12, 0, 12, 8),
            child: Row(
              children: routeNames
                  .map(
                    (route) => Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ActionChip(
                        avatar: const Icon(
                          Icons.directions_bus_filled_outlined,
                          size: 16,
                        ),
                        label: Text('Update $route'),
                        onPressed: _saving
                            ? null
                            : () => _updateRouteBatchStatus(route),
                      ),
                    ),
                  )
                  .toList(),
            ),
          ),
        Expanded(
          child: _transportAssignments.isEmpty
              ? const Center(
                  child: AppEmptyCard(
                    message: 'No students have a transport assignment.',
                    icon: Icons.directions_bus_outlined,
                  ),
                )
              : ListView.builder(
                  itemCount: _transportAssignments.length,
                  itemBuilder: (context, index) {
                    final assignment = _transportAssignments[index];
                    final student = asMap(assignment['studentId']);
                    return Card(
                      margin: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 5,
                      ),
                      child: ListTile(
                        title: Text(
                          '${student['name'] ?? 'Student'} · ${assignment['routeName'] ?? 'Route'}',
                        ),
                        subtitle: Text(
                          '${assignment['vehicleNumber'] ?? ''} · '
                          '${assignment['status'] ?? 'SCHEDULED'} · '
                          '${assignment['pickupTime'] ?? ''} → ${assignment['dropoffTime'] ?? ''}',
                        ),
                        isThreeLine: true,
                        trailing: IconButton(
                          tooltip: 'Update status and ETA',
                          onPressed: _saving
                              ? null
                              : () => _updateTransport(assignment),
                          icon: const Icon(Icons.edit_road_outlined),
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }
}
