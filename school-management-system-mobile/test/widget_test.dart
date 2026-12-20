import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:school_management_system_mobile/main.dart';
import 'package:school_management_system_mobile/config/api_constants.dart';
import 'package:school_management_system_mobile/config/role_style.dart';
import 'package:school_management_system_mobile/models/user_model.dart';
import 'package:school_management_system_mobile/screens/auth/welcome_opening_screen.dart';
import 'package:school_management_system_mobile/services/auth_service.dart';
import 'package:school_management_system_mobile/widgets/app_shell.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const SchoolApp());
    expect(find.byType(SchoolApp), findsOneWidget);
  });

  testWidgets('WelcomeOpeningScreen renders cleanly on phone and tablet', (
    tester,
  ) async {
    var continued = false;
    await tester.binding.setSurfaceSize(const Size(340, 720));
    await tester.pumpWidget(
      MaterialApp(
        home: WelcomeOpeningScreen(onContinue: () => continued = true),
      ),
    );
    expect(find.text('Why Schools Choose Nexora'), findsOneWidget);

    await tester.binding.setSurfaceSize(const Size(860, 900));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Enter School Portal'));
    await tester.pump();
    expect(continued, isTrue);

    await tester.binding.setSurfaceSize(null);
  });

  testWidgets('AppShell mounts tabs on first visit and retains them', (
    tester,
  ) async {
    var homeMounts = 0;
    var deferredMounts = 0;
    final user = UserModel(
      id: 'user-id',
      name: 'Test User',
      email: 'test@example.com',
      role: 'DIRECTOR',
      token: 'test-token',
    );

    await tester.pumpWidget(
      MaterialApp(
        home: AppShell(
          user: user,
          role: RoleStyle.of(user),
          tabs: [
            ShellTab(
              label: 'Home',
              icon: Icons.home,
              child: _MountCounter(onMount: () => homeMounts++),
            ),
            ShellTab(
              label: 'Deferred',
              icon: Icons.school,
              child: _MountCounter(onMount: () => deferredMounts++),
            ),
          ],
          modules: const [],
        ),
      ),
    );

    expect(homeMounts, 1);
    expect(deferredMounts, 0);

    await tester.tap(find.text('Deferred'));
    await tester.pumpAndSettle();
    expect(deferredMounts, 1);

    await tester.tap(find.text('Home'));
    await tester.pumpAndSettle();
    expect(deferredMounts, 1);
  });

  test('does not sign in as a demo user without a cached session', () async {
    SharedPreferences.setMockInitialValues({});
    await AuthService().init();

    expect(AuthService().currentUser, isNull);
  });

  test('uses the configured API URL when no custom URL is saved', () async {
    SharedPreferences.setMockInitialValues({});
    await ApiConstants.init();

    const buildTimeUrl = String.fromEnvironment('API_BASE_URL');
    final expectedUrl = buildTimeUrl.isEmpty
        ? ApiConstants.defaultEmulatorUrl
        : buildTimeUrl;
    final preferences = await SharedPreferences.getInstance();

    expect(ApiConstants.baseUrl, expectedUrl);
    if (buildTimeUrl.isNotEmpty) {
      expect(preferences.getString(ApiConstants.keyCustomBaseUrl), expectedUrl);
    }
  });

  test('isTokenExpired detects expired and valid JWT payloads', () {
    String makeJwt(int expSeconds) {
      final header = base64Url.encode(utf8.encode('{"alg":"HS256","typ":"JWT"}'));
      final payload = base64Url.encode(utf8.encode('{"id":"123","exp":$expSeconds}'));
      return '$header.$payload.signature';
    }

    final pastExp = (DateTime.now().millisecondsSinceEpoch ~/ 1000) - 3600;
    final futureExp = (DateTime.now().millisecondsSinceEpoch ~/ 1000) + 3600;

    expect(AuthService.isTokenExpired(makeJwt(pastExp)), isTrue);
    expect(AuthService.isTokenExpired(makeJwt(futureExp)), isFalse);
    expect(AuthService.isTokenExpired('header.invalid_base64.sig'), isTrue);
  });
}

class _MountCounter extends StatefulWidget {
  final VoidCallback onMount;

  const _MountCounter({required this.onMount});

  @override
  State<_MountCounter> createState() => _MountCounterState();
}

class _MountCounterState extends State<_MountCounter> {
  @override
  void initState() {
    super.initState();
    widget.onMount();
  }

  @override
  Widget build(BuildContext context) => const Text('Mounted tab');
}
