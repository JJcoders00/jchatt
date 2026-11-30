with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('async function connectWithHandle')
print(text[pos+400:pos+1200].encode('ascii', errors='replace').decode('ascii'))
