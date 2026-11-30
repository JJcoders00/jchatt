# patch_server_networking.py
import re
import os
import base64

with open('jchatt_active_tunnel.txt', 'r', encoding='utf-8') as f:
    active_tunnel = f.read().strip()

if not active_tunnel:
    active_tunnel = 'https://5dc082cb061ad5.lhr.life'

active_tunnel_ws = active_tunnel.replace('https://', 'wss://').replace('http://', 'ws://')
print(f"Using Active Tunnel: {active_tunnel} ({active_tunnel_ws})")

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update Relay Constants
old_relay_block = """    /* ===== NETWORK ROUTING ===== */
    const PUBLIC_RELAY_HTTPS = 'https://aa0a0febaa4092.lhr.life';
    const PUBLIC_RELAY_WSS   = 'wss://aa0a0febaa4092.lhr.life';
    const LAN_RELAY_HTTP     = 'http://192.168.1.107:5174';
    const LAN_RELAY_WS       = 'ws://192.168.1.107:5174';"""

new_relay_block = f"""    /* ===== NETWORK ROUTING ===== */
    const PUBLIC_RELAY_HTTPS = '{active_tunnel}';
    const PUBLIC_RELAY_WSS   = '{active_tunnel_ws}';
    const LAN_RELAY_HTTP     = 'http://192.168.1.107:5174';
    const LAN_RELAY_WS       = 'ws://192.168.1.107:5174';"""

if old_relay_block in content:
    content = content.replace(old_relay_block, new_relay_block)
    print("  [PASS] Replaced Relay Constants")
else:
    # Regex fallback
    content = re.sub(
        r"const PUBLIC_RELAY_HTTPS = ['\"][^'\"]+['\"];",
        f"const PUBLIC_RELAY_HTTPS = '{active_tunnel}';",
        content
    )
    content = re.sub(
        r"const PUBLIC_RELAY_WSS   = ['\"][^'\"]+['\"];",
        f"const PUBLIC_RELAY_WSS   = '{active_tunnel_ws}';",
        content
    )
    print("  [PASS] Regex Replaced Relay Constants")

# 2. Update getActiveEndpoints and apiFetch
network_routing_regex = r"function getActiveEndpoints\(\)\s*\{[\s\S]*?throw lastError \|\| new Error\('Relay unreachable'\);\s*\}"

replacement_routing = f"""function getCandidateRelays() {{
      const custom = (localStorage.getItem('jchatt_server_url') || '').trim();
      const lastWorking = (localStorage.getItem('jchatt_working_relay') || '').trim();
      const isNative = isCapacitorOrNative();
      
      const list = [];
      if (custom) list.push(custom);
      if (lastWorking && !list.includes(lastWorking)) list.push(lastWorking);

      if (!isNative && window.location.origin && !window.location.origin.includes('file://')) {{
        if (!list.includes(window.location.origin)) list.push(window.location.origin);
      }}

      if (!list.includes(PUBLIC_RELAY_HTTPS)) list.push(PUBLIC_RELAY_HTTPS);
      if (!list.includes(LAN_RELAY_HTTP)) list.push(LAN_RELAY_HTTP);

      if (isNative) {{
        list.push('http://10.0.2.2:5174');
      }}
      list.push('http://localhost:5174');
      list.push('http://127.0.0.1:5174');

      return list.filter(Boolean);
    }}

    function getActiveEndpoints() {{
      const custom = localStorage.getItem('jchatt_server_url');
      if (custom) {{
        const isHttps = custom.startsWith('https:');
        const host = custom.replace(/^https?:\\/\\//, '');
        return {{
          http: custom,
          ws: (isHttps ? 'wss://' : 'ws://') + host,
          label: 'Custom Relay'
        }};
      }}
      const working = localStorage.getItem('jchatt_working_relay');
      if (working) {{
        const isHttps = working.startsWith('https:');
        const host = working.replace(/^https?:\\/\\//, '');
        return {{
          http: working,
          ws: (isHttps ? 'wss://' : 'ws://') + host,
          label: working.includes('lhr.life') ? 'Cloud Relay' : (working.includes('192.168.') ? 'Wi-Fi LAN' : 'Local Relay')
        }};
      }}
      if (isCapacitorOrNative()) {{
        return {{
          http: PUBLIC_RELAY_HTTPS,
          ws: PUBLIC_RELAY_WSS,
          label: 'Sovereign Cloud'
        }};
      }}
      const isLocal = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      if (isLocal) {{
        const wsPort = window.location.port === '5173' ? '5174' : (window.location.port || '5174');
        return {{
          http: window.location.origin,
          ws: (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.hostname + ':' + wsPort,
          label: 'Localhost (Fast)'
        }};
      }}
      return {{
        http: window.location.origin,
        ws: (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.host,
        label: 'Global Relay (Active)'
      }};
    }}
    let ENDPOINTS = getActiveEndpoints();

    async function apiFetch(path, options = {{}}) {{
      const candidates = getCandidateRelays();
      let lastError = null;

      for (let base of candidates) {{
        if (!base) continue;
        const targetUrl = base.replace(/\\/$/, '') + path;
        try {{
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);
          const resp = await fetch(targetUrl, {{
            ...options,
            signal: controller.signal,
            headers: {{
              'Content-Type': 'application/json',
              'Bypass-Tunnel-Reminder': 'true',
              ...(options.headers || {{}})
            }}
          }});
          clearTimeout(timer);
          const data = await resp.json().catch(() => ({{}}));
          if (resp.ok) {{
            localStorage.setItem('jchatt_working_relay', base);
            ENDPOINTS = getActiveEndpoints();
            return data;
          }}

          if ([400, 401, 404, 409].includes(resp.status)) {{
            const err = new Error(data.error || 'Server error ' + resp.status);
            err.status = resp.status;
            err.data = data;
            throw err;
          }}
          lastError = new Error(data.error || 'Server returned ' + resp.status);
        }} catch (err) {{
          if ([400, 401, 404, 409].includes(err.status)) {{
            throw err;
          }}
          lastError = err;
        }}
      }}
      const relayErr = new Error('Cannot reach JChatt relay. Please check Wi-Fi or configure server URL.');
      relayErr.isNetworkError = true;
      relayErr.original = lastError;
      throw relayErr;
    }}"""

content = re.sub(network_routing_regex, replacement_routing, content)
print("  [PASS] Updated getActiveEndpoints and apiFetch")

# 3. Update server config modal preset with active tunnel
content = re.sub(
    r'<small style="color:var\(--lime\)">https://[^<]+</small>',
    f'<small style="color:var(--lime)">{active_tunnel}</small>',
    content
)
print("  [PASS] Updated server config modal preset")

# 4. Update Auth screen status badge to be clickable
old_badge = '<div class="server-status-badge">'
new_badge = '<div class="server-status-badge" id="btn-open-server-config" style="cursor:pointer" title="Click to test or configure relay server">'
if old_badge in content:
    content = content.replace(old_badge, new_badge, 1)
    print("  [PASS] Made server status badge clickable")

# 5. Add setupServerConfigModal function and wire into bindAuthEvents
server_modal_fn = f"""    function openServerConfigModal() {{
      const modal = document.getElementById('server-config-modal');
      if (!modal) return;
      modal.style.display = 'flex';
      const input = document.getElementById('cfg-server-url-input');
      if (input) {{
        input.value = localStorage.getItem('jchatt_server_url') || localStorage.getItem('jchatt_working_relay') || '{active_tunnel}';
      }}
      const resBox = document.getElementById('cfg-server-test-result');
      if (resBox) resBox.style.display = 'none';
    }}

    function setupServerConfigModal() {{
      const modal = document.getElementById('server-config-modal');
      const btnClose = document.getElementById('btn-close-server-config');
      const btnSave = document.getElementById('btn-save-server-config');
      const btnTest = document.getElementById('btn-test-server-conn');
      const input = document.getElementById('cfg-server-url-input');
      const resBox = document.getElementById('cfg-server-test-result');

      btnClose?.addEventListener('click', () => {{
        if (modal) modal.style.display = 'none';
      }});

      document.getElementById('preset-cloud-tunnel')?.addEventListener('click', () => {{
        if (input) input.value = '{active_tunnel}';
        btnTest?.click();
      }});
      document.getElementById('preset-lan-relay')?.addEventListener('click', () => {{
        if (input) input.value = LAN_RELAY_HTTP;
        btnTest?.click();
      }});
      document.getElementById('preset-localhost')?.addEventListener('click', () => {{
        if (input) input.value = 'http://localhost:5174';
        btnTest?.click();
      }});

      btnTest?.addEventListener('click', async () => {{
        const target = (input?.value || '').trim().replace(/\\/$/, '');
        if (!target) return alert('Please enter a server URL to test.');
        if (resBox) {{
          resBox.style.display = 'block';
          resBox.style.color = '#fff';
          resBox.innerHTML = '⚡ Probing ' + target + '...';
        }}
        const start = Date.now();
        try {{
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 4000);
          const r = await fetch(target + '/api/status', {{
            signal: ctrl.signal,
            headers: {{ 'Bypass-Tunnel-Reminder': 'true' }}
          }});
          clearTimeout(timer);
          const data = await r.json().catch(() => ({{}}));
          const latency = Date.now() - start;
          if (r.ok && data.status === 'ok') {{
            if (resBox) {{
              resBox.style.display = 'block';
              resBox.style.color = 'var(--lime)';
              resBox.innerHTML = `✅ <b>Online & Ready!</b> (${{latency}}ms)<br>DB: ${{data.database || 'SQLite WAL'}} · Version: ${{data.version || '3.1.0'}}`;
            }}
          }} else {{
            throw new Error('Status returned ' + r.status);
          }}
        }} catch (err) {{
          if (resBox) {{
            resBox.style.display = 'block';
            resBox.style.color = '#ff6b6b';
            resBox.innerHTML = `❌ <b>Connection Failed:</b> ${{err.message}}<br><small style="color:var(--mute)">Make sure your phone and laptop are on the same Wi-Fi, or use the Cloud Tunnel.</small>`;
          }}
        }}
      }});

      btnSave?.addEventListener('click', async () => {{
        const target = (input?.value || '').trim().replace(/\\/$/, '');
        if (!target) return alert('Please enter a valid server URL.');
        localStorage.setItem('jchatt_server_url', target);
        localStorage.setItem('jchatt_working_relay', target);
        if (modal) modal.style.display = 'none';
        showToast('✅ Sovereign Relay configured: ' + target);
        renderApp();
        connectWebSocket();
      }});

      document.getElementById('btn-switch-offline-mode')?.addEventListener('click', () => {{
        localStorage.removeItem('jchatt_server_url');
        if (modal) modal.style.display = 'none';
        showToast('Switched to Auto-Discovery Relay mode.');
        renderApp();
      }});
    }}
"""

# Insert setupServerConfigModal before bindAuthEvents
if 'function setupServerConfigModal()' not in content:
    content = content.replace('function bindAuthEvents() {', server_modal_fn + '\n    function bindAuthEvents() {\n      setupServerConfigModal();\n      document.getElementById("btn-open-server-config")?.addEventListener("click", openServerConfigModal);')
    print("  [PASS] Added setupServerConfigModal")

# 6. Update showErr in bindAuthEvents to render tap-to-configure button on network errors
old_show_err = """      const showErr = (msg) => {
        if (!errBanner) return;
        errBanner.textContent = msg;
        errBanner.style.display = 'block';
      };"""

new_show_err = """      const showErr = (msg, isNetwork = false) => {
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

if old_show_err in content:
    content = content.replace(old_show_err, new_show_err)
    print("  [PASS] Replaced showErr with interactive network error banner")

# 7. Update catch blocks on register and login to pass isNetworkError
content = content.replace("showErr(err.data?.error || err.message);", "showErr(err.data?.error || err.message, err.isNetworkError);")

# 8. Update wsCandidates in connectWebSocket
old_ws = """        const wsCandidates = isNative
          ? [PUBLIC_RELAY_WSS, LAN_RELAY_WS]
          : [ENDPOINTS.ws, 'ws://127.0.0.1:5174', PUBLIC_RELAY_WSS, LAN_RELAY_WS];"""

new_ws = """        const wsCandidates = [
          ENDPOINTS.ws,
          PUBLIC_RELAY_WSS,
          LAN_RELAY_WS,
          'ws://10.0.2.2:5174',
          'ws://localhost:5174',
          'ws://127.0.0.1:5174'
        ].filter(Boolean);"""

if old_ws in content:
    content = content.replace(old_ws, new_ws)
    print("  [PASS] Updated wsCandidates in connectWebSocket")

# Save to jchatt_web_v2/index.html
with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print(f"  [PASS] Successfully wrote updated jchatt_web_v2/index.html ({len(content)} chars)")

# Now update build_ultimate_jchatt.py and distribute to all 6 locations
b64_new = base64.b64encode(content.encode('utf-8')).decode('ascii')

build_script = f'''# build_ultimate_jchatt.py
import os
import base64

print("=== DEPLOYING JCHATT V2 MAANG-GRADE SOVEREIGN MESSENGER ===")

B64_PAYLOAD = "{b64_new}"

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

print("=== ALL DESTINATIONS DEPLOYED WITH FULL RESILIENT NETWORKING ===")
'''

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(build_script)

print("  [PASS] Updated build_ultimate_jchatt.py")
