import "../../domain/models/kiosk_status.dart";
import "../services/kiosk_api_service.dart";

class KioskRepository {
  const KioskRepository({required KioskApiService service}) : _service = service;

  final KioskApiService _service;

  Future<KioskStatus> getStatus() async {
    final apiModel = await _service.fetchStatus();
    return KioskStatus(
      isConfigured: apiModel.deviceConfigured,
      message: apiModel.message,
    );
  }
}
