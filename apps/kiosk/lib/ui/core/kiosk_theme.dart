import "package:flutter/material.dart";

abstract final class KioskTheme {
  static ThemeData get light {
    const ink = Color(0xFF0B2F4F);
    return ThemeData(
      colorScheme: ColorScheme.fromSeed(
        seedColor: ink,
        primary: ink,
        secondary: const Color(0xFF00A6BD),
      ),
      scaffoldBackgroundColor: const Color(0xFFF7F5EF),
      useMaterial3: true,
      textTheme: const TextTheme(
        headlineLarge: TextStyle(fontWeight: FontWeight.w800, height: 1.05),
      ),
    );
  }
}
