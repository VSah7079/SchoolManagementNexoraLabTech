import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../config/palette.dart';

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
