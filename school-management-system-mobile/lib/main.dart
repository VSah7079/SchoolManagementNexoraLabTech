import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import 'config/api_constants.dart';
import 'config/app_theme.dart';
import 'config/theme_controller.dart';
import 'screens/app_router.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/welcome_opening_screen.dart';
import 'services/auth_service.dart';
import 'widgets/nexora_brand.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await ApiConstants.init();
  } catch (e) {
    debugPrint('ApiConstants init skipped: $e');
  }
  try {
    await ThemeController.instance.init();
  } catch (e) {
    debugPrint('ThemeController init skipped: $e');
  }
  final auth = AuthService();
  try {
    await auth.init();
  } catch (e) {
    debugPrint('AuthService init skipped: $e');
  }
  runApp(const SchoolApp());
}

class SchoolApp extends StatelessWidget {
  const SchoolApp({super.key});

  @override
  Widget build(BuildContext context) {
    final themeController = ThemeController.instance;
    return ListenableBuilder(
      listenable: themeController,
      builder: (context, _) => MaterialApp(
        navigatorKey: AuthService.navigatorKey,
        title: 'Nexora School Platform',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        darkTheme: AppTheme.darkTheme,
        themeMode: themeController.mode,
        home: const MainAuthRouter(),
      ),
    );
  }
}

class MainAuthRouter extends StatefulWidget {
  const MainAuthRouter({super.key});

  @override
  State<MainAuthRouter> createState() => _MainAuthRouterState();
}

class _MainAuthRouterState extends State<MainAuthRouter> {
  bool _showOpening = true;

  @override
  Widget build(BuildContext context) {
    // Rebuild the whole shell when the theme flips so every screen re-reads
    // the adaptive palette.
    final _ = Theme.of(context).brightness;

    return ListenableBuilder(
      listenable: AuthService(),
      builder: (context, _) {
        final auth = AuthService();
        final user = auth.currentUser;

        if (auth.isLoading) {
          return Scaffold(
            body: Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Color(0xFF070D1D),
                    Color(0xFF0F2147),
                    Color(0xFF13275C),
                  ],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const NexoraBrandLogo(height: 54, onDark: true),
                    const SizedBox(height: 16),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 5,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.09),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: const Color(0xFF06B6D4).withValues(alpha: 0.35),
                        ),
                      ),
                      child: Text(
                        'SCHOOL CLOUD ERP • EDITION 2026',
                        style: GoogleFonts.outfit(
                          color: const Color(0xFFA5F3FC),
                          fontSize: 10,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 1.1,
                        ),
                      ),
                    ),
                    const SizedBox(height: 28),
                    const SizedBox(
                      height: 24,
                      width: 24,
                      child: CircularProgressIndicator(
                        strokeWidth: 2.5,
                        color: Color(0xFF06B6D4),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        }

        if (user == null) {
          if (_showOpening) {
            return WelcomeOpeningScreen(
              onContinue: () => setState(() => _showOpening = false),
            );
          }
          return LoginScreen(
            onShowOverview: () => setState(() => _showOpening = true),
          );
        }

        return AppRouter.homeFor(user);
      },
    );
  }
}
