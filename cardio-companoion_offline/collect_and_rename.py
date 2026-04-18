import os
import shutil
import pandas as pd

# 1. Настройки путей
target_dir = 'all_images'
if not os.path.exists(target_dir):
    os.makedirs(target_dir)

# Маппинг папок в метки
mapping = {
    # Старая версия (train/test)
    'ABH': 'Abnormal',
    'MI': 'MI',
    'MIA': 'History_MI',
    'NO': 'Normal',
    # Новая версия
    'abnormal_heartbeat_ecg_images': 'Abnormal',
    'myocardial_infarction_ecg_images': 'MI',
    'normal_ecg_images': 'Normal',
    'post_mi_history_ecg_images': 'History_MI'
}

# Список всех папок для сканирования (рекурсивно)
roots = [
    r'ecg data set\ecg data old version\ecg data old version\train',
    r'ecg data set\ecg data old version\ecg data old version\test',
    r'ecg data set\ecg_data_new_version\ecg data new version'
]

data = []
counters = {label: 1 for label in set(mapping.values())}

print("Starting migration...")

for root in roots:
    if not os.path.exists(root):
        print(f"Skipping {root} - folder not found")
        continue
        
    for subfolder in os.listdir(root):
        subfolder_path = os.path.join(root, subfolder)
        if not os.path.isdir(subfolder_path):
            continue
            
        if subfolder in mapping:
            label_col = mapping[subfolder]
            print(f"Processing {subfolder} -> {label_col}")
            
            for filename in os.listdir(subfolder_path):
                if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
                    # Новое имя: Диагноз_Номер.расширение
                    ext = os.path.splitext(filename)[1]
                    new_filename = f"{label_col}_{counters[label_col]}{ext}"
                    counters[label_col] += 1
                    
                    # Копируем файл
                    src = os.path.join(subfolder_path, filename)
                    dst = os.path.join(target_dir, new_filename)
                    shutil.copy2(src, dst)
                    
                    # Записываем в разметку
                    row = {'FileName': new_filename, 'MI': 0, 'Abnormal': 0, 'History_MI': 0, 'Normal': 0}
                    row[label_col] = 1
                    data.append(row)

# Сохраняем итоговый CSV
df = pd.DataFrame(data)
df.to_csv('labels_all.csv', index=False)

print(f"\nDone!")
print(f"Total images in {target_dir}: {len(data)}")
print(f"CSV saved as labels_all.csv")
print("Statistics:")
print(df[['MI', 'Abnormal', 'History_MI', 'Normal']].sum())
