import "package:flutter/material.dart";

import "data/repositories/kiosk_repository.dart";
import "data/services/kiosk_api_service.dart";
import "ui/core/kiosk_theme.dart";
import "ui/features/status/view_models/kiosk_status_view_model.dart";
import "ui/features/status/views/kiosk_status_view.dart";

void main() {
  final service = KioskApiService();
  final repository = KioskRepository(service: service);
  final viewModel = KioskStatusViewModel(repository: repository)..load();
  runApp(KioskApp(viewModel: viewModel));
}

class KioskApp extends StatelessWidget {
  const KioskApp({required this.viewModel, super.key});

  final KioskStatusViewModel viewModel;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: "Recepción Biblioteca UAM",
      debugShowCheckedModeBanner: false,
      theme: KioskTheme.light,
      home: KioskStatusView(viewModel: viewModel),
    );
  }
}
