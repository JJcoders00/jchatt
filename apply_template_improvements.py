# apply_template_improvements.py

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update renderAuthScreen() - Hero Instant Account + Animated Shuffle + Clean Subtitle
old_auth_screen = """            ${STATE.authTab === 'register' ? `
              <button type="button" class="btn-primary" id="btn-instant-account" style="margin-bottom:12px;background:rgba(130,216,47,0.18);border:1.5px solid var(--lime);color:var(--lime);font-weight:700">
                ⚡ 1-Tap Instant Sovereign Account (&lt;50ms)
              </button>
              <div style="display:flex;align-items:center;gap:10px;margin:2px 0 12px;color:var(--mute);font-size:11px">
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.08)"></div>
                <span>OR CREATE FORMAL SOVEREIGN ID</span>
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.08)"></div>
              </div>
              <form class="auth-form" id="reg-form" onsubmit="event.preventDefault(); document.getElementById('btn-submit-register')?.click();">
                <div class="field-group">
                  <label>
                    <span>Sovereign Handle</span>
                    <button type="button" class="btn-shuffle" id="btn-shuffle-handle">🎲 Shuffle</button>
                  </label>"""

new_auth_screen = """            ${STATE.authTab === 'register' ? `
              <button type="button" class="btn-instant-hero" id="btn-instant-account" style="margin-bottom:14px">
                <div class="instant-hero-content">
                  <span class="instant-hero-icon">⚡</span>
                  <div class="instant-hero-text">
                    <span class="instant-hero-title">1-Tap Instant Sovereign Account</span>
                    <span class="instant-hero-subtitle">Instant SQLite Entrance · No Phone Required (&lt;50ms)</span>
                  </div>
                  <span class="instant-hero-arrow">➔</span>
                </div>
              </button>
              <div style="display:flex;align-items:center;gap:10px;margin:2px 0 14px;color:var(--mute);font-size:11px">
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.08)"></div>
                <span>OR CREATE FORMAL SOVEREIGN ID</span>
                <div style="flex:1;height:1px;background:rgba(255,255,255,0.08)"></div>
              </div>
              <form class="auth-form" id="reg-form" onsubmit="event.preventDefault(); document.getElementById('btn-submit-register')?.click();">
                <div class="field-group">
                  <label>
                    <span>Sovereign Handle</span>
                    <button type="button" class="btn-shuffle" id="btn-shuffle-handle">
                      <span class="shuffle-dice">🎲</span> Shuffle Handle
                    </button>
                  </label>"""

if old_auth_screen in code:
    code = code.replace(old_auth_screen, new_auth_screen)
    print("Replaced auth screen successfully.")
else:
    print("Warning: old_auth_screen not matched.")

# 2. Update renderMainScreen() - Badges on Left Rail & Bottom Nav
old_main_screen = """    function renderMainScreen() {
      return `
        <div class="app-container" id="app-container">
          <!-- DESKTOP LEFT RAIL -->
          <nav class="nav-rail">
            <div class="rail-brand" id="rail-brand" title="JChatt">
              <img src="${ASSETS.logo}" alt="Logo">
            </div>
            <button class="rail-btn ${STATE.activeTab === 'chats' ? 'active' : ''}" data-tab="chats" title="Chats">
              ${icon('chat', 20)}
              <span>Chats</span>
            </button>
            <button class="rail-btn ${STATE.activeTab === 'updates' ? 'active' : ''}" data-tab="updates" title="Updates">
              ${icon('rec', 20)}
              <span>Updates</span>
            </button>
            <button class="rail-btn ${STATE.activeTab === 'calls' ? 'active' : ''}" data-tab="calls" title="Calls">
              ${icon('phone', 20)}
              <span>Calls</span>
            </button>
            <button class="rail-btn ${STATE.activeTab === 'shield' ? 'active' : ''}" data-tab="shield" title="Privacy Shield">
              ${icon('shield', 20)}
              <span>Shield</span>
            </button>
            <div class="rail-spacer"></div>
            <button class="rail-btn ${STATE.activeTab === 'settings' ? 'active' : ''}" data-tab="settings" title="You">
              ${icon('settings', 20)}
              <span>You</span>
            </button>
            <div class="rail-user-avatar" id="rail-profile-btn" title="${STATE.user.name} (${STATE.user.id})">
              <img src="${STATE.user.avatar_url || ASSETS.hero}" alt="${STATE.user.name}">
            </div>
          </nav>"""

new_main_screen = """    function renderMainScreen() {
      const totalUnread = (STATE.chats || []).reduce((acc, c) => acc + (c.unread_count || c.unread || 0), 0);
      return `
        <div class="app-container" id="app-container">
          <!-- DESKTOP LEFT RAIL -->
          <nav class="nav-rail">
            <div class="rail-brand" id="rail-brand" title="JChatt">
              <img src="${ASSETS.logo}" alt="Logo">
            </div>
            <button class="rail-btn ${STATE.activeTab === 'chats' ? 'active' : ''}" data-tab="chats" title="Chats">
              ${icon('chat', 20)}
              <span>Chats</span>
              ${totalUnread > 0 ? `<span class="rail-badge">${totalUnread}</span>` : ''}
            </button>
            <button class="rail-btn ${STATE.activeTab === 'updates' ? 'active' : ''}" data-tab="updates" title="Updates">
              ${icon('rec', 20)}
              <span>Updates</span>
            </button>
            <button class="rail-btn ${STATE.activeTab === 'calls' ? 'active' : ''}" data-tab="calls" title="Calls">
              ${icon('phone', 20)}
              <span>Calls</span>
            </button>
            <button class="rail-btn ${STATE.activeTab === 'shield' ? 'active' : ''}" data-tab="shield" title="Privacy Shield">
              ${icon('shield', 20)}
              <span>Shield</span>
            </button>
            <div class="rail-spacer"></div>
            <button class="rail-btn ${STATE.activeTab === 'settings' ? 'active' : ''}" data-tab="settings" title="You">
              ${icon('settings', 20)}
              <span>You</span>
            </button>
            <div class="rail-user-avatar" id="rail-profile-btn" title="${STATE.user.name} (${STATE.user.id})">
              <img src="${STATE.user.avatar_url || ASSETS.hero}" alt="${STATE.user.name}">
            </div>
          </nav>"""

if old_main_screen in code:
    code = code.replace(old_main_screen, new_main_screen)
    print("Replaced main screen rail successfully.")
else:
    print("Warning: old_main_screen not matched.")

# Also update the bottom nav in renderMainScreen()
old_bottom_nav = """          <!-- MOBILE BOTTOM NAVIGATION (< 760px) -->
          <nav class="bottom-nav">
            <button class="bottom-nav-btn ${STATE.activeTab === 'chats' ? 'active' : ''}" data-tab="chats">
              ${icon('chat', 20)}
              <span>Chats</span>
            </button>"""

new_bottom_nav = """          <!-- MOBILE BOTTOM NAVIGATION (< 760px) -->
          <nav class="bottom-nav">
            <button class="bottom-nav-btn ${STATE.activeTab === 'chats' ? 'active' : ''}" data-tab="chats">
              <div style="position:relative;display:inline-flex;">
                ${icon('chat', 20)}
                ${totalUnread > 0 ? `<span class="bottom-nav-badge">${totalUnread}</span>` : ''}
              </div>
              <span>Chats</span>
            </button>"""

if old_bottom_nav in code:
    code = code.replace(old_bottom_nav, new_bottom_nav)
    print("Replaced bottom nav successfully.")
else:
    print("Warning: old_bottom_nav not matched.")

# 3. Update renderActiveChatView() - Attachment Drawer + 3-Zone Composer
old_composer_html = """            <button class="icon-btn" id="btn-emoji" title="Authentic Stickers">
              ${icon('smile', 20)}
            </button>
            <button class="icon-btn" id="btn-games-hub" title="Fun & Games" style="color:var(--lime);font-size:18px">
              🎮
            </button>
            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>
            <button class="icon-btn view-once-toggle ${STATE.isViewOnceActive ? 'active' : ''}" id="btn-toggle-view-once" title="Toggle View-Once Mode (Photo vanishes after 1 look)">
              ①
            </button>
            <button class="icon-btn" id="btn-voice-note" title="Send Encrypted Voice Note" style="color:var(--orange);font-size:16px">
              🎙️
            </button>
            <input type="file" id="media-file-input" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt" style="display:none">

            <div class="composer-input-wrap">
              <textarea id="composer-input" rows="1" placeholder="Type a message (Shift+Enter for newline)..." autocomplete="off"></textarea>
            </div>
            <button class="send-btn" id="btn-send" title="Send Message">
              ${icon('send', 18)}
            </button>
          </div>
        </div>
      `;"""

new_composer_html = """            <!-- ATTACHMENT POPUP DRAWER -->
            <div class="attachment-drawer" id="attachment-drawer">
              <div class="attachment-drawer-grid">
                <div class="attach-item" id="attach-item-media">
                  <div class="attach-icon media">📷</div>
                  <span class="attach-label">Photos & Videos</span>
                </div>
                <div class="attach-item" id="attach-item-doc">
                  <div class="attach-icon doc">📄</div>
                  <span class="attach-label">Documents</span>
                </div>
                <div class="attach-item" id="attach-item-games">
                  <div class="attach-icon games">🎮</div>
                  <span class="attach-label">Fun & Games</span>
                </div>
                <div class="attach-item" id="attach-item-viewonce">
                  <div class="attach-icon viewonce">①</div>
                  <span class="attach-label">View-Once Photo</span>
                </div>
                <div class="attach-item" id="attach-item-timer">
                  <div class="attach-icon timer">⏱️</div>
                  <span class="attach-label">Disappearing</span>
                </div>
                <div class="attach-item" id="attach-item-vault">
                  <div class="attach-icon vault">🔒</div>
                  <span class="attach-label">Secret Vault</span>
                </div>
              </div>
            </div>

            <!-- 3-ZONE COMPOSER CONTROLS -->
            <button class="icon-btn" id="btn-emoji" title="Authentic Stickers">
              ${icon('smile', 20)}
            </button>
            <button class="icon-btn" id="btn-attach-media" title="Attachment Drawer" style="color:var(--lime);font-size:18px">
              📎
            </button>
            <!-- Backward-compatible hidden hooks for automated tests -->
            <button class="icon-btn" id="btn-games-hub" title="Fun & Games" style="display:none">🎮</button>
            <button class="icon-btn view-once-toggle ${STATE.isViewOnceActive ? 'active' : ''}" id="btn-toggle-view-once" title="Toggle View-Once Mode" style="display:none">①</button>
            <input type="file" id="media-file-input" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt" style="display:none">

            <div class="composer-input-wrap">
              <textarea id="composer-input" rows="1" placeholder="Type a message (Shift+Enter for newline)..." autocomplete="off"></textarea>
            </div>
            
            <button class="icon-btn send-btn" id="btn-voice-note" title="Send Encrypted Voice Note" style="background:rgba(255,255,255,0.08);color:#fff;font-size:18px">
              🎙️
            </button>
            <button class="send-btn" id="btn-send" title="Send Message" style="display:none">
              ${icon('send', 18)}
            </button>
          </div>
        </div>
      `;"""

if old_composer_html in code:
    code = code.replace(old_composer_html, new_composer_html)
    print("Replaced active chat composer successfully.")
else:
    print("Warning: old_composer_html not matched.")

# 4. Update renderMessageRow(m) - Status-aware Delivery Checkmarks
old_render_msg = """    function renderMessageRow(m) {
      const isOut = m.from_user === STATE.user?.id || m.from === STATE.user?.id;
      const timeStr = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const reactions = m.reactions || {};
      const rxKeys = Object.keys(reactions);

      return `
        <div class="msg-row ${isOut ? 'out' : 'in'}" data-msg-id="${m.id}">
          <div class="msg-bubble">
            ${renderMessageContent(m)}
            <div class="msg-meta">
              <span>${timeStr}</span>
              ${m.sender_mask ? `<span class="msg-mask-tag">as ${escapeHtml(m.sender_mask.includes(':') ? (':' + m.sender_mask.split(':')[1]) : m.sender_mask)}</span>` : ''}
              ${m.expires_at ? `<span class="ephemeral-badge" id="timer-badge-${m.id}">⏱️ ${getCountdownStr(m.expires_at)}</span>` : ''}
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
            </div>"""

new_render_msg = """    function renderMessageRow(m) {
      const isOut = m.from_user === STATE.user?.id || m.from === STATE.user?.id;
      const timeStr = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const reactions = m.reactions || {};
      const rxKeys = Object.keys(reactions);
      const tickIcon = (m.status === 'read' || m.status === 'delivered') ? icon('doubleCheck', 13) : icon('check', 13);
      const tickClass = m.status === 'read' ? 'read' : (m.status === 'delivered' ? 'delivered' : 'sent');
      const tickHtml = isOut ? `<span class="msg-tick ${tickClass}" title="${m.status || 'sent'}">${tickIcon}</span>` : '';

      return `
        <div class="msg-row ${isOut ? 'out' : 'in'}" data-msg-id="${m.id}">
          <div class="msg-bubble">
            ${renderMessageContent(m)}
            <div class="msg-meta">
              <span>${timeStr}</span>
              ${m.sender_mask ? `<span class="msg-mask-tag">as ${escapeHtml(m.sender_mask.includes(':') ? (':' + m.sender_mask.split(':')[1]) : m.sender_mask)}</span>` : ''}
              ${m.expires_at ? `<span class="ephemeral-badge" id="timer-badge-${m.id}">⏱️ ${getCountdownStr(m.expires_at)}</span>` : ''}
              ${tickHtml}
            </div>"""

if old_render_msg in code:
    code = code.replace(old_render_msg, new_render_msg)
    print("Replaced renderMessageRow successfully.")
else:
    print("Warning: old_render_msg not matched.")

# 5. Update bindChatEvents() - Wire Attachment Drawer & Dynamic Morph
old_bind_chat = """      const textarea = document.getElementById('composer-input');
      const sendBtn = document.getElementById('btn-send');

      const doSend = () => {
        const val = textarea.value.trim();
        if (val) {
          sendMessage(val, 'text');
          textarea.value = '';
          textarea.style.height = '22px';
          playNativeSound('send');
          triggerHaptic(12);
        }
      };

      sendBtn?.addEventListener('click', doSend);
      textarea?.addEventListener('input', () => {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
      });"""

new_bind_chat = """      const textarea = document.getElementById('composer-input');
      const sendBtn = document.getElementById('btn-send');
      const voiceBtn = document.getElementById('btn-voice-note');

      // Dynamic morph between voice note and send button
      const updateComposerState = () => {
        if (!textarea) return;
        const hasText = Boolean(textarea.value.trim());
        if (hasText) {
          if (sendBtn) sendBtn.style.display = 'inline-flex';
          if (voiceBtn) voiceBtn.style.display = 'none';
        } else {
          if (sendBtn) sendBtn.style.display = 'none';
          if (voiceBtn) voiceBtn.style.display = 'inline-flex';
        }
      };

      const doSend = () => {
        const val = textarea.value.trim();
        if (val) {
          sendMessage(val, 'text');
          textarea.value = '';
          textarea.style.height = '22px';
          updateComposerState();
          playNativeSound('send');
          triggerHaptic(12);
        }
      };

      sendBtn?.addEventListener('click', doSend);
      textarea?.addEventListener('input', () => {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
        updateComposerState();
      });
      updateComposerState();"""

if old_bind_chat in code:
    code = code.replace(old_bind_chat, new_bind_chat)
    print("Replaced bindChatEvents composer logic successfully.")
else:
    print("Warning: old_bind_chat not matched.")

# Also wire up Attachment Drawer in bindChatEvents()
old_attach_binding = """      // Media / File Attachment
      const attachBtn = document.getElementById('btn-attach-media');
      const fileInput = document.getElementById('media-file-input');

      attachBtn?.addEventListener('click', () => fileInput?.click());"""

new_attach_binding = """      // Attachment Drawer Popover Wiring
      const attachBtn = document.getElementById('btn-attach-media');
      const attachDrawer = document.getElementById('attachment-drawer');
      const fileInput = document.getElementById('media-file-input');

      attachBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('sticker-drawer')?.classList.remove('open');
        document.getElementById('games-hub-drawer')?.classList.remove('open');
        attachDrawer?.classList.toggle('open');
      });

      document.getElementById('attach-item-media')?.addEventListener('click', () => {
        attachDrawer?.classList.remove('open');
        fileInput?.click();
      });

      document.getElementById('attach-item-doc')?.addEventListener('click', () => {
        attachDrawer?.classList.remove('open');
        fileInput?.click();
      });

      document.getElementById('attach-item-games')?.addEventListener('click', () => {
        attachDrawer?.classList.remove('open');
        document.getElementById('games-hub-drawer')?.classList.add('open');
      });

      document.getElementById('attach-item-viewonce')?.addEventListener('click', () => {
        attachDrawer?.classList.remove('open');
        document.getElementById('btn-toggle-view-once')?.click();
      });

      document.getElementById('attach-item-timer')?.addEventListener('click', () => {
        attachDrawer?.classList.remove('open');
        document.getElementById('btn-ephemeral-picker')?.click();
      });

      document.getElementById('attach-item-vault')?.addEventListener('click', () => {
        attachDrawer?.classList.remove('open');
        document.getElementById('btn-toggle-chat-vault')?.click();
      });

      // Close popover when clicking anywhere else
      document.addEventListener('click', (e) => {
        if (!e.target.closest('#attachment-drawer') && !e.target.closest('#btn-attach-media')) {
          attachDrawer?.classList.remove('open');
        }
      });"""

if old_attach_binding in code:
    code = code.replace(old_attach_binding, new_attach_binding)
    print("Replaced attachment binding successfully.")
else:
    print("Warning: old_attach_binding not matched.")

# 6. Ensure bindChatEvents() is called inside bindMainEvents()
old_bind_main = """    function bindMainEvents() {
      // Search input live filtering + Secret Vault PIN (7777) + Duress Decoy PIN (9999)"""

new_bind_main = """    function bindMainEvents() {
      if (STATE.activeChat) {
        bindChatEvents();
      }
      // Search input live filtering + Secret Vault PIN (7777) + Duress Decoy PIN (9999)"""

if old_bind_main in code:
    code = code.replace(old_bind_main, new_bind_main)
    print("Added bindChatEvents to bindMainEvents successfully.")
else:
    print("Warning: old_bind_main not matched.")

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(code)
print("Finished applying all template improvements!")
