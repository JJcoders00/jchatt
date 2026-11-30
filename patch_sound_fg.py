with open('js/sound-engine.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''  function startForegroundKeepalive() {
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
  }'''

replacement = '''  function startForegroundKeepalive() {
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
          silent: true,
          serviceType: 1
        }).catch(function (err) {
          console.log('ForegroundService start err:', err);
        });
      }
    } catch (e) {}
  }'''

if target in text:
    text = text.replace(target, replacement)
    with open('js/sound-engine.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Updated startForegroundKeepalive with serviceType: 1!')
else:
    print('startForegroundKeepalive target not found')
