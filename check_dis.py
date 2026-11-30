with open(r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("act === 'exit-disguise'")
print(repr(text[idx-20:idx+450]))
