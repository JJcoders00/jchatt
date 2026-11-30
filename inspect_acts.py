with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('ACTS = {')
if idx == -1:
    idx = text.find('ACT = {')
if idx == -1:
    idx = text.find('actions = {')
print(idx)
if idx != -1:
    print(text[idx-50:idx+200])
