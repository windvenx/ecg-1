import pandas as pd
import ast
import os

# Пути
PTBXL_DIR = 'ptb-xl-a-large-publicly-available-electrocardiography-dataset-1.0.1/'
OLD_LABELS = 'labels_all.csv'
NEW_LABELS = 'labels_all_expanded.csv'

# Загрузка метаданных PTB-XL
db = pd.read_csv(PTBXL_DIR + 'ptbxl_database.csv', index_with='ecg_id')
# Преобразуем scp_codes из строк в словари
db.scp_codes = db.scp_codes.apply(lambda x: ast.literal_eval(x))

# Загрузка словаря диагнозов
scp_statements = pd.read_csv(PTBXL_DIR + 'scp_statements.csv', index_col=0)

def get_diagnostic_class(scp_dict):
    """Определяет классы на основе scp_codes"""
    classes = set()
    for code in scp_dict.keys():
        if code in scp_statements.index:
            diag_class = scp_statements.loc[code].diagnostic_class
            if pd.notna(diag_class):
                classes.add(diag_class)
    return list(classes)

# Подготовка новых колонок для PTB-XL
ptb_data = []

print("Анализ PTB-XL...")
for idx, row in db.iterrows():
    classes = get_diagnostic_class(row.scp_codes)
    
    # Флаги
    is_mi = 'MI' in classes
    is_norm = 'NORM' in classes
    is_sttc = 'STTC' in classes
    is_cd = 'CD' in classes
    is_hyp = 'HYP' in classes
    
    # Разделение MI на острый и старый
    stadium = str(row.infarction_stadium1)
    real_mi = 0
    history_mi = 0
    
    if is_mi:
        if 'Stadium III' in stadium:
            history_mi = 1
        else:
            real_mi = 1 # Stadium I, II или unknown считаем активным
    
    ptb_data.append({
        'FileName': f"PTBXL_{idx}.jpg",
        'MI': real_mi,
        'STTC': 1 if is_sttc else 0,
        'History_MI': history_mi,
        'Normal': 1 if is_norm else 0,
        'CD': 1 if is_cd else 0,
        'HYP': 1 if is_hyp else 0,
        'original_path': row.filename_lr
    })

ptb_df = pd.DataFrame(ptb_data)

# Загрузка старых данных и приведение их к новому формату
old_df = pd.read_csv(OLD_LABELS)
# В старом df были колонки: FileName, MI, Abnormal, History_MI, Normal
# Мы переименуем Abnormal в STTC и добавим CD, HYP (как 0)
old_df = old_df.rename(columns={'Abnormal': 'STTC'})
old_df['CD'] = 0
old_df['HYP'] = 0

# Сохраняем порядок колонок
cols = ['FileName', 'MI', 'STTC', 'History_MI', 'Normal', 'CD', 'HYP']
old_df = old_df[cols]
ptb_df_final = ptb_df[cols]

# Объединяем
final_df = pd.concat([old_df, ptb_df_final], ignore_index=True)
final_df.to_csv(NEW_LABELS, index=False)

print(f"Готово! Новая база меток создана: {NEW_LABELS}")
print(f"Всего записей: {len(final_df)} (Старых: {len(old_df)}, Новых: {len(ptb_df)})")
# Сохраним вспомогательный файл для рендеринга
ptb_df[['FileName', 'original_path']].to_csv('ptbxl_render_list.csv', index=False)
