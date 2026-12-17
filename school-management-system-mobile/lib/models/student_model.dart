class StudentModel {
  final String id;
  final String name;
  final String rollNo;
  final String className;
  final String section;
  final String admissionNo;
  final double attendancePct;
  final String feeStatus; // PAID, PARTIAL, PENDING
  final String? parentName;
  final String? parentPhone;
  final String? busRoute;
  final bool isPresentToday;

  StudentModel({
    required this.id,
    required this.name,
    required this.rollNo,
    required this.className,
    required this.section,
    required this.admissionNo,
    required this.attendancePct,
    required this.feeStatus,
    this.parentName,
    this.parentPhone,
    this.busRoute,
    this.isPresentToday = true,
  });

  factory StudentModel.fromJson(Map<String, dynamic> json) {
    return StudentModel(
      id: json['_id'] ?? json['id'] ?? '',
      name:
          json['name'] ??
          '${json['firstName'] ?? ''} ${json['lastName'] ?? ''}'.trim(),
      rollNo: json['rollNumber'] ?? json['rollNo'] ?? '01',
      className: json['class'] ?? json['className'] ?? 'Class 10',
      section: json['section'] ?? 'A',
      admissionNo: json['admissionNumber'] ?? json['admissionNo'] ?? 'ADM2026',
      attendancePct:
          (json['attendancePercentage'] ?? json['attendancePct'] ?? 94.5)
              .toDouble(),
      feeStatus: (json['feeStatus'] ?? 'PAID').toString().toUpperCase(),
      parentName:
          json['parent']?['name'] ?? json['parentName'] ?? 'Rajesh Kumar',
      parentPhone:
          json['parent']?['phone'] ?? json['parentPhone'] ?? '+91 98765 43210',
      busRoute: json['busRoute'] ?? 'Route A (Sector 14)',
      isPresentToday: json['isPresentToday'] ?? true,
    );
  }

  String get fullClass => '$className - $section';
}
