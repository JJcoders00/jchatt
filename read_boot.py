with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(1540, 1565):
    print(f'{i+1}: {repr(lines[i])}')
