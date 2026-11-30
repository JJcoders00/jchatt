with open('js/sound-engine.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('function startForegroundKeepalive')
print(text[idx:idx+1200])
