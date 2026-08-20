import "../models/kiosk_status_api_model.dart";

class KioskApiService {
  Future<KioskStatusApiModel> fetchStatus() async {
    return const KioskStatusApiModel(
      deviceConfigured: false,
      message: "Dispositivo no registrado. OCR y visitas no están habilitados en el Hito 1.",
    );
  }
}
