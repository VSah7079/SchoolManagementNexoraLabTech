import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  // Brand Color Palette
  static const Color primaryDark = Color(0xFF0A1128);
  static const Color primaryNavy = Color(0xFF1C2541);
  static const Color accentBlue = Color(0xFF2563EB);
  static const Color accentCyan = Color(0xFF06B6D4);
  static const Color accentEmerald = Color(0xFF10B981);
  static const Color accentAmber = Color(0xFFF59E0B);
  static const Color accentRose = Color(0xFFF43F5E);
  static const Color accentPurple = Color(0xFF8B5CF6);

  // Surface colors (warm academic campus paper)
  static const Color bgLight = Color(0xFFF3F6FB);
  static const Color surfaceLight = Colors.white;
  static const Color borderLight = Color(0xFFE1E8F3);
  static const Color textMain = Color(0xFF0F213D);
  static const Color textMuted = Color(0xFF5E718D);

  // Gradients
  static const LinearGradient executiveGradient = LinearGradient(
    colors: [Color(0xFF0A1128), Color(0xFF1C2541), Color(0xFF1E3A8A)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient blueGradient = LinearGradient(
    colors: [Color(0xFF2563EB), Color(0xFF4F46E5)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient emeraldGradient = LinearGradient(
    colors: [Color(0xFF059669), Color(0xFF10B981)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  // Dark surfaces
  static const Color bgDark = Color(0xFF0B1220);
  static const Color surfaceDark = Color(0xFF141F33);
  static const Color surfaceDarkAlt = Color(0xFF0F1A2C);
  static const Color borderDark = Color(0xFF24324A);
  static const Color textDarkMain = Color(0xFFF1F5F9);
  static const Color textDarkMuted = Color(0xFF94A3B8);

  static TextTheme _buildPairedTextTheme(TextTheme base, Color strong, Color muted) {
    final jakarta = GoogleFonts.plusJakartaSansTextTheme(base);
    return jakarta.copyWith(
      displayLarge: GoogleFonts.outfit(textStyle: jakarta.displayLarge, fontWeight: FontWeight.w800, color: strong),
      displayMedium: GoogleFonts.outfit(textStyle: jakarta.displayMedium, fontWeight: FontWeight.w800, color: strong),
      displaySmall: GoogleFonts.outfit(textStyle: jakarta.displaySmall, fontWeight: FontWeight.w800, color: strong),
      headlineLarge: GoogleFonts.outfit(textStyle: jakarta.headlineLarge, fontWeight: FontWeight.w800, color: strong),
      headlineMedium: GoogleFonts.outfit(textStyle: jakarta.headlineMedium, fontWeight: FontWeight.w800, color: strong),
      headlineSmall: GoogleFonts.outfit(textStyle: jakarta.headlineSmall, fontWeight: FontWeight.w700, color: strong),
      titleLarge: GoogleFonts.outfit(textStyle: jakarta.titleLarge, fontWeight: FontWeight.w800, color: strong),
      titleMedium: GoogleFonts.outfit(textStyle: jakarta.titleMedium, fontWeight: FontWeight.w700, color: strong),
      titleSmall: GoogleFonts.plusJakartaSans(textStyle: jakarta.titleSmall, fontWeight: FontWeight.w700, color: strong),
      bodyLarge: GoogleFonts.plusJakartaSans(textStyle: jakarta.bodyLarge, height: 1.5, color: strong),
      bodyMedium: GoogleFonts.plusJakartaSans(textStyle: jakarta.bodyMedium, height: 1.5, color: strong),
      bodySmall: GoogleFonts.plusJakartaSans(textStyle: jakarta.bodySmall, height: 1.45, color: muted),
      labelLarge: GoogleFonts.outfit(textStyle: jakarta.labelLarge, fontWeight: FontWeight.w700),
      labelMedium: GoogleFonts.plusJakartaSans(textStyle: jakarta.labelMedium, fontWeight: FontWeight.w600, color: muted),
      labelSmall: GoogleFonts.plusJakartaSans(textStyle: jakarta.labelSmall, fontWeight: FontWeight.w600, color: muted),
    );
  }

  static ThemeData get lightTheme {
    final textTheme = _buildPairedTextTheme(
      ThemeData.light().textTheme,
      textMain,
      textMuted,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: bgLight,
      colorScheme: ColorScheme.fromSeed(
        seedColor: accentBlue,
        primary: accentBlue,
        secondary: accentCyan,
        surface: surfaceLight,
      ),
      textTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: surfaceLight,
        surfaceTintColor: Colors.transparent,
        scrolledUnderElevation: 0,
        elevation: 0,
        centerTitle: false,
        iconTheme: const IconThemeData(color: textMain),
        titleTextStyle: GoogleFonts.outfit(
          color: textMain,
          fontSize: 17,
          fontWeight: FontWeight.w800,
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surfaceLight,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        indicatorColor: accentBlue.withValues(alpha: 0.12),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return GoogleFonts.outfit(
            fontSize: 11,
            fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
            color: selected ? accentBlue : textMuted,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? accentBlue : textMuted,
            size: 22,
          );
        }),
      ),
      cardTheme: CardThemeData(
        color: surfaceLight,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: borderLight, width: 1),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: accentBlue,
          foregroundColor: Colors.white,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: GoogleFonts.outfit(
            fontSize: 14,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 14,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: borderLight),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: accentBlue, width: 1.5),
        ),
        hintStyle: GoogleFonts.outfit(color: textMuted, fontSize: 14),
      ),
    );
  }

  static ThemeData get darkTheme {
    final textTheme = _buildPairedTextTheme(
      ThemeData.dark().textTheme,
      textDarkMain,
      textDarkMuted,
    );
    final scheme = ColorScheme.fromSeed(
      seedColor: accentBlue,
      brightness: Brightness.dark,
      primary: const Color(0xFF60A5FA),
      secondary: accentCyan,
      surface: surfaceDark,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: bgDark,
      colorScheme: scheme,
      cardColor: surfaceDark,
      canvasColor: surfaceDark,
      dividerColor: borderDark,
      textTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: surfaceDarkAlt,
        elevation: 0,
        centerTitle: false,
        iconTheme: const IconThemeData(color: textDarkMain),
        titleTextStyle: GoogleFonts.outfit(
          color: textDarkMain,
          fontSize: 18,
          fontWeight: FontWeight.w700,
        ),
      ),
      cardTheme: CardThemeData(
        color: surfaceDark,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: borderDark, width: 1),
        ),
      ),
      dialogTheme: const DialogThemeData(
        backgroundColor: surfaceDark,
        surfaceTintColor: Colors.transparent,
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: surfaceDark,
        surfaceTintColor: Colors.transparent,
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: scheme.primary,
          foregroundColor: const Color(0xFF0B1220),
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: GoogleFonts.outfit(
            fontSize: 14,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surfaceDarkAlt,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 14,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: borderDark),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: borderDark),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: scheme.primary, width: 1.5),
        ),
        hintStyle: GoogleFonts.outfit(color: textDarkMuted, fontSize: 14),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surfaceDarkAlt,
        indicatorColor: scheme.primary.withValues(alpha: 0.18),
        labelTextStyle: WidgetStatePropertyAll(
          GoogleFonts.outfit(fontSize: 11, fontWeight: FontWeight.w600),
        ),
      ),
    );
  }
}
