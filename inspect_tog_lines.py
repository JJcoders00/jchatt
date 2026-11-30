with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [l for l in text.splitlines() if 'tog' in l and ':' in l]
print(matches[:15])
