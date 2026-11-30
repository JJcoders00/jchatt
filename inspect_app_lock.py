with open('js/screens-extra.js', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("add('app-lock'")
print(text[idx:idx+1500])

idx2 = text.find("add('lockscreen'")
print(text[idx2:idx2+1000])
