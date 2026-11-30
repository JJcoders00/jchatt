with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find("window.addEventListener('DOMContentLoaded'")
if pos == -1: pos = text.find("addEventListener('DOMContentLoaded'")
print('Position:', pos)
if pos != -1:
    print(text[pos:pos+600].encode('ascii', errors='replace').decode('ascii'))
