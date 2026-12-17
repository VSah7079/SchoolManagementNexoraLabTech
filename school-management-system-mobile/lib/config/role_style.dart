import 'package:flutter/material.dart';

import '../models/user_model.dart';

/// Visual identity for each role. Keeps colours, labels and icons in one place
/// so every role-based shell stays consistent.
class RoleStyle {
  final String label;
  final String tagline;
  final Color color;
  final IconData icon;

  const RoleStyle({
    required this.label,
    required this.tagline,
    required this.color,
    required this.icon,
  });

  static RoleStyle of(UserModel user) {
    switch (user.role) {
      case 'DIRECTOR':
        return const RoleStyle(
          label: 'Director',
          tagline: 'School leadership console',
          color: Color(0xFF2563EB),
          icon: Icons.account_balance_rounded,
        );
      case 'PRINCIPAL':
        return const RoleStyle(
          label: 'Principal',
          tagline: 'Academic governance',
          color: Color(0xFF4F46E5),
          icon: Icons.workspace_premium_rounded,
        );
      case 'ADMIN':
        return const RoleStyle(
          label: 'School admin',
          tagline: 'Campus operations',
          color: Color(0xFF475569),
          icon: Icons.admin_panel_settings_rounded,
        );
      case 'TEACHER':
        return const RoleStyle(
          label: 'Teacher',
          tagline: 'Classroom workspace',
          color: Color(0xFF059669),
          icon: Icons.school_rounded,
        );
      case 'STUDENT':
        return const RoleStyle(
          label: 'Student',
          tagline: 'Learning companion',
          color: Color(0xFF7C3AED),
          icon: Icons.auto_stories_rounded,
        );
      case 'PARENT':
        return const RoleStyle(
          label: 'Parent',
          tagline: 'Family portal',
          color: Color(0xFFD97706),
          icon: Icons.family_restroom_rounded,
        );
      case 'SUPER_ADMIN':
        return const RoleStyle(
          label: 'Super admin',
          tagline: 'Platform console',
          color: Color(0xFF0F172A),
          icon: Icons.hub_rounded,
        );
      default:
        return const RoleStyle(
          label: 'Member',
          tagline: 'School portal',
          color: Color(0xFF2563EB),
          icon: Icons.person_rounded,
        );
    }
  }
}
