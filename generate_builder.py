# generate_builder.py
with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Protect any triple quotes if present
# Use triple double quotes for the python multiline string
builder_code = '''import os
import shutil

print("=== BUILDING JCHATT ULTIMATE SOVEREIGN MESSENGER ===")

HTML_CONTENT = """''' + content + '''"""

destinations = [
    'index.html',
    'jchatt_web_v2/index.html',
    'jchatt_web_v2/dist/index.html',
    'dist/index.html',
    'android/app/src/main/assets/public/index.html',
    'jchatt_web_v2/android/app/src/main/assets/public/index.html'
]

for dest in destinations:
    dir_name = os.path.dirname(dest)
    if dir_name and not os.path.exists(dir_name):
        os.makedirs(dir_name, exist_ok=True)
    with open(dest, 'w', encoding='utf-8') as f:
        f.write(HTML_CONTENT)
    print(f"Deployed successfully: {dest}")

print("=== ALL DESTINATIONS DEPLOYED WITH FULL KILLER PRIVACY SUITE ===")
'''

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(builder_code)

print("Generated build_ultimate_jchatt.py successfully!")
