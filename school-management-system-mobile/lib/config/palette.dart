import 'package:flutter/material.dart';

/// Adaptive palette used by the shared dashboard widgets.
///
/// These values are mutable on purpose: switching the app theme updates them
/// before the widget tree rebuilds, so every screen that already reads
/// `appTextStrong`, `appSurface`, and friends adapts without extra plumbing.
const Color _lightCardBorder = Color(0xFFE5EDF7);
const Color _lightTextStrong = Color(0xFF10213D);
const Color _lightTextMuted = Color(0xFF718096);
const Color _lightTextFaint = Color(0xFF94A3B8);
const Color _lightSurface = Colors.white;
const Color _lightSurfaceMuted = Color(0xFFE9EFF7);

const Color _darkCardBorder = Color(0xFF24324A);
const Color _darkTextStrong = Color(0xFFF1F5F9);
const Color _darkTextMuted = Color(0xFF94A3B8);
const Color _darkTextFaint = Color(0xFF64748B);
const Color _darkSurface = Color(0xFF141F33);
const Color _darkSurfaceMuted = Color(0xFF1E2B42);

Color appCardBorder = _lightCardBorder;
Color appTextStrong = _lightTextStrong;
Color appTextMuted = _lightTextMuted;
Color appTextFaint = _lightTextFaint;
Color appSurface = _lightSurface;
Color appSurfaceMuted = _lightSurfaceMuted;

bool appIsDark = false;

/// Applies the palette for the requested brightness. Call this before
/// notifying listeners so widgets read the new colours on their next build.
void applyAppPalette({required bool dark}) {
  appIsDark = dark;
  appCardBorder = dark ? _darkCardBorder : _lightCardBorder;
  appTextStrong = dark ? _darkTextStrong : _lightTextStrong;
  appTextMuted = dark ? _darkTextMuted : _lightTextMuted;
  appTextFaint = dark ? _darkTextFaint : _lightTextFaint;
  appSurface = dark ? _darkSurface : _lightSurface;
  appSurfaceMuted = dark ? _darkSurfaceMuted : _lightSurfaceMuted;
}
