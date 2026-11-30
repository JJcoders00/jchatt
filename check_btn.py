with open(r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

idx = text.find("Establish Account & Generate Keys")
if idx != -1:
    print(text[idx-50:idx+300])
