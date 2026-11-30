with open('js/screens-extra.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''    function pinPad(title, sub, mode, backTo) {
      var len = (LV.pinBuffer || '').length;
      var dots = [0, 1, 2, 3].map(function (i) {
        return '<i class="' + (i < len ? 'f' : '') + '"></i>';
      }).join('');
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok'];
      return '<div class="scr" style="background:var(--ink);color:#fff">'
        + hdr(title, sub, backTo ? backBtn(backTo) : '', '')
        + '<div style="flex:1;display:grid;place-content:center;gap:14px;padding:18px;text-align:center">'
        + JCA.mascot('secret', 76)
        + '<div class="pin">' + dots + '</div>'
        + (LV.pinError ? '<div class="err-inline">' + E(LV.pinError) + '</div>' : '<p class="mute" style="font-size:12px">Enter 4 digits</p>')
        + '<div class="keys">'
        + keys.map(function (k) {
          if (k === 'back') return '<button data-act="key" data-m="' + mode + '" data-v="del">' + I('back', 18) + '</button>';
          if (k === 'ok') return '<button data-act="key" data-m="' + mode + '" data-v="clr" style="font-size:12px">CLR</button>';
          return '<button data-act="key" data-m="' + mode + '" data-v="' + k + '">' + k + '</button>';
        }).join('')
        + '</div></div></div>';
    }'''

replacement = '''    function pinPad(title, sub, mode, backTo) {
      var len = (LV.pinBuffer || '').length;
      var dots = [0, 1, 2, 3].map(function (i) {
        return '<i class="' + (i < len ? 'f' : '') + '"></i>';
      }).join('');
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok'];
      var bioBtn = (mode === 'app' || LV.settings.biometric)
        ? '<button class="btn" style="margin-top:16px;background:#00a884;color:#fff;border-radius:24px;box-shadow:0 3px 0 #075e54;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;font-weight:700" data-act="dobioauth">'
          + I('fingerprint', 20) + ' Touch Fingerprint Sensor'
          + '</button>'
        : '';
      return '<div class="scr" style="background:var(--ink);color:#fff">'
        + hdr(title, sub, backTo ? backBtn(backTo) : '', '')
        + '<div style="flex:1;display:grid;place-content:center;gap:14px;padding:18px;text-align:center">'
        + JCA.mascot('secret', 76)
        + '<div class="pin">' + dots + '</div>'
        + (LV.pinError ? '<div class="err-inline">' + E(LV.pinError) + '</div>' : '<p class="mute" style="font-size:12px">Enter 4 digits or use fingerprint</p>')
        + '<div class="keys">'
        + keys.map(function (k) {
          if (k === 'back') return '<button data-act="key" data-m="' + mode + '" data-v="del">' + I('back', 18) + '</button>';
          if (k === 'ok') return '<button data-act="key" data-m="' + mode + '" data-v="clr" style="font-size:12px">CLR</button>';
          return '<button data-act="key" data-m="' + mode + '" data-v="' + k + '">' + k + '</button>';
        }).join('')
        + '</div>'
        + bioBtn
        + '</div></div>';
    }'''

if target in text:
    text = text.replace(target, replacement)
    with open('js/screens-extra.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Updated pinPad in screens-extra.js!')
else:
    print('pinPad target not found in screens-extra.js')
