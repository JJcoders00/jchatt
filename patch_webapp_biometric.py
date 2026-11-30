with open('js/web-and-app.js', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Add tryBiometricUnlock before var ACT = {
target_act = '  // --- Action Dispatcher ---\n  var ACT = {'
biometric_func = '''  function tryBiometricUnlock() {
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var Bio = Plugins && (Plugins.BiometricAuth || (Cap && Cap.Plugins && Cap.Plugins.BiometricAuth));
      if (Bio && Bio.authenticate) {
        Bio.authenticate({
          title: 'Unlock JChatt',
          subtitle: 'Touch the fingerprint sensor or confirm face'
        }).then(function (res) {
          if (res && res.success) {
            LV.locked = false;
            LV.pinBuffer = '';
            LV.pinError = '';
            if (global.JCSOUND && global.JCSOUND.playMsgReceived) {
              try { global.JCSOUND.playMsgReceived(); } catch (e) {}
            }
            toast('Unlocked with Fingerprint');
            go('chats', 'pop');
          } else if (res && res.error) {
            console.log('Biometric auth:', res.error);
          }
        }).catch(function (err) {
          console.log('Biometric error:', err);
        });
      } else {
        toast('Fingerprint sensor active on device');
      }
    } catch (e) {
      console.log('Biometric error:', e);
    }
  }

  // --- Action Dispatcher ---
  var ACT = {
    dobioauth: function () {
      tryBiometricUnlock();
    },'''

if target_act in text:
    text = text.replace(target_act, biometric_func)
    print('Added tryBiometricUnlock and dobioauth to ACT!')
else:
    print('target_act not found in web-and-app.js')

# 2. Update tg to handle biometric toggle
old_tg = '''    tg: function (el) {
      var k = el.getAttribute('data-k');
      LV.settings[k] = !LV.settings[k];
      LV.save();
      applyRootTheme();
      render();
    },'''

new_tg = '''    tg: function (el) {
      var k = el.getAttribute('data-k');
      LV.settings[k] = !LV.settings[k];
      if (k === 'biometric' && LV.settings.biometric) {
        LV.settings.appLock = true;
        tryBiometricUnlock();
      }
      LV.save();
      applyRootTheme();
      render();
    },'''

if old_tg in text:
    text = text.replace(old_tg, new_tg)
    print('Updated tg to handle biometric toggle!')
else:
    print('old_tg not found')

# 3. Update locknow to trigger biometric prompt
old_locknow = "locknow: function () { LV.locked = true; go('lockscreen', 'push'); },"
new_locknow = "locknow: function () { LV.locked = true; go('lockscreen', 'push'); if (LV.settings.biometric) setTimeout(tryBiometricUnlock, 350); },"

if old_locknow in text:
    text = text.replace(old_locknow, new_locknow)
    print('Updated locknow!')

# 4. Update decideInitialRoute for biometric
old_route_lock = "} else if (LV.settings.appLock && LV.settings.lockPin) {\n        LV.locked = true;\n        go('lockscreen', 'tab');\n      } else {"
new_route_lock = "} else if (LV.settings.appLock && (LV.settings.lockPin || LV.settings.biometric)) {\n        LV.locked = true;\n        go('lockscreen', 'tab');\n        if (LV.settings.biometric) setTimeout(tryBiometricUnlock, 350);\n      } else {"

if old_route_lock in text:
    text = text.replace(old_route_lock, new_route_lock)
    print('Updated decideInitialRoute for biometric!')
else:
    print('old_route_lock not found')

# 5. Add appStateChange listener in boot()
old_boot = "function boot() {\n    applyRootTheme();"
new_boot = '''function boot() {
    applyRootTheme();
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var AppPlugin = Plugins && (Plugins.App || (Cap && Cap.Plugins && Cap.Plugins.App));
      if (AppPlugin && AppPlugin.addListener) {
        AppPlugin.addListener('appStateChange', function (state) {
          if (!state.isActive) {
            if (LV.settings.appLock || LV.settings.biometric) {
              LV.locked = true;
            }
          } else {
            if (LV.locked && (LV.settings.appLock || LV.settings.biometric)) {
              go('lockscreen', 'tab');
              if (LV.settings.biometric) setTimeout(tryBiometricUnlock, 350);
            }
          }
        });
      }
    } catch (e) {}'''

if old_boot in text:
    text = text.replace(old_boot, new_boot)
    print('Added appStateChange listener to boot()!')
else:
    print('old_boot not found')

with open('js/web-and-app.js', 'w', encoding='utf-8') as f:
    f.write(text)

print('web-and-app.js updated successfully!')
