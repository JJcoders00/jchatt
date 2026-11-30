with open('styles.css', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('.msgs {')
if idx != -1:
    print(text[idx:idx+400])
else:
    print('.msgs { not found')
