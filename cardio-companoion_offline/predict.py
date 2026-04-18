import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image
import timm
import sys
import os

# --- НАСТРОЙКИ ---
MODEL_PATH = 'best_model.pth'
MODEL_NAME = 'convnext_tiny.fb_in1k'
CLASSES = ['MI', 'Abnormal', 'History_MI', 'Normal']
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

def load_model(model_path):
    # Создаем архитектуру
    model = timm.create_model(MODEL_NAME, pretrained=False, num_classes=len(CLASSES))
    # Загружаем веса
    if os.path.exists(model_path):
        model.load_state_dict(torch.load(model_path, map_location=DEVICE))
        model = model.to(DEVICE)
        model.eval()
        return model
    else:
        print(f"Ошибка: Файл весов {model_path} не найден! Сначала обучите модель.")
        return None

def predict(image_path, model):
    # Трансформации (такие же, как при валидации)
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])

    # Загрузка и обработка изображения
    try:
        image = Image.open(image_path).convert('RGB')
        image = transform(image).unsqueeze(0).to(DEVICE) # Добавляем batch dimension
    except Exception as e:
        print(f"Ошибка при загрузке изображения: {e}")
        return None

    # Предсказание
    with torch.no_grad():
        outputs = model(image)
        # Поскольку у нас BCEWithLogitsLoss, применяем сигмоиду для получения вероятностей (0-1)
        probs = torch.sigmoid(outputs).cpu().numpy()[0]

    return probs

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Использование: python predict.py <путь_к_изображению>")
    else:
        img_path = sys.argv[1]
        model = load_model(MODEL_PATH)
        
        if model:
            probabilities = predict(img_path, model)
            if probabilities is not None:
                print(f"\n--- Результаты анализа для {os.path.basename(img_path)} ---")
                for i, class_name in enumerate(CLASSES):
                    prob = probabilities[i]
                    status = "YES" if prob > 0.5 else "NO"
                    print(f"{class_name:12}: {prob:.2%} -> {status}")
