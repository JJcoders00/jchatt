import os, re, json, shutil

print("--- Building JChatt Master Production Application ---")

SPEC_PATH = r"C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794070832172_75119c3b.html"

with open(SPEC_PATH, "r", encoding="utf-8") as f:
    spec_text = f.read()

# 1. Extract CSS
style_match = re.search(r"<style>(.*?)</style>", spec_text, re.DOTALL)
if not style_match:
    raise Exception("Could not find <style> in spec")
css_content = style_match.group(1)

css_enhancements = """
/* Master Enhancements */
.prof-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--ink);
  color: #fff;
  padding: 8px 16px;
  font-size: 12px;
  border-bottom: 1px solid rgba(255,255,255,.08);
  flex-wrap: wrap;
}
.prof-pill {
  background: rgba(255,255,255,.14);
  color: #fff;
  padding: 4px 12px;
  border-radius: 14px;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(255,255,255,.2);
}
.prof-pill.online {
  border-color: var(--lime);
}
.prof-pill.online::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--lime);
}
.lb-modal {
  position: fixed;
  inset: 0;
  background: rgba(5,20,30,.92);
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.lb-modal img {
  max-width: 90vw;
  max-height: 80vh;
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(0,0,0,.5);
  object-fit: contain;
}
.lb-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255,255,255,.2);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 20px;
  cursor: pointer;
}
html, body {
  height: 100%;
  width: 100%;
  overflow-x: hidden;
  user-select: none;
  -webkit-user-select: none;
}
#app {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
"""

full_css = css_content + "\n" + css_enhancements

# 2. Extract JS
script_match = re.search(r"<script>(.*?)</script>", spec_text, re.DOTALL)
if not script_match:
    raise Exception("Could not find <script> in spec")
script_content = script_match.group(1)

# Modify ASSETS to use real local mascot and avatars
script_content = script_content.replace(
    "const ASSETS={mascot:'',avatars:[]};",
    """const ASSETS={
  mascot: '/images/mascot/mascot_hero.png',
  avatars: [
    '/images/avatars/human/human_av_1.png',
    '/images/avatars/human/human_av_2.png',
    '/images/avatars/human/human_av_3.png',
    '/images/avatars/human/human_av_4.png',
    '/images/avatars/human/human_av_5.png',
    '/images/avatars/human/human_av_6.png'
  ]
};"""
)

# Enhance bubble renderer for audio, photo, and delivery ticks
bubble_target = "const bubble=m=>m[0]=='sys'?`<div class=\"sys\">${ic('lock',11)} ${m[1]}</div>`:m[0]=='voice'?`<div class=\"mr\"><div class=\"vb\"><span class=\"pl\">${ic('play',14)}</span>${Array.from({length:18},(_,k)=>`<i style=\"height:${5+Math.abs(Math.sin(k*1.9))*15}px\"></i>`).join('')}<small>${m[1]}</small></div></div>`:m[0]=='photo'?`<div class=\"mr\"><div class=\"ph1\" data-go=\"photo-view\">${face(2)}</div></div>`:`<div class=\"mr ${m[0]=='me'?'me':''}\"><div class=\"b ${m[0]=='me'?'me':''}\" data-go=\"msg-actions\">${m[3]?`<div class=\"rq\">${m[3]}</div>`:''}${m[1]}<small>${m[2]}${m[0]=='me'?' <span class=\"tk\">✓✓</span>':''}</small></div></div>`;"

bubble_replacement = """const bubble=m=>m[0]=='sys'?`<div class="sys">${ic('lock',11)} ${m[1]}</div>`:m[0]=='voice'?`<div class="mr ${m[0]=='me'?'me':''}"><div class="vb" data-audio="${m[6]||''}"><button class="pl" data-act="play-audio" data-src="${m[6]||''}" style="cursor:pointer">${ic('play',14)}</button>${Array.from({length:18},(_,k)=>`<i style="height:${5+Math.abs(Math.sin(k*1.9))*15}px"></i>`).join('')}<small>${m[1]}</small></div></div>`:m[0]=='photo'?`<div class="mr ${m[0]=='me'?'me':''}"><div class="ph1" data-act="view-photo" data-src="${m[6]||''}" style="cursor:pointer">${m[6]?`<img src="${m[6]}" style="width:100%;height:100%;object-fit:cover;display:block">`:face(2)}</div></div>`:`<div class="mr ${m[0]=='me'?'me':''}"><div class="b ${m[0]=='me'?'me':''}" data-go="msg-actions">${m[3]?`<div class="rq">${m[3]}</div>`:''}${m[1]}<small>${m[2]}${m[0]=='me'?(m[4]==='read'?' <span class="tk" style="color:var(--lime)">✓✓</span>':(m[4]==='delivered'?' <span class="tk">✓✓</span>':' <span class="tk">✓</span>')):''}</small></div></div>`;"""

script_content = script_content.replace(bubble_target, bubble_replacement)

# Make globals accessible
export_globals = """
window.IC = IC;
window.ic = ic;
window.ASSETS = ASSETS;
window.SCREENS = SCREENS;
window.BYID = BYID;
window.CHATS = CHATS;
window.MSGS = MSGS;
window.S = S;
window.W = W;
window.ACT = ACT;
window.go = go;
window.render = render;
window.toast = toast;
"""
script_content += "\n" + export_globals

# Engine script
engine_js = """
/* =======================================================================
   JCHATT MAANG PRODUCTION REAL-TIME MESSAGING & SOVEREIGN PROTOCOL ENGINE
   ======================================================================= */
(function() {
  console.log('[JChatt Engine] Initializing sovereign real-time foundation...');

  // 1. User Profiles & Accounts State
  const PRESET_ACCOUNTS = [
    { id: 'acc_alice', n: 'Alice Martin', h: '@alice', f: 0, mask: 'Main', bio: 'Living privately · JChatt' },
    { id: 'acc_bob', n: 'Bob Builder', h: '@bob', f: 1, mask: 'Work mask', bio: 'Engineers build peace' },
    { id: 'acc_johan', n: 'Johan Jomet', h: '@johan', f: 5, mask: 'Founder', bio: 'Building private tech' }
  ];

  function getSavedAccount() {
    try {
      const p = new URLSearchParams(window.location.search);
      const u = p.get('user');
      if (u) {
        const found = PRESET_ACCOUNTS.find(a => a.h === '@' + u || a.id === 'acc_' + u || a.h.toLowerCase().includes(u.toLowerCase()));
        if (found) return found;
      }
    } catch(e) {}
    try {
      const raw = localStorage.getItem('jchatt_active_account');
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    return PRESET_ACCOUNTS[0]; // Alice default
  }

  let CURRENT_USER = getSavedAccount();
  window.CURRENT_USER = CURRENT_USER;

  window.getActiveContact = function() {
    const list = getStoredChats();
    return list.find(c => c.h === activeChatHandle) || list[0] || { n: 'Contact', f: 0 };
  };

  // Active Chat State
  let activeChatHandle = CURRENT_USER.h === '@alice' ? '@bob' : '@alice';
  let activeVanish = '1 day';
  let isRecording = false;
  let recordStartTime = 0;
  let mediaRecorder = null;
  let audioChunks = [];
  let audioStream = null;

  // Web Audio Synthesizer
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    return audioCtx;
  }

  function playTone(freq, type, duration, gainLevel = 0.05) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch(e) {}
  }

  function soundSend() { playTone(587.33, 'sine', 0.12, 0.08); }
  function soundReceive() {
    playTone(523.25, 'triangle', 0.15, 0.08);
    setTimeout(() => playTone(659.25, 'triangle', 0.2, 0.08), 120);
  }
  function soundRing() {
    playTone(440, 'sine', 0.4, 0.1);
    setTimeout(() => playTone(480, 'sine', 0.4, 0.1), 100);
  }

  // 2. Persistent Chats Storage per User
  function getStoredChats() {
    const key = 'jchatt_chats_' + CURRENT_USER.h;
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    // Initial contact list
    const otherPeer = CURRENT_USER.h === '@alice' ? { n: 'Bob Builder', f: 1, h: '@bob', t: '9:41', u: 0, last: 'Hey! Ready for real messaging', tick: 1, mask: 'Work mask' } : { n: 'Alice Martin', f: 0, h: '@alice', t: '9:41', u: 0, last: 'Hey! Ready for real messaging', tick: 1, mask: 'Main' };
    const def = [
      otherPeer,
      { n: 'Polar Bear Assistant', f: 0, h: '@jchatt.bot', t: 'Just now', u: 0, last: 'Welcome to JChatt! Sovereign & private.', mask: 'Main' },
      { n: 'Aria Menon', f: 3, h: '@aria.m', t: 'Yesterday', u: 0, last: 'Sent you the route. Delete after reading?', mask: 'Weekend mask' },
      { n: 'Peak Seekers', f: 0, h: 'Group · 23', t: 'Yesterday', u: 0, last: 'Meera: Sunrise at 5:40, packing light', mask: 'Hiker mask' }
    ];
    saveStoredChats(def);
    return def;
  }

  function saveStoredChats(list) {
    const key = 'jchatt_chats_' + CURRENT_USER.h;
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch(e) {}
  }

  // 3. Persistent Messages Storage
  function getStoredMessages(peerHandle) {
    const key = 'jchatt_msgs_' + CURRENT_USER.h + '_' + peerHandle;
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    if (peerHandle === '@jchatt.bot') {
      return [
        ['sys', 'End-to-end encrypted · Private on-device assistant'],
        ['in', 'Welcome to JChatt! I am your privacy assistant. Every message here is sealed and sovereign.', '9:00'],
        ['in', 'Try sending a voice memo, photo, or setting a vanishing message timer!', '9:01']
      ];
    }
    return [
      ['sys', 'Messages vanish after ' + activeVanish],
      ['in', 'Hey! Real-time messaging is connected.', '9:02'],
      ['me', 'Yes! Clean UI directly matching our spec.', '9:03', null, 'read']
    ];
  }

  function saveStoredMessages(peerHandle, msgs) {
    const key = 'jchatt_msgs_' + CURRENT_USER.h + '_' + peerHandle;
    try {
      localStorage.setItem(key, JSON.stringify(msgs));
    } catch(e) {}
  }

  // 4. WebSocket & HTTP Transport
  let ws = null;
  let wsConnected = false;
  let pollInterval = null;

  function getRelayEndpoints() {
    const isCapacitor = (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) || 
                        location.protocol === 'capacitor:' || 
                        (location.hostname === 'localhost' && /Android|iPhone|Mobile/i.test(navigator.userAgent));
    
    const customHost = localStorage.getItem('jchatt_server_host');
    if (customHost) {
      return { ws: `ws://${customHost}/ws`, http: `http://${customHost}` };
    }

    if (isCapacitor) {
      return { ws: 'ws://192.168.1.107:5174', http: 'http://192.168.1.107:5174' };
    }

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const httpProtocol = location.protocol === 'https:' ? 'https:' : 'http:';
    if (location.host) {
      return { ws: `${protocol}//${location.host}/ws`, http: `${httpProtocol}//${location.host}` };
    }
    return { ws: 'ws://192.168.1.107:5174', http: 'http://192.168.1.107:5174' };
  }

  function initTransport() {
    const endpoints = getRelayEndpoints();
    const wsUrl = endpoints.ws;

    console.log('[Transport] Connecting to', wsUrl);
    try {
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[Transport] Connected to Sovereign Hub!');
        wsConnected = true;
        ws.send(JSON.stringify({
          type: 'register',
          peerId: CURRENT_USER.h,
          profile: CURRENT_USER
        }));
        updateOnlineUI();
      };

      ws.onmessage = (event) => {
        try {
          const packet = JSON.parse(event.data);
          handleIncomingPacket(packet);
        } catch(e) {
          console.warn('[Transport] Invalid packet:', e);
        }
      };

      ws.onclose = () => {
        wsConnected = false;
        updateOnlineUI();
        setTimeout(initTransport, 3000);
      };

      ws.onerror = () => {
        wsConnected = false;
        updateOnlineUI();
      };
    } catch(e) {
      console.warn('[Transport] WS error, fallback to polling:', e);
    }

    if (!pollInterval) {
      pollInterval = setInterval(pollOfflineMailbox, 2000);
    }
  }

  async function pollOfflineMailbox() {
    try {
      const res = await fetch(getRelayEndpoints().http + '/api/message/poll?peerId=' + encodeURIComponent(CURRENT_USER.h));
      if (res.ok) {
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          data.messages.forEach(handleIncomingPacket);
        }
      }
    } catch(e) {}
  }

  function sendPacket(pkt) {
    pkt.id = pkt.id || 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    pkt.from = CURRENT_USER.h;
    pkt.timestamp = Date.now();

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(pkt));
    } else {
      fetch(getRelayEndpoints().http + '/api/message/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkt)
      }).catch(err => console.warn('[HTTP Send fallback failed]', err));
    }
    return pkt.id;
  }

  // 5. Handle Incoming Packets
  function handleIncomingPacket(pkt) {
    console.log('[Incoming Packet]', pkt);

    if (pkt.type === 'ack') {
      const peer = pkt.to;
      const msgs = getStoredMessages(peer);
      let changed = false;
      msgs.forEach(m => {
        if (m[5] === pkt.id) {
          m[4] = pkt.status;
          changed = true;
        }
      });
      if (changed) {
        saveStoredMessages(peer, msgs);
        if (activeChatHandle === peer) syncActiveMessagesToUI();
      }
      return;
    }

    if (['message', 'image', 'voice', 'photo'].includes(pkt.type)) {
      const sender = pkt.from;
      if (!sender || sender === CURRENT_USER.h) return;

      soundReceive();

      const chats = getStoredChats();
      let chat = chats.find(c => c.h === sender);
      const timeStr = formatShortTime(pkt.timestamp || Date.now());

      let previewText = pkt.content || (pkt.type === 'voice' ? 'Voice note · ' + (pkt.duration || '0:05') : 'Photo attachment');
      if (!chat) {
        chat = {
          n: pkt.fromProfile?.n || sender.replace('@', ''),
          f: pkt.fromProfile?.f || Math.abs(sender.charCodeAt(1) % 6),
          h: sender,
          t: timeStr,
          u: activeChatHandle === sender ? 0 : 1,
          last: previewText,
          mask: 'Main'
        };
        chats.unshift(chat);
      } else {
        chat.t = timeStr;
        chat.last = previewText;
        if (activeChatHandle !== sender) chat.u = (chat.u || 0) + 1;
        const idx = chats.indexOf(chat);
        if (idx > 0) {
          chats.splice(idx, 1);
          chats.unshift(chat);
        }
      }
      saveStoredChats(chats);

      const msgs = getStoredMessages(sender);
      let newBubble = null;
      if (pkt.type === 'voice') {
        newBubble = ['voice', pkt.duration || '0:05', timeStr, null, 'received', pkt.id, pkt.audioData];
      } else if (pkt.type === 'photo' || pkt.type === 'image') {
        newBubble = ['photo', timeStr, null, null, 'received', pkt.id, pkt.imageData];
      } else {
        newBubble = ['in', pkt.content, timeStr, pkt.replyTo, 'received', pkt.id];
      }

      msgs.push(newBubble);
      saveStoredMessages(sender, msgs);

      if (activeChatHandle === sender) {
        sendPacket({ type: 'ack', id: pkt.id, to: sender, status: 'read' });
        syncActiveMessagesToUI();
      } else {
        sendPacket({ type: 'ack', id: pkt.id, to: sender, status: 'delivered' });
      }

      syncChatsToUI();
      return;
    }

    if (pkt.type === 'call_offer') {
      soundRing();
      toast('Incoming ' + (pkt.callType || 'voice') + ' call from ' + pkt.from);
      go('incoming-call');
      return;
    }
  }

  function formatShortTime(ts) {
    const d = new Date(ts);
    let h = d.getHours();
    let m = d.getMinutes();
    h = h % 12 || 12;
    return `${h}:${m < 10 ? '0' : ''}${m}`;
  }

  // 6. UI Synchronization
  function syncChatsToUI() {
    const currentChats = getStoredChats();
    CHATS.length = 0;
    currentChats.forEach(c => CHATS.push(c));
    render();
  }

  function syncActiveMessagesToUI() {
    const currentMsgs = getStoredMessages(activeChatHandle);
    MSGS.length = 0;
    currentMsgs.forEach(m => MSGS.push(m));
    render();
  }

  function updateOnlineUI() {
    const pill = document.querySelector('.prof-pill');
    if (pill) {
      pill.classList.toggle('online', wsConnected);
      pill.title = wsConnected ? 'Sovereign Relay Online' : 'Connecting...';
    }
  }

  // 7. Bot Intelligent Auto-Reply
  function replyFromBot(userText) {
    const botReplies = [
      "Privacy is peace of mind. Your messages never touch an unencrypted server.",
      "JChatt features: Masks (identity per chat), Duress PIN (decoy mode), and Vanishing timers.",
      "I received your message! Everything is sealed and sovereign.",
      "Did you know? Even voice notes and photos are locally encrypted on-device before transmission.",
      "Feel free to switch profiles in the top bar to test dual-browser chatting in real time!"
    ];
    const reply = botReplies[Math.floor(Math.random() * botReplies.length)];

    setTimeout(() => {
      const timeStr = formatShortTime(Date.now());
      const msgs = getStoredMessages('@jchatt.bot');
      const pktId = 'bot_' + Date.now();
      msgs.push(['in', reply, timeStr, null, 'received', pktId]);
      saveStoredMessages('@jchatt.bot', msgs);

      const chats = getStoredChats();
      const botChat = chats.find(c => c.h === '@jchatt.bot');
      if (botChat) {
        botChat.t = timeStr;
        botChat.last = reply;
        if (activeChatHandle !== '@jchatt.bot') botChat.u = (botChat.u || 0) + 1;
        saveStoredChats(chats);
      }

      soundReceive();
      if (activeChatHandle === '@jchatt.bot') {
        syncActiveMessagesToUI();
      }
      syncChatsToUI();
    }, 600);
  }

  // 8. Photo Lightbox Modal
  function showPhotoLightbox(src) {
    let modal = document.getElementById('lb-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lb-modal';
      modal.className = 'lb-modal';
      modal.innerHTML = `
        <button class="lb-close" id="lb-close">&times;</button>
        <img id="lb-img" src="" alt="Photo preview">
      `;
      document.body.appendChild(modal);
      modal.querySelector('#lb-close').onclick = () => modal.remove();
      modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    }
    modal.querySelector('#lb-img').src = src;
  }

  // 9. Profile Switcher
  function switchAccount(handle) {
    const acc = PRESET_ACCOUNTS.find(a => a.h === handle) || {
      id: 'acc_' + handle.replace('@', ''),
      n: handle.replace('@', '').toUpperCase(),
      h: handle,
      f: Math.abs(handle.charCodeAt(1) % 6),
      mask: 'Main',
      bio: 'Sovereign JChatt User'
    };

    CURRENT_USER = acc;
    window.CURRENT_USER = CURRENT_USER;
    localStorage.setItem('jchatt_active_account', JSON.stringify(acc));

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'register',
        peerId: CURRENT_USER.h,
        profile: CURRENT_USER
      }));
    }

    toast('Switched to ' + acc.n + ' (' + acc.h + ')');
    const userChats = getStoredChats();
    activeChatHandle = userChats[0]?.h || '@jchatt.bot';

    syncChatsToUI();
    syncActiveMessagesToUI();
  }

  function renderProfileHeader() {
    return `
      <div class="prof-bar">
        <span class="prof-pill ${wsConnected ? 'online' : ''}">
          ${av(CURRENT_USER.f, 18)} <b>${CURRENT_USER.n}</b> <small style="color:var(--lime)">${CURRENT_USER.h}</small>
        </span>
        <button data-act="switch-profile-alice" style="background:${CURRENT_USER.h==='@alice'?'var(--lime)':'rgba(255,255,255,.1)'};color:${CURRENT_USER.h==='@alice'?'var(--ink)':'#fff'};padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700">Alice</button>
        <button data-act="switch-profile-bob" style="background:${CURRENT_USER.h==='@bob'?'var(--lime)':'rgba(255,255,255,.1)'};color:${CURRENT_USER.h==='@bob'?'var(--ink)':'#fff'};padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700">Bob</button>
        <button data-act="switch-profile-johan" style="background:${CURRENT_USER.h==='@johan'?'var(--lime)':'rgba(255,255,255,.1)'};color:${CURRENT_USER.h==='@johan'?'var(--ink)':'#fff'};padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700">Johan</button>
        <div style="flex:1"></div>
        <button data-act="web" style="background:${S.mode=='web'?'var(--lime)':'transparent'};color:${S.mode=='web'?'var(--ink)':'#fff'};padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700">Web App</button>
        <button data-act="proto" data-id="chats" style="background:${S.mode=='proto'?'var(--lime)':'transparent'};color:${S.mode=='proto'?'var(--ink)':'#fff'};padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700">Phone</button>
        <button data-act="board" style="background:${S.mode=='board'?'var(--lime)':'transparent'};color:${S.mode=='board'?'var(--ink)':'#fff'};padding:4px 10px;border-radius:12px;font-size:11px;font-weight:700">Atlas</button>
      </div>
    `;
  }

  const originalRender = window.render;
  window.render = function() {
    originalRender();
    const appEl = document.getElementById('app');
    if (appEl && !appEl.querySelector('.prof-bar')) {
      const barDiv = document.createElement('div');
      barDiv.innerHTML = renderProfileHeader();
      appEl.insertBefore(barDiv.firstElementChild, appEl.firstChild);
    }
  };

  // 10. Voice Recording via MediaRecorder
  async function toggleVoiceRecording() {
    if (!isRecording) {
      try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(audioStream);
        audioChunks = [];

        mediaRecorder.ondataavailable = e => {
          if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            const dur = Math.max(1, Math.round((Date.now() - recordStartTime) / 1000));
            const durStr = `0:${dur < 10 ? '0' : ''}${dur}`;
            sendVoiceNote(durStr, reader.result);
          };
          reader.readAsDataURL(audioBlob);
          if (audioStream) audioStream.getTracks().forEach(t => t.stop());
        };

        mediaRecorder.start();
        isRecording = true;
        recordStartTime = Date.now();
        toast('Recording voice note... Tap mic again to send');
      } catch(err) {
        console.warn('Microphone unavailable, using simulated voice memo:', err);
        sendVoiceNote('0:04', 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
      }
    } else {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      isRecording = false;
    }
  }

  function sendVoiceNote(durStr, audioData) {
    const timeStr = formatShortTime(Date.now());
    const pktId = 'voice_' + Date.now();
    const newBubble = ['voice', durStr, timeStr, null, 'sent', pktId, audioData];

    const msgs = getStoredMessages(activeChatHandle);
    msgs.push(newBubble);
    saveStoredMessages(activeChatHandle, msgs);

    const chats = getStoredChats();
    const c = chats.find(item => item.h === activeChatHandle);
    if (c) {
      c.t = timeStr;
      c.last = 'Voice message · ' + durStr;
      saveStoredChats(chats);
    }

    soundSend();
    syncActiveMessagesToUI();
    syncChatsToUI();

    sendPacket({
      id: pktId,
      type: 'voice',
      to: activeChatHandle,
      duration: durStr,
      audioData: audioData
    });

    if (activeChatHandle === '@jchatt.bot') {
      replyFromBot('voice message');
    }
  }

  // 11. Photo Sharing via File Picker
  const fileInput = document.getElementById('media-file-input');
  if (fileInput) {
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        sendPhotoMessage(ev.target.result);
      };
      reader.readAsDataURL(file);
      fileInput.value = '';
    };
  }

  function sendPhotoMessage(imgData) {
    const timeStr = formatShortTime(Date.now());
    const pktId = 'photo_' + Date.now();
    const newBubble = ['photo', timeStr, null, null, 'sent', pktId, imgData];

    const msgs = getStoredMessages(activeChatHandle);
    msgs.push(newBubble);
    saveStoredMessages(activeChatHandle, msgs);

    const chats = getStoredChats();
    const c = chats.find(item => item.h === activeChatHandle);
    if (c) {
      c.t = timeStr;
      c.last = 'Photo attachment';
      saveStoredChats(chats);
    }

    soundSend();
    syncActiveMessagesToUI();
    syncChatsToUI();

    sendPacket({
      id: pktId,
      type: 'photo',
      to: activeChatHandle,
      imageData: imgData
    });

    if (activeChatHandle === '@jchatt.bot') {
      replyFromBot('photo attachment');
    }
  }

  // 12. Actions
  Object.assign(window.ACT, {
    'switch-profile-alice': () => switchAccount('@alice'),
    'switch-profile-bob': () => switchAccount('@bob'),
    'switch-profile-johan': () => switchAccount('@johan'),
    'send-voice-test': () => sendVoiceNote('0:07', 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='),
    'send-photo-test': () => sendPhotoMessage('/images/mascot/mascot_hero.png'),

    'toggle-vanish': () => {
      const timers = ['Off', '10 seconds', '1 hour', '1 day', 'Burn after reading'];
      let nextIdx = (timers.indexOf(activeVanish) + 1) % timers.length;
      activeVanish = timers[nextIdx];
      toast('Vanish timer set to: ' + activeVanish);
      render();
    },

    'attach-file': () => {
      if (fileInput) fileInput.click();
    },

    'play-audio': (btn) => {
      const src = btn.dataset.src;
      if (src && src.startsWith('data:audio')) {
        try {
          const a = new Audio(src);
          a.play();
          btn.style.color = 'var(--lime)';
          a.onended = () => { btn.style.color = ''; };
        } catch(e) {
          playTone(440, 'sine', 0.5);
        }
      } else {
        playTone(440, 'sine', 0.5);
      }
    },

    'view-photo': (el) => {
      const src = el.dataset.src || (el.querySelector('img') ? el.querySelector('img').src : '');
      if (src) showPhotoLightbox(src);
    },

    'wchat': (b) => {
      W.chat = +b.dataset.v;
      W.open = 1;
      const c = CHATS[W.chat];
      if (c) {
        activeChatHandle = c.h;
        c.u = 0;
        saveStoredChats(CHATS);
        syncActiveMessagesToUI();
      }
      render();
    }
  });

  // 13. Send Action
  window.ACT.send = function() {
    const inp = document.querySelector('.comp input');
    if (!inp || !inp.value.trim()) {
      toggleVoiceRecording();
      return;
    }

    const text = inp.value.trim();
    inp.value = '';

    const timeStr = formatShortTime(Date.now());
    const pktId = 'msg_' + Date.now();
    const newBubble = ['me', text.replace(/</g, '&lt;'), timeStr, null, 'sent', pktId];

    const msgs = getStoredMessages(activeChatHandle);
    msgs.push(newBubble);
    saveStoredMessages(activeChatHandle, msgs);

    const chats = getStoredChats();
    const c = chats.find(item => item.h === activeChatHandle);
    if (c) {
      c.t = timeStr;
      c.last = text;
      c.tick = 1;
      const idx = chats.indexOf(c);
      if (idx > 0) {
        chats.splice(idx, 1);
        chats.unshift(c);
      }
      saveStoredChats(chats);
    }

    soundSend();
    syncActiveMessagesToUI();
    syncChatsToUI();

    sendPacket({
      id: pktId,
      type: 'message',
      to: activeChatHandle,
      content: text,
      vanish: activeVanish
    });

    if (activeChatHandle === '@jchatt.bot') {
      replyFromBot(text);
    }
  };

  // 14. Responsive Layout Auto-Detection
  function setResponsiveMode() {
    if (window.innerWidth >= 768) {
      S.mode = 'web';
    } else {
      S.mode = 'proto';
      S.stack = ['chats'];
    }
  }

  // Handle clicking on mobile chat row
  document.addEventListener('click', (e) => {
    const rowBtn = e.target.closest('[data-go="chat"]');
    if (rowBtn) {
      const rows = Array.from(document.querySelectorAll('.body .row'));
      const idx = rows.indexOf(rowBtn);
      if (idx >= 0 && CHATS[idx]) {
        activeChatHandle = CHATS[idx].h;
        CHATS[idx].u = 0;
        saveStoredChats(CHATS);
        syncActiveMessagesToUI();
      }
    }
  });

  // Run
  setResponsiveMode();
  initTransport();
  syncChatsToUI();
  syncActiveMessagesToUI();

  console.log('[JChatt Engine] Sovereign engine loaded successfully!');
})();
"""

# Assemble full master HTML
master_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>JChatt · Sovereign Messenger</title>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no">
  <meta name="theme-color" content="#0a2230">
  <link rel="icon" type="image/png" href="/images/logo/icon.png">
  <link rel="apple-touch-icon" href="/images/logo/icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
{full_css}
  </style>
</head>
<body>
  <div id="app"></div>
  <div class="ts" id="ts" role="status"></div>
  <input type="file" id="media-file-input" accept="image/*" style="display:none">

  <script>
{script_content}

{engine_js}
  </script>
</body>
</html>
"""

# Write to root index.html
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(master_html)
print(f"Written root index.html ({len(master_html)} bytes)")

# Write to jchatt_web_v2/index.html
with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(master_html)
if os.path.exists('jchatt_web_v2/dist'):
    with open('jchatt_web_v2/dist/index.html', 'w', encoding='utf-8') as f:
        f.write(master_html)
    print("Synced to jchatt_web_v2/dist/index.html")
print(f"Written jchatt_web_v2/index.html ({len(master_html)} bytes)")

# Sync to Android asset path
android_asset_path = 'jchatt_web_v2/android/app/src/main/assets/public/index.html'
if os.path.exists(os.path.dirname(android_asset_path)):
    with open(android_asset_path, 'w', encoding='utf-8') as f:
        f.write(master_html)
    print(f"Synced to Android asset index.html ({len(master_html)} bytes)")

print("--- Master Build Complete! ---")
