with open('js/screens-core.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("'shield': function")
if idx != -1:
    print(text[idx:idx+1500])
else:
    print('shield not found')
