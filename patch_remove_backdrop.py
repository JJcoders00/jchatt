# -*- coding: utf-8 -*-
with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('backdrop-filter: blur(8px);', '/* backdrop-filter: blur(8px); */')

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Replaced backdrop-filter with clean CSS comment")
