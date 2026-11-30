with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''    if (reason === 'ready') {
      if (global.JCSOUND && global.JCSOUND.ensureAudio) global.JCSOUND.ensureAudio();'''

replacement = '''    if (reason === 'ready') {
      if (global.JCSOUND) {
        if (global.JCSOUND.ensureAudio) global.JCSOUND.ensureAudio();
        if (global.JCSOUND.ensureNotificationChannel) global.JCSOUND.ensureNotificationChannel();
        if (global.JCSOUND.startForegroundKeepalive) global.JCSOUND.startForegroundKeepalive();
      }'''

if target in text:
    text = text.replace(target, replacement)
    with open('js/web-and-app.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('web-and-app.js updated on ready!')
else:
    print('target not found in web-and-app.js!')
