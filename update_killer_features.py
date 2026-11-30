# update_killer_features.py
import re
import os

print("=== INITIATING COMPLETE KILLER FEATURES INTEGRATION ===")

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# ==============================================================================
# 1. CSS ENHANCEMENTS
# ==============================================================================
killer_css = """
    /* ===== KILLER FEATURES CSS: VAULT, DURESS, MASQUERADES, MASKS, EPHEMERAL, VIEW-ONCE, SHEETS ===== */
    /* 1. Ephemeral Burning Animation */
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

    /* 2. View-Once Frosted Cards */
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

    /* 3. Multi-Mask Pills & Headers */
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

    /* 4. Weather Radar Masquerade Screen */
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

    /* 5. Quick Notes Masquerade Screen */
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

# Insert CSS before </style>
html = html.replace('</style>', killer_css + '\n  </style>')
print("Injected Killer CSS")

# ==============================================================================
# 2. HTML MODALS: WEATHER RADAR & QUICK NOTES & MASK PICKER & TIMER PICKER
# ==============================================================================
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
        <div style="display:flex;flex-direction:column;gap:8px" id="mask-options-list">
          <!-- Filled dynamically -->
        </div>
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

# Insert modals right after fake-calc-modal
html = html.replace('</div>\n    </div>\n\n    <!-- 6. IN-CHAT FUN & GAMES MODALS -->', '</div>\n    </div>\n' + killer_modals + '\n    <!-- 6. IN-CHAT FUN & GAMES MODALS -->')
print("Injected Killer Modals")

# ==============================================================================
# 3. STATE EXTENSIONS
# ==============================================================================
old_state = """    const STATE = {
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
    };"""

new_state = """    const STATE = {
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
    };"""

html = html.replace(old_state, new_state)
print("Updated STATE with Vault, Duress, View-Once")

# Write interim check
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Saved interim index.html")
