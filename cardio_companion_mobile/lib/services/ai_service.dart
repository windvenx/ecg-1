import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'package:flutter/services.dart';
import 'package:pytorch_lite/pytorch_lite.dart';

class AIService {
  ClassificationModel? _imageModel;
  Map<String, dynamic>? _config;

  Future<void> init() async {
    try {
      // Загружаем классификационную модель (convnext_tiny)
      _imageModel = await PytorchLite.loadClassificationModel(
        "assets/models/model_mobile.ptl", 
        224, 
        224, 
        4, // MI, Abnormal, History_MI, Normal
        labelPath: "assets/models/labels.txt"
      );

      // Загружаем наш гибкий конфиг рекомендаций
      final String configStr = await rootBundle.loadString('assets/config/diagnoses_config.json');
      _config = json.decode(configStr);
      print("AI Service initialized: Model and Config loaded");
    } catch (e) {
      print("Error initializing AI Service: $e");
    }
  }

  // Сигмоида для преобразования логитов в вероятности (0-1)
  double _sigmoid(double x) => 1 / (1 + exp(-x));

  Future<List<Map<String, dynamic>>> predict(File imageFile) async {
    if (_imageModel == null) return [];

    try {
      // Получаем сырые выходы модели (логиты)
      List<double> rawOutputs = await _imageModel!.getImagePredictionList(
        imageFile.readAsBytesSync(),
      );
      
      // Преобразуем логиты в вероятности (так как модель обучалась с BCEWithLogitsLoss)
      List<double> probabilities = rawOutputs.map((out) => _sigmoid(out)).toList();
      print("AI Probabilities: $probabilities");

      List<Map<String, dynamic>> results = [];
      List<dynamic> diagnoses = _config?['diagnoses'] ?? [];

      for (int i = 0; i < probabilities.length; i++) {
        double prob = probabilities[i];
        
        // Порог для отображения: 15% (чтобы видеть даже сомнительные, но важные вещи)
        if (prob > 0.15) { 
          var info = diagnoses.firstWhere((d) => d['id'] == i, orElse: () => null);
          if (info != null) {
            results.add({
              ...info,
              'probability': (prob * 100).toStringAsFixed(1),
              'prob_value': prob, // Для сортировки
              'is_positive': prob > 0.5,
            });
          }
        }
      }

      // Сортировка: Сначала подтвержденные (>50%), потом остальные по убыванию
      results.sort((a, b) {
        bool aPos = a['prob_value'] > 0.5;
        bool bPos = b['prob_value'] > 0.5;
        if (aPos != bPos) return aPos ? -1 : 1;
        return (b['prob_value'] as double).compareTo(a['prob_value'] as double);
      });

      // Если совсем ничего не нашли выше порога, возвращаем самый вероятный вариант (обычно это Норма)
      if (results.isEmpty && probabilities.isNotEmpty) {
        double maxProb = probabilities.reduce(max);
        int maxIdx = probabilities.indexOf(maxProb);
        var info = diagnoses.firstWhere((d) => d['id'] == maxIdx, orElse: () => null);
        if (info != null) {
          results.add({
            ...info,
            'probability': (maxProb * 100).toStringAsFixed(1),
            'prob_value': maxProb,
            'is_positive': maxProb > 0.5,
          });
        }
      }

      return results;
    } catch (e) {
      print("Prediction error: $e");
      return [];
    }
  }
}
