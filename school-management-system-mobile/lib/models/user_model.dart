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
  final String? schoolCode;
  final String? schoolLogo;
  final String? schoolTagline;
  final String? schoolAddress;
  final String? schoolCity;
  final String? schoolState;
  final String? schoolPinCode;
  final String? schoolPhone;
  final String? schoolEmail;
  final String? schoolWebsite;
  final String? affiliationBoard;
  final String? affiliationNo;
  final String? schoolThemeColor;
  final String? principalName;
  final String? directorName;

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
    this.schoolCode,
    this.schoolLogo,
    this.schoolTagline,
    this.schoolAddress,
    this.schoolCity,
    this.schoolState,
    this.schoolPinCode,
    this.schoolPhone,
    this.schoolEmail,
    this.schoolWebsite,
    this.affiliationBoard,
    this.affiliationNo,
    this.schoolThemeColor,
    this.principalName,
    this.directorName,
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
      schoolCode: userData['schoolCode']?.toString(),
      schoolLogo: userData['schoolLogo']?.toString(),
      schoolTagline: userData['schoolTagline']?.toString(),
      schoolAddress: userData['schoolAddress']?.toString(),
      schoolCity: userData['schoolCity']?.toString(),
      schoolState: userData['schoolState']?.toString(),
      schoolPinCode: userData['schoolPinCode']?.toString(),
      schoolPhone: userData['schoolPhone']?.toString(),
      schoolEmail: userData['schoolEmail']?.toString(),
      schoolWebsite: userData['schoolWebsite']?.toString(),
      affiliationBoard: userData['affiliationBoard']?.toString(),
      affiliationNo: userData['affiliationNo']?.toString(),
      schoolThemeColor: userData['schoolThemeColor']?.toString(),
      principalName: userData['principalName']?.toString(),
      directorName: userData['directorName']?.toString(),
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
      'schoolCode': schoolCode,
      'schoolLogo': schoolLogo,
      'schoolTagline': schoolTagline,
      'schoolAddress': schoolAddress,
      'schoolCity': schoolCity,
      'schoolState': schoolState,
      'schoolPinCode': schoolPinCode,
      'schoolPhone': schoolPhone,
      'schoolEmail': schoolEmail,
      'schoolWebsite': schoolWebsite,
      'affiliationBoard': affiliationBoard,
      'affiliationNo': affiliationNo,
      'schoolThemeColor': schoolThemeColor,
      'principalName': principalName,
      'directorName': directorName,
    };
  }

  UserModel copyWithSchool(Map<String, dynamic> school) {
    final settings = school['settings'] is Map
        ? Map<String, dynamic>.from(school['settings'] as Map)
        : const <String, dynamic>{};
    final rawLogo =
        (school['logo']?.toString().trim().isNotEmpty == true
                ? school['logo']
                : settings['logoUrl'])
            ?.toString();
    final rawTagline =
        (school['tagline']?.toString().trim().isNotEmpty == true
                ? school['tagline']
                : settings['tagline'])
            ?.toString();
    return UserModel(
      id: id,
      name: name,
      email: email,
      role: role,
      phone: phone,
      avatar: avatar,
      token: token,
      schoolId: (school['_id'] ?? school['id'])?.toString() ?? schoolId,
      schoolSubdomain:
          school['subdomain']?.toString() ?? schoolSubdomain,
      schoolName:
          school['name']?.toString().trim().isNotEmpty == true
              ? school['name'].toString().trim()
              : schoolName,
      schoolCode: school['code']?.toString() ?? schoolCode,
      schoolLogo: rawLogo ?? schoolLogo,
      schoolTagline: rawTagline ?? schoolTagline,
      schoolAddress: school['address']?.toString() ?? schoolAddress,
      schoolCity: school['city']?.toString() ?? schoolCity,
      schoolState: school['state']?.toString() ?? schoolState,
      schoolPinCode: school['pinCode']?.toString() ?? schoolPinCode,
      schoolPhone: school['phone']?.toString() ?? schoolPhone,
      schoolEmail: school['email']?.toString() ?? schoolEmail,
      schoolWebsite: school['website']?.toString() ?? schoolWebsite,
      affiliationBoard:
          school['affiliationBoard']?.toString() ?? affiliationBoard,
      affiliationNo: school['affiliationNo']?.toString() ?? affiliationNo,
      schoolThemeColor:
          (school['themeColor'] ?? settings['themeColor'])?.toString() ??
          schoolThemeColor,
      principalName: school['principalName']?.toString() ?? principalName,
      directorName: school['directorName']?.toString() ?? directorName,
    );
  }

  String get formattedSchoolAddress {
    final parts = <String>[];
    void addPart(String? raw) {
      final clean = (raw ?? '').trim();
      if (clean.isEmpty) return;
      final lower = clean.toLowerCase();
      if (parts.any((existing) => existing.toLowerCase().contains(lower))) {
        return;
      }
      parts.add(clean);
    }

    addPart(schoolAddress);
    addPart(schoolCity);
    final statePin = [
      (schoolState ?? '').trim(),
      (schoolPinCode ?? '').trim(),
    ].where((s) => s.isNotEmpty).join(' - ');
    addPart(statePin);
    return parts.join(', ');
  }

  bool get isDirector =>
      role == 'DIRECTOR' || role == 'PRINCIPAL' || role == 'ADMIN';
  bool get isSuperAdmin => role == 'SUPER_ADMIN';
  bool get isTeacher => role == 'TEACHER';
  bool get isStudent => role == 'STUDENT';
  bool get isParent => role == 'PARENT';
}
