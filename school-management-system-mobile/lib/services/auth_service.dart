import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/user_model.dart';
import '../config/api_constants.dart';
import 'api_service.dart';

class AuthService extends ChangeNotifier {
  static const _cachedUserKey = 'cached_user_data';
  static const _authTokenKey = 'auth_token';
  static const _secureStorage = FlutterSecureStorage();
  static final GlobalKey<NavigatorState> navigatorKey =
      GlobalKey<NavigatorState>();

  static final AuthService _instance = AuthService._internal();
  factory AuthService() => _instance;
  AuthService._internal();

  UserModel? _currentUser;
  bool _isLoading = false;
  bool _handlingExpiry = false;
  String? _errorMessage;

  UserModel? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  static bool isTokenExpired(String token) {
    final parts = token.split('.');
    if (parts.length != 3) return false;
    try {
      final normalized = base64Url.normalize(parts[1]);
      final payloadJson = utf8.decode(base64Url.decode(normalized));
      final payload = jsonDecode(payloadJson);
      if (payload is! Map<String, dynamic>) return true;
      final exp = payload['exp'];
      if (exp is num) {
        final nowSeconds = DateTime.now().millisecondsSinceEpoch ~/ 1000;
        return exp.toInt() <= nowSeconds + 30;
      }
      return false;
    } catch (_) {
      return true;
    }
  }

  Future<void> init() async {
    _isLoading = true;
    notifyListeners();

    try {
      final prefs = await SharedPreferences.getInstance();
      final userDataStr = prefs.getString(_cachedUserKey);
      if (userDataStr != null) {
        final Map<String, dynamic> userMap = jsonDecode(userDataStr);
        var token = await _secureStorage.read(key: _authTokenKey);
        final legacyToken = userMap['token']?.toString();
        if (token == null && legacyToken?.isNotEmpty == true) {
          token = legacyToken;
          await _secureStorage.write(key: _authTokenKey, value: token);
          userMap.remove('token');
          await prefs.setString(_cachedUserKey, jsonEncode(userMap));
        }
        if (token?.isNotEmpty == true && !isTokenExpired(token!)) {
          _currentUser = UserModel.fromJson(userMap, token: token);
          Future<void>.microtask(refreshSchoolProfile);
        } else {
          await _secureStorage.delete(key: _authTokenKey);
          await prefs.remove(_cachedUserKey);
          _currentUser = null;
        }
      }
    } catch (e) {
      debugPrint('Secure session restore failed: $e');
      _currentUser = null;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> login(String email, String password) async {
    _isLoading = true;
    _errorMessage = null;
    var loginSucceeded = false;
    notifyListeners();

    try {
      final response = await ApiService.post(
        ApiConstants.loginPath,
        body: {'email': email.trim().toLowerCase(), 'password': password},
      );
      if (response is! Map<String, dynamic> ||
          response['token'] is! String ||
          response['user'] is! Map<String, dynamic>) {
        throw const ApiException(
          'The server returned an invalid login response.',
        );
      }
      final school = response['school'];
      final user = Map<String, dynamic>.from(response['user'] as Map);
      var userModel = UserModel.fromJson({
        'user': user,
      }, token: response['token'] as String);
      if (school is Map<String, dynamic>) {
        userModel = userModel.copyWithSchool(school);
      }
      await _secureStorage.write(key: _authTokenKey, value: userModel.token);
      await _saveUserToPrefs(userModel);
      _currentUser = userModel;
      loginSucceeded = true;
    } on ApiException catch (error) {
      _errorMessage = error.message;
    } on Exception catch (error) {
      _errorMessage = 'Unable to sign in: $error';
    } finally {
      _isLoading = false;
      notifyListeners();
    }

    return loginSucceeded;
  }

  Future<void> handleSessionExpired([String? message]) async {
    if (_handlingExpiry) return;
    _handlingExpiry = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      await _secureStorage.delete(key: _authTokenKey);
      await prefs.remove(_cachedUserKey);
      _currentUser = null;
      _errorMessage =
          message ?? 'Your session has expired. Please sign in again.';
      notifyListeners();
      navigatorKey.currentState?.popUntil((route) => route.isFirst);
    } finally {
      _handlingExpiry = false;
    }
  }

  void clearError() {
    if (_errorMessage == null) return;
    _errorMessage = null;
    notifyListeners();
  }

  Future<void> updateSchoolBranding(Map<String, dynamic> schoolJson) async {
    final user = _currentUser;
    if (user == null) return;
    _currentUser = user.copyWithSchool(schoolJson);
    await _saveUserToPrefs(_currentUser!);
    notifyListeners();
  }

  Future<void> refreshSchoolProfile() async {
    final user = _currentUser;
    final token = user?.token;
    if (user == null ||
        token == null ||
        token.isEmpty ||
        user.isSuperAdmin ||
        (user.schoolId == null || user.schoolId!.isEmpty)) {
      return;
    }
    try {
      final response = await ApiService.get('/school/profile', token: token);
      if (response is Map<String, dynamic>) {
        await updateSchoolBranding(response);
      }
    } catch (error) {
      debugPrint('Background school profile refresh skipped: $error');
    }
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    final userId = _currentUser?.id;
    await _secureStorage.delete(key: _authTokenKey);
    await prefs.remove(_cachedUserKey);
    if (userId != null && userId.isNotEmpty) {
      await ApiService.clearCacheForUser(userId);
    }
    _currentUser = null;
    _errorMessage = null;
    notifyListeners();
  }

  Future<void> _saveUserToPrefs(UserModel user) async {
    final prefs = await SharedPreferences.getInstance();
    final profile = user.toJson()..remove('token');
    await prefs.setString(_cachedUserKey, jsonEncode(profile));
  }
}
