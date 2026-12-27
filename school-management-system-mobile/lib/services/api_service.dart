import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../config/api_constants.dart';
import 'auth_service.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class OfflineData {
  final dynamic data;
  final bool isStale;

  const OfflineData(this.data, {required this.isStale});
}

class ApiService {
  static Future<dynamic> get(
    String path, {
    required String token,
    Map<String, String>? queryParameters,
  }) {
    return _request(
      'GET',
      path,
      token: token,
      queryParameters: queryParameters,
    );
  }

  static Future<dynamic> post(
    String path, {
    String? token,
    required Map<String, dynamic> body,
  }) {
    return _request('POST', path, token: token, body: body);
  }

  static Future<dynamic> patch(
    String path, {
    required String token,
    required Map<String, dynamic> body,
  }) {
    return _request('PATCH', path, token: token, body: body);
  }

  static Future<dynamic> put(
    String path, {
    required String token,
    required Map<String, dynamic> body,
  }) {
    return _request('PUT', path, token: token, body: body);
  }

  static Future<dynamic> delete(String path, {required String token}) {
    return _request('DELETE', path, token: token);
  }

  static Future<OfflineData> getWithCache(
    String path, {
    required String token,
    required String cacheKey,
    Duration maxAge = const Duration(days: 7),
  }) async {
    try {
      final data = await get(path, token: token);
      try {
        final prefs = await SharedPreferences.getInstance();
        final saved = await prefs.setString(
          'api_cache_$cacheKey',
          jsonEncode({
            'cachedAt': DateTime.now().toIso8601String(),
            'data': data,
          }),
        );
        if (!saved) debugPrint('Offline cache was not saved for $cacheKey.');
      } on Exception catch (error) {
        debugPrint('Offline cache write failed for $cacheKey: $error');
      }
      return OfflineData(data, isStale: false);
    } on ApiException catch (error) {
      if (error.statusCode != null && error.statusCode! < 500) rethrow;

      final prefs = await SharedPreferences.getInstance();
      final cachedJson = prefs.getString('api_cache_$cacheKey');
      if (cachedJson == null) rethrow;

      try {
        final cached = jsonDecode(cachedJson) as Map<String, dynamic>;
        final cachedAt = DateTime.tryParse(
          cached['cachedAt']?.toString() ?? '',
        );
        if (cachedAt == null ||
            DateTime.now().difference(cachedAt) > maxAge ||
            !cached.containsKey('data')) {
          await prefs.remove('api_cache_$cacheKey');
          rethrow;
        }
        return OfflineData(cached['data'], isStale: true);
      } on FormatException {
        await prefs.remove('api_cache_$cacheKey');
        throw const ApiException(
          'Saved offline data is damaged. Reconnect to refresh it.',
        );
      }
    }
  }

  static Future<void> clearCacheForUser(String userId) async {
    final prefs = await SharedPreferences.getInstance();
    final prefix = 'api_cache_${userId}_';
    for (final key in prefs.getKeys().where((key) => key.startsWith(prefix))) {
      await prefs.remove(key);
    }
  }

  static String resolveUrl(String? pathOrUrl) {
    final raw = (pathOrUrl ?? '').trim();
    if (raw.isEmpty) return '';
    if (raw.startsWith('http://') ||
        raw.startsWith('https://') ||
        raw.startsWith('data:')) {
      return raw;
    }
    final origin = ApiConstants.baseUrl.replaceFirst(RegExp(r'/api/v1/?$'), '');
    return '$origin${raw.startsWith('/') ? raw : '/$raw'}';
  }

  static Future<Uint8List?> loadAssetBytes(String? pathOrUrl) async {
    final resolved = resolveUrl(pathOrUrl);
    if (resolved.isEmpty) return null;
    try {
      if (resolved.startsWith('data:')) {
        final commaIdx = resolved.indexOf(',');
        if (commaIdx > 0 && commaIdx + 1 < resolved.length) {
          return base64Decode(resolved.substring(commaIdx + 1));
        }
        return null;
      }
      final uri = Uri.tryParse(resolved);
      if (uri == null) return null;
      final res = await http.get(uri).timeout(const Duration(seconds: 12));
      if (res.statusCode >= 200 && res.statusCode < 300 && res.bodyBytes.isNotEmpty) {
        return res.bodyBytes;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  static Future<Map<String, dynamic>> uploadFileBytes({
    required String token,
    required Uint8List bytes,
    required String filename,
  }) async {
    final uri = Uri.parse('${ApiConstants.baseUrl}/upload');
    final request = http.MultipartRequest('POST', uri);
    request.headers['Accept'] = 'application/json';
    if (token.isNotEmpty) {
      request.headers['Authorization'] = 'Bearer $token';
    }
    final currentUser = AuthService().currentUser;
    if (currentUser?.schoolSubdomain?.isNotEmpty == true) {
      request.headers['X-Tenant-Subdomain'] = currentUser!.schoolSubdomain!;
    }
    if (currentUser?.schoolId?.isNotEmpty == true) {
      request.headers['X-School-Id'] = currentUser!.schoolId!;
    }
    request.files.add(
      http.MultipartFile.fromBytes('file', bytes, filename: filename),
    );

    late final http.StreamedResponse streamed;
    try {
      streamed = await request.send().timeout(const Duration(seconds: 30));
    } on Exception catch (error) {
      throw ApiException('Could not upload document: $error');
    }

    final response = await http.Response.fromStream(streamed);
    dynamic payload;
    try {
      payload = jsonDecode(response.body);
    } on FormatException {
      throw ApiException(
        'Upload failed (HTTP ${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }

    if (response.statusCode < 200 ||
        response.statusCode >= 300 ||
        (payload is Map<String, dynamic> && payload['success'] == false)) {
      final message = payload is Map<String, dynamic>
          ? payload['message']?.toString()
          : null;
      throw ApiException(
        message?.isNotEmpty == true ? message! : 'File upload failed.',
        statusCode: response.statusCode,
      );
    }

    if (payload is Map<String, dynamic> && payload['data'] is Map) {
      return Map<String, dynamic>.from(payload['data'] as Map);
    }
    return const {};
  }

  static Future<dynamic> _request(
    String method,
    String path, {
    String? token,
    Map<String, String>? queryParameters,
    Map<String, dynamic>? body,
  }) async {
    final uri = Uri.parse(
      '${ApiConstants.baseUrl}$path',
    ).replace(queryParameters: queryParameters);
    final headers = <String, String>{
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };
    if (token?.isNotEmpty == true) {
      headers['Authorization'] = 'Bearer $token';
    }
    final currentUser = AuthService().currentUser;
    if (currentUser?.schoolSubdomain?.isNotEmpty == true) {
      headers['X-Tenant-Subdomain'] = currentUser!.schoolSubdomain!;
    }
    if (currentUser?.schoolId?.isNotEmpty == true) {
      headers['X-School-Id'] = currentUser!.schoolId!;
    }

    late final http.Response response;
    try {
      if (method == 'GET') {
        response = await http
            .get(uri, headers: headers)
            .timeout(const Duration(seconds: 15));
      } else if (method == 'PATCH') {
        response = await http
            .patch(uri, headers: headers, body: jsonEncode(body))
            .timeout(const Duration(seconds: 15));
      } else if (method == 'PUT') {
        response = await http
            .put(uri, headers: headers, body: jsonEncode(body))
            .timeout(const Duration(seconds: 15));
      } else if (method == 'DELETE') {
        response = await http
            .delete(uri, headers: headers)
            .timeout(const Duration(seconds: 15));
      } else {
        response = await http
            .post(uri, headers: headers, body: jsonEncode(body))
            .timeout(const Duration(seconds: 15));
      }
    } on Exception catch (error) {
      throw ApiException('Could not connect to the school server: $error');
    }

    dynamic payload;
    try {
      payload = jsonDecode(response.body);
    } on FormatException {
      throw ApiException(
        'The school server returned an invalid response '
        '(HTTP ${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }

    if (response.statusCode == 401 && token?.isNotEmpty == true) {
      const sessionMsg = 'Your session has expired. Please sign in again.';
      await AuthService().handleSessionExpired(sessionMsg);
      throw const ApiException(sessionMsg, statusCode: 401);
    }

    if (response.statusCode < 200 ||
        response.statusCode >= 300 ||
        (payload is Map<String, dynamic> && payload['success'] == false)) {
      final message = payload is Map<String, dynamic>
          ? payload['message']?.toString()
          : null;
      throw ApiException(
        message?.isNotEmpty == true
            ? message!
            : 'Request failed (HTTP ${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }

    if (payload is Map<String, dynamic> && payload.containsKey('data')) {
      return payload['data'];
    }
    return payload;
  }
}
