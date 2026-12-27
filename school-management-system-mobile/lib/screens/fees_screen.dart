import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';

import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';
import '../widgets/dashboard_kit.dart';

class FeesScreen extends StatefulWidget {
  final bool embedded;

  const FeesScreen({super.key, this.embedded = false});

  @override
  State<FeesScreen> createState() => _FeesScreenState();
}

class _FeesScreenState extends State<FeesScreen> {
  bool _loading = true;
  bool _reporting = false;
  String? _error;
  List<Map<String, dynamic>> _fees = [];
  Razorpay? _razorpay;
  Map<String, dynamic>? _activePayment;
  String? _processingFeeId;

  UserModel get _user => AuthService().currentUser!;
  String get _token => _user.token!;
  bool get _canPay => _user.isStudent || _user.isParent;
  bool get _supportsOnlinePayment =>
      !kIsWeb &&
      (defaultTargetPlatform == TargetPlatform.android ||
          defaultTargetPlatform == TargetPlatform.iOS);

  @override
  void initState() {
    super.initState();
    if (_supportsOnlinePayment) {
      _razorpay = Razorpay()
        ..on(Razorpay.EVENT_PAYMENT_SUCCESS, _handlePaymentSuccess)
        ..on(Razorpay.EVENT_PAYMENT_ERROR, _handlePaymentError)
        ..on(Razorpay.EVENT_EXTERNAL_WALLET, _handleExternalWallet);
    }
    _load();
  }

  @override
  void dispose() {
    _razorpay?.clear();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await ApiService.get('/finance/fees', token: _token);
      if (!mounted) return;
      setState(() {
        _fees = asList(response);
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
        _error = 'Unable to load the fee ledger: $error';
        _loading = false;
      });
    }
  }

  Future<void> _payFee(Map<String, dynamic> fee, double amount) async {
    final feeId = idOf(fee);
    if (feeId.isEmpty || amount <= 0) {
      _showMessage('This fee cannot be paid because its details are invalid.');
      return;
    }
    final razorpay = _razorpay;
    if (razorpay == null) {
      _showMessage(
        'Online fee payment is available in the Android and iOS app.',
      );
      return;
    }

    setState(() => _processingFeeId = feeId);
    try {
      final response = asMap(
        await ApiService.post(
          '/finance/payments/order',
          token: _token,
          body: {'feeId': feeId, 'amount': amount},
        ),
      );
      final orderId = response['orderId']?.toString() ?? '';
      final keyId = response['keyId']?.toString() ?? '';
      final orderAmount = response['amount'];
      if (orderId.isEmpty ||
          keyId.isEmpty ||
          orderAmount is! num ||
          orderAmount <= 0) {
        throw const ApiException(
          'The payment server returned an invalid order.',
        );
      }

      _activePayment = {'feeId': feeId, 'amount': amount, 'orderId': orderId};
      razorpay.open({
        'key': keyId,
        'amount': orderAmount,
        'currency': response['currency']?.toString() ?? 'INR',
        'order_id': orderId,
        'name': _user.schoolName ?? 'School fees',
        'description': fee['title']?.toString() ?? 'School fee payment',
        'prefill': {'contact': _user.phone ?? '', 'email': _user.email},
      });
    } on ApiException catch (error) {
      _activePayment = null;
      if (mounted) {
        setState(() => _processingFeeId = null);
        _showMessage(error.message);
      }
    } on Exception catch (error) {
      _activePayment = null;
      if (mounted) {
        setState(() => _processingFeeId = null);
        _showMessage('Could not start payment: $error');
      }
    }
  }

  Future<void> _shareFeeReport() async {
    if (_reporting) return;
    setState(() => _reporting = true);
    try {
      final payments = asList(
        await ApiService.get('/finance/payments', token: _token),
      );
      final profile = _fees.isNotEmpty
          ? asMap(_fees.first['studentId'])
          : _user.isStudent
          ? asMap(await ApiService.get('/students/profile/me', token: _token))
          : <String, dynamic>{};
      final studentName = _user.isParent
          ? 'Linked students'
          : profile['name']?.toString() ?? _user.name;
      final admissionNumber = _user.isParent
          ? 'Not applicable'
          : profile['admissionNumber']?.toString() ?? 'Not available';
      final totalAmount = _fees.fold<double>(
        0,
        (sum, fee) => sum + asNumber(fee['amount']),
      );
      final totalPaid = _fees.fold<double>(
        0,
        (sum, fee) => sum + asNumber(fee['paidAmount']),
      );
      final totalDue = (totalAmount - totalPaid).clamp(0, totalAmount);
      final schoolName = _user.schoolName ?? 'School fee report';
      final schoolAddress = _user.formattedSchoolAddress;
      final schoolPhone = _user.schoolPhone ?? '';
      final logoBytes = await ApiService.loadAssetBytes(_user.schoolLogo);
      final logoImage =
          logoBytes != null && logoBytes.isNotEmpty
              ? pw.MemoryImage(logoBytes)
              : null;

      final document = pw.Document();
      document.addPage(
        pw.MultiPage(
          pageFormat: PdfPageFormat.a4,
          build: (context) => [
            pw.Container(
              padding: const pw.EdgeInsets.only(bottom: 10),
              decoration: const pw.BoxDecoration(
                border: pw.Border(
                  bottom: pw.BorderSide(color: PdfColors.grey400, width: 1),
                ),
              ),
              child: pw.Row(
                children: [
                  if (logoImage != null) ...[
                    pw.Container(
                      height: 40,
                      width: 40,
                      padding: const pw.EdgeInsets.all(4),
                      child: pw.Image(logoImage),
                    ),
                    pw.SizedBox(width: 10),
                  ],
                  pw.Expanded(
                    child: pw.Column(
                      crossAxisAlignment: pw.CrossAxisAlignment.start,
                      children: [
                        pw.Text(
                          schoolName,
                          style: pw.TextStyle(
                            fontSize: 16,
                            fontWeight: pw.FontWeight.bold,
                          ),
                        ),
                        if (schoolAddress.isNotEmpty || schoolPhone.isNotEmpty)
                          pw.Text(
                            [
                              if (schoolAddress.isNotEmpty) schoolAddress,
                              if (schoolPhone.isNotEmpty) 'Ph: $schoolPhone',
                            ].join(' • '),
                            style: const pw.TextStyle(
                              fontSize: 9,
                              color: PdfColors.grey700,
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            pw.SizedBox(height: 10),
            pw.Text(
              'Fee report',
              style: pw.TextStyle(
                fontSize: 20,
                fontWeight: pw.FontWeight.bold,
              ),
            ),
            pw.SizedBox(height: 8),
            pw.Text('Student: $studentName'),
            pw.Text('Admission number: $admissionNumber'),
            pw.Text(
              'Generated: ${DateFormat('d MMM yyyy, h:mm a').format(DateTime.now())}',
            ),
            pw.SizedBox(height: 14),
            pw.Text(
              'Total fees: ${_pdfAmount(totalAmount)}    '
              'Paid: ${_pdfAmount(totalPaid)}    '
              'Due: ${_pdfAmount(totalDue)}',
              style: pw.TextStyle(fontWeight: pw.FontWeight.bold),
            ),
            pw.SizedBox(height: 12),
            pw.Text(
              'Fee ledger',
              style: pw.TextStyle(fontSize: 15, fontWeight: pw.FontWeight.bold),
            ),
            pw.SizedBox(height: 6),
            _pdfTable(
              headers: const ['Fee', 'Due date', 'Total', 'Paid', 'Balance'],
              rows: _fees.map((fee) {
                final amount = asNumber(fee['amount']);
                final paid = asNumber(fee['paidAmount']);
                final student = asMap(fee['studentId']);
                return [
                  '${student['name'] ?? studentName} — '
                      '${fee['title']?.toString() ?? 'School fee'}',
                  asDate(fee['dueDate']),
                  _pdfAmount(amount),
                  _pdfAmount(paid),
                  _pdfAmount((amount - paid).clamp(0, amount)),
                ];
              }).toList(),
            ),
            pw.SizedBox(height: 16),
            pw.Text(
              'Payment history',
              style: pw.TextStyle(fontSize: 15, fontWeight: pw.FontWeight.bold),
            ),
            pw.SizedBox(height: 6),
            if (payments.isEmpty)
              pw.Text('No payments have been recorded.')
            else
              _pdfTable(
                headers: const ['Receipt', 'Date', 'Method', 'Amount'],
                rows: payments.map((payment) {
                  return [
                    payment['receiptNumber']?.toString() ?? '—',
                    asDate(payment['paymentDate'] ?? payment['createdAt']),
                    payment['paymentMethod']?.toString() ?? '—',
                    _pdfAmount(payment['amount']),
                  ];
                }).toList(),
              ),
          ],
        ),
      );
      await Printing.sharePdf(
        bytes: await document.save(),
        filename:
            'fee-report-${DateFormat('yyyyMMdd').format(DateTime.now())}.pdf',
      );
    } on ApiException catch (error) {
      if (mounted) {
        _showMessage('Could not generate fee report: ${error.message}');
      }
    } on Exception catch (error) {
      if (mounted) _showMessage('Could not generate fee report: $error');
    } finally {
      if (mounted) setState(() => _reporting = false);
    }
  }

  pw.Widget _pdfTable({
    required List<String> headers,
    required List<List<String>> rows,
  }) {
    pw.Widget cell(String value, {bool header = false}) => pw.Padding(
      padding: const pw.EdgeInsets.all(5),
      child: pw.Text(
        value,
        style: pw.TextStyle(
          fontSize: 9,
          fontWeight: header ? pw.FontWeight.bold : pw.FontWeight.normal,
        ),
      ),
    );

    return pw.Table(
      border: pw.TableBorder.all(color: PdfColors.grey400, width: 0.5),
      children: [
        pw.TableRow(
          decoration: const pw.BoxDecoration(color: PdfColors.grey200),
          children: headers.map((header) => cell(header, header: true)).toList(),
        ),
        ...rows.map(
          (row) => pw.TableRow(
            children: row.map((value) => cell(value)).toList(),
          ),
        ),
      ],
    );
  }

  String _pdfAmount(dynamic value) =>
      'INR ${asNumber(value).toStringAsFixed(2)}';

  Future<void> _handlePaymentSuccess(PaymentSuccessResponse response) async {
    final activePayment = _activePayment;
    final paymentId = response.paymentId;
    final orderId = response.orderId;
    final signature = response.signature;
    if (activePayment == null ||
        paymentId == null ||
        orderId == null ||
        signature == null ||
        orderId != activePayment['orderId']) {
      _finishPayment('Payment returned incomplete or mismatched details.');
      return;
    }

    try {
      await ApiService.post(
        '/finance/payments/verify',
        token: _token,
        body: {
          'feeId': activePayment['feeId'],
          'amount': activePayment['amount'],
          'paymentMethod': 'ONLINE',
          'razorpayOrderId': orderId,
          'razorpayPaymentId': paymentId,
          'razorpaySignature': signature,
        },
      );
      if (!mounted) return;
      _activePayment = null;
      setState(() => _processingFeeId = null);
      _showMessage('Payment confirmed and fee ledger updated.');
      await _load();
    } on ApiException catch (error) {
      _finishPayment('Payment could not be confirmed: ${error.message}');
    } on Exception catch (error) {
      _finishPayment('Payment verification failed: $error');
    }
  }

  void _handlePaymentError(PaymentFailureResponse response) {
    final message = response.message;
    _finishPayment(
      message == null || message.isEmpty
          ? 'Payment was not completed.'
          : 'Payment was not completed: $message',
    );
  }

  void _handleExternalWallet(ExternalWalletResponse response) {
    _finishPayment(
      'External wallet selected: ${response.walletName ?? 'wallet'}.',
    );
  }

  void _finishPayment(String message) {
    _activePayment = null;
    if (!mounted) return;
    setState(() => _processingFeeId = null);
    _showMessage(message);
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: widget.embedded
          ? null
          : AppBar(
              title: const Text('Fees'),
              actions: [
                IconButton(
                  tooltip: 'Share fee PDF report',
                  onPressed: _loading || _reporting ? null : _shareFeeReport,
                  icon: _reporting
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Icon(Icons.picture_as_pdf_outlined),
                ),
              ],
            ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return AppErrorView(message: _error!, onRetry: _load);
    if (_fees.isEmpty) {
      return RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: [
            _feeReportAction(),
            const AppEmptyCard(
              message: 'No fee records are available.',
              icon: Icons.account_balance_wallet_outlined,
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
        itemCount: _fees.length + 1,
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (context, index) =>
            index == 0 ? _feeReportAction() : _buildFeeCard(_fees[index - 1]),
      ),
    );
  }

  Widget _feeReportAction() => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: FilledButton.tonalIcon(
      onPressed: _reporting ? null : _shareFeeReport,
      icon: _reporting
          ? const SizedBox(
              width: 16,
              height: 16,
              child: CircularProgressIndicator(strokeWidth: 2),
            )
          : const Icon(Icons.picture_as_pdf_outlined),
      label: Text(_reporting ? 'Preparing report...' : 'Create fee PDF report'),
    ),
  );

  Widget _buildFeeCard(Map<String, dynamic> fee) {
    final feeId = idOf(fee);
    final amount = asNumber(fee['amount']);
    final paid = asNumber(fee['paidAmount']);
    final due = (amount - paid).clamp(0, amount).toDouble();
    final dueDate = asDate(fee['dueDate']);
    final student = asMap(fee['studentId']);
    final isPaid = due <= 0;
    final isProcessing = _processingFeeId == feeId;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  fee['title']?.toString() ?? 'School fee',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                decoration: BoxDecoration(
                  color:
                      (isPaid
                              ? const Color(0xFF059669)
                              : const Color(0xFFD97706))
                          .withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  isPaid ? 'PAID' : 'DUE',
                  style: GoogleFonts.outfit(
                    color: isPaid
                        ? const Color(0xFF059669)
                        : const Color(0xFFD97706),
                    fontSize: 9,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 0.5,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            [
              student['name']?.toString(),
              if (dueDate.isNotEmpty) 'Due $dueDate',
            ].whereType<String>().where((text) => text.isNotEmpty).join(' • '),
            style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(child: _amount('Total', amount, appTextStrong)),
              Expanded(child: _amount('Paid', paid, const Color(0xFF059669))),
              Expanded(
                child: _amount(
                  'Due',
                  due,
                  due > 0 ? const Color(0xFFB45309) : appTextMuted,
                ),
              ),
            ],
          ),
          if (_canPay && due > 0) ...[
            const SizedBox(height: 10),
            Align(
              alignment: Alignment.centerRight,
              child: FilledButton.tonalIcon(
                onPressed: isProcessing ? null : () => _payFee(fee, due),
                icon: isProcessing
                    ? const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.payments_outlined, size: 18),
                label: Text(
                  isProcessing ? 'Processing...' : 'Pay ${asCurrency(due)}',
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _amount(String label, double value, Color color) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: GoogleFonts.outfit(color: appTextFaint, fontSize: 10),
        ),
        const SizedBox(height: 2),
        Text(
          asCurrency(value),
          style: GoogleFonts.outfit(
            color: color,
            fontSize: 13,
            fontWeight: FontWeight.w800,
          ),
        ),
      ],
    );
  }
}
