import "package:biblioteca_uam_kiosk/data/repositories/kiosk_repository.dart";
import "package:biblioteca_uam_kiosk/data/services/kiosk_api_service.dart";
import "package:biblioteca_uam_kiosk/main.dart";
import "package:biblioteca_uam_kiosk/ui/features/status/view_models/kiosk_status_view_model.dart";
import "package:flutter_test/flutter_test.dart";

void main() {
  testWidgets("explica que OCR no está habilitado", (tester) async {
    final viewModel = KioskStatusViewModel(
      repository: KioskRepository(service: KioskApiService()),
    );
    await tester.pumpWidget(KioskApp(viewModel: viewModel));
    await viewModel.load();
    await tester.pump();
    expect(find.textContaining("OCR y visitas no están habilitados"), findsOneWidget);
    expect(find.textContaining("no inicia sesión"), findsOneWidget);
  });
}
