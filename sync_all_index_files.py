# sync_all_index_files.py
import shutil
import os

source = 'jchatt_web_v2/index.html'

targets = [
    'index.html',
    'jchatt_web_v2/dist/index.html',
    'dist/index.html',
    'android/app/src/main/assets/public/index.html',
    'jchatt_web_v2/android/app/src/main/assets/public/index.html'
]

for t in targets:
    d = os.path.dirname(t)
    if d:
        os.makedirs(d, exist_ok=True)
    shutil.copy2(source, t)
    print(f"Synced {source} -> {t} ({os.path.getsize(t)} bytes)")

# Also ensure capacitor.config.json has androidScheme: "http" in all locations
configs = [
    'jchatt_web_v2/capacitor.config.json',
    'jchatt_web_v2/android/app/src/main/assets/capacitor.config.json'
]
cfg_content = '''{
  "appId": "com.jjcoders.jchatt",
  "appName": "Jchatt",
  "webDir": "dist",
  "server": {
    "cleartext": true,
    "androidScheme": "http"
  }
}'''
for c in configs:
    os.makedirs(os.path.dirname(c), exist_ok=True)
    with open(c, 'w', encoding='utf-8') as f:
        f.write(cfg_content)
    print(f"Updated {c} with androidScheme: http")

print("ALL ASSETS & CONFIGS SYNCED DETERMINISTICALLY!")
