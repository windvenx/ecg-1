import 'dart:convert';
import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

class StorageService {
  static Database? _db;

  Future<Database> get database async {
    if (_db != null) return _db!;
    _db = await _initDB();
    return _db!;
  }

  Future<Database> _initDB() async {
    String path = join(await getDatabasesPath(), 'cardio_companion.db');
    return await openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE ecg_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_path TEXT,
            date TEXT,
            results_json TEXT,
            is_synced INTEGER DEFAULT 0
          )
        ''');
      },
    );
  }

  Future<int> saveRecord(String imagePath, List<Map<String, dynamic>> results) async {
    final db = await database;
    return await db.insert('ecg_records', {
      'image_path': imagePath,
      'date': DateTime.now().toIso8601String(),
      'results_json': jsonEncode(results),
      'is_synced': 0,
    });
  }

  Future<List<Map<String, dynamic>>> getRecords() async {
    final db = await database;
    return await db.query('ecg_records', orderBy: 'date DESC');
  }

  Future<void> markAsSynced(int id) async {
    final db = await database;
    await db.update('ecg_records', {'is_synced': 1}, where: 'id = ?', whereArgs: [id]);
  }
}
