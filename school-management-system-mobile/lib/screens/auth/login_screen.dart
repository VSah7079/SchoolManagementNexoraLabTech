import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../config/api_constants.dart';
import '../../config/palette.dart';
import '../../services/api_service.dart';
import '../../services/auth_service.dart';
import '../../widgets/nexora_brand.dart';
import 'server_config_modal.dart';

class LoginScreen extends StatefulWidget {
  final VoidCallback? onShowOverview;

  const LoginScreen({super.key, this.onShowOverview});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController(text: 'director@school.com');
  final _passwordController = TextEditingController(text: 'password123');
  bool _obscurePassword = true;
  bool _submitting = false;
  String? _errorText;

  void _selectDemoAccount(String email) {
    setState(() {
      _emailController.text = email;
      _passwordController.text = 'password123';
    });
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _openForgotPassword() async {
    final controller = TextEditingController(
      text: _emailController.text.trim(),
    );
    final email = await showDialog<String>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Reset school password'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Enter your institutional email address to receive password reset instructions.',
            ),
            const SizedBox(height: 12),
            TextField(
              controller: controller,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(
                labelText: 'Institutional email',
                prefixIcon: Icon(Icons.alternate_email_rounded),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              final value = controller.text.trim();
              if (value.isNotEmpty) Navigator.pop(dialogContext, value);
            },
            child: const Text('Send instructions'),
          ),
        ],
      ),
    );
    controller.dispose();
    if (email == null) return;
    try {
      await ApiService.post(
        ApiConstants.forgotPasswordPath,
        body: {'email': email.toLowerCase()},
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Reset instructions sent to $email.'),
          backgroundColor: const Color(0xFF059669),
        ),
      );
    } on ApiException catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error.message), backgroundColor: Colors.redAccent),
      );
    }
  }

  Future<void> _handleLogin() async {
    AuthService().clearError();
    setState(() {
      _submitting = true;
      _errorText = null;
    });
    try {
      final success = await AuthService().login(
        _emailController.text.trim(),
        _passwordController.text,
      );
      if (!mounted) return;
      if (!success) {
        final message =
            AuthService().errorMessage ?? 'Login failed. Please try again.';
        setState(() => _errorText = message);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(message), backgroundColor: Colors.redAccent),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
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
    final auth = AuthService();
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      backgroundColor: isDark
          ? const Color(0xFF091020)
          : const Color(0xFFF1F5FB),
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isWide = constraints.maxWidth >= 780;
            final pad = constraints.maxWidth < 360 ? 14.0 : 18.0;
            return Center(
              child: ConstrainedBox(
                constraints: BoxConstraints(maxWidth: isWide ? 960 : 500),
                child: SingleChildScrollView(
                  padding: EdgeInsets.fromLTRB(pad, 10, pad, 24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      _buildTopBrandBar(isDark),
                      const SizedBox(height: 16),
                      if (isWide)
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(flex: 10, child: _buildWelcomeBanner()),
                            const SizedBox(width: 18),
                            Expanded(
                              flex: 11,
                              child: _buildSignInCard(auth, isDark),
                            ),
                          ],
                        )
                      else ...[
                        _buildWelcomeBanner(),
                        const SizedBox(height: 16),
                        _buildSignInCard(auth, isDark),
                      ],
                      const SizedBox(height: 18),
                      Center(
                        child: NexoraPoweredBadge(
                          subtitle:
                              'Flagship School ERP • NexoraLab Technologies',
                        ),
                      ),
                      const SizedBox(height: 10),
                      Center(
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(
                              Icons.verified_user_rounded,
                              size: 13,
                              color: Color(0xFF059669),
                            ),
                            const SizedBox(width: 5),
                            Flexible(
                              child: Text(
                                'Encrypted Campus Cloud • Multi-Role Sync',
                                textAlign: TextAlign.center,
                                style: GoogleFonts.plusJakartaSans(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w600,
                                  color: appTextMuted,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 6),
                      Center(
                        child: InkWell(
                          onTap: _openServerConfig,
                          borderRadius: BorderRadius.circular(12),
                          child: Padding(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 3,
                            ),
                            child: Text(
                              'Server: ${ApiConstants.baseUrl}',
                              style: GoogleFonts.plusJakartaSans(
                                fontSize: 9.5,
                                color: appTextFaint,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildTopBrandBar(bool isDark) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF111C33) : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: isDark ? const Color(0xFF22314F) : const Color(0xFFE3ECF8),
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF0F2147).withValues(alpha: isDark ? 0.25 : 0.05),
            blurRadius: 14,
            offset: const Offset(0, 4),
          ),
        ],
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
          if (widget.onShowOverview != null) ...[
            IconButton(
              icon: const Icon(Icons.info_outline_rounded, size: 19),
              tooltip: 'Product Overview',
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
              onPressed: widget.onShowOverview,
            ),
            const SizedBox(width: 6),
          ] else ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF06B6D4), Color(0xFF2563EB)],
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                'SCHOOL ERP',
                style: GoogleFonts.outfit(
                  fontSize: 9,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.7,
                  color: Colors.white,
                ),
              ),
            ),
            const SizedBox(width: 6),
          ],
          IconButton(
            icon: const Icon(Icons.settings_ethernet_rounded, size: 20),
            tooltip: 'Server Connection Settings',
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
            onPressed: _openServerConfig,
          ),
        ],
      ),
    );
  }

  Widget _buildSignInCard(AuthService auth, bool isDark) {
    final busy = _submitting || auth.isLoading;
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF111C33) : Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: isDark ? const Color(0xFF22314F) : const Color(0xFFE3ECF8),
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(
              0xFF0F2147,
            ).withValues(alpha: isDark ? 0.35 : 0.07),
            blurRadius: 24,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Campus Sign In',
            style: GoogleFonts.outfit(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: appTextStrong,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Sign in with your institutional account to synchronize attendance, report cards, fee ledgers, and campus operations.',
            style: GoogleFonts.plusJakartaSans(
              fontSize: 12,
              height: 1.45,
              color: appTextMuted,
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Text(
                'DEMO PORTAL ROLES',
                style: GoogleFonts.outfit(
                  fontSize: 9.5,
                  fontWeight: FontWeight.w800,
                  color: const Color(0xFF2563EB),
                  letterSpacing: 1,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  'Tap a role to quick-fill',
                  textAlign: TextAlign.end,
                  style: GoogleFonts.outfit(
                    fontSize: 10,
                    color: appTextFaint,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 9),
          Wrap(
            spacing: 7,
            runSpacing: 7,
            children: [
              _buildRoleChip(
                'Director',
                'director@school.com',
                Icons.account_balance_rounded,
                const Color(0xFF2563EB),
              ),
              _buildRoleChip(
                'Principal',
                'principal@school.com',
                Icons.workspace_premium_rounded,
                const Color(0xFF4F46E5),
              ),
              _buildRoleChip(
                'Teacher',
                'teacher@school.com',
                Icons.school_rounded,
                const Color(0xFF059669),
              ),
              _buildRoleChip(
                'Student',
                'student@school.com',
                Icons.auto_stories_rounded,
                const Color(0xFF7C3AED),
              ),
              _buildRoleChip(
                'Parent',
                'parent@school.com',
                Icons.family_restroom_rounded,
                const Color(0xFFD97706),
              ),
              _buildRoleChip(
                'Super Admin',
                'superadmin@school.com',
                Icons.hub_rounded,
                const Color(0xFFDC2626),
              ),
            ],
          ),
          const SizedBox(height: 16),
          _buildFieldLabel('Institutional email'),
          const SizedBox(height: 6),
          TextField(
            controller: _emailController,
            keyboardType: TextInputType.emailAddress,
            decoration: InputDecoration(
              hintText: 'name@school.com',
              prefixIcon: const Icon(Icons.alternate_email_rounded, size: 20),
              suffixIcon: _emailController.text.isNotEmpty
                  ? IconButton(
                      icon: const Icon(Icons.clear, size: 18),
                      onPressed: () => setState(() => _emailController.clear()),
                    )
                  : null,
            ),
          ),
          const SizedBox(height: 13),
          _buildFieldLabel('Password'),
          const SizedBox(height: 6),
          TextField(
            controller: _passwordController,
            obscureText: _obscurePassword,
            decoration: InputDecoration(
              hintText: 'Enter your password',
              prefixIcon: const Icon(Icons.lock_outline_rounded, size: 20),
              suffixIcon: IconButton(
                icon: Icon(
                  _obscurePassword ? Icons.visibility_off : Icons.visibility,
                  size: 20,
                ),
                onPressed: () =>
                    setState(() => _obscurePassword = !_obscurePassword),
              ),
            ),
          ),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton(
              onPressed: _openForgotPassword,
              child: Text(
                'Forgot password?',
                style: GoogleFonts.outfit(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: const Color(0xFF2563EB),
                ),
              ),
            ),
          ),
          if ((_errorText ?? auth.errorMessage) != null) ...[
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(11),
              decoration: BoxDecoration(
                color: const Color(0xFFFEF2F2),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFFECACA)),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.error_outline_rounded,
                    size: 18,
                    color: Color(0xFFDC2626),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      (_errorText ?? auth.errorMessage)!,
                      style: GoogleFonts.outfit(
                        fontSize: 11.5,
                        height: 1.35,
                        color: const Color(0xFFB91C1C),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 14),
          DecoratedBox(
            decoration: BoxDecoration(
              gradient: busy
                  ? null
                  : const LinearGradient(
                      colors: [Color(0xFF1D4ED8), Color(0xFF0284C7)],
                      begin: Alignment.centerLeft,
                      end: Alignment.centerRight,
                    ),
              color: busy ? const Color(0xFF94A3B8) : null,
              borderRadius: BorderRadius.circular(15),
              boxShadow: busy
                  ? null
                  : [
                      BoxShadow(
                        color: const Color(0xFF1D4ED8).withValues(alpha: 0.28),
                        blurRadius: 14,
                        offset: const Offset(0, 6),
                      ),
                    ],
            ),
            child: Material(
              type: MaterialType.transparency,
              child: InkWell(
                onTap: busy ? null : _handleLogin,
                borderRadius: BorderRadius.circular(15),
                child: SizedBox(
                  height: 52,
                  child: Center(
                    child: busy
                        ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(
                              color: Colors.white,
                              strokeWidth: 2,
                            ),
                          )
                        : Row(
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
        ],
      ),
    );
  }

  Widget _buildWelcomeBanner() {
    return Container(
      constraints: const BoxConstraints(minHeight: 192),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [
            Color(0xFF070D1D),
            Color(0xFF102452),
            Color(0xFF1E3A8A),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: const Color(0xFF38BDF8).withValues(alpha: 0.26),
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF0B1C3D).withValues(alpha: 0.24),
            blurRadius: 20,
            offset: const Offset(0, 10),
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
            width: 146,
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
                        Color(0x99102452),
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
            padding: const EdgeInsets.fromLTRB(16, 16, 108, 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 9,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.11),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.18),
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const NexoraBrandMark(size: 15, framed: false),
                      const SizedBox(width: 6),
                      Flexible(
                        child: Text(
                          'NEXORA SCHOOL CLOUD',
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
                const SizedBox(height: 12),
                Text(
                  'Smart Campus.\nZero Paperwork.',
                  style: GoogleFonts.outfit(
                    fontSize: 22,
                    height: 1.1,
                    fontWeight: FontWeight.w900,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'Unified ERP for CBSE & ICSE schools — attendance, UPI fees, exams, and parent sync.',
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 11.5,
                    height: 1.42,
                    color: Colors.white.withValues(alpha: 0.9),
                  ),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    _bannerFeatureChip('Attendance'),
                    _bannerFeatureChip('UPI Fees'),
                    _bannerFeatureChip('Report Cards'),
                    _bannerFeatureChip('Live Bus'),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _bannerFeatureChip(String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3.5),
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
          fontSize: 9,
          fontWeight: FontWeight.w700,
          color: const Color(0xFFE0F2FE),
        ),
      ),
    );
  }

  Widget _buildFieldLabel(String label) {
    return Text(
      label,
      style: GoogleFonts.outfit(
        fontSize: 12,
        fontWeight: FontWeight.w700,
        color: appTextStrong,
      ),
    );
  }

  Widget _buildRoleChip(String role, String email, IconData icon, Color color) {
    final isSelected = _emailController.text == email;
    return InkWell(
      onTap: () => _selectDemoAccount(email),
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
        decoration: BoxDecoration(
          color: isSelected ? color.withValues(alpha: 0.14) : appSurface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? color.withValues(alpha: 0.65) : appCardBorder,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 14,
              color: isSelected ? color : appTextMuted,
            ),
            const SizedBox(width: 5),
            Text(
              role,
              style: GoogleFonts.outfit(
                fontSize: 11,
                fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                color: isSelected ? color : appTextStrong,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
