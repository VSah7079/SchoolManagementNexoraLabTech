import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/user_model.dart';
import '../config/api_constants.dart';
import 'api_service.dart';

class AuthService extends ChangeNotifier {
  static const _cachedUserKey = 'cached_user_data';
  static const _authTokenKey = 'auth_token';
  static const _secureStorage = FlutterSecureStorage();

  static final AuthService _instance = AuthService._internal();
  factory AuthService() => _instance;
  AuthService._internal();

  UserModel? _currentUser;
  bool _isLoading = false;
  String? _errorMessage;

  UserModel? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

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
        if (token?.isNotEmpty == true) {
          _currentUser = UserModel.fromJson(userMap, token: token);
        } else {
          await prefs.remove(_cachedUserKey);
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
      if (school is Map<String, dynamic>) {
        user['schoolName'] = school['name'];
      }
      final userModel = UserModel.fromJson({
        'user': user,
      }, token: response['token'] as String);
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
