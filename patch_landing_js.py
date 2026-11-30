with open('js/landing-page.js', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('href="./jchatt.apk" download="jchatt.apk"', 'href="https://jjcoders00.github.io/jchatt/app-debug.apk" download="app-debug.apk"')
text = text.replace('href="./jchatt.apk"', 'href="https://jjcoders00.github.io/jchatt/app-debug.apk" download="app-debug.apk"')

with open('js/landing-page.js', 'w', encoding='utf-8') as f:
    f.write(text)

with open('jchatt_web_v2/dist/js/landing-page.js', 'w', encoding='utf-8') as f:
    f.write(text)

with open('dist/js/landing-page.js', 'w', encoding='utf-8') as f:
    f.write(text)

print('Updated js/landing-page.js everywhere!')
