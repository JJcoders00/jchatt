with open('js/screens-core.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = "        + '<div class=\"card\">' + togRow('lock', 'lime', 'App Lock PIN', 'Ask for 4-digit PIN on open', s.appLock, 'appLock') + '</div>'"

replacement = "        + '<div class=\"card\">' + togRow('fingerprint', 'lime', 'Fingerprint / Face Unlock', 'Touch fingerprint sensor to open', s.biometric, 'biometric') + togRow('lock', 'lime', 'App Lock PIN', 'Ask for 4-digit PIN on open', s.appLock, 'appLock') + '</div>'"

if target in text:
    text = text.replace(target, replacement)
    with open('js/screens-core.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Added Fingerprint toggle to secure-device!')
else:
    print('Target not found in screens-core.js')
