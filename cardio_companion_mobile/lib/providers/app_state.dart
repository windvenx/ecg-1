import 'dart:io';
import 'package:flutter/material.dart';
import '../services/ai_service.dart';
import '../services/storage_service.dart';
import '../services/supabase_service.dart';

class AppState extends ChangeNotifier {
  final AIService _ai = AIService();
  final StorageService _storage = StorageService();
  final SupabaseService _supabase = SupabaseService();

  List<Map<String, dynamic>> _history = [];
  bool _isLoading = false;

  List<Map<String, dynamic>> get history => _history;
  bool get isLoading => _isLoading;
  SupabaseService get auth => _supabase;

  Future<void> init() async {
    await _ai.init();
    await loadHistory();
    syncOfflineRecords();
  }

  Future<void> loadHistory() async {
    _history = await _storage.getRecords();
    notifyListeners();
  }

  Future<List<Map<String, dynamic>>> analyzeECG(File image) async {
    _isLoading = true;
    notifyListeners();

    try {
      final results = await _ai.predict(image);
      if (results.isNotEmpty) {
        await _storage.saveRecord(image.path, results);
        await loadHistory();
        syncOfflineRecords();
      }
      _isLoading = false;
      notifyListeners();
      return results;
    } catch (e) {
      _isLoading = false;
      notifyListeners();
      return [];
    }
  }

  Future<void> syncOfflineRecords() async {
    final user = _supabase.currentUser;
    if (user == null) return;

    for (var record in _history) {
      if (record['is_synced'] == 0) {
        bool success = await _supabase.syncRecord(record);
        if (success) {
          await _storage.markAsSynced(record['id']);
        }
      }
    }
    await loadHistory();
  }
}
