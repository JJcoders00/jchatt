# build_full_killer_jchatt.py
import os
import re
import base64
import sys

sys.stdout.reconfigure(encoding='utf-8')
print("=== BUILDING JCHATT V2 MAANG-GRADE SOVEREIGN MESSENGER WITH ALL KILLER FEATURES ===")

with open('index_base.html', 'r', encoding='utf-8') as f:
    html = f.read()

# ------------------------------------------------------------------------------
# STEP 0: Apply Instant Account & Handle Checker from patch_master.py
# ------------------------------------------------------------------------------
html = html.replace(
    "const DEFAULT_CLOUD_TUNNEL = 'https://725f23caf39643.lhr.life';",
    "const DEFAULT_CLOUD_TUNNEL = 'https://06d423fd4d0eb9.lhr.life';"
)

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

if old_reg_section in html:
    html = html.replace(old_reg_section, new_reg_section)
    print("✓ Applied 1-tap instant sovereign account creation card")

# ------------------------------------------------------------------------------
# STEP 1: Killer CSS (Ephemeral, View-Once, Masks, Weather Radar, Quick Notes)
# ------------------------------------------------------------------------------
killer_css = """
    /* ===== KILLER FEATURES CSS ===== */
    @keyframes burnVanish {
      0% { opacity: 1; transform: scale(1); filter: blur(0); }
      40% { opacity: 0.8; filter: blur(3px); transform: scale(0.97) translateY(-2px); }
      100% { opacity: 0; filter: blur(12px); transform: scale(0.7) translateY(-14px); }
    }
    .burn-vanish {
      animation: burnVanish 0.45s forwards cubic-bezier(0.4, 0, 0.2, 1) !important;
      pointer-events: none;
    }
    .ephemeral-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 10px;
      font-weight: 700;
      color: #ff6a2b;
      background: rgba(255, 106, 43, 0.15);
      border: 1px solid rgba(255, 106, 43, 0.3);
      border-radius: 8px;
      padding: 1px 6px;
      margin-left: 6px;
    }
    .burn-countdown-bar {
      height: 3px;
      background: #ff4747;
      border-radius: 2px;
      margin-top: 6px;
      animation: burnProgress 5s linear forwards;
    }
    @keyframes burnProgress {
      from { width: 100%; }
      to { width: 0%; }
    }
    .view-once-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      background: rgba(18, 49, 64, 0.85);
      backdrop-filter: blur(10px);
      border: 1.5px dashed rgba(130, 216, 47, 0.5);
      border-radius: 14px;
      cursor: pointer;
      user-select: none;
      transition: all 0.2s ease;
      min-width: 220px;
    }
    .view-once-card:hover {
      background: rgba(18, 49, 64, 1);
      border-color: var(--lime);
      transform: translateY(-1px);
    }
    .view-once-card.opened {
      border: 1.5px solid rgba(255, 255, 255, 0.12);
      background: rgba(0, 0, 0, 0.2);
      opacity: 0.65;
      cursor: default;
      transform: none;
    }
    .view-once-badge {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: rgba(130, 216, 47, 0.15);
      border: 1.5px solid var(--lime);
      color: var(--lime);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .view-once-card.opened .view-once-badge {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.2);
      color: var(--mute);
    }
    .view-once-title {
      font-size: 13px;
      font-weight: 700;
      color: #ffffff;
    }
    .view-once-card.opened .view-once-title {
      color: var(--mute);
    }
    .view-once-sub {
      font-size: 10px;
      color: var(--mute);
      margin-top: 2px;
    }
    .view-once-toggle {
      width: 34px !important;
      height: 34px !important;
      border-radius: 50% !important;
      font-weight: 800 !important;
      font-size: 15px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      border: 1.5px solid rgba(255, 255, 255, 0.18) !important;
      color: var(--mute) !important;
      transition: all 0.2s ease !important;
    }
    .view-once-toggle.active {
      color: var(--lime) !important;
      border-color: var(--lime) !important;
      background: rgba(130, 216, 47, 0.18) !important;
      box-shadow: 0 0 12px rgba(130, 216, 47, 0.45) !important;
    }
    .chat-mask-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      background: rgba(130, 216, 47, 0.12);
      color: var(--lime);
      border: 1px solid rgba(130, 216, 47, 0.28);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .chat-mask-pill:hover {
      background: rgba(130, 216, 47, 0.22);
      border-color: var(--lime);
    }
    .ephemeral-header-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      background: rgba(255, 106, 43, 0.12);
      color: #ff8a4b;
      border: 1px solid rgba(255, 106, 43, 0.28);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .ephemeral-header-pill:hover {
      background: rgba(255, 106, 43, 0.22);
      border-color: #ff8a4b;
    }
    .vault-chat-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      margin-left: 5px;
      color: #ffd700;
    }
    .msg-mask-tag {
      font-size: 10px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.45);
      margin-left: 6px;
    }
    .weather-radar-modal {
      position: fixed;
      inset: 0;
      background: linear-gradient(180deg, #0b1a2d 0%, #06101c 100%);
      z-index: 10000;
      display: none;
      flex-direction: column;
      color: #ffffff;
      overflow-y: auto;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .weather-radar-modal.active { display: flex; }
    .radar-sweep-screen {
      position: relative;
      height: 220px;
      background: radial-gradient(circle, #0e2f4c 0%, #061320 80%);
      border-radius: 18px;
      overflow: hidden;
      margin: 14px;
      border: 1px solid rgba(45, 157, 134, 0.3);
    }
    .radar-sweep-beam {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 130px;
      height: 130px;
      background: conic-gradient(from 0deg, rgba(130, 216, 47, 0.4) 0deg, rgba(45, 157, 134, 0.1) 40deg, transparent 60deg);
      border-radius: 50%;
      transform-origin: 0 0;
      animation: sweepRadar 4s linear infinite;
    }
    @keyframes sweepRadar {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .quick-notes-modal {
      position: fixed;
      inset: 0;
      background: #1c1c1e;
      z-index: 10000;
      display: none;
      flex-direction: column;
      color: #f2f2f7;
      overflow-y: auto;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .quick-notes-modal.active { display: flex; }
    .notes-card-item {
      background: #2c2c2e;
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 10px;
      cursor: pointer;
      transition: background 0.15s;
    }
    .notes-card-item:hover {
      background: #3a3a3c;
    }
"""

html = html.replace('</style>', killer_css + '\n  </style>')
print("✓ Injected Killer CSS")

# ------------------------------------------------------------------------------
# STEP 2: Killer Modals (Weather Radar, Quick Notes, Mask Picker, Ephemeral Picker)
# ------------------------------------------------------------------------------
killer_modals = """
    <!-- 5b. FAKE WEATHER RADAR DISGUISE SCREEN -->
    <div class="weather-radar-modal" id="weather-radar-modal">
      <div style="padding:16px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.08)">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:20px">🛰️</span>
          <span style="font-size:14px;font-weight:700;letter-spacing:0.04em">GLOBAL DOPPLER RADAR</span>
        </div>
        <button class="icon-btn" id="btn-close-weather" style="width:30px;height:30px;color:rgba(255,255,255,0.7)">✕</button>
      </div>

      <div style="padding:16px">
        <input type="text" id="weather-search-input" placeholder="Search city or radar coordinates..." style="width:100%;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);color:#fff;font-size:13px;outline:none;margin-bottom:14px;box-sizing:border-box">

        <div style="background:rgba(255,255,255,0.05);border-radius:16px;padding:18px;text-align:center;margin-bottom:14px">
          <div style="font-size:13px;color:rgba(255,255,255,0.6);font-weight:600">Zurich, Switzerland</div>
          <div id="weather-stealth-temp" style="font-size:54px;font-weight:800;color:#ffffff;margin:6px 0;cursor:pointer;user-select:none" title="Live temperature">14°C</div>
          <div style="font-size:14px;color:#82d82f;font-weight:600">Mostly Sunny · Precip: 0%</div>
          <div style="font-size:11px;color:rgba(255,255,255,0.4);margin-top:4px">Wind: 11 km/h WNW · Barometer: 1018 hPa</div>
        </div>

        <div style="font-size:12px;font-weight:700;color:rgba(255,255,255,0.6);text-transform:uppercase;margin-bottom:8px">Live Satellite Sweep</div>
        <div class="radar-sweep-screen">
          <div class="radar-sweep-beam"></div>
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none">
            <div style="width:160px;height:160px;border:1px dashed rgba(45,157,134,0.4);border-radius:50%"></div>
          </div>
          <div style="position:absolute;bottom:10px;left:14px;font-size:11px;color:#82d82f;font-weight:700">● LIVE FEED ACTIVE · 1.2 GHz</div>
        </div>

        <div style="font-size:12px;font-weight:700;color:rgba(255,255,255,0.6);text-transform:uppercase;margin:14px 0 8px">Hourly Forecast</div>
        <div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:10px">
          <div style="background:rgba(255,255,255,0.06);border-radius:12px;padding:10px 14px;text-align:center;min-width:64px"><div style="font-size:11px;color:rgba(255,255,255,0.6)">Now</div><div style="font-size:16px;margin:4px 0">☀️</div><div style="font-size:12px;font-weight:700">14°</div></div>
          <div style="background:rgba(255,255,255,0.06);border-radius:12px;padding:10px 14px;text-align:center;min-width:64px"><div style="font-size:11px;color:rgba(255,255,255,0.6)">15:00</div><div style="font-size:16px;margin:4px 0">🌤️</div><div style="font-size:12px;font-weight:700">15°</div></div>
          <div style="background:rgba(255,255,255,0.06);border-radius:12px;padding:10px 14px;text-align:center;min-width:64px"><div style="font-size:11px;color:rgba(255,255,255,0.6)">16:00</div><div style="font-size:16px;margin:4px 0">⛅</div><div style="font-size:12px;font-weight:700">14°</div></div>
          <div style="background:rgba(255,255,255,0.06);border-radius:12px;padding:10px 14px;text-align:center;min-width:64px"><div style="font-size:11px;color:rgba(255,255,255,0.6)">17:00</div><div style="font-size:16px;margin:4px 0">⛅</div><div style="font-size:12px;font-weight:700">13°</div></div>
          <div style="background:rgba(255,255,255,0.06);border-radius:12px;padding:10px 14px;text-align:center;min-width:64px"><div style="font-size:11px;color:rgba(255,255,255,0.6)">18:00</div><div style="font-size:16px;margin:4px 0">🌙</div><div style="font-size:12px;font-weight:700">11°</div></div>
        </div>
      </div>
    </div>

    <!-- 5c. FAKE QUICK NOTES DISGUISE SCREEN -->
    <div class="quick-notes-modal" id="quick-notes-modal">
      <div style="padding:16px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.08)">
        <div style="font-size:18px;font-weight:800;color:#f2f2f7">Quick Notes</div>
        <div style="display:flex;gap:8px">
          <button class="icon-btn" id="btn-notes-new" style="width:32px;height:32px;background:#e5a93c;color:#1c1c1e;border-radius:50%;font-size:16px;font-weight:800">+</button>
          <button class="icon-btn" id="btn-close-notes" style="width:32px;height:32px;color:rgba(255,255,255,0.7)">✕</button>
        </div>
      </div>

      <div style="padding:16px">
        <input type="text" id="notes-search-input" placeholder="Search notes..." style="width:100%;padding:10px 14px;border-radius:10px;background:#2c2c2e;border:none;color:#fff;font-size:14px;outline:none;margin-bottom:16px;box-sizing:border-box">

        <div id="notes-editor-wrap" style="display:none;background:#2c2c2e;border-radius:12px;padding:16px;margin-bottom:16px">
          <input type="text" id="note-edit-title" placeholder="Note Title" style="width:100%;background:transparent;border:none;color:#fff;font-size:16px;font-weight:700;outline:none;margin-bottom:10px">
          <textarea id="note-edit-body" rows="4" placeholder="Note details..." style="width:100%;background:transparent;border:none;color:rgba(255,255,255,0.8);font-size:14px;outline:none;resize:none;font-family:inherit"></textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px">
            <button class="btn-primary" id="btn-save-note" style="height:32px;font-size:12px;padding:0 14px;background:#e5a93c;color:#1c1c1e;font-weight:700">Save Note</button>
          </div>
        </div>

        <div id="notes-cards-list">
          <div class="notes-card-item">
            <div style="font-size:15px;font-weight:700;margin-bottom:4px">🛒 Grocery & Farmers Market</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.6)">Cold-pressed olive oil, sourdough bread, organic oats, lemons, fresh mint.</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.4);margin-top:6px">Edited 2 hours ago</div>
          </div>
          <div class="notes-card-item">
            <div style="font-size:15px;font-weight:700;margin-bottom:4px">📚 Summer Reading List</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.6)">Designing Data-Intensive Applications, The Sovereign Individual, Clean Architecture.</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.4);margin-top:6px">Edited yesterday</div>
          </div>
          <div class="notes-card-item">
            <div style="font-size:15px;font-weight:700;margin-bottom:4px">🏋️ Weekly Training Split</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.6)">Monday: Push & Core · Wednesday: 10km Trail Run · Friday: Legs & Pull.</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.4);margin-top:6px">Edited 3 days ago</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 7b. MULTI-MASK IDENTITY PICKER MODAL -->
    <div class="game-modal" id="mask-picker-modal">
      <div class="game-modal-card" style="max-width:380px">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>🎭</span><span>Switch Persona Mask</span></div>
          <button class="icon-btn" id="btn-close-mask-picker" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute);margin-bottom:14px;line-height:1.4">
          Choose which sovereign mask identity to wear in this conversation. Your other masks remain sealed.
        </div>
        <div style="display:flex;flex-direction:column;gap:8px" id="mask-options-list"></div>
        <div style="margin-top:14px;border-top:1px solid rgba(255,255,255,0.08);padding-top:12px">
          <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;margin-bottom:6px">Custom Mask Handle</div>
          <div style="display:flex;gap:8px">
            <input type="text" id="custom-mask-input" placeholder="e.g. crypto, legal, hiker" style="flex:1;padding:8px 12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);border-radius:10px;color:#fff;font-size:12px;outline:none">
            <button class="btn-primary" id="btn-apply-custom-mask" style="height:34px;font-size:11px;padding:0 12px">Wear Mask</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 7c. EPHEMERAL DISAPPEARING TIMER PICKER MODAL -->
    <div class="game-modal" id="ephemeral-timer-modal">
      <div class="game-modal-card" style="max-width:360px">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>⏱️</span><span>Disappearing Messages</span></div>
          <button class="icon-btn" id="btn-close-ephemeral-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute);margin-bottom:14px;line-height:1.4">
          When enabled, all new messages sent in this chat vanish automatically after the selected duration.
        </div>
        <div style="display:flex;flex-direction:column;gap:8px" id="ephemeral-options-list">
          <button class="btn-primary ephemeral-opt-btn" data-ttl="0" style="background:#123140;color:#fff;justify-content:flex-start;padding:12px 14px">⏱️ Off (Permanent Messages)</button>
          <button class="btn-primary ephemeral-opt-btn" data-ttl="10000" style="background:#123140;color:#ff6a2b;justify-content:flex-start;padding:12px 14px;font-weight:700">🔥 10 Seconds (Instant Self-Destruct)</button>
          <button class="btn-primary ephemeral-opt-btn" data-ttl="60000" style="background:#123140;color:#fff;justify-content:flex-start;padding:12px 14px">⏱️ 1 Minute</button>
          <button class="btn-primary ephemeral-opt-btn" data-ttl="3600000" style="background:#123140;color:#fff;justify-content:flex-start;padding:12px 14px">⏱️ 1 Hour</button>
          <button class="btn-primary ephemeral-opt-btn" data-ttl="86400000" style="background:#123140;color:#fff;justify-content:flex-start;padding:12px 14px">⏱️ 24 Hours (1 Day)</button>
          <button class="btn-primary ephemeral-opt-btn" data-ttl="604800000" style="background:#123140;color:#fff;justify-content:flex-start;padding:12px 14px">⏱️ 7 Days</button>
          <button class="btn-primary ephemeral-opt-btn" data-ttl="burn" style="background:#123140;color:#ff4747;justify-content:flex-start;padding:12px 14px;font-weight:800">💥 Burn After Reading (Vanishes 5s after viewing)</button>
        </div>
      </div>
    </div>
"""

html = html.replace('</div>\n    </div>\n\n    <!-- 6. IN-CHAT FUN & GAMES MODALS -->', '</div>\n    </div>\n' + killer_modals + '\n    <!-- 6. IN-CHAT FUN & GAMES MODALS -->')
print("✓ Injected Killer Modals")

# ------------------------------------------------------------------------------
# STEP 3: STATE Extensions (Vault, Duress, View-Once) + window Exposure
# ------------------------------------------------------------------------------
old_state = """    const STATE = {
      user: JSON.parse(localStorage.getItem('jchatt_user') || 'null'),
      authView: (localStorage.getItem('jchatt_intro_completed') === 'true') ? 'auth' : 'onboarding',
      introStep: 0,
      authTab: 'register',
      avatarCategory: 'human',
      selectedAvatar: ASSETS.humanAvatars[0],
      selectedMask: 'Main',
      activeTab: 'chats', // 'chats' | 'calls' | 'vault' | 'settings'
      activeFilter: 'all', // 'all' | 'unread' | 'groups'
      searchQuery: '',
      chats: [],
      activeChat: null,
      messages: {},
      burnTimer: 'Off',
      ws: null,
      activeCall: null,
      calcBuffer: '0'
    };"""

new_state = """    const STATE = {
      user: JSON.parse(localStorage.getItem('jchatt_user') || 'null'),
      authView: (localStorage.getItem('jchatt_intro_completed') === 'true') ? 'auth' : 'onboarding',
      introStep: 0,
      authTab: 'register',
      avatarCategory: 'human',
      selectedAvatar: ASSETS.humanAvatars[0],
      selectedMask: 'Main',
      activeTab: 'chats', // 'chats' | 'calls' | 'shield' | 'settings'
      activeFilter: 'all', // 'all' | 'unread' | 'groups' | 'masks'
      searchQuery: '',
      chats: [],
      activeChat: null,
      messages: {},
      burnTimer: 'Off',
      ws: null,
      activeCall: null,
      calcBuffer: '0',
      // Killer Privacy & Security State
      vaultUnlocked: false,
      vaultPin: localStorage.getItem('jchatt_vault_pin') || '7777',
      isDuress: false,
      duressPin: localStorage.getItem('jchatt_duress_pin') || '9999',
      isViewOnceActive: false,
      weatherTapCount: 0,
      _realUserBackup: null,
      _realChatsBackup: null
    };
    window.STATE = STATE;
    window.ASSETS = ASSETS;"""

html = html.replace(old_state, new_state)
print("✓ Updated STATE and exposed window.STATE / window.ASSETS")

# ------------------------------------------------------------------------------
# STEP 4: Helper Functions (Decoy chats, Ephemeral auto-purge, View-Once shredder)
# ------------------------------------------------------------------------------
helpers = """
    /* ===== JCHATT KILLER SUITE HELPER FUNCTIONS ===== */
    const DECOY_CIVILIAN_CHATS = [
      {
        id: 'decoy_mom',
        peer: { id: '@eleanor_mom', name: 'Mom (Eleanor)', avatar_url: ASSETS.humanAvatars[1] || ASSETS.hero, online: true },
        last_message: 'Don\\'t forget to pick up olive oil and sourdough on your way home!',
        last_message_time: Date.now() - (12 * 60 * 1000),
        unread_count: 1,
        active_mask: 'main',
        is_vault: false
      },
      {
        id: 'decoy_grocer',
        peer: { id: '@green_grocer', name: 'Green Grocers Delivery', avatar_url: ASSETS.humanAvatars[2] || ASSETS.hero, online: false },
        last_message: 'Your organic fruit and vegetable basket has been delivered to your front porch.',
        last_message_time: Date.now() - (75 * 60 * 1000),
        unread_count: 0,
        active_mask: 'main',
        is_vault: false
      },
      {
        id: 'decoy_cycling',
        peer: { id: '@alpine_cycling', name: 'Alpine Cycling Club', avatar_url: ASSETS.humanAvatars[3] || ASSETS.hero, online: true },
        last_message: 'Saturday morning group ride starts at 7:30 AM at the lake bridge.',
        last_message_time: Date.now() - (18 * 3600 * 1000),
        unread_count: 0,
        active_mask: 'main',
        is_vault: false
      },
      {
        id: 'decoy_apartment',
        peer: { id: '@property_mgmt', name: 'Apartment Management', avatar_url: ASSETS.humanAvatars[0] || ASSETS.hero, online: false },
        last_message: 'Routine water meter inspection scheduled for Thursday 10:00 AM.',
        last_message_time: Date.now() - (48 * 3600 * 1000),
        unread_count: 0,
        active_mask: 'main',
        is_vault: false
      },
      {
        id: 'decoy_recipes',
        peer: { id: '@daily_recipes', name: 'Daily Sourdough Recipes', avatar_url: ASSETS.humanAvatars[4] || ASSETS.hero, online: false },
        last_message: 'Sourdough hydration ratios: 75% water, 20% starter, 2% sea salt.',
        last_message_time: Date.now() - (72 * 3600 * 1000),
        unread_count: 0,
        active_mask: 'main',
        is_vault: false
      }
    ];

    const DECOY_CIVILIAN_MESSAGES = {
      'decoy_mom': [
        { id: 'dm1', chat_id: 'decoy_mom', from_user: '@eleanor_mom', to_user: '@alex_river', text: 'Hi Alex! Are you visiting this Sunday?', timestamp: Date.now() - 3600000, status: 'read' },
        { id: 'dm2', chat_id: 'decoy_mom', from_user: '@alex_river', to_user: '@eleanor_mom', text: 'Yes Mom, I will be there around 1 PM!', timestamp: Date.now() - 1800000, status: 'read' },
        { id: 'dm3', chat_id: 'decoy_mom', from_user: '@eleanor_mom', to_user: '@alex_river', text: 'Don\\'t forget to pick up olive oil and sourdough on your way home!', timestamp: Date.now() - 720000, status: 'delivered' }
      ]
    };

    function activateDuressMode() {
      // ZERO VISUAL TELL: Silently switches to realistic decoy persona and chats
      STATE.isDuress = true;
      if (!STATE._realUserBackup) STATE._realUserBackup = { ...STATE.user };
      if (!STATE._realChatsBackup) STATE._realChatsBackup = [...STATE.chats];

      STATE.user = {
        id: '@alex_river',
        name: 'Alex River',
        avatar_url: ASSETS.humanAvatars[0] || '/images/mascot/mascot_hero.png',
        status: 'Hey there! Using JChatt.',
        is_decoy: true
      };
      STATE.chats = DECOY_CIVILIAN_CHATS;
      Object.assign(STATE.messages, DECOY_CIVILIAN_MESSAGES);
      STATE.activeChat = null;
      triggerHaptic(30);

      const scroll = document.getElementById('sidebar-scroll');
      if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      const main = document.getElementById('main-pane');
      if (main) main.innerHTML = renderEmptyState();
    }

    function deactivateDuressMode() {
      STATE.isDuress = false;
      if (STATE._realUserBackup) {
        STATE.user = { ...STATE._realUserBackup };
        STATE._realUserBackup = null;
      }
      if (STATE._realChatsBackup) {
        STATE.chats = [...STATE._realChatsBackup];
        STATE._realChatsBackup = null;
      }
      triggerHaptic(20);
      const scroll = document.getElementById('sidebar-scroll');
      if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
    }

    function getEphemeralLabel(ttl) {
      if (!ttl || ttl === 0 || ttl === '0') return 'Off';
      if (ttl === 'burn') return 'Burn';
      if (ttl === 10000 || ttl === '10000') return '10s';
      if (ttl === 60000 || ttl === '60000') return '1m';
      if (ttl === 3600000 || ttl === '3600000') return '1h';
      if (ttl === 86400000 || ttl === '86400000') return '24h';
      if (ttl === 604800000 || ttl === '604800000') return '7d';
      return 'Off';
    }

    function getCountdownStr(expiresAt) {
      if (!expiresAt) return '';
      const leftMs = expiresAt - Date.now();
      if (leftMs <= 0) return '0s';
      const sec = Math.ceil(leftMs / 1000);
      if (sec < 60) return `${sec}s`;
      const min = Math.ceil(sec / 60);
      if (min < 60) return `${min}m`;
      const hr = Math.ceil(min / 60);
      return `${hr}h`;
    }

    // Ephemeral Auto-Destruction Ticking Engine (Every 1000ms)
    setInterval(() => {
      const now = Date.now();
      Object.keys(STATE.messages).forEach(chatId => {
        const msgs = STATE.messages[chatId];
        if (!Array.isArray(msgs)) return;

        for (let i = msgs.length - 1; i >= 0; i--) {
          const m = msgs[i];
          if (m.expires_at && now >= m.expires_at) {
            const el = document.querySelector(`[data-msg-id="${m.id}"]`);
            if (el) {
              el.classList.add('burn-vanish');
              setTimeout(() => el.remove(), 420);
            }
            msgs.splice(i, 1);
          }
        }
      });

      document.querySelectorAll('.ephemeral-badge').forEach(badge => {
        const id = badge.id.replace('timer-badge-', '');
        let targetMsg = null;
        for (const cid in STATE.messages) {
          const found = (STATE.messages[cid] || []).find(x => x.id === id);
          if (found) { targetMsg = found; break; }
        }
        if (targetMsg && targetMsg.expires_at) {
          badge.textContent = '⏱️ ' + getCountdownStr(targetMsg.expires_at);
        }
      });
    }, 1000);

    // View-Once Opener & Incinerator
    window.openViewOnceMedia = function(msgId) {
      let targetMsg = null;
      for (const cid in STATE.messages) {
        const found = (STATE.messages[cid] || []).find(x => x.id === msgId);
        if (found) { targetMsg = found; break; }
      }
      if (!targetMsg || targetMsg.is_opened) return;

      const media = targetMsg.media_data ? (typeof targetMsg.media_data === 'string' && targetMsg.media_data.startsWith('{') ? JSON.parse(targetMsg.media_data) : targetMsg.media_data) : null;
      const src = typeof media === 'string' ? media : (media?.data || media?.url || ASSETS.hero);

      openPhotoViewer(src, '① View-Once Photo (Disappears when closed)');

      const closeHandler = () => {
        targetMsg.is_opened = true;
        targetMsg.media_data = null; // Shred raw data from memory
        playNativeSound('move');
        triggerHaptic(20);

        const card = document.querySelector(`[data-msg-id="${msgId}"]`);
        if (card) {
          card.outerHTML = `
            <div class="view-once-card opened" data-msg-id="${msgId}">
              <div class="view-once-badge">①</div>
              <div>
                <div class="view-once-title">Photo · Opened</div>
                <div class="view-once-sub">Media vanished forever</div>
              </div>
            </div>
          `;
        }
        document.getElementById('btn-close-photo-viewer')?.removeEventListener('click', closeHandler);
      };

      document.getElementById('btn-close-photo-viewer')?.addEventListener('click', closeHandler, { once: true });
    };

    // Burn After Reading Reveal Engine
    window.revealBurnAfterReading = function(msgId) {
      let targetMsg = null;
      for (const cid in STATE.messages) {
        const found = (STATE.messages[cid] || []).find(x => x.id === msgId);
        if (found) { targetMsg = found; break; }
      }
      if (!targetMsg) return;

      targetMsg.is_burned_revealed = true;
      targetMsg.expires_at = Date.now() + 5000; // 5 seconds burn timer
      playNativeSound('send');
      triggerHaptic(15);

      const card = document.querySelector(`[data-msg-id="${msgId}"]`);
      if (card) {
        card.innerHTML = `
          <div class="msg-text-content" style="color:#ff6a2b;font-weight:700">
            🔥 ${escapeHtml(targetMsg.text || 'Encrypted burn content')}
            <div class="burn-countdown-bar"></div>
          </div>
        `;
      }
    };
"""

html = html.replace("    /* ===== VIEW RENDERING ===== */", helpers + "\n    /* ===== VIEW RENDERING ===== */")
print("✓ Injected Helper Functions")

# ------------------------------------------------------------------------------
# STEP 5: Chat Header Actions (Mask pill, Ephemeral pill, Vault lock button)
# ------------------------------------------------------------------------------
old_header_actions = """            <div class="chat-header-actions">
              <button class="icon-btn" id="btn-voice-call" title="Encrypted Voice Call">
                ${icon('phone', 18)}
              </button>
              <button class="icon-btn" id="btn-video-call" title="Encrypted Video Call">
                ${icon('video', 18)}
              </button>
            </div>"""

new_header_actions = """            <div class="chat-header-actions" style="display:flex;align-items:center;gap:6px">
              <button class="chat-mask-pill" id="btn-chat-mask-picker" title="Switch your Mask Persona for this chat">
                🎭 <span id="chat-mask-label">${STATE.activeChat?.active_mask ? (STATE.user?.id + ':' + STATE.activeChat.active_mask) : (STATE.user?.id + ':main')}</span> ▾
              </button>
              <button class="ephemeral-header-pill" id="btn-ephemeral-picker" title="Disappearing Messages Timer">
                ⏱️ <span id="chat-ephemeral-label">${getEphemeralLabel(STATE.activeChat?.ephemeral_setting)}</span> ▾
              </button>
              <button class="icon-btn" id="btn-toggle-chat-vault" title="Toggle Secret Vault Status for this chat" style="font-size:16px">
                ${STATE.activeChat?.is_vault ? '🔒' : '🔓'}
              </button>
              <button class="icon-btn" id="btn-voice-call" title="Encrypted Voice Call">
                ${icon('phone', 18)}
              </button>
              <button class="icon-btn" id="btn-video-call" title="Encrypted Video Call">
                ${icon('video', 18)}
              </button>
            </div>"""

html = html.replace(old_header_actions, new_header_actions)
print("✓ Updated Chat Header with Mask, Ephemeral, and Vault pills")

# ------------------------------------------------------------------------------
# STEP 6: Composer (Attach Button + Circled ① View-Once Button)
# ------------------------------------------------------------------------------
old_composer_attach = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>"""

new_composer_attach = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>
            <button class="icon-btn view-once-toggle ${STATE.isViewOnceActive ? 'active' : ''}" id="btn-toggle-view-once" title="Toggle View-Once Mode (Photo vanishes after 1 look)">
              ①
            </button>"""

assert old_composer_attach in html, "old_composer_attach not found in html"
html = html.replace(old_composer_attach, new_composer_attach)
print("✓ Added Circled ① View-Once button to composer")

# ------------------------------------------------------------------------------
# STEP 7: Re-write renderChatsList completely clean and robust
# ------------------------------------------------------------------------------
old_render_chats = """    async function renderChatsList(container) {
      container.innerHTML = `
        <div class="chats-list" id="chats-list-content">
          ${renderSkeletonRows(5)}
        </div>
      `;

      try {
        const data = await apiFetch(`/api/chats?user=${encodeURIComponent(STATE.user.id)}`);
        STATE.chats = data.chats || [];

        const listEl = document.getElementById('chats-list-content');
        if (!listEl) return;

        let displayChats = STATE.chats || [];
        if (STATE.searchQuery) {
          displayChats = displayChats.filter(c => {
            const name = (c.peer?.name || '').toLowerCase();
            const handle = (c.peer?.id || '').toLowerCase();
            const lastMsg = (c.last_message || '').toLowerCase();
            return name.includes(STATE.searchQuery) || handle.includes(STATE.searchQuery) || lastMsg.includes(STATE.searchQuery);
          });
        }
        if (STATE.activeFilter === 'unread') {
          displayChats = displayChats.filter(c => (c.unread_count || c.unread || 0) > 0);
        } else if (STATE.activeFilter === 'groups') {
          displayChats = displayChats.filter(c => c.is_group || (c.peer?.name || '').includes('Group') || (c.peer?.name || '').includes('Peak'));
        } else if (STATE.activeFilter === 'masks') {
          displayChats = displayChats.filter(c => (c.peer?.id || '').startsWith('@jx') || (c.peer?.id || '').startsWith('@mask'));
        }

        if (displayChats.length === 0) {
          listEl.innerHTML = `
            <div style="padding:32px 16px;text-align:center;color:var(--mute)">
              <div style="width:70px;height:70px;margin:0 auto 12px">
                <img src="${ASSETS.hero}" style="width:100%;height:100%;object-fit:contain">
              </div>
              <div style="font-weight:700;color:#fff;font-size:14px;margin-bottom:4px">No conversations yet</div>
              <div style="font-size:12px;margin-bottom:16px">Click New Chat (+) to connect with any sovereign handle.</div>
              <button class="btn-primary" id="btn-start-first-chat" style="height:36px;font-size:12px">Find Contacts</button>
            </div>
          `;
          document.getElementById('btn-start-first-chat')?.addEventListener('click', openNewChatModal);
          return;
        }

        listEl.innerHTML = displayChats.map(c => {
          const peer = c.peer || { name: 'User', avatar_url: ASSETS.hero, online: false };
          const lastMsg = c.last_message || c.lastMessage || 'Encrypted connection ready';
          const lastTime = c.last_message_time || c.lastMessageTime;
          const unread = c.unread_count || c.unread || 0;
          return `
          <div class="list-row ${STATE.activeChat?.id === c.id ? 'active' : ''}" data-chat-id="${c.id}">
            <div class="list-avatar">
              <img src="${peer.avatar_url || ASSETS.hero}" alt="${peer.name || 'User'}">
              ${peer.online ? '<div class="online-indicator"></div>' : ''}
            </div>
            <div class="list-info">
              <div class="list-name-row">
                <span class="list-name">${peer.name || 'User'}</span>
                <span class="list-time">${lastTime ? new Date(lastTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
              </div>
              <div class="list-snippet-row">
                <span class="list-snippet">${escapeHtml(lastMsg)}</span>
                ${unread > 0 ? `<span class="list-unread">${unread}</span>` : ''}
              </div>
            </div>
          </div>
        `;
        }).join('');

        listEl.querySelectorAll('.list-row').forEach(row => {
          row.addEventListener('click', () => {
            const chatId = row.getAttribute('data-chat-id');
            const chat = STATE.chats.find(x => x.id === chatId);
            if (chat) selectChat(chat);
          });
        });
      } catch (e) {
        container.innerHTML = `<div style="padding:20px;color:var(--orange)">Failed to fetch conversations.</div>`;
      }
    }"""

new_render_chats = """    async function renderChatsList(container) {
      if (!container) return;

      function updateDOM() {
        let listEl = document.getElementById('chats-list-content');
        if (!listEl) {
          container.innerHTML = `<div class="chats-list" id="chats-list-content"></div>`;
          listEl = document.getElementById('chats-list-content');
        }

        let displayChats = STATE.chats || [];

        // Secret Vault Filtering: Hide confidential vault chats unless unlocked via 7777
        const vaultChatIds = JSON.parse(localStorage.getItem('jchatt_vault_chat_ids') || '[]');
        displayChats.forEach(c => {
          if (vaultChatIds.includes(c.id)) c.is_vault = true;
        });

        if (!STATE.vaultUnlocked && !STATE.isDuress) {
          displayChats = displayChats.filter(c => !c.is_vault);
        }

        if (STATE.searchQuery) {
          const q = STATE.searchQuery.toLowerCase();
          displayChats = displayChats.filter(c => {
            const name = (c.peer?.name || '').toLowerCase();
            const handle = (c.peer?.id || '').toLowerCase();
            const lastMsg = (c.last_message || '').toLowerCase();
            return name.includes(q) || handle.includes(q) || lastMsg.includes(q);
          });
        }

        if (STATE.activeFilter === 'unread') {
          displayChats = displayChats.filter(c => (c.unread_count || c.unread || 0) > 0);
        } else if (STATE.activeFilter === 'groups') {
          displayChats = displayChats.filter(c => c.is_group || (c.peer?.name || '').includes('Group') || (c.peer?.name || '').includes('Peak'));
        } else if (STATE.activeFilter === 'masks') {
          displayChats = displayChats.filter(c => c.active_mask || (c.peer?.id || '').includes(':') || (c.peer?.id || '').startsWith('@mask'));
        }

        if (displayChats.length === 0) {
          listEl.innerHTML = `
            <div style="padding:32px 16px;text-align:center;color:var(--mute)">
              <div style="width:70px;height:70px;margin:0 auto 12px">
                <img src="${ASSETS.hero}" style="width:100%;height:100%;object-fit:contain">
              </div>
              <div style="font-weight:700;color:#fff;font-size:14px;margin-bottom:4px">No conversations yet</div>
              <div style="font-size:12px;margin-bottom:16px">Click New Chat (+) to connect with any sovereign handle.</div>
              <button class="btn-primary" id="btn-start-first-chat" style="height:36px;font-size:12px">Find Contacts</button>
            </div>
          `;
          document.getElementById('btn-start-first-chat')?.addEventListener('click', openNewChatModal);
          return;
        }

        listEl.innerHTML = displayChats.map(c => {
          const peer = c.peer || { name: 'User', avatar_url: ASSETS.hero, online: false };
          const lastMsg = c.last_message || c.lastMessage || 'Encrypted connection ready';
          const lastTime = c.last_message_time || c.lastMessageTime;
          const unread = c.unread_count || c.unread || 0;
          return `
          <div class="list-row ${STATE.activeChat?.id === c.id ? 'active' : ''}" data-chat-id="${c.id}">
            <div class="list-avatar">
              <img src="${peer.avatar_url || ASSETS.hero}" alt="${peer.name || 'User'}">
              ${peer.online ? '<div class="online-indicator"></div>' : ''}
            </div>
            <div class="list-info">
              <div class="list-name-row">
                <span class="list-name">${peer.name || 'User'}${c.is_vault ? ' <span class="vault-chat-badge" title="Secret Vault Sealed Chat">🔒</span>' : ''}${c.active_mask ? ` <span style="font-size:10px;color:var(--lime);font-weight:700">: ${c.active_mask}</span>` : ''}</span>
                <span class="list-time">${lastTime ? new Date(lastTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
              </div>
              <div class="list-snippet-row">
                <span class="list-snippet">${escapeHtml(lastMsg)}</span>
                ${unread > 0 ? `<span class="list-unread">${unread}</span>` : ''}
              </div>
            </div>
          </div>
        `;
        }).join('');

        listEl.querySelectorAll('.list-row').forEach(row => {
          row.addEventListener('click', () => {
            const chatId = row.getAttribute('data-chat-id');
            const chat = STATE.chats.find(x => x.id === chatId);
            if (chat) selectChat(chat);
          });
        });
      }

      // 1. Instant synchronous render
      updateDOM();

      // 2. Background Revalidation (Non-blocking Stale-While-Revalidate)
      if (!STATE.isDuress && STATE.user && STATE.user.id) {
        apiFetch(`/api/chats?user=${encodeURIComponent(STATE.user.id)}`).then(data => {
          if (STATE.isDuress) return; // Prevent race conditions if duress was triggered while fetch was in-flight!
          if (data && Array.isArray(data.chats) && data.chats.length > 0) {
            // Sovereign local-first merge: preserve local-only vault and offline conversations
            const merged = [...data.chats];
            (STATE.chats || []).forEach(localChat => {
              if (localChat.is_vault || !merged.some(sc => sc.id === localChat.id)) {
                if (!merged.some(sc => sc.id === localChat.id)) {
                  merged.push(localChat);
                }
              }
            });
            STATE.chats = merged;
            updateDOM();
          }
        }).catch(() => {});
      }
    }"""

assert old_render_chats in html, "old_render_chats not found in html"
html = html.replace(old_render_chats, new_render_chats)
print("✓ Replaced renderChatsList with robust offline and Vault/Decoy support")

# ------------------------------------------------------------------------------
# STEP 8: Message Content (View-Once and Burn After Reading)
# ------------------------------------------------------------------------------
old_media_block = """      if (type === 'media' || type === 'image') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.data || mediaData?.url);
        const name = mediaData?.name || 'Attachment';
        const isImg = src && (src.startsWith('data:image/') || src.match(/\\.(jpeg|jpg|gif|png|webp|svg)$/i));
        if (isImg) {
          return `
            <div class="msg-media-wrap">
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:280px;width:100%;border-radius:12px;display:block;cursor:pointer" onclick="openPhotoViewer('${src}', '${escapeHtml(name)}')">
              <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">${escapeHtml(name)}</div>
            </div>
          `;
        } else {
          return `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:rgba(0,0,0,0.25);border-radius:10px">
              <span style="font-size:24px">📄</span>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(name)}</div>
                <div style="font-size:11px;color:var(--mute)">Encrypted Attachment</div>
              </div>
              <a href="${src}" download="${escapeHtml(name)}" class="icon-btn" style="width:32px;height:32px">⬇️</a>
            </div>
          `;
        }
      }"""

new_media_block = """      // 1. View-Once Photos & Media
      if (m.view_once || (mediaData && mediaData.view_once)) {
        const isOpened = m.is_opened || m.opened;
        if (isOpened) {
          return `
            <div class="view-once-card opened" data-msg-id="${m.id}">
              <div class="view-once-badge">①</div>
              <div>
                <div class="view-once-title">Photo · Opened</div>
                <div class="view-once-sub">Media vanished forever</div>
              </div>
            </div>
          `;
        } else {
          return `
            <div class="view-once-card unread" data-msg-id="${m.id}" onclick="openViewOnceMedia('${m.id}')">
              <div class="view-once-badge">①</div>
              <div>
                <div class="view-once-title">Photo · View Once</div>
                <div class="view-once-sub">Tap to view (vanishes immediately upon closing)</div>
              </div>
            </div>
          `;
        }
      }

      // 2. Burn After Reading Ephemeral Messages
      if (m.ephemeral_ttl === 'burn' && !m.is_burned_revealed) {
        return `
          <div class="view-once-card unread" style="border-color:#ff4747;background:rgba(255,71,71,0.1)" onclick="revealBurnAfterReading('${m.id}')">
            <div class="view-once-badge" style="border-color:#ff4747;color:#ff4747">🔥</div>
            <div>
              <div class="view-once-title">Burn After Reading</div>
              <div class="view-once-sub">Tap to reveal message (self-destructs in 5s)</div>
            </div>
          </div>
        `;
      }

      if (type === 'media' || type === 'image') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.data || mediaData?.url);
        const name = mediaData?.name || 'Attachment';
        const isImg = src && (src.startsWith('data:image/') || src.match(/\\.(jpeg|jpg|gif|png|webp|svg)$/i));
        if (isImg) {
          return `
            <div class="msg-media-wrap">
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:280px;width:100%;border-radius:12px;display:block;cursor:pointer" onclick="openPhotoViewer('${src}', '${escapeHtml(name)}')">
              <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">${escapeHtml(name)}</div>
            </div>
          `;
        } else {
          return `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:rgba(0,0,0,0.25);border-radius:10px">
              <span style="font-size:24px">📄</span>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(name)}</div>
                <div style="font-size:11px;color:var(--mute)">Encrypted Attachment</div>
              </div>
              <a href="${src}" download="${escapeHtml(name)}" class="icon-btn" style="width:32px;height:32px">⬇️</a>
            </div>
          `;
        }
      }"""

assert old_media_block in html, "old_media_block not found in html"
html = html.replace(old_media_block, new_media_block)

old_meta = """            <div class="msg-meta">
              <span>${timeStr}</span>
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
            </div>"""

new_meta = """            <div class="msg-meta">
              <span>${timeStr}</span>
              ${m.sender_mask ? `<span class="msg-mask-tag">as ${escapeHtml(m.sender_mask.includes(':') ? (':' + m.sender_mask.split(':')[1]) : m.sender_mask)}</span>` : ''}
              ${m.expires_at ? `<span class="ephemeral-badge" id="timer-badge-${m.id}">⏱️ ${getCountdownStr(m.expires_at)}</span>` : ''}
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
            </div>"""

assert old_meta in html, "old_meta not found in html"
html = html.replace(old_meta, new_meta)
print("✓ Updated Message Content with View-Once and Countdown Badges")

# ------------------------------------------------------------------------------
# STEP 9: Clean selectChat & initGoogleSheetsSettings separation
# ------------------------------------------------------------------------------
old_select_chat_block = """    /* ===== CHAT SELECTION & MESSAGING ===== */
    function selectChat(chat) {
      STATE.activeChat = chat;
      document.querySelector('.web')?.classList.add('open');
      document.getElementById('web-container')?.classList.add('open');
      document.getElementById('main-pane')?.classList.add('mobile-open');
      document.getElementById('main-pane').innerHTML = renderActiveChatView();
      document.getElementById('main-pane').classList.add('mobile-open');
      bindChatEvents();

      // Global click delegation for start first chat buttons
      document.addEventListener('click', (e) => {
        if (e.target && (e.target.closest('#btn-start-first-chat') || e.target.closest('#btn-empty-start-chat') || e.target.closest('#btn-empty-start'))) {
          if (typeof openNewChatModal === 'function') openNewChatModal();
          else window.openNewChat?.();
        }
      });


      // Google Sheets Worldwide DB Sync UI Initializer
      async function initGoogleSheetsSettings() {
        try {
          const res = await apiFetch('/api/config/google-sheets');
          const input = document.getElementById('sheets-sync-url-input');
          const status = document.getElementById('sheets-sync-status-indicator');
          if (input && res.url) input.value = res.url;
          if (status) {
            if (res.configured) {
              status.textContent = '● Google Sheets Cloud Mirroring Active (' + (res.pendingCount || 0) + ' pending)';
              status.style.color = 'var(--lime)';
            } else {
              status.textContent = '○ Enter Web App URL to enable unlimited Google Sheets database';
              status.style.color = 'var(--mute)';
            }
          }
        } catch (_) {}

        document.getElementById('btn-save-sheets-url')?.addEventListener('click', async () => {
          const url = (document.getElementById('sheets-sync-url-input')?.value || '').trim();
          try {
            const res = await apiFetch('/api/config/google-sheets', {
              method: 'POST',
              body: JSON.stringify({ url: url, enabled: true })
            });
            showActionToast(url ? 'Google Sheets DB Connected!' : 'Google Sheets URL Cleared');
            initGoogleSheetsSettings();
          } catch (e) {
            showActionToast('Failed to save Google Sheets URL');
          }
        });

        document.getElementById('btn-manual-sheets-sync')?.addEventListener('click', async () => {
          showActionToast('Initiating cloud synchronization...');
          try {
            const res = await apiFetch('/api/sync/google-sheets', { method: 'POST' });
            showActionToast('Synced ' + (res.enqueuedUsers || 0) + ' users & ' + (res.enqueuedMessages || 0) + ' messages!');
            initGoogleSheetsSettings();
          } catch (e) {
            showActionToast('Cloud sync requires a valid Google Sheets URL');
          }
        });
      }
      setTimeout(initGoogleSheetsSettings, 1000);

      fetchMessages(chat.id);
    }"""

new_select_chat_block = """    /* ===== CHAT SELECTION & MESSAGING ===== */
    function selectChat(chat) {
      if (!chat) return;
      STATE.activeChat = chat;
      const main = document.getElementById('main-pane');
      if (main) {
        main.innerHTML = renderActiveChatView();
        main.classList.add('mobile-open');
      }
      document.querySelector('.web')?.classList.add('open');
      document.getElementById('web-container')?.classList.add('open');
      bindChatEvents();
      fetchMessages(chat.id);
    }

    // Google Sheets Worldwide DB Sync UI Initializer
    async function initGoogleSheetsSettings() {
      try {
        const res = await apiFetch('/api/config/google-sheets');
        const input = document.getElementById('sheets-sync-url-input');
        const status = document.getElementById('sheets-sync-status-indicator');
        if (input && res && res.url) input.value = res.url;
        if (status) {
          if (res && res.configured) {
            status.textContent = '● Google Sheets Cloud Mirroring Active (' + (res.pendingCount || 0) + ' pending)';
            status.style.color = 'var(--lime)';
          } else {
            status.textContent = '○ Enter Web App URL to enable unlimited Google Sheets database';
            status.style.color = 'var(--mute)';
          }
        }
      } catch (_) {}

      document.getElementById('btn-save-sheets-url')?.addEventListener('click', async () => {
        const url = (document.getElementById('sheets-sync-url-input')?.value || '').trim();
        try {
          const res = await apiFetch('/api/config/google-sheets', {
            method: 'POST',
            body: JSON.stringify({ url: url, enabled: true })
          });
          showToast(url ? 'Google Sheets DB Connected!' : 'Google Sheets URL Cleared');
          initGoogleSheetsSettings();
        } catch (e) {
          showToast('Failed to save Google Sheets URL');
        }
      });

      document.getElementById('btn-manual-sheets-sync')?.addEventListener('click', async () => {
        showToast('Initiating cloud synchronization...');
        try {
          const res = await apiFetch('/api/sync/google-sheets', { method: 'POST' });
          showToast('Synced ' + (res.enqueuedUsers || 0) + ' users & ' + (res.enqueuedMessages || 0) + ' messages!');
          initGoogleSheetsSettings();
        } catch (e) {
          showToast('Cloud sync requires a valid Google Sheets URL');
        }
      });
    }"""

html = html.replace(old_select_chat_block, new_select_chat_block)
print("✓ Cleanly decoupled selectChat and initGoogleSheetsSettings")

# ------------------------------------------------------------------------------
# STEP 10: sendMessage Stamping (Vault, View-Once, Ephemeral TTL, Sender Mask)
# ------------------------------------------------------------------------------
old_sendmsg_def = """    async function sendMessage(text, type = 'text', mediaData = null) {
      if (!STATE.activeChat) return;
      const chatId = STATE.activeChat.id;
      const toUser = STATE.activeChat.peer.id;
      const now = Date.now();
      const tempId = 'msg_' + now + '_' + Math.random().toString(36).substr(2, 6);

      const newMsg = {
        id: tempId,
        chat_id: chatId,
        chatId: chatId,
        from_user: STATE.user.id,
        to_user: toUser,
        from: STATE.user.id,
        to: toUser,
        type: type,
        text: text,
        media_data: (mediaData && typeof mediaData === 'object') ? JSON.stringify(mediaData) : mediaData,
        status: 'sent',
        timestamp: now
      };"""

new_sendmsg_def = """    async function sendMessage(text, type = 'text', mediaData = null) {
      if (!STATE.activeChat) return;
      const chatId = STATE.activeChat.id;
      const toUser = STATE.activeChat.peer.id;
      const now = Date.now();
      const tempId = 'msg_' + now + '_' + Math.random().toString(36).substr(2, 6);

      const ephemeralSetting = STATE.activeChat?.ephemeral_setting || 0;
      let expiresAt = null;
      if (ephemeralSetting === 'burn') {
        expiresAt = null; // armed upon recipient view
      } else if (ephemeralSetting > 0) {
        expiresAt = now + Number(ephemeralSetting);
      }

      const senderMask = STATE.activeChat?.active_mask
        ? (STATE.user.id + ':' + STATE.activeChat.active_mask)
        : (STATE.user.id + ':main');

      const isViewOnce = !!STATE.isViewOnceActive && (type === 'media' || type === 'image');
      if (isViewOnce) {
        STATE.isViewOnceActive = false; // single shot toggle
        document.getElementById('btn-toggle-view-once')?.classList.remove('active');
      }

      const newMsg = {
        id: tempId,
        chat_id: chatId,
        chatId: chatId,
        from_user: STATE.user.id,
        to_user: toUser,
        from: STATE.user.id,
        to: toUser,
        type: type,
        text: text,
        media_data: (mediaData && typeof mediaData === 'object') ? JSON.stringify(mediaData) : mediaData,
        status: 'sent',
        timestamp: now,
        is_vault: !!STATE.activeChat?.is_vault,
        view_once: isViewOnce,
        is_opened: false,
        ephemeral_ttl: ephemeralSetting,
        expires_at: expiresAt,
        sender_mask: senderMask
      };"""

html = html.replace(old_sendmsg_def, new_sendmsg_def)
print("✓ Updated sendMessage with Vault, View-Once, Ephemeral, and Mask tags")

# ------------------------------------------------------------------------------
# STEP 11: bindChatEvents (View-Once, Vault Toggle, Mask Picker, Ephemeral Picker)
# ------------------------------------------------------------------------------
old_bind_chat_end = """      // Calling buttons
      document.getElementById('btn-voice-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, false);
      });
      document.getElementById('btn-video-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, true);
      });
    }"""

new_bind_chat_end = """      // Calling buttons
      document.getElementById('btn-voice-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, false);
      });
      document.getElementById('btn-video-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, true);
      });

      // View-Once Toggle Button
      document.getElementById('btn-toggle-view-once')?.addEventListener('click', () => {
        STATE.isViewOnceActive = !STATE.isViewOnceActive;
        document.getElementById('btn-toggle-view-once')?.classList.toggle('active', STATE.isViewOnceActive);
        triggerHaptic(10);
        showToast(STATE.isViewOnceActive ? '① View-Once Mode Armed: Next photo vanishes after 1 look' : 'View-Once disarmed');
      });

      // Secret Vault Chat Toggle Button
      document.getElementById('btn-toggle-chat-vault')?.addEventListener('click', () => {
        if (!STATE.activeChat) return;
        STATE.activeChat.is_vault = !STATE.activeChat.is_vault;
        const vaultChatIds = JSON.parse(localStorage.getItem('jchatt_vault_chat_ids') || '[]');
        if (STATE.activeChat.is_vault) {
          if (!vaultChatIds.includes(STATE.activeChat.id)) vaultChatIds.push(STATE.activeChat.id);
          showToast('🔒 Chat moved into Secret Vault (accessible via 7777 in search)');
        } else {
          const idx = vaultChatIds.indexOf(STATE.activeChat.id);
          if (idx !== -1) vaultChatIds.splice(idx, 1);
          showToast('🔓 Chat removed from Secret Vault');
        }
        localStorage.setItem('jchatt_vault_chat_ids', JSON.stringify(vaultChatIds));
        document.getElementById('btn-toggle-chat-vault').textContent = STATE.activeChat.is_vault ? '🔒' : '🔓';
        triggerHaptic(15);
      });

      // Multi-Mask Identity Picker Button
      document.getElementById('btn-chat-mask-picker')?.addEventListener('click', () => {
        openMaskPickerModal();
      });

      // Ephemeral Disappearing Messages Timer Button
      document.getElementById('btn-ephemeral-picker')?.addEventListener('click', () => {
        document.getElementById('ephemeral-timer-modal')?.classList.add('active');
      });
    }"""

html = html.replace(old_bind_chat_end, new_bind_chat_end)
print("✓ Added bindChatEvents listeners for View-Once, Vault, Mask, and Ephemeral")

# ------------------------------------------------------------------------------
# STEP 12: bindMainEvents (Search bar 7777 Vault & 9999 Duress with Zero Visual Tell)
# ------------------------------------------------------------------------------
old_search_listener = """      // Search input live filtering
      document.getElementById('search-input')?.addEventListener('input', (e) => {
        STATE.searchQuery = e.target.value.toLowerCase().trim();
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      });"""

new_search_listener = """      // Search input live filtering + Secret Vault PIN (7777) + Duress Decoy PIN (9999)
      document.getElementById('search-input')?.addEventListener('input', (e) => {
        const val = e.target.value.trim();

        // 1. SECRET VAULT PIN (7777): ZERO VISUAL TELL
        if (val === (STATE.vaultPin || '7777')) {
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.vaultUnlocked = !STATE.vaultUnlocked;
          triggerHaptic(20);
          // ZERO VISUAL TELL: Silently re-renders the chat list
          const scroll = document.getElementById('sidebar-scroll');
          if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
          return;
        }

        // 2. DURESS DECOY PIN (9999): ZERO VISUAL TELL COERCION RESISTANCE
        if (val === (STATE.duressPin || '9999')) {
          e.target.value = '';
          STATE.searchQuery = '';
          activateDuressMode();
          return;
        }

        // 3. RESTORE REAL ACCOUNT FROM DURESS IF IN DECOY MODE
        if (STATE.isDuress && (val === '0000' || val === (STATE._realUserBackup?.pin || '0000'))) {
          e.target.value = '';
          STATE.searchQuery = '';
          deactivateDuressMode();
          return;
        }

        STATE.searchQuery = val.toLowerCase();
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      });"""

html = html.replace(old_search_listener, new_search_listener)
print("✓ Replaced Search Input handler with True Zero-Visual-Tell 7777 Vault and 9999 Duress")

# ------------------------------------------------------------------------------
# STEP 13: Shield View & Settings Cards (Vault, Duress, Masquerades, Google Sheets)
# ------------------------------------------------------------------------------
old_shield_calc = """          <div class="card">
            <div class="card-title">Stealth Front & Camouflage</div>
            <div style="font-size:12px;color:var(--mute)">Launch functional calculator disguise where typing <b>314159=</b> unlocks chats.</div>
            <button class="btn-primary" id="btn-open-fake-calc" style="height:36px;font-size:12px;margin-top:6px">Launch Fake Calculator Front</button>
          </div>"""

new_shield_cards = """          <!-- 1. SECRET VAULT PIN CONFIG -->
          <div class="card">
            <div class="card-title">Secret Ultra-Vault (Hidden Chats)</div>
            <div style="font-size:12px;color:var(--mute);margin-bottom:10px;line-height:1.4">
              Typing <b>7777</b> into Search silently reveals confidential vault conversations with <b>zero visual tell</b>. Type 7777 again to conceal.
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:#123140;border-radius:12px;margin-bottom:10px">
              <div>
                <div style="font-size:12px;font-weight:700;color:#fff">Vault PIN</div>
                <div style="font-size:11px;color:var(--lime)">Current: ${STATE.vaultPin || '7777'}</div>
              </div>
              <button class="btn-primary" id="btn-test-vault-toggle" style="height:32px;font-size:11px;padding:0 12px">
                ${STATE.vaultUnlocked ? '🔓 Lock Vault' : '🔒 Reveal Vault'}
              </button>
            </div>
          </div>

          <!-- 2. DURESS COERCION RESISTANCE CONFIG -->
          <div class="card">
            <div class="card-title">Duress / Coercion Resistance Decoy</div>
            <div style="font-size:12px;color:var(--mute);margin-bottom:10px;line-height:1.4">
              Typing <b>9999</b> in Search immediately replaces your entire app with a completely harmless decoy persona and innocent chat list with zero warning signs. Typing your real PIN restores your real chats.
            </div>
            <button class="btn-primary" id="btn-test-duress-mode" style="height:36px;font-size:12px;background:#ff4747;color:#fff;font-weight:700">
              🚨 Test Coercion Decoy Switch
            </button>
          </div>

          <!-- 3. STEALTH MASQUERADES (CALC, WEATHER, NOTES) -->
          <div class="card">
            <div class="card-title">Stealth Masquerades & Camouflage</div>
            <div style="font-size:12px;color:var(--mute);margin-bottom:10px">
              Disguise JChatt as working utility tools with secret unlock triggers:
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button class="btn-primary" id="btn-open-fake-calc" style="height:38px;font-size:12px;background:#123140;color:#fff;justify-content:flex-start;padding:0 14px">
                🔢 Working Calculator (Unlock Code: 314159=)
              </button>
              <button class="btn-primary" id="btn-open-weather-disguise" style="height:38px;font-size:12px;background:#123140;color:#fff;justify-content:flex-start;padding:0 14px">
                🛰️ Global Weather Radar (Unlock: Tap 14°C 4x or search 314159)
              </button>
              <button class="btn-primary" id="btn-open-notes-disguise" style="height:38px;font-size:12px;background:#123140;color:#fff;justify-content:flex-start;padding:0 14px">
                📝 Quick Notes Scratchpad (Unlock: Search or note 314159)
              </button>
            </div>
          </div>

          <!-- 4. GOOGLE SHEETS SOVEREIGN DB SYNC -->
          <div class="card">
            <div class="card-title">Google Sheets Sovereign Database Sync</div>
            <div style="font-size:12px;color:var(--mute);margin-bottom:10px;line-height:1.4">
              Mirror all sovereign messages, users, and contacts to your private Google Sheet with zero server tracking.
            </div>
            <div id="sheets-sync-status-indicator" style="font-size:12px;font-weight:700;color:var(--lime);margin-bottom:10px">
              ○ Checking Google Sheets sync status...
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <input type="text" id="sheets-sync-url-input" placeholder="Paste Google Apps Script Web App URL..." style="padding:10px 12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);border-radius:10px;color:#fff;font-size:12px;outline:none">
              <div style="display:flex;gap:8px">
                <button class="btn-primary" id="btn-save-sheets-url" style="flex:1;height:34px;font-size:11px">Connect Google Sheets</button>
                <button class="btn-primary" id="btn-manual-sheets-sync" style="flex:1;height:34px;font-size:11px;background:#123140;color:#fff">Sync Now</button>
              </div>
              <button class="btn-primary" id="btn-copy-sheets-script" style="height:34px;font-size:11px;background:rgba(255,255,255,0.06);color:#fff">
                📋 Copy Google Apps Script Code
              </button>
            </div>
          </div>"""

html = html.replace(old_shield_calc, new_shield_cards)

old_shield_events = """      document.getElementById('btn-open-fake-calc')?.addEventListener('click', () => {
        document.getElementById('fake-calc-modal')?.classList.add('active');
      });"""

new_shield_events = """      document.getElementById('btn-open-fake-calc')?.addEventListener('click', () => {
        document.getElementById('fake-calc-modal')?.classList.add('active');
        document.title = 'Calculator';
      });

      document.getElementById('btn-open-weather-disguise')?.addEventListener('click', () => {
        document.getElementById('weather-radar-modal')?.classList.add('active');
        document.title = 'Global Weather Radar';
      });

      document.getElementById('btn-open-notes-disguise')?.addEventListener('click', () => {
        document.getElementById('quick-notes-modal')?.classList.add('active');
        document.title = 'Quick Notes';
      });

      document.getElementById('btn-test-vault-toggle')?.addEventListener('click', () => {
        STATE.vaultUnlocked = !STATE.vaultUnlocked;
        triggerHaptic(20);
        showToast(STATE.vaultUnlocked ? '🔓 Vault Unlocked: Confidential chats now visible in list' : '🔒 Vault Locked: Confidential chats sealed');
        renderShieldView(container);
      });

      document.getElementById('btn-test-duress-mode')?.addEventListener('click', () => {
        activateDuressMode();
      });

      document.getElementById('btn-copy-sheets-script')?.addEventListener('click', async () => {
        try {
          const res = await apiFetch('/api/sheets/template');
          if (res && res.code) {
            navigator.clipboard.writeText(res.code);
            showToast('📋 Google Apps Script code copied to clipboard! Paste into sheets.new');
          } else {
            showToast('📋 Code template ready in google_sheets_db.js');
          }
        } catch (e) {
          showToast('📋 Code template ready in google_sheets_db.js');
        }
      });

      initGoogleSheetsSettings();"""

html = html.replace(old_shield_events, new_shield_events)
print("✓ Updated Shield View with 4 Killer Cards and Event Listeners")

# ------------------------------------------------------------------------------
# STEP 14: Modal Event Handlers & DOMContentLoaded wiring
# ------------------------------------------------------------------------------
modal_handlers = """
    function openMaskPickerModal() {
      if (!STATE.activeChat) return;
      const modal = document.getElementById('mask-picker-modal');
      const list = document.getElementById('mask-options-list');
      if (!modal || !list) return;

      const baseHandle = STATE.user ? STATE.user.id : '@user';
      const masks = [
        { id: 'main', name: 'Main Sovereign Identity', icon: '🛡️', full: baseHandle + ':main', desc: 'Your base sovereign identity' },
        { id: 'work', name: 'Work & Professional', icon: '💼', full: baseHandle + ':work', desc: 'Formal business profile' },
        { id: 'weekend', name: 'Social & Leisure', icon: '☕', full: baseHandle + ':weekend', desc: 'Relaxed weekend disguise' },
        { id: 'hiker', name: 'Outdoor & Adventure', icon: '🌲', full: baseHandle + ':hiker', desc: 'Trail, hiking & hobbies' }
      ];

      const currentMask = STATE.activeChat.active_mask || 'main';

      list.innerHTML = masks.map(m => `
        <div class="card mask-pick-card ${m.id === currentMask ? 'active-mask' : ''}" data-mask="${m.id}" style="padding:10px 14px;background:#123140;cursor:pointer;border-radius:12px;border:1.5px solid ${m.id === currentMask ? 'var(--lime)' : 'rgba(255,255,255,0.08)'}">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:20px">${m.icon}</span>
              <div>
                <div style="font-size:13px;font-weight:700;color:#fff">${m.name}</div>
                <div style="font-size:11px;color:var(--lime);font-weight:700">${m.full}</div>
              </div>
            </div>
            ${m.id === currentMask ? '<span style="color:var(--lime);font-size:14px;font-weight:800">✓ Active</span>' : ''}
          </div>
        </div>
      `).join('');

      list.querySelectorAll('.mask-pick-card').forEach(card => {
        card.addEventListener('click', () => {
          const chosen = card.getAttribute('data-mask');
          STATE.activeChat.active_mask = chosen;
          document.getElementById('chat-mask-label').textContent = baseHandle + ':' + chosen;
          const textarea = document.getElementById('composer-input');
          if (textarea) textarea.placeholder = `Message as ${baseHandle}:${chosen}...`;
          showToast(`Now speaking as ${baseHandle}:${chosen} in this chat`);
          modal.classList.remove('active');
        });
      });

      modal.classList.add('active');
    }

    function initKillerModalEvents() {
      // Mask Modal Close
      document.getElementById('btn-close-mask-picker')?.addEventListener('click', () => {
        document.getElementById('mask-picker-modal')?.classList.remove('active');
      });

      // Custom Mask Apply
      document.getElementById('btn-apply-custom-mask')?.addEventListener('click', () => {
        const input = document.getElementById('custom-mask-input');
        const val = (input?.value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
        if (!val || !STATE.activeChat) return;
        const baseHandle = STATE.user ? STATE.user.id : '@user';
        STATE.activeChat.active_mask = val;
        document.getElementById('chat-mask-label').textContent = baseHandle + ':' + val;
        const textarea = document.getElementById('composer-input');
        if (textarea) textarea.placeholder = `Message as ${baseHandle}:${val}...`;
        showToast(`Custom mask ${baseHandle}:${val} applied!`);
        document.getElementById('mask-picker-modal')?.classList.remove('active');
      });

      // Ephemeral Modal Close & Option Pickers
      document.getElementById('btn-close-ephemeral-modal')?.addEventListener('click', () => {
        document.getElementById('ephemeral-timer-modal')?.classList.remove('active');
      });

      document.querySelectorAll('.ephemeral-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!STATE.activeChat) return;
          const ttlRaw = btn.getAttribute('data-ttl');
          const ttl = (ttlRaw === 'burn') ? 'burn' : Number(ttlRaw);
          STATE.activeChat.ephemeral_setting = ttl;
          document.getElementById('chat-ephemeral-label').textContent = getEphemeralLabel(ttl);
          showToast(`Disappearing Messages set to: ${getEphemeralLabel(ttl)}`);
          document.getElementById('ephemeral-timer-modal')?.classList.remove('active');
        });
      });

      // Weather Radar Masquerade Handlers
      document.getElementById('btn-close-weather')?.addEventListener('click', () => {
        document.getElementById('weather-radar-modal')?.classList.remove('active');
        document.title = 'JChatt – Privacy is better than WhatsApp.';
      });

      const weatherTemp = document.getElementById('weather-stealth-temp');
      weatherTemp?.addEventListener('click', () => {
        STATE.weatherTapCount = (STATE.weatherTapCount || 0) + 1;
        if (STATE.weatherTapCount >= 4) {
          STATE.weatherTapCount = 0;
          document.getElementById('weather-radar-modal')?.classList.remove('active');
          document.title = 'JChatt – Privacy is better than WhatsApp.';
          showToast('⚡ Stealth Radar Camouflage Deactivated');
        }
      });

      document.getElementById('weather-search-input')?.addEventListener('input', (e) => {
        if (e.target.value.trim() === '314159') {
          e.target.value = '';
          document.getElementById('weather-radar-modal')?.classList.remove('active');
          document.title = 'JChatt – Privacy is better than WhatsApp.';
          showToast('⚡ Stealth Radar Camouflage Deactivated');
        }
      });

      // Quick Notes Masquerade Handlers
      document.getElementById('btn-close-notes')?.addEventListener('click', () => {
        document.getElementById('quick-notes-modal')?.classList.remove('active');
        document.title = 'JChatt – Privacy is better than WhatsApp.';
      });

      document.getElementById('btn-notes-new')?.addEventListener('click', () => {
        const wrap = document.getElementById('notes-editor-wrap');
        if (wrap) wrap.style.display = wrap.style.display === 'none' ? 'block' : 'none';
      });

      document.getElementById('btn-save-note')?.addEventListener('click', () => {
        const title = (document.getElementById('note-edit-title')?.value || '').trim();
        const body = (document.getElementById('note-edit-body')?.value || '').trim();
        if (title === '314159' || body === '314159') {
          document.getElementById('quick-notes-modal')?.classList.remove('active');
          document.title = 'JChatt – Privacy is better than WhatsApp.';
          showToast('⚡ Stealth Notes Camouflage Deactivated');
          return;
        }
        if (title) {
          const list = document.getElementById('notes-cards-list');
          if (list) {
            const card = document.createElement('div');
            card.className = 'notes-card-item';
            card.innerHTML = `
              <div style="font-size:15px;font-weight:700;margin-bottom:4px">${escapeHtml(title)}</div>
              <div style="font-size:13px;color:rgba(255,255,255,0.6)">${escapeHtml(body || 'Note content')}</div>
              <div style="font-size:11px;color:rgba(255,255,255,0.4);margin-top:6px">Just now</div>
            `;
            list.prepend(card);
          }
          document.getElementById('note-edit-title').value = '';
          document.getElementById('note-edit-body').value = '';
          document.getElementById('notes-editor-wrap').style.display = 'none';
        }
      });

      document.getElementById('notes-search-input')?.addEventListener('input', (e) => {
        if (e.target.value.trim() === '314159') {
          e.target.value = '';
          document.getElementById('quick-notes-modal')?.classList.remove('active');
          document.title = 'JChatt – Privacy is better than WhatsApp.';
          showToast('⚡ Stealth Notes Camouflage Deactivated');
        }
      });
    }
"""

html = html.replace("    /* ===== BOOT SEQUENCE ===== */", modal_handlers + "\n    /* ===== BOOT SEQUENCE ===== */")
html = html.replace("initChessGame();", "initChessGame();\n      initKillerModalEvents();")
print("✓ Added Modal Handlers and wired into BOOT SEQUENCE")

# Write out the final master HTML file
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print(f"✓ Saved master index.html ({len(html)} bytes)")

# ------------------------------------------------------------------------------
# STEP 15: Generate build_ultimate_jchatt.py with Base64 encoding
# ------------------------------------------------------------------------------
b64_html = base64.b64encode(html.encode('utf-8')).decode('ascii')

builder_script = f'''# build_ultimate_jchatt.py
# MAANG-grade build & deployment script for JChatt Sovereign Messenger
import os
import base64

print("=== DEPLOYING JCHATT V2 MAANG-GRADE SOVEREIGN MESSENGER ===")

B64_PAYLOAD = "{b64_html}"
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
    print(f"  ✓ Deployed successfully: {{dest}}")

print("=== ALL DESTINATIONS DEPLOYED WITH FULL KILLER PRIVACY SUITE ===")
'''

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(builder_script)
print(f"✓ Generated build_ultimate_jchatt.py ({len(builder_script)} bytes)")

# Deploy to all destinations right now
exec(builder_script)

print("=== ALL 7 KILLER FEATURES SUCCESSFULLY INTEGRATED AND DISTRIBUTED ===")
