import os
import pandas as pd

# Путь к корневой папке с изображениями (на основе твоего дерева файлов)
base_path = r'ecg data set\ecg_data_new_version\ecg data new version'

# Сопоставление папок и названий колонок в CSV
folders_to_labels = {
    'abnormal_heartbeat_ecg_images': 'Abnormal',
    'myocardial_infarction_ecg_images': 'MI',
    'normal_ecg_images': 'Normal',
    'post_mi_history_ecg_images': 'History_MI'
}

data = []

# Проходим по каждой папке
for folder_name, label_column in folders_to_labels.items():
    folder_path = os.path.join(base_path, folder_name)
    
    if not os.path.exists(folder_path):
        print(f"Warning: Folder {folder_name} not found, skipping...")
        continue
        
    files = os.listdir(folder_path)
    for f in files:
        if f.lower().endswith(('.jpg', '.jpeg', '.png')):
            # Создаем строку: Имя файла и 4 метки (изначально все 0)
            row = {'FileName': f, 'MI': 0, 'Abnormal': 0, 'History_MI': 0, 'Normal': 0}
            # Ставим 1 в нужную колонку
            row[label_column] = 1
            data.append(row)

# Создаем DataFrame и сохраняем в CSV
df = pd.DataFrame(data)
df.to_csv('labels.csv', index=False)

print(f"Successfully created labels.csv with {len(df)} rows.")
