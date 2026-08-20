import "package:flutter/foundation.dart";

import "../../../../data/repositories/kiosk_repository.dart";
import "../../../../domain/models/kiosk_status.dart";

class KioskStatusViewModel extends ChangeNotifier {
  KioskStatusViewModel({required KioskRepository repository}) : _repository = repository;

  final KioskRepository _repository;
  KioskStatus? _status;
  bool _isLoading = false;
  String? _error;

  KioskStatus? get status => _status;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> load() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      _status = await _repository.getStatus();
    } on Object {
      _error = "No fue posible comprobar la configuración del dispositivo.";
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
