with open('js/crypto-and-assets.js', 'r', encoding='utf-8') as f:
    text = f.read()

print('fingerprint' in text)
print('fingerprint' in text.lower())
