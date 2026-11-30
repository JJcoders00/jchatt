with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [l for l in text.splitlines() if 'locknow:' in l]
print(matches)
idx = text.find('locknow:')
print(text[idx-200:idx+200])
