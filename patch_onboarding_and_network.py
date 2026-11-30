# patch_onboarding_and_network.py
import re
import sys

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    code = f.read()

print("Original length:", len(code))

# 1. ADD CSS FOR ONBOARDING AND SERVER CONFIG
css_to_add = r'''
    /* ===== ONBOARDING & WELCOME CAROUSEL (SPEC COMPLIANT) ===== */
    .ob-overlay {
      position: fixed;
      inset: 0;
      background: var(--paper);
      color: var(--text);
      display: flex;
      flex-direction: column;
      z-index: 9999;
      overflow-y: auto;
      overscroll-behavior: none;
    }
    .ob-topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px;
      width: 100%;
      max-width: 480px;
      margin: 0 auto;
    }
    .ob-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 10px 24px 30px;
      max-width: 440px;
      margin: 0 auto;
      width: 100%;
      text-align: center;
      animation: fi 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .ob-ill {
      width: 100%;
      max-width: 300px;
      margin-bottom: 20px;
      display: grid;
      place-items: center;
    }
    .ob-ill svg {
      width: 100%;
      height: auto;
      max-height: 210px;
      filter: drop-shadow(0 10px 24px rgba(10,34,48,0.09));
    }
    .ob-content h2 {
      font-size: 25px;
      font-weight: 800;
      letter-spacing: -0.04em;
      line-height: 1.15;
      color: var(--ink);
      margin-bottom: 10px;
    }
    .ob-content p {
      font-size: 13.5px;
      color: var(--mute);
      line-height: 1.45;
      margin-bottom: 24px;
      max-width: 320px;
    }
    .ob-dots {
      display: flex;
      gap: 7px;
      justify-content: center;
      margin-bottom: 26px;
    }
    .ob-dots i {
      width: 8px;
      height: 8px;
      border-radius: 4px;
      background: #cfd8da;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .ob-dots i.on {
      width: 26px;
      background: var(--lime);
    }
    .ob-actions {
      width: 100%;
      max-width: 340px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .btn-ob-next {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      width: 100%;
      height: 52px;
      border-radius: 26px;
      background: var(--lime);
      color: var(--ink);
      font-size: 15px;
      font-weight: 800;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 0 var(--lime-d);
      transition: transform 0.1s ease, box-shadow 0.1s ease;
    }
    .btn-ob-next:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 var(--lime-d);
    }
    .btn-ob-skip {
      background: transparent;
      border: none;
      color: var(--mute);
      font-size: 13px;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: 12px;
      cursor: pointer;
    }
    .btn-ob-skip:hover {
      color: var(--ink);
    }
    .server-config-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.14);
      color: #fff;
    }
    .server-status-dot.online {
      background: var(--lime);
      box-shadow: 0 0 8px var(--lime);
    }
    .server-status-dot.offline {
      background: var(--orange);
      box-shadow: 0 0 8px var(--orange);
    }
    .mask-chips-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 6px;
    }
    .mask-chip {
      padding: 6px 14px;
      border-radius: 18px;
      background: rgba(255,255,255,0.08);
      color: #fff;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      border: 1.5px solid transparent;
      transition: all 0.2s ease;
    }
    .mask-chip.selected {
      background: var(--lime);
      color: var(--ink);
      font-weight: 800;
      border-color: var(--lime-d);
    }
'''

target_style_end = r'  </style>'
if target_style_end in code:
    code = code.replace(target_style_end, css_to_add + '\n  </style>', 1)
    print("CSS added.")
else:
    print("ERROR: </style> not found")
    sys.exit(1)

# 2. ADD SERVER CONFIG MODAL HTML
modal_html = r'''
    <!-- SERVER CONFIGURATION MODAL -->
    <div class="game-modal" id="server-config-modal" style="z-index:100000">
      <div class="game-modal-card" style="max-width:440px;padding:24px;background:#0d2432;border:1px solid rgba(130,216,47,0.3)">
        <div class="game-modal-header" style="margin-bottom:12px">
          <div class="game-modal-title"><span style="font-size:20px">🌐</span><span style="font-size:16px;font-weight:800;color:#fff">Sovereign Relay Endpoint</span></div>
          <button class="icon-btn" id="btn-close-server-config" style="width:28px;height:28px">✕</button>
        </div>
        <p style="font-size:12px;color:var(--mute);margin-bottom:14px;line-height:1.4">Configure the relay server endpoint for this device. Supports cloud tunnel, local Wi-Fi LAN, or offline sovereign mode.</p>
        
        <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;margin-bottom:6px">Active Server URL</div>
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <input type="text" id="cfg-server-url-input" class="auth-input" style="flex:1;font-size:12px;padding:10px 12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);border-radius:10px;color:#fff" placeholder="https://... or http://192.168.1.107:5174">
          <button type="button" class="btn-primary" id="btn-test-server-conn" style="padding:0 14px;font-size:12px;height:auto;white-space:nowrap">⚡ Test</button>
        </div>

        <div id="cfg-server-test-result" style="font-size:12px;margin-bottom:14px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.05);display:none"></div>

        <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;margin-bottom:8px">Quick Presets</div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px">
          <button type="button" class="btn-secondary" id="preset-cloud-tunnel" style="text-align:left;padding:10px 12px;font-size:12px;border-radius:12px;background:rgba(255,255,255,0.06);color:#fff;border:1px solid rgba(255,255,255,0.1);cursor:pointer">
            <b>🌐 Cloud Tunnel (Active)</b><br><small style="color:var(--lime)">https://tasty-trains-march.loca.lt</small>
          </button>
          <button type="button" class="btn-secondary" id="preset-lan-relay" style="text-align:left;padding:10px 12px;font-size:12px;border-radius:12px;background:rgba(255,255,255,0.06);color:#fff;border:1px solid rgba(255,255,255,0.1);cursor:pointer">
            <b>🏠 Wi-Fi LAN Relay</b><br><small style="color:var(--mute)">http://192.168.1.107:5174</small>
          </button>
          <button type="button" class="btn-secondary" id="preset-localhost" style="text-align:left;padding:10px 12px;font-size:12px;border-radius:12px;background:rgba(255,255,255,0.06);color:#fff;border:1px solid rgba(255,255,255,0.1);cursor:pointer">
            <b>💻 Localhost (Fast)</b><br><small style="color:var(--mute)">http://localhost:5174</small>
          </button>
        </div>

        <div style="display:flex;gap:10px">
          <button type="button" class="btn-primary" id="btn-save-server-config" style="flex:1">Save & Connect</button>
          <button type="button" class="btn-secondary" id="btn-switch-offline-mode" style="flex:1;background:rgba(255,255,255,0.1);color:#fff;border:none;border-radius:12px;font-weight:700;font-size:12px;cursor:pointer">Local Mode</button>
        </div>
      </div>
    </div>
'''

target_modal_anchor = r'    <!-- NEW CHAT MODAL -->'
if target_modal_anchor in code:
    code = code.replace(target_modal_anchor, modal_html + '\n' + target_modal_anchor, 1)
    print("Modal HTML added before NEW CHAT MODAL.")
else:
    print("ERROR: NEW CHAT MODAL anchor not found")
    sys.exit(1)

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(code)

print("Pass 1 finished successfully!")
