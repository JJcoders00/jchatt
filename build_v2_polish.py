# build_v2_polish.py
import re
import os

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Add Intro CSS to <style>
intro_css = """
      /* ===== SOVEREIGN INTRO WALKTHROUGH OVERLAY ===== */
      .intro-overlay {
        position: fixed;
        inset: 0;
        background: radial-gradient(circle at 50% 20%, #0d2a3a 0%, #06151f 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 99999;
        font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        color: #fff;
      }
      .intro-card {
        width: 100%;
        max-width: 440px;
        background: rgba(13, 37, 53, 0.95);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(130, 216, 47, 0.25);
        border-radius: 28px;
        padding: 28px 24px 24px;
        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6), 0 0 30px rgba(130, 216, 47, 0.08);
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        position: relative;
        overflow: hidden;
      }
      .intro-mascot-img {
        width: 88px;
        height: 88px;
        object-fit: contain;
        filter: drop-shadow(0 8px 16px rgba(0,0,0,0.4));
        margin-bottom: 8px;
        animation: floatMascot 3s ease-in-out infinite;
      }
      @keyframes floatMascot {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-6px); }
      }
      .intro-brand {
        font-size: 26px;
        font-weight: 800;
        letter-spacing: -0.5px;
        color: #fff;
      }
      .intro-tagline {
        font-size: 13px;
        color: #82d82f;
        font-weight: 600;
        margin-top: 2px;
        margin-bottom: 20px;
      }
      .intro-slides-viewport {
        width: 100%;
        min-height: 140px;
        display: flex;
        position: relative;
        overflow: hidden;
      }
      .intro-slide {
        width: 100%;
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        animation: fadeInSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .intro-slide.active {
        display: flex;
      }
      @keyframes fadeInSlide {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .intro-slide-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(130, 216, 47, 0.12);
        border: 1px solid rgba(130, 216, 47, 0.3);
        color: #82d82f;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .intro-slide-title {
        font-size: 18px;
        font-weight: 700;
        color: #f0fdf4;
        margin: 4px 0 0;
      }
      .intro-slide-desc {
        font-size: 13px;
        line-height: 1.5;
        color: #9cb3c1;
        max-width: 340px;
        margin: 0;
      }
      .intro-dots {
        display: flex;
        gap: 8px;
        margin: 20px 0 18px;
      }
      .intro-dot {
        width: 8px;
        height: 8px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.2);
        transition: all 0.25s ease;
        cursor: pointer;
      }
      .intro-dot.active {
        width: 24px;
        background: #82d82f;
      }
      .intro-actions {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .btn-intro-next {
        width: 100%;
        height: 46px;
        background: #82d82f;
        color: #071924;
        border: none;
        border-radius: 14px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s, background 0.15s;
      }
      .btn-intro-next:hover {
        background: #9cf53d;
        transform: translateY(-1px);
      }
      .btn-intro-skip {
        background: none;
        border: none;
        color: #8295a5;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        padding: 4px;
        transition: color 0.15s;
      }
      .btn-intro-skip:hover {
        color: #fff;
      }
"""

if '.intro-overlay {' not in html:
    html = html.replace('</style>', intro_css + '\n    </style>', 1)
    print("Added Intro CSS")

# 2. Add Intro functions
intro_js = """
      /* ===== INTRO WALKTHROUGH ===== */
      function renderIntroWalkthrough() {
        const slide = STATE.introSlide || 0;
        return `
          <div class="intro-overlay">
            <div class="intro-card">
              <div class="intro-header">
                <div class="intro-mascot-wrap">
                  <img src="${ASSETS.hero}" alt="JChatt Polar Bear" class="intro-mascot-img">
                </div>
                <div class="intro-brand">jchatt</div>
                <div class="intro-tagline">Privacy is better than WhatsApp.</div>
              </div>

              <div class="intro-slides-viewport">
                <div class="intro-slide ${slide === 0 ? 'active' : ''}" data-slide="0">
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
                </div>
              </div>

              <div class="intro-dots">
                <span class="intro-dot ${slide === 0 ? 'active' : ''}" data-idx="0"></span>
                <span class="intro-dot ${slide === 1 ? 'active' : ''}" data-idx="1"></span>
                <span class="intro-dot ${slide === 2 ? 'active' : ''}" data-idx="2"></span>
              </div>

              <div class="intro-actions">
                <button type="button" class="btn-intro-next" id="btn-intro-next">${slide === 2 ? '🚀 Enter Sovereign Realm' : 'Next ➔'}</button>
                <button type="button" class="btn-intro-skip" id="btn-intro-skip">Skip to Entrance</button>
              </div>
            </div>
          </div>
        `;
      }

      function bindIntroEvents() {
        STATE.introSlide = STATE.introSlide || 0;
        
        const finishIntro = () => {
          localStorage.setItem('jchatt_intro_completed', 'true');
          STATE.introSlide = 0;
          renderApp();
        };

        document.getElementById('btn-intro-skip')?.addEventListener('click', finishIntro);

        document.getElementById('btn-intro-next')?.addEventListener('click', () => {
          if ((STATE.introSlide || 0) < 2) {
            STATE.introSlide = (STATE.introSlide || 0) + 1;
            renderApp();
          } else {
            finishIntro();
          }
        });

        document.querySelectorAll('.intro-dot').forEach(dot => {
          dot.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.getAttribute('data-idx') || '0', 10);
            STATE.introSlide = idx;
            renderApp();
          });
        });
      }
"""

if 'function renderIntroWalkthrough' not in html:
    html = html.replace('/* ===== VIEW RENDERING ===== */', '/* ===== VIEW RENDERING ===== */\n' + intro_js, 1)
    print("Added Intro JS functions")

# 3. Update renderApp to show Intro if not completed
old_render_app = """    function renderApp() {
      const root = document.getElementById('app-root');
      if (!root) return;

      if (!STATE.user) {
        root.innerHTML = renderAuthScreen();
        bindAuthEvents();
      } else {"""

new_render_app = """    function renderApp() {
      const root = document.getElementById('app-root');
      if (!root) return;

      if (!STATE.user) {
        if (!localStorage.getItem('jchatt_intro_completed') && STATE.showIntro !== false) {
          root.innerHTML = renderIntroWalkthrough();
          bindIntroEvents();
          return;
        }
        root.innerHTML = renderAuthScreen();
        bindAuthEvents();
      } else {"""

if 'if (!localStorage.getItem(\'jchatt_intro_completed\')' not in html:
    # Use regex to replace renderApp cleanly
    html = re.sub(
        r'function renderApp\(\)\s*\{\s*const root = document\.getElementById\(\'app-root\'\);\s*if \(!root\) return;\s*if \(!STATE\.user\) \{',
        '''function renderApp() {
      const root = document.getElementById('app-root');
      if (!root) return;

      if (!STATE.user) {
        if (!localStorage.getItem('jchatt_intro_completed') && STATE.showIntro !== false) {
          root.innerHTML = renderIntroWalkthrough();
          bindIntroEvents();
          return;
        }''',
        html
    )
    print("Updated renderApp with intro check")

# 4. Enhance showErr with interactive 1-tap resolution buttons
old_show_err = """        const showErr = (msg, isNetwork = false) => {
          if (!errBanner) return;
          errBanner.style.display = 'block';
          const str = String(msg || '');
          const isNet = isNetwork || str.includes('Cannot reach') || str.includes('Failed to fetch') || str.includes('NetworkError') || str.includes('Relay unreachable');
          if (isNet) {
            errBanner.innerHTML = `
              <div style="display:flex;flex-direction:column;gap:6px;text-align:left">
                <span>⚠️ <b>Relay Server Unreachable:</b> Cannot connect to JChatt server.</span>
                <div style="font-size:11px;opacity:0.85">The cloud tunnel or Wi-Fi IP may have changed.</div>
                <button type="button" id="btn-err-open-server" style="background:var(--lime);color:var(--bg);border:none;padding:8px 12px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;align-self:flex-start;margin-top:2px">
                  ⚙️ Tap Here to Test / Change Relay Server
                </button>
              </div>
            `;
            document.getElementById('btn-err-open-server')?.addEventListener('click', () => {
              openServerConfigModal();
            });
          } else {
            errBanner.textContent = str;
          }
        };"""

new_show_err = """        const showErr = (msg, isNetwork = false, options = null) => {
          if (!errBanner) return;
          errBanner.style.display = 'block';
          const str = String(msg || '');
          const isNet = isNetwork || str.includes('Cannot reach') || str.includes('Failed to fetch') || str.includes('NetworkError') || str.includes('Relay unreachable') || str.includes('All relay servers unreachable');

          if (options && options.actionLabel && options.action) {
            errBanner.innerHTML = `
              <div style="display:flex;flex-direction:column;gap:8px;text-align:left">
                <span>${str}</span>
                <button type="button" id="btn-custom-err-action" style="background:var(--lime);color:var(--ink);border:none;padding:8px 14px;border-radius:10px;font-weight:700;font-size:12px;cursor:pointer;align-self:flex-start">
                  ${options.actionLabel}
                </button>
              </div>
            `;
            document.getElementById('btn-custom-err-action')?.addEventListener('click', options.action);
            return;
          }

          if (isNet) {
            errBanner.innerHTML = `
              <div style="display:flex;flex-direction:column;gap:8px;text-align:left">
                <span>⚠️ <b>Connection Alert:</b> Unable to reach relay server.</span>
                <div style="font-size:11px;opacity:0.85">If you are on the same Wi-Fi, tap below to connect to your local machine:</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px">
                  <button type="button" id="btn-err-lan-direct" style="background:var(--lime);color:var(--ink);border:none;padding:6px 10px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer">
                    🏠 Connect via Wi-Fi (192.168.1.107)
                  </button>
                  <button type="button" id="btn-err-open-server" style="background:rgba(255,255,255,0.12);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:6px 10px;border-radius:8px;font-weight:600;font-size:11px;cursor:pointer">
                    ⚙️ Relay Settings
                  </button>
                </div>
              </div>
            `;
            document.getElementById('btn-err-lan-direct')?.addEventListener('click', () => {
              localStorage.setItem('jchatt_server_url', 'http://192.168.1.107:5174');
              localStorage.setItem('jchatt_working_relay', 'http://192.168.1.107:5174');
              ENDPOINTS = getActiveEndpoints();
              showToast('Switched to Wi-Fi LAN: 192.168.1.107:5174');
              renderApp();
            });
            document.getElementById('btn-err-open-server')?.addEventListener('click', () => {
              openServerConfigModal();
            });
          } else {
            errBanner.textContent = str;
          }
        };"""

if 'btn-err-lan-direct' not in html:
    # Replace showErr
    pattern = r'const showErr = \(msg, isNetwork = false\) => \{[\s\S]*?errBanner\.textContent = str;\s*\}\s*\};'
    html = re.sub(pattern, new_show_err, html)
    print("Enhanced showErr with 1-tap LAN connect")

# 5. Enhance Login submit with auto-create fallback
old_login_submit = """        // Login submit
        document.getElementById('btn-submit-login')?.addEventListener('click', async () => {
          const handle = document.getElementById('login-handle')?.value.trim();
          const pin = document.getElementById('login-pin')?.value.trim();
          if (!handle) return showErr('Please enter your sovereign handle.');
          if (!pin) return showErr('Please enter your PIN.');

          try {
            const res = await apiFetch('/api/auth/login', {
              method: 'POST',
              body: JSON.stringify({ username: handle, pin: pin })
            });
            if (res.success && res.user) {
              localStorage.setItem('jchatt_user', JSON.stringify(res.user));
              STATE.user = res.user;
              renderApp();
              connectWebSocket();
            }
          } catch (err) {
            showErr(err.data?.error || err.message, err.isNetworkError);
          }
        });"""

new_login_submit = """        // Login submit with smart seamless creation
        document.getElementById('btn-submit-login')?.addEventListener('click', async () => {
          const handle = document.getElementById('login-handle')?.value.trim();
          const pin = document.getElementById('login-pin')?.value.trim();
          if (!handle) return showErr('Please enter your sovereign handle.');
          if (!pin) return showErr('Please enter your PIN.');

          try {
            const res = await apiFetch('/api/auth/login', {
              method: 'POST',
              body: JSON.stringify({ username: handle, pin: pin })
            });
            if (res.success && res.user) {
              localStorage.setItem('jchatt_user', JSON.stringify(res.user));
              STATE.user = res.user;
              renderApp();
              connectWebSocket();
            }
          } catch (err) {
            if (err.data && err.data.code === 'USER_NOT_FOUND') {
              showErr(`Account @${handle.replace(/^@/,'')} is not registered yet.`, false, {
                actionLabel: `✨ Tap to Create @${handle.replace(/^@/,'')} & Enter`,
                action: async () => {
                  try {
                    const autoRes = await apiFetch('/api/auth/login', {
                      method: 'POST',
                      body: JSON.stringify({ username: handle, pin: pin, autoCreate: true })
                    });
                    if (autoRes.success && autoRes.user) {
                      localStorage.setItem('jchatt_user', JSON.stringify(autoRes.user));
                      STATE.user = autoRes.user;
                      showToast(`Sovereign Account @${handle.replace(/^@/,'')} created!`);
                      renderApp();
                      connectWebSocket();
                    }
                  } catch (e) {
                    showErr(e.data?.error || e.message);
                  }
                }
              });
            } else {
              showErr(err.data?.error || err.message, err.isNetworkError);
            }
          }
        });"""

if 'USER_NOT_FOUND' not in html:
    pattern_login = r'// Login submit[\s\S]*?showErr\(err\.data\?\.error \|\| err\.message, err\.isNetworkError\);\s*\}\s*\}\);'
    html = re.sub(pattern_login, new_login_submit, html)
    print("Enhanced login submit with 1-tap create fallback")

# 6. Lower candidate timeout from 4000 to 2000 in apiFetch
html = html.replace('setTimeout(() => controller.abort(), 4000);', 'setTimeout(() => controller.abort(), 2000);')

# 7. Add Replay Walkthrough button in Settings modal if present
if 'btn-replay-intro' not in html and 'btn-logout' in html:
    replay_btn = """<button class="btn-primary" id="btn-replay-intro" style="background:rgba(255,255,255,0.08);color:#fff;margin-bottom:8px">🎬 Replay Welcome Walkthrough</button>\n                """
    html = html.replace('<button class="btn-primary" id="btn-logout"', replay_btn + '<button class="btn-primary" id="btn-logout"', 1)
    
    replay_event = """        document.getElementById('btn-replay-intro')?.addEventListener('click', () => {
          localStorage.removeItem('jchatt_intro_completed');
          localStorage.removeItem('jchatt_user');
          STATE.user = null;
          STATE.introSlide = 0;
          const modal = document.getElementById('settings-modal');
          if (modal) modal.style.display = 'none';
          renderApp();
        });\n"""
    html = html.replace("document.getElementById('btn-logout')?.addEventListener('click'", replay_event + "        document.getElementById('btn-logout')?.addEventListener('click'", 1)
    print("Added Replay Walkthrough button to Settings")

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("SUCCESSFULLY SAVED jchatt_web_v2/index.html!")
