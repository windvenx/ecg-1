import 'dart:io';
import 'dart:convert';
import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseService {
  static const String url = 'https://awfqarywsqsfrbivmarb.supabase.co';
  static const String anonKey = 'sb_publishable_XQabhnmaymvUr8Gm0Qj0kg_5DpynkW6';

  final _supabase = Supabase.instance.client;

  static Future<void> initialize() async {
    await Supabase.initialize(url: url, anonKey: anonKey);
  }

  // Регистрация
  Future<AuthResponse> signUp(String email, String password) async {
    return await _supabase.auth.signUp(email: email, password: password);
  }

  // Вход
  Future<AuthResponse> signIn(String email, String password) async {
    return await _supabase.auth.signInWithPassword(email: email, password: password);
  }

  // Выход
  Future<void> signOut() async {
    await _supabase.auth.signOut();
  }

  // Синхронизация записи
  Future<bool> syncRecord(Map<String, dynamic> record) async {
    try {
      final user = _supabase.auth.currentUser;
      if (user == null) return false;

      String? imageUrl;
      
      // Загружаем изображение, если оно есть
      final String imagePath = record['image_path'];
      if (imagePath.isNotEmpty && File(imagePath).existsSync()) {
        final file = File(imagePath);
        final fileExt = imagePath.split('.').last;
        final fileName = '${DateTime.now().millisecondsSinceEpoch}.$fileExt';
        final filePath = '${user.id}/$fileName';

        await _supabase.storage.from('ecg-files').upload(
          filePath,
          file,
          fileOptions: const FileOptions(cacheControl: '3600', upsert: false),
        );

        imageUrl = _supabase.storage.from('ecg-files').getPublicUrl(filePath);
      }

      await _supabase.from('ecg_history').upsert({
        'user_id': user.id,
        'local_id': record['id'],
        'date': record['date'],
        'results': jsonDecode(record['results_json']),
        'image_url': imageUrl,
      });
      return true;
    } catch (e) {
      print("Sync error: $e");
      return false;
    }
  }

  User? get currentUser => _supabase.auth.currentUser;
}
