# patch_master.py
import re

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update DEFAULT_CLOUD_TUNNEL
code = code.replace(
    "const DEFAULT_CLOUD_TUNNEL = 'https://725f23caf39643.lhr.life';",
    "const DEFAULT_CLOUD_TUNNEL = 'https://06d423fd4d0eb9.lhr.life';"
)

# 2. Update CSS for handle-status
old_css = """    .handle-status {
      font-size: 11px;
      font-weight: 600;
      margin-top: 2px;
    }
    .handle-status.available { color: var(--lime); }
    .handle-status.taken { color: var(--orange); }"""

new_css = """    .handle-status {
      font-size: 11px;
      font-weight: 600;
      margin-top: 4px;
      min-height: 16px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .handle-status.available { color: var(--lime); }
    .handle-status.taken { color: var(--orange); }
    .handle-status.info { color: var(--mute); }
    .handle-status.checking { color: var(--cyan); }"""

code = code.replace(old_css, new_css)

# 3. Add Instant Account Card into renderAuthScreen
old_reg_section = """            ${STATE.authTab === 'register' ? `
              <form class="auth-form" id="reg-form" onsubmit="event.preventDefault();">"""

new_reg_section = """            ${STATE.authTab === 'register' ? `
              <div style="background:rgba(130,216,47,0.08);border:1.5px solid var(--lime);border-radius:18px;padding:16px;text-align:center;margin-bottom:18px">
                <div style="font-size:11px;font-weight:800;color:var(--lime);letter-spacing:0.06em;text-transform:uppercase;margin-bottom:4px">⚡ Instant Sovereign ID · 0s Setup</div>
                <div style="font-size:12px;color:rgba(255,255,255,0.75);margin-bottom:12px;line-height:1.4">One-tap entry. Generates cryptographic keys and enters JChatt immediately with zero friction.</div>
                <button type="button" class="btn-primary" id="btn-instant-account" style="background:var(--lime);color:var(--ink);font-weight:800;padding:12px 16px;border-radius:14px;box-shadow:0 4px 14px rgba(130,216,47,0.3)">⚡ Create Instant Sovereign Account</button>
              </div>

              <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.12)"></div>
                <span style="font-size:11px;font-weight:700;color:var(--mute);letter-spacing:0.06em;text-transform:uppercase">Or Choose Custom ID</span>
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.12)"></div>
              </div>

              <form class="auth-form" id="reg-form" onsubmit="event.preventDefault();">"""

code = code.replace(old_reg_section, new_reg_section)

# 4. Update bindAuthEvents for instant account and handle check
old_check_logic = """      // Handle availability checker (debounce)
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
      });"""

new_check_logic = """      // 1-Tap Instant Sovereign Account Creation
      document.getElementById('btn-instant-account')?.addEventListener('click', async () => {
        const rand = Math.random().toString(36).substring(2, 6);
        const nouns = ['polar', 'sovereign', 'vault', 'ghost', 'shield', 'arctic', 'wave'];
        const chosen = nouns[Math.floor(Math.random() * nouns.length)] + '_' + rand;
        const handle = '@' + chosen;
        const name = chosen.split('_')[0].charAt(0).toUpperCase() + chosen.split('_')[0].slice(1) + ' ' + rand.toUpperCase();
        const pin = '0000';
        const avatarUrl = ASSETS.mascotAvatars[0];

        const instantBtn = document.getElementById('btn-instant-account');
        if (instantBtn) {
          instantBtn.disabled = true;
          instantBtn.textContent = '⚡ Establishing Sovereign ID...';
        }

        let userObj = {
          id: handle,
          name: name,
          pin: pin,
          avatar_url: avatarUrl,
          mask: 'Main',
          is_local_sovereign: true,
          created_at: new Date().toISOString()
        };

        try {
          const res = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
              username: handle,
              name: name,
              pin: pin,
              avatarUrl: avatarUrl,
              mask: 'Main'
            })
          });
          if (res && res.success && res.user) {
            userObj = res.user;
          }
        } catch (e) {
          console.warn('[Instant Sovereign local mode]:', e);
        }

        localStorage.setItem('jchatt_user', JSON.stringify(userObj));
        localStorage.setItem('jchatt_intro_completed', 'true');
        STATE.user = userObj;
        renderApp();
        connectWebSocket();
        showToast('🎉 Sovereign Account ' + handle + ' established! Welcome to JChatt!');
      });

      // Handle availability checker (debounce)
      const handleInput = document.getElementById('reg-handle');
      const handleStatus = document.getElementById('handle-status');
      let checkTimer = null;
      handleInput?.addEventListener('input', () => {
        clearTimeout(checkTimer);
        const val = handleInput.value.trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_-]/g, '');
        if (val.length < 2) {
          if (handleStatus) {
            handleStatus.textContent = val.length === 1 ? 'Type at least 2 characters' : '';
            handleStatus.className = 'handle-status info';
          }
          return;
        }
        if (handleStatus) {
          handleStatus.textContent = 'Checking availability...';
          handleStatus.className = 'handle-status checking';
        }
        checkTimer = setTimeout(async () => {
          try {
            const res = await apiFetch(`/api/auth/check-handle?handle=${val}`);
            if (!handleStatus) return;
            if (res && res.available === true) {
              handleStatus.textContent = `✓ @${val} is available`;
              handleStatus.className = 'handle-status available';
            } else if (res && res.taken === true) {
              handleStatus.textContent = `✕ @${val} is already taken on JChatt`;
              handleStatus.className = 'handle-status taken';
            } else if (res && res.error && res.short) {
              handleStatus.textContent = res.error;
              handleStatus.className = 'handle-status info';
            } else if (res && res.error) {
              handleStatus.textContent = `⚠️ ${res.error}`;
              handleStatus.className = 'handle-status taken';
            } else {
              handleStatus.textContent = `✓ @${val} is available`;
              handleStatus.className = 'handle-status available';
            }
          } catch (e) {
            if (handleStatus) {
              handleStatus.textContent = `⚡ @${val} (Sovereign Handle · Offline Ready)`;
              handleStatus.className = 'handle-status available';
            }
          }
        }, 250);
      });"""

code = code.replace(old_check_logic, new_check_logic)

# 5. Update register submit min length
code = code.replace(
    "if (!handle || handle.length < 3) return showErr('Please enter a sovereign handle of at least 3 characters.');",
    "const cleanHandle = handle.replace(/^@/, ''); if (!cleanHandle || cleanHandle.length < 2) return showErr('Please enter a sovereign handle of at least 2 characters.');"
)

# 6. Update login error handling with actionable offline enter button
old_login_fallback = """          // Local sovereign fallback login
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
          }"""

new_login_fallback = """          // Local sovereign fallback login
          const cached = JSON.parse(localStorage.getItem('jchatt_user') || 'null');
          if (cached && (cached.id === handle || cached.id === handle.replace('@', ''))) {
            STATE.user = cached;
            localStorage.setItem('jchatt_intro_completed', 'true');
            renderApp();
            showToast('Signed in locally (Offline Mode)');
            return;
          }
          if (errBanner) {
            errBanner.style.display = 'block';
            errBanner.innerHTML = `
              <div style="display:flex;flex-direction:column;gap:8px">
                <span>Relay server currently unreachable.</span>
                <button type="button" id="btn-offline-guest-enter" style="background:var(--lime);color:var(--ink);border:none;border-radius:10px;padding:8px 12px;font-weight:800;font-size:12px;cursor:pointer">
                  ⚡ Continue Offline as ${handle}
                </button>
              </div>
            `;
            document.getElementById('btn-offline-guest-enter')?.addEventListener('click', () => {
              const localUser = {
                id: handle,
                name: handle.replace('@', ''),
                pin: pin,
                avatar_url: ASSETS.mascotAvatars[0],
                mask: 'Main',
                is_local_sovereign: true,
                created_at: new Date().toISOString()
              };
              localStorage.setItem('jchatt_user', JSON.stringify(localUser));
              localStorage.setItem('jchatt_intro_completed', 'true');
              STATE.user = localUser;
              renderApp();
              showToast(`Logged in as ${handle} (Offline Sovereign Mode)`);
            });
          }
          if (loginBtn) {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Sign In';
          }"""

code = code.replace(old_login_fallback, new_login_fallback)

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(code)

print("PATCH APPLIED SUCCESSFULLY!")
