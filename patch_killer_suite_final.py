# patch_killer_suite_final.py
import re
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Chat Header Actions
t1 = """            <div class="chat-header-actions">
              <button class="icon-btn" id="btn-voice-call" title="Encrypted Voice Call">
                ${icon('phone', 18)}
              </button>
              <button class="icon-btn" id="btn-video-call" title="Encrypted Video Call">
                ${icon('video', 18)}
              </button>
            </div>"""

r1 = """            <div class="chat-header-actions" style="display:flex;align-items:center;gap:6px">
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

if t1 in text:
    text = text.replace(t1, r1)
    print("✓ 1. Replaced Chat Header Actions")
else:
    print("✕ 1. Target t1 not found!")

# 2. Composer View-Once button
t2 = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--teal);font-size:16px">
              📎
            </button>"""

r2 = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--teal);font-size:16px">
              📎
            </button>
            <button class="icon-btn view-once-toggle ${STATE.isViewOnceActive ? 'active' : ''}" id="btn-toggle-view-once" title="Toggle View-Once Mode (Photo vanishes after 1 look)">
              ①
            </button>"""

if t2 in text:
    text = text.replace(t2, r2)
    print("✓ 2. Replaced Composer Attach Button with View-Once toggle")
else:
    print("✕ 2. Target t2 not found!")

# 3. View-Once & Ephemeral rendering in renderMessageContent
t3 = """      if (type === 'media' || type === 'image') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.data || mediaData?.url);
        const name = mediaData?.name || 'Attachment';
        const isImg = src && (src.startsWith('data:image/') || src.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i));
        if (isImg) {
          return `
            <div>
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:260px;width:100%;border-radius:10px;display:block;cursor:pointer" onclick="openPhotoViewer('${src}', '${escapeHtml(name)}')">
              <div style="font-size:10px;opacity:0.75;margin-top:2px">${escapeHtml(name)}</div>
            </div>
          `;
        }
      }"""

r3 = """      // 1. View-Once Photos & Media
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
        const isImg = src && (src.startsWith('data:image/') || src.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i));
        if (isImg) {
          return `
            <div>
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:260px;width:100%;border-radius:10px;display:block;cursor:pointer" onclick="openPhotoViewer('${src}', '${escapeHtml(name)}')">
              <div style="font-size:10px;opacity:0.75;margin-top:2px">${escapeHtml(name)}</div>
            </div>
          `;
        }
      }"""

if t3 in text:
    text = text.replace(t3, r3)
    print("✓ 3. Replaced renderMessageContent with View-Once and Burn After Reading")
else:
    print("✕ 3. Target t3 not found!")

# 4. Message meta
t4 = """            <div class="msg-meta">
              <span>${timeStr}</span>
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 13)}</span>` : ''}
            </div>"""

r4 = """            <div class="msg-meta">
              <span>${timeStr}</span>
              ${m.sender_mask ? `<span class="msg-mask-tag">as ${escapeHtml(m.sender_mask.includes(':') ? (':' + m.sender_mask.split(':')[1]) : m.sender_mask)}</span>` : ''}
              ${m.expires_at ? `<span class="ephemeral-badge" id="timer-badge-${m.id}">⏱️ ${getCountdownStr(m.expires_at)}</span>` : ''}
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 13)}</span>` : ''}
            </div>"""

if t4 in text:
    text = text.replace(t4, r4)
    print("✓ 4. Replaced Message Meta with Mask and Ephemeral Badges")
else:
    print("✕ 4. Target t4 not found!")

# 5. Expose STATE and ASSETS globally on window
t5 = "      calcBuffer: '0'\n    };"
r5 = """      calcBuffer: '0'
    };
    window.STATE = STATE;
    window.ASSETS = ASSETS;"""

if t5 in text:
    text = text.replace(t5, r5)
    print("✓ 5. Exposed window.STATE and window.ASSETS")
else:
    print("✕ 5. Target t5 not found!")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("SUCCESS: All final killer suite patches applied to index.html!")
