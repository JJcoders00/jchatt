with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

print('appStateChange' in text)
print('addListener' in text)
