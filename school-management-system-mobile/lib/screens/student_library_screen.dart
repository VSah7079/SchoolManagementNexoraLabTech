import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class StudentLibraryScreen extends StatefulWidget {
  const StudentLibraryScreen({super.key});

  @override
  State<StudentLibraryScreen> createState() => _StudentLibraryScreenState();
}

class _StudentLibraryScreenState extends State<StudentLibraryScreen> {
  bool _loading = true;
  String? _error;
  String? _requestingBookId;
  List<Map<String, dynamic>> _books = [];
  List<Map<String, dynamic>> _loans = [];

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
      ]);
      if (!mounted) return;
      setState(() {
        _books = asList(responses[0]);
        _loans = asList(responses[1]);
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
        _error = 'Unable to load the library: $error';
        _loading = false;
      });
    }
  }

  Future<void> _requestBook(Map<String, dynamic> book) async {
    final bookId = idOf(book);
    if (bookId.isEmpty || asNumber(book['availableCopies']) < 1) return;
    setState(() => _requestingBookId = bookId);
    try {
      await ApiService.post(
        '/library/loans',
        token: _token,
        body: {'bookId': bookId},
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Book request sent to the library.')),
      );
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not request this book: $error');
    } finally {
      if (mounted) setState(() => _requestingBookId = null);
    }
  }

  bool _hasActiveLoan(String bookId) {
    return _loans.any((loan) {
      final status = loan['status']?.toString().toUpperCase();
      return idOf(loan['bookId']) == bookId &&
          (status == 'REQUESTED' || status == 'ISSUED');
    });
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Library'),
          actions: [
            IconButton(
              tooltip: 'Refresh',
              onPressed: _loading ? null : _load,
              icon: const Icon(Icons.refresh),
            ),
          ],
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Book catalog'),
              Tab(text: 'My loans'),
            ],
          ),
        ),
        body: _loading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
            ? AppErrorView(message: _error!, onRetry: _load)
            : TabBarView(children: [_catalog(), _myLoans()]),
      ),
    );
  }

  Widget _catalog() {
    if (_books.isEmpty) {
      return const Center(
        child: AppEmptyCard(
          message: 'No books are available in the school catalog yet.',
          icon: Icons.local_library_outlined,
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        itemCount: _books.length,
        separatorBuilder: (_, _) => const SizedBox(height: 8),
        itemBuilder: (context, index) {
          final book = _books[index];
          final id = idOf(book);
          final copies = asNumber(book['availableCopies']).toInt();
          final activeLoan = _hasActiveLoan(id);
          final busy = _requestingBookId == id;
          return Card(
            child: ListTile(
              leading: const CircleAvatar(
                child: Icon(Icons.menu_book_outlined),
              ),
              title: Text(book['title']?.toString() ?? 'Untitled book'),
              subtitle: Text(
                [
                      book['author']?.toString(),
                      book['category']?.toString(),
                      '$copies available',
                    ]
                    .whereType<String>()
                    .where((text) => text.isNotEmpty)
                    .join(' • '),
              ),
              isThreeLine: true,
              trailing: activeLoan
                  ? const Chip(label: Text('Requested / issued'))
                  : FilledButton.tonal(
                      onPressed: copies == 0 || busy
                          ? null
                          : () => _requestBook(book),
                      child: busy
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : Text(copies == 0 ? 'Unavailable' : 'Request'),
                    ),
            ),
          );
        },
      ),
    );
  }

  Widget _myLoans() {
    if (_loans.isEmpty) {
      return const Center(
        child: AppEmptyCard(
          message: 'You do not have any book requests or loans.',
          icon: Icons.bookmark_border,
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        itemCount: _loans.length,
        separatorBuilder: (_, _) => const SizedBox(height: 8),
        itemBuilder: (context, index) {
          final loan = _loans[index];
          final book = asMap(loan['bookId']);
          final status = loan['status']?.toString() ?? 'REQUESTED';
          return Card(
            child: ListTile(
              leading: const Icon(Icons.bookmark_added_outlined),
              title: Text(book['title']?.toString() ?? 'Library book'),
              subtitle: Text(
                [
                  'Status: $status',
                  if (asDate(loan['dueAt']).isNotEmpty)
                    'Due ${asDate(loan['dueAt'])}',
                ].join(' • '),
              ),
            ),
          );
        },
      ),
    );
  }
}
