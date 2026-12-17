class FeeModel {
  final String id;
  final String invoiceNo;
  final String term;
  final double totalAmount;
  final double paidAmount;
  final double dueAmount;
  final String status; // PAID, PENDING, OVERDUE
  final String dueDate;

  FeeModel({
    required this.id,
    required this.invoiceNo,
    required this.term,
    required this.totalAmount,
    required this.paidAmount,
    required this.dueAmount,
    required this.status,
    required this.dueDate,
  });

  factory FeeModel.fromJson(Map<String, dynamic> json) {
    return FeeModel(
      id: json['_id'] ?? json['id'] ?? '',
      invoiceNo: json['invoiceNumber'] ?? json['invoiceNo'] ?? 'INV-2026-001',
      term: json['term'] ?? 'Quarter 2 (Jul - Sep)',
      totalAmount: (json['amount'] ?? json['totalAmount'] ?? 24500).toDouble(),
      paidAmount: (json['paidAmount'] ?? 24500).toDouble(),
      dueAmount: (json['dueAmount'] ?? 0).toDouble(),
      status: (json['status'] ?? 'PAID').toString().toUpperCase(),
      dueDate: json['dueDate'] ?? '15 Oct 2026',
    );
  }
}
