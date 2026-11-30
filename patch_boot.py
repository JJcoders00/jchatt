with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''  function boot() {
    applyRootTheme();'''

replacement = '''  function boot() {
    applyRootTheme();
    try {
      if (global.JCSOUND) {
        if (global.JCSOUND.ensureNotificationChannel) global.JCSOUND.ensureNotificationChannel();
        if (global.JCSOUND.startForegroundKeepalive) global.JCSOUND.startForegroundKeepalive();
      }
    } catch (e) {}'''

if target in text:
    text = text.replace(target, replacement)
    with open('js/web-and-app.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('web-and-app.js updated boot successfully!')
else:
    print('boot target not found!')
