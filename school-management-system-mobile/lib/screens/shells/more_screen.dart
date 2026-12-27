import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../config/role_style.dart';
import '../../config/theme_controller.dart';
import '../../models/user_model.dart';
import '../../services/auth_service.dart';
import '../../utils/json_utils.dart';
import '../../widgets/app_shell.dart';
import '../../widgets/dashboard_kit.dart';
import '../../widgets/nexora_brand.dart';
import '../global_search_screen.dart';
import '../school_branding_screen.dart';

class MoreScreen extends StatelessWidget {
  final UserModel user;
  final RoleStyle role;
  final List<ShellModule> modules;

  const MoreScreen({
    super.key,
    required this.user,
    required this.role,
    required this.modules,
  });

  Future<void> _openModule(BuildContext context, ShellModule module) {
    return Navigator.of(
      context,
    ).push(MaterialPageRoute<void>(builder: module.builder));
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: AuthService(),
      builder: (context, _) {
        final activeUser = AuthService().currentUser ?? user;
        final schoolName =
            activeUser.schoolName?.trim().isNotEmpty == true
                ? activeUser.schoolName!.trim()
                : 'School Campus';
        final schoolAddress = activeUser.formattedSchoolAddress;
        final brandAccent = activeUser.schoolThemeColor?.isNotEmpty == true
            ? parseBrandColor(activeUser.schoolThemeColor, fallback: role.color)
            : role.color;

        return Scaffold(
          backgroundColor: Colors.transparent,
          body: ListView(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
            children: [
              AppCard(
                child: Row(
                  children: [
                    CircleAvatar(
                      radius: 26,
                      backgroundColor: role.color.withValues(alpha: 0.12),
                      child: Text(
                        initialOf(activeUser.name),
                        style: GoogleFonts.outfit(
                          color: role.color,
                          fontSize: 20,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    const SizedBox(width: 13),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            activeUser.name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              color: appTextStrong,
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            activeUser.email,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              color: appTextMuted,
                              fontSize: 11,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 9,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              color: role.color.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              role.label.toUpperCase(),
                              style: GoogleFonts.outfit(
                                color: role.color,
                                fontSize: 9,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 0.6,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              AppCard(
                padding: const EdgeInsets.all(14),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SchoolBrandLogo(
                      logoUrl: activeUser.schoolLogo,
                      schoolName: schoolName,
                      size: 46,
                      accentColor: brandAccent,
                      borderRadius: 12,
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            schoolName,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.outfit(
                              color: appTextStrong,
                              fontSize: 14.5,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          if (schoolAddress.isNotEmpty) ...[
                            const SizedBox(height: 3),
                            Text(
                              schoolAddress,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: GoogleFonts.plusJakartaSans(
                                color: appTextMuted,
                                fontSize: 11,
                                height: 1.3,
                              ),
                            ),
                          ],
                          if ((activeUser.schoolPhone ?? '').isNotEmpty ||
                              (activeUser.affiliationNo ?? '').isNotEmpty) ...[
                            const SizedBox(height: 3),
                            Text(
                              [
                                if ((activeUser.schoolPhone ?? '').isNotEmpty)
                                  activeUser.schoolPhone!,
                                if ((activeUser.affiliationNo ?? '').isNotEmpty)
                                  'Aff. ${activeUser.affiliationNo!}',
                              ].join(' • '),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: GoogleFonts.outfit(
                                color: appTextFaint,
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                    if (activeUser.isDirector)
                      IconButton(
                        tooltip: 'School branding & profile',
                        onPressed: () => Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => const SchoolBrandingScreen(),
                          ),
                        ),
                        icon: Icon(Icons.edit_outlined, color: brandAccent),
                      ),
                  ],
                ),
              ),
          const SizedBox(height: 20),
          const AppSectionHeading(
            title: 'School modules',
            subtitle: 'Everything available for your role',
          ),
          const SizedBox(height: 10),
          ...modules.map(
            (module) => Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: AppCard(
                padding: EdgeInsets.zero,
                child: Material(
                  type: MaterialType.transparency,
                  child: ListTile(
                    leading: CircleAvatar(
                      radius: 19,
                      backgroundColor: role.color.withValues(alpha: 0.1),
                      child: Icon(module.icon, color: role.color, size: 19),
                    ),
                    title: Text(
                      module.label,
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    subtitle: Text(
                      module.subtitle,
                      style: GoogleFonts.outfit(
                        color: appTextMuted,
                        fontSize: 11,
                      ),
                    ),
                    trailing: const Icon(Icons.chevron_right_rounded),
                    onTap: () => _openModule(context, module),
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 18),
          const AppSectionHeading(
            title: 'Preferences',
            subtitle: 'Personalise your portal',
          ),
          const SizedBox(height: 10),
          AppCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                Material(
                  type: MaterialType.transparency,
                  child: SwitchListTile(
                    value: ThemeController.instance.isDark,
                    onChanged: (_) => ThemeController.instance.toggle(),
                    secondary: CircleAvatar(
                      radius: 19,
                      backgroundColor: const Color(
                        0xFF2563EB,
                      ).withValues(alpha: 0.1),
                      child: const Icon(
                        Icons.dark_mode_outlined,
                        color: Color(0xFF2563EB),
                        size: 19,
                      ),
                    ),
                    title: Text(
                      'Dark mode',
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    subtitle: Text(
                      ThemeController.instance.isDark
                          ? 'Dark theme is on'
                          : 'Switch to a low-light theme',
                      style: GoogleFonts.outfit(
                        color: appTextMuted,
                        fontSize: 11,
                      ),
                    ),
                  ),
                ),
                const Divider(height: 1),
                Material(
                  type: MaterialType.transparency,
                  child: ListTile(
                    leading: CircleAvatar(
                      radius: 19,
                      backgroundColor: const Color(
                        0xFF7C3AED,
                      ).withValues(alpha: 0.1),
                      child: const Icon(
                        Icons.search_rounded,
                        color: Color(0xFF7C3AED),
                        size: 19,
                      ),
                    ),
                    title: Text(
                      'Search everything',
                      style: GoogleFonts.outfit(
                        color: appTextStrong,
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    subtitle: Text(
                      'Students, teachers, notices and modules',
                      style: GoogleFonts.outfit(
                        color: appTextMuted,
                        fontSize: 11,
                      ),
                    ),
                    trailing: const Icon(Icons.chevron_right_rounded),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => const GlobalSearchScreen(),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          AppCard(
            padding: EdgeInsets.zero,
            child: Material(
              type: MaterialType.transparency,
              child: ListTile(
                leading: const CircleAvatar(
                  radius: 19,
                  backgroundColor: Color(0xFFFEF2F2),
                  child: Icon(
                    Icons.logout_rounded,
                    color: Color(0xFFEF4444),
                    size: 19,
                  ),
                ),
                title: Text(
                  'Sign out',
                  style: GoogleFonts.outfit(
                    color: const Color(0xFFB91C1C),
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                subtitle: Text(
                  'End this session on the device',
                  style: GoogleFonts.outfit(color: appTextMuted, fontSize: 11),
                ),
                onTap: () => AuthService().logout(),
              ),
            ),
          ),
          const SizedBox(height: 20),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: appSurface,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: appCardBorder),
            ),
            child: Column(
              children: [
                const FittedBox(
                  fit: BoxFit.scaleDown,
                  child: NexoraBrandLogo(height: 36),
                ),
                const SizedBox(height: 10),
                Text(
                  'Flagship Cloud School ERP • v1.0.0',
                  style: GoogleFonts.outfit(
                    color: appTextStrong,
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  'Engineered by NexoraLab Technologies to deliver admissions, attendance, digital report cards, UPI fee management, and live parent sync in one unified cloud platform.',
                  textAlign: TextAlign.justify,
                  style: GoogleFonts.plusJakartaSans(
                    color: appTextMuted,
                    fontSize: 11,
                    height: 1.5,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
      },
    );
  }
}
