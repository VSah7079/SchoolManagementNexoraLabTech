import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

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
  int _selectedTab = 0;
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
      _showMessage('Book request sent to the library.');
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
    const accent = Color(0xFF0D9488);
    return Scaffold(
      appBar: AppBar(
        title: const Text('School Library'),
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
                      icon: Icons.local_library_rounded,
                      title: 'Digital Library',
                      subtitle:
                          'Browse campus books, check copy availability, and manage loans.',
                      accent: accent,
                      pills: [
                        AppBannerPill(
                          icon: Icons.menu_book_rounded,
                          label: '${_books.length} Titles',
                        ),
                        AppBannerPill(
                          icon: Icons.bookmark_added_rounded,
                          label: '${_loans.length} My Loans',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppSegmentedBar<int>(
                      selected: _selectedTab,
                      accent: accent,
                      onChanged: (value) =>
                          setState(() => _selectedTab = value),
                      options: const [
                        (
                          value: 0,
                          label: 'Book catalog',
                          icon: Icons.menu_book_outlined,
                        ),
                        (
                          value: 1,
                          label: 'My loans',
                          icon: Icons.bookmark_border_rounded,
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
              _catalogSliver()
            else
              _myLoansSliver(),
          ],
        ),
      ),
    );
  }

  Widget _catalogSliver() {
    if (_books.isEmpty) {
      return const SliverPadding(
        padding: EdgeInsets.symmetric(horizontal: 16),
        sliver: SliverToBoxAdapter(
          child: AppEmptyCard(
            message: 'No books are available in the school catalog yet.',
            icon: Icons.local_library_outlined,
          ),
        ),
      );
    }
    return SliverPadding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
      sliver: SliverList.separated(
        itemCount: _books.length,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (context, index) {
          final book = _books[index];
          final id = idOf(book);
          final copies = asNumber(book['availableCopies']).toInt();
          final activeLoan = _hasActiveLoan(id);
          final busy = _requestingBookId == id;
          final accent = copies > 0
              ? const Color(0xFF0D9488)
              : const Color(0xFF64748B);

          return AppCard(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Container(
                  width: 42,
                  height: 42,
                  decoration: BoxDecoration(
                    color: accent.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(Icons.menu_book_rounded, color: accent, size: 20),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        book['title']?.toString() ?? 'Untitled book',
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.outfit(
                          color: appTextStrong,
                          fontSize: 14.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        [
                              book['author']?.toString(),
                              book['category']?.toString(),
                              '$copies available',
                            ]
                            .whereType<String>()
                            .where((text) => text.isNotEmpty)
                            .join(' • '),
                        maxLines: 2,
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
                if (activeLoan)
                  const AppStatusPill(
                    label: 'REQUESTED',
                    color: Color(0xFF2563EB),
                  )
                else
                  FilledButton.tonal(
                    onPressed: copies == 0 || busy
                        ? null
                        : () => _requestBook(book),
                    child: busy
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : Text(copies == 0 ? 'Out' : 'Request'),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _myLoansSliver() {
    if (_loans.isEmpty) {
      return const SliverPadding(
        padding: EdgeInsets.symmetric(horizontal: 16),
        sliver: SliverToBoxAdapter(
          child: AppEmptyCard(
            message: 'You do not have any book requests or loans.',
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
          final book = asMap(loan['bookId']);
          final status = (loan['status']?.toString() ?? 'REQUESTED')
              .toUpperCase();
          final color = status == 'ISSUED'
              ? const Color(0xFF2563EB)
              : status == 'RETURNED'
              ? const Color(0xFF059669)
              : const Color(0xFFD97706);

          return AppCampusRowTile(
            icon: Icons.bookmark_added_rounded,
            color: color,
            title: book['title']?.toString() ?? 'Library book',
            subtitle: asDate(loan['dueAt']).isNotEmpty
                ? 'Due ${asDate(loan['dueAt'])}'
                : 'Awaiting librarian confirmation',
            badgeText: status,
            badgeColor: color,
          );
        },
      ),
    );
  }
}
