import wfdb
import matplotlib.pyplot as plt
import numpy as np
import os
import pandas as pd

# Конфигурация
PTBXL_DIR = 'ptb-xl-a-large-publicly-available-electrocardiography-dataset-1.0.1/'
OUTPUT_DIR = 'all_images' # Мы будем сохранять туда же для расширения
SAVE_NAME = 'PTBXL_TEST_1.jpg'

def plot_12_lead_ecg(signal, sampling_rate, filename):
    """Рисует 12-канальную ЭКГ (3x4)"""
    leads = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6']
    
    fig, axes = plt.subplots(4, 3, figsize=(15, 10))
    axes = axes.flatten()
    
    # Мы берем 10 секунд (весь сигнал)
    # sampling_rate обычно 100Гц или 500Гц.
    # Для 100Гц 1000 точек.
    
    for i in range(12):
        axes[i].plot(signal[:, i], color='black', linewidth=0.5)
        axes[i].set_title(leads[i], fontsize=10, loc='left')
        axes[i].set_xticks([])
        axes[i].set_yticks([])
        # Сетка для красоты (похоже на ЭКГ)
        axes[i].grid(True, which='both', linestyle='--', linewidth=0.3, alpha=0.5)

    plt.tight_layout()
    plt.savefig(filename, dpi=150) # Высокое разрешение
    plt.close()
    print(f"Сохранено: {filename}")

# Тест на первом записи
df = pd.read_csv(PTBXL_DIR + 'ptbxl_database.csv')
record_path = PTBXL_DIR + df.iloc[0]['filename_lr'] # Используем 100Hz для теста
signal, meta = wfdb.rdsamp(record_path)

plot_12_lead_ecg(signal, meta['fs'], SAVE_NAME)
