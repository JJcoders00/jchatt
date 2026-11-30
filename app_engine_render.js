/* ===== JCHATT WHATSAPP PRODUCTION ENGINE - RENDERERS & COMPONENTS ===== */

function renderChatItem(c) {
  const isAct = STATE.chatId === c.id;
  const avatarHtml = av(c.avatarUrl || c.f, 48);
  return `
    <div class="wa-chat-item witem ${isAct ? 'active act' : ''}" data-act="select-chat" data-id="${c.id}" data-search="${escapeHtml(c.n)} ${escapeHtml(c.h)}">
      <div style="position:relative;flex:none">
        ${avatarHtml}
        ${c.online ? '<div class="wa-online-dot wdot"></div>' : ''}
      </div>
      <div class="wa-item-info wmeta" style="flex:1;min-width:0">
        <div class="wa-item-top wtop" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">
          <div class="wa-item-name wnam" style="font-weight:700;font-size:15px;color:var(--wa-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            ${escapeHtml(c.n)} ${c.isPeer ? '<span style="font-size:10px;background:var(--wa-emerald);color:#fff;padding:1px 6px;border-radius:6px;margin-left:4px">P2P</span>' : ''}
          </div>
          <div class="wa-item-time wtime" style="font-size:11.5px;color:var(--wa-text-muted);flex:none;margin-left:6px">${c.t || ''}</div>
        </div>
        <div class="wa-item-bottom wbot" style="display:flex;justify-content:space-between;align-items:center">
          <div class="wa-item-snippet wsnip" style="font-size:13px;color:var(--wa-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1">
            ${escapeHtml(c.last || '')}
          </div>
          ${c.u > 0 ? `<div class="wa-item-badge wbadge" style="background:var(--wa-badge);color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:12px;margin-left:6px;flex:none">${c.u}</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderBubble(m, isOut, idx) {
  const type = m[0];
  const content = m[1];
  const time = m[2] || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const status = m[3] || 'delivered'; // sent, delivered, read
  const msgId = m[4] || '';

  if (type === 'sys') {
    return `
      <div class="wa-sys-banner">
        ${ic('lock', 13)}
        <span>${escapeHtml(content)}</span>
      </div>
    `;
  }

  const out = (type === 'out');
  const tickIcon = status === 'sent' ? ic('check', 14) : ic('doublecheck', 14);

  // 1. Polar Bear Sticker bubble
  if (content.startsWith('polar_bear_sticker:')) {
    const url = content.replace('polar_bear_sticker:', '');
    return `
      <div class="wa-bubble-row ${out ? 'out' : 'in'}">
        <div class="wa-bubble wbub ${out ? 'out' : 'in'}" style="background:transparent;box-shadow:none;border:none;padding:4px" data-idx="${idx}" data-msgid="${msgId}">
          <div style="width:130px;height:130px;position:relative;cursor:pointer" data-act="open-lightbox" data-url="${url}">
            <img src="${url}" alt="Polar Bear Sticker" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.25))">
          </div>
          <div class="wa-bubble-meta wbtm" style="margin-top:4px">
            <span class="wtm">${time}</span>
            ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // 2. Photo / Image Attachment bubble
  if (content.startsWith('img_attachment:')) {
    const raw = content.replace('img_attachment:', '');
    let url = raw;
    let caption = '';
    if (raw.includes('|caption=')) {
      const parts = raw.split('|caption=');
      url = parts[0];
      try { caption = decodeURIComponent(parts[1]); } catch(e) { caption = parts[1]; }
    }
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.renderImageBubble) {
      return window.VoiceMediaFeatures.renderImageBubble({ idx, msgId, url, caption, out, time, status, tickIcon });
    }
    return `
      <div class="wa-bubble-row ${out ? 'out' : 'in'}">
        <div class="wa-bubble wbub ${out ? 'out' : 'in'}" style="padding:6px" data-idx="${idx}" data-msgid="${msgId}">
          <div style="max-width:280px;max-height:240px;border-radius:8px;overflow:hidden;cursor:pointer" data-act="open-lightbox" data-url="${url}" data-caption="${escapeHtml(caption)}">
            <img src="${url}" alt="Photo" style="width:100%;height:100%;object-fit:cover;display:block">
          </div>
          ${caption ? `<div class="vm-photo-caption" style="padding:6px 4px 2px;font-size:13.5px;color:var(--wa-text);line-height:1.4">${escapeHtml(caption)}</div>` : ''}
          <div class="wa-bubble-meta wbtm" style="margin-top:4px">
            <span class="wtm">${time}</span>
            ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // 3. Voice Memo bubble
  if (content.startsWith('voice_memo:')) {
    const payload = content.replace('voice_memo:', '');
    const parts = payload.split('|');
    const dur = parts[0] || '0:03';
    const audioUrl = parts[1] || '';

    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.renderVoiceMemo) {
      return window.VoiceMediaFeatures.renderVoiceMemo({ idx, msgId, dur, audioUrl, out, time, status, tickIcon });
    }

    return `
      <div class="wa-bubble-row ${out ? 'out' : 'in'}">
        <div class="wa-bubble wbub ${out ? 'out' : 'in'}" data-idx="${idx}" data-msgid="${msgId}">
          <div class="wa-waveform waveform-container">
            <button class="wa-waveform-play" data-act="play-audio" data-url="${audioUrl}">
              ${ic('play', 16)}
            </button>
            <div class="wa-wave-bars voice-wave-bars">
              <span class="wa-wave-bar" style="height:12px"></span>
              <span class="wa-wave-bar" style="height:18px"></span>
              <span class="wa-wave-bar" style="height:8px"></span>
              <span class="wa-wave-bar" style="height:22px"></span>
              <span class="wa-wave-bar" style="height:14px"></span>
              <span class="wa-wave-bar" style="height:20px"></span>
              <span class="wa-wave-bar" style="height:10px"></span>
            </div>
            <span style="font-size:11.5px;font-weight:700;color:var(--wa-text-muted);margin-left:4px">${dur}</span>
          </div>
          <div class="wa-bubble-meta wbtm">
            <span class="wtm">${time}</span>
            ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // 4. Standard Text Message bubble
  return `
    <div class="wa-bubble-row ${out ? 'out' : 'in'}">
      <div class="wa-bubble wbub ${out ? 'out' : 'in'}" data-idx="${idx}" data-msgid="${msgId}">
        <div class="wa-bubble-text wtxt">${escapeHtml(content)}</div>
        <div class="wa-bubble-meta wbtm">
          <span class="wtm">${time}</span>
          ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderRail() {
  const t = STATE.tab;
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  return `
    <nav class="wa-rail wrail" aria-label="Navigation Rail">
      <div style="display:flex;flex-direction:column;align-items:center;gap:18px">
        <div style="cursor:pointer" data-act="wtab" data-v="chats" title="JChatt Sovereign">
          ${mascotIcon(42)}
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;align-items:center">
          <button data-act="wtab" data-v="chats" class="wa-rail-btn ${t === 'chats' ? 'active on' : ''}" title="Chats">
            ${ic('chat', 22)}
          </button>
          <button data-act="wtab" data-v="calls" class="wa-rail-btn ${t === 'calls' ? 'active on' : ''}" title="Calls">
            ${ic('phone', 22)}
          </button>
          <button data-act="wtab" data-v="shield" class="wa-rail-btn ${t === 'shield' ? 'active on' : ''}" title="Sovereign Shield">
            ${ic('shield', 22)}
          </button>
          <button data-act="wtab" data-v="vault" class="wa-rail-btn ${t === 'vault' ? 'active on' : ''}" title="Secret Vault (PIN: 7777)">
            ${ic('lock', 22)}
          </button>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;align-items:center">
        <button data-act="toggle-theme" class="wa-rail-btn" title="Toggle Dark/Light Mode">
          ${ic(isDark ? 'sun' : 'moon', 18)}
        </button>
        <button data-act="open-modal" data-modal="profile-edit" class="wa-rail-btn" title="Edit Profile">
          ${ic('settings', 18)}
        </button>
        <div data-act="open-modal" data-modal="avatar-picker" style="cursor:pointer;position:relative" title="Change Avatar: ${escapeHtml(STATE.user.name || 'You')}">
          ${av(STATE.user.avatarUrl || 0, 40)}
          <span style="position:absolute;bottom:0;right:0;width:12px;height:12px;border-radius:50%;background:var(--wa-emerald);border:2px solid var(--wa-header)"></span>
        </div>
      </div>
    </nav>
  `;
}

function renderStickerPopover() {
  if (!STATE.showStickers) return '';

  const isStickers = (STATE.stickerTab === 'stickers');
  const stickers = (ASSETS.stickers && ASSETS.stickers.length) ? ASSETS.stickers : [];
  const emojis = [
    '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','😍','🥰','😘','😋','😛','😜','🤪','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','😎','🤓','🧐','🐻','❄️','🔥','💖','🚀','🔒','🛡️','🎉','👍','❤️','👏','🙌','💯','✨'
  ];

  return `
    <div class="wa-sticker-popover sticker-popover">
      <div style="display:flex;background:var(--wa-in);border-bottom:1px solid var(--wa-line);flex:none">
        <button class="wa-chip ${isStickers ? 'active' : ''}" style="flex:1;border-radius:0;border:none;padding:10px" data-act="switch-sticker-tab" data-tab="stickers">
          🐻 Polar Bear Stickers (${stickers.length})
        </button>
        <button class="wa-chip ${!isStickers ? 'active' : ''}" style="flex:1;border-radius:0;border:none;padding:10px" data-act="switch-sticker-tab" data-tab="emojis">
          😄 Emojis
        </button>
      </div>
      <div class="wa-sticker-grid" style="${!isStickers ? 'grid-template-columns:repeat(7,1fr);padding:14px;font-size:24px;text-align:center' : ''}">
        ${isStickers ? stickers.map(s => `
          <div class="wa-sticker-item sticker-thumb" data-act="send-sticker" data-url="${s}" title="Send Sticker">
            <img src="${s}" alt="Polar Bear Sticker">
          </div>
        `).join('') : emojis.map(e => `
          <div style="cursor:pointer;padding:6px;border-radius:8px;transition:background 0.15s" data-act="insert-emoji" data-emoji="${e}">${e}</div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderLightbox() {
  if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.renderLightbox) {
    const vmHtml = window.VoiceMediaFeatures.renderLightbox();
    if (vmHtml) return vmHtml;
  }
  if (!STATE.lightboxUrl) return '';
  return `
    <div class="wa-modal-overlay modal-overlay" data-act="close-lightbox" style="z-index:3000;background:rgba(0,0,0,0.92);backdrop-filter:blur(8px)">
      <div style="position:relative;max-width:90vw;max-height:90vh;display:flex;flex-direction:column;align-items:center">
        <button data-act="close-lightbox" style="position:absolute;top:-46px;right:0;background:rgba(255,255,255,0.25);border:none;color:#fff;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;cursor:pointer">
          ${ic('x', 20)}
        </button>
        <img src="${STATE.lightboxUrl}" alt="Enlarged" style="max-width:90vw;max-height:85vh;object-fit:contain;border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,0.6)">
      </div>
    </div>
  `;
}

function renderModals() {
  let modalContent = '';

  // 1. WhatsApp Onboarding Modal (First-time user setup)
  if (STATE.modal === 'onboarding') {
    modalContent = `
      <div class="wa-modal-overlay modal-overlay">
        <div class="wa-modal-box modal-box" style="width:480px">
          <div class="wa-modal-header modal-header" style="text-align:center;display:block;padding:24px 20px 16px">
            <div style="width:84px;height:84px;margin:0 auto 12px;border-radius:24px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.35)">
              <img src="${ASSETS.hero || '/images/mascot/mascot_hero.png'}" style="width:100%;height:100%;object-fit:cover">
            </div>
            <h2 style="font-size:22px;font-weight:800;color:var(--wa-text);margin:0 0 6px">Welcome to JChatt</h2>
            <p style="font-size:13px;color:var(--wa-text-muted);margin:0">Private by Default · Zero Cloud Surveillance</p>
          </div>
          <div class="wa-modal-body modal-body" style="padding:20px;display:flex;flex-direction:column;gap:16px">
            <div>
              <label style="font-size:12px;font-weight:700;color:var(--wa-text-muted);display:block;margin-bottom:6px">Display Name</label>
              <input id="onboardingNameInput" placeholder="Enter your name (e.g. Maya)" value="${escapeHtml(STATE.user.name)}" style="width:100%;background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:12px 14px;font-size:15px;color:var(--wa-text);font-family:inherit;outline:none">
            </div>
            <div>
              <label style="font-size:12px;font-weight:700;color:var(--wa-text-muted);display:block;margin-bottom:6px">Username / Handle</label>
              <input id="onboardingHandleInput" placeholder="Enter handle (e.g. @maya)" value="${escapeHtml(STATE.user.handle)}" style="width:100%;background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:12px 14px;font-size:15px;color:var(--wa-text);font-family:inherit;outline:none">
            </div>
            <div>
              <label style="font-size:12px;font-weight:700;color:var(--wa-text-muted);display:block;margin-bottom:8px">Choose Your Mascot Avatar</label>
              <div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">
                ${(ASSETS.mascotAvatars || []).slice(0, 10).map((url, i) => `
                  <div data-act="choose-onboarding-avatar" data-url="${url}" style="width:52px;height:52px;border-radius:50%;overflow:hidden;flex:none;cursor:pointer;border:3px solid ${STATE.user.avatarUrl === url ? 'var(--wa-emerald)' : 'transparent'}">
                    <img src="${url}" style="width:100%;height:100%;object-fit:cover">
                  </div>
                `).join('')}
              </div>
            </div>
            <button data-act="complete-onboarding" style="background:var(--wa-emerald);color:#fff;border:none;border-radius:12px;padding:14px;font-weight:700;font-size:15px;cursor:pointer;margin-top:6px;box-shadow:0 4px 14px rgba(0,168,132,0.35)">
              Agree & Continue
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 2. Avatar Picker Modal
  else if (STATE.modal === 'avatar-picker') {
    const isMascot = (STATE.avatarTab === 'mascot');
    const mascots = ASSETS.mascotAvatars || [];
    const humans = ASSETS.humanAvatars || [];
    const list = isMascot ? mascots : humans;

    modalContent = `
      <div class="wa-modal-overlay modal-overlay" data-act="close-modal-backdrop">
        <div class="wa-modal-box modal-box">
          <div class="wa-modal-header modal-header">
            <div>
              <h3 style="font-size:18px;font-weight:700;margin:0;color:var(--wa-text)">Choose Your Avatar</h3>
              <p style="font-size:12px;color:var(--wa-text-muted);margin:2px 0 0">Select from authentic Polar Bear mascots or human profiles</p>
            </div>
            <button data-act="close-modal" style="background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer">${ic('x', 20)}</button>
          </div>
          <div style="display:flex;background:var(--wa-in);border-bottom:1px solid var(--wa-line);flex:none">
            <button class="wa-chip ${isMascot ? 'active' : ''}" style="flex:1;border-radius:0;border:none;padding:10px" data-act="switch-avatar-tab" data-tab="mascot">
              🐻 Polar Bear Mascot (${mascots.length})
            </button>
            <button class="wa-chip ${!isMascot ? 'active' : ''}" style="flex:1;border-radius:0;border:none;padding:10px" data-act="switch-avatar-tab" data-tab="human">
              👤 Human Profiles (${humans.length})
            </button>
          </div>
          <div class="wa-modal-body modal-body" style="display:grid;grid-template-columns:repeat(5, 1fr);gap:14px;text-align:center">
            ${list.map(url => `
              <div data-act="choose-avatar" data-url="${url}" class="avatar-choice-item" style="border:3px solid ${STATE.user.avatarUrl === url ? 'var(--wa-emerald)' : 'transparent'};border-radius:50%;overflow:hidden;aspect-ratio:1;cursor:pointer">
                <img src="${url}" alt="" style="width:100%;height:100%;object-fit:cover">
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // 3. New Chat & Explicit Peer Pairing Modal (Zero auto-discovery leaks)
  else if (STATE.modal === 'new-chat') {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?invite=${STATE.user.peerId}&name=${encodeURIComponent(STATE.user.name)}&avatar=${encodeURIComponent(STATE.user.avatarUrl || '')}`;

    modalContent = `
      <div class="wa-modal-overlay modal-overlay" data-act="close-modal-backdrop">
        <div class="wa-modal-box modal-box">
          <div class="wa-modal-header modal-header">
            <div>
              <h3 style="font-size:18px;font-weight:700;margin:0;color:var(--wa-text)">New Chat</h3>
              <p style="font-size:12px;color:var(--wa-text-muted);margin:2px 0 0">Private messaging · Zero network surveillance</p>
            </div>
            <button data-act="close-modal" style="background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer">${ic('x', 20)}</button>
          </div>
          <div class="wa-modal-body modal-body" style="display:flex;flex-direction:column;gap:18px">
            <!-- Direct Handle Connect -->
            <div style="background:var(--wa-header);border:1px solid var(--wa-line);border-radius:14px;padding:16px">
              <b style="font-size:13.5px;display:block;margin-bottom:8px;color:var(--wa-text)">👤 Enter Friend's Username or Peer ID</b>
              <div style="display:flex;gap:8px">
                <input id="newChatPeerInput" placeholder="e.g. @bob or peer_bob" style="flex:1;background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:10px 12px;font-size:13.5px;color:var(--wa-text);outline:none">
                <button data-act="submit-new-chat" style="background:var(--wa-emerald);color:#fff;border:none;border-radius:10px;padding:10px 18px;font-weight:700;font-size:13px;cursor:pointer">
                  Start Chat
                </button>
              </div>
            </div>

            <!-- 1-Click Multi-Browser Test -->
            <div style="background:rgba(0,168,132,0.1);border:1px solid rgba(0,168,132,0.25);border-radius:14px;padding:16px;text-align:center">
              <b style="font-size:14px;color:var(--wa-emerald);display:block;margin-bottom:6px">🧪 Dual-Browser Live Chat Test</b>
              <p style="font-size:12.5px;color:var(--wa-text-muted);margin:0 0 12px">Launch Bob in an isolated browser window right now to test real-time P2P chat:</p>
              <button data-act="open-peer-tab" style="background:var(--wa-emerald);color:#fff;border:none;padding:10px 20px;border-radius:12px;font-weight:700;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:8px">
                ${ic('external', 16)} Open Bob in New Window
              </button>
            </div>

            <!-- Share Invite Link & QR -->
            <div style="background:var(--wa-header);border:1px solid var(--wa-line);border-radius:14px;padding:16px">
              <b style="font-size:13.5px;display:block;margin-bottom:8px;color:var(--wa-text)">🔗 Your Direct Peer Invite Link</b>
              <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">
                <input id="inviteUrlBox" readonly value="${inviteUrl}" style="flex:1;background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:8px 12px;font-size:12px;color:var(--wa-text);font-family:monospace;outline:none">
                <button data-act="copy-invite" style="background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:8px 14px;color:var(--wa-emerald);font-weight:700;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px">
                  ${ic('clip', 14)} Copy
                </button>
              </div>
              <div style="display:flex;justify-content:center;padding:8px">
                <div style="width:130px;height:130px;background:#fff;padding:8px;border-radius:12px">
                  ${qr(9, 21)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 4. Profile Edit Modal
  else if (STATE.modal === 'profile-edit') {
    modalContent = `
      <div class="wa-modal-overlay modal-overlay" data-act="close-modal-backdrop">
        <div class="wa-modal-box modal-box">
          <div class="wa-modal-header modal-header">
            <div>
              <h3 style="font-size:18px;font-weight:700;margin:0;color:var(--wa-text)">Sovereign Profile</h3>
              <p style="font-size:12px;color:var(--wa-text-muted);margin:2px 0 0">Manage your identity and cryptographic keys</p>
            </div>
            <button data-act="close-modal" style="background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer">${ic('x', 20)}</button>
          </div>
          <div class="wa-modal-body modal-body" style="display:flex;flex-direction:column;gap:18px">
            <div style="display:flex;align-items:center;gap:16px;padding:12px;background:var(--wa-header);border-radius:14px">
              <div style="position:relative;cursor:pointer" data-act="open-modal" data-modal="avatar-picker">
                ${av(STATE.user.avatarUrl || 0, 64)}
                <span style="position:absolute;bottom:0;right:0;background:var(--wa-emerald);color:#fff;border-radius:50%;width:22px;height:22px;display:grid;place-items:center">${ic('edit', 12)}</span>
              </div>
              <div style="flex:1">
                <b style="font-size:15px;display:block;color:var(--wa-text)">${escapeHtml(STATE.user.name || 'Set your name')}</b>
                <span style="font-size:12px;color:var(--wa-text-muted)">${escapeHtml(STATE.user.handle || '@set_handle')} · ${STATE.user.peerId.slice(0, 10)}...</span>
              </div>
            </div>

            <div>
              <label style="font-size:12px;font-weight:700;color:var(--wa-text-muted);display:block;margin-bottom:6px">Display Name</label>
              <input id="editNameInput" value="${escapeHtml(STATE.user.name)}" style="width:100%;background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:10px 14px;font-size:14px;color:var(--wa-text);font-family:inherit;outline:none">
            </div>

            <div>
              <label style="font-size:12px;font-weight:700;color:var(--wa-text-muted);display:block;margin-bottom:6px">Username / Handle</label>
              <input id="editHandleInput" value="${escapeHtml(STATE.user.handle)}" style="width:100%;background:var(--wa-in);border:1px solid var(--wa-line);border-radius:10px;padding:10px 14px;font-size:14px;color:var(--wa-text);font-family:inherit;outline:none">
            </div>

            <button data-act="save-profile" style="background:var(--wa-emerald);color:#fff;border:none;border-radius:12px;padding:12px;font-weight:700;font-size:14px;cursor:pointer;margin-top:6px">
              Save Identity
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return modalContent + renderLightbox();
}

window.renderBubble = renderBubble;
window.renderChatItem = renderChatItem;
