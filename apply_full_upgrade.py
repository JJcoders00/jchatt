# apply_full_upgrade.py
import re
import sys
import shutil

# Make backup first
shutil.copyfile('build_ultimate_jchatt.py', 'build_ultimate_jchatt.py.bak')
print("Backup created at build_ultimate_jchatt.py.bak")

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Verify markers
start_marker = r'    /* ===== NETWORK ROUTING ===== */'
end_marker = r'    /* ===== MAIN WORKSPACE UI ===== */'

if start_marker not in content:
    print(f"ERROR: start_marker '{start_marker}' not found")
    sys.exit(1)

if end_marker not in content:
    print(f"ERROR: end_marker '{end_marker}' not found")
    sys.exit(1)

# Extract MINI_APPS from existing code so we preserve it 100%
mini_apps_match = re.search(r'    /\* ===== 39 LIFE-DOMAIN MINI-APPS DIRECTORY ===== \*/(.*?)\n    /\* ===== APPLICATION STATE ===== \*/', content, re.DOTALL)
if not mini_apps_match:
    print("ERROR: could not extract MINI_APPS")
    sys.exit(1)
mini_apps_code = mini_apps_match.group(1).strip()

new_network_and_auth_section = r'''    /* ===== NETWORK ROUTING & SOVEREIGN RELAY (SELF-HEALING) ===== */
    const DEFAULT_CLOUD_TUNNEL = 'https://tasty-trains-march.loca.lt';
    const DEFAULT_LAN_RELAY    = 'http://192.168.1.107:5174';

    /* Brand Mascot & Spec Onboarding Illustrations */
    const BEAR = `<ellipse cx="60" cy="114" rx="30" ry="5" fill="#000" opacity=".14"/><ellipse cx="42" cy="110" rx="11" ry="6.5" fill="#fff" stroke="#b9d0da" stroke-width="2.5"/><ellipse cx="78" cy="110" rx="11" ry="6.5" fill="#fff" stroke="#b9d0da" stroke-width="2.5"/><ellipse cx="60" cy="90" rx="31" ry="24" fill="#fff" stroke="#b9d0da" stroke-width="2.5"/><circle cx="34" cy="26" r="11" fill="#fff" stroke="#b9d0da" stroke-width="2.5"/><circle cx="86" cy="26" r="11" fill="#fff" stroke="#b9d0da" stroke-width="2.5"/><circle cx="34" cy="27" r="5" fill="#cfe0e8"/><circle cx="86" cy="27" r="5" fill="#cfe0e8"/><circle cx="60" cy="50" r="31" fill="#fff" stroke="#b9d0da" stroke-width="2.5"/><ellipse cx="60" cy="59" rx="15" ry="11.5" fill="#e3eef3"/><ellipse cx="60" cy="54" rx="6.5" ry="4.5" fill="#0a2230"/><path d="M60 58v5 M53 65q7 5 14 0" stroke="#0a2230" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="47" cy="45" r="4" fill="#0a2230"/><circle cx="73" cy="45" r="4" fill="#0a2230"/><circle cx="48.5" cy="43.5" r="1.4" fill="#fff"/><circle cx="74.5" cy="43.5" r="1.4" fill="#fff"/><circle cx="40" cy="58" r="4.5" fill="#ffc9b8" opacity=".6"/><circle cx="80" cy="58" r="4.5" fill="#ffc9b8" opacity=".6"/><rect x="33" y="73" width="54" height="12" rx="6" fill="#82d82f"/><rect x="68" y="79" width="11" height="22" rx="5" fill="#6cc01f"/><rect x="52" y="92" width="16" height="13" rx="3.5" fill="#0a2230"/><path d="M56 92v-3.5a4 4 0 0 1 8 0V92" stroke="#0a2230" stroke-width="2.8" fill="none"/><circle cx="60" cy="98.5" r="2" fill="#82d82f"/>`;

    const ILL = [
      `<svg viewBox="0 0 300 240" width="100%" aria-hidden="true"><circle cx="150" cy="122" r="104" fill="#e2f5cb"/><circle cx="48" cy="40" r="10" fill="#ff8a2b"/><rect x="96" y="28" width="108" height="184" rx="22" fill="#0a2230"/><rect x="104" y="44" width="92" height="152" rx="14" fill="#fff"/><rect x="112" y="58" width="56" height="22" rx="11" fill="#e5eaea"/><rect x="132" y="90" width="56" height="22" rx="11" fill="#0a2230"/><rect x="112" y="122" width="44" height="22" rx="11" fill="#e5eaea"/><rect x="128" y="154" width="60" height="22" rx="11" fill="#0a2230"/><circle cx="204" cy="62" r="28" fill="#82d82f" stroke="#fff" stroke-width="5"/><rect x="193" y="60" width="22" height="17" rx="4" fill="#0a2230"/><path d="M197 60v-5a7 7 0 0 1 14 0v5" stroke="#0a2230" stroke-width="3.5" fill="none"/><g transform="translate(4 112) scale(.74)">${BEAR}</g></svg>`,
      `<svg viewBox="0 0 300 240" width="100%" aria-hidden="true"><circle cx="150" cy="122" r="104" fill="#ffe9d2"/><rect x="40" y="42" width="170" height="46" rx="23" fill="#0a2230"/><rect x="100" y="104" width="160" height="46" rx="23" fill="#fff" stroke="#0a2230" stroke-width="3" stroke-dasharray="7 6" opacity=".7"/><rect x="48" y="166" width="130" height="46" rx="23" fill="#fff" stroke="#0a2230" stroke-width="3" stroke-dasharray="3 7" opacity=".35"/><circle cx="238" cy="60" r="32" fill="#ff8a2b" stroke="#fff" stroke-width="5"/><path d="M238 42v18l12 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="70" cy="64" r="5" fill="#82d82f"/><circle cx="96" cy="64" r="5" fill="#82d82f"/><circle cx="122" cy="64" r="5" fill="#82d82f"/><circle cx="270" cy="150" r="6" fill="#82d82f"/></svg>`,
      `<svg viewBox="0 0 300 240" width="100%" aria-hidden="true"><circle cx="150" cy="122" r="104" fill="#d8eef0"/><g transform="rotate(-5 150 124)"><rect x="46" y="62" width="208" height="124" rx="22" fill="#0a2230"/><circle cx="94" cy="108" r="26" fill="#82d82f"/><text x="94" y="119" text-anchor="middle" font-size="30" font-weight="800" fill="#0a2230" font-family="Sora,sans-serif">?</text><text x="134" y="104" font-size="12" fill="#8ea2ad" font-family="Sora,sans-serif">Mask</text><text x="134" y="124" font-size="16" font-weight="800" fill="#fff" font-family="Sora,sans-serif">@jx7k-92mq</text><rect x="70" y="150" width="150" height="8" rx="4" fill="#123140"/><rect x="70" y="166" width="90" height="8" rx="4" fill="#123140"/></g><circle cx="244" cy="62" r="30" fill="#fff" stroke="#ff8a2b" stroke-width="5"/><text x="244" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="#0a2230" font-family="Sora,sans-serif">+00</text><path d="M224 82L264 42" stroke="#ff8a2b" stroke-width="5" stroke-linecap="round"/></svg>`
    ];

    const WELCOME = [
      ['Only you and them can read it', 'End-to-end encrypted chats and calls. Not even JChatt can peek.'],
      ['Messages that disappear', 'Set a timer, or burn after reading. View-once photos vanish after one look.'],
      ['No phone number. Ever.', 'Chat with a private ID, and wear a different mask in every chat.']
    ];

    function isCapacitorOrNative() {
      return Boolean(
        window.Capacitor ||
        window.location.protocol === 'capacitor:' ||
        window.location.protocol === 'file:' ||
        (window.location.hostname === 'localhost' && !['5173', '5174'].includes(window.location.port))
      );
    }

    function getDeterministicChatId(u1, u2) {
      const a = String(u1 || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const b = String(u2 || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sorted = [a, b].sort();
      return `chat_${sorted[0]}_${sorted[1]}`;
    }

    function getCustomServerUrl() {
      const val = localStorage.getItem('jchatt_server_url');
      return (val && val.trim()) ? val.trim() : null;
    }

    function getCandidateBases() {
      const candidates = [];
      const custom = getCustomServerUrl();
      if (custom) candidates.push(custom);

      // Active working server cached previously
      const cachedActive = localStorage.getItem('jchatt_active_working_server');
      if (cachedActive) candidates.push(cachedActive);

      // Verified cloud tunnel
      candidates.push(DEFAULT_CLOUD_TUNNEL);

      // Local network LAN relay
      candidates.push(DEFAULT_LAN_RELAY);

      // Browser origin
      if (typeof window !== 'undefined' && window.location && window.location.origin) {
        if (!window.location.protocol.startsWith('capacitor') && !window.location.protocol.startsWith('file')) {
          candidates.push(window.location.origin);
        }
      }

      // Localhost fallbacks
      candidates.push('http://localhost:5174');
      candidates.push('http://127.0.0.1:5174');
      candidates.push('http://10.0.2.2:5174'); // Android Emulator

      return [...new Set(candidates.filter(Boolean))];
    }

    function getWsCandidates() {
      const bases = getCandidateBases();
      return bases.map(base => {
        try {
          const url = new URL(base);
          const wsProto = url.protocol === 'https:' ? 'wss:' : 'ws:';
          return `${wsProto}//${url.host}`;
        } catch (e) {
          return null;
        }
      }).filter(Boolean);
    }

    function getServerDisplayLabel() {
      const custom = getCustomServerUrl();
      if (custom) return 'Custom Relay';
      const active = localStorage.getItem('jchatt_active_working_server');
      if (active && active.includes('loca.lt')) return 'Cloud Tunnel (Online)';
      if (active && active.includes('192.168.')) return 'Wi-Fi LAN (Online)';
      if (active && active.includes('localhost')) return 'Localhost (Online)';
      return 'Relay (Auto)';
    }

    async function apiFetch(path, options = {}) {
      const candidates = getCandidateBases();
      let lastError;

      for (let base of candidates) {
        if (!base) continue;
        const targetUrl = base.replace(/\/$/, '') + path;
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3500);
          const resp = await fetch(targetUrl, {
            ...options,
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
              'Bypass-Tunnel-Reminder': 'true',
              'bypass-tunnel-reminder': 'true',
              ...(options.headers || {})
            }
          });
          clearTimeout(timer);
          const data = await resp.json().catch(() => ({}));

          if (resp.ok) {
            localStorage.setItem('jchatt_active_working_server', base);
            return data;
          }

          if (resp.status === 409 || resp.status === 401 || (resp.status === 404 && path.includes('/api/auth/'))) {
            const err = new Error(data.error || 'Server returned ' + resp.status);
            err.status = resp.status;
            err.data = data;
            throw err;
          }
          lastError = new Error(data.error || 'Server returned ' + resp.status);
        } catch (err) {
          if (err.status === 409 || err.status === 401 || (err.status === 404 && path.includes('/api/auth/'))) {
            throw err;
          }
          lastError = err;
        }
      }

      throw lastError || new Error('Relay unreachable');
    }

    /* ===== 39 LIFE-DOMAIN MINI-APPS DIRECTORY ===== */
    ''' + mini_apps_code + r'''

    /* ===== APPLICATION STATE ===== */
    const STATE = {
      user: JSON.parse(localStorage.getItem('jchatt_user') || 'null'),
      authView: (localStorage.getItem('jchatt_intro_completed') === 'true') ? 'auth' : 'onboarding',
      introStep: 0, // 0: welcome-1, 1: welcome-2, 2: welcome-3
      authTab: 'register',
      avatarCategory: 'human',
      selectedAvatar: ASSETS.humanAvatars[0],
      selectedMask: 'Main',
      activeTab: 'chats', // 'chats' | 'updates' | 'calls' | 'shield' | 'settings'
      activeFilter: 'all',
      chats: [],
      activeChat: null,
      messages: {},
      pendingSyncOutbox: JSON.parse(localStorage.getItem('jchatt_client_outbox') || '[]'),
      isChatsLoading: false,
      ws: null,
      peerConnection: null,
      localStream: null,
      activeCall: null,
      calcBuffer: '0'
    };

    /* ===== VIEW RENDERING ===== */
    function renderApp() {
      const root = document.getElementById('app-root');
      if (!root) return;

      if (!STATE.user) {
        if (STATE.authView === 'onboarding') {
          root.innerHTML = renderOnboardingScreen();
          bindOnboardingEvents();
        } else {
          root.innerHTML = renderAuthScreen();
          bindAuthEvents();
        }
      } else {
        root.innerHTML = renderMainScreen();
        bindMainEvents();
        updateTabViews();
      }
    }

    /* 1. ONBOARDING & WELCOME CAROUSEL */
    function renderOnboardingScreen() {
      const step = STATE.introStep || 0;
      const currentIll = ILL[step] || ILL[0];
      const title = WELCOME[step][0];
      const subtitle = WELCOME[step][1];
      const serverLabel = getServerDisplayLabel();

      return `
        <div class="ob-overlay">
          <div class="ob-topbar">
            <button type="button" class="server-config-pill" id="btn-open-server-from-ob" style="background:rgba(10,34,48,0.06);border:1px solid rgba(10,34,48,0.1);padding:6px 12px;border-radius:20px;font-size:11px;font-weight:700;display:flex;align-items:center;gap:6px;cursor:pointer;color:var(--ink)">
              <span class="server-status-dot online"></span>
              <span>${serverLabel}</span>
              <span style="opacity:0.6">⚙️</span>
            </button>
            <button type="button" class="btn-ob-skip" id="btn-ob-skip">Skip</button>
          </div>

          <div class="ob-content">
            <div class="ob-ill">
              ${currentIll}
            </div>
            <h2>${title}</h2>
            <p>${subtitle}</p>

            <div class="ob-dots">
              <i class="${step === 0 ? 'on' : ''}"></i>
              <i class="${step === 1 ? 'on' : ''}"></i>
              <i class="${step === 2 ? 'on' : ''}"></i>
            </div>

            <div class="ob-actions">
              <button type="button" class="btn-ob-next" id="btn-ob-next">
                <span>${step < 2 ? 'Continue' : 'Get started'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function bindOnboardingEvents() {
      document.getElementById('btn-ob-next')?.addEventListener('click', () => {
        if (STATE.introStep < 2) {
          STATE.introStep++;
          renderApp();
        } else {
          STATE.authView = 'auth';
          renderApp();
        }
      });

      document.getElementById('btn-ob-skip')?.addEventListener('click', () => {
        STATE.authView = 'auth';
        renderApp();
      });

      document.getElementById('btn-open-server-from-ob')?.addEventListener('click', () => {
        openServerConfigModal();
      });
    }

    /* 2. AUTHENTICATION & REGISTRATION SCREEN */
    function renderAuthScreen() {
      const avatars = STATE.avatarCategory === 'human' ? ASSETS.humanAvatars : ASSETS.mascotAvatars;
      const serverLabel = getServerDisplayLabel();

      return `
        <div class="auth-overlay">
          <div class="auth-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;width:100%">
              <button type="button" id="btn-back-to-intro" style="background:none;border:none;color:var(--mute);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px">
                ← Intro
              </button>
              <button type="button" class="server-config-pill" id="btn-open-server-from-auth" style="cursor:pointer">
                <span class="server-status-dot online"></span>
                <span>${serverLabel}</span>
                <span style="opacity:0.7">⚙️</span>
              </button>
            </div>

            <div class="auth-header">
              <div class="auth-mascot">
                <img src="${ASSETS.hero}" alt="JChatt Polar Bear Mascot">
              </div>
              <div class="auth-title">jchatt</div>
              <div class="auth-subtitle">Privacy is better than WhatsApp.<br>Zero surveillance. Real SQLite persistence.</div>
            </div>

            <div class="auth-tabs">
              <button type="button" class="auth-tab-btn ${STATE.authTab === 'register' ? 'active' : ''}" id="tab-reg-btn">Create Sovereign ID</button>
              <button type="button" class="auth-tab-btn ${STATE.authTab === 'login' ? 'active' : ''}" id="tab-login-btn">Formal Sign In</button>
            </div>

            <div class="error-banner" id="auth-error-banner"></div>

            ${STATE.authTab === 'register' ? `
              <form class="auth-form" id="reg-form" onsubmit="event.preventDefault(); document.getElementById('btn-submit-register')?.click();">
                <div class="field-group">
                  <label>
                    <span>Sovereign Handle</span>
                    <button type="button" class="btn-shuffle" id="btn-shuffle-handle">🎲 Shuffle</button>
                  </label>
                  <div class="field-input">
                    <span style="font-weight:700;color:var(--lime)">@</span>
                    <input id="reg-handle" placeholder="e.g. johan" autocomplete="username">
                  </div>
                  <div class="handle-status" id="handle-status"></div>
                </div>

                <div class="field-group">
                  <label>Display Name</label>
                  <div class="field-input">
                    <input id="reg-name" placeholder="e.g. Johan Jomet">
                  </div>
                </div>

                <div class="field-group">
                  <label>First Mask Identity</label>
                  <div class="mask-chips-row">
                    <span class="mask-chip ${STATE.selectedMask === 'Main' ? 'selected' : ''}" data-mask="Main">Main</span>
                    <span class="mask-chip ${STATE.selectedMask === 'Work' ? 'selected' : ''}" data-mask="Work">Work</span>
                    <span class="mask-chip ${STATE.selectedMask === 'Weekend' ? 'selected' : ''}" data-mask="Weekend">Weekend</span>
                    <span class="mask-chip ${STATE.selectedMask === 'Hiker' ? 'selected' : ''}" data-mask="Hiker">Hiker</span>
                  </div>
                </div>

                <div class="field-group">
                  <label>4-Digit Security PIN</label>
                  <div class="field-input">
                    <input id="reg-pin" type="password" maxlength="6" placeholder="e.g. 1234" autocomplete="new-password">
                  </div>
                </div>

                <div class="field-group">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <label>Choose Avatar</label>
                    <div class="avatar-tabs">
                      <button type="button" class="avatar-tab-btn ${STATE.avatarCategory === 'human' ? 'active' : ''}" id="btn-av-human">People</button>
                      <button type="button" class="avatar-tab-btn ${STATE.avatarCategory === 'mascot' ? 'active' : ''}" id="btn-av-mascot">Polar Bear</button>
                    </div>
                  </div>
                  <div class="avatar-grid" id="avatar-grid">
                    ${avatars.map(url => `
                      <div class="avatar-choice ${STATE.selectedAvatar === url ? 'selected' : ''}" data-url="${url}">
                        <img src="${url}" alt="Avatar">
                      </div>
                    `).join('')}
                  </div>
                </div>

                <button type="submit" class="btn-primary" id="btn-submit-register">Create Account & Enter JChatt</button>
              </form>
            ` : `
              <form class="auth-form" id="login-form" onsubmit="event.preventDefault(); document.getElementById('btn-submit-login')?.click();">
                <div class="field-group">
                  <label>Your Sovereign Handle</label>
                  <div class="field-input">
                    <span style="font-weight:700;color:var(--lime)">@</span>
                    <input id="login-handle" placeholder="e.g. johan" autocomplete="username">
                  </div>
                </div>

                <div class="field-group">
                  <label>4-Digit PIN</label>
                  <div class="field-input">
                    <input id="login-pin" type="password" maxlength="6" placeholder="Enter PIN" autocomplete="current-password">
                  </div>
                </div>

                <button type="submit" class="btn-primary" id="btn-submit-login">Sign In</button>
              </form>
            `}
          </div>
        </div>
      `;
    }

    function bindAuthEvents() {
      const errBanner = document.getElementById('auth-error-banner');
      const showErr = (msg) => {
        if (!errBanner) return;
        errBanner.textContent = msg;
        errBanner.style.display = 'block';
      };

      document.getElementById('btn-back-to-intro')?.addEventListener('click', () => {
        STATE.authView = 'onboarding';
        STATE.introStep = 0;
        renderApp();
      });

      document.getElementById('btn-open-server-from-auth')?.addEventListener('click', () => {
        openServerConfigModal();
      });

      document.querySelectorAll('.mask-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          STATE.selectedMask = chip.getAttribute('data-mask') || 'Main';
          document.querySelectorAll('.mask-chip').forEach(c => c.classList.remove('selected'));
          chip.classList.add('selected');
        });
      });

      document.getElementById('tab-reg-btn')?.addEventListener('click', () => {
        STATE.authTab = 'register';
        renderApp();
      });
      document.getElementById('tab-login-btn')?.addEventListener('click', () => {
        STATE.authTab = 'login';
        renderApp();
      });

      // Handle availability checker (debounce)
      const handleInput = document.getElementById('reg-handle');
      const handleStatus = document.getElementById('handle-status');
      let checkTimer = null;
      handleInput?.addEventListener('input', () => {
        clearTimeout(checkTimer);
        const val = handleInput.value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
        if (val.length < 3) {
          if (handleStatus) handleStatus.textContent = '';
          return;
        }
        checkTimer = setTimeout(async () => {
          try {
            const res = await apiFetch(`/api/auth/check-handle?handle=${val}`);
            if (handleStatus) {
              if (res.available) {
                handleStatus.textContent = `✓ @${val} is available`;
                handleStatus.className = 'handle-status available';
              } else {
                handleStatus.textContent = `✕ @${val} is already taken on JChatt`;
                handleStatus.className = 'handle-status taken';
              }
            }
          } catch (e) {}
        }, 300);
      });

      // Shuffle generator
      document.getElementById('btn-shuffle-handle')?.addEventListener('click', () => {
        const rand = Math.random().toString(36).substring(2, 6);
        const nouns = ['polar', 'sovereign', 'vault', 'ghost', 'shield', 'arctic', 'wave'];
        const chosen = nouns[Math.floor(Math.random() * nouns.length)] + '_' + rand;
        if (handleInput) {
          handleInput.value = chosen;
          handleInput.dispatchEvent(new Event('input'));
        }
      });

      // Avatar category switch & in-place update
      const updateAvatarGrid = () => {
        const avatars = STATE.avatarCategory === 'human' ? ASSETS.humanAvatars : ASSETS.mascotAvatars;
        const grid = document.getElementById('avatar-grid');
        if (grid) {
          grid.innerHTML = avatars.map(url => `
            <div class="avatar-choice ${STATE.selectedAvatar === url ? 'selected' : ''}" data-url="${url}">
              <img src="${url}" alt="Avatar">
            </div>
          `).join('');
          grid.querySelectorAll('.avatar-choice').forEach(el => {
            el.addEventListener('click', () => {
              STATE.selectedAvatar = el.getAttribute('data-url');
              grid.querySelectorAll('.avatar-choice').forEach(c => c.classList.remove('selected'));
              el.classList.add('selected');
            });
          });
        }
        document.getElementById('btn-av-human')?.classList.toggle('active', STATE.avatarCategory === 'human');
        document.getElementById('btn-av-mascot')?.classList.toggle('active', STATE.avatarCategory === 'mascot');
      };

      document.getElementById('btn-av-human')?.addEventListener('click', () => {
        STATE.avatarCategory = 'human';
        STATE.selectedAvatar = ASSETS.humanAvatars[0];
        updateAvatarGrid();
      });
      document.getElementById('btn-av-mascot')?.addEventListener('click', () => {
        STATE.avatarCategory = 'mascot';
        STATE.selectedAvatar = ASSETS.mascotAvatars[0];
        updateAvatarGrid();
      });

      // Initial avatar selection
      document.querySelectorAll('.avatar-choice').forEach(el => {
        el.addEventListener('click', () => {
          STATE.selectedAvatar = el.getAttribute('data-url');
          document.querySelectorAll('.avatar-choice').forEach(c => c.classList.remove('selected'));
          el.classList.add('selected');
        });
      });

      // Register submit (Resilient: never blocks with Failed to fetch!)
      document.getElementById('btn-submit-register')?.addEventListener('click', async () => {
        let handle = handleInput?.value.trim().toLowerCase();
        const name = document.getElementById('reg-name')?.value.trim();
        const pin = document.getElementById('reg-pin')?.value.trim();

        if (!handle || handle.length < 3) return showErr('Please enter a sovereign handle of at least 3 characters.');
        if (!name) return showErr('Please enter your display name.');
        if (!pin || pin.length < 4) return showErr('Please enter a 4-digit PIN for your security.');

        if (!handle.startsWith('@')) handle = '@' + handle;

        const submitBtn = document.getElementById('btn-submit-register');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Creating Sovereign ID...';
        }

        try {
          const res = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
              username: handle,
              name: name,
              pin: pin,
              avatarUrl: STATE.selectedAvatar,
              mask: STATE.selectedMask || 'Main'
            })
          });

          if (res.success && res.user) {
            localStorage.setItem('jchatt_user', JSON.stringify(res.user));
            localStorage.setItem('jchatt_intro_completed', 'true');
            STATE.user = res.user;
            renderApp();
            connectWebSocket();
            showToast('Welcome to JChatt, ' + res.user.name + '!');
            return;
          }
        } catch (err) {
          console.warn('[Registration Network Notice]:', err);
          
          if (err.status === 409) {
            showErr('That handle is already taken. Try another sovereign handle!');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'Create Account & Enter JChatt';
            }
            return;
          }

          // Sovereign fallback: create account locally on device!
          const sovereignUser = {
            id: handle,
            name: name,
            pin: pin,
            avatar_url: STATE.selectedAvatar,
            mask: STATE.selectedMask || 'Main',
            is_local_sovereign: true,
            created_at: new Date().toISOString()
          };
          localStorage.setItem('jchatt_user', JSON.stringify(sovereignUser));
          localStorage.setItem('jchatt_intro_completed', 'true');
          STATE.user = sovereignUser;
          renderApp();
          showToast('Sovereign Account ' + handle + ' created on device! (Local mode)');
        }
      });

      // Login submit
      document.getElementById('btn-submit-login')?.addEventListener('click', async () => {
        let handle = document.getElementById('login-handle')?.value.trim();
        const pin = document.getElementById('login-pin')?.value.trim();
        if (!handle) return showErr('Please enter your sovereign handle.');
        if (!pin) return showErr('Please enter your PIN.');

        if (!handle.startsWith('@')) handle = '@' + handle;

        const loginBtn = document.getElementById('btn-submit-login');
        if (loginBtn) {
          loginBtn.disabled = true;
          loginBtn.textContent = 'Signing in...';
        }

        try {
          const res = await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username: handle, pin: pin })
          });
          if (res.success && res.user) {
            localStorage.setItem('jchatt_user', JSON.stringify(res.user));
            localStorage.setItem('jchatt_intro_completed', 'true');
            STATE.user = res.user;
            renderApp();
            connectWebSocket();
            showToast('Signed in as ' + res.user.name);
            return;
          }
        } catch (err) {
          console.warn('[Login Notice]:', err);
          if (err.status === 401 || err.status === 404) {
            showErr(err.data?.error || 'Invalid sovereign handle or PIN.');
            if (loginBtn) {
              loginBtn.disabled = false;
              loginBtn.textContent = 'Sign In';
            }
            return;
          }

          // Local sovereign fallback login
          const cached = JSON.parse(localStorage.getItem('jchatt_user') || 'null');
          if (cached && (cached.id === handle || cached.id === handle.replace('@', ''))) {
            STATE.user = cached;
            localStorage.setItem('jchatt_intro_completed', 'true');
            renderApp();
            showToast('Signed in locally (Offline Mode)');
            return;
          }
          showErr('Could not reach relay server. Please check your network or server URL.');
          if (loginBtn) {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Sign In';
          }
        }
      });
    }

    /* 3. SERVER CONFIGURATION MODAL HANDLERS */
    function openServerConfigModal() {
      const modal = document.getElementById('server-config-modal');
      const input = document.getElementById('cfg-server-url-input');
      const testResult = document.getElementById('cfg-server-test-result');
      if (!modal) return;

      if (input) {
        input.value = getCustomServerUrl() || localStorage.getItem('jchatt_active_working_server') || DEFAULT_CLOUD_TUNNEL;
      }
      if (testResult) {
        testResult.style.display = 'none';
        testResult.textContent = '';
      }
      modal.classList.add('active');
    }

    function bindServerConfigEvents() {
      const modal = document.getElementById('server-config-modal');
      const input = document.getElementById('cfg-server-url-input');
      const testResult = document.getElementById('cfg-server-test-result');

      document.getElementById('btn-close-server-config')?.addEventListener('click', () => {
        modal?.classList.remove('active');
      });

      document.getElementById('preset-cloud-tunnel')?.addEventListener('click', () => {
        if (input) input.value = DEFAULT_CLOUD_TUNNEL;
      });
      document.getElementById('preset-lan-relay')?.addEventListener('click', () => {
        if (input) input.value = DEFAULT_LAN_RELAY;
      });
      document.getElementById('preset-localhost')?.addEventListener('click', () => {
        if (input) input.value = 'http://localhost:5174';
      });

      document.getElementById('btn-test-server-conn')?.addEventListener('click', async () => {
        const val = input ? input.value.trim() : '';
        if (!val) return;
        if (testResult) {
          testResult.style.display = 'block';
          testResult.style.color = '#fff';
          testResult.textContent = 'Testing connection to ' + val + '...';
        }
        const t0 = performance.now();
        try {
          const resp = await fetch(val.replace(/\/$/, '') + '/api/config/google-sheets', {
            headers: { 'bypass-tunnel-reminder': 'true' }
          });
          const dt = Math.round(performance.now() - t0);
          if (resp.ok && testResult) {
            testResult.style.color = 'var(--lime)';
            testResult.textContent = `✓ Connected successfully (${dt}ms) · Relay is healthy!`;
          } else if (testResult) {
            testResult.style.color = 'var(--orange)';
            testResult.textContent = `Server responded with HTTP ${resp.status} (${dt}ms).`;
          }
        } catch (e) {
          if (testResult) {
            testResult.style.color = 'var(--orange)';
            testResult.textContent = `✕ Connection failed: ${e.message}`;
          }
        }
      });

      document.getElementById('btn-save-server-config')?.addEventListener('click', () => {
        const val = input ? input.value.trim() : '';
        if (val) {
          localStorage.setItem('jchatt_server_url', val);
          localStorage.setItem('jchatt_active_working_server', val);
          showToast('Relay endpoint saved: ' + val);
        } else {
          localStorage.removeItem('jchatt_server_url');
          showToast('Reset to automatic relay discovery');
        }
        modal?.classList.remove('active');
        if (STATE.user) {
          connectWebSocket();
        }
        renderApp();
      });

      document.getElementById('btn-switch-offline-mode')?.addEventListener('click', () => {
        modal?.classList.remove('active');
        showToast('Switched to local sovereign mode. Working offline.');
        renderApp();
      });
    }
'''

# Perform the replacement between start_marker and end_marker
prefix = content[:content.find(start_marker)]
suffix = content[content.find(end_marker):]

updated_content = prefix + new_network_and_auth_section + '\n\n' + suffix

# Also update connectWebSocket to use getWsCandidates
ws_target = r'''        const isNative = isCapacitorOrNative();
        const wsCandidates = isNative
          ? [PUBLIC_RELAY_WSS, LAN_RELAY_WS]
          : [ENDPOINTS.ws, 'ws://127.0.0.1:5174', PUBLIC_RELAY_WSS, LAN_RELAY_WS];
        const wsUrl = wsCandidates[wsCandidateIdx % wsCandidates.length];'''

ws_replacement = r'''        const wsCandidates = getWsCandidates();
        const wsUrl = (wsCandidates.length > 0)
          ? wsCandidates[wsCandidateIdx % wsCandidates.length]
          : 'ws://127.0.0.1:5174';'''

if ws_target in updated_content:
    updated_content = updated_content.replace(ws_target, ws_replacement, 1)
    print("connectWebSocket updated to use getWsCandidates.")
else:
    print("Note: ws_target not matched directly, checking regex...")
    updated_content = re.sub(
        r'const wsCandidates = isNative\s*\?\s*\[PUBLIC_RELAY_WSS,\s*LAN_RELAY_WS\]\s*:\s*\[.*?\];\s*const wsUrl = wsCandidates\[wsCandidateIdx % wsCandidates\.length\];',
        ws_replacement,
        updated_content
    )
    print("connectWebSocket updated via regex.")

# Add bindServerConfigEvents to initApp
init_anchor = r'      renderMiniAppsModal();'
if init_anchor in updated_content:
    updated_content = updated_content.replace(init_anchor, init_anchor + '\n      bindServerConfigEvents();', 1)
    print("bindServerConfigEvents added to initApp.")

# In renderSettingsView, add "Re-watch Intro Walkthrough" option
settings_anchor = r'<div class="card-title">App Icon Disguise (Web & Mobile)</div>'
settings_addition = r'''<div class="card" style="margin-bottom:12px">
            <div class="card-title">Walkthrough & Relay Endpoint</div>
            <div style="display:flex;gap:10px;margin-top:6px">
              <button class="btn-primary" style="flex:1;height:42px;font-size:12px;background:#123140;color:#fff" onclick="STATE.authView='onboarding';STATE.introStep=0;renderApp();">
                👁️ Re-watch Intro
              </button>
              <button class="btn-primary" style="flex:1;height:42px;font-size:12px;background:var(--lime);color:var(--ink);font-weight:800" onclick="openServerConfigModal()">
                🌐 Relay Settings
              </button>
            </div>
          </div>

          <div class="card-title">App Icon Disguise (Web & Mobile)</div>'''

if settings_anchor in updated_content:
    updated_content = updated_content.replace(settings_anchor, settings_addition, 1)
    print("Settings Walkthrough & Relay options added.")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(updated_content)

print(f"Full upgrade applied! New length: {len(updated_content)} bytes")
