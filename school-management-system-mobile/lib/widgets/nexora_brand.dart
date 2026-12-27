import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../config/palette.dart';
import '../services/api_service.dart';

/// Displays the crisp extracted Nexora "N" ribbon mark, optionally inside a
/// midnight-navy glass badge matching the mobile launcher icon.
class NexoraBrandMark extends StatelessWidget {
  final double size;
  final bool framed;
  final Color? accentColor;
  final double borderRadius;

  const NexoraBrandMark({
    super.key,
    this.size = 38,
    this.framed = true,
    this.accentColor,
    this.borderRadius = 11,
  });

  @override
  Widget build(BuildContext context) {
    final mark = Image.asset(
      'assets/images/nexora_mark.png',
      height: framed ? size * 0.68 : size,
      width: framed ? size * 0.68 : size,
      fit: BoxFit.contain,
      filterQuality: FilterQuality.high,
      errorBuilder: (_, _, _) => Icon(
        Icons.school_rounded,
        color: Colors.white,
        size: size * 0.56,
      ),
    );

    if (!framed) return mark;

    final glowColor = accentColor ?? const Color(0xFF06B6D4);
    return Container(
      height: size,
      width: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF070D1D), Color(0xFF13275C)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(borderRadius),
        border: Border.all(
          color: glowColor.withValues(alpha: 0.45),
          width: 1,
        ),
        boxShadow: [
          BoxShadow(
            color: glowColor.withValues(alpha: 0.22),
            blurRadius: 10,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: mark,
    );
  }
}

/// Displays the full NexoraLab Technologies horizontal wordmark, automatically
/// picking the dark-surface or light-surface asset.
class NexoraBrandLogo extends StatelessWidget {
  final double height;
  final bool? onDark;

  const NexoraBrandLogo({super.key, this.height = 34, this.onDark});

  @override
  Widget build(BuildContext context) {
    final isDark = onDark ?? (Theme.of(context).brightness == Brightness.dark);
    final asset = isDark
        ? 'assets/images/nexora_logo_dark.png'
        : 'assets/images/nexora_logo.png';

    return Image.asset(
      asset,
      height: height,
      fit: BoxFit.contain,
      filterQuality: FilterQuality.high,
      errorBuilder: (_, _, _) => Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          NexoraBrandMark(size: height),
          const SizedBox(width: 8),
          Text(
            'NEXORA LAB',
            style: GoogleFonts.outfit(
              fontSize: height * 0.45,
              fontWeight: FontWeight.w800,
              color: isDark ? Colors.white : const Color(0xFF0F213D),
            ),
          ),
        ],
      ),
    );
  }
}

Color parseBrandColor(String? hex, {Color fallback = const Color(0xFF2563EB)}) {
  if (hex == null || hex.isEmpty) return fallback;
  final clean = hex.replaceFirst('#', '').trim();
  if (clean.length != 6) return fallback;
  final parsed = int.tryParse('FF$clean', radix: 16);
  return parsed == null ? fallback : Color(parsed);
}

/// Renders the school's uploaded logo (network URL or base64 data URI) inside a
/// framed emblem, falling back to a crisp school-initials monogram badge.
class SchoolBrandLogo extends StatelessWidget {
  final String? logoUrl;
  final String schoolName;
  final double size;
  final Color? accentColor;
  final double borderRadius;

  const SchoolBrandLogo({
    super.key,
    required this.logoUrl,
    required this.schoolName,
    this.size = 40,
    this.accentColor,
    this.borderRadius = 11,
  });

  Widget _buildInitialsBadge(Color accent) {
    final words = schoolName
        .trim()
        .split(RegExp(r'\s+'))
        .where((w) => w.isNotEmpty)
        .toList();
    final initials = words.length >= 2
        ? '${words.first[0]}${words[1][0]}'.toUpperCase()
        : words.isNotEmpty
        ? words.first.substring(0, words.first.length >= 2 ? 2 : 1).toUpperCase()
        : 'S';
    return Container(
      height: size,
      width: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [const Color(0xFF0B1C3D), accent],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(borderRadius),
        border: Border.all(color: Colors.white.withValues(alpha: 0.25)),
        boxShadow: [
          BoxShadow(
            color: accent.withValues(alpha: 0.22),
            blurRadius: 10,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Text(
        initials,
        style: GoogleFonts.outfit(
          color: Colors.white,
          fontSize: size * 0.36,
          fontWeight: FontWeight.w800,
          letterSpacing: 0.5,
        ),
      ),
    );
  }

  Uint8List? _decodeDataUri(String uri) {
    final comma = uri.indexOf(',');
    if (comma < 0 || comma + 1 >= uri.length) return null;
    try {
      return base64Decode(uri.substring(comma + 1));
    } catch (_) {
      return null;
    }
  }

  @override
  Widget build(BuildContext context) {
    final accent = accentColor ?? const Color(0xFF2563EB);
    final resolved = ApiService.resolveUrl(logoUrl);
    if (resolved.isEmpty) {
      return _buildInitialsBadge(accent);
    }

    Widget image;
    if (resolved.startsWith('data:')) {
      final bytes = _decodeDataUri(resolved);
      if (bytes == null) return _buildInitialsBadge(accent);
      image = Image.memory(
        bytes,
        fit: BoxFit.contain,
        filterQuality: FilterQuality.high,
        errorBuilder: (_, _, _) => _buildInitialsBadge(accent),
      );
    } else {
      image = Image.network(
        resolved,
        fit: BoxFit.contain,
        filterQuality: FilterQuality.high,
        errorBuilder: (_, _, _) => _buildInitialsBadge(accent),
      );
    }

    return Container(
      height: size,
      width: size,
      padding: EdgeInsets.all(size * 0.08),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(borderRadius),
        border: Border.all(color: accent.withValues(alpha: 0.28)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.08),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: image,
    );
  }
}

/// Subtle enterprise trust strip shown at the bottom of login and settings.
class NexoraPoweredBadge extends StatelessWidget {
  final String subtitle;

  const NexoraPoweredBadge({
    super.key,
    this.subtitle = 'NexoraLab Technologies • Cloud School ERP',
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
      decoration: BoxDecoration(
        color: appSurface,
        borderRadius: BorderRadius.circular(30),
        border: Border.all(color: appCardBorder),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          const NexoraBrandMark(size: 22, borderRadius: 7),
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              subtitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: GoogleFonts.outfit(
                fontSize: 10.5,
                fontWeight: FontWeight.w700,
                color: appTextMuted,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
