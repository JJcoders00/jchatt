with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function decideInitialRoute(')
print(text[idx:idx+1000])
