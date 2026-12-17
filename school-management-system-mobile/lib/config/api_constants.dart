import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ApiConstants {
  static const String keyCustomBaseUrl = "custom_base_url";

  // Default endpoints
  static const String defaultEmulatorUrl = "http://10.0.2.2:5000/api/v1";
  static const String defaultLocalhostUrl = "http://localhost:5000/api/v1";
  static const String _buildTimeBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
  );

  static String _activeBaseUrl = _buildTimeBaseUrl.isNotEmpty
      ? _buildTimeBaseUrl
      : (kIsWeb ? defaultLocalhostUrl : defaultEmulatorUrl);

  static String get baseUrl => _activeBaseUrl;

  static Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final customUrl = prefs.getString(keyCustomBaseUrl);
    if (customUrl != null && customUrl.isNotEmpty) {
      _activeBaseUrl = customUrl.trim().replaceFirst(RegExp(r'/+$'), '');
    } else if (_buildTimeBaseUrl.isNotEmpty) {
      _activeBaseUrl = _buildTimeBaseUrl.trim().replaceFirst(
        RegExp(r'/+$'),
        '',
      );
      await prefs.setString(keyCustomBaseUrl, _activeBaseUrl);
    }
  }

  static Future<void> setBaseUrl(String newUrl) async {
    _activeBaseUrl = newUrl.trim().replaceFirst(RegExp(r'/+$'), '');
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(keyCustomBaseUrl, _activeBaseUrl);
  }

  // Endpoints
  static const String loginPath = '/auth/login';
  static String get login => "$baseUrl/auth/login";
  static String get dashboardSummary => "$baseUrl/academics/dashboard-summary";
  static String get students => "$baseUrl/students";
  static String get teachers => "$baseUrl/teachers";
  static String attendanceForStudent(String studentId) =>
      "$students/$studentId/attendance";
  static String get notices => "$baseUrl/communication/notices";
  static String get timetable => "$baseUrl/academics/timetable";
  static String get fees => "$baseUrl/finance/fees";
  static String get studentProfile => "$students/profile/me";
  static String get parentProfile => "$baseUrl/parents/profile/me";
}
