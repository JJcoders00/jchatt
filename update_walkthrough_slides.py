with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    c = f.read()

target = '''                <div class="intro-slide ${slide === 0 ? 'active' : ''}" data-slide="0">
                  <div class="intro-slide-badge">🛡️ Zero Surveillance</div>
                  <h3 class="intro-slide-title">True Sovereign Privacy</h3>
                  <p class="intro-slide-desc">No phone numbers required. No corporate data collection. Real SQLite database persistence with self-sovereign control.</p>
                </div>
                <div class="intro-slide ${slide === 1 ? 'active' : ''}" data-slide="1">
                  <div class="intro-slide-badge">🔒 Tactical Masquerade</div>
                  <h3 class="intro-slide-title">Secret Vault & Decoy PINs</h3>
                  <p class="intro-slide-desc">Type <b>7777</b> in Search to open your Secret Vault. Type <b>9999</b> under coercion for a harmless Decoy inbox. Unlock Calculator disguise with <b>314159=</b>.</p>
                </div>
                <div class="intro-slide ${slide === 2 ? 'active' : ''}" data-slide="2">
                  <div class="intro-slide-badge">🔥 Ephemeral Incineration</div>
                  <h3 class="intro-slide-title">Self-Destruct & View-Once</h3>
                  <p class="intro-slide-desc">Timed disappearing messages (10s to 7 days) and view-once media that completely burns from memory immediately after opening.</p>
                </div>'''

replacement = '''                <div class="intro-slide ${slide === 0 ? 'active' : ''}" data-slide="0">
                  <div class="intro-slide-badge">🛡️ Zero Surveillance</div>
                  <h3 class="intro-slide-title">Zero Surveillance</h3>
                  <p class="intro-slide-desc">Privacy is better than WhatsApp. No phone numbers required. Zero corporate telemetry. Real SQLite database persistence with self-sovereign control.</p>
                </div>
                <div class="intro-slide ${slide === 1 ? 'active' : ''}" data-slide="1">
                  <div class="intro-slide-badge">🔒 Tactical Masquerade</div>
                  <h3 class="intro-slide-title">Secret Vault & Decoy PINs</h3>
                  <p class="intro-slide-desc">Type <b>7777</b> in Search to open your Secret Vault. Type <b>9999</b> under coercion for a harmless Decoy inbox. Unlock Calculator disguise with <b>314159=</b>.</p>
                </div>
                <div class="intro-slide ${slide === 2 ? 'active' : ''}" data-slide="2">
                  <div class="intro-slide-badge">🔥 Ephemeral Incineration</div>
                  <h3 class="intro-slide-title">Ephemeral & View-Once Media</h3>
                  <p class="intro-slide-desc">Timed disappearing messages (10s to 7 days) and view-once media that completely burns from memory immediately after opening.</p>
                </div>'''

if target in c:
    c = c.replace(target, replacement)
    with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
        f.write(c)
    print('UPDATED_INDEX')
else:
    c_n = c.replace('\r\n', '\n')
    t_n = target.replace('\r\n', '\n')
    if t_n in c_n:
        c_n = c_n.replace(t_n, replacement.replace('\r\n', '\n'))
        with open('jchatt_web_v2/index.html', 'w', encoding='utf-8', newline='\r\n') as f:
            f.write(c_n)
        print('UPDATED_INDEX_NORM')
    else:
        print('NOT FOUND')
