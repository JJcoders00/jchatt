with open('js/sound-engine.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace sendNotification implementation to ensure channel exists and sound/vibration are reliable
old_func = '''function sendNotification(title, body, icon) {
    // 1. Android Capacitor Native Push / Local Notifications
    try {
      var Cap = global.Capacitor;
      var Plugins = Cap && (Cap.Plugins || (global.CapacitorCustomPlatform && global.CapacitorCustomPlatform.plugins));
      var LocalNotifs = Plugins && (Plugins.LocalNotifications || (Cap.Plugins && Cap.Plugins.LocalNotifications));
      if (LocalNotifs && LocalNotifs.schedule) {
        LocalNotifs.schedule({
          notifications: [{
            title: title || 'JChatt',
            body: body || '',
            id: Math.floor(Math.random() * 100000) + 1,
            schedule: { at: new Date(Date.now() + 100) },
            sound: 'beep.wav',
            attachments: null,
            actionTypeId: '',
            extra: null
          }]
        }).catch(function () {});
      }
    } catch (err) {}

    // 2. Standard Web & PWA Notification API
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
    }
  }'''

new_func = '''function ensureNotificationChannel() {
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var LN = Plugins && (Plugins.LocalNotifications || (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications));
      if (LN && LN.createChannel) {
        LN.createChannel({
          id: 'jchatt_messages',
          name: 'JChatt Messages',
          description: 'Encrypted message alerts',
          importance: 5,
          visibility: 1,
          vibration: true
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function startForegroundKeepalive() {
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var FS = Plugins && (Plugins.ForegroundService || (Cap && Cap.Plugins && Cap.Plugins.ForegroundService));
      if (FS && FS.startForegroundService) {
        FS.startForegroundService({
          id: 7771,
          title: 'JChatt Sovereign Sync',
          body: 'Connected for private calls & messages',
          smallIcon: 'ic_launcher',
          silent: true
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function sendNotification(title, body, icon) {
    ensureNotificationChannel();
    // 1. Android Capacitor Native Local Notification
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var LocalNotifs = Plugins && (Plugins.LocalNotifications || (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications));
      if (LocalNotifs && LocalNotifs.schedule) {
        LocalNotifs.schedule({
          notifications: [{
            title: title || 'JChatt',
            body: body || '',
            id: Math.floor(Math.random() * 900000) + 1000,
            channelId: 'jchatt_messages',
            smallIcon: 'ic_launcher',
            schedule: { at: new Date(Date.now() + 50) },
            extra: null
          }]
        }).catch(function () {});
      }
    } catch (err) {}

    // 2. Standard Web & PWA Notification API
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
    }
  }'''

if old_func in text:
    text = text.replace(old_func, new_func)
    text = text.replace('sendNotification: sendNotification,', 'sendNotification: sendNotification,\n    ensureNotificationChannel: ensureNotificationChannel,\n    startForegroundKeepalive: startForegroundKeepalive,')
    with open('js/sound-engine.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('sound-engine.js updated successfully!')
else:
    print('old_func not found!')
