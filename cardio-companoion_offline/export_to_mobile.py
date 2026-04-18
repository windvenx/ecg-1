import torch
import timm
from torch.utils.mobile_optimizer import optimize_for_mobile
import os

# Настройки (из вашего predict.py)
MODEL_NAME = 'convnext_tiny.fb_in1k'
MODEL_PATH = 'best_model.pth'
CLASSES = ['MI', 'Abnormal', 'History_MI', 'Normal']
OUTPUT_PATH = 'model_mobile.ptl'

def export():
    print("Загрузка модели...")
    # Создаем архитектуру
    model = timm.create_model(MODEL_NAME, pretrained=False, num_classes=len(CLASSES))
    
    # Загружаем веса
    if not os.path.exists(MODEL_PATH):
        print(f"Ошибка: {MODEL_PATH} не найден!")
        return

    model.load_state_dict(torch.load(MODEL_PATH, map_location='cpu'))
    model.eval()

    print("Трассировка модели (Tracing)...")
    # Для мобильных устройств нужно "прогнать" через модель фейковый входной тензор,
    # чтобы PyTorch запомнил структуру графа.
    example_input = torch.rand(1, 3, 224, 224)
    traced_script_module = torch.jit.trace(model, example_input)

    print("Оптимизация для мобильных устройств...")
    # Применяем специальные мобильные оптимизации
    optimized_model = optimize_for_mobile(traced_script_module)

    print(f"Сохранение в {OUTPUT_PATH}...")
    optimized_model._save_for_lite_interpreter(OUTPUT_PATH)
    
    print("Готово! Теперь у вас есть файл model_mobile.ptl для мобильного приложения.")

if __name__ == "__main__":
    export()
