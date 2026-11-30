import sys
import re

sys.stdout.reconfigure(encoding='utf-8')

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add three new modals right after decider modal in HTML
decider_modal_end = '''    <!-- DECIDER (COIN & DICE) MODAL -->
    <div class="game-modal" id="decider-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>🪙</span><span>Coin Toss & Dice Roller</span></div>
          <button class="icon-btn" id="btn-close-decider" style="width:28px;height:28px">✕</button>
        </div>
        <div class="decider-coin-wrap">
          <div class="flip-coin" id="coin-elem">👑</div>
          <div style="font-size:18px;font-weight:800;color:#fff" id="decider-result-text">Heads</div>
        </div>
        <div class="decider-controls">
          <button class="btn-primary" id="btn-flip-coin" style="height:36px;font-size:12px">🪙 Flip Coin</button>
          <button class="btn-primary" id="btn-roll-dice" style="height:36px;font-size:12px;background:rgba(255,255,255,0.08);color:#fff">🎲 Roll Die</button>
        </div>
        <button class="btn-primary" id="btn-post-decider" style="margin-top:6px">📢 Share Result To Chat</button>
      </div>
    </div>'''

new_modals = decider_modal_end + '''

    <!-- NEW CHAT MODAL -->
    <div class="game-modal" id="new-chat-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>💬</span><span>Start Sovereign Chat</span></div>
          <button class="icon-btn" id="btn-close-new-chat-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute)">Connect instantly with any private sovereign handle:</div>
        <div class="field-group">
          <div class="field-input" style="background:rgba(0,0,0,0.3);border:1px solid rgba(130,216,47,0.35);border-radius:12px;display:flex;align-items:center;padding:0 12px">
            <span style="font-weight:700;color:var(--lime);font-size:16px">@</span>
            <input id="modal-new-chat-input" placeholder="e.g. elena, johan, tester" style="flex:1;background:transparent;border:none;outline:none;color:#fff;padding:12px 8px;font-size:14px">
          </div>
        </div>
        <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:0.5px">Quick Connect</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@elena" style="cursor:pointer">@elena (Elena Menon)</button>
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@johan" style="cursor:pointer">@johan (Johan Jomet)</button>
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@tester" style="cursor:pointer">@tester (Polar Ops)</button>
        </div>
        <button class="btn-primary" id="btn-submit-new-chat" style="margin-top:8px">Start Encrypted Chat</button>
      </div>
    </div>

    <!-- POST STATUS MODAL -->
    <div class="game-modal" id="post-status-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>✨</span><span>Post 24-Hour Story</span></div>
          <button class="icon-btn" id="btn-close-status-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute)">Your status vanishes in 24 hours. Zero logs stored.</div>
        <textarea id="status-story-input" rows="4" placeholder="What is happening in your sovereign world?" style="width:100%;border-radius:12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);color:#fff;padding:12px;font-size:13px;resize:none;outline:none"></textarea>
        <button class="btn-primary" id="btn-submit-post-status">🚀 Publish Story</button>
      </div>
    </div>

    <!-- DISGUISE CAMOUFLAGE MODAL -->
    <div class="game-modal" id="disguise-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>🎭</span><span>App Disguise Camouflage</span></div>
          <button class="icon-btn" id="btn-close-disguise-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute)">Change browser tab title and favicon to appear as an innocent work tool:</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <button type="button" class="btn-primary disguise-preset-btn" data-title="Notes - Daily Tasks" data-type="notes" style="background:rgba(255,255,255,0.06);color:#fff;justify-content:flex-start;padding:0 14px">📝 Notes - Daily Tasks</button>
          <button type="button" class="btn-primary disguise-preset-btn" data-title="Scientific Calculator" data-type="calculator" style="background:rgba(255,255,255,0.06);color:#fff;justify-content:flex-start;padding:0 14px">🔢 Scientific Calculator</button>
          <button type="button" class="btn-primary disguise-preset-btn" data-title="Local Weather Radar" data-type="weather" style="background:rgba(255,255,255,0.06);color:#fff;justify-content:flex-start;padding:0 14px">⛅ Local Weather Radar</button>
          <button type="button" class="btn-primary disguise-preset-btn" data-title="Expense Spreadsheet" data-type="docs" style="background:rgba(255,255,255,0.06);color:#fff;justify-content:flex-start;padding:0 14px">📊 Expense Spreadsheet</button>
          <button type="button" class="btn-primary disguise-preset-btn" data-title="JChatt — Privacy is better than WhatsApp" data-type="reset" style="background:rgba(130,216,47,0.15);color:var(--lime);justify-content:flex-start;padding:0 14px">🔄 Reset to JChatt Sovereign</button>
        </div>
      </div>
    </div>'''

if decider_modal_end in content:
    content = content.replace(decider_modal_end, new_modals, 1)
    print("✓ Added new modals into HTML")
else:
    print("! Could not find decider_modal_end")

# 2. Wrap auth forms inside <form>
old_auth_render = '''            ${STATE.authTab === 'register' ? `
              <div class="field-group">
                <label>
                  <span>Sovereign Handle</span>
                  <button type="button" class="btn-shuffle" id="btn-shuffle-handle">🎲 Shuffle</button>
                </label>
                <div class="field-input">
                  <span style="font-weight:700;color:var(--lime)">@</span>
                  <input id="reg-handle" placeholder="e.g. johan" autocomplete="off">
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
                <label>4-Digit Security PIN</label>
                <div class="field-input">
                  <input id="reg-pin" type="password" maxlength="6" placeholder="e.g. 1234">
                </div>
              </div>

              <div class="field-group">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <label>Choose Avatar</label>
                  <div class="avatar-tabs">
                    <button class="avatar-tab-btn ${STATE.avatarCategory === 'human' ? 'active' : ''}" id="btn-av-human">People</button>
                    <button class="avatar-tab-btn ${STATE.avatarCategory === 'mascot' ? 'active' : ''}" id="btn-av-mascot">Polar Bear</button>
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

              <button class="btn-primary" id="btn-submit-register">Create Account & Enter JChatt</button>
            ` : `
              <div class="field-group">
                <label>Your Sovereign Handle</label>
                <div class="field-input">
                  <span style="font-weight:700;color:var(--lime)">@</span>
                  <input id="login-handle" placeholder="e.g. johan">
                </div>
              </div>

              <div class="field-group">
                <label>4-Digit PIN</label>
                <div class="field-input">
                  <input id="login-pin" type="password" maxlength="6" placeholder="Enter PIN">
                </div>
              </div>

              <button class="btn-primary" id="btn-submit-login">Sign In</button>
            `}'''

new_auth_render = '''            ${STATE.authTab === 'register' ? `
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
            `}'''

if old_auth_render in content:
    content = content.replace(old_auth_render, new_auth_render, 1)
    print("✓ Wrapped auth inputs in standard HTML <form> elements")
else:
    print("! Could not find old_auth_render")

# 3. Upgrade openNewChatModal to use sleek modal
old_open_new_chat = '''    async function openNewChatModal(targetHandle) {
      const handle = (typeof targetHandle === 'string' && targetHandle) ? targetHandle : prompt('Enter a Sovereign Handle to chat with (e.g. @tester):');
      if (!handle) return;
      const norm = handle.startsWith('@') ? handle : '@' + handle;
      if (norm === STATE.user.id) return alert('You cannot start a chat with yourself.');

      try {
        const users = await apiFetch(`/api/users/list?q=${encodeURIComponent(norm)}`);
        const found = (users.users || []).find(u => u.id.toLowerCase() === norm.toLowerCase());
        let chatObj;
        if (found) {
          const chatId = getDeterministicChatId(STATE.user.id, found.id);
          chatObj = { id: chatId, peer: found, last_message: 'Started new sovereign chat', last_message_time: Date.now() };
        } else {
          const peer = { id: norm, name: norm.replace('@', ''), avatar_url: ASSETS.hero };
          const chatId = getDeterministicChatId(STATE.user.id, peer.id);
          chatObj = { id: chatId, peer: peer, last_message: 'Started new sovereign chat', last_message_time: Date.now() };
        }
        if (!STATE.chats.some(x => x.id === chatObj.id)) {
          STATE.chats.unshift(chatObj);
        }
        selectChat(chatObj);
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      } catch (e) {
        alert('Could not locate contact.');
      }
    }'''

new_open_new_chat = '''    async function openNewChatModal(targetHandle) {
      if (typeof targetHandle === 'string' && targetHandle.trim()) {
        return connectWithHandle(targetHandle.trim());
      }
      const modal = document.getElementById('new-chat-modal');
      const input = document.getElementById('modal-new-chat-input');
      if (modal) {
        modal.classList.add('active');
        if (input) { input.value = ''; input.focus(); }
      }
    }

    async function connectWithHandle(rawHandle) {
      if (!rawHandle) return;
      const norm = rawHandle.startsWith('@') ? rawHandle : '@' + rawHandle;
      if (norm === STATE.user.id) return alert('You cannot start a chat with yourself.');

      try {
        const users = await apiFetch(`/api/users/list?q=${encodeURIComponent(norm)}`);
        const found = (users.users || []).find(u => u.id.toLowerCase() === norm.toLowerCase());
        let chatObj;
        if (found) {
          const chatId = getDeterministicChatId(STATE.user.id, found.id);
          chatObj = { id: chatId, peer: found, last_message: 'Started new sovereign chat', last_message_time: Date.now() };
        } else {
          const peer = { id: norm, name: norm.replace('@', ''), avatar_url: ASSETS.hero };
          const chatId = getDeterministicChatId(STATE.user.id, peer.id);
          chatObj = { id: chatId, peer: peer, last_message: 'Started new sovereign chat', last_message_time: Date.now() };
        }
        if (!STATE.chats.some(x => x.id === chatObj.id)) {
          STATE.chats.unshift(chatObj);
        }
        selectChat(chatObj);
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
        document.getElementById('new-chat-modal')?.classList.remove('active');
      } catch (e) {
        alert('Could not locate contact.');
      }
    }'''

if old_open_new_chat in content:
    content = content.replace(old_open_new_chat, new_open_new_chat, 1)
    print("✓ Replaced prompt() in openNewChatModal with sleek in-DOM modal")
else:
    print("! Could not find old_open_new_chat")

# 4. Upgrade updates / stories status prompt
old_updates_view = '''      document.getElementById('btn-post-status')?.addEventListener('click', () => {
        const text = prompt('Enter text for your 24-hour sovereign status:');
        if (text) {
          apiFetch('/api/statuses/post', {
            method: 'POST',
            body: JSON.stringify({ userId: STATE.user.id, text })
          }).then(() => alert('Status posted! Vanishes in 24 hours.'));
        }
      });'''

new_updates_view = '''      document.getElementById('btn-post-status')?.addEventListener('click', () => {
        document.getElementById('post-status-modal')?.classList.add('active');
        document.getElementById('status-story-input')?.focus();
      });'''

if old_updates_view in content:
    content = content.replace(old_updates_view, new_updates_view, 1)
    print("✓ Replaced prompt() in status post with sleek in-DOM story modal")
else:
    print("! Could not find old_updates_view")

# 5. Upgrade disguise prompt
old_disguise = '''    window.changeAppDisguise = function() {
      const newTitle = prompt('Enter disguise title (e.g. Calculator, Notes, Excel, Weather):');
      if (!newTitle) return;
      document.title = newTitle;
      const favicon = document.getElementById('app-favicon');
      if (newTitle.toLowerCase().includes('calc')) {
        favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🔢</text></svg>';
      } else if (newTitle.toLowerCase().includes('note')) {
        favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">📝</text></svg>';
      } else {
        favicon.href = '/images/logo/icon.png';
      }
      alert('App title disguised as: ' + newTitle);
    };'''

new_disguise = '''    window.changeAppDisguise = function() {
      document.getElementById('disguise-modal')?.classList.add('active');
    };'''

if old_disguise in content:
    content = content.replace(old_disguise, new_disguise, 1)
    print("✓ Replaced prompt() in changeAppDisguise with sleek camouflage modal")
else:
    print("! Could not find old_disguise")

# 6. Upgrade openChessFromChat to restore board state
old_open_chess = '''    window.openChessFromChat = function(msgId) {
      document.getElementById('chess-modal')?.classList.add('active');
      renderChessBoard();
    };'''

new_open_chess = '''    window.openChessFromChat = function(msgId) {
      if (msgId && STATE.activeChat) {
        const msgs = STATE.messages[STATE.activeChat.id] || [];
        const targetMsg = msgs.find(m => m.id === msgId);
        if (targetMsg && (targetMsg.media_data || targetMsg.mediaData)) {
          let md = targetMsg.media_data || targetMsg.mediaData;
          if (typeof md === 'string') {
            try { md = JSON.parse(md); } catch (e) {}
          }
          if (md && md.board) {
            CHESS.board = md.board;
            CHESS.turn = md.turn || CHESS.turn;
            CHESS.lastMove = md.lastMove || null;
          }
        }
      }
      document.getElementById('chess-modal')?.classList.add('active');
      renderChessBoard();
    };'''

if old_open_chess in content:
    content = content.replace(old_open_chess, new_open_chess, 1)
    print("✓ Upgraded openChessFromChat with state restoration from message cards")
else:
    print("! Could not find old_open_chess")

# 7. Wire modal event listeners in bindMainEvents
old_bind_main = '''      document.getElementById('btn-close-calc')?.addEventListener('click', () => {
        document.getElementById('fake-calc-modal')?.classList.remove('active');
      });
    }'''

new_bind_main = '''      document.getElementById('btn-close-calc')?.addEventListener('click', () => {
        document.getElementById('fake-calc-modal')?.classList.remove('active');
      });

      // New Chat Modal Handlers
      document.getElementById('btn-close-new-chat-modal')?.addEventListener('click', () => {
        document.getElementById('new-chat-modal')?.classList.remove('active');
      });
      document.getElementById('btn-submit-new-chat')?.addEventListener('click', () => {
        const val = document.getElementById('modal-new-chat-input')?.value.trim();
        if (val) connectWithHandle(val);
      });
      document.getElementById('modal-new-chat-input')?.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
          const val = e.target.value.trim();
          if (val) connectWithHandle(val);
        }
      });
      document.querySelectorAll('.quick-peer-btn').forEach(b => {
        b.addEventListener('click', () => {
          const h = b.getAttribute('data-handle');
          if (h) connectWithHandle(h);
        });
      });

      // Post Story Modal Handlers
      document.getElementById('btn-close-status-modal')?.addEventListener('click', () => {
        document.getElementById('post-status-modal')?.classList.remove('active');
      });
      document.getElementById('btn-submit-post-status')?.addEventListener('click', () => {
        const text = document.getElementById('status-story-input')?.value.trim();
        if (text) {
          apiFetch('/api/statuses/post', {
            method: 'POST',
            body: JSON.stringify({ userId: STATE.user.id, text })
          }).then(() => {
            document.getElementById('post-status-modal')?.classList.remove('active');
            alert('Status posted! Vanishes in 24 hours.');
          }).catch(() => {
            alert('Failed to post status.');
          });
        }
      });

      // Disguise Modal Handlers
      document.getElementById('btn-close-disguise-modal')?.addEventListener('click', () => {
        document.getElementById('disguise-modal')?.classList.remove('active');
      });
      document.querySelectorAll('.disguise-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const title = btn.getAttribute('data-title') || 'Notes';
          const type = btn.getAttribute('data-type');
          document.title = title;
          const favicon = document.getElementById('app-favicon');
          if (type === 'calculator') {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🔢</text></svg>';
          } else if (type === 'notes') {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">📝</text></svg>';
          } else if (type === 'weather') {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⛅</text></svg>';
          } else if (type === 'docs') {
            favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">📊</text></svg>';
          } else {
            favicon.href = '/images/logo/icon.png';
          }
          document.getElementById('disguise-modal')?.classList.remove('active');
          alert('App disguised as: ' + title);
        });
      });

      // Filter chips in Chats tab
      document.querySelectorAll('.filter-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.classList.contains('quick-peer-btn')) return;
          document.querySelectorAll('.filter-chip').forEach(b => {
            if (!b.classList.contains('quick-peer-btn')) b.classList.remove('active');
          });
          btn.classList.add('active');
          STATE.activeFilter = btn.textContent.toLowerCase().trim();
          const scroll = document.getElementById('sidebar-scroll');
          if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
        });
      });
    }'''

if old_bind_main in content:
    content = content.replace(old_bind_main, new_bind_main, 1)
    print("✓ Wired all new in-DOM modal event listeners & filter chips")
else:
    print("! Could not find old_bind_main")

# 8. Filter logic in renderChatsList
old_render_chats = '''        if (STATE.chats.length === 0) {
          listEl.innerHTML = `'''

new_render_chats = '''        let displayChats = STATE.chats || [];
        if (STATE.activeFilter === 'unread') {
          displayChats = displayChats.filter(c => (c.unread_count || c.unread || 0) > 0);
        } else if (STATE.activeFilter === 'groups') {
          displayChats = displayChats.filter(c => c.is_group || (c.peer?.name || '').includes('Group') || (c.peer?.name || '').includes('Peak'));
        } else if (STATE.activeFilter === 'masks') {
          displayChats = displayChats.filter(c => (c.peer?.id || '').startsWith('@jx') || (c.peer?.id || '').startsWith('@mask'));
        }

        if (displayChats.length === 0) {
          listEl.innerHTML = `'''

if old_render_chats in content:
    content = content.replace(old_render_chats, new_render_chats, 1)
    content = content.replace('listEl.innerHTML = STATE.chats.map(c => {', 'listEl.innerHTML = displayChats.map(c => {', 1)
    print("✓ Added active filter logic into renderChatsList")
else:
    print("! Could not find old_render_chats")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("=== build_ultimate_jchatt.py UPDATED SUCCESSFULLY ===")
