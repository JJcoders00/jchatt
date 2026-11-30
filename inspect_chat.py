with open('js/screens-core.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("'chat': function")
if idx == -1:
    idx = text.find('"chat": function')
print(text[idx:idx+2000])
