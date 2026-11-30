with open('jchatt_web_v2/dist/landing.html', 'r', encoding='utf-8') as f:
    orig = f.read()

orig = orig.replace('href="./app-debug.apk"', 'href="https://jjcoders00.github.io/jchatt/app-debug.apk" download="app-debug.apk"')
orig = orig.replace('href="https://jjcoders00.github.io/jchatt/app-debug.apk"', 'href="https://jjcoders00.github.io/jchatt/app-debug.apk" download="app-debug.apk"')
orig = orig.replace('overflow-x: hidden;', 'overflow-x: hidden; overflow-y: auto;')

with open('jchatt_web_v2/dist/landing.html', 'w', encoding='utf-8') as f:
    f.write(orig)
with open('landing.html', 'w', encoding='utf-8') as f:
    f.write(orig)
with open('dist/landing.html', 'w', encoding='utf-8') as f:
    f.write(orig)

print('Updated landing.html in all directories!')
