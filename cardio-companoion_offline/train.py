import os
import pandas as pd
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image
import timm
from sklearn.model_selection import train_test_split
from tqdm import tqdm

# --- НАСТРОЙКИ ---
CSV_PATH = 'labels_all.csv'
IMAGES_DIR = 'all_images'
MODEL_NAME = 'convnext_tiny.fb_in1k'
BATCH_SIZE = 8
EPOCHS = 10
LEARNING_RATE = 1e-4
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

print(f"Используемое устройство: {DEVICE}")

# --- ПОДГОТОВКА ДАННЫХ ---
class ECGDataset(Dataset):
    def __init__(self, dataframe, img_dir, transform=None):
        self.df = dataframe
        self.img_dir = img_dir
        self.transform = transform
        # Столбцы с метками (пропускаем первый столбец с именем файла)
        self.label_cols = ['MI', 'Abnormal', 'History_MI', 'Normal']

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        img_name = self.df.iloc[idx, 0]
        img_path = os.path.join(self.img_dir, img_name)
        
        image = Image.open(img_path).convert('RGB')
        labels = torch.tensor(self.df.iloc[idx][self.label_cols].values.astype('float32'))

        if self.transform:
            image = self.transform(image)

        return image, labels

# Трансформации
train_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(15),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

val_transforms = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

# Загрузка CSV и разделение
df = pd.read_csv(CSV_PATH)
train_df, val_df = train_test_split(df, test_size=0.2, random_state=42)

train_dataset = ECGDataset(train_df, IMAGES_DIR, train_transforms)
val_dataset = ECGDataset(val_df, IMAGES_DIR, val_transforms)

train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False)

# --- ИНИЦИАЛИЗАЦИЯ МОДЕЛИ ---
print(f"Загрузка модели {MODEL_NAME}...")
model = timm.create_model(MODEL_NAME, pretrained=True, num_classes=4)
model = model.to(DEVICE)

criterion = nn.BCEWithLogitsLoss()
optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)

# --- ЦИКЛ ОБУЧЕНИЯ ---
best_val_loss = float('inf')

for epoch in range(EPOCHS):
    model.train()
    train_loss = 0
    
    print(f"\nЭпоха {epoch+1}/{EPOCHS}")
    pbar = tqdm(train_loader, desc="Обучение")
    
    for images, labels in pbar:
        images, labels = images.to(DEVICE), labels.to(DEVICE)
        
        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        
        loss.backward()
        optimizer.step()
        
        train_loss += loss.item()
        pbar.set_postfix({'loss': loss.item()})

    # Валидация
    model.eval()
    val_loss = 0
    with torch.no_grad():
        for images, labels in val_loader:
            images, labels = images.to(DEVICE), labels.to(DEVICE)
            outputs = model(images)
            loss = criterion(outputs, labels)
            val_loss += loss.item()

    avg_train_loss = train_loss / len(train_loader)
    avg_val_loss = val_loss / len(val_loader)
    
    print(f"Train Loss: {avg_train_loss:.4f} | Val Loss: {avg_val_loss:.4f}")

    # Сохранение лучшей модели
    if avg_val_loss < best_val_loss:
        best_val_loss = avg_val_loss
        torch.save(model.state_dict(), 'best_model.pth')
        print("--- Модель сохранена (лучший Val Loss) ---")

print("\nОбучение завершено!")
