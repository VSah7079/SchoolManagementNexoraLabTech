class UserModel {
  final String id;
  final String name;
  final String email;
  final String role; // DIRECTOR, TEACHER, STUDENT, PARENT, ADMIN
  final String? phone;
  final String? avatar;
  final String? token;
  final String? schoolId;
  final String? schoolSubdomain;
  final String? schoolName;

  UserModel({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    this.phone,
    this.avatar,
    this.token,
    this.schoolId,
    this.schoolSubdomain,
    this.schoolName,
  });

  factory UserModel.fromJson(Map<String, dynamic> json, {String? token}) {
    final userData = json['user'] ?? json;
    return UserModel(
      id: userData['_id'] ?? userData['id'] ?? '',
      name: userData['name'] ?? 'User',
      email: userData['email'] ?? '',
      role: (userData['role'] ?? 'STUDENT').toString().toUpperCase(),
      phone: userData['phone'],
      avatar: userData['avatar'],
      token: token ?? json['token'] ?? json['accessToken'],
      schoolId: userData['schoolId']?.toString(),
      schoolSubdomain: userData['schoolSubdomain']?.toString(),
      schoolName: userData['schoolName'] ?? 'Nexora International Academy',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'role': role,
      'phone': phone,
      'avatar': avatar,
      'token': token,
      'schoolId': schoolId,
      'schoolSubdomain': schoolSubdomain,
      'schoolName': schoolName,
    };
  }

  bool get isDirector =>
      role == 'DIRECTOR' || role == 'PRINCIPAL' || role == 'ADMIN';
  bool get isSuperAdmin => role == 'SUPER_ADMIN';
  bool get isTeacher => role == 'TEACHER';
  bool get isStudent => role == 'STUDENT';
  bool get isParent => role == 'PARENT';
}
