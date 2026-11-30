with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

idx = 0
while True:
    idx = text.find('search-input', idx)
    if idx == -1:
        break
    print('Found at', idx)
    print(repr(text[idx-40:idx+200]))
    print('='*40)
    idx += len('search-input')
