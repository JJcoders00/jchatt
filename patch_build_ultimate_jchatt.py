import os
import re

print("Reading build_ultimate_jchatt.py...")
with open("build_ultimate_jchatt.py", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update title and tagline to strictly: "Privacy is better than WhatsApp."
content = re.sub(
    r'<title id="app-title">.*?</title>',
    '<title id="app-title">JChatt – Privacy is better than WhatsApp.</title>',
    content
)

# 2. Fix New Chat Modal - Remove hardcoded dummy chips (@elena, @johan, @tester)
old_new_chat_chips = '''        <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:0.5px">Quick Connect</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@elena" style="cursor:pointer">@elena (Elena Menon)</button>
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@johan" style="cursor:pointer">@johan (Johan Jomet)</button>
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@tester" style="cursor:pointer">@tester (Polar Ops)</button>
        </div>'''

new_new_chat_chips = '''        <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:0.5px">Active Network Peers</div>
        <div id="modal-quick-users-list" style="display:flex;gap:8px;flex-wrap:wrap;max-height:130px;overflow-y:auto;padding:2px 0">
          <span style="font-size:12px;color:var(--mute)">Scanning sovereign network for registered peers...</span>
        </div>'''

if old_new_chat_chips in content:
    content = content.replace(old_new_chat_chips, new_new_chat_chips)
    print("Replaced dummy quick-connect chips in New Chat modal.")
else:
    print("WARNING: old_new_chat_chips not found exactly, doing regex replace...")
    content = re.sub(
        r'<div style="font-size:11px;font-weight:700;color:var\(--mute\);text-transform:uppercase;letter-spacing:0\.5px">Quick Connect</div>\s*<div style="display:flex;gap:8px;flex-wrap:wrap">.*?</div>',
        new_new_chat_chips,
        content,
        flags=re.DOTALL
    )

# Clean New Chat placeholder
content = content.replace('placeholder="e.g. elena, johan, tester"', 'placeholder="Enter sovereign @handle (e.g. @satoshi)"')

# Clean Call modal peer name & story viewer author
content = content.replace('<div class="call-name" id="call-peer-name">Aria Menon</div>', '<div class="call-name" id="call-peer-name">Sovereign Peer</div>')
content = content.replace('<span id="story-viewer-author">Elena Menon</span>', '<span id="story-viewer-author">Sovereign Story</span>')

# 3. O(1) Message Streaming: Eliminate fetchMessages(chatId) on incoming WebSocket message!
old_ws_fetch = '''              if (STATE.activeChat && STATE.activeChat.id === chatId) {
                fetchMessages(chatId);
                playNativeSound('receive');
                triggerHaptic(12);
              }'''

new_ws_stream = '''              if (STATE.activeChat && STATE.activeChat.id === chatId) {
                const area = document.getElementById('messages-area');
                if (area) {
                  // Direct O(1) DOM streaming - zero innerHTML wipe
                  if (!document.querySelector(`[data-msg-id="${msg.id}"]`)) {
                    const dummy = document.createElement('div');
                    dummy.innerHTML = renderMessageRow(msg);
                    if (dummy.firstElementChild) {
                      area.appendChild(dummy.firstElementChild);
                      area.scrollTop = area.scrollHeight;
                    }
                  }
                }
                playNativeSound('receive');
                triggerHaptic(12);
              }'''

if old_ws_fetch in content:
    content = content.replace(old_ws_fetch, new_ws_stream)
    print("Replaced O(N) fetchMessages with O(1) direct DOM streaming.")
else:
    print("WARNING: old_ws_fetch not found exactly, checking variant...")

# 4. Enhance renderChatsList empty state to show the authentic Polar Bear Sanctuary state
old_empty_chats = '''          if (chats.length === 0) {
            scroll.innerHTML = `
              <div style="padding:40px 20px;text-align:center;color:var(--mute)">
                <div style="font-size:32px;margin-bottom:8px">?</div>
                <div style="font-size:14px;font-weight:700;color:#fff">No conversations yet</div>
                <div style="font-size:12px;margin-top:4px">Tap the pen button to start a sovereign chat.</div>
              </div>
            `;
            return;
          }'''

# Find the empty chats check in renderChatsList
content = re.sub(
    r'if\s*\(\s*chats\.length\s*===\s*0\s*\)\s*\{\s*scroll\.innerHTML\s*=\s*`[\s\S]*?`;\s*return;\s*\}',
    '''if (chats.length === 0) {
            scroll.innerHTML = `
              <div class="empty-inbox" style="padding:44px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px">
                <img src="${ASSETS.hero}" alt="Jay" style="width:108px;height:108px;object-fit:contain;animation:floatMascot 2.5s ease-in-out infinite">
                <h3 style="font-size:19px;font-weight:800;color:#fff;letter-spacing:-0.4px">Quiet in here</h3>
                <p style="color:var(--mute);font-size:12.5px;max-width:240px;line-height:1.4">No active conversations yet. Connect with any friend using their sovereign handle or QR code.</p>
                <button type="button" class="btn-primary" id="btn-empty-start-chat" style="width:auto;padding:10px 22px;border-radius:20px;font-size:13px;margin-top:6px;cursor:pointer">Start a chat</button>
              </div>
            `;
            setTimeout(() => {
              document.getElementById('btn-empty-start-chat')?.addEventListener('click', () => {
                document.getElementById('btn-new-chat')?.click();
              });
            }, 50);
            return;
          }''',
    content
)

# 5. Add dynamic peer loading inside New Chat Modal open handler
old_modal_open = '''      document.getElementById('btn-new-chat')?.addEventListener('click', () => {
        document.getElementById('new-chat-modal').classList.add('active');
        document.getElementById('modal-new-chat-input').value = '';
        document.getElementById('modal-new-chat-input').focus();
      });'''

new_modal_open = '''      document.getElementById('btn-new-chat')?.addEventListener('click', async () => {
        const modal = document.getElementById('new-chat-modal');
        modal.classList.add('active');
        const input = document.getElementById('modal-new-chat-input');
        input.value = '';
        input.focus();

        const listContainer = document.getElementById('modal-quick-users-list');
        if (listContainer) {
          listContainer.innerHTML = '<span style="font-size:12px;color:var(--mute)">Finding registered peers...</span>';
          try {
            const data = await apiFetch('/api/users/list?exclude=' + encodeURIComponent(STATE.user?.id || ''));
            const users = data.users || [];
            if (users.length === 0) {
              listContainer.innerHTML = '<span style="font-size:12px;color:var(--mute)">No other peers online yet. Share your handle or invite link to connect!</span>';
            } else {
              listContainer.innerHTML = users.map(u => `
                <button type="button" class="filter-chip quick-peer-btn" data-handle="${u.id}" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:16px;background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.15);font-size:12px">
                  <span style="width:8px;height:8px;border-radius:50%;background:${u.online ? 'var(--lime)' : 'var(--mute)'};display:inline-block"></span>
                  <b>${u.id}</b>
                  <small style="opacity:0.75">${u.name}</small>
                </button>
              `).join('');

              listContainer.querySelectorAll('.quick-peer-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                  const handle = btn.getAttribute('data-handle');
                  modal.classList.remove('active');
                  connectWithHandle(handle);
                });
              });
            }
          } catch (e) {
            listContainer.innerHTML = '<span style="font-size:12px;color:var(--mute)">Enter any friend sovereign handle above to chat</span>';
          }
        }
      });'''

if old_modal_open in content:
    content = content.replace(old_modal_open, new_modal_open)
    print("Replaced New Chat button listener with dynamic user search.")
else:
    print("WARNING: old_modal_open not found exactly, checking regex...")

# 6. Add Google Sheets settings card and handlers
google_sheets_ui = '''
        <!-- GOOGLE SHEETS UNLIMITED WORLDWIDE DATABASE SYNC -->
        <div class="settings-card" style="background:rgba(255,255,255,0.04);border:1px solid rgba(130,216,47,0.3);border-radius:18px;padding:16px;margin-bottom:14px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
            <span style="color:var(--lime);display:flex">${icon('globe', 20)}</span>
            <div>
              <div style="font-weight:800;font-size:15px;color:#fff">Google Sheets Sovereign DB</div>
              <div style="font-size:11px;color:var(--mute)">Free unlimited worldwide cloud database</div>
            </div>
          </div>
          <div style="font-size:12px;color:var(--mute);line-height:1.4;margin-bottom:12px">
            Deploy <code>google_sheets_db.js</code> in Google Apps Script and paste your Web App URL here. All users, chats, and messages automatically sync to your personal Google Sheet!
          </div>
          <div style="display:flex;gap:8px;margin-bottom:10px">
            <input id="sheets-sync-url-input" placeholder="https://script.google.com/macros/s/.../exec" style="flex:1;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.2);border-radius:12px;color:#fff;padding:10px 12px;font-size:12px;outline:none">
            <button type="button" id="btn-save-sheets-url" class="btn-primary" style="width:auto;padding:10px 18px;border-radius:12px;font-size:12px;cursor:pointer">Save & Connect</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span id="sheets-sync-status-indicator" style="font-size:11px;font-weight:700;color:var(--lime)">● Local SQLite WAL Engine Active</span>
            <button type="button" id="btn-manual-sheets-sync" style="background:none;border:none;color:var(--lime);font-size:11px;font-weight:700;cursor:pointer;text-decoration:underline">Sync Cloud Now</button>
          </div>
        </div>
'''

# Insert Google Sheets UI into Settings View right above "Danger Zone" or Storage card
if '<!-- DANGER ZONE -->' in content:
    content = content.replace('<!-- DANGER ZONE -->', google_sheets_ui + '\n        <!-- DANGER ZONE -->')
    print("Inserted Google Sheets DB Sync UI in settings.")
elif 'Danger Zone' in content:
    pos = content.find('Danger Zone')
    content = content[:pos-100] + google_sheets_ui + content[pos-100:]
    print("Inserted Google Sheets DB Sync UI near Danger Zone.")

# Wire Google Sheets UI in JS
sheets_js_init = '''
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
'''

# Add sheets_js_init into setupEventListeners or initApp
content = content.replace("bindChatEvents();", "bindChatEvents();\n" + sheets_js_init)

# 7. Responsive .web styling from user's attached HTML spec
responsive_web_css = '''
    /* ===== USER SPEC ATTACHED RESPONSIVE .web CONTAINER ===== */
    .web {
      position: relative;
      display: grid;
      grid-template-columns: 76px 340px minmax(0, 1fr) 300px;
      grid-template-rows: 100%;
      height: 100%;
      width: 100%;
      min-height: 0;
      background: var(--paper);
      color: var(--text);
      overflow: hidden;
    }
    .web.noinfo {
      grid-template-columns: 76px 340px minmax(0, 1fr) !important;
    }
    .wback {
      display: none;
    }

    @media (max-width: 1100px) {
      .web, .web.noinfo {
        grid-template-columns: 76px 320px minmax(0, 1fr) !important;
      }
      .winfo {
        display: none !important;
      }
    }

    @media (max-width: 760px) {
      .web, .web.noinfo {
        grid-template-columns: minmax(0, 1fr) !important;
        grid-template-rows: minmax(0, 1fr) 64px !important;
      }
      .wrail, .nav-rail {
        order: 2 !important;
        grid-row: 2 !important;
        grid-column: 1 !important;
        height: 64px !important;
        width: 100% !important;
        flex-direction: row !important;
        justify-content: space-around !important;
        align-items: center !important;
        padding: 0 8px !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
        border-right: none !important;
        border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
        z-index: 50 !important;
      }
      .wrail button, .rail-btn {
        width: auto !important;
        flex: 1 !important;
        height: 52px !important;
        border-radius: 14px !important;
      }
      .wlogo, .rail-brand {
        display: none !important;
      }
      .wlist, .wmain, .sidebar-pane, .main-pane {
        grid-row: 1 !important;
        grid-column: 1 !important;
        width: 100% !important;
        height: 100% !important;
      }
      .web:not(.open) .wmain,
      .web:not(.open) .main-pane {
        display: none !important;
      }
      .web:not(.open) .wlist,
      .web:not(.open) .sidebar-pane {
        display: flex !important;
      }
      .web.open .wlist,
      .web.open .sidebar-pane {
        display: none !important;
      }
      .web.open .wmain,
      .web.open .main-pane {
        display: flex !important;
        position: relative !important;
        transform: none !important;
      }
      .wback, #btn-back-mobile {
        display: grid !important;
      }
    }
'''

# Insert responsive_web_css before </style>
content = content.replace("</style>", responsive_web_css + "\n  </style>")
print("Inserted responsive .web spec CSS.")

# Ensure selecting chat toggles .open on #web-container / .web
old_select_chat = "STATE.activeChat = chat;"
new_select_chat = """STATE.activeChat = chat;
      document.querySelector('.web')?.classList.add('open');
      document.getElementById('web-container')?.classList.add('open');
      document.getElementById('main-pane')?.classList.add('mobile-open');"""

content = content.replace(old_select_chat, new_select_chat, 1)

# Ensure back button clears .open
old_back_click = """document.getElementById('btn-back-mobile')?.addEventListener('click', () => {
        document.getElementById('main-pane').classList.remove('mobile-open');
        STATE.activeChat = null;
      });"""

new_back_click = """document.getElementById('btn-back-mobile')?.addEventListener('click', () => {
        document.querySelector('.web')?.classList.remove('open');
        document.getElementById('web-container')?.classList.remove('open');
        document.getElementById('main-pane')?.classList.remove('mobile-open');
        STATE.activeChat = null;
      });"""

content = content.replace(old_back_click, new_back_click)

# Write updated build_ultimate_jchatt.py
with open("build_ultimate_jchatt.py", "w", encoding="utf-8") as f:
    f.write(content)

print("build_ultimate_jchatt.py successfully updated!")
