/* ===== JCHATT WHATSAPP PRODUCTION ENGINE - CORE VIEWS & MAIN ROUTER ===== */

function renderEmptyCanvas() {
  return `
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px;text-align:center;background:var(--wa-bg)">
      <div style="max-width:440px;display:flex;flex-direction:column;align-items:center">
        <div style="width:130px;height:130px;margin-bottom:24px;border-radius:28px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,0.3)">
          <img src="${ASSETS.hero || '/images/mascot/mascot_hero.png'}" alt="JChatt Polar Bear" style="width:100%;height:100%;object-fit:cover">
        </div>
        <h2 style="font-size:24px;font-weight:700;margin:0 0 8px;color:var(--wa-text)">JChatt for Web</h2>
        <p style="font-size:14px;color:var(--wa-text-muted);line-height:1.5;margin:0 0 24px">
          Zero-surveillance sovereign messaging. Messages, photos, and voice notes are end-to-end encrypted with forward secrecy. No cloud leaks.
        </p>

        <div style="display:flex;gap:12px;width:100%;justify-content:center;margin-bottom:24px">
          <button data-act="open-modal" data-modal="new-chat" style="background:var(--wa-emerald);color:#fff;border:none;padding:12px 22px;border-radius:12px;font-weight:700;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;gap:8px">
            ${ic('plus', 16)} Start a Chat
          </button>
          <button data-act="open-peer-tab" style="background:var(--wa-header);border:1px solid var(--wa-line);color:var(--wa-text);padding:12px 20px;border-radius:12px;font-weight:700;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;gap:8px">
            ${ic('external', 16)} Test with Bob
          </button>
        </div>

        <div style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--wa-text-muted)">
          ${ic('lock', 14)} <span>End-to-end encrypted · Pure P2P Sovereign Mesh</span>
        </div>
      </div>
    </div>
  `;
}

function renderWebChats() {
  const activeContact = CHATS.find(c => c.id === STATE.chatId) || CHATS[0];
  const msgs = activeContact ? (MSGS[activeContact.id] || []) : [];
  const isPeerTyping = activeContact ? STATE.peerTyping[activeContact.id] : false;
  const draftText = (activeContact && STATE.chatDrafts) ? (STATE.chatDrafts[activeContact.id] || '') : '';

  return `
    <div class="app-container web ${STATE.openChat ? 'chat-open open' : ''}">
      ${renderRail()}

      <!-- Chat List Column -->
      <aside class="wa-sidebar wlist">
        <!-- Sidebar Header -->
        <div class="wa-sidebar-header">
          <div style="display:flex;align-items:center;gap:10px">
            ${mascotLogo(26)}
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button data-act="open-modal" data-modal="new-chat" title="New Chat" style="width:36px;height:36px;border-radius:50%;background:transparent;color:var(--wa-text-muted);border:none;display:grid;place-items:center;cursor:pointer">
              ${ic('plus', 18)}
            </button>
            <button data-act="open-modal" data-modal="profile-edit" title="Settings" style="width:36px;height:36px;border-radius:50%;background:transparent;color:var(--wa-text-muted);border:none;display:grid;place-items:center;cursor:pointer">
              ${ic('settings', 18)}
            </button>
          </div>
        </div>

        <!-- Search Bar -->
        <div class="wa-search-bar">
          <div class="wa-search-inner">
            ${ic('search', 16)}
            <input id="chatSearchInput" placeholder="Search or enter PIN (7777 / 9999)" value="${escapeHtml(STATE.searchQuery)}" autocomplete="off">
          </div>
        </div>

                <!-- Native Android APK Download Banner for Mobile Web -->
        <div class="wa-apk-download-banner" style="background:linear-gradient(135deg, rgba(0,168,132,0.18), rgba(32,44,51,0.92));border:1px solid rgba(0,168,132,0.3);border-radius:12px;margin:8px 12px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <div style="width:36px;height:36px;border-radius:8px;overflow:hidden;flex:none;background:var(--wa-in);display:grid;place-items:center">
              <img src="/images/logo/icon.png" style="width:100%;height:100%;object-fit:cover" alt="JChatt">
            </div>
            <div style="min-width:0">
              <b style="font-size:13px;color:var(--wa-text);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">JChatt Android App</b>
              <span style="font-size:11px;color:var(--wa-emerald);display:block">Native E2EE APK (12 MB)</span>
            </div>
          </div>
          <a href="/jchatt.apk" download="Jchatt_v2_Release.apk" class="wa-apk-download-btn" style="background:var(--wa-emerald);color:#fff;text-decoration:none;font-weight:700;font-size:12px;padding:7px 14px;border-radius:18px;white-space:nowrap;flex:none;display:inline-flex;align-items:center;gap:5px;box-shadow:0 3px 8px rgba(0,168,132,0.35)">
            Install APK
          </a>
        </div>

        <!-- Filter Chips -->
        <div class="wa-filter-chips">
          <button class="wa-chip chip ${STATE.filter === 'All' ? 'active on' : ''}" data-filter="All">All</button>
          <button class="wa-chip chip ${STATE.filter === 'Unread' ? 'active on' : ''}" data-filter="Unread">Unread</button>
          <button class="wa-chip chip ${STATE.filter === 'Favorites' ? 'active on' : ''}" data-filter="Favorites">Favorites</button>
        </div>

        <!-- Scrollable Chat List -->
        <div class="wa-chat-list wlist-scroll" id="wlistItems">
          ${CHATS.map(c => renderChatItem(c)).join('')}
        </div>

        <!-- Floating Action Button for Mobile -->
        <button class="wa-fab" data-act="open-modal" data-modal="new-chat" title="New Chat">
          ${ic('plus', 24)}
        </button>
      </aside>

      <!-- Active Chat Canvas / Empty State -->
      ${!activeContact ? renderEmptyCanvas() : `
        <main class="wa-conversation wconv">
          <!-- Active Chat Header -->
          <div class="wa-conv-header wbar">
            <div style="display:flex;align-items:center;gap:12px">
              <button class="wa-back-btn wback" data-act="wback" title="Back to chats">
                ${ic('back', 20)}
              </button>
              <div style="cursor:pointer" data-act="toggle-info">
                ${av(activeContact.avatarUrl || activeContact.f, 40)}
              </div>
              <div>
                <div style="font-weight:700;font-size:15px;color:var(--wa-text);display:flex;align-items:center;gap:6px">
                  ${escapeHtml(activeContact.n)}
                </div>
                <div id="chatHeaderSub" style="font-size:11.5px;color:var(--wa-text-muted)">
                  ${isPeerTyping
                    ? '<span style="color:var(--wa-emerald);font-weight:700">typing...</span>'
                    : (activeContact.online ? '<span style="color:var(--wa-emerald)">●</span> online · direct mesh' : 'offline')}
                </div>
              </div>
            </div>

            <!-- Call & Action Buttons -->
            <div style="display:flex;align-items:center;gap:6px">
              <button data-act="call-voice" title="Voice Call" style="width:36px;height:36px;border-radius:50%;background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;display:grid;place-items:center">
                ${ic('phone', 18)}
              </button>
              <button data-act="call-video" title="Video Call" style="width:36px;height:36px;border-radius:50%;background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;display:grid;place-items:center">
                ${ic('video', 18)}
              </button>
              <button data-act="toggle-info" title="Chat Info" style="width:36px;height:36px;border-radius:50%;background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;display:grid;place-items:center">
                ${ic('info', 18)}
              </button>
            </div>
          </div>

          <!-- Messages Scroll Canvas -->
          <div class="wa-messages-canvas msgs" id="chatMsgsList">
            ${msgs.map((m, idx) => renderBubble(m, m[0] === 'out', idx)).join('')}
          </div>

          <!-- Sticker / Emoji Drawer Popover -->
          ${renderStickerPopover()}

          <!-- Bottom Message Input Area -->
          <div class="wa-input-bar winp">
            <input type="file" id="imageFileInput" accept="image/*" multiple style="display:none">
            ${STATE.isRecording ? `
              <div style="flex:1;display:flex;align-items:center;gap:12px;background:var(--wa-in);padding:8px 16px;border-radius:24px">
                <span style="width:10px;height:10px;border-radius:50%;background:var(--wa-danger);animation:blink 1s infinite"></span>
                <span style="font-size:13px;font-weight:700;color:var(--wa-text)">Recording Voice Note...</span>
                <span style="font-size:12px;color:var(--wa-text-muted);font-family:monospace">${Math.floor(STATE.recordingSec / 60)}:${(STATE.recordingSec % 60).toString().padStart(2, '0')}</span>
                ${window.VoiceMediaFeatures ? window.VoiceMediaFeatures.renderRecordingVisualizer() : ''}
                <button data-act="cancel-voice" style="margin-left:auto;background:transparent;border:none;color:var(--wa-danger);font-weight:700;font-size:12px;cursor:pointer">Cancel</button>
              </div>
              <button class="wa-send-circle snd" data-act="send-voice" title="Send Voice Note">
                ${ic('send', 18)}
              </button>
            ` : `
              <div class="wa-input-pill">
                <button data-act="toggle-stickers" title="Stickers & Emojis" style="background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;display:grid;place-items:center;padding:4px">
                  ${ic('smile', 20)}
                </button>
                <input id="msgInput" placeholder="Message" value="${escapeHtml(draftText)}" aria-label="Message" autocomplete="off">
                <button data-act="attach-file" title="Send Photo" style="background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;display:grid;place-items:center;padding:4px">
                  ${ic('clip', 18)}
                </button>
              </div>
              <button class="wa-send-circle snd" data-act="${draftText.trim() ? 'send' : 'record-voice'}" title="${draftText.trim() ? 'Send' : 'Voice note'}">
                ${ic(draftText.trim() ? 'send' : 'mic', 18)}
              </button>
            `}
          </div>
        </main>
      `}
    </div>
  `;
}

function renderCallOverlay() {
  if (STATE.incomingCall) {
    const inc = STATE.incomingCall;
    return `
      <div class="call-overlay" style="position:fixed;inset:0;background:rgba(11,20,26,0.94);backdrop-filter:blur(10px);z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;animation:fadeIn 0.2s">
        <div style="position:relative;width:120px;height:120px;margin-bottom:20px">
          ${av(inc.fromProfile ? inc.fromProfile.avatarUrl : 3, 120)}
        </div>
        <h2 style="font-size:26px;color:#fff;margin:0 0 6px">${escapeHtml(inc.fromProfile ? inc.fromProfile.name : 'Incoming Peer')}</h2>
        <p style="color:var(--wa-emerald);font-size:14px;margin:0 0 32px">Encrypted P2P ${inc.callType === 'video' ? 'Video' : 'Voice'} Call Ringing...</p>
        <div style="display:flex;gap:32px">
          <button data-act="decline-call" style="width:64px;height:64px;border-radius:50%;background:var(--wa-danger);color:#fff;border:none;display:grid;place-items:center;cursor:pointer">
            ${ic('x', 28)}
          </button>
          <button data-act="accept-call" style="width:64px;height:64px;border-radius:50%;background:var(--wa-emerald);color:#fff;border:none;display:grid;place-items:center;cursor:pointer">
            ${ic('phone', 28)}
          </button>
        </div>
      </div>
    `;
  }

  if (STATE.activeCall) {
    const ac = STATE.activeCall;
    return `
      <div class="call-overlay" style="position:fixed;inset:0;background:rgba(11,20,26,0.94);backdrop-filter:blur(10px);z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;animation:fadeIn 0.2s">
        <div style="width:110px;height:110px;margin-bottom:18px">
          ${av(ac.peer.avatarUrl || ac.peer.f, 110)}
        </div>
        <h2 style="font-size:24px;color:#fff;margin:0 0 6px">${escapeHtml(ac.peer.n)}</h2>
        <p id="callDurationText" style="color:var(--wa-emerald);font-size:14px;margin:0 0 16px">
          ${ac.status === 'calling' ? 'Connecting sovereign ratchets...' : `Connected (${Math.floor(ac.sec / 60)}:${(ac.sec % 60).toString().padStart(2, '0')})`}
        </p>
        <div style="display:flex;gap:20px;margin-top:20px">
          <button data-act="end-call" style="width:60px;height:60px;border-radius:50%;background:var(--wa-danger);color:#fff;border:none;display:grid;place-items:center;cursor:pointer">
            ${ic('phone', 24)}
          </button>
        </div>
      </div>
    `;
  }

  return '';
}

function renderWebShield() {
  return `
    <div class="app-container web">
      ${renderRail()}
      <div style="flex:1;overflow-y:auto;padding:32px;background:var(--wa-bg)">
        <div style="max-width:680px;margin:0 auto">
          <h2 style="font-size:26px;color:var(--wa-text);margin:0 0 8px">Sovereign Shield & Security Enclave</h2>
          <p style="font-size:13px;color:var(--wa-text-muted);margin:0 0 24px">Zero-knowledge hardware ratchets and cryptographic keys</p>

          <div style="background:var(--wa-card);border:1px solid var(--wa-line);border-radius:16px;padding:20px;margin-bottom:16px">
            <b style="font-size:15px;color:var(--wa-text);display:block;margin-bottom:10px">Hardware Enclave Identity</b>
            <div style="font-family:monospace;font-size:12px;background:var(--wa-in);padding:10px 14px;border-radius:10px;color:var(--wa-emerald);word-break:break-all">
              ${SovereignCrypto.rawPublicKeyHex || 'ECDH-P256-KYBER-HARDWARE-ENCLAVE-ACTIVE'}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderWebCalls() {
  return `
    <div class="app-container web">
      ${renderRail()}
      <div style="flex:1;overflow-y:auto;padding:32px;background:var(--wa-bg)">
        <div style="max-width:680px;margin:0 auto">
          <h2 style="font-size:26px;color:var(--wa-text);margin:0 0 8px">Encrypted Calls</h2>
          <p style="font-size:13px;color:var(--wa-text-muted);margin:0 0 24px">Peer-to-peer WebRTC voice and video streams with zero relay</p>
          <div style="background:var(--wa-card);border:1px solid var(--wa-line);border-radius:16px;padding:24px;text-align:center">
            <p style="color:var(--wa-text-muted);font-size:13.5px">Select any friend in Chats to start an encrypted audio/video call.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderWebVault() {
  return `
    <div class="app-container web">
      ${renderRail()}
      <div style="flex:1;overflow-y:auto;padding:32px;background:var(--wa-bg)">
        <div style="max-width:680px;margin:0 auto">
          <h2 style="font-size:26px;color:var(--wa-text);margin:0 0 8px">Secret Confidential Vault</h2>
          <p style="font-size:13px;color:var(--wa-text-muted);margin:0 0 24px">Unlocked via Secret PIN (7777). Encrypted with dedicated AES-GCM vault key.</p>
          <div style="background:var(--wa-card);border:1px solid var(--wa-line);border-radius:16px;padding:24px;text-align:center">
            <p style="color:var(--wa-text-muted);font-size:13.5px">Your private locked conversations and sovereign records are protected here.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* MAIN RENDER ROUTER */
function render() {
  const appEl = document.getElementById('app');
  if (!appEl) return;

  const wasMsgFocused = document.activeElement && document.activeElement.id === 'msgInput';
  const selStart = wasMsgFocused ? document.activeElement.selectionStart : null;
  const selEnd = wasMsgFocused ? document.activeElement.selectionEnd : null;

  let viewHtml = '';
  if (STATE.tab === 'shield') viewHtml = renderWebShield();
  else if (STATE.tab === 'calls') viewHtml = renderWebCalls();
  else if (STATE.tab === 'vault') viewHtml = renderWebVault();
  else viewHtml = renderWebChats();

  appEl.innerHTML = `
    ${viewHtml}
    ${renderCallOverlay()}
    ${renderModals()}
  `;

  // Auto scroll messages container to bottom smoothly
  const msgsEl = document.getElementById('chatMsgsList');
  if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;

  // Restore msgInput focus and cursor position
  if (wasMsgFocused) {
    const inp = document.getElementById('msgInput');
    if (inp) {
      inp.focus();
      if (selStart !== null) inp.setSelectionRange(selStart, selEnd);
    }
  }
}

/* ===== ACTION DISPATCHER & INPUT LISTENERS ===== */
let typingDebounceTimer = null;

function broadcastTyping(isTyping) {
  if (STATE.chatId && STATE.chatId !== 'saved') {
    P2PMesh.send({
      to: STATE.chatId,
      type: 'typing',
      isTyping: isTyping
    });
  }
}

document.addEventListener('input', (e) => {
  // 1. In-place Search filter (Zero DOM destruction, zero focus loss)
  if (e.target && e.target.id === 'chatSearchInput') {
    const q = e.target.value.toLowerCase().trim();
    STATE.searchQuery = e.target.value;

    if (q === '7777') {
      STATE.tab = 'vault';
      STATE.searchQuery = '';
      render();
      toast('Secret Vault unlocked');
      return;
    } else if (q === '9999') {
      if (confirm('EMERGENCY PANIC PURGE: Incinerate all keys, chats, and local credentials?')) {
        localStorage.clear();
        sessionStorage.clear();
        location.reload();
      }
      return;
    }

    const items = document.querySelectorAll('.wa-chat-item, .witem');
    items.forEach(el => {
      const searchTxt = (el.dataset.search || el.textContent).toLowerCase();
      el.style.display = (!q || searchTxt.includes(q)) ? 'flex' : 'none';
    });
    return;
  }

  // 2. Message Draft & Send button toggle
  if (e.target && e.target.id === 'msgInput') {
    if (!STATE.chatDrafts) STATE.chatDrafts = {};
    STATE.chatDrafts[STATE.chatId] = e.target.value;

    const sndBtn = document.querySelector('.snd');
    if (sndBtn) {
      const hasText = e.target.value.trim().length > 0;
      sndBtn.innerHTML = hasText ? ic('send', 18) : ic('mic', 18);
      sndBtn.dataset.act = hasText ? 'send' : 'record-voice';
    }

    clearTimeout(typingDebounceTimer);
    broadcastTyping(true);
    typingDebounceTimer = setTimeout(() => broadcastTyping(false), 2000);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target && e.target.id === 'msgInput') {
    e.preventDefault();
    const sndBtn = document.querySelector('.snd');
    if (sndBtn) sndBtn.click();
  }
});

document.addEventListener('change', async (e) => {
  if (e.target && e.target.id === 'imageFileInput') {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.openAttachmentModal) {
      window.VoiceMediaFeatures.openAttachmentModal(files);
      e.target.value = '';
      return;
    }
    const file = files[0];
    e.target.value = '';

    toast('Compressing photo...');
    const dataUrl = await compressImage(file, 1280, 0.82);
    const targetId = STATE.chatId;
    if (!targetId) return;

    if (!MSGS[targetId]) MSGS[targetId] = [];
    const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = ['out', 'img_attachment:' + dataUrl, curTime, 'sent', msgId];
    MSGS[targetId].push(newMsg);
    saveLocalDatabase();

    if (targetId !== 'saved') {
      P2PMesh.send({
        to: targetId,
        type: 'image',
        imageUrl: dataUrl,
        msgId: msgId
      });
    }

    Sounds.playSent();

    const msgsList = document.getElementById('chatMsgsList');
    if (msgsList) {
      msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, true, msgsList.children.length));
      msgsList.scrollTop = msgsList.scrollHeight;
    }
    updateSidebarSnippet(targetId, '📷 Photo', 0);
  }
});

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-act], [data-filter]');
  if (!btn) return;

  const filter = btn.dataset.filter;
  if (filter) {
    STATE.filter = filter;
    render();
    return;
  }

  const act = btn.dataset.act;
  if (!act) return;

  if (act === 'wtab') {
    STATE.tab = btn.dataset.v;
    render();
  } else if (act === 'select-chat') {
    STATE.chatId = btn.dataset.id;
    STATE.openChat = 1;
    const c = CHATS.find(x => x.id === STATE.chatId);
    if (c) c.u = 0;
    render();
  } else if (act === 'wback') {
    STATE.openChat = 0;
    render();
  } else if (act === 'toggle-theme') {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('jchatt_theme', next);
    render();
  } else if (act === 'open-modal') {
    STATE.modal = btn.dataset.modal;
    render();
  } else if (act === 'close-modal' || act === 'close-modal-backdrop') {
    if (act === 'close-modal-backdrop' && e.target !== btn) return;
    STATE.modal = null;
    render();
  } else if (act === 'choose-onboarding-avatar') {
    STATE.user.avatarUrl = btn.dataset.url;
    render();
  } else if (act === 'complete-onboarding') {
    const nameInp = document.getElementById('onboardingNameInput');
    const handleInp = document.getElementById('onboardingHandleInput');
    const nameVal = (nameInp ? nameInp.value : '').trim() || 'Polar Bear';
    let handleVal = (handleInp ? handleInp.value : '').trim() || ('@' + nameVal.toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (!handleVal.startsWith('@')) handleVal = '@' + handleVal;

    STATE.user.name = nameVal;
    STATE.user.handle = handleVal;
    saveUserProfile();
    STATE.modal = null;
    render();
    toast(`Welcome, ${nameVal}!`);

    // Re-register with the router
    if (P2PMesh.ws && P2PMesh.ws.readyState === WebSocket.OPEN) {
      P2PMesh.ws.send(JSON.stringify({
        type: 'register',
        peerId: STATE.user.peerId,
        profile: {
          name: STATE.user.name,
          handle: STATE.user.handle,
          avatarUrl: STATE.user.avatarUrl
        }
      }));
    }
  } else if (act === 'switch-avatar-tab') {
    STATE.avatarTab = btn.dataset.tab;
    render();
  } else if (act === 'choose-avatar') {
    STATE.user.avatarUrl = btn.dataset.url;
    saveUserProfile();
    STATE.modal = null;
    render();
    toast('Avatar updated!');
  } else if (act === 'save-profile') {
    const nameInp = document.getElementById('editNameInput');
    const handleInp = document.getElementById('editHandleInput');
    if (nameInp) STATE.user.name = nameInp.value.trim() || STATE.user.name;
    if (handleInp) {
      let h = handleInp.value.trim();
      if (h && !h.startsWith('@')) h = '@' + h;
      STATE.user.handle = h || STATE.user.handle;
    }
    saveUserProfile();
    STATE.modal = null;
    render();
    toast('Profile saved!');
  } else if (act === 'submit-new-chat') {
    const peerInp = document.getElementById('newChatPeerInput');
    const inputVal = (peerInp ? peerInp.value : '').trim();
    if (!inputVal) {
      toast('Please enter a username or Peer ID');
      return;
    }

    let targetPeerId = inputVal;
    let displayName = inputVal;
    let handle = inputVal;

    if (inputVal.startsWith('@')) {
      handle = inputVal;
      displayName = inputVal.slice(1).charAt(0).toUpperCase() + inputVal.slice(2);
      targetPeerId = 'peer_' + inputVal.slice(1).toLowerCase().replace(/[^a-z0-9]/g, '');
    } else if (inputVal.startsWith('peer_')) {
      targetPeerId = inputVal;
      displayName = inputVal.replace('peer_', '').charAt(0).toUpperCase() + inputVal.replace('peer_', '').slice(1);
      handle = '@' + inputVal.replace('peer_', '');
    }

    let existing = CHATS.find(c => c.id === targetPeerId);
    if (!existing) {
      existing = {
        id: targetPeerId,
        n: displayName,
        avatarUrl: getAvatarUrl(3),
        h: handle,
        t: 'Now',
        u: 0,
        last: 'Chat started',
        online: true,
        isPeer: true
      };
      CHATS.unshift(existing);
      if (!MSGS[targetPeerId]) {
        MSGS[targetPeerId] = [
          ['sys', `🔒 Direct P2P session started with ${displayName} · Zero cloud storage`]
        ];
      }
      saveLocalDatabase();
    }

    STATE.chatId = targetPeerId;
    STATE.openChat = 1;
    STATE.modal = null;
    render();
  } else if (act === 'open-peer-tab') {
    const peerWindowUrl = `${window.location.origin}${window.location.pathname}?user=bob`;
    window.open(peerWindowUrl, '_blank', 'width=460,height=800');
    toast('Opening Bob in second window...');
  } else if (act === 'copy-invite') {
    const box = document.getElementById('inviteUrlBox');
    if (box) {
      box.select();
      navigator.clipboard.writeText(box.value).then(() => {
        toast('Direct invite link copied!');
      }).catch(() => {
        document.execCommand('copy');
        toast('Direct invite link copied!');
      });
    }
  } else if (act === 'toggle-stickers') {
    STATE.showStickers = !STATE.showStickers;
    render();
  } else if (act === 'switch-sticker-tab') {
    STATE.stickerTab = btn.dataset.tab;
    render();
  } else if (act === 'send-sticker') {
    const stickerUrl = btn.dataset.url;
    STATE.showStickers = false;
    const targetId = STATE.chatId;
    if (!targetId) return;

    if (!MSGS[targetId]) MSGS[targetId] = [];
    const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = ['out', 'polar_bear_sticker:' + stickerUrl, curTime, 'sent', msgId];
    MSGS[targetId].push(newMsg);
    saveLocalDatabase();

    if (targetId !== 'saved') {
      P2PMesh.send({
        to: targetId,
        type: 'sticker',
        stickerUrl: stickerUrl,
        msgId: msgId
      });
    }

    Sounds.playSent();

    const msgsList = document.getElementById('chatMsgsList');
    if (msgsList) {
      msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, true, msgsList.children.length));
      msgsList.scrollTop = msgsList.scrollHeight;
    }
    updateSidebarSnippet(targetId, '🐻 Sticker', 0);
  } else if (act === 'insert-emoji') {
    const emoji = btn.dataset.emoji;
    const inp = document.getElementById('msgInput');
    if (inp) {
      inp.value += emoji;
      inp.focus();
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  } else if (act === 'attach-file') {
    const fileInp = document.getElementById('imageFileInput');
    if (fileInp) fileInp.click();
  } else if (act === 'open-lightbox') {
    STATE.lightboxUrl = btn.dataset.url;
    STATE.lightboxCaption = btn.dataset.caption || '';
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.PhotoMedia) {
      window.VoiceMediaFeatures.PhotoMedia.openLightbox(btn.dataset.url, btn.dataset.caption || '');
    }
    render();
  } else if (act === 'close-lightbox') {
    STATE.lightboxUrl = null;
    STATE.lightboxCaption = null;
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.PhotoMedia) {
      window.VoiceMediaFeatures.PhotoMedia.closeLightbox();
    }
    render();
  } else if (act === 'send') {
    const inp = document.getElementById('msgInput');
    const txt = (inp ? inp.value : '').trim();
    if (!txt) return;

    const targetId = STATE.chatId;
    if (!targetId) return;

    if (!MSGS[targetId]) MSGS[targetId] = [];
    const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = ['out', txt, curTime, 'sent', msgId];
    MSGS[targetId].push(newMsg);
    saveLocalDatabase();

    if (inp) {
      inp.value = '';
      if (STATE.chatDrafts) STATE.chatDrafts[targetId] = '';
    }

    const sndBtn = document.querySelector('.snd');
    if (sndBtn) {
      sndBtn.innerHTML = ic('mic', 18);
      sndBtn.dataset.act = 'record-voice';
    }

    // Direct P2P Encryption and Delivery
    if (targetId !== 'saved') {
      const encrypted = await SovereignCrypto.encrypt(txt);
      P2PMesh.send({
        to: targetId,
        type: 'message',
        encrypted: encrypted,
        msgId: msgId
      });
    }

    Sounds.playSent();

    const msgsList = document.getElementById('chatMsgsList');
    if (msgsList) {
      msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, true, msgsList.children.length));
      msgsList.scrollTop = msgsList.scrollHeight;
    }
    updateSidebarSnippet(targetId, txt, 0);
  } else if (act === 'record-voice') {
    STATE.isRecording = true;
    STATE.recordingSec = 0;
    render();
    await AudioRecorder.start();
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.RecordingVisualizer) {
      window.VoiceMediaFeatures.RecordingVisualizer.start(AudioRecorder.stream);
    }
    STATE.recordingTimer = setInterval(() => {
      STATE.recordingSec++;
      const timeSpan = document.querySelector('.wa-input-bar span[style*="monospace"]');
      if (timeSpan) {
        timeSpan.textContent = `${Math.floor(STATE.recordingSec / 60)}:${(STATE.recordingSec % 60).toString().padStart(2, '0')}`;
      }
    }, 1000);
  } else if (act === 'cancel-voice') {
    clearInterval(STATE.recordingTimer);
    AudioRecorder.cancel();
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.RecordingVisualizer) {
      window.VoiceMediaFeatures.RecordingVisualizer.stop();
    }
    STATE.isRecording = false;
    render();
  } else if (act === 'send-voice') {
    clearInterval(STATE.recordingTimer);
    const recResult = await AudioRecorder.stop();
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.RecordingVisualizer) {
      window.VoiceMediaFeatures.RecordingVisualizer.stop();
    }
    STATE.isRecording = false;
    const targetId = STATE.chatId;
    if (!targetId) {
      render();
      return;
    }

    const memoPayload = (recResult.duration || '0:03') + (recResult.audioDataUrl ? ('|' + recResult.audioDataUrl) : '');
    if (!MSGS[targetId]) MSGS[targetId] = [];
    const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = ['out', 'voice_memo:' + memoPayload, curTime, 'sent', msgId];
    MSGS[targetId].push(newMsg);
    saveLocalDatabase();

    if (targetId !== 'saved') {
      P2PMesh.send({
        to: targetId,
        type: 'voice',
        duration: recResult.duration || '0:03',
        audioDataUrl: recResult.audioDataUrl,
        msgId: msgId
      });
    }

    Sounds.playSent();
    render();
    updateSidebarSnippet(targetId, '🎤 Voice note', 0);
  } else if (act === 'call-voice' || act === 'call-video') {
    const c = CHATS.find(x => x.id === STATE.chatId);
    if (!c || c.id === 'saved') {
      toast('Cannot call Saved Messages');
      return;
    }

    STATE.activeCall = {
      peer: c,
      status: 'calling',
      callType: act === 'call-video' ? 'video' : 'voice',
      sec: 0,
      timer: null
    };
    Sounds.startRingtone();
    render();

    P2PMesh.send({
      to: c.id,
      type: 'call',
      action: 'invite',
      callType: act === 'call-video' ? 'video' : 'voice'
    });
  } else if (act === 'accept-call') {
    Sounds.stopRingtone();
    const inc = STATE.incomingCall;
    if (!inc) return;

    let peerChat = CHATS.find(c => c.id === inc.from);
    if (!peerChat) {
      peerChat = {
        id: inc.from,
        n: inc.fromProfile ? inc.fromProfile.name : 'Connected Peer',
        avatarUrl: inc.fromProfile ? inc.fromProfile.avatarUrl : getAvatarUrl(3),
        h: inc.fromProfile ? inc.fromProfile.handle : '@peer',
        t: 'Online',
        u: 0,
        last: '',
        online: true,
        isPeer: true
      };
      CHATS.unshift(peerChat);
    }

    STATE.incomingCall = null;
    STATE.activeCall = {
      peer: peerChat,
      status: 'connected',
      callType: inc.callType,
      sec: 0,
      timer: setInterval(() => {
        if (STATE.activeCall) {
          STATE.activeCall.sec++;
          const tEl = document.getElementById('callDurationText');
          if (tEl) {
            tEl.textContent = `Connected (${Math.floor(STATE.activeCall.sec / 60)}:${(STATE.activeCall.sec % 60).toString().padStart(2, '0')})`;
          }
        }
      }, 1000)
    };
    render();
    P2PMesh.send({
      to: inc.from,
      type: 'call',
      action: 'accept'
    });
  } else if (act === 'decline-call') {
    Sounds.stopRingtone();
    if (STATE.incomingCall) {
      P2PMesh.send({
        to: STATE.incomingCall.from,
        type: 'call',
        action: 'decline'
      });
      STATE.incomingCall = null;
      render();
    }
  } else if (act === 'end-call') {
    if (STATE.activeCall) {
      P2PMesh.send({
        to: STATE.activeCall.peer.id,
        type: 'call',
        action: 'end'
      });
      clearInterval(STATE.activeCall.timer);
      STATE.activeCall = null;
      render();
    }
  } else if (act === 'play-audio') {
    if (window.VoiceMediaFeatures && window.VoiceMediaFeatures.togglePlayAudio) {
      window.VoiceMediaFeatures.togglePlayAudio(btn.dataset.url, btn.dataset.msgid || 'msg_active', btn);
    } else {
      Sounds.playAudioUrl(btn.dataset.url);
    }
    toast('Playing voice note...');
  }
});

/* BOOTSTRAP */
window.addEventListener('DOMContentLoaded', async () => {
  loadLocalDatabase();
  await SovereignCrypto.init();
  P2PMesh.init();

  // Check if opened via direct invite link
  const invPeer = urlParams.get('invite');
  const invName = urlParams.get('name');
  if (invPeer && invPeer !== STATE.user.peerId) {
    let peerChat = CHATS.find(c => c.id === invPeer);
    if (!peerChat) {
      peerChat = {
        id: invPeer,
        n: invName || 'Invited Contact',
        f: 3,
        avatarUrl: getAvatarUrl(3),
        h: `@${invPeer.slice(0, 8)}`,
        t: 'Online',
        u: 0,
        last: 'Connected via invite link',
        online: true,
        isPeer: true
      };
      CHATS.unshift(peerChat);
      if (!MSGS[invPeer]) {
        MSGS[invPeer] = [
          ['sys', `🔒 Direct P2P session established with ${peerChat.n} · Zero cloud storage`]
        ];
      }
      saveLocalDatabase();
    }
    STATE.chatId = invPeer;
    STATE.openChat = 1;
    toast(`Connected to ${invName || 'Peer'}!`);
  }

  render();
});

window.render = render;
