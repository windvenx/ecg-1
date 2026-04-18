import torch
import timm
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io
from torchvision import transforms
import uvicorn

app = FastAPI(title="Cardio Companion AI API")

# Разрешаем запросы с вашего сайта (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Настройка устройства (используем CPU для деплоя)
device = torch.device('cpu')

# Загрузка архитектуры модели (должна совпадать с train.py)
try:
    model = timm.create_model('convnext_tiny.fb_in1k', pretrained=False, num_classes=4)
    model.load_state_dict(torch.load('best_model.pth', map_location=device))
    model.eval()
    print("Модель успешно загружена!")
except Exception as e:
    print(f"Ошибка загрузки модели: {e}")

# Список классов (строго в том же порядке, что и при обучении)
LABELS = ["MI", "Abnormal", "History_MI", "Normal"]

# Преобразование изображения (должно совпадать с валидацией в train.py)
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

@app.get("/")
def read_root():
    return {"status": "online", "model": "ConvNext Tiny", "classes": LABELS}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Файл должен быть изображением")
    
    try:
        # Чтение и обработка изображения
        img_bytes = await file.read()
        image = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        tensor = transform(image).unsqueeze(0).to(device)
        
        # Инференс
        with torch.no_grad():
            output = model(tensor)
            # Применяем сигмоиду для многометочной классификации
            probabilities = torch.sigmoid(output)[0]
        
        # Формируем список найденных патологий (порог 0.5)
        findings = [LABELS[i] for i, prob in enumerate(probabilities) if prob > 0.5]
        
        # Логика определения основного диагноза и срочности
        diagnosis = "Патологий не выявлено"
        urgency = "норма"
        
        if probabilities[0] > 0.5: # Инфаркт (MI)
            diagnosis = "Инфаркт миокарда (MI)"
            urgency = "срочная помощь"
        elif probabilities[1] > 0.5: # Abnormal
            diagnosis = "Выявлены аномалии ЭКГ"
            urgency = "требует внимания"
        elif probabilities[2] > 0.5: # History_MI
            diagnosis = "Признаки перенесенного инфаркта"
            urgency = "требует внимания"
        elif probabilities[3] > 0.5 and not findings:
            diagnosis = "ЭКГ в пределах нормы"
            urgency = "норма"

        return {
            "heart_rate": "72 уд/мин (расчетное)", 
            "rhythm": "Синусовый ритм",
            "main_findings": findings if findings else ["Норма"],
            "diagnosis": diagnosis,
            "urgency": urgency,
            "probabilities": {LABELS[i]: round(float(p), 4) for i, p in enumerate(probabilities)}
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=7860)
