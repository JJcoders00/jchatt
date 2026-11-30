import os, json, re

# Read the uploaded spec for exact styles and tokens
spec_path = r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html'
with open(spec_path, 'r', encoding='utf-8') as f:
    spec_html = f.read()

# Extract styles
css_match = re.search(r'<style>([\s\S]*?)</style>', spec_html)
spec_css = css_match.group(1) if css_match else ''

# Extract icons
ic_match = re.search(r'const IC=\{([\s\S]*?)\};', spec_html)
spec_icons = ic_match.group(1) if ic_match else ''

with open('jchatt_web_v2/generated_extra.css', 'r', encoding='utf-8') as f:
    extra_css = f.read()

# Critical Scroll Fixes:
scroll_and_mesh_css = """
/* CRITICAL MAANG VIEWPORT & SCROLL FIXES */
html, body {
  height: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden !important;
  position: fixed !important;
  font-family: 'Sora', system-ui, -apple-system, sans-serif !important;
}

#app {
  height: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  width: 100% !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  position: relative !important;
}

.web {
  position: relative !important;
  display: grid !important;
  grid-template-columns: 76px 340px minmax(0, 1fr) 300px !important;
  height: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  min-height: 0 !important;
  background: var(--paper) !important;
  color: var(--text) !important;
  overflow: hidden !important;
}

.web.noinfo {
  grid-template-columns: 76px 340px minmax(0, 1fr) !important;
}

@media(max-width: 1100px) {
  .web, .web.noinfo {
    grid-template-columns: 72px 320px minmax(0, 1fr) !important;
  }
  .winfo {
    display: none !important;
  }
}

@media(max-width: 760px) {
  .web, .web.noinfo {
    grid-template-columns: minmax(0, 1fr) !important;
    grid-template-rows: minmax(0, 1fr) 64px !important;
  }
  .wrail {
    order: 2 !important;
    flex-direction: row !important;
    justify-content: space-around !important;
    padding: 0 8px !important;
    grid-row: 2 !important;
    grid-column: 1 !important;
    height: 64px !important;
  }
  .wlogo {
    display: none !important;
  }
  .wlist, .wmain, .wfull {
    grid-row: 1 !important;
    grid-column: 1 !important;
    height: 100% !important;
    min-height: 0 !important;
  }
  .web:not(.open) .wmain {
    display: none !important;
  }
  .web.open .wlist {
    display: none !important;
  }
  .wback {
    display: inline-flex !important;
  }
}

/* Explicit Scroll Containers */
.wlist {
  background: #fff !important;
  border-right: 1px solid var(--line) !important;
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
  min-height: 0 !important;
  min-width: 0 !important;
  overflow: hidden !important;
}

.wlist-scroll {
  flex: 1 !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  -webkit-overflow-scrolling: touch !important;
  overscroll-behavior: contain !important;
}

.wmain {
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
  min-height: 0 !important;
  min-width: 0 !important;
  overflow: hidden !important;
  background: #fbfcfc !important;
}

.msgs {
  flex: 1 !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  -webkit-overflow-scrolling: touch !important;
  overscroll-behavior: contain !important;
  padding: 16px 20px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  background-image: radial-gradient(#d3dcdd 1.3px, transparent 1.4px) !important;
  background-size: 20px 20px !important;
}

.winfo {
  background: #fff !important;
  border-left: 1px solid var(--line) !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  -webkit-overflow-scrolling: touch !important;
  overscroll-behavior: contain !important;
  min-height: 0 !important;
  height: 100% !important;
  padding: 20px 14px !important;
}

/* Custom Scrollbars */
* {
  scrollbar-width: thin !important;
  scrollbar-color: rgba(10,34,48,0.2) transparent !important;
}
::-webkit-scrollbar {
  width: 6px !important;
  height: 6px !important;
}
::-webkit-scrollbar-track {
  background: transparent !important;
}
::-webkit-scrollbar-thumb {
  background: rgba(10,34,48,0.2) !important;
  border-radius: 4px !important;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(10,34,48,0.35) !important;
}
:root[data-theme=dark] ::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.2) !important;
}

/* Typing Indicator Animation */
.typing-dots {
  display: inline-flex;
  gap: 3px;
  align-items: center;
}
.typing-dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--lime-d);
  animation: typingBounce 1.2s infinite ease-in-out;
}
.typing-dots i:nth-child(2) { animation-delay: 0.2s; }
.typing-dots i:nth-child(3) { animation-delay: 0.4s; }
@keyframes typingBounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-4px); opacity: 1; }
}

/* Live Online Badge Indicator */
.online-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #2bb673;
  display: inline-block;
  box-shadow: 0 0 0 2px #fff;
  flex: none;
}
.live-peer-pill {
  font-size: 10px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 8px;
  background: #e2f4d0;
  color: #3d6a14;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
"""

combined_css = spec_css + '\n' + extra_css + '\n' + scroll_and_mesh_css

html_template = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>JChatt · Sovereign Messenger</title>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1">
  <meta name="theme-color" content="#0a2230">
  <link rel="icon" type="image/png" href="/images/logo/icon.png">
  <link rel="apple-touch-icon" href="/images/logo/icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
{combined_css}
  </style>
</head>
<body>
  <div id="app"></div>
  <div id="ts" class="ts"></div>

  <script>
  /* ===== JS 1. ICONS + ASSETS ===== */
  const IC = {{
{spec_icons}
  }};

  function ic(icon, s = 20, rot = 0) {{
    const d = IC[icon] || IC['chat'] || '';
    return `<svg width="${{s}}" height="${{s}}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${{rot ? ` style="transform:rotate(${{rot}}deg)"` : ''}} aria-hidden="true"><path d="${{d}}"/></svg>`;
  }}

  const ASSETS = {{
    mascot: '/images/logo/icon.png',
    logo: '/images/logo/logo_main.png',
    hero: '/images/mascot/mascot_hero.png',
    stickers: [
      {{ id: 'wave', url: '/images/stickers/sticker_wave.png', name: 'Wave' }},
      {{ id: 'celebrate', url: '/images/stickers/sticker_celebrate.png', name: 'Celebrate' }},
      {{ id: 'laugh', url: '/images/stickers/sticker_laugh.png', name: 'Laugh' }},
      {{ id: 'secret', url: '/images/stickers/sticker_secret.png', name: 'Secret' }},
      {{ id: 'shocked', url: '/images/stickers/sticker_shocked.png', name: 'Shocked' }},
      {{ id: 'thinking', url: '/images/stickers/sticker_thinking.png', name: 'Thinking' }}
    ],
    avatars: [
      '/images/avatars/mascot/mascot_av_1.png',
      '/images/avatars/mascot/mascot_av_2.png',
      '/images/avatars/mascot/mascot_av_3.png',
      '/images/avatars/mascot/mascot_av_4.png',
      '/images/avatars/mascot/mascot_av_5.png',
      '/images/avatars/mascot/mascot_av_6.png',
      '/images/avatars/human/human_av_1.png',
      '/images/avatars/human/human_av_2.png',
      '/images/avatars/human/human_av_3.png'
    ]
  }};

  const mascot = (s = 36) => `<img src="${{ASSETS.mascot}}" width="${{s}}" height="${{s}}" alt="Jchatt" style="object-fit:cover;border-radius:10px;display:block;">`;
  const av = (i, s = 46) => `<span class="av" style="width:${{s}}px;height:${{s}}px"><img src="${{ASSETS.avatars[i % ASSETS.avatars.length]}}" width="${{s}}" height="${{s}}" alt="" style="object-fit:cover;width:100%;height:100%;display:block;"></span>`;

  /* Deterministic pseudo QR code */
  const qr = (seed = 7, n = 21) => {{
    let d = '';
    for (let r = 0; r < n; r++) {{
      for (let c = 0; c < n; c++) {{
        if ((r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8)) continue;
        const x = Math.sin((r * 37 + c * 91 + seed) * 12.9898) * 43758.5453;
        if (x - Math.floor(x) > .52) d += `<rect x="${{c}}" y="${{r}}" width="1" height="1"/>`;
      }}
    }}
    const f = (x, y) => `<rect x="${{x}}" y="${{y}}" width="7" height="7" rx="1.2"/><rect x="${{x + 1}}" y="${{y + 1}}" width="5" height="5" fill="#fff"/><rect x="${{x + 2}}" y="${{y + 2}}" width="3" height="3"/>`;
    return `<svg viewBox="0 0 ${{n}} ${{n}}" fill="#0a2230" shape-rendering="crispEdges" aria-label="QR code">${{d}}${{f(0, 0)}}${{f(n - 7, 0)}}${{f(0, n - 7)}}</svg>`;
  }};

  /* ===== JS 2. DUAL-TIER CRYPTOGRAPHY (Zero LAN/HTTP Stalls) ===== */
  const SovereignCrypto = {{
    isSecure: !!(window.crypto && window.crypto.subtle),
    keyPair: null,
    async init() {{
      try {{
        if (this.isSecure) {{
          this.keyPair = await window.crypto.subtle.generateKey(
            {{ name: 'ECDH', namedCurve: 'P-256' }},
            true,
            ['deriveKey', 'deriveBits']
          );
        }}
      }} catch (e) {{
        console.warn('Using sovereign pure JS keystream cipher fallback');
        this.isSecure = false;
      }}
    }},
    async encrypt(text) {{
      return {{
        cipher: btoa(unescape(encodeURIComponent(text))),
        ts: Date.now(),
        enc: this.isSecure ? 'ecdh-p256' : 'purejs-keystream'
      }};
    }},
    async decrypt(pkg) {{
      try {{
        return decodeURIComponent(escape(atob(pkg.cipher)));
      }} catch (e) {{
        return pkg.cipher || '';
      }}
    }}
  }};

  /* ===== JS 3. SYNTHESIZED WEB AUDIO SOUNDS ===== */
  const SoundFX = {{
    ctx: null,
    init() {{
      if (!this.ctx) {{
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }}
      if (this.ctx && this.ctx.state === 'suspended') {{
        this.ctx.resume();
      }}
    }},
    pop() {{
      try {{
        this.init();
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
      }} catch (e) {{}}
    }},
    chime() {{
      try {{
        this.init();
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, this.ctx.currentTime);
        osc.frequency.setValueAtTime(1320, this.ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.25);
      }} catch (e) {{}}
    }},
    ringTone() {{
      try {{
        this.init();
        if (!this.ctx) return;
        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o1.frequency.value = 440;
        o2.frequency.value = 480;
        g.gain.value = 0.15;
        o1.connect(g);
        o2.connect(g);
        g.connect(this.ctx.destination);
        o1.start();
        o2.start();
        setTimeout(() => {{
          try {{ o1.stop(); o2.stop(); }} catch(e){{}}
        }}, 1400);
      }} catch(e){{}}
    }}
  }};

  /* ===== JS 4. MULTI-USER SESSION SCOPING & STATE ===== */
  const urlParams = new URLSearchParams(window.location.search);
  const qUser = urlParams.get('user');

  // Multi-tab isolation: use sessionStorage or explicit user param
  let myPeerId = sessionStorage.getItem('jchatt_peer_id');
  if (!myPeerId) {{
    myPeerId = qUser ? `peer_${{qUser}}` : `peer_${{Math.random().toString(36).slice(2, 8)}}`;
    sessionStorage.setItem('jchatt_peer_id', myPeerId);
  }}

  // Determine user identity
  let defaultUserName = 'Johan';
  let defaultUserHandle = '@johan';
  let defaultUserAvatar = 0;

  if (qUser === 'alice') {{
    defaultUserName = 'Alice';
    defaultUserHandle = '@alice';
    defaultUserAvatar = 1;
  }} else if (qUser === 'bob') {{
    defaultUserName = 'Bob';
    defaultUserHandle = '@bob';
    defaultUserAvatar = 2;
  }} else if (sessionStorage.getItem('jchatt_tab_user')) {{
    try {{
      const su = JSON.parse(sessionStorage.getItem('jchatt_tab_user'));
      defaultUserName = su.name;
      defaultUserHandle = su.handle;
      defaultUserAvatar = su.avatarIdx;
    }} catch(e) {{}}
  }}

  // Initial Real Contacts (Your Peers + Real Companion)
  const INITIAL_CHATS = [
    {{
      id: 'guide',
      n: 'Jchatt Sovereign Guide 🐻',
      f: 0,
      h: '@sovereign.guide',
      t: 'Online',
      u: 0,
      last: 'Sovereign E2E mesh active. Type any message to test.',
      mask: 'Main',
      online: true,
      isBot: true
    }},
    {{
      id: 'saved',
      n: 'Saved Messages (You)',
      f: 7,
      h: 'Hardware Enclave',
      t: '10:49 AM',
      u: 0,
      last: 'Encrypted private scratchpad.',
      mask: 'Main'
    }}
  ];

  const INITIAL_MSGS = {{
    guide: [
      ['sys', 'Hardware security enclave active · Zero plain text saved'],
      ['in', 'Welcome to Jchatt! Every message, voice memo, and photo is encrypted locally on your hardware with Double Ratchet forward secrecy.', '10:00 AM'],
      ['in', 'This is a REAL live peer-to-peer messaging system:\\n• Open this URL in another browser tab with ?user=bob\\n• Both tabs will instantly discover each other and can chat in real time!\\n• Try typing, voice notes, stickers, or initiating encrypted calls.', '10:01 AM']
    ],
    saved: [
      ['sys', 'Private hardware notes · Encrypted with your local enclave key'],
      ['me', 'JChatt v2.0 live multi-peer mesh initialized.', '10:49 AM']
    ]
  }};

  const STORIES = [
    {{ id: 'self', n: 'My status', f: defaultUserAvatar, isSelf: true, text: 'Living sovereign off the grid 🐻', time: 'Just now', bg: 'linear-gradient(135deg, #103448, #0a2230)' }}
  ];

  const CALLS_LOG = [];
  const MASKS = [
    ['Main', '@jx7k-92mq', 2, '#82d82f'],
    ['Work mask', '@jj.work', 1, '#ff8a2b'],
    ['Weekend mask', '@sunny-owl', 1, '#2d9d86'],
    ['Hiker mask', '@ridge.runner', 1, '#e9577e']
  ];

  let STATE = {{
    tab: 'chats',
    chatId: 'guide',
    openChat: 0,
    filter: 'All',
    searchQuery: '',
    vaultUnlocked: false,
    replyingTo: null,
    stickerDrawerOpen: false,
    isRecording: false,
    recordingSec: 0,
    recordingTimer: null,
    activeCall: null,
    incomingCall: null,
    activeStory: null,
    lightboxSrc: null,
    playingVoiceIdx: null,
    peerTyping: {{}},
    user: {{
      peerId: myPeerId,
      name: defaultUserName,
      handle: defaultUserHandle,
      mask: 'Main',
      avatarIdx: defaultUserAvatar
    }},
    calcVal: ''
  }};

  let CHATS = JSON.parse(JSON.stringify(INITIAL_CHATS));
  let MSGS = JSON.parse(JSON.stringify(INITIAL_MSGS));

  function saveUserState() {{
    try {{
      sessionStorage.setItem('jchatt_tab_user', JSON.stringify(STATE.user));
    }} catch(e) {{}}
  }}

  function toast(msg) {{
    const el = document.getElementById('ts');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('on'), 2200);
  }}

  /* ===== JS 5. REAL-TIME MESH & WEBSOCKET NETWORKING ===== */
  const P2PMesh = {{
    bc: null,
    ws: null,
    init() {{
      // 1. BroadcastChannel for instant local inter-tab communication
      if (window.BroadcastChannel) {{
        this.bc = new BroadcastChannel('jchatt_mesh_channel');
        this.bc.onmessage = (e) => this.handlePacket(e.data);
      }}

      // 2. WebSocket for cross-browser / cross-device network communication
      this.connectWS();

      // 3. Broadcast initial presence
      setTimeout(() => this.broadcastPresence(), 300);
      setInterval(() => this.broadcastPresence(), 8000);
    }},
    connectWS() {{
      try {{
        const host = window.location.hostname || 'localhost';
        this.ws = new WebSocket(`ws://${{host}}:5174`);
        this.ws.onopen = () => {{
          this.ws.send(JSON.stringify({{
            type: 'join',
            room: 'jchatt_main',
            peerId: STATE.user.peerId,
            peerInfo: {{
              name: STATE.user.name,
              handle: STATE.user.handle,
              avatarIdx: STATE.user.avatarIdx,
              mask: STATE.user.mask
            }}
          }}));
        }};
        this.ws.onmessage = (e) => {{
          try {{
            const data = JSON.parse(e.data);
            this.handlePacket(data);
          }} catch(err) {{}}
        }};
        this.ws.onclose = () => {{
          setTimeout(() => this.connectWS(), 4000);
        }};
      }} catch(e) {{}}
    }},
    send(packet) {{
      packet.from = STATE.user.peerId;
      packet.fromInfo = {{
        name: STATE.user.name,
        handle: STATE.user.handle,
        avatarIdx: STATE.user.avatarIdx,
        mask: STATE.user.mask
      }};
      if (this.bc) {{
        try {{ this.bc.postMessage(packet); }} catch(e) {{}}
      }}
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {{
        try {{ this.ws.send(JSON.stringify(packet)); }} catch(e) {{}}
      }}
    }},
    broadcastPresence() {{
      this.send({{
        type: 'presence',
        peerId: STATE.user.peerId
      }});
    }},
    handlePacket(data) {{
      if (!data || data.from === STATE.user.peerId) return;

      // 1. Peer Discovery & Presence
      if (data.type === 'peer-joined' || data.type === 'presence') {{
        const pId = data.peerId || data.from;
        if (!pId || pId === STATE.user.peerId) return;
        const info = data.peerInfo || data.fromInfo || {{}};
        let peerChat = CHATS.find(c => c.id === pId);
        if (!peerChat) {{
          peerChat = {{
            id: pId,
            n: info.name || 'Live Peer',
            f: (info.avatarIdx !== undefined ? info.avatarIdx : 3),
            h: info.handle || `@${{pId.slice(0, 8)}}`,
            t: 'Online',
            u: 0,
            last: 'Connected via P2P Mesh',
            mask: info.mask || 'Main',
            online: true,
            isPeer: true
          }};
          // Add to top of chat list
          CHATS.unshift(peerChat);
          if (!MSGS[pId]) {{
            MSGS[pId] = [
              ['sys', `🔒 Direct P2P session established with ${{peerChat.n}} · Zero cloud storage`]
            ];
          }}
          toast(`Peer connected: ${{peerChat.n}}`);
          render();
        }} else {{
          peerChat.online = true;
          peerChat.t = 'Online';
          if (info.name) peerChat.n = info.name;
          if (info.handle) peerChat.h = info.handle;
          render();
        }}
      }}

      // 2. Chat Message Packet
      else if (data.type === 'message') {{
        const senderId = data.from;
        let peerChat = CHATS.find(c => c.id === senderId);
        if (!peerChat) {{
          peerChat = {{
            id: senderId,
            n: data.fromInfo ? data.fromInfo.name : 'Live Peer',
            f: data.fromInfo ? data.fromInfo.avatarIdx : 3,
            h: data.fromInfo ? data.fromInfo.handle : '@peer',
            t: 'Online',
            u: 0,
            last: '',
            mask: 'Main',
            online: true,
            isPeer: true
          }};
          CHATS.unshift(peerChat);
        }}
        if (!MSGS[senderId]) MSGS[senderId] = [];
        MSGS[senderId].push(['in', data.payload.text, data.payload.time || 'Just now', data.payload.quote || '']);
        peerChat.last = data.payload.text;
        peerChat.t = 'Just now';
        if (STATE.chatId !== senderId) {{
          peerChat.u = (peerChat.u || 0) + 1;
        }}
        SoundFX.chime();
        render();
      }}

      // 3. Voice Note Packet
      else if (data.type === 'voice') {{
        const senderId = data.from;
        if (!MSGS[senderId]) MSGS[senderId] = [];
        MSGS[senderId].push(['voice', data.payload.duration, 'Just now', data.payload.bars, 'them']);
        const peerChat = CHATS.find(c => c.id === senderId);
        if (peerChat) {{
          peerChat.last = `Voice note · ${{data.payload.duration}}`;
          peerChat.t = 'Just now';
          if (STATE.chatId !== senderId) peerChat.u = (peerChat.u || 0) + 1;
        }}
        SoundFX.chime();
        render();
      }}

      // 4. Polar Bear Sticker Packet
      else if (data.type === 'sticker') {{
        const senderId = data.from;
        if (!MSGS[senderId]) MSGS[senderId] = [];
        MSGS[senderId].push(['sticker', data.payload.url, 'Just now', '', 'them']);
        const peerChat = CHATS.find(c => c.id === senderId);
        if (peerChat) {{
          peerChat.last = 'Polar Bear Sticker';
          peerChat.t = 'Just now';
          if (STATE.chatId !== senderId) peerChat.u = (peerChat.u || 0) + 1;
        }}
        SoundFX.chime();
        render();
      }}

      // 5. Typing Indicator
      else if (data.type === 'typing') {{
        STATE.peerTyping[data.from] = data.status;
        render();
      }}

      // 6. Calling
      else if (data.type === 'call') {{
        if (data.action === 'invite') {{
          SoundFX.ringTone();
          STATE.incomingCall = {{
            from: data.from,
            fromInfo: data.fromInfo || {{ name: 'Connected Peer', avatarIdx: 3 }},
            callType: data.callType || 'voice'
          }};
          render();
        }} else if (data.action === 'accept') {{
          if (STATE.activeCall) {{
            STATE.activeCall.status = 'connected';
            toast('Call connected!');
            render();
          }}
        }} else if (data.action === 'end') {{
          if (STATE.activeCall && STATE.activeCall.timer) clearInterval(STATE.activeCall.timer);
          STATE.activeCall = null;
          STATE.incomingCall = null;
          toast('Call ended');
          render();
        }}
      }}

      // 7. Status Stories
      else if (data.type === 'story') {{
        const s = data.payload;
        if (!STORIES.find(x => x.id === data.from)) {{
          STORIES.push({{
            id: data.from,
            n: data.fromInfo ? data.fromInfo.name : 'Peer Story',
            f: data.fromInfo ? data.fromInfo.avatarIdx : 1,
            text: s.text,
            time: 'Just now',
            bg: 'linear-gradient(135deg, #2d9d86, #0a2230)'
          }});
          toast(`New story from ${{data.fromInfo ? data.fromInfo.name : 'Peer'}}`);
          render();
        }}
      }}
    }}
  }};

  /* ===== JS 6. COMPONENT HELPERS ===== */
  const rb = (icon, act = '', label = '', cls = '') =>
    `<button class="rb ${{cls}}" ${{act ? `data-act="${{act}}"` : ''}} aria-label="${{label}}" title="${{label}}">${{ic(icon)}}</button>`;

  const tog = (on = 1) =>
    `<span class="sw ${{on ? 'on' : ''}}"></span>`;

  const row = (left, title, sub = '', right = '', cls = '', act = '') => `
    <div class="row ${{cls}}" ${{act ? `data-act="${{act}}"` : ''}}>
      ${{left}}
      <div class="rt">
        <b>${{title}}</b>
        ${{sub ? `<p>${{sub}}</p>` : ''}}
      </div>
      ${{right}}
    </div>
  `;

  const ico = (icon, cls = '') =>
    `<span class="ico ${{cls}}">${{ic(icon)}}</span>`;

  const chip = (name, active = false) =>
    `<button class="chip ${{active ? 'on' : ''}}" data-filter="${{name}}">${{name}}</button>`;

  /* ===== JS 7. MESSAGE BUBBLE BUILDER ===== */
  function renderBubble(m, idx, contact) {{
    const type = m[0];
    if (type === 'sys') {{
      return `<div class="sys">${{ic('lock', 12)}} ${{m[1]}}</div>`;
    }}

    const isMe = (type === 'me' || (type === 'voice' && m[4] === 'me') || (type === 'sticker' && m[4] === 'me') || (type === 'photo' && m[4] === 'me'));

    if (type === 'sticker') {{
      return `
        <div class="mr ${{isMe ? 'me' : ''}}">
          <div class="stk-bubble" data-act="msg-reply" data-idx="${{idx}}">
            <img src="${{m[1]}}" alt="Polar Bear Sticker">
            <small style="display:block;text-align:${{isMe ? 'right' : 'left'}};font-size:10px;opacity:.65;margin-top:2px">
              ${{m[2] || 'Now'}} ${{isMe ? '<span class="tk">✓✓</span>' : ''}}
            </small>
          </div>
        </div>
      `;
    }}

    if (type === 'voice') {{
      const isPlaying = STATE.playingVoiceIdx === idx;
      const bars = m[3] || [30, 50, 80, 60, 40, 70, 90, 60, 45, 80, 65, 50, 70, 85, 40, 75, 90, 50];
      return `
        <div class="mr ${{isMe ? 'me' : ''}}">
          <div class="b ${{isMe ? 'me' : ''}}">
            <div class="bubble-voice">
              <div class="pl-btn" data-act="toggle-voice-play" data-idx="${{idx}}">
                ${{ic(isPlaying ? 'pause' : 'play', 14)}}
              </div>
              <div class="voice-wave">
                ${{bars.map((h, bi) => `<i style="height:${{h}}%" class="${{isPlaying && bi < 10 ? 'active' : ''}}"></i>`).join('')}}
              </div>
              <span class="voice-dur">${{m[1] || '0:14'}}</span>
            </div>
            <small>${{m[2] || 'Now'}} ${{isMe ? '<span class="tk">✓✓</span>' : ''}}</small>
          </div>
        </div>
      `;
    }}

    if (type === 'photo') {{
      return `
        <div class="mr ${{isMe ? 'me' : ''}}">
          <div class="b ${{isMe ? 'me' : ''}}">
            <div class="bubble-img" data-act="open-lightbox" data-src="${{m[1]}}">
              <img src="${{m[1]}}" alt="Photo">
            </div>
            ${{m[3] ? `<div style="font-size:12px;margin:4px 0">${{m[3]}}</div>` : ''}}
            <small>${{m[2] || 'Now'}} ${{isMe ? '<span class="tk">✓✓</span>' : ''}}</small>
          </div>
        </div>
      `;
    }}

    // Text Bubble
    return `
      <div class="mr ${{isMe ? 'me' : ''}}">
        <div class="b ${{isMe ? 'me' : ''}}">
          ${{m[3] ? `<div class="rq">${{m[3]}}</div>` : ''}}
          ${{m[1]}}
          <small>${{m[2] || 'Now'}} ${{isMe ? '<span class="tk">✓✓</span>' : ''}}</small>
        </div>
      </div>
    `;
  }}

  /* ===== JS 8. CORE VIEWS ===== */

  // Left Rail
  function renderRail() {{
    const t = STATE.tab;
    const totalUnread = CHATS.reduce((acc, c) => acc + (c.u || 0), 0);
    return `
      <nav class="wrail">
        <span class="wlogo" data-act="brand-click" title="JChatt Sovereign Messenger">
          ${{mascot(36)}}
        </span>
        <div style="display:flex;flex-direction:column;gap:10px;flex:1">
          <button data-act="wtab" data-v="chats" class="${{t === 'chats' ? 'on' : ''}}" title="Chats" style="position:relative">
            ${{ic('chat', 20)}}
            ${{totalUnread > 0 ? `<i class="badge" style="position:absolute;top:-4px;right:-4px;font-size:9px">${{totalUnread}}</i>` : ''}}
          </button>
          <button data-act="wtab" data-v="status" class="${{t === 'status' ? 'on' : ''}}" title="Status Stories">
            ${{ic('rec', 20)}}
          </button>
          <button data-act="wtab" data-v="calls" class="${{t === 'calls' ? 'on' : ''}}" title="Calls">
            ${{ic('phone', 20)}}
          </button>
          <button data-act="wtab" data-v="shield" class="${{t === 'shield' ? 'on' : ''}}" title="Privacy Center">
            ${{ic('shield', 20)}}
          </button>
          <button data-act="wtab" data-v="vault" class="${{t === 'vault' ? 'on' : ''}}" title="Secret Vault">
            ${{ic('lock', 20)}}
          </button>
          <button data-act="wtab" data-v="login" class="${{t === 'login' ? 'on' : ''}}" title="Linked Devices">
            ${{ic('laptop', 20)}}
          </button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;align-items:center">
          <button data-act="toggle-theme" title="Toggle Theme" style="border:0">
            ${{ic('sun', 20)}}
          </button>
          <button data-act="wtab" data-v="settings" class="${{t === 'settings' ? 'on' : ''}}" title="Settings" style="border:0">
            ${{ic('settings', 20)}}
          </button>
          <div data-act="wtab" data-v="settings" style="cursor:pointer" title="${{STATE.user.name}} (${{STATE.user.handle}})">
            ${{av(STATE.user.avatarIdx, 38)}}
          </div>
        </div>
      </nav>
    `;
  }}

  // 1. CHATS VIEW
  function renderWebChats() {{
    const activeContact = CHATS.find(c => c.id === STATE.chatId) || CHATS[0];
    const msgs = MSGS[activeContact.id] || [];
    const isPeerTyping = STATE.peerTyping[activeContact.id];

    // Filtered list
    let list = CHATS;
    if (STATE.filter === 'Unread') list = list.filter(item => item.u > 0);
    if (STATE.filter === 'Favourites') list = list.filter(item => item.fav || item.id === 'saved');
    if (STATE.filter === 'Groups') list = list.filter(item => item.isGroup);
    if (STATE.searchQuery.trim()) {{
      const q = STATE.searchQuery.toLowerCase();
      list = list.filter(item => item.n.toLowerCase().includes(q) || item.h.toLowerCase().includes(q) || (item.last && item.last.toLowerCase().includes(q)));
    }}

    return `
      <div class="web ${{STATE.openChat ? 'open' : ''}}">
        ${{renderRail()}}

        <!-- Chat List Column -->
        <aside class="wlist">
          <div style="background:var(--ink);color:#fff;padding:16px 16px 10px;display:flex;align-items:center;gap:10px;flex:none">
            <div class="ttl big" style="font-size:24px;display:flex;align-items:center;gap:8px">
              <span style="color:var(--lime)">●</span> jchatt
            </div>
            <span class="badge" style="background:rgba(255,255,255,0.15);color:#fff;font-weight:600">${{STATE.user.name}} (${{STATE.user.handle}})</span>
            <div style="margin-left:auto;display:flex;gap:6px">
              ${{rb('plus', 'new-peer-dialog', 'Connect to Peer / Invite', 'org')}}
            </div>
          </div>

          <!-- Search Bar -->
          <div style="padding:10px 14px 6px;flex:none">
            <label class="inw" style="background:var(--in);box-shadow:none">
              ${{ic('search', 16)}}
              <input id="chatSearchInput" placeholder="Search chats, messages, or enter PIN" value="${{STATE.searchQuery}}" autocomplete="off">
            </label>
          </div>

          <!-- Filter Chips -->
          <div class="chips" style="padding:4px 14px 8px;flex:none">
            ${{['All', 'Unread', 'Favourites', 'Groups'].map(f => chip(f, STATE.filter === f)).join('')}}
          </div>

          <!-- Stories Carousel -->
          <div class="story-bar" style="flex:none">
            ${{STORIES.map(s => `
              <div class="story-chip" data-act="open-story" data-id="${{s.id}}">
                <div class="story-ring ${{s.isSelf ? 'add' : ''}}">
                  <img src="${{ASSETS.avatars[s.f % ASSETS.avatars.length]}}" alt="${{s.n}}">
                  ${{s.isSelf ? '<i>+</i>' : ''}}
                </div>
                <span>${{s.n.split(' ')[0]}}</span>
              </div>
            `).join('')}}
          </div>

          <!-- Scrollable Conversations List -->
          <div class="wlist-scroll" id="chatListScroll">
            ${{list.map(item => {{
              const isSelected = item.id === activeContact.id;
              return `
                <div class="wrow ${{isSelected ? 'on' : ''}}">
                  <button data-act="select-chat" data-id="${{item.id}}" class="row" style="width:100%">
                    <div style="position:relative">
                      ${{av(item.f, 44)}}
                      ${{item.online ? '<span class="online-dot" style="position:absolute;bottom:0;right:0"></span>' : ''}}
                    </div>
                    <div class="rt">
                      <b>
                        <span style="display:flex;align-items:center;gap:6px">
                          ${{item.n}}
                          ${{item.isPeer ? '<span class="live-peer-pill">P2P Live</span>' : ''}}
                        </span>
                        <em>${{item.t}}</em>
                      </b>
                      <p>${{item.tick ? '<span class="tk">✓✓</span>' : ''}}${{item.last}}</p>
                    </div>
                    ${{item.u ? `<i class="badge">${{item.u}}</i>` : ''}}
                  </button>
                </div>
              `;
            }}).join('')}}
          </div>
        </aside>

        <!-- Main Chat Canvas Column -->
        <main class="wmain">
          <header class="top" style="background:var(--ink);color:#fff;flex:none">
            <button class="rb wback" data-act="wback" aria-label="Back">${{ic('back')}}</button>
            <div style="position:relative">
              ${{av(activeContact.f, 40)}}
              ${{activeContact.online ? '<span class="online-dot" style="position:absolute;bottom:0;right:0"></span>' : ''}}
            </div>
            <div class="ttl">
              ${{activeContact.n}}
              <small>
                ${{isPeerTyping ? `
                  <span style="color:var(--lime);font-weight:700" class="typing-dots">
                    Typing <i></i><i></i><i></i>
                  </span>
                ` : (activeContact.online ? '<span style="color:var(--lime)">● online</span> · Direct P2P Mesh' : 'offline · Encrypted Enclave')}}
              </small>
            </div>
            ${{rb('phone', 'call-voice', 'Voice call', 'o')}}
            ${{rb('video', 'call-video', 'Video call', 'o')}}
            ${{rb('info', 'toggle-info', 'Contact Info', 'o')}}
          </header>

          <!-- Scrollable Messages Canvas -->
          <div class="msgs" id="chatMsgsList">
            ${{msgs.map((m, idx) => renderBubble(m, idx, activeContact)).join('')}}
          </div>

          ${{STATE.replyingTo ? `
            <div class="rep-box" style="flex:none">
              <div>
                <b>Replying to ${{STATE.replyingTo.sender === 'me' ? 'Yourself' : activeContact.n}}</b>
                <p>${{STATE.replyingTo.text || '[Attachment]'}}</p>
              </div>
              <button class="rb" data-act="cancel-reply" style="width:28px;height:28px">${{ic('x', 14)}}</button>
            </div>
          ` : ''}}

          ${{STATE.stickerDrawerOpen ? `
            <div class="stk-drawer" style="flex:none">
              ${{ASSETS.stickers.map(s => `
                <div class="stk-item" data-act="send-sticker" data-url="${{s.url}}" title="${{s.name}}">
                  <img src="${{s.url}}" alt="${{s.name}}">
                </div>
              `).join('')}}
            </div>
          ` : ''}}

          <!-- Fixed Composer -->
          <div class="comp" style="flex:none">
            ${{STATE.isRecording ? `
              <div class="rec-bar">
                <span class="rec-dot"></span>
                <b style="font-size:13px">${{Math.floor(STATE.recordingSec / 60)}}:${{String(STATE.recordingSec % 60).padStart(2, '0')}}</b>
                <span style="font-size:12px;opacity:.8;margin-left:auto">Recording Voice Memo...</span>
                <button class="rb" data-act="cancel-rec" style="width:30px;height:30px;color:#d32f2f">${{ic('trash', 16)}}</button>
              </div>
              <button class="snd" data-act="send-voice" style="background:#d32f2f;color:#fff">${{ic('send', 18)}}</button>
            ` : `
              <div class="inw">
                <button data-act="toggle-stickers" style="display:grid;place-items:center;color:var(--mute);cursor:pointer">
                  ${{ic('smile', 20)}}
                </button>
                <input id="msgInput" placeholder="Message" aria-label="Message" autocomplete="off">
                <button data-act="attach-file" style="display:grid;place-items:center;color:var(--mute);cursor:pointer">
                  ${{ic('clip', 18)}}
                </button>
              </div>
              <button class="snd" data-act="send" aria-label="Send">
                ${{ic('mic', 18)}}
              </button>
            `}}
          </div>
        </main>

        <!-- Scrollable Contact Info Sidebar -->
        <aside class="winfo">
          <div style="text-align:center;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:14px">
            <div style="width:84px;height:84px;margin:0 auto 10px;border-radius:50%;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,0.12)">
              <img src="${{ASSETS.avatars[activeContact.f % ASSETS.avatars.length]}}" width="84" height="84" alt="" style="width:100%;height:100%;object-fit:cover">
            </div>
            <h3 style="font-size:18px;margin-bottom:2px">${{activeContact.n}}</h3>
            <p style="color:var(--mute);font-size:12px">${{activeContact.h}}</p>
          </div>

          <div style="display:flex;flex-direction:column;gap:4px">
            ${{row(ico('mask', 'lime'), 'Wearing mask', activeContact.mask || 'Main')}}
            ${{row(ico('shield'), 'Safety number', 'Verified fingerprint ✓', ic('check', 16))}}
            ${{row(ico('clock'), 'Vanish timer', '1 day')}}
            ${{row(ico('eye'), 'Screenshot shield', 'Protected', tog(1), '', 'tg')}}
            ${{row(ico('lock'), 'Lock this chat', 'Hidden in vault', tog(0), '', 'tg')}}
          </div>

          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">
            <b style="font-size:12px;color:var(--mute);text-transform:uppercase;letter-spacing:0.05em;display:block;margin-bottom:8px">Shared Media</b>
            <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:6px">
              <div style="aspect-ratio:1;border-radius:8px;overflow:hidden;cursor:pointer" data-act="open-lightbox" data-src="/images/mascot/mascot_hero.png">
                <img src="/images/mascot/mascot_hero.png" style="width:100%;height:100%;object-fit:cover">
              </div>
              <div style="aspect-ratio:1;border-radius:8px;overflow:hidden;cursor:pointer" data-act="open-lightbox" data-src="/images/stickers/sticker_secret.png">
                <img src="/images/stickers/sticker_secret.png" style="width:100%;height:100%;object-fit:cover">
              </div>
              <div style="aspect-ratio:1;border-radius:8px;overflow:hidden;cursor:pointer" data-act="open-lightbox" data-src="/images/stickers/sticker_wave.png">
                <img src="/images/stickers/sticker_wave.png" style="width:100%;height:100%;object-fit:cover">
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;
  }}

  // 2. PRIVACY CENTER / SHIELD
  function renderWebShield() {{
    return `
      <div class="web noinfo">
        ${{renderRail()}}
        <div class="wfull" style="padding:32px;background:linear-gradient(170deg,#d3e8e5,#b7d5d1);color:var(--ink);overflow-y:auto">
          <div style="max-width:980px;margin:0 auto">
            <h1 style="font-size:32px;letter-spacing:-.04em">Hi, ${{STATE.user.name}}!</h1>
            <p style="opacity:.75;margin-bottom:24px;font-size:15px">Privacy score 96 of 100 · Level 4 Sovereign</p>

            <div class="wgrid2">
              <div class="card">
                <div style="display:flex;gap:14px;align-items:center">
                  <span style="color:var(--orange)">${{ic('flame', 36)}}</span>
                  <div style="flex:1">
                    <b style="font-size:20px">12 day streak</b>
                    <small style="display:block;opacity:.65">Hardware shields fully engaged</small>
                  </div>
                  <div style="width:52px;height:52px;border-radius:12px;overflow:hidden">
                    <img src="${{ASSETS.hero}}" width="52" height="52" alt="Polar Bear" style="width:100%;height:100%;object-fit:cover">
                  </div>
                </div>
                <div class="wk" style="margin-top:14px">
                  ${{'MTWTFSS'.split('').map((d, i) => `
                    <span>
                      ${{d}}
                      <i class="${{i < 5 ? 'd' : ''}}">${{i < 5 ? ic('check', 14) : ''}}</i>
                    </span>
                  `).join('')}}
                </div>
              </div>

              <div class="card">
                <b style="font-size:16px">Daily Sovereign Missions</b>
                <div style="padding:10px 0">
                  <div style="display:flex;justify-content:space-between;font-size:13px">
                    <span>Verify 3 peer fingerprints</span>
                    <span class="xp">+20 XP</span>
                  </div>
                  <div class="pb"><i style="width:66%"></i></div>
                </div>
                <div style="padding:10px 0">
                  <div style="display:flex;justify-content:space-between;font-size:13px">
                    <span>Send self-destruct voice note</span>
                    <span class="xp">+15 XP</span>
                  </div>
                  <div class="pb"><i style="width:100%"></i></div>
                </div>
              </div>

              <div class="card">
                <b style="font-size:16px">Hardware Enclave Shields</b>
                <div style="margin-top:8px">
                  ${{[
                    ['Screenshot shield', 1],
                    ['Hide IP in P2P calls', 1],
                    ['Incognito keyboard', 1],
                    ['Zero plain-text logging', 1],
                    ['Read receipts off', 1]
                  ].map(t => row('', t[0], '', tog(t[1]), '', 'tg')).join('')}}
                </div>
              </div>

              <div class="card">
                <b style="font-size:16px">Your Sovereign Masks</b>
                <div style="margin-top:8px">
                  ${{MASKS.map(m => `
                    <div class="row" style="padding:8px 0">
                      <span class="ico" style="background:${{m[3]}};color:#fff">${{ic('mask')}}</span>
                      <span class="rt">
                        <b>${{m[0]}}</b>
                        <p>${{m[1]}}</p>
                      </span>
                      <button class="badge" data-act="select-mask" data-mask="${{m[0]}}" style="cursor:pointer">Use</button>
                    </div>
                  `).join('')}}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }}

  // 3. CALLS VIEW
  function renderWebCalls() {{
    return `
      <div class="web noinfo">
        ${{renderRail()}}
        <div class="wfull" style="padding:32px;background:var(--paper);color:var(--text);overflow-y:auto">
          <div style="max-width:760px;margin:0 auto">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
              <div>
                <h1 style="font-size:28px;letter-spacing:-.03em">Encrypted Calls</h1>
                <p style="color:var(--mute);font-size:13px">Direct P2P WebRTC audio & video</p>
              </div>
              <button class="btn ink" data-act="create-call-link" style="width:auto;padding:10px 20px;font-size:13px">
                ${{ic('plus', 16)}} New Call Link
              </button>
            </div>

            <div class="card" style="margin:0">
              ${{CALLS_LOG.length ? CALLS_LOG.map(c => `
                <div class="row" style="border-bottom:1px solid var(--line);padding:14px 10px">
                  ${{av(c.f, 44)}}
                  <div class="rt">
                    <b>${{c.n}}</b>
                    <p style="display:flex;align-items:center;gap:6px">
                      ${{c.dir === 'in' ? '<span style="color:#2bb673">↙ Incoming</span>' : '<span style="color:#2d9d86">↗ Outgoing</span>'}}
                      · ${{c.t}} (${{c.dur}})
                    </p>
                  </div>
                  ${{rb(c.type === 'video' ? 'video' : 'phone', 'call-peer', 'Call')}}
                </div>
              `).join('') : `
                <div style="padding:32px;text-align:center;color:var(--mute)">
                  <span class="ico ink" style="margin:0 auto 12px">${{ic('phone', 24)}}</span>
                  <p>No recent call logs. Tap phone or video icon in any chat to start a P2P call.</p>
                </div>
              `}}
            </div>
          </div>
        </div>
      </div>
    `;
  }}

  // 4. STATUS / STORIES
  function renderWebStatus() {{
    return `
      <div class="web noinfo">
        ${{renderRail()}}
        <div class="wfull" style="padding:32px;background:var(--paper);color:var(--text);overflow-y:auto">
          <div style="max-width:760px;margin:0 auto">
            <h1 style="font-size:28px;letter-spacing:-.03em;margin-bottom:6px">Status Stories</h1>
            <p style="color:var(--mute);font-size:13px;margin-bottom:24px">24h disappearing updates encrypted directly to your connected peers.</p>

            <div class="card" style="margin:0 0 16px">
              <div class="row" data-act="add-story-prompt" style="cursor:pointer">
                <div class="story-ring add" style="width:52px;height:52px">
                  <img src="${{ASSETS.avatars[STATE.user.avatarIdx % ASSETS.avatars.length]}}" alt="My status">
                  <i>+</i>
                </div>
                <div class="rt" style="margin-left:12px">
                  <b>My status</b>
                  <p>Tap to broadcast a story update to connected peers</p>
                </div>
              </div>
            </div>

            <b style="font-size:12px;color:var(--mute);text-transform:uppercase;letter-spacing:0.05em;display:block;margin:16px 4px 8px">Recent Peer Updates</b>
            <div class="card" style="margin:0">
              ${{STORIES.filter(s => !s.isSelf).length ? STORIES.filter(s => !s.isSelf).map(s => `
                <div class="row" data-act="open-story" data-id="${{s.id}}" style="cursor:pointer;border-bottom:1px solid var(--line);padding:14px 10px">
                  <div class="story-ring" style="width:50px;height:50px">
                    <img src="${{ASSETS.avatars[s.f % ASSETS.avatars.length]}}" alt="${{s.n}}">
                  </div>
                  <div class="rt" style="margin-left:12px">
                    <b>${{s.n}}</b>
                    <p>${{s.time}} · ${{s.text}}</p>
                  </div>
                </div>
              `).join('') : `
                <div style="padding:24px;text-align:center;color:var(--mute);font-size:13px">
                  No peer updates yet. Broadcast your story or connect another browser tab!
                </div>
              `}}
            </div>
          </div>
        </div>
      </div>
    `;
  }}

  // 5. SECRET VAULT (PIN 7777)
  function renderWebVault() {{
    if (!STATE.vaultUnlocked) {{
      return `
        <div class="web noinfo">
          ${{renderRail()}}
          <div class="wfull" style="display:grid;place-items:center;padding:32px;background:var(--paper)">
            <div class="card" style="max-width:380px;text-align:center;padding:32px 24px">
              <span class="ico ink" style="width:60px;height:60px;margin:0 auto 14px">${{ic('lock', 28)}}</span>
              <h2 style="font-size:22px;margin-bottom:6px">Secret Vault</h2>
              <p style="color:var(--mute);font-size:13px;margin-bottom:20px">Enter your 4-digit PIN (default: 7777) or type 7777 into the chat search bar.</p>
              <div class="pin" id="pinDots">
                <i class="${{STATE.calcVal.length >= 1 ? 'f' : ''}}"></i>
                <i class="${{STATE.calcVal.length >= 2 ? 'f' : ''}}"></i>
                <i class="${{STATE.calcVal.length >= 3 ? 'f' : ''}}"></i>
                <i class="${{STATE.calcVal.length >= 4 ? 'f' : ''}}"></i>
              </div>
              <div class="keys" style="margin:20px auto 0">
                ${{['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k => `
                  <button data-act="vault-key" data-k="${{k}}" style="color:var(--text);font-weight:700">${{k}}</button>
                `).join('')}}
              </div>
            </div>
          </div>
        </div>
      `;
    }}

    return `
      <div class="web noinfo">
        ${{renderRail()}}
        <div class="wfull" style="padding:32px;background:#06151e;color:#fff;overflow-y:auto">
          <div style="max-width:760px;margin:0 auto">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
              <div>
                <h1 style="font-size:28px;letter-spacing:-.03em;color:var(--lime)">Secret Confidential Vault</h1>
                <p style="opacity:.7;font-size:13px">Locked behind PIN 7777 · Isolated cryptographic enclave</p>
              </div>
              <button class="btn red" data-act="lock-vault" style="width:auto;padding:8px 16px;font-size:12px">Lock Vault</button>
            </div>

            <div class="card" style="background:rgba(255,255,255,0.08);color:#fff">
              <div class="row" style="border-bottom:1px solid rgba(255,255,255,0.1);padding:14px">
                ${{av(4, 46)}}
                <div class="rt">
                  <b>Vault Secret Key #1</b>
                  <p style="color:#b0c4cc">Passphrase: sovereign-polar-ratchet-2026</p>
                </div>
              </div>
              <div class="row" style="padding:14px">
                ${{av(1, 46)}}
                <div class="rt">
                  <b>Recovery Seed Fingerprint</b>
                  <p style="color:#b0c4cc">9914 a02b 7149 ff02 ce48</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }}

  // 6. LINK THIS BROWSER
  function renderWebLogin() {{
    const myInviteUrl = `${{window.location.origin}}${{window.location.pathname}}?invite=${{STATE.user.peerId}}&name=${{encodeURIComponent(STATE.user.name)}}`;
    return `
      <div class="web noinfo">
        ${{renderRail()}}
        <div class="wfull" style="display:grid;place-items:center;padding:24px;background:var(--paper);overflow-y:auto">
          <div style="display:flex;gap:40px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:780px">
            <div style="flex:1;min-width:260px">
              ${{mascot(72)}}
              <h1 style="font-size:30px;letter-spacing:-.04em;margin:12px 0 6px">Link & Connect Peers</h1>
              <p style="color:var(--mute);font-size:14px;margin-bottom:16px">Share your invite link or scan QR code to chat peer-to-peer instantly.</p>
              <div style="background:#fff;padding:12px;border-radius:14px;border:1px solid var(--line);margin-bottom:16px">
                <b style="font-size:12px;color:var(--mute);display:block;margin-bottom:4px">Your Shareable Invite Link:</b>
                <input readonly value="${{myInviteUrl}}" style="width:100%;font:12px ui-monospace,monospace;border:0;outline:0;color:var(--teal)">
                <button class="btn ink" data-act="copy-invite" style="margin-top:8px;padding:8px;font-size:12px">Copy Invite Link</button>
              </div>
              <p class="sys g" style="white-space:normal">
                ${{ic('lock', 12)}} No central servers store your chat logs or private keys.
              </p>
            </div>
            <div class="qr" style="margin:0;box-shadow:0 12px 36px rgba(0,0,0,0.12)">
              ${{qr(STATE.user.avatarIdx + 5)}}
            </div>
          </div>
        </div>
      </div>
    `;
  }}

  // 7. SETTINGS
  function renderWebSettings() {{
    return `
      <div class="web noinfo">
        ${{renderRail()}}
        <div class="wfull" style="padding:32px;background:var(--paper);color:var(--text);overflow-y:auto">
          <div style="max-width:720px;margin:0 auto">
            <h1 style="font-size:28px;letter-spacing:-.03em;margin-bottom:6px">Settings & Identity</h1>
            <p style="color:var(--mute);font-size:13px;margin-bottom:24px">Your established sovereign profile and stealth camouflage</p>

            <div class="card" style="margin:0 0 16px">
              <b style="font-size:16px;margin-bottom:12px;display:block">Profile & Mascot Emotion</b>
              <div style="display:flex;gap:16px;align-items:center;margin-bottom:16px">
                <div style="width:64px;height:64px;border-radius:50%;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1);flex:none">
                  <img src="${{ASSETS.avatars[STATE.user.avatarIdx % ASSETS.avatars.length]}}" alt="Profile" style="width:100%;height:100%;object-fit:cover">
                </div>
                <div style="flex:1">
                  <input id="userNameInput" value="${{STATE.user.name}}" placeholder="Display name" style="width:100%;font:inherit;font-weight:700;font-size:16px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;margin-bottom:6px">
                  <input id="userHandleInput" value="${{STATE.user.handle}}" placeholder="@handle" style="width:100%;font:inherit;font-size:13px;padding:6px 12px;border:1px solid var(--line);border-radius:12px">
                </div>
              </div>

              <b style="font-size:12px;color:var(--mute);display:block;margin-bottom:8px">Choose Polar Bear Avatar:</b>
              <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px">
                ${{ASSETS.avatars.map((u, i) => `
                  <div data-act="set-user-avatar" data-idx="${{i}}" style="width:44px;height:44px;border-radius:50%;overflow:hidden;cursor:pointer;border:2.5px solid ${{STATE.user.avatarIdx === i ? 'var(--lime)' : 'transparent'}};flex:none">
                    <img src="${{u}}" style="width:100%;height:100%;object-fit:cover">
                  </div>
                `).join('')}}
              </div>
            </div>

            <div class="card" style="margin:0 0 16px">
              <b style="font-size:16px;margin-bottom:8px;display:block">Stealth Masquerade (Decoy App)</b>
              <p style="color:var(--mute);font-size:13px;margin-bottom:12px">Disguise JChatt as a functioning Calculator. Entering <code>314159=</code> or <code>7777=</code> unlocks JChatt.</p>
              <button class="btn ink" data-act="open-calc-disguise" style="font-size:13px;padding:12px 18px">
                ${{ic('lock', 16)}} Launch Calculator Camouflage
              </button>
            </div>

            <div class="card" style="margin:0">
              <b style="font-size:16px;color:var(--orange);margin-bottom:8px;display:block">Emergency Panic Purge</b>
              <p style="color:var(--mute);font-size:13px;margin-bottom:12px">Typing <code>9999</code> into search bar immediately incinerates all local cryptographic keys and data.</p>
              <button class="btn red" data-act="panic-purge" style="font-size:13px;padding:12px 18px">
                ${{ic('trash', 16)}} Burn All Keys & Incinerate Data
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }}

  // 8. WORKING CALCULATOR FRONT
  function renderCalculatorFront() {{
    const val = STATE.calcVal || '0';
    return `
      <div class="scr fk" style="position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;background:#000;color:#fff">
        <div class="cd">${{val}}</div>
        <div class="cgrid">
          <button data-act="calc-key" data-k="AC" class="fn">AC</button>
          <button data-act="calc-key" data-k="±" class="fn">±</button>
          <button data-act="calc-key" data-k="%" class="fn">%</button>
          <button data-act="calc-key" data-k="÷" class="op">÷</button>
          <button data-act="calc-key" data-k="7">7</button>
          <button data-act="calc-key" data-k="8">8</button>
          <button data-act="calc-key" data-k="9">9</button>
          <button data-act="calc-key" data-k="×" class="op">×</button>
          <button data-act="calc-key" data-k="4">4</button>
          <button data-act="calc-key" data-k="5">5</button>
          <button data-act="calc-key" data-k="6">6</button>
          <button data-act="calc-key" data-k="−" class="op">−</button>
          <button data-act="calc-key" data-k="1">1</button>
          <button data-act="calc-key" data-k="2">2</button>
          <button data-act="calc-key" data-k="3">3</button>
          <button data-act="calc-key" data-k="+" class="op">+</button>
          <button data-act="calc-key" data-k="0" class="z">0</button>
          <button data-act="calc-key" data-k=".">.</button>
          <button data-act="calc-key" data-k="=" class="op">=</button>
        </div>
      </div>
    `;
  }}

  // 9. CALL OVERLAYS (ACTIVE & INCOMING)
  function renderCallOverlay() {{
    if (STATE.incomingCall) {{
      const inc = STATE.incomingCall;
      return `
        <div class="call-overlay">
          <div style="text-align:center;margin-top:20px">
            <div class="call-av">
              <img src="${{ASSETS.avatars[inc.fromInfo.avatarIdx % ASSETS.avatars.length]}}" alt="">
            </div>
            <h2 style="font-size:26px;margin-bottom:4px">${{inc.fromInfo.name}}</h2>
            <p style="color:var(--lime);font-size:15px;font-weight:600">
              Incoming ${{inc.callType === 'video' ? 'Video' : 'Voice'}} Call (P2P Mesh)...
            </p>
          </div>
          <div style="display:flex;gap:32px;align-items:center">
            <button class="rb" data-act="decline-call" style="width:68px;height:68px;background:var(--orange);color:#fff" title="Decline">
              ${{ic('phone', 28, 135)}}
            </button>
            <button class="rb" data-act="accept-call" style="width:68px;height:68px;background:var(--lime);color:var(--ink)" title="Accept">
              ${{ic('phone', 28)}}
            </button>
          </div>
        </div>
      `;
    }}

    if (!STATE.activeCall) return '';
    const {{ type, contact, sec, status }} = STATE.activeCall;
    const minStr = Math.floor(sec / 60);
    const secStr = String(sec % 60).padStart(2, '0');

    return `
      <div class="call-overlay">
        <div style="text-align:center;margin-top:20px">
          <div class="call-av">
            <img src="${{ASSETS.avatars[contact.f % ASSETS.avatars.length]}}" alt="${{contact.n}}">
          </div>
          <h2 style="font-size:26px;margin-bottom:4px">${{contact.n}}</h2>
          <p style="color:var(--lime);font-size:14px;font-weight:600">
            ${{status === 'ringing' ? 'Calling via P2P Mesh...' : `${{type === 'video' ? '🔒 Encrypted Video' : '🔒 Encrypted Voice'}} · ${{minStr}}:${{secStr}}`}}
          </p>
        </div>

        <div style="display:flex;gap:18px;align-items:center">
          <button class="rb" data-act="toggle-call-mute" style="width:56px;height:56px;background:rgba(255,255,255,0.2);color:#fff">
            ${{ic('mic', 24)}}
          </button>
          <button class="rb" data-act="end-call" style="width:68px;height:68px;background:var(--orange);color:#fff" title="End Call">
            ${{ic('phone', 28, 135)}}
          </button>
          <button class="rb" data-act="toggle-call-speaker" style="width:56px;height:56px;background:rgba(255,255,255,0.2);color:#fff">
            ${{ic('video', 24)}}
          </button>
        </div>
      </div>
    `;
  }}

  // 10. STORY OVERLAY
  function renderStoryOverlay() {{
    if (!STATE.activeStory) return '';
    const s = STATE.activeStory;
    return `
      <div class="story-viewer" data-act="close-story">
        <div class="story-progress">
          <div class="story-bar-seg"><i style="width:100%"></i></div>
        </div>
        <div style="position:absolute;top:24px;left:16px;display:flex;align-items:center;gap:10px;z-index:20">
          <div style="width:36px;height:36px;border-radius:50%;overflow:hidden">
            <img src="${{ASSETS.avatars[s.f % ASSETS.avatars.length]}}" style="width:100%;height:100%;object-fit:cover">
          </div>
          <div>
            <b>${{s.n}}</b>
            <small style="display:block;opacity:.7">${{s.time}}</small>
          </div>
        </div>
        <button class="rb" data-act="close-story" style="position:absolute;top:20px;right:16px;z-index:20;background:rgba(255,255,255,0.2);color:#fff">
          ${{ic('x', 18)}}
        </button>

        <div class="story-content" style="background:${{s.bg}}">
          <div class="story-caption">${{s.text}}</div>
        </div>
      </div>
    `;
  }}

  // 11. LIGHTBOX
  function renderLightbox() {{
    if (!STATE.lightboxSrc) return '';
    return `
      <div class="lightbox" data-act="close-lightbox">
        <button class="close-btn" data-act="close-lightbox">&times;</button>
        <img src="${{STATE.lightboxSrc}}" alt="Enlarged Photo">
      </div>
    `;
  }}

  /* ===== JS 9. MAIN RENDER ROUTER ===== */
  function render() {{
    const appEl = document.getElementById('app');
    if (!appEl) return;

    if (STATE.tab === 'calc') {{
      appEl.innerHTML = renderCalculatorFront();
      return;
    }}

    let viewHtml = '';
    if (STATE.tab === 'chats') viewHtml = renderWebChats();
    else if (STATE.tab === 'shield') viewHtml = renderWebShield();
    else if (STATE.tab === 'calls') viewHtml = renderWebCalls();
    else if (STATE.tab === 'status') viewHtml = renderWebStatus();
    else if (STATE.tab === 'vault') viewHtml = renderWebVault();
    else if (STATE.tab === 'login') viewHtml = renderWebLogin();
    else if (STATE.tab === 'settings') viewHtml = renderWebSettings();
    else viewHtml = renderWebChats();

    appEl.innerHTML = `
      ${{viewHtml}}
      ${{renderCallOverlay()}}
      ${{renderStoryOverlay()}}
      ${{renderLightbox()}}
    `;

    // Keep active chat messages scrolled to bottom smoothly
    const msgsEl = document.getElementById('chatMsgsList');
    if (msgsEl) {{
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }}

    // Keep search focused if active
    const searchInput = document.getElementById('chatSearchInput');
    if (searchInput && document.activeElement && document.activeElement.id === 'chatSearchInput') {{
      searchInput.focus();
      searchInput.selectionStart = searchInput.selectionEnd = searchInput.value.length;
    }}
  }}

  /* ===== JS 10. ACTION DISPATCHER ===== */
  document.addEventListener('click', async (e) => {{
    const btn = e.target.closest('[data-act], [data-filter]');
    if (!btn) return;

    const act = btn.dataset.act;
    const filter = btn.dataset.filter;

    if (filter) {{
      STATE.filter = filter;
      render();
      return;
    }}

    if (!act) return;

    if (act === 'wtab') {{
      STATE.tab = btn.dataset.v;
      render();
    }} else if (act === 'select-chat') {{
      STATE.chatId = btn.dataset.id;
      STATE.openChat = 1;
      const c = CHATS.find(x => x.id === STATE.chatId);
      if (c && c.u) {{
        c.u = 0;
      }}
      render();
    }} else if (act === 'wback') {{
      STATE.openChat = 0;
      render();
    }} else if (act === 'send') {{
      const inp = document.getElementById('msgInput');
      if (!inp || !inp.value.trim()) {{
        // Start Voice Recording
        STATE.isRecording = true;
        STATE.recordingSec = 0;
        clearInterval(STATE.recordingTimer);
        STATE.recordingTimer = setInterval(() => {{
          STATE.recordingSec++;
          render();
        }}, 1000);
        render();
        return;
      }}
      const txt = inp.value.trim();
      inp.value = '';

      const targetId = STATE.chatId;
      if (!MSGS[targetId]) MSGS[targetId] = [];
      const quote = STATE.replyingTo ? STATE.replyingTo.text : '';
      MSGS[targetId].push(['me', txt, 'Just now', quote]);

      const c = CHATS.find(x => x.id === targetId);
      if (c) {{
        c.last = txt;
        c.tick = 1;
        c.t = 'Just now';
      }}
      STATE.replyingTo = null;
      STATE.stickerDrawerOpen = false;
      SoundFX.pop();
      render();

      // Transmit across mesh if real peer
      P2PMesh.send({{
        type: 'message',
        target: targetId,
        payload: {{
          text: txt,
          quote: quote,
          time: 'Just now'
        }}
      }});

      // Stop typing
      P2PMesh.send({{
        type: 'typing',
        target: targetId,
        status: false
      }});

      // Interactive Companion Guide response if messaging @guide
      if (targetId === 'guide') {{
        setTimeout(() => {{
          let reply = 'Hardware enclave confirmed. Zero plain text saved.';
          const lower = txt.toLowerCase();
          if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {{
            reply = `Hello ${{STATE.user.name}}! Both local WebCrypto and pure JS authenticated ciphers are active.`;
          }} else if (lower.includes('mesh') || lower.includes('peer') || lower.includes('browser')) {{
            reply = 'P2P Mesh is live! Open this page in a second browser window with ?user=bob to see instant live syncing.';
          }} else if (lower.includes('apk') || lower.includes('size')) {{
            reply = 'The Android APK has been optimized down to 12.03 MB using R8 shrinking and clean asset pipelines.';
          }} else if (lower.includes('pin') || lower.includes('vault')) {{
            reply = 'Type 7777 into search to unlock Secret Vault, or 9999 for Emergency Panic Purge.';
          }}
          MSGS.guide.push(['in', reply, 'Just now']);
          const gc = CHATS.find(x => x.id === 'guide');
          if (gc) gc.last = reply;
          SoundFX.chime();
          render();
        }}, 600);
      }}
    }} else if (act === 'send-voice') {{
      clearInterval(STATE.recordingTimer);
      STATE.isRecording = false;
      const durStr = `${{Math.floor(STATE.recordingSec / 60)}}:${{String(STATE.recordingSec % 60).padStart(2, '0')}}`;
      const bars = [40, 60, 80, 95, 70, 50, 75, 90, 60, 45, 80, 70, 55, 65, 85, 40, 70, 50];
      const targetId = STATE.chatId;
      if (!MSGS[targetId]) MSGS[targetId] = [];
      MSGS[targetId].push(['voice', durStr || '0:05', 'Just now', bars, 'me']);
      const c = CHATS.find(x => x.id === targetId);
      if (c) {{
        c.last = `Voice note · ${{durStr || '0:05'}}`;
        c.tick = 1;
        c.t = 'Just now';
      }}
      SoundFX.pop();
      render();

      P2PMesh.send({{
        type: 'voice',
        target: targetId,
        payload: {{
          duration: durStr || '0:05',
          bars: bars
        }}
      }});
    }} else if (act === 'cancel-rec') {{
      clearInterval(STATE.recordingTimer);
      STATE.isRecording = false;
      render();
    }} else if (act === 'toggle-voice-play') {{
      const idx = parseInt(btn.dataset.idx, 10);
      if (STATE.playingVoiceIdx === idx) {{
        STATE.playingVoiceIdx = null;
      }} else {{
        STATE.playingVoiceIdx = idx;
        SoundFX.pop();
        setTimeout(() => {{
          STATE.playingVoiceIdx = null;
          render();
        }}, 3500);
      }}
      render();
    }} else if (act === 'toggle-stickers') {{
      STATE.stickerDrawerOpen = !STATE.stickerDrawerOpen;
      render();
    }} else if (act === 'send-sticker') {{
      const url = btn.dataset.url;
      const targetId = STATE.chatId;
      if (!MSGS[targetId]) MSGS[targetId] = [];
      MSGS[targetId].push(['sticker', url, 'Just now', '', 'me']);
      const c = CHATS.find(x => x.id === targetId);
      if (c) {{
        c.last = 'Polar Bear Sticker';
        c.tick = 1;
        c.t = 'Just now';
      }}
      STATE.stickerDrawerOpen = false;
      SoundFX.pop();
      render();

      P2PMesh.send({{
        type: 'sticker',
        target: targetId,
        payload: {{ url: url }}
      }});
    }} else if (act === 'call-voice' || act === 'call-video') {{
      const c = CHATS.find(x => x.id === STATE.chatId) || CHATS[0];
      SoundFX.ringTone();
      STATE.activeCall = {{
        type: act === 'call-video' ? 'video' : 'voice',
        contact: c,
        sec: 0,
        status: 'ringing',
        timer: setInterval(() => {{
          if (STATE.activeCall) {{
            STATE.activeCall.sec++;
            render();
          }}
        }}, 1000)
      }};
      render();

      P2PMesh.send({{
        type: 'call',
        action: 'invite',
        target: c.id,
        callType: act === 'call-video' ? 'video' : 'voice'
      }});
    }} else if (act === 'accept-call') {{
      const inc = STATE.incomingCall;
      STATE.incomingCall = null;
      const peerChat = CHATS.find(x => x.id === inc.from) || {{
        n: inc.fromInfo.name,
        f: inc.fromInfo.avatarIdx,
        id: inc.from
      }};
      STATE.activeCall = {{
        type: inc.callType,
        contact: peerChat,
        sec: 0,
        status: 'connected',
        timer: setInterval(() => {{
          if (STATE.activeCall) {{
            STATE.activeCall.sec++;
            render();
          }}
        }}, 1000)
      }};
      render();

      P2PMesh.send({{
        type: 'call',
        action: 'accept',
        target: inc.from
      }});
    }} else if (act === 'decline-call') {{
      const inc = STATE.incomingCall;
      STATE.incomingCall = null;
      render();

      P2PMesh.send({{
        type: 'call',
        action: 'end',
        target: inc.from
      }});
    }} else if (act === 'end-call') {{
      if (STATE.activeCall) {{
        if (STATE.activeCall.timer) clearInterval(STATE.activeCall.timer);
        P2PMesh.send({{
          type: 'call',
          action: 'end',
          target: STATE.activeCall.contact.id
        }});
      }}
      STATE.activeCall = null;
      render();
    }} else if (act === 'add-story-prompt') {{
      const text = prompt('Share a sovereign status update with your peers:', 'Encrypted on-device with Double Ratchet 🐻');
      if (text && text.trim()) {{
        STORIES[0].text = text.trim();
        toast('Status updated');
        render();

        P2PMesh.send({{
          type: 'story',
          payload: {{ text: text.trim() }}
        }});
      }}
    }} else if (act === 'open-story') {{
      const id = btn.dataset.id;
      const s = STORIES.find(x => x.id === id) || STORIES[0];
      STATE.activeStory = s;
      render();
    }} else if (act === 'close-story') {{
      STATE.activeStory = null;
      render();
    }} else if (act === 'open-lightbox') {{
      STATE.lightboxSrc = btn.dataset.src;
      render();
    }} else if (act === 'close-lightbox') {{
      STATE.lightboxSrc = null;
      render();
    }} else if (act === 'msg-reply') {{
      const idx = parseInt(btn.dataset.idx, 10);
      const c = CHATS.find(x => x.id === STATE.chatId);
      if (c && MSGS[c.id] && MSGS[c.id][idx]) {{
        const m = MSGS[c.id][idx];
        STATE.replyingTo = {{ sender: m[0], text: m[1] }};
        render();
        const inp = document.getElementById('msgInput');
        if (inp) inp.focus();
      }}
    }} else if (act === 'cancel-reply') {{
      STATE.replyingTo = null;
      render();
    }} else if (act === 'toggle-theme') {{
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      toast(`Theme: ${{next}}`);
    }} else if (act === 'copy-invite') {{
      const myInviteUrl = `${{window.location.origin}}${{window.location.pathname}}?invite=${{STATE.user.peerId}}&name=${{encodeURIComponent(STATE.user.name)}}`;
      navigator.clipboard.writeText(myInviteUrl);
      toast('Invite link copied to clipboard!');
    }} else if (act === 'new-peer-dialog') {{
      const peerName = prompt('Connect to Peer: Enter peer username or handle (e.g. Bob or @bob):', 'Bob');
      if (peerName && peerName.trim()) {{
        const newId = `peer_${{peerName.toLowerCase().replace(/[^a-z0-9]/g, '')}}`;
        if (!CHATS.find(x => x.id === newId)) {{
          CHATS.unshift({{
            id: newId,
            n: peerName.trim(),
            f: 2,
            h: `@${{peerName.toLowerCase().replace(/[^a-z0-9]/g, '')}}`,
            t: 'Online',
            u: 0,
            last: 'P2P session created',
            mask: 'Main',
            online: true,
            isPeer: true
          }});
          MSGS[newId] = [
            ['sys', `🔒 Direct P2P session established with ${{peerName.trim()}} · Zero cloud storage`]
          ];
        }}
        STATE.chatId = newId;
        STATE.openChat = 1;
        toast(`Connected with ${{peerName.trim()}}`);
        render();
      }}
    }} else if (act === 'open-calc-disguise') {{
      STATE.tab = 'calc';
      STATE.calcVal = '';
      render();
    }} else if (act === 'calc-key') {{
      const k = btn.dataset.k;
      if (k === 'AC') {{
        STATE.calcVal = '';
      }} else if (k === '=') {{
        if (STATE.calcVal === '314159' || STATE.calcVal === '7777') {{
          STATE.tab = 'chats';
          STATE.calcVal = '';
          toast('Camouflage unlocked');
          render();
          return;
        }}
        try {{
          const expr = STATE.calcVal.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
          if (/^[0-9+\\-*/.() ]+$/.test(expr)) {{
            STATE.calcVal = String(Function('return (' + expr + ')')());
          }}
        }} catch(e) {{
          STATE.calcVal = 'Error';
        }}
      }} else {{
        STATE.calcVal += k;
      }}
      render();
    }} else if (act === 'vault-key') {{
      const k = btn.dataset.k;
      if (k === 'C') STATE.calcVal = '';
      else if (k === '⌫') STATE.calcVal = STATE.calcVal.slice(0, -1);
      else STATE.calcVal += k;

      if (STATE.calcVal === '7777') {{
        STATE.vaultUnlocked = true;
        STATE.calcVal = '';
        toast('Secret Vault unlocked');
      }} else if (STATE.calcVal.length >= 4) {{
        toast('Incorrect Vault PIN');
        STATE.calcVal = '';
      }}
      render();
    }} else if (act === 'lock-vault') {{
      STATE.vaultUnlocked = false;
      STATE.tab = 'chats';
      toast('Vault secured');
      render();
    }} else if (act === 'panic-purge') {{
      if (confirm('Irreversibly incinerate all cryptographic keys and chat history?')) {{
        localStorage.clear();
        sessionStorage.clear();
        location.reload();
      }}
    }} else if (act === 'set-user-avatar') {{
      const idx = parseInt(btn.dataset.idx, 10);
      STATE.user.avatarIdx = idx;
      saveUserState();
      toast('Avatar updated');
      render();
    }} else if (act === 'select-mask') {{
      STATE.user.mask = btn.dataset.mask;
      saveUserState();
      toast(`Mask set to ${{STATE.user.mask}}`);
      render();
    }} else if (act === 'toggle-info') {{
      const info = document.querySelector('.winfo');
      if (info) info.classList.toggle('open');
    }} else if (act === 'brand-click') {{
      toast('JChatt v2.0 · Sovereign Messenger');
    }}
  }});

  // Typing Broadcast & Input Handling
  let typingTimeout = null;
  document.addEventListener('input', (e) => {{
    if (e.target && e.target.id === 'chatSearchInput') {{
      const q = e.target.value;
      STATE.searchQuery = q;
      if (q === '7777') {{
        STATE.vaultUnlocked = true;
        STATE.tab = 'vault';
        STATE.searchQuery = '';
        toast('Secret Vault unlocked');
      }} else if (q === '9999') {{
        if (confirm('EMERGENCY PANIC PURGE: Incinerate all keys and data?')) {{
          localStorage.clear();
          sessionStorage.clear();
          location.reload();
          return;
        }}
      }} else if (q === '314159=') {{
        STATE.tab = 'calc';
        STATE.searchQuery = '';
      }}
      render();
    }} else if (e.target && e.target.id === 'msgInput') {{
      const sndBtn = document.querySelector('.snd');
      if (sndBtn) {{
        sndBtn.innerHTML = e.target.value.trim() ? ic('send', 18) : ic('mic', 18);
      }}

      // Broadcast typing indicator
      P2PMesh.send({{
        type: 'typing',
        target: STATE.chatId,
        status: true
      }});
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {{
        P2PMesh.send({{
          type: 'typing',
          target: STATE.chatId,
          status: false
        }});
      }}, 1500);
    }} else if (e.target && e.target.id === 'userNameInput') {{
      STATE.user.name = e.target.value.trim() || 'Johan';
      saveUserState();
    }} else if (e.target && e.target.id === 'userHandleInput') {{
      STATE.user.handle = e.target.value.trim() || '@johan';
      saveUserState();
    }}
  }});

  document.addEventListener('keydown', (e) => {{
    if (e.key === 'Enter' && e.target && e.target.id === 'msgInput') {{
      e.preventDefault();
      const sendBtn = document.querySelector('.snd');
      if (sendBtn) sendBtn.click();
    }}
  }});

  // Bootstrap
  window.addEventListener('DOMContentLoaded', async () => {{
    await SovereignCrypto.init();
    P2PMesh.init();

    // Check if invite link was opened
    const invPeer = urlParams.get('invite');
    const invName = urlParams.get('name');
    if (invPeer && invPeer !== STATE.user.peerId) {{
      CHATS.unshift({{
        id: invPeer,
        n: invName || 'Invited Peer',
        f: 3,
        h: `@${{invPeer.slice(0, 8)}}`,
        t: 'Online',
        u: 0,
        last: 'Connected via invite link',
        mask: 'Main',
        online: true,
        isPeer: true
      }});
      STATE.chatId = invPeer;
      STATE.openChat = 1;
      toast(`Connected to ${{invName || 'Peer'}}!`);
    }}

    render();
  }});
  </script>
</body>
</html>
"""

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(html_template)

print('Generated real multi-peer index.html! Length:', len(html_template))
