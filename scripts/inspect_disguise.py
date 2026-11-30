import re

with open('js/screens-extra.js', 'r', encoding='utf-8') as f:
    text = f.read()

for m in re.finditer(r'add\([\'"]([^\'"]+)[\'"]', text):
    name = m.group(1)
    if any(k in name for k in ['fake', 'calc', 'disguise', 'note', 'clock', 'lock', 'vault']):
        print('Screen:', name)

with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    wtext = f.read()

for m in re.finditer(r'disguise', wtext, re.IGNORECASE):
    start = max(0, m.start() - 50)
    end = min(len(wtext), m.end() + 100)
    print('Match in web-and-app.js:\n', wtext[start:end], '\n---')
