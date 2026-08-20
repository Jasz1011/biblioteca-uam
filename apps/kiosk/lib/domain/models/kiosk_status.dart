import "package:flutter/foundation.dart";

@immutable
class KioskStatus {
  const KioskStatus({required this.isConfigured, required this.message});

  final bool isConfigured;
  final String message;
}
