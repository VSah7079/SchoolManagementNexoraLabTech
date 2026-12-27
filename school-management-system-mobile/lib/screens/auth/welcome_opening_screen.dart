import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/palette.dart';
import '../../config/theme_controller.dart';
import '../../widgets/nexora_brand.dart';
import 'server_config_modal.dart';

class _ShowcaseStory {
  final String eyebrow;
  final String headline;
  final String accentWord;
  final String body;
  final Color accent;
  final List<String> pills;

  const _ShowcaseStory({
    required this.eyebrow,
    required this.headline,
    required this.accentWord,
    required this.body,
    required this.accent,
    required this.pills,
  });
}

/// Sleek editorial full-screen onboarding showcase for Nexora School Cloud.
class WelcomeOpeningScreen extends StatefulWidget {
  final VoidCallback onContinue;

  const WelcomeOpeningScreen({super.key, required this.onContinue});

  @override
  State<WelcomeOpeningScreen> createState() => _WelcomeOpeningScreenState();
}

class _WelcomeOpeningScreenState extends State<WelcomeOpeningScreen>
    with SingleTickerProviderStateMixin {
  final PageController _pageController = PageController();
  late final AnimationController _introController;
  late final Animation<double> _fadeAnim;
  int _activeIndex = 0;

  static const List<_ShowcaseStory> _stories = [
    _ShowcaseStory(
      eyebrow: 'NEXORA CLOUD ERP • EDITION 2.6',
      headline: 'Every Classroom,\nOne Command Center.',
      accentWord: 'One Command Center.',
      body:
          'Unite attendance registers, CBSE/ICSE report cards, UPI fee receipts, smart gate QR, and parent messaging in one synchronized campus OS.',
      accent: Color(0xFF38BDF8),
      pills: ['6 Role Portals', 'Real-Time Sync', 'Smart Gate QR'],
    ),
    _ShowcaseStory(
      eyebrow: 'CLASSROOM & ACADEMICS',
      headline: 'Attendance to Grades\nin Seconds.',
      accentWord: 'in Seconds.',
      body:
          'Teachers mark assigned class registers effortlessly while principals track at-risk insights, leave approvals, and 1-tap official PDF report cards.',
      accent: Color(0xFF34D399),
      pills: ['Class Registers', '1-Tap Report PDF', 'QR Certificates'],
    ),
    _ShowcaseStory(
      eyebrow: 'FINANCE & PARENT SYNC',
      headline: 'Instant UPI Receipts\n& Live Bus ETA.',
      accentWord: '& Live Bus ETA.',
      body:
          'Eliminate fee queues with digital UPI checkouts, automated defaulter reminders, instant verified receipts, and live transport route tracking.',
      accent: Color(0xFFA78BFA),
      pills: ['UPI Fee Ledger', 'WhatsApp Alerts', 'Live Bus Status'],
    ),
  ];

  @override
  void initState() {
    super.initState();
    _introController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 450),
    );
    _fadeAnim = CurvedAnimation(
      parent: _introController,
      curve: Curves.easeOut,
    );
    _introController.forward();
  }

  @override
  void dispose() {
    _introController.dispose();
    _pageController.dispose();
    super.dispose();
  }

  void _openServerConfig() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
      ),
      builder: (_) => const ServerConfigModal(),
    );
  }

  void _nextOrContinue() {
    if (_activeIndex < _stories.length - 1) {
      _pageController.animateToPage(
        _activeIndex + 1,
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeOutCubic,
      );
    } else {
      widget.onContinue();
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final activeStory = _stories[_activeIndex];

    return Scaffold(
      backgroundColor: const Color(0xFF040916),
      body: Stack(
        children: [
          Positioned.fill(
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    const Color(0xFF040916),
                    const Color(0xFF0B1938),
                    activeStory.accent.withValues(alpha: 0.24),
                    const Color(0xFF050B18),
                  ],
                  stops: const [0.0, 0.35, 0.72, 1.0],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
            ),
          ),
          Positioned(
            top: -110,
            right: -60,
            child: IgnorePointer(
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 350),
                width: 300,
                height: 300,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: RadialGradient(
                    colors: [
                      activeStory.accent.withValues(alpha: 0.28),
                      Colors.transparent,
                    ],
                  ),
                ),
              ),
            ),
          ),
          SafeArea(
            child: FadeTransition(
              opacity: _fadeAnim,
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final isWide = constraints.maxWidth >= 820;
                  final compact = constraints.maxWidth < 360;
                  final horizontalPad = compact ? 14.0 : 20.0;

                  if (isWide) {
                    return Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 1100),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 24,
                            vertical: 16,
                          ),
                          child: Column(
                            children: [
                              _buildTopBar(isDark, compact),
                              const SizedBox(height: 18),
                              Expanded(
                                child: Row(
                                  children: [
                                    Expanded(
                                      flex: 11,
                                      child: _buildStoryPageView(
                                        compact: false,
                                        isWide: true,
                                      ),
                                    ),
                                    const SizedBox(width: 28),
                                    Expanded(
                                      flex: 9,
                                      child: Center(
                                        child: SingleChildScrollView(
                                          child: _buildBottomSheetCard(
                                            isDark: isDark,
                                            compact: false,
                                            standalone: true,
                                          ),
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  }

                  return Column(
                    children: [
                      Padding(
                        padding: EdgeInsets.fromLTRB(
                          horizontalPad,
                          8,
                          horizontalPad,
                          4,
                        ),
                        child: _buildTopBar(isDark, compact),
                      ),
                      Expanded(
                        child: _buildStoryPageView(
                          compact: compact,
                          isWide: false,
                        ),
                      ),
                      _buildBottomSheetCard(
                        isDark: isDark,
                        compact: compact,
                        standalone: false,
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTopBar(bool isDark, bool compact) {
    return Row(
      children: [
        Expanded(
          child: Align(
            alignment: Alignment.centerLeft,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              alignment: Alignment.centerLeft,
              child: NexoraBrandLogo(
                height: compact ? 34 : 38,
                onDark: true,
              ),
            ),
          ),
        ),
        _glassIconBtn(
          icon: isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
          tooltip: isDark ? 'Switch to light mode' : 'Switch to dark mode',
          color: isDark ? const Color(0xFFFCD34D) : const Color(0xFFE2E8F0),
          onPressed: () => ThemeController.instance.toggle(),
        ),
        const SizedBox(width: 6),
        _glassIconBtn(
          icon: Icons.settings_ethernet_rounded,
          tooltip: 'Server Connection Settings',
          color: const Color(0xFF93C5FD),
          onPressed: _openServerConfig,
        ),
        const SizedBox(width: 6),
        TextButton(
          onPressed: widget.onContinue,
          style: TextButton.styleFrom(
            foregroundColor: Colors.white,
            backgroundColor: Colors.white.withValues(alpha: 0.12),
            padding: EdgeInsets.symmetric(
              horizontal: compact ? 10 : 14,
              vertical: 8,
            ),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(999),
              side: BorderSide(color: Colors.white.withValues(alpha: 0.18)),
            ),
          ),
          child: Text(
            'Skip',
            style: GoogleFonts.outfit(
              fontSize: 12,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
      ],
    );
  }

  Widget _glassIconBtn({
    required IconData icon,
    required String tooltip,
    required Color color,
    required VoidCallback onPressed,
  }) {
    return IconButton(
      onPressed: onPressed,
      tooltip: tooltip,
      icon: Icon(icon, size: 18, color: color),
      style: IconButton.styleFrom(
        backgroundColor: Colors.white.withValues(alpha: 0.1),
        minimumSize: const Size(36, 36),
        padding: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(11),
          side: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
        ),
      ),
    );
  }

  Widget _buildStoryPageView({required bool compact, required bool isWide}) {
    return PageView.builder(
      controller: _pageController,
      itemCount: _stories.length,
      onPageChanged: (index) => setState(() => _activeIndex = index),
      itemBuilder: (context, index) {
        final story = _stories[index];
        return LayoutBuilder(
          builder: (context, box) {
            return SingleChildScrollView(
              padding: EdgeInsets.symmetric(
                horizontal: compact ? 16 : 22,
                vertical: 8,
              ),
              child: ConstrainedBox(
                constraints: BoxConstraints(
                  minHeight: (box.maxHeight - 16).clamp(0, double.infinity),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: _buildVisualStage(
                        index: index,
                        accent: story.accent,
                        compact: compact,
                        maxWidth: box.maxWidth,
                      ),
                    ),
                    SizedBox(height: isWide ? 24 : (compact ? 14 : 20)),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: story.accent.withValues(alpha: 0.16),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(
                          color: story.accent.withValues(alpha: 0.35),
                        ),
                      ),
                      child: Text(
                        story.eyebrow,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.outfit(
                          color: story.accent,
                          fontSize: 9.5,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 1.0,
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      story.headline,
                      style: GoogleFonts.outfit(
                        color: Colors.white,
                        fontSize: isWide ? 34 : (compact ? 24 : 29),
                        height: 1.08,
                        fontWeight: FontWeight.w900,
                        letterSpacing: -0.5,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      story.body,
                      style: GoogleFonts.plusJakartaSans(
                        color: Colors.white.withValues(alpha: 0.8),
                        fontSize: compact ? 12 : 13,
                        height: 1.5,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 14),
                    Wrap(
                      spacing: 7,
                      runSpacing: 7,
                      children: story.pills
                          .map(
                            (pill) => Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 5,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.white.withValues(alpha: 0.08),
                                borderRadius: BorderRadius.circular(999),
                                border: Border.all(
                                  color: Colors.white.withValues(alpha: 0.14),
                                ),
                              ),
                              child: Text(
                                pill,
                                style: GoogleFonts.outfit(
                                  color: Colors.white.withValues(alpha: 0.92),
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          )
                          .toList(),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildVisualStage({
    required int index,
    required Color accent,
    required bool compact,
    required double maxWidth,
  }) {
    final stageHeight = compact ? 150.0 : 190.0;
    final cardWidth = (maxWidth - 32).clamp(220.0, 360.0);

    if (index == 0) {
      return SizedBox(
        width: cardWidth,
        height: stageHeight,
        child: Stack(
          alignment: Alignment.center,
          children: [
            Container(
              width: cardWidth,
              height: stageHeight,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: accent.withValues(alpha: 0.35)),
                boxShadow: [
                  BoxShadow(
                    color: accent.withValues(alpha: 0.25),
                    blurRadius: 28,
                    offset: const Offset(0, 10),
                  ),
                ],
              ),
              clipBehavior: Clip.antiAlias,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.asset(
                    'assets/images/school_teacher.jpg',
                    fit: BoxFit.cover,
                    alignment: Alignment.topCenter,
                    errorBuilder: (_, _, _) => Container(
                      color: const Color(0xFF0E204A),
                    ),
                  ),
                  const DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          Color(0x22040916),
                          Color(0xCC040916),
                        ],
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Positioned(
              left: 12,
              right: 12,
              bottom: 12,
              child: Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 9,
                ),
                decoration: BoxDecoration(
                  color: const Color(0xFF07122B).withValues(alpha: 0.85),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: Colors.white.withValues(alpha: 0.16),
                  ),
                ),
                child: Row(
                  children: [
                    const NexoraBrandMark(size: 26, borderRadius: 8),
                    const SizedBox(width: 9),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Live Campus Sync',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Web Portal & Mobile App Connected',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.plusJakartaSans(
                              color: Colors.white.withValues(alpha: 0.72),
                              fontSize: 9.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFF10B981).withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        'ACTIVE',
                        style: GoogleFonts.outfit(
                          color: const Color(0xFF34D399),
                          fontSize: 9,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      );
    }

    if (index == 1) {
      return Container(
        width: cardWidth,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            colors: [Color(0xFF0E2046), Color(0xFF09132A)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(26),
          border: Border.all(color: accent.withValues(alpha: 0.36)),
          boxShadow: [
            BoxShadow(
              color: accent.withValues(alpha: 0.2),
              blurRadius: 24,
              offset: const Offset(0, 10),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: accent.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(11),
                  ),
                  child: Icon(Icons.fact_check_rounded, color: accent, size: 19),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    'Class 8-A Register & Reports',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.outfit(
                      color: Colors.white,
                      fontSize: 13.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: _stageStatBox('96.4%', 'Attendance', accent),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _stageStatBox(
                    'CBSE / ICSE',
                    'PDF Cards',
                    const Color(0xFF38BDF8),
                  ),
                ),
              ],
            ),
          ],
        ),
      );
    }

    return Container(
      width: cardWidth,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF17184B), Color(0xFF0A122E)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(26),
        border: Border.all(color: accent.withValues(alpha: 0.36)),
        boxShadow: [
          BoxShadow(
            color: accent.withValues(alpha: 0.2),
            blurRadius: 24,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: accent.withValues(alpha: 0.16),
                  borderRadius: BorderRadius.circular(11),
                ),
                child: Icon(
                  Icons.directions_bus_rounded,
                  color: accent,
                  size: 19,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Parent Wallet & Route Sync',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.outfit(
                    color: Colors.white,
                    fontSize: 13.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _stageStatBox(
                  '₹ Instant',
                  'UPI Receipts',
                  const Color(0xFF34D399),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _stageStatBox('Route #04', 'On Time ETA', accent),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _stageStatBox(String value, String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.06),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: GoogleFonts.outfit(
              color: color,
              fontSize: 14,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: GoogleFonts.plusJakartaSans(
              color: Colors.white.withValues(alpha: 0.72),
              fontSize: 10,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomSheetCard({
    required bool isDark,
    required bool compact,
    required bool standalone,
  }) {
    final activeStory = _stories[_activeIndex];
    final isLast = _activeIndex == _stories.length - 1;
    final bgColor = isDark ? const Color(0xFF0D172E) : Colors.white;
    final borderColor = isDark
        ? const Color(0xFF1F3054)
        : const Color(0xFFDCE6F4);

    return Container(
      padding: EdgeInsets.fromLTRB(
        compact ? 14 : 20,
        compact ? 14 : 18,
        compact ? 14 : 20,
        compact ? 14 : 18,
      ),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: standalone
            ? BorderRadius.circular(28)
            : const BorderRadius.vertical(top: Radius.circular(28)),
        border: Border.all(color: borderColor),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.25),
            blurRadius: 28,
            offset: const Offset(0, -6),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: List.generate(_stories.length, (index) {
                  final active = index == _activeIndex;
                  return GestureDetector(
                    onTap: () => _pageController.animateToPage(
                      index,
                      duration: const Duration(milliseconds: 260),
                      curve: Curves.easeOutCubic,
                    ),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 220),
                      margin: const EdgeInsets.only(right: 6),
                      height: 7,
                      width: active ? 26 : 7,
                      decoration: BoxDecoration(
                        color: active ? const Color(0xFF2563EB) : appCardBorder,
                        borderRadius: BorderRadius.circular(999),
                      ),
                    ),
                  );
                }),
              ),
              const Spacer(),
              Text(
                '${_activeIndex + 1} of ${_stories.length}',
                style: GoogleFonts.outfit(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: appTextMuted,
                ),
              ),
            ],
          ),
          if (standalone) ...[
            const SizedBox(height: 16),
            Text(
              'Built for Entire School Ecosystems',
              style: GoogleFonts.outfit(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: appTextStrong,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              'Role-dedicated workspaces for Directors, Principals, Teachers, Students, Parents, and Super Admins.',
              style: GoogleFonts.plusJakartaSans(
                fontSize: 12.5,
                height: 1.45,
                color: appTextMuted,
              ),
            ),
          ],
          const SizedBox(height: 14),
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
                  color: const Color(0xFF1D4ED8).withValues(alpha: 0.3),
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
                        const NexoraBrandMark(size: 24, framed: false),
                        const SizedBox(width: 10),
                        Flexible(
                          child: Text(
                            'Enter School Portal',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              fontSize: 15,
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
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: Text(
                  'NexoraLab Technologies',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w600,
                    color: appTextFaint,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              if (!isLast)
                TextButton(
                  onPressed: _nextOrContinue,
                  style: TextButton.styleFrom(
                    visualDensity: VisualDensity.compact,
                    foregroundColor: activeStory.accent == const Color(0xFF38BDF8)
                        ? const Color(0xFF2563EB)
                        : activeStory.accent,
                  ),
                  child: Text(
                    'Next highlight →',
                    style: GoogleFonts.outfit(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                )
              else
                Text(
                  'CBSE • ICSE • Cloud ERP',
                  style: GoogleFonts.outfit(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w700,
                    color: const Color(0xFF2563EB),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}
