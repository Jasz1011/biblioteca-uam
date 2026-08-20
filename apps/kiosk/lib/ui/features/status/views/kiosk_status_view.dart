import "package:flutter/material.dart";

import "../view_models/kiosk_status_view_model.dart";

class KioskStatusView extends StatelessWidget {
  const KioskStatusView({required this.viewModel, super.key});

  final KioskStatusViewModel viewModel;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 680),
            child: Padding(
              padding: const EdgeInsets.all(32),
              child: ListenableBuilder(
                listenable: viewModel,
                builder: (context, _) {
                  if (viewModel.isLoading) {
                    return Semantics(
                      label: "Comprobando configuración",
                      child: const CircularProgressIndicator(),
                    );
                  }
                  final status = viewModel.status;
                  return Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.auto_stories_rounded, size: 72),
                      const SizedBox(height: 24),
                      Text(
                        "Recepción Biblioteca UAM",
                        style: Theme.of(context).textTheme.headlineLarge,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 16),
                      Text(
                        viewModel.error ?? status?.message ?? "Sin estado",
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.bodyLarge,
                      ),
                      const SizedBox(height: 28),
                      FilledButton.icon(
                        onPressed: viewModel.load,
                        icon: const Icon(Icons.refresh),
                        label: const Text("Comprobar de nuevo"),
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        "Leer un carnet no inicia sesión ni concede acceso digital.",
                        textAlign: TextAlign.center,
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        ),
      ),
    );
  }
}
