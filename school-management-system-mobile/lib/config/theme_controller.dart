import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'palette.dart';

/// Persists the user's light/dark preference and keeps the shared palette in
/// sync with it.
class ThemeController extends ChangeNotifier {
  static const _preferenceKey = 'app_theme_mode';

  static final ThemeController instance = ThemeController._();

  ThemeController._();

  ThemeMode _mode = ThemeMode.light;

  ThemeMode get mode => _mode;
  bool get isDark => _mode == ThemeMode.dark;

  Future<void> init() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = prefs.getString(_preferenceKey);
      _mode = saved == 'dark' ? ThemeMode.dark : ThemeMode.light;
    } on Exception {
      _mode = ThemeMode.light;
    }
    applyAppPalette(dark: _mode == ThemeMode.dark);
  }

  Future<void> setMode(ThemeMode mode) async {
    if (_mode == mode) return;
    _mode = mode;
    applyAppPalette(dark: mode == ThemeMode.dark);
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _preferenceKey,
        mode == ThemeMode.dark ? 'dark' : 'light',
      );
    } on Exception catch (error) {
      debugPrint('Could not persist theme preference: $error');
    }
  }

  Future<void> toggle() =>
      setMode(_mode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark);
}
