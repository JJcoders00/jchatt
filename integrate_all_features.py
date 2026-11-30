# integrate_all_features.py
import re
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('index.html', 'r', encoding='utf-8') as f:
    code = f.read()

# ==============================================================================
# A. HELPER FUNCTIONS & LOGIC TO INJECT
# ==============================================================================
helper_functions = """
    /* ===== JCHATT KILLER SUITE HELPER FUNCTIONS ===== */
    // Decoy Data for Duress / Coercion Resistance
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
      ],
      'decoy_grocer': [
        { id: 'dg1', chat_id: 'decoy_grocer', from_user: '@green_grocer', to_user: '@alex_river', text: 'Order #4189 confirmed for 2:00 PM delivery.', timestamp: Date.now() - 7200000, status: 'read' },
        { id: 'dg2', chat_id: 'decoy_grocer', from_user: '@green_grocer', to_user: '@alex_river', text: 'Your organic fruit and vegetable basket has been delivered to your front porch.', timestamp: Date.now() - 4500000, status: 'read' }
      ]
    };

    function activateDuressMode() {
      // ZERO VISUAL TELL: No popup alert or banner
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
      let changed = false;

      Object.keys(STATE.messages).forEach(chatId => {
        const msgs = STATE.messages[chatId];
        if (!Array.isArray(msgs)) return;

        for (let i = msgs.length - 1; i >= 0; i--) {
          const m = msgs[i];
          if (m.expires_at && now >= m.expires_at) {
            // Apply ash burning animation to DOM node
            const el = document.querySelector(`[data-msg-id="${m.id}"]`);
            if (el) {
              el.classList.add('burn-vanish');
              setTimeout(() => el.remove(), 420);
            }
            msgs.splice(i, 1);
            changed = true;
          }
        }
      });

      // Update active countdown badges in DOM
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
      let targetChatId = null;
      for (const cid in STATE.messages) {
        const found = (STATE.messages[cid] || []).find(x => x.id === msgId);
        if (found) { targetMsg = found; targetChatId = cid; break; }
      }
      if (!targetMsg || targetMsg.is_opened) return;

      const media = targetMsg.media_data ? (typeof targetMsg.media_data === 'string' && targetMsg.media_data.startsWith('{') ? JSON.parse(targetMsg.media_data) : targetMsg.media_data) : null;
      const src = typeof media === 'string' ? media : (media?.data || media?.url || ASSETS.hero);

      openPhotoViewer(src, '① View-Once Photo (Disappears when closed)');

      // Arm immediate shredding when viewer closes
      const closeHandler = () => {
        targetMsg.is_opened = true;
        targetMsg.media_data = null; // Shred raw data
        playNativeSound('move');
        triggerHaptic(20);

        // Update card in DOM to opened state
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
      targetMsg.expires_at = Date.now() + 5000; // 5 seconds burn timer!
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

# Inject helpers right before renderApp()
render_app_pattern = "    /* ===== VIEW RENDERING ===== */"
code = code.replace(render_app_pattern, helper_functions + "\n" + render_app_pattern)
print("Injected Killer Suite Helper Functions")

# ==============================================================================
# B. UPDATE SEARCH INPUT HANDLER (7777 VAULT, 9999 DURESS, ZERO VISUAL TELL)
# ==============================================================================
old_search_handler = """      // Search input live filtering + Killer Secret Codes (7777 Vault & 9999 Duress)
      document.getElementById('search-input')?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val === '7777') {
          // 🛡️ SECRET VAULT CODE DETECTED!
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.vaultUnlocked = true;
          STATE.activeTab = 'shield';
          document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === 'shield');
          });
          updateTabViews();
          showToast('🛡️ Secret Vault Unlocked (PIN 7777 Verified)');
          return;
        }
        if (val === '9999') {
          // 🚨 COERCION RESISTANCE / DURESS DECOY DETECTED!
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.duressMode = true;
          STATE.activeTab = 'chats';
          document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === 'chats');
          });
          // Swap with harmless civilian decoy chats
          STATE.chats = [
            { id: 'decoy_mom', peer: '@mom', name: 'Mom ❤️', unread: 0, lastMessage: 'Dinner is at 7:30 tonight sweetie', time: '5:12 PM', mask: 'Main' },
            { id: 'decoy_groceries', peer: '@green_market', name: 'Fresh Mart Grocery', unread: 0, lastMessage: 'Your organic grocery order has been delivered', time: '1:45 PM', mask: 'Main' },
            { id: 'decoy_work', peer: '@project_sync', name: 'Team Weekly Sync', unread: 0, lastMessage: 'Meeting notes shared on company drive', time: 'Yesterday', mask: 'Main' }
          ];
          const scroll = document.getElementById('sidebar-scroll');
          if (scroll) renderChatsList(scroll);
          showToast('⚠️ Decoy Mode Active (Coercion Resistance)');
          return;
        }
        STATE.searchQuery = val.toLowerCase();
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      });"""

new_search_handler = """      // Search input live filtering + Secret Vault PIN (7777) + Duress Decoy PIN (9999)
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

if old_search_handler in code:
    code = code.replace(old_search_handler, new_search_handler)
    print("Updated Search Handler with True Zero-Visual-Tell 7777 Vault and 9999 Duress")
else:
    print("WARNING: old_search_handler not found!")

# ==============================================================================
# C. UPDATE RENDERCHATSLIST FILTERING FOR VAULT & DURESS & MASKS
# ==============================================================================
old_chats_filtering = """        let displayChats = STATE.chats || [];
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
        }"""

new_chats_filtering = """        let displayChats = STATE.chats || [];

        // Secret Vault Filtering: Hide confidential vault chats unless unlocked via 7777
        const vaultChatIds = JSON.parse(localStorage.getItem('jchatt_vault_chat_ids') || '[]');
        displayChats.forEach(c => {
          if (vaultChatIds.includes(c.id)) c.is_vault = true;
        });

        if (!STATE.vaultUnlocked && !STATE.isDuress) {
          displayChats = displayChats.filter(c => !c.is_vault);
        }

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
          displayChats = displayChats.filter(c => c.active_mask || (c.peer?.id || '').includes(':') || (c.peer?.id || '').startsWith('@mask'));
        }"""

if old_chats_filtering in code:
    code = code.replace(old_chats_filtering, new_chats_filtering)
    print("Updated renderChatsList with Secret Vault & Masks filtering")
else:
    print("WARNING: old_chats_filtering not found!")

# Add Vault badge rendering in list-name-row
old_list_name_row = """              <div class="list-name-row">
                <span class="list-name">${peer.name || 'User'}</span>"""

new_list_name_row = """              <div class="list-name-row">
                <span class="list-name">${peer.name || 'User'}${c.is_vault ? ' <span class="vault-chat-badge" title="Secret Vault Sealed Chat">🔒</span>' : ''}${c.active_mask ? ` <span style="font-size:10px;color:var(--lime);font-weight:700">: ${c.active_mask}</span>` : ''}</span>"""

if old_list_name_row in code:
    code = code.replace(old_list_name_row, new_list_name_row)
    print("Added discrete Vault lock glyph and Mask badge to chat list rows")
else:
    print("WARNING: old_list_name_row not found!")

# ==============================================================================
# D. CHAT HEADER CONTROLS (MASK PICKER, EPHEMERAL PICKER, VAULT TOGGLE)
# ==============================================================================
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

if old_header_actions in code:
    code = code.replace(old_header_actions, new_header_actions)
    print("Updated Chat Header with Mask, Ephemeral, and Vault pills")
else:
    print("WARNING: old_header_actions not found!")

# ==============================================================================
# E. COMPOSER (VIEW-ONCE CIRCLED ① BUTTON)
# ==============================================================================
old_composer_attach = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>"""

new_composer_attach = """            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>
            <button class="icon-btn view-once-toggle ${STATE.isViewOnceActive ? 'active' : ''}" id="btn-toggle-view-once" title="Toggle View-Once Mode (Photo vanishes after 1 view)">
              ①
            </button>"""

if old_composer_attach in code:
    code = code.replace(old_composer_attach, new_composer_attach)
    print("Added View-Once circled ① button to composer")
else:
    print("WARNING: old_composer_attach not found!")

# ==============================================================================
# F. SENDMESSAGE UPDATES (ATTACH IS_VAULT, VIEW_ONCE, EPHEMERAL_TTL, SENDER_MASK)
# ==============================================================================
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

if old_sendmsg_def in code:
    code = code.replace(old_sendmsg_def, new_sendmsg_def)
    print("Updated sendMessage with Vault, View-Once, Ephemeral, and Mask tags")
else:
    print("WARNING: old_sendmsg_def not found!")

# ==============================================================================
# G. BIND CHAT & MODAL EVENT LISTENERS FOR KILLER FEATURES
# ==============================================================================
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

if old_bind_chat_end in code:
    code = code.replace(old_bind_chat_end, new_bind_chat_end)
    print("Added View-Once, Vault, Mask, and Ephemeral event listeners in bindChatEvents")
else:
    print("WARNING: old_bind_chat_end not found!")

# ==============================================================================
# H. MASK PICKER & EPHEMERAL MODAL FUNCTIONS
# ==============================================================================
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

# Inject modal handlers before DOMContentLoaded boot sequence
boot_pattern = "    /* ===== BOOT SEQUENCE ===== */"
code = code.replace(boot_pattern, modal_handlers + "\n" + boot_pattern)
print("Injected Killer Modal Event Handlers")

# In DOMContentLoaded, call initKillerModalEvents()
dom_content_anchor = "initChessGame();"
code = code.replace(dom_content_anchor, dom_content_anchor + "\n      initKillerModalEvents();")
print("Wired initKillerModalEvents into DOMContentLoaded")

# ==============================================================================
# I. SHIELD & SETTINGS VIEW (GOOGLE SHEETS, STEALTH MASQUERADES, VAULT PIN, DURESS PIN)
# ==============================================================================
old_shield_camouflage = """          <div class="card">
            <div class="card-title">Stealth Front & Camouflage</div>
            <div style="font-size:12px;color:var(--mute)">Launch functional calculator disguise where typing <b>314159=</b> unlocks chats.</div>
            <button class="btn-primary" id="btn-open-fake-calc" style="height:36px;font-size:12px;margin-top:6px">Launch Fake Calculator Front</button>
          </div>"""

new_shield_camouflage = """          <!-- 1. SECRET VAULT PIN CONFIG -->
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

if old_shield_camouflage in code:
    code = code.replace(old_shield_camouflage, new_shield_camouflage)
    print("Replaced Shield View with complete 4 Killer Cards (Vault, Duress, Masquerades, Google Sheets)")
else:
    print("WARNING: old_shield_camouflage not found!")

# Add event listeners for Shield view buttons in renderShieldView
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

if old_shield_events in code:
    code = code.replace(old_shield_events, new_shield_events)
    print("Added Shield View event listeners for Masquerades, Vault, Duress, and Google Sheets")
else:
    print("WARNING: old_shield_events not found!")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(code)

print("=== COMPLETE KILLER FEATURES INTEGRATION COMPLETE! ===")
