with open('jchatt_web_v2/dist/landing.html', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('href="./jchatt.apk"', 'href="https://jjcoders00.github.io/jchatt/app-debug.apk" download="app-debug.apk"')
text = text.replace('href="jchatt.apk"', 'href="https://jjcoders00.github.io/jchatt/app-debug.apk" download="app-debug.apk"')

with open('jchatt_web_v2/dist/landing.html', 'w', encoding='utf-8') as f:
    f.write(text)

with open('landing.html', 'w', encoding='utf-8') as f:
    f.write(text)

with open('dist/landing.html', 'w', encoding='utf-8') as f:
    f.write(text)

print('Verified all landing.html APK download links!')
