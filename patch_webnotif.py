with open('js/sound-engine.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''    // 2. Standard Web & PWA Notification API
    if (global.Notification && Notification.permission === 'granted') {
      try {
        var n = new Notification(title, {
          body: body || '',
          icon: icon || './favicon.svg',
          badge: './favicon.svg'
        });
        n.onclick = function () {
          global.focus();
          n.close();
        };
      } catch (e) {}
    }'''

replacement = '''    // 2. Standard Web & PWA Notification API
    try {
      if (global.Notification) {
        if (Notification.permission === 'granted') {
          var n = new Notification(title, {
            body: body || '',
            icon: icon || './favicon.svg',
            badge: './favicon.svg'
          });
          n.onclick = function () {
            global.focus();
            n.close();
          };
        } else if (Notification.permission === 'default' && Notification.requestPermission) {
          Notification.requestPermission().then(function (perm) {
            if (perm === 'granted') {
              new Notification(title, {
                body: body || '',
                icon: icon || './favicon.svg'
              });
            }
          }).catch(function () {});
        }
      }
    } catch (e) {}'''

if target in text:
    text = text.replace(target, replacement)
    with open('js/sound-engine.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('sound-engine.js web notification fallback updated!')
else:
    print('web notification target not found!')
