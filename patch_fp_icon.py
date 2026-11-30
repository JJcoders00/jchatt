with open('js/crypto-and-assets.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = "var IC = {\n"
fp_icon = '    fingerprint: \'<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/><path d="M16 17v2"/><path d="M20 12a8 8 0 0 0-14.77-4.14"/><path d="M6 16.5a14 14 0 0 0 .5 3.5"/>\',\n'

if 'fingerprint:' not in text and target in text:
    text = text.replace(target, target + fp_icon)
    with open('js/crypto-and-assets.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Added fingerprint icon to IC!')
else:
    print('fingerprint icon already exists or target not found')
