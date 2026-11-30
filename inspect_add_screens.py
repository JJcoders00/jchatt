with open('js/screens-extra.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r"add\('([a-z0-9\-]+)'", text)
print(matches)
