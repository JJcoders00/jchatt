# add_instant_account_button.py
import base64
import os

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Add instant button into auth overlay template
target_html = """            <div class="error-banner" id="auth-error-banner"></div>

            ${STATE.authTab === 'register' ? `"""

instant_btn_html = """            <div class="error-banner" id="auth-error-banner"></div>

            ${STATE.authTab === 'register' ? `
              <button type="button" class="btn-primary" id="btn-instant-account" style="margin-bottom:12px;background:rgba(130,216,47,0.18);border:1.5px solid var(--lime);color:var(--lime);font-weight:700">
                ⚡ 1-Tap Instant Sovereign Account (&lt;50ms)
              </button>
              <div style="display:flex;align-items:center;gap:10px;margin:2px 0 12px;color:var(--mute);font-size:11px">
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.08)"></div>
                <span>OR CREATE FORMAL SOVEREIGN ID</span>
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.08)"></div>
              </div>"""

if target_html in html:
    html = html.replace(target_html, instant_btn_html, 1)
    print("[PASS] Added instant account button to template")
else:
    print("[WARN] Could not find target_html in index.html")

# 2. Add instant button event listener in bindAuthEvents
listener_target = """      // Register submit
      document.getElementById('btn-submit-register')?.addEventListener('click', async () => {"""

instant_listener = """      // 1-Tap Instant Sovereign Account (<50ms entrance)
      document.getElementById('btn-instant-account')?.addEventListener('click', () => {
        const rand = Math.random().toString(36).substring(2, 6);
        const nouns = ['polar', 'sovereign', 'vault', 'ghost', 'shield', 'arctic', 'wave'];
        const chosen = nouns[Math.floor(Math.random() * nouns.length)] + '_' + rand;
        const handle = '@' + chosen;
        const name = chosen.split('_')[0].charAt(0).toUpperCase() + chosen.split('_')[0].slice(1) + ' ' + rand.toUpperCase();
        const pin = '0000';
        const avatarUrl = ASSETS.mascotAvatars[0] || '/images/mascot/mascot_hero.png';

        const userObj = {
          id: handle,
          name: name,
          pin: pin,
          avatar_url: avatarUrl,
          mask: 'Main',
          is_local_sovereign: true,
          created_at: new Date().toISOString()
        };

        localStorage.setItem('jchatt_user', JSON.stringify(userObj));
        localStorage.setItem('jchatt_intro_completed', 'true');
        STATE.user = userObj;
        renderApp();
        showToast('⚡ Sovereign Account ' + handle + ' established instantly! Welcome to JChatt!');
        connectWebSocket();

        apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            username: handle,
            name: name,
            pin: pin,
            avatarUrl: avatarUrl,
            mask: 'Main'
          })
        }).then(res => {
          if (res && res.success && res.user) {
            const merged = { ...userObj, ...res.user, is_local_sovereign: false };
            localStorage.setItem('jchatt_user', JSON.stringify(merged));
            STATE.user = merged;
          }
        }).catch(() => {});
      });

      // Register submit
      document.getElementById('btn-submit-register')?.addEventListener('click', async () => {"""

if listener_target in html:
    html = html.replace(listener_target, instant_listener, 1)
    print("[PASS] Added instant account listener to script")
else:
    print("[WARN] Could not find listener_target in index.html")

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# 3. Synchronize build_ultimate_jchatt.py
b64 = base64.b64encode(html.encode('utf-8')).decode('ascii')
build_script_content = f'''# build_ultimate_jchatt.py
import os
import base64

print("=== DEPLOYING JCHATT V2 MAANG-GRADE SOVEREIGN MESSENGER ===")

B64_PAYLOAD = "{b64}"

HTML_CONTENT = base64.b64decode(B64_PAYLOAD.encode('ascii')).decode('utf-8')

destinations = [
    'index.html',
    'jchatt_web_v2/index.html',
    'jchatt_web_v2/dist/index.html',
    'dist/index.html',
    'android/app/src/main/assets/public/index.html',
    'jchatt_web_v2/android/app/src/main/assets/public/index.html'
]

for dest in destinations:
    dir_name = os.path.dirname(dest)
    if dir_name and not os.path.exists(dir_name):
        os.makedirs(dir_name, exist_ok=True)
    with open(dest, 'w', encoding='utf-8') as f:
        f.write(HTML_CONTENT)
    print(f"  [PASS] Deployed successfully: {{dest}}")

print("=== ALL DESTINATIONS DEPLOYED WITH FULL KILLER PRIVACY SUITE ===")
'''

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(build_script_content)

print("[PASS] Synchronized build_ultimate_jchatt.py")
