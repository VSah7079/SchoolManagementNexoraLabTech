import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/palette.dart';
import '../../widgets/nexora_brand.dart';
import 'server_config_modal.dart';

class _OpeningSlide {
  final String badge;
  final String title;
  final String description;
  final IconData icon;
  final Color accent;
  final List<String> tags;

  const _OpeningSlide({
    required this.badge,
    required this.title,
    required this.description,
    required this.icon,
    required this.accent,
    required this.tags,
  });
}

/// Flagship product introduction screen shown on launch before sign-in.
class WelcomeOpeningScreen extends StatefulWidget {
  final VoidCallback onContinue;

  const WelcomeOpeningScreen({super.key, required this.onContinue});

  @override
  State<WelcomeOpeningScreen> createState() => _WelcomeOpeningScreenState();
}

class _WelcomeOpeningScreenState extends State<WelcomeOpeningScreen> {
  final PageController _pageController = PageController();
  int _activeSlide = 0;

  static const List<_OpeningSlide> _slides = [
    _OpeningSlide(
      badge: 'MANAGEMENT & PRINCIPAL',
      title: 'Live Campus Command Center',
      description:
          'Monitor school-wide attendance trends, wing-wise student strength, admissions pipeline velocity, and fee collection metrics in real time—all synced continuously with your school web ERP.',
      icon: Icons.analytics_rounded,
      accent: Color(0xFF2563EB),
      tags: ['Live KPIs', 'Admissions CRM', 'Leave Approvals'],
    ),
    _OpeningSlide(
      badge: 'TEACHERS & ACADEMICS',
      title: 'Zero-Paperwork Classroom Flow',
      description:
          'Record class attendance in seconds, assign homework, track pending grading queues, manage period timetables, and publish CBSE/ICSE progress report cards with effortless accuracy.',
      icon: Icons.auto_stories_rounded,
      accent: Color(0xFF059669),
      tags: ['Smart Attendance', 'Report Cards', 'Timetables'],
    ),
    _OpeningSlide(
      badge: 'PARENTS & FINANCE',
      title: 'Instant UPI Fees & Parent Sync',
      description:
          'Deliver instant fee invoices, digital Razorpay/UPI receipts, verified notice circulars, homework alerts, and bus route updates straight to parents with complete transparency.',
      icon: Icons.verified_user_rounded,
      accent: Color(0xFF0891B2),
      tags: ['UPI Receipts', 'Fee Defaulters', 'Transport Sync'],
    ),
  ];

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void _openServerConfig() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (_) => const ServerConfigModal(),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Scaffold(
      backgroundColor: isDark
          ? const Color(0xFF091020)
          : const Color(0xFFF1F5FB),
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isWide = constraints.maxWidth >= 780;
            final horizontalPad = constraints.maxWidth < 360 ? 14.0 : 20.0;
            final maxWidth = isWide ? 1020.0 : 520.0;

            return Center(
              child: ConstrainedBox(
                constraints: BoxConstraints(maxWidth: maxWidth),
                child: Column(
                  children: [
                    Padding(
                      padding: EdgeInsets.fromLTRB(
                        horizontalPad,
                        10,
                        horizontalPad,
                        6,
                      ),
                      child: _buildHeader(isDark),
                    ),
                    Expanded(
                      child: SingleChildScrollView(
                        padding: EdgeInsets.fromLTRB(
                          horizontalPad,
                          10,
                          horizontalPad,
                          18,
                        ),
                        child: isWide
                            ? Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Expanded(
                                    flex: 11,
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.stretch,
                                      children: [
                                        _buildHeroShowcase(constraints.maxWidth),
                                        const SizedBox(height: 14),
                                        _buildStatsStrip(isDark),
                                      ],
                                    ),
                                  ),
                                  const SizedBox(width: 18),
                                  Expanded(
                                    flex: 10,
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.stretch,
                                      children: [
                                        _buildOverviewCard(isDark),
                                        const SizedBox(height: 14),
                                        _buildFeatureCarousel(isDark),
                                      ],
                                    ),
                                  ),
                                ],
                              )
                            : Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  _buildHeroShowcase(constraints.maxWidth),
                                  const SizedBox(height: 14),
                                  _buildOverviewCard(isDark),
                                  const SizedBox(height: 14),
                                  _buildFeatureCarousel(isDark),
                                  const SizedBox(height: 14),
                                  _buildStatsStrip(isDark),
                                ],
                              ),
                      ),
                    ),
                    _buildBottomBar(horizontalPad, isDark),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildHeader(bool isDark) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF111C33) : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: isDark ? const Color(0xFF22314F) : const Color(0xFFE3ECF8),
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: Align(
              alignment: Alignment.centerLeft,
              child: FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: NexoraBrandLogo(height: 42, onDark: isDark),
              ),
            ),
          ),
          IconButton(
            onPressed: _openServerConfig,
            tooltip: 'Server Connection Settings',
            icon: const Icon(Icons.settings_ethernet_rounded, size: 19),
            style: IconButton.styleFrom(
              foregroundColor: isDark
                  ? const Color(0xFF93C5FD)
                  : const Color(0xFF1E3A8A),
              backgroundColor: isDark
                  ? const Color(0xFF192847)
                  : const Color(0xFFF1F5FB),
              minimumSize: const Size(36, 36),
              padding: EdgeInsets.zero,
            ),
          ),
          const SizedBox(width: 8),
          TextButton(
            onPressed: widget.onContinue,
            style: TextButton.styleFrom(
              foregroundColor: isDark
                  ? const Color(0xFF93C5FD)
                  : const Color(0xFF1D4ED8),
              backgroundColor: const Color(0xFF2563EB).withValues(alpha: 0.1),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
            ),
            child: Text(
              'Sign In',
              style: GoogleFonts.outfit(
                fontSize: 12,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeroShowcase(double availableWidth) {
    final compact = availableWidth < 370;
    return Container(
      constraints: BoxConstraints(minHeight: compact ? 210 : 230),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [
            Color(0xFF070D1D),
            Color(0xFF102452),
            Color(0xFF1D4ED8),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(26),
        border: Border.all(
          color: const Color(0xFF38BDF8).withValues(alpha: 0.3),
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF0B1C3D).withValues(alpha: 0.25),
            blurRadius: 24,
            offset: const Offset(0, 12),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          Positioned(
            top: 0,
            right: 0,
            bottom: 0,
            width: compact ? 115 : 155,
            child: Stack(
              fit: StackFit.expand,
              children: [
                Image.asset(
                  'assets/images/school_teacher.jpg',
                  fit: BoxFit.cover,
                  alignment: Alignment.center,
                  errorBuilder: (_, _, _) => const SizedBox.shrink(),
                ),
                const DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [
                        Color(0xFF102452),
                        Color(0xAA102452),
                        Colors.transparent,
                      ],
                      begin: Alignment.centerLeft,
                      end: Alignment.centerRight,
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: EdgeInsets.fromLTRB(
              18,
              18,
              compact ? 96 : 136,
              18,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.2),
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const NexoraBrandMark(size: 16, framed: false),
                      const SizedBox(width: 6),
                      Flexible(
                        child: Text(
                          'FLAGSHIP SCHOOL CLOUD ERP',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.outfit(
                            fontSize: 8.5,
                            fontWeight: FontWeight.w800,
                            letterSpacing: 0.9,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                Text(
                  'Next-Gen Operating System for Smart Schools.',
                  style: GoogleFonts.outfit(
                    fontSize: compact ? 20 : 24,
                    height: 1.12,
                    fontWeight: FontWeight.w900,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  'Built by NexoraLab Technologies to automate academics, finances, communication, and daily campus operations.',
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 11.5,
                    height: 1.45,
                    fontWeight: FontWeight.w500,
                    color: Colors.white.withValues(alpha: 0.9),
                  ),
                ),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: const [
                    _HeroPill('CBSE / ICSE'),
                    _HeroPill('WhatsApp & UPI'),
                    _HeroPill('Multi-Campus'),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOverviewCard(bool isDark) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF111C33) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(
          color: isDark ? const Color(0xFF22314F) : const Color(0xFFE3ECF8),
        ),
        boxShadow: isDark
            ? null
            : [
                BoxShadow(
                  color: const Color(0xFF0F2147).withValues(alpha: 0.05),
                  blurRadius: 18,
                  offset: const Offset(0, 6),
                ),
              ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const NexoraBrandMark(size: 32, borderRadius: 9),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Why Schools Choose Nexora',
                      style: GoogleFonts.outfit(
                        fontSize: 15.5,
                        fontWeight: FontWeight.w800,
                        color: appTextStrong,
                      ),
                    ),
                    Text(
                      'INNOVATE • BUILD • ELEVATE',
                      style: GoogleFonts.outfit(
                        fontSize: 9,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.0,
                        color: const Color(0xFF2563EB),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 11),
          Text(
            'Every student record, fee ledger, exam marksheet, timetable, and notice stays synchronized across web and mobile. Designed for effortless adoption by principals, teachers, parents, and administrators without complex training.',
            textAlign: TextAlign.justify,
            style: GoogleFonts.plusJakartaSans(
              fontSize: 12,
              height: 1.55,
              color: appTextMuted,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFeatureCarousel(bool isDark) {
    final textScale = MediaQuery.textScalerOf(context).scale(1.0).clamp(1.0, 1.35);
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 14),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF111C33) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(
          color: isDark ? const Color(0xFF22314F) : const Color(0xFFE3ECF8),
        ),
        boxShadow: isDark
            ? null
            : [
                BoxShadow(
                  color: const Color(0xFF0F2147).withValues(alpha: 0.05),
                  blurRadius: 18,
                  offset: const Offset(0, 6),
                ),
              ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                'PLATFORM HIGHLIGHTS',
                style: GoogleFonts.outfit(
                  fontSize: 10,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 1.0,
                  color: appTextMuted,
                ),
              ),
              const Spacer(),
              Text(
                '${_activeSlide + 1} / ${_slides.length}',
                style: GoogleFonts.outfit(
                  fontSize: 11,
                  fontWeight: FontWeight.w800,
                  color: _slides[_activeSlide].accent,
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 204 * textScale,
            child: PageView.builder(
              controller: _pageController,
              itemCount: _slides.length,
              onPageChanged: (index) => setState(() => _activeSlide = index),
              itemBuilder: (_, index) {
                final slide = _slides[index];
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          height: 40,
                          width: 40,
                          decoration: BoxDecoration(
                            color: slide.accent.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(slide.icon, color: slide.accent, size: 22),
                        ),
                        const SizedBox(width: 11),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                slide.badge,
                                style: GoogleFonts.outfit(
                                  fontSize: 9,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 0.9,
                                  color: slide.accent,
                                ),
                              ),
                              Text(
                                slide.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.outfit(
                                  fontSize: 15.5,
                                  fontWeight: FontWeight.w800,
                                  color: appTextStrong,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Expanded(
                      child: SingleChildScrollView(
                        physics: const ClampingScrollPhysics(),
                        child: Text(
                          slide.description,
                          textAlign: TextAlign.justify,
                          style: GoogleFonts.plusJakartaSans(
                            fontSize: 12,
                            height: 1.5,
                            color: appTextMuted,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: slide.tags
                          .map(
                            (tag) => Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 9,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: slide.accent.withValues(alpha: 0.09),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(
                                tag,
                                style: GoogleFonts.outfit(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: slide.accent,
                                ),
                              ),
                            ),
                          )
                          .toList(),
                    ),
                  ],
                );
              },
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(_slides.length, (index) {
              final active = index == _activeSlide;
              return GestureDetector(
                onTap: () => _pageController.animateToPage(
                  index,
                  duration: const Duration(milliseconds: 280),
                  curve: Curves.easeOutCubic,
                ),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  margin: const EdgeInsets.symmetric(horizontal: 4),
                  height: 7,
                  width: active ? 24 : 8,
                  decoration: BoxDecoration(
                    color: active
                        ? _slides[_activeSlide].accent
                        : appCardBorder,
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              );
            }),
          ),
        ],
      ),
    );
  }

  Widget _buildStatsStrip(bool isDark) {
    final items = const [
      ('6 Portals', 'Role-based views', Icons.groups_rounded, Color(0xFF2563EB)),
      ('Live Sync', 'Web + Mobile API', Icons.sync_rounded, Color(0xFF059669)),
      ('Cloud Safe', 'Encrypted JWT', Icons.shield_rounded, Color(0xFF7C3AED)),
    ];

    return LayoutBuilder(
      builder: (context, constraints) {
        final stack = constraints.maxWidth < 330;
        if (stack) {
          return Column(
            children: items
                .map(
                  (item) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: _statTile(item.$1, item.$2, item.$3, item.$4, isDark),
                  ),
                )
                .toList(),
          );
        }
        return Row(
          children: [
            for (var i = 0; i < items.length; i++) ...[
              Expanded(
                child: _statTile(
                  items[i].$1,
                  items[i].$2,
                  items[i].$3,
                  items[i].$4,
                  isDark,
                ),
              ),
              if (i < items.length - 1) const SizedBox(width: 9),
            ],
          ],
        );
      },
    );
  }

  Widget _statTile(
    String title,
    String subtitle,
    IconData icon,
    Color color,
    bool isDark,
  ) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF111C33) : Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isDark ? const Color(0xFF22314F) : const Color(0xFFE3ECF8),
        ),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 19),
          const SizedBox(height: 5),
          Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: GoogleFonts.outfit(
              fontSize: 12.5,
              fontWeight: FontWeight.w800,
              color: appTextStrong,
            ),
          ),
          Text(
            subtitle,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: GoogleFonts.plusJakartaSans(
              fontSize: 9.5,
              fontWeight: FontWeight.w600,
              color: appTextMuted,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomBar(double horizontalPad, bool isDark) {
    return Container(
      padding: EdgeInsets.fromLTRB(horizontalPad, 10, horizontalPad, 14),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0E172A) : Colors.white,
        border: Border(
          top: BorderSide(
            color: isDark ? const Color(0xFF1F2D49) : const Color(0xFFE3ECF8),
          ),
        ),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DecoratedBox(
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF1D4ED8), Color(0xFF0284C7)],
                begin: Alignment.centerLeft,
                end: Alignment.centerRight,
              ),
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFF1D4ED8).withValues(alpha: 0.28),
                  blurRadius: 16,
                  offset: const Offset(0, 6),
                ),
              ],
            ),
            child: Material(
              type: MaterialType.transparency,
              child: InkWell(
                onTap: widget.onContinue,
                borderRadius: BorderRadius.circular(16),
                child: SizedBox(
                  height: 52,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Flexible(
                          child: Text(
                            'Enter School Portal',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              fontSize: 14.5,
                              fontWeight: FontWeight.w800,
                              color: Colors.white,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        const Icon(
                          Icons.arrow_forward_rounded,
                          size: 18,
                          color: Colors.white,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 8),
          Center(
            child: Text(
              'NexoraLab Technologies • Flagship Education Platform',
              textAlign: TextAlign.center,
              style: GoogleFonts.plusJakartaSans(
                fontSize: 10,
                fontWeight: FontWeight.w600,
                color: appTextFaint,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroPill extends StatelessWidget {
  final String label;

  const _HeroPill(this.label);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: const Color(0xFF06B6D4).withValues(alpha: 0.18),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: const Color(0xFF67E8F9).withValues(alpha: 0.35),
        ),
      ),
      child: Text(
        label,
        style: GoogleFonts.outfit(
          fontSize: 9.5,
          fontWeight: FontWeight.w700,
          color: const Color(0xFFE0F2FE),
        ),
      ),
    );
  }
}
