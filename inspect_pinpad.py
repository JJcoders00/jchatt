with open('js/screens-extra.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function pinPad(')
print(text[idx:idx+1500])
