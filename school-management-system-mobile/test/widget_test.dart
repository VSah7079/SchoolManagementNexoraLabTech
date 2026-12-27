import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:school_management_system_mobile/main.dart';
import 'package:school_management_system_mobile/config/api_constants.dart';
import 'package:school_management_system_mobile/config/role_style.dart';
import 'package:school_management_system_mobile/models/user_model.dart';
import 'package:school_management_system_mobile/screens/admission_form_screen.dart';
import 'package:school_management_system_mobile/screens/auth/login_screen.dart';
import 'package:school_management_system_mobile/screens/auth/welcome_opening_screen.dart';
import 'package:school_management_system_mobile/services/auth_service.dart';
import 'package:school_management_system_mobile/widgets/app_shell.dart';
import 'package:school_management_system_mobile/widgets/dashboard_kit.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const SchoolApp());
    expect(find.byType(SchoolApp), findsOneWidget);
  });

  testWidgets('WelcomeOpeningScreen renders cleanly on phone and tablet', (
    tester,
  ) async {
    var continued = false;
    await tester.binding.setSurfaceSize(const Size(320, 680));
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(
            size: Size(320, 680),
            textScaler: TextScaler.linear(1.25),
          ),
          child: WelcomeOpeningScreen(onContinue: () => continued = true),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('One Command Center.'), findsOneWidget);

    await tester.ensureVisible(find.text('Next highlight →'));
    await tester.tap(find.text('Next highlight →'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Attendance to Grades'), findsOneWidget);

    await tester.binding.setSurfaceSize(const Size(860, 900));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Enter School Portal'));
    await tester.pump();
    expect(continued, isTrue);

    await tester.binding.setSurfaceSize(null);
  });

  testWidgets('Dashboard grids and LoginScreen have zero overflow on narrow screens', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(320, 680));
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(
            size: Size(320, 680),
            textScaler: TextScaler.linear(1.25),
          ),
          child: Scaffold(
            body: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const AppMetricGrid(
                  children: [
                    AppMetricTile(
                      label: 'Students (9 active)',
                      value: '9',
                      icon: Icons.school_outlined,
                      color: Color(0xFF2563EB),
                    ),
                    AppMetricTile(
                      label: 'Fees (82% collected)',
                      value: '₹1,45,000',
                      icon: Icons.payments_outlined,
                      color: Color(0xFFD97706),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                AppQuickActionGrid(
                  actions: [
                    AppQuickAction(
                      title: 'Approval center',
                      subtitle: 'Admissions & leaves queue',
                      icon: Icons.approval_outlined,
                      color: const Color(0xFFDC2626),
                      onTap: () {},
                    ),
                    AppQuickAction(
                      title: 'Fee follow-ups',
                      subtitle: 'Pending dues & reminders',
                      icon: Icons.notifications_active_outlined,
                      color: const Color(0xFFB45309),
                      onTap: () {},
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const AppPageBanner(
                  icon: Icons.school_rounded,
                  title: 'Executive School Module Banner',
                  subtitle: 'Testing responsive header layout on very narrow screens.',
                  pills: [
                    AppBannerPill(icon: Icons.layers_rounded, label: '24 Entries'),
                    AppBannerPill(icon: Icons.verified_rounded, label: 'Synced'),
                  ],
                ),
                const SizedBox(height: 12),
                AppSegmentedBar<int>(
                  selected: 0,
                  onChanged: (_) {},
                  options: const [
                    (value: 0, label: 'Students (120)', icon: Icons.person_outline_rounded),
                    (value: 1, label: 'Teachers (18)', icon: Icons.school_outlined),
                  ],
                ),
                const SizedBox(height: 10),
                AppFilterChipBar<String>(
                  selected: 'ALL',
                  onSelected: (_) {},
                  items: const [
                    (value: 'ALL', label: 'All'),
                    (value: 'PENDING', label: 'Pending'),
                    (value: 'APPROVED', label: 'Approved'),
                  ],
                ),
                const SizedBox(height: 10),
                AppSearchField(
                  hintText: 'Search directory or records',
                  onChanged: (_) {},
                ),
                const SizedBox(height: 10),
                const AppCampusRowTile(
                  icon: Icons.how_to_reg_rounded,
                  color: Color(0xFF059669),
                  title: 'Aarav Sharma',
                  subtitle: 'Class 8 • Section A',
                  badgeText: 'ACTIVE',
                  badgeColor: Color(0xFF059669),
                ),
              ],
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Approval center'), findsOneWidget);
    expect(find.text('Executive School Module Banner'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(
            size: Size(320, 680),
            textScaler: TextScaler.linear(1.25),
          ),
          child: const AdmissionFormScreen(),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('1. Student Profile & Photo'), findsOneWidget);

    await tester.pumpWidget(const MaterialApp(home: LoginScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Campus Sign In'), findsOneWidget);

    final testUser = UserModel(
      id: 'dir-1',
      name: 'Director Vijay Kumar',
      email: 'director@school.com',
      role: 'DIRECTOR',
      schoolName: 'ABC Public School',
      token: 'tok',
    );
    await tester.pumpWidget(
      MaterialApp(
        home: AppShell(
          user: testUser,
          role: RoleStyle.of(testUser),
          tabs: const [
            ShellTab(label: 'Home', icon: Icons.dashboard_outlined, child: SizedBox()),
            ShellTab(label: 'People', icon: Icons.groups_outlined, child: SizedBox()),
            ShellTab(label: 'Academics', icon: Icons.menu_book_outlined, child: SizedBox()),
            ShellTab(label: 'Finance', icon: Icons.account_balance_wallet_outlined, child: SizedBox()),
            ShellTab(label: 'More', icon: Icons.grid_view_rounded, child: SizedBox()),
          ],
          modules: const [],
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('ABC Public School'), findsOneWidget);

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

  testWidgets('Admission stage bottom sheet has zero overflow on 320x568', (
    WidgetTester tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(320, 568));
    addTearDown(() => tester.binding.setSurfaceSize(null));

    const stages = [
      'Enquiry',
      'Application',
      'Verified',
      'Approved',
      'Rejected',
    ];

    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(
            size: Size(320, 568),
            textScaler: TextScaler.linear(1.25),
          ),
          child: Scaffold(
            body: Builder(
              builder: (context) => Center(
                child: ElevatedButton(
                  onPressed: () {
                    showModalBottomSheet<String>(
                      context: context,
                      showDragHandle: true,
                      isScrollControlled: true,
                      builder: (sheetContext) => SafeArea(
                        top: false,
                        child: ConstrainedBox(
                          constraints: BoxConstraints(
                            maxHeight:
                                MediaQuery.sizeOf(sheetContext).height * 0.78,
                          ),
                          child: SingleChildScrollView(
                            padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Update admission stage'),
                                const SizedBox(height: 2),
                                const Text('Choose the latest progress for Aarav Gupta'),
                                const SizedBox(height: 10),
                                ...stages.map(
                                  (stage) => Padding(
                                    padding: const EdgeInsets.only(bottom: 7),
                                    child: InkWell(
                                      onTap: () => Navigator.pop(sheetContext, stage),
                                      child: Padding(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 13,
                                          vertical: 11,
                                        ),
                                        child: Row(
                                          children: [
                                            const SizedBox(width: 30, height: 30),
                                            const SizedBox(width: 11),
                                            Expanded(
                                              child: Text(
                                                stage,
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                            ),
                                            const Icon(Icons.chevron_right_rounded, size: 18),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                  child: const Text('Open stage sheet'),
                ),
              ),
            ),
          ),
        ),
      ),
    );

    await tester.tap(find.text('Open stage sheet'));
    await tester.pumpAndSettle();

    expect(find.text('Update admission stage'), findsOneWidget);
    expect(find.text('Rejected'), findsOneWidget);
    expect(tester.takeException(), isNull);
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

  test('UserModel.copyWithSchool propagates branding and formatted address', () {
    final user = UserModel(
      id: 'u1',
      name: 'Rakesh Sharma',
      email: 'director@school.com',
      role: 'DIRECTOR',
      schoolId: 's1',
      schoolName: 'Old School',
    );

    final updated = user.copyWithSchool({
      'name': 'Sunrise Public Academy',
      'logo': '/uploads/logo.png',
      'tagline': 'Knowledge & Character',
      'address': 'Sector 14, Dwarka',
      'city': 'New Delhi',
      'state': 'Delhi',
      'pinCode': '110078',
      'phone': '+91 98111 22233',
      'affiliationBoard': 'CBSE',
      'affiliationNo': '2730999',
      'settings': {'themeColor': '#059669'},
    });

    expect(updated.schoolName, 'Sunrise Public Academy');
    expect(updated.schoolLogo, '/uploads/logo.png');
    expect(updated.schoolTagline, 'Knowledge & Character');
    expect(updated.schoolThemeColor, '#059669');
    expect(updated.affiliationNo, '2730999');
    expect(
      updated.formattedSchoolAddress,
      'Sector 14, Dwarka, New Delhi, Delhi - 110078',
    );
  });

  testWidgets('AppHeroCard renders school identity and address without overflow', (
    WidgetTester tester,
  ) async {
    final user = UserModel(
      id: 't1',
      name: 'Anita Verma',
      email: 'teacher@school.com',
      role: 'TEACHER',
    );

    await tester.binding.setSurfaceSize(const Size(320, 680));
    addTearDown(() => tester.binding.setSurfaceSize(null));

    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(
            size: Size(320, 680),
            textScaler: TextScaler.linear(1.25),
          ),
          child: Scaffold(
            body: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                AppHeroCard(
                  role: RoleStyle.of(user),
                  greeting: 'Good morning',
                  name: 'Anita',
                  schoolName: 'Sunrise Public Academy',
                  schoolAddress: 'Sector 14, Dwarka, New Delhi - 110078',
                  schoolTagline: 'Empowering Young Minds',
                ),
              ],
            ),
          ),
        ),
      ),
    );

    expect(find.text('Sunrise Public Academy'), findsOneWidget);
    expect(
      find.text('Sector 14, Dwarka, New Delhi - 110078'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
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
