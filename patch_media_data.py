# -*- coding: utf-8 -*-
with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

target = "media_data: mediaData,"
replacement = "media_data: (mediaData && typeof mediaData === 'object') ? JSON.stringify(mediaData) : mediaData,"

if target in text:
    text = text.replace(target, replacement, 1)
    print("Replaced media_data in build_ultimate_jchatt.py")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Saved build_ultimate_jchatt.py")
