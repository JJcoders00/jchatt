# update_killer_features_part2.py
import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# ==============================================================================
# 4. CHAT HEADER CONTROLS (MASK PILL, EPHEMERAL PILL, VAULT TOGGLE)
# ==============================================================================
old_header_markup = """              <button class="icon-btn" id="btn-audio-call" title="Encrypted Voice Call">
                ${icon('phone', 18)}
              </button>
              <button class="icon-btn" id="btn-video-call" title="Encrypted Video Call">
                ${icon('video', 18)}
              </button>"""

new_header_markup = """              <button class="chat-mask-pill" id="btn-chat-mask-picker" title="Switch your Mask Persona for this chat">
                🎭 <span id="chat-mask-label">${(STATE.activeChat?.active_mask) ? (STATE.user?.id + ':' + STATE.activeChat.active_mask) : (STATE.user?.id + ':main')}</span> ▾
              </button>
              <button class="ephemeral-header-pill" id="btn-ephemeral-picker" title="Disappearing Messages Timer">
                ⏱️ <span id="chat-ephemeral-label">${getEphemeralLabel(STATE.activeChat?.ephemeral_setting)}</span>
              </button>
              <button class="icon-btn" id="btn-toggle-chat-vault" title="Toggle Secret Vault Status for this chat" style="font-size:16px">
                ${STATE.activeChat?.is_vault ? '🔒' : '🔓'}
              </button>
              <button class="icon-btn" id="btn-audio-call" title="Encrypted Voice Call">
                ${icon('phone', 18)}
              </button>
              <button class="icon-btn" id="btn-video-call" title="Encrypted Video Call">
                ${icon('video', 18)}
              </button>"""

if old_header_markup in html:
    html = html.replace(old_header_markup, new_header_markup)
    print("Replaced chat header controls with Mask, Ephemeral, and Vault pills")
else:
    print("WARNING: old_header_markup not found!")

# ==============================================================================
# 5. COMPOSER ATTACHMENT BAR (VIEW-ONCE CIRCLED ① BUTTON)
# ==============================================================================
old_composer_buttons = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>"""

new_composer_buttons = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>
            <button class="icon-btn view-once-toggle ${STATE.isViewOnceActive ? 'active' : ''}" id="btn-toggle-view-once" title="Toggle View-Once Mode (Photo vanishes after 1 view)">
              ①
            </button>"""

if old_composer_buttons in html:
    html = html.replace(old_composer_buttons, new_composer_buttons)
    print("Added circled ① View-Once toggle button to composer")
else:
    print("WARNING: old_composer_buttons not found!")

# ==============================================================================
# 6. RENDER MESSAGE CONTENT (VIEW-ONCE & EPHEMERAL BADGE RENDERING)
# ==============================================================================
old_media_render = """      if (type === 'media' || type === 'image') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.data || mediaData?.url);
        const name = mediaData?.name || 'Attachment';
        const isImg = src && (src.startsWith('data:image/') || src.match(/\\.(jpeg|jpg|gif|png|webp|svg)$/i));
        if (isImg) {
          return `
            <div class="msg-media-wrap">
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:280px;width:100%;border-radius:12px;display:block;cursor:pointer" onclick="openPhotoViewer('${src}', '${escapeHtml(name)}')">
              <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">${escapeHtml(name)}</div>
            </div>
          `;"""

new_media_render = """      // 1. View-Once Photos & Media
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
          `;"""

if old_media_render in html:
    html = html.replace(old_media_render, new_media_render)
    print("Added View-Once card and Burn-After-Reading card rendering")
else:
    print("WARNING: old_media_render not found!")

# ==============================================================================
# 7. RENDER MESSAGE ROW (ATTACH MASK & EPHEMERAL COUNTDOWN BADGES)
# ==============================================================================
old_meta_render = """            <div class="msg-meta">
              <span>${timeStr}</span>
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
            </div>"""

new_meta_render = """            <div class="msg-meta">
              <span>${timeStr}</span>
              ${m.sender_mask ? `<span class="msg-mask-tag">as ${escapeHtml(m.sender_mask.includes(':') ? (':' + m.sender_mask.split(':')[1]) : m.sender_mask)}</span>` : ''}
              ${m.expires_at ? `<span class="ephemeral-badge" id="timer-badge-${m.id}">⏱️ ${getCountdownStr(m.expires_at)}</span>` : ''}
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
            </div>"""

if old_meta_render in html:
    html = html.replace(old_meta_render, new_meta_render)
    print("Added mask badge and countdown badge to message meta")
else:
    print("WARNING: old_meta_render not found!")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Saved Part 2 modifications")
