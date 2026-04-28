import kagglehub
import pandas as pd
import os

print("Downloading dataset...")
path = kagglehub.dataset_download("rohsanyadav/smartphones-dataset")
print("Downloaded to:", path)

csv_files = []
for root, dirs, files in os.walk(path):
    for f in files:
        if f.endswith('.csv') or f.endswith('.xlsx') or f.endswith('.json'):
            csv_files.append(os.path.join(root, f))

print("\nFiles found:")
for f in csv_files:
    print(" -", f)

if csv_files:
    for enc in ['utf-8', 'latin-1', 'cp1252']:
        try:
            df = pd.read_csv(csv_files[0], encoding=enc)
            print(f"\nEncoding: {enc}")
            break
        except:
            continue

    print(f"Shape: {df.shape}")
    print(f"\nAll Columns ({len(df.columns)}):")
    for c in df.columns:
        print(f"  '{c}'")
    print("\nSample row:")
    print(df.iloc[0].to_string())
