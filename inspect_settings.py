with open('js/screens-core.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("'settings': function")
print(text[idx:idx+1500])
