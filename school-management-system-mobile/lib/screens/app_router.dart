import 'package:flutter/material.dart';

import '../models/user_model.dart';
import 'platform_admin_screen.dart';
import 'shells/management_shell.dart';
import 'shells/parent_shell.dart';
import 'shells/student_shell.dart';
import 'shells/teacher_shell.dart';

/// Single place that decides which role-based shell a signed-in user sees.
class AppRouter {
  const AppRouter._();

  static Widget homeFor(UserModel user) {
    if (user.isSuperAdmin) return const PlatformAdminScreen();
    if (user.isDirector) return ManagementShell(user: user);
    if (user.isTeacher) return TeacherShell(user: user);
    if (user.isStudent) return StudentShell(user: user);
    return ParentShell(user: user);
  }
}
