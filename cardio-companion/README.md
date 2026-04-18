# Cardio Companion — Интеллектуальная система анализа ЭКГ 🫀

Комплексное решение для диагностики сердечно-сосудистых заболеваний с использованием нейросетей. Проект объединяет веб-платформу, мобильное приложение и автономный ИИ-сервер.

## 🚀 Структура проекта

### 1. [Web Dashboard](./cardio-companion)
Веб-интерфейс для глубокого анализа ЭКГ с использованием Google Gemini AI и синхронизацией данных через Supabase.
- Стек: React, TypeScript, Vite, Tailwind CSS.
- Функции: Загрузка снимков, история обследований, подробные отчеты.

### 2. [Mobile App](./cardio_companion_mobile)
Автономное мобильное приложение для мгновенной диагностики без интернета.
- Стек: Flutter, PyTorch Lite.
- Функции: Офлайн-классификация (ConvNeXt), захват фото с камеры, облачная синхронизация.

### 3. [AI & Offline Services](./cardio-companoion_offline)
Ядро системы: обучение моделей, экспорт и локальный API.
- Стек: Python, PyTorch, FastAPI, Timms.
- Функции: Обучение модели ConvNeXt Tiny, скрипты конвертации в мобильный формат (.ptl), REST API для веб-версии.

## 🛠 Как запустить

### Веб-версия
` ash
cd cardio-companion
npm install
npm run dev
`

### Мобильная версия (Android/iOS)
` ash
cd cardio_companion_mobile
flutter pub get
flutter run
`

### ИИ Сервер (Python)
` ash
cd cardio-companoion_offline
pip install -r requirements.txt
python api.py
`

## 🧠 О модели
Используется архитектура ConvNeXt Tiny, обученная на датасете PTB-XL. Модель классифицирует ЭКГ по 4 категориям:
1. MI (Инфаркт миокарда)
2. Normal (Норма)
3. Abnormal (Аномалии)
4. History_MI (История инфаркта)

---
*Разработано как часть проекта Cardio Companion.*