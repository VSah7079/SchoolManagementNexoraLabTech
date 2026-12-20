import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';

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
        _records = _asList(response);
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

  List<Map<String, dynamic>> _asList(dynamic value) {
    if (value is! List) return [];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
  }

  Map<String, dynamic> _asMap(dynamic value) {
    if (value is Map) return Map<String, dynamic>.from(value);
    return {};
  }

  double _number(dynamic value) =>
      value is num ? value.toDouble() : double.tryParse('$value') ?? 0;

  String _currency(dynamic value) => NumberFormat.currency(
    locale: 'en_IN',
    symbol: '₹',
    decimalDigits: 0,
  ).format(_number(value));

  Future<void> _createFee() async {
    List<Map<String, dynamic>> students;
    try {
      students = _asList(await ApiService.get('/students', token: _token));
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
    final student = _asMap(fee['studentId']);
    final studentId = student['_id']?.toString() ?? student['id']?.toString();
    final balance = (_number(fee['amount']) - _number(fee['paidAmount']))
        .clamp(0, _number(fee['amount']))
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
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('Outstanding balance: ${_currency(balance)}'),
              const SizedBox(height: 12),
              TextField(
                controller: amountController,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                decoration: const InputDecoration(labelText: 'Amount received'),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: paymentMethod,
                decoration: const InputDecoration(labelText: 'Payment method'),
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
                    decoration: const InputDecoration(labelText: 'Expense title'),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: selectedCategory,
                    decoration: const InputDecoration(labelText: 'Category'),
                    items: categories
                        .map(
                          (cat) => DropdownMenuItem(value: cat, child: Text(cat)),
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

  @override
  Widget build(BuildContext context) {
    if (!_canManage) {
      return Scaffold(
        backgroundColor: Colors.transparent,
        appBar: widget.embedded ? null : AppBar(title: const Text('Finance')),
        body: const Center(
          child: Padding(
            padding: EdgeInsets.all(24),
            child: Text(
              'Only a director or principal can manage school finance records.',
              textAlign: TextAlign.center,
            ),
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Finance'),
                  Text(
                    'Fees, receipts and school expenses',
                    style: TextStyle(fontSize: 11, color: Color(0xFF718096)),
                  ),
                ],
              ),
            ),
      body: Column(
        children: [
          SizedBox(
            height: 54,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              itemCount: _sections.length,
              separatorBuilder: (_, _) => const SizedBox(width: 8),
              itemBuilder: (context, index) => ChoiceChip(
                label: Text(_sections[index]),
                selected: _selectedSection == index,
                onSelected: (_) {
                  setState(() => _selectedSection = index);
                  _load();
                },
              ),
            ),
          ),
          Expanded(child: _buildBody()),
        ],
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

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(_error!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: _load,
                icon: const Icon(Icons.refresh_rounded),
                label: const Text('Try again'),
              ),
            ],
          ),
        ),
      );
    }
    if (_records.isEmpty) {
      return RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(28),
          children: [
            const SizedBox(height: 90),
            Icon(
              switch (_selectedSection) {
                0 => Icons.account_balance_wallet_outlined,
                1 => Icons.receipt_long_outlined,
                _ => Icons.payments_outlined,
              },
              size: 52,
              color: Theme.of(context).colorScheme.primary,
            ),
            const SizedBox(height: 12),
            Text(
              'No ${_sections[_selectedSection].toLowerCase()} to show.',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(12, 4, 12, 88),
        itemCount: _records.length,
        itemBuilder: (context, index) => switch (_selectedSection) {
          0 => _buildFeeCard(_records[index]),
          1 => _buildPaymentCard(_records[index]),
          _ => _buildExpenseCard(_records[index]),
        },
      ),
    );
  }

  Widget _buildFeeCard(Map<String, dynamic> fee) {
    final student = _asMap(fee['studentId']);
    final amount = _number(fee['amount']);
    final paid = _number(fee['paidAmount']);
    final due = (amount - paid).clamp(0, amount).toDouble();
    final dueDate = DateTime.tryParse(fee['dueDate']?.toString() ?? '');
    final status = fee['status']?.toString() ?? 'UNPAID';
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    fee['title']?.toString() ?? 'School fee',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
                _statusBadge(status),
              ],
            ),
            const SizedBox(height: 5),
            Text(
              [
                student['name']?.toString() ?? 'Student record',
                if (student['className'] != null)
                  student['className'].toString(),
                if (student['section'] != null) student['section'].toString(),
              ].join(' • '),
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(child: _amountLabel('Total', amount)),
                Expanded(child: _amountLabel('Paid', paid)),
                Expanded(child: _amountLabel('Due', due, emphasize: true)),
              ],
            ),
            if (dueDate != null) ...[
              const SizedBox(height: 8),
              Text(
                'Due ${DateFormat('d MMM yyyy').format(dueDate)}',
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
            if (due > 0) ...[
              const SizedBox(height: 8),
              Align(
                alignment: Alignment.centerRight,
                child: FilledButton.tonalIcon(
                  onPressed: _saving ? null : () => _recordPayment(fee),
                  icon: const Icon(Icons.add_card_rounded, size: 18),
                  label: const Text('Record payment'),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentCard(Map<String, dynamic> payment) {
    final student = _asMap(payment['studentId']);
    final fee = _asMap(payment['feeId']);
    final date = DateTime.tryParse(
      payment['paymentDate']?.toString() ??
          payment['createdAt']?.toString() ??
          '',
    );
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: const Color(0xFF059669).withValues(alpha: 0.1),
          child: const Icon(
            Icons.receipt_long_outlined,
            color: Color(0xFF059669),
          ),
        ),
        title: Text(_currency(payment['amount'])),
        subtitle: Text(
          [
            student['name']?.toString() ?? 'Student',
            fee['title']?.toString(),
            payment['receiptNumber']?.toString(),
            payment['paymentMethod']?.toString(),
            if (date != null) DateFormat('d MMM yyyy').format(date),
          ].whereType<String>().where((text) => text.isNotEmpty).join(' • '),
        ),
      ),
    );
  }

  Widget _buildExpenseCard(Map<String, dynamic> expense) {
    final date = DateTime.tryParse(expense['date']?.toString() ?? '');
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: const Color(0xFFD97706).withValues(alpha: 0.1),
          child: const Icon(Icons.payments_outlined, color: Color(0xFFD97706)),
        ),
        title: Text(expense['title']?.toString() ?? 'School expense'),
        subtitle: Text(
          [
            expense['category']?.toString(),
            if (date != null) DateFormat('d MMM yyyy').format(date),
            expense['description']?.toString(),
          ].whereType<String>().where((text) => text.isNotEmpty).join(' • '),
        ),
        trailing: Text(
          _currency(expense['amount']),
          style: const TextStyle(fontWeight: FontWeight.w800),
        ),
      ),
    );
  }

  Widget _amountLabel(String label, double amount, {bool emphasize = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: Theme.of(context).textTheme.labelSmall),
        const SizedBox(height: 2),
        Text(
          _currency(amount),
          style: TextStyle(
            color: emphasize
                ? const Color(0xFFB45309)
                : const Color(0xFF10213D),
            fontSize: 13,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }

  Widget _statusBadge(String status) {
    final color = status.toUpperCase() == 'PAID'
        ? const Color(0xFF059669)
        : const Color(0xFFD97706);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        status.replaceAll('_', ' '),
        style: TextStyle(
          color: color,
          fontSize: 9,
          fontWeight: FontWeight.w800,
        ),
      ),
    );
  }
}
