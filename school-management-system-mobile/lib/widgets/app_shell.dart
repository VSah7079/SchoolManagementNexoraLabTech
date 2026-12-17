import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../config/palette.dart';
import '../config/role_style.dart';
import '../config/theme_controller.dart';
import '../models/user_model.dart';
import '../screens/global_search_screen.dart';
import '../screens/notifications_screen.dart';
import '../services/auth_service.dart';

class ShellTab {
  final String label;
  final IconData icon;
  final Widget child;

  const ShellTab({
    required this.label,
    required this.icon,
    required this.child,
  });
}

class ShellModule {
  final String label;
  final String subtitle;
  final IconData icon;
  final WidgetBuilder builder;

  const ShellModule({
    required this.label,
    required this.subtitle,
    required this.icon,
    required this.builder,
  });
}

/// Shared shell for every signed-in role: branded app bar, bottom navigation,
/// a module launcher and a single logout entry point.
class AppShell extends StatefulWidget {
  final UserModel user;
  final RoleStyle role;
  final List<ShellTab> tabs;
  final List<ShellModule> modules;

  const AppShell({
    super.key,
    required this.user,
    required this.role,
    required this.tabs,
    required this.modules,
  });

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _index = 0;
  final Set<int> _visitedTabs = {0};

  Future<void> _openModule(ShellModule module) async {
    await Navigator.of(
      context,
    ).push(MaterialPageRoute<void>(builder: module.builder));
  }

  Future<void> _openModules() async {
    final module = await showModalBottomSheet<ShellModule>(
      context: context,
      showDragHandle: true,
      builder: (context) => SafeArea(
        child: ListView(
          shrinkWrap: true,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 4, 20, 10),
              child: Text(
                '${widget.role.label} modules',
                style: Theme.of(context).textTheme.titleLarge,
              ),
            ),
            ...widget.modules.map(
              (item) => ListTile(
                leading: Icon(item.icon, color: widget.role.color),
                title: Text(item.label),
                subtitle: Text(item.subtitle),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () => Navigator.pop(context, item),
              ),
            ),
          ],
        ),
      ),
    );
    if (module != null && mounted) await _openModule(module);
  }

  Future<void> _openSearch() async {
    await Navigator.of(
      context,
    ).push(MaterialPageRoute<void>(builder: (_) => const GlobalSearchScreen()));
  }

  @override
  Widget build(BuildContext context) {
    final schoolName = widget.user.schoolName ?? 'Nexora Academy';
    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(schoolName, maxLines: 1, overflow: TextOverflow.ellipsis),
            Text(
              '${widget.user.name} • ${widget.role.label}',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: GoogleFonts.outfit(
                color: appTextMuted,
                fontSize: 11,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Search everything',
            onPressed: _openSearch,
            icon: const Icon(Icons.search_rounded),
          ),
          IconButton(
            tooltip: 'Notifications',
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute<void>(
                builder: (_) => const NotificationsScreen(),
              ),
            ),
            icon: const Icon(Icons.notifications_none_rounded),
          ),
          PopupMenuButton<String>(
            tooltip: 'More options',
            onSelected: (value) {
              if (value == 'theme') {
                ThemeController.instance.toggle();
              } else if (value == 'modules') {
                _openModules();
              } else if (value == 'logout') {
                AuthService().logout();
              }
            },
            itemBuilder: (context) => [
              PopupMenuItem(
                value: 'theme',
                child: ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: Icon(
                    ThemeController.instance.isDark
                        ? Icons.light_mode_outlined
                        : Icons.dark_mode_outlined,
                  ),
                  title: Text(
                    ThemeController.instance.isDark
                        ? 'Light mode'
                        : 'Dark mode',
                  ),
                ),
              ),
              const PopupMenuItem(
                value: 'modules',
                child: ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: Icon(Icons.apps_rounded),
                  title: Text('All modules'),
                ),
              ),
              const PopupMenuItem(
                value: 'logout',
                child: ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: Icon(Icons.logout_rounded, color: Color(0xFFEF4444)),
                  title: Text(
                    'Sign out',
                    style: TextStyle(color: Color(0xFFEF4444)),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 560),
          child: IndexedStack(
            index: _index,
            children: [
              for (var index = 0; index < widget.tabs.length; index++)
                _visitedTabs.contains(index)
                    ? widget.tabs[index].child
                    : const SizedBox.shrink(),
            ],
          ),
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (index) => setState(() {
          _visitedTabs.add(index);
          _index = index;
        }),
        destinations: widget.tabs
            .map(
              (tab) =>
                  NavigationDestination(icon: Icon(tab.icon), label: tab.label),
            )
            .toList(),
      ),
    );
  }
}
