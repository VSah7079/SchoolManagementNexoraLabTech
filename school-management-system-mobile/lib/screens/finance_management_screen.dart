import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class FinanceManagementScreen extends StatefulWidget {
  final bool embedded;

  const FinanceManagementScreen({super.key, this.embedded = false});

  @override
  State<FinanceManagementScreen> createState() =>
      _FinanceManagementScreenState();
}

class _FinanceManagementScreenState extends State<FinanceManagementScreen> {
  static const _sections = ['Fee ledger', 'Payments', 'Expenses'];

  int _selectedSection = 0;
  bool _loading = true;
  bool _saving = false;
  String? _error;
  List<Map<String, dynamic>> _records = [];

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canManage => _user.role == 'DIRECTOR' || _user.role == 'PRINCIPAL';

  String get _path => switch (_selectedSection) {
    0 => '/finance/fees',
    1 => '/finance/payments',
    _ => '/finance/expenses',
  };

  Color get _sectionAccent => switch (_selectedSection) {
    0 => const Color(0xFF2563EB),
    1 => const Color(0xFF059669),
    _ => const Color(0xFFD97706),
  };

  IconData get _sectionIcon => switch (_selectedSection) {
    0 => Icons.account_balance_wallet_rounded,
    1 => Icons.receipt_long_rounded,
    _ => Icons.payments_rounded,
  };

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
      final response = await ApiService.get(_path, token: _token);
      if (!mounted) return;
      setState(() {
        _records = asList(response);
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
        _error = 'Unable to load ${_sections[_selectedSection]}: $error';
        _loading = false;
      });
    }
  }

  Future<void> _createFee() async {
    List<Map<String, dynamic>> students;
    try {
      students = asList(await ApiService.get('/students', token: _token));
    } on ApiException catch (error) {
      _showMessage(error.message);
      return;
    } on Exception catch (error) {
      _showMessage('Unable to load students for fee creation: $error');
      return;
    }
    if (students.isEmpty) {
      _showMessage('Add students before creating fee records.');
      return;
    }
    if (!mounted) return;

    String? studentId;
    final titleController = TextEditingController();
    final amountController = TextEditingController();
    final dueDateController = TextEditingController(
      text: DateFormat(
        'yyyy-MM-dd',
      ).format(DateTime.now().add(const Duration(days: 14))),
    );
    final values = await showDialog<Map<String, String>>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Create student fee'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  DropdownButtonFormField<String>(
                    initialValue: studentId,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Student'),
                    items: students.map((student) {
                      final id =
                          student['_id']?.toString() ??
                          student['id']?.toString() ??
                          '';
                      final label =
                          [
                                student['name']?.toString() ?? 'Student',
                                student['className']?.toString(),
                                student['section']?.toString(),
                              ]
                              .whereType<String>()
                              .where((text) => text.isNotEmpty)
                              .join(' • ');
                      return DropdownMenuItem(value: id, child: Text(label));
                    }).toList(),
                    onChanged: (value) =>
                        setDialogState(() => studentId = value),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: titleController,
                    decoration: const InputDecoration(labelText: 'Fee title'),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: amountController,
                    keyboardType: const TextInputType.numberWithOptions(
                      decimal: true,
                    ),
                    decoration: const InputDecoration(labelText: 'Amount (₹)'),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: dueDateController,
                    keyboardType: TextInputType.datetime,
                    decoration: const InputDecoration(
                      labelText: 'Due date (YYYY-MM-DD)',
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
              onPressed: () {
                final amount = double.tryParse(amountController.text.trim());
                if (studentId == null ||
                    studentId!.isEmpty ||
                    titleController.text.trim().isEmpty ||
                    amount == null ||
                    amount <= 0 ||
                    DateTime.tryParse(dueDateController.text.trim()) == null) {
                  return;
                }
                Navigator.pop(context, {
                  'studentId': studentId!,
                  'title': titleController.text.trim(),
                  'amount': amount.toString(),
                  'dueDate': DateTime.parse(
                    dueDateController.text.trim(),
                  ).toIso8601String(),
                });
              },
              child: const Text('Create fee'),
            ),
          ],
        ),
      ),
    );
    titleController.dispose();
    amountController.dispose();
    dueDateController.dispose();
    if (values == null) return;

    await _runMutation(
      () => ApiService.post('/finance/fees', token: _token, body: values),
      successMessage: 'Fee record created.',
    );
  }

  Future<void> _recordPayment(Map<String, dynamic> fee) async {
    final feeId = fee['_id']?.toString() ?? '';
    final student = asMap(fee['studentId']);
    final studentId = student['_id']?.toString() ?? student['id']?.toString();
    final balance = (asNumber(fee['amount']) - asNumber(fee['paidAmount']))
        .clamp(0, asNumber(fee['amount']))
        .toDouble();
    if (feeId.isEmpty || studentId == null || balance <= 0) {
      _showMessage('This fee has no payable balance or valid student.');
      return;
    }

    String paymentMethod = 'CASH';
    final amountController = TextEditingController(text: balance.toString());
    final transactionController = TextEditingController();
    final values = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Record fee payment'),
          content: SizedBox(
            width: 400,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'Outstanding balance: ${asCurrency(balance)}',
                    style: GoogleFonts.outfit(
                      fontWeight: FontWeight.w700,
                      color: const Color(0xFFB45309),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: amountController,
                  keyboardType: const TextInputType.numberWithOptions(
                    decimal: true,
                  ),
                  decoration: const InputDecoration(
                    labelText: 'Amount received',
                  ),
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  initialValue: paymentMethod,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Payment method',
                  ),
                  items: const [
                    DropdownMenuItem(value: 'CASH', child: Text('Cash')),
                    DropdownMenuItem(value: 'UPI', child: Text('UPI')),
                    DropdownMenuItem(
                      value: 'BANK_TRANSFER',
                      child: Text('Bank transfer'),
                    ),
                    DropdownMenuItem(value: 'CARD', child: Text('Card')),
                  ],
                  onChanged: (value) {
                    if (value != null) {
                      setDialogState(() => paymentMethod = value);
                    }
                  },
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: transactionController,
                  decoration: const InputDecoration(
                    labelText: 'Transaction / reference ID (optional)',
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
              onPressed: () {
                final amount = double.tryParse(amountController.text.trim());
                if (amount == null || amount <= 0 || amount > balance) return;
                Navigator.pop(context, {
                  'feeId': feeId,
                  'studentId': studentId,
                  'amount': amount,
                  'paymentMethod': paymentMethod,
                  if (transactionController.text.trim().isNotEmpty)
                    'transactionId': transactionController.text.trim(),
                });
              },
              child: const Text('Save payment'),
            ),
          ],
        ),
      ),
    );
    amountController.dispose();
    transactionController.dispose();
    if (values == null) return;

    await _runMutation(
      () => ApiService.post('/finance/payments', token: _token, body: values),
      successMessage: 'Payment recorded and fee balance updated.',
    );
  }

  Future<void> _createExpense() async {
    const categories = [
      'SALARY',
      'UTILITY',
      'MAINTENANCE',
      'TRANSPORT',
      'STATIONERY',
      'OTHER',
    ];
    var selectedCategory = 'OTHER';
    final titleController = TextEditingController();
    final amountController = TextEditingController();
    final dateController = TextEditingController(
      text: DateFormat('yyyy-MM-dd').format(DateTime.now()),
    );
    final descriptionController = TextEditingController();

    final values = await showDialog<Map<String, dynamic>>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Log school expense'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  TextField(
                    controller: titleController,
                    decoration: const InputDecoration(
                      labelText: 'Expense title',
                    ),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: selectedCategory,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Category'),
                    items: categories
                        .map(
                          (cat) =>
                              DropdownMenuItem(value: cat, child: Text(cat)),
                        )
                        .toList(),
                    onChanged: (value) {
                      if (value != null) {
                        setDialogState(() => selectedCategory = value);
                      }
                    },
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: amountController,
                    keyboardType: const TextInputType.numberWithOptions(
                      decimal: true,
                    ),
                    decoration: const InputDecoration(labelText: 'Amount (₹)'),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: dateController,
                    keyboardType: TextInputType.datetime,
                    decoration: const InputDecoration(
                      labelText: 'Date (YYYY-MM-DD)',
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: descriptionController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Description (optional)',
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
              onPressed: () {
                final title = titleController.text.trim();
                final amount = double.tryParse(amountController.text.trim());
                final date = DateTime.tryParse(dateController.text.trim());
                if (title.isEmpty ||
                    amount == null ||
                    amount <= 0 ||
                    date == null) {
                  return;
                }
                final desc = descriptionController.text.trim();
                Navigator.pop(context, {
                  'title': title,
                  'category': selectedCategory,
                  'amount': amount,
                  'date': date.toIso8601String(),
                  if (desc.isNotEmpty) 'description': desc,
                });
              },
              child: const Text('Save expense'),
            ),
          ],
        ),
      ),
    );
    titleController.dispose();
    amountController.dispose();
    dateController.dispose();
    descriptionController.dispose();
    if (values == null) return;

    await _runMutation(
      () => ApiService.post('/finance/expenses', token: _token, body: values),
      successMessage: 'Expense saved.',
    );
  }

  Future<void> _runMutation(
    Future<dynamic> Function() action, {
    required String successMessage,
  }) async {
    if (!mounted) return;
    setState(() => _saving = true);
    try {
      await action();
      if (!mounted) return;
      _showMessage(successMessage);
      await _load();
    } on ApiException catch (error) {
      if (mounted) _showMessage(error.message);
    } on Exception catch (error) {
      if (mounted) _showMessage('Unable to save finance record: $error');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  double get _sectionTotal => _records.fold<double>(
    0,
    (sum, item) => sum + asNumber(item['amount']),
  );

  @override
  Widget build(BuildContext context) {
    if (!_canManage) {
      return Scaffold(
        backgroundColor: Colors.transparent,
        appBar: widget.embedded ? null : AppBar(title: const Text('Finance')),
        body: const Padding(
          padding: EdgeInsets.all(24),
          child: Center(
            child: AppEmptyCard(
              icon: Icons.lock_outline_rounded,
              message:
                  'Only a director or principal can manage school finance records.',
            ),
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(title: const Text('Finance & Ledger')),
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
                      icon: _sectionIcon,
                      title: 'Campus Finance',
                      subtitle:
                          'Student fee ledgers, payment receipts, and institutional expenses.',
                      accent: _sectionAccent,
                      pills: [
                        AppBannerPill(
                          icon: _sectionIcon,
                          label: _sections[_selectedSection],
                        ),
                        AppBannerPill(
                          icon: Icons.currency_rupee_rounded,
                          label: asCurrency(_sectionTotal),
                        ),
                        AppBannerPill(
                          icon: Icons.receipt_rounded,
                          label: '${_records.length} Entries',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AppSegmentedBar<int>(
                      selected: _selectedSection,
                      accent: _sectionAccent,
                      onChanged: (index) {
                        setState(() => _selectedSection = index);
                        _load();
                      },
                      options: const [
                        (
                          value: 0,
                          label: 'Fee ledger',
                          icon: Icons.account_balance_wallet_outlined,
                        ),
                        (
                          value: 1,
                          label: 'Payments',
                          icon: Icons.receipt_long_outlined,
                        ),
                        (
                          value: 2,
                          label: 'Expenses',
                          icon: Icons.payments_outlined,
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
            else if (_records.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverToBoxAdapter(
                  child: AppEmptyCard(
                    icon: _sectionIcon,
                    message:
                        'No ${_sections[_selectedSection].toLowerCase()} records found yet.',
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 92),
                sliver: SliverList.separated(
                  itemCount: _records.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, index) => switch (_selectedSection) {
                    0 => _buildFeeCard(_records[index]),
                    1 => _buildPaymentCard(_records[index]),
                    _ => _buildExpenseCard(_records[index]),
                  },
                ),
              ),
          ],
        ),
      ),
      floatingActionButton: _selectedSection == 0
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createFee,
              icon: const Icon(Icons.add_rounded),
              label: const Text('Add fee'),
            )
          : _selectedSection == 2
          ? FloatingActionButton.extended(
              heroTag: null,
              onPressed: _saving ? null : _createExpense,
              icon: const Icon(Icons.add_rounded),
              label: const Text('Log expense'),
            )
          : null,
    );
  }

  Widget _buildFeeCard(Map<String, dynamic> fee) {
    final student = asMap(fee['studentId']);
    final amount = asNumber(fee['amount']);
    final paid = asNumber(fee['paidAmount']);
    final due = (amount - paid).clamp(0, amount).toDouble();
    final progress = amount > 0 ? (paid / amount).clamp(0.0, 1.0) : 0.0;
    final dueDate = DateTime.tryParse(fee['dueDate']?.toString() ?? '');
    final status = (fee['status'] ?? 'UNPAID').toString().toUpperCase();
    final statusColor = status == 'PAID'
        ? const Color(0xFF059669)
        : status == 'PARTIAL'
        ? const Color(0xFF2563EB)
        : const Color(0xFFD97706);

    return AppCard(
      padding: const EdgeInsets.all(15),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 38,
                height: 38,
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(11),
                ),
                child: Icon(
                  Icons.account_balance_wallet_rounded,
                  color: statusColor,
                  size: 19,
                ),
              ),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      fee['title']?.toString() ?? 'School fee',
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
                        student['name']?.toString() ?? 'Student record',
                        if (student['className'] != null)
                          student['className'].toString(),
                        if (student['section'] != null)
                          student['section'].toString(),
                      ].join(' • '),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.plusJakartaSans(
                        color: appTextMuted,
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              AppStatusPill(
                label: status.replaceAll('_', ' '),
                color: statusColor,
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            decoration: BoxDecoration(
              color: appSurfaceMuted,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: appCardBorder),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(child: _amountLabel('Total', amount)),
                    Expanded(child: _amountLabel('Paid', paid)),
                    Expanded(
                      child: _amountLabel('Due', due, emphasize: due > 0),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                ClipRRect(
                  borderRadius: BorderRadius.circular(999),
                  child: LinearProgressIndicator(
                    value: progress,
                    minHeight: 5,
                    backgroundColor: appCardBorder,
                    color: statusColor,
                  ),
                ),
              ],
            ),
          ),
          if (dueDate != null || due > 0) ...[
            const SizedBox(height: 10),
            Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 8,
              runSpacing: 8,
              children: [
                if (dueDate != null)
                  Text(
                    'Due ${DateFormat('d MMM yyyy').format(dueDate)}',
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextFaint,
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                    ),
                  )
                else
                  const SizedBox.shrink(),
                if (due > 0)
                  FilledButton.tonalIcon(
                    onPressed: _saving ? null : () => _recordPayment(fee),
                    icon: const Icon(Icons.add_card_rounded, size: 16),
                    label: const Text('Record payment'),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildPaymentCard(Map<String, dynamic> payment) {
    final student = asMap(payment['studentId']);
    final fee = asMap(payment['feeId']);
    final date = DateTime.tryParse(
      payment['paymentDate']?.toString() ??
          payment['createdAt']?.toString() ??
          '',
    );
    const accent = Color(0xFF059669);
    final method = payment['paymentMethod']?.toString() ?? 'CASH';
    final receipt = payment['receiptNumber']?.toString();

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
            child: const Icon(Icons.receipt_long_rounded, color: accent, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  asCurrency(payment['amount']),
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  [
                    student['name']?.toString() ?? 'Student',
                    fee['title']?.toString(),
                    if (date != null) DateFormat('d MMM yyyy').format(date),
                  ].whereType<String>().where((t) => t.isNotEmpty).join(' • '),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.plusJakartaSans(
                    color: appTextMuted,
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              AppStatusPill(label: method, color: accent),
              if (receipt != null && receipt.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text(
                  receipt,
                  style: GoogleFonts.plusJakartaSans(
                    color: appTextFaint,
                    fontSize: 10,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildExpenseCard(Map<String, dynamic> expense) {
    final date = DateTime.tryParse(expense['date']?.toString() ?? '');
    const accent = Color(0xFFD97706);
    final category = (expense['category'] ?? 'OTHER').toString().toUpperCase();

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
            child: const Icon(Icons.payments_rounded, color: accent, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  expense['title']?.toString() ?? 'School expense',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 14.5,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 3),
                Wrap(
                  spacing: 6,
                  runSpacing: 4,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    AppStatusPill(label: category, color: accent),
                    if (date != null)
                      Text(
                        DateFormat('d MMM yyyy').format(date),
                        style: GoogleFonts.plusJakartaSans(
                          color: appTextMuted,
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                  ],
                ),
                if ((expense['description']?.toString() ?? '').isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(
                    expense['description'].toString(),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.plusJakartaSans(
                      color: appTextFaint,
                      fontSize: 11.5,
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(width: 10),
          Text(
            asCurrency(expense['amount']),
            style: GoogleFonts.outfit(
              color: appTextStrong,
              fontSize: 15,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }

  Widget _amountLabel(String label, double amount, {bool emphasize = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: GoogleFonts.plusJakartaSans(
            color: appTextFaint,
            fontSize: 10.5,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          asCurrency(amount),
          style: GoogleFonts.outfit(
            color: emphasize ? const Color(0xFFD97706) : appTextStrong,
            fontSize: 13.5,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }
}
