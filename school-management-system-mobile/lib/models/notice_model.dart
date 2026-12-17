class NoticeModel {
  final String id;
  final String title;
  final String content;
  final String targetAudience; // ALL, STUDENTS, PARENTS, TEACHERS
  final String priority; // NORMAL, HIGH, EMERGENCY
  final DateTime createdAt;

  NoticeModel({
    required this.id,
    required this.title,
    required this.content,
    required this.targetAudience,
    required this.priority,
    required this.createdAt,
  });

  factory NoticeModel.fromJson(Map<String, dynamic> json) {
    return NoticeModel(
      id: json['_id'] ?? json['id'] ?? '',
      title: json['title'] ?? 'Notice Announcement',
      content: json['content'] ?? json['message'] ?? '',
      targetAudience: (json['targetAudience'] ?? 'ALL')
          .toString()
          .toUpperCase(),
      priority: (json['priority'] ?? 'NORMAL').toString().toUpperCase(),
      createdAt: json['createdAt'] != null
          ? DateTime.tryParse(json['createdAt']) ?? DateTime.now()
          : DateTime.now(),
    );
  }
}
