import 'package:flutter/material.dart';

import 'config/api_constants.dart';
import 'config/app_theme.dart';
import 'config/theme_controller.dart';
import 'screens/app_router.dart';
import 'screens/auth/login_screen.dart';
import 'services/auth_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiConstants.init();
  await ThemeController.instance.init();
  final auth = AuthService();
  await auth.init();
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
        builder: (context, child) {
          final width = MediaQuery.sizeOf(context).width;
          if (width <= 640 || child == null) {
            return child ?? const SizedBox.shrink();
          }
          return ColoredBox(
            color: Theme.of(context).scaffoldBackgroundColor,
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 560),
                child: child,
              ),
            ),
          );
        },
        home: const MainAuthRouter(),
      ),
    );
  }
}

class MainAuthRouter extends StatelessWidget {
  const MainAuthRouter({super.key});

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
          return const Scaffold(
            body: Center(
              child: CircularProgressIndicator(color: Color(0xFF2563EB)),
            ),
          );
        }

        if (user == null) {
          return const LoginScreen();
        }

        return AppRouter.homeFor(user);
      },
    );
  }
}
