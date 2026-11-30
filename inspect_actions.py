with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('locknow: function')
print(text[idx-50:idx+600])
