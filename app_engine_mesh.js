/* ===== JCHATT WHATSAPP PRODUCTION ENGINE - PRIVATE ROUTING MESH ===== */

const P2PMesh = {
  bc: null,
  ws: null,

  init() {
    if (window.BroadcastChannel) {
      this.bc = new BroadcastChannel('jchatt_private_mesh');
      this.bc.onmessage = (e) => this.handlePacket(e.data);
    }
    this.connectWS();
  },

  connectWS() {
    try {
      const host = window.location.hostname || 'localhost';
      this.ws = new WebSocket(`ws://${host}:5174`);

      this.ws.onopen = () => {
        // Register this client directly with the router (Zero network broadcast)
        this.ws.send(JSON.stringify({
          type: 'register',
          peerId: STATE.user.peerId,
          profile: {
            name: STATE.user.name,
            handle: STATE.user.handle,
            avatarUrl: STATE.user.avatarUrl
          }
        }));
      };

      this.ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          this.handlePacket(data);
        } catch(err) {}
      };

      this.ws.onclose = () => {
        setTimeout(() => this.connectWS(), 4000);
      };
    } catch(e) {}
  },

  send(packet) {
    packet.from = STATE.user.peerId;
    packet.fromProfile = {
      name: STATE.user.name,
      handle: STATE.user.handle,
      avatarUrl: STATE.user.avatarUrl
    };

    if (this.bc) {
      try { this.bc.postMessage(packet); } catch(e) {}
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try { this.ws.send(JSON.stringify(packet)); } catch(e) {}
    }
  },

  async handlePacket(data) {
    if (!data || data.from === STATE.user.peerId) return;

    // Delivery Acknowledgments (Single Tick ✓ -> Double Tick ✓✓)
    if (data.type === 'ack' && data.msgId) {
      const peerId = data.from;
      const list = MSGS[peerId] || [];
      const found = list.find(m => m[4] === data.msgId);
      if (found) {
        found[3] = 'delivered';
        saveLocalDatabase();
        const tickEl = document.querySelector(`.wa-bubble[data-msgid="${data.msgId}"] .wa-tick-icon`);
        if (tickEl) {
          tickEl.innerHTML = ic('doublecheck', 15);
          tickEl.style.color = 'var(--wa-tick)';
        }
      }
      return;
    }

    // Direct Incoming Message
    if (data.type === 'message') {
      const senderId = data.from;
      let peerChat = CHATS.find(c => c.id === senderId);
      if (!peerChat) {
        peerChat = {
          id: senderId,
          n: data.fromProfile ? data.fromProfile.name : 'Contact',
          avatarUrl: data.fromProfile ? data.fromProfile.avatarUrl : getAvatarUrl(1),
          h: data.fromProfile ? data.fromProfile.handle : '@contact',
          t: 'Online',
          u: 0,
          last: '',
          online: true,
          isPeer: true
        };
        CHATS.unshift(peerChat);
      }

      const decrypted = await SovereignCrypto.decrypt(data.encrypted);
      if (!MSGS[senderId]) MSGS[senderId] = [];
      const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newMsg = ['in', decrypted, curTime, 'delivered', data.msgId || ''];
      MSGS[senderId].push(newMsg);
      saveLocalDatabase();

      // Return delivery ack back to sender
      if (data.msgId) {
        this.send({ to: senderId, type: 'ack', msgId: data.msgId });
      }

      peerChat.last = decrypted;
      peerChat.t = curTime;

      if (STATE.chatId === senderId && document.getElementById('chatMsgsList')) {
        const msgsList = document.getElementById('chatMsgsList');
        msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, false, msgsList.children.length));
        msgsList.scrollTop = msgsList.scrollHeight;
        Sounds.playPop();
      } else {
        peerChat.u = (peerChat.u || 0) + 1;
        Sounds.playPop();
      }

      updateSidebarSnippet(senderId, decrypted, peerChat.u);
      return;
    }

    // Direct Photo / Image Attachment
    if (data.type === 'image') {
      const senderId = data.from;
      let peerChat = CHATS.find(c => c.id === senderId);
      if (!peerChat) return;

      if (!MSGS[senderId]) MSGS[senderId] = [];
      const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newMsg = ['in', 'img_attachment:' + data.imageUrl, curTime, 'delivered', data.msgId || ''];
      MSGS[senderId].push(newMsg);
      saveLocalDatabase();

      if (data.msgId) {
        this.send({ to: senderId, type: 'ack', msgId: data.msgId });
      }

      peerChat.last = '📷 Photo';
      peerChat.t = curTime;

      if (STATE.chatId === senderId && document.getElementById('chatMsgsList')) {
        const msgsList = document.getElementById('chatMsgsList');
        msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, false, msgsList.children.length));
        msgsList.scrollTop = msgsList.scrollHeight;
        Sounds.playPop();
      } else {
        peerChat.u = (peerChat.u || 0) + 1;
        Sounds.playPop();
      }
      updateSidebarSnippet(senderId, '📷 Photo', peerChat.u);
      return;
    }

    // Direct Sticker
    if (data.type === 'sticker') {
      const senderId = data.from;
      let peerChat = CHATS.find(c => c.id === senderId);
      if (!peerChat) return;

      if (!MSGS[senderId]) MSGS[senderId] = [];
      const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newMsg = ['in', 'polar_bear_sticker:' + data.stickerUrl, curTime, 'delivered', data.msgId || ''];
      MSGS[senderId].push(newMsg);
      saveLocalDatabase();

      if (data.msgId) {
        this.send({ to: senderId, type: 'ack', msgId: data.msgId });
      }

      peerChat.last = '🐻 Sticker';
      peerChat.t = curTime;

      if (STATE.chatId === senderId && document.getElementById('chatMsgsList')) {
        const msgsList = document.getElementById('chatMsgsList');
        msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, false, msgsList.children.length));
        msgsList.scrollTop = msgsList.scrollHeight;
        Sounds.playPop();
      }
      updateSidebarSnippet(senderId, '🐻 Sticker', peerChat.u);
      return;
    }

    // Direct Voice Note
    if (data.type === 'voice') {
      const senderId = data.from;
      let peerChat = CHATS.find(c => c.id === senderId);
      if (!peerChat) return;

      if (!MSGS[senderId]) MSGS[senderId] = [];
      const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const memoPayload = (data.duration || '0:03') + (data.audioDataUrl ? ('|' + data.audioDataUrl) : '');
      const newMsg = ['in', 'voice_memo:' + memoPayload, curTime, 'delivered', data.msgId || ''];
      MSGS[senderId].push(newMsg);
      saveLocalDatabase();

      if (data.msgId) {
        this.send({ to: senderId, type: 'ack', msgId: data.msgId });
      }

      peerChat.last = '🎤 Voice note (' + (data.duration || '0:03') + ')';
      peerChat.t = curTime;

      if (STATE.chatId === senderId && document.getElementById('chatMsgsList')) {
        const msgsList = document.getElementById('chatMsgsList');
        msgsList.insertAdjacentHTML('beforeend', renderBubble(newMsg, false, msgsList.children.length));
        msgsList.scrollTop = msgsList.scrollHeight;
        Sounds.playPop();
      }
      updateSidebarSnippet(senderId, '🎤 Voice note', peerChat.u);
      return;
    }

    // Direct Typing Notification (In-Place DOM update)
    if (data.type === 'typing') {
      const senderId = data.from;
      STATE.peerTyping[senderId] = data.isTyping;
      if (STATE.chatId === senderId) {
        const sub = document.getElementById('chatHeaderSub');
        if (sub) {
          sub.innerHTML = data.isTyping
            ? '<span style="color:var(--wa-emerald);font-weight:700">typing...</span>'
            : '<span style="color:var(--wa-emerald)">●</span> online';
        }
      }
      return;
    }

    // Direct Calling
    if (data.type === 'call') {
      if (data.action === 'invite') {
        STATE.incomingCall = {
          from: data.from,
          fromProfile: data.fromProfile || { name: 'Contact' },
          callType: data.callType || 'voice'
        };
        Sounds.startRingtone();
        render();
      } else if (data.action === 'accept') {
        if (STATE.activeCall) {
          STATE.activeCall.status = 'connected';
          Sounds.stopRingtone();
          Sounds.playSent();
          render();
        }
      } else if (data.action === 'end' || data.action === 'decline') {
        Sounds.stopRingtone();
        STATE.incomingCall = null;
        if (STATE.activeCall) {
          clearInterval(STATE.activeCall.timer);
          STATE.activeCall = null;
        }
        toast('Call ended');
        render();
      }
    }
  }
};

/* DOM Targeted Update Helpers */
function updateChatListDOM() {
  const container = document.getElementById('wlistItems');
  if (!container) return;
  container.innerHTML = CHATS.map(c => renderChatItem(c)).join('');
}

function updateSidebarSnippet(peerId, text, unreadCount) {
  const item = document.querySelector(`.wa-chat-item[data-id="${peerId}"]`);
  if (!item) {
    updateChatListDOM();
    return;
  }
  const snip = item.querySelector('.wa-item-snippet');
  if (snip) snip.textContent = text;
  const time = item.querySelector('.wa-item-time');
  if (time) time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const badge = item.querySelector('.wa-item-badge');
  if (unreadCount && unreadCount > 0) {
    if (badge) {
      badge.textContent = unreadCount;
      badge.style.display = 'block';
    }
  } else if (badge) {
    badge.style.display = 'none';
  }
}

window.P2PMesh = P2PMesh;
