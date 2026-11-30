with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if "case 'inbox':" in line or "case 'chats':" in line:
            print(f'{i+1}: {line.strip()[:100]}')
