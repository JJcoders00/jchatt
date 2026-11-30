with open('js/crypto-and-assets.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('var IC = {')
print(text[idx:idx+1500])
