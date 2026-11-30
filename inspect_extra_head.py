with open('js/screens-extra.js', 'r', encoding='utf-8') as f:
    text = f.read()

print('Length of screens-extra:', len(text))
for line in text.splitlines()[:40]:
    print(line)
