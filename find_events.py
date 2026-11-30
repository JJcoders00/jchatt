with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

lines = text.splitlines()
for i, l in enumerate(lines):
    if "Engine.on(" in l or "reason ===" in l or "boot(" in l:
        print(f'{i+1}: {l}')
