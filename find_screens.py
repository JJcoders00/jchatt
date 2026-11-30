with open('js/screens-core.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r"'([a-z0-9\-]+)': function", text)
print([m for m in matches if 'setting' in m or 'lock' in m or 'secure' in m or 'shield' in m])
