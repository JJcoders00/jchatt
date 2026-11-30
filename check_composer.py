with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos = 165300
print(text[pos:pos+300].encode('ascii', errors='replace').decode('ascii'))
