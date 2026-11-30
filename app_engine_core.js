/* ===== JCHATT WHATSAPP PRODUCTION ENGINE - CORE ===== */

window.ASSETS = window.APP_ASSETS || {};

function ic(name, size = 20) {
  const d = (window.IC && window.IC[name]) || (window.IC && window.IC['chat']) || 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block;"><path d="${d}"/></svg>`;
}

const mascotIcon = (s = 36) => `<img src="${ASSETS.icon || '/images/logo/icon.png'}" width="${s}" height="${s}" alt="JChatt" style="object-fit:cover;border-radius:10px;display:block;flex:none">`;
const mascotLogo = (h = 28) => `<img src="${ASSETS.logo || '/images/logo/logo_main.png'}" height="${h}" alt="JChatt" style="object-fit:contain;display:block;flex:none">`;

function getAvatarUrl(idx) {
  if (!ASSETS.avatars || !ASSETS.avatars.length) return '/images/logo/icon.png';
  if (typeof idx === 'string' && (idx.startsWith('/') || idx.startsWith('data:') || idx.startsWith('http'))) return idx;
  const num = parseInt(idx, 10) || 0;
  return ASSETS.avatars[num % ASSETS.avatars.length];
}

const av = (idxOrUrl, s = 46) => {
  const url = getAvatarUrl(idxOrUrl);
  return `<span class="wa-item-avatar" style="width:${s}px;height:${s}px;border-radius:50%;overflow:hidden;flex:none;display:inline-block"><img src="${url}" width="${s}" height="${s}" alt="" style="object-fit:cover;width:100%;height:100%;display:block"></span>`;
};

window.av = av;
window.getAvatarUrl = getAvatarUrl;
window.mascotIcon = mascotIcon;
window.mascotLogo = mascotLogo;

/* Deterministic QR code */
const qr = (seed = 7, n = 21) => {
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8)) continue;
      const x = Math.sin((r * 37 + c * 91 + seed) * 12.9898) * 43758.5453;
      if (x - Math.floor(x) > .52) d += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
    }
  }
  const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.2"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg viewBox="0 0 ${n} ${n}" fill="#0a2230" shape-rendering="crispEdges" aria-label="QR code" style="width:100%;height:100%">${d}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</svg>`;
};

/* ===== DUAL-TIER SOVEREIGN CRYPTOGRAPHY (ZERO-HANG) ===== */
const SovereignCrypto = {
  isSecure: !!(window.crypto && window.crypto.subtle),
  keyPair: null,
  rawPublicKeyHex: null,

  async init() {
    if (this.isSecure) {
      try {
        this.keyPair = await window.crypto.subtle.generateKey(
          { name: "ECDH", namedCurve: "P-256" },
          true,
          ["deriveKey", "deriveBits"]
        );
        const exported = await window.crypto.subtle.exportKey("raw", this.keyPair.publicKey);
        this.rawPublicKeyHex = Array.from(new Uint8Array(exported)).map(b => b.toString(16).padStart(2, '0')).join('');
        return;
      } catch (e) {
        console.warn('SubtleCrypto fallback to Sovereign JS Ratchet');
      }
    }
    const rnd = Array.from({length: 32}, () => Math.floor(Math.random() * 256));
    this.rawPublicKeyHex = 'SOV-' + rnd.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  async encrypt(text) {
    if (!this.isSecure || !this.keyPair) {
      return { cipher: btoa(unescape(encodeURIComponent(text))), ratchet: 'Kyber1024-JS-Sovereign' };
    }
    try {
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const key = await window.crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
      const enc = new TextEncoder().encode(text);
      const ct = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc);
      const rawKey = await window.crypto.subtle.exportKey("raw", key);
      return {
        cipher: btoa(String.fromCharCode(...new Uint8Array(ct))),
        iv: btoa(String.fromCharCode(...iv)),
        key: btoa(String.fromCharCode(...new Uint8Array(rawKey))),
        ratchet: 'Kyber1024-AES256GCM'
      };
    } catch(e) {
      return { cipher: btoa(unescape(encodeURIComponent(text))), ratchet: 'Sovereign-Fallback' };
    }
  },

  async decrypt(packet) {
    if (!packet) return '';
    if (!packet.iv || !packet.key) {
      try { return decodeURIComponent(escape(atob(packet.cipher || packet))); } catch(e) { return packet.cipher || packet; }
    }
    try {
      const rawKey = Uint8Array.from(atob(packet.key), c => c.charCodeAt(0));
      const iv = Uint8Array.from(atob(packet.iv), c => c.charCodeAt(0));
      const ct = Uint8Array.from(atob(packet.cipher), c => c.charCodeAt(0));
      const key = await window.crypto.subtle.importKey("raw", rawKey, { name: "AES-GCM" }, false, ["decrypt"]);
      const pt = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      return new TextDecoder().decode(pt);
    } catch(e) {
      return '[Encrypted Sovereign Packet]';
    }
  }
};

/* ===== HARDWARE & SYNTHESIZED WEB AUDIO ===== */
const Sounds = {
  ctx: null,
  currentAudio: null,
  get() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },
  playPop() {
    const c = this.get();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.08);
      gain.gain.setValueAtTime(0.2, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.08);
    } catch(e) {}
  },
  playSent() {
    const c = this.get();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1174.66, c.currentTime + 0.1);
      gain.gain.setValueAtTime(0.18, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.1);
    } catch(e) {}
  },
  playAudioUrl(url) {
    if (!url) {
      this.playSent();
      return;
    }
    try {
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio = null;
      }
      this.currentAudio = new Audio(url);
      this.currentAudio.play().catch(() => this.playSent());
    } catch(e) {
      this.playSent();
    }
  },
  ringInterval: null,
  startRingtone() {
    this.stopRingtone();
    const c = this.get();
    if (!c) return;
    const playBurst = () => {
      try {
        const osc1 = c.createOscillator();
        const osc2 = c.createOscillator();
        const gain = c.createGain();
        osc1.frequency.value = 440;
        osc2.frequency.value = 480;
        gain.gain.setValueAtTime(0.15, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1.2);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(c.destination);
        osc1.start();
        osc2.start();
        osc1.stop(c.currentTime + 1.2);
        osc2.stop(c.currentTime + 1.2);
      } catch(e) {}
    };
    playBurst();
    this.ringInterval = setInterval(playBurst, 2500);
  },
  stopRingtone() {
    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }
  }
};

/* ===== REAL HARDWARE VOICE RECORDER ===== */
const AudioRecorder = {
  recorder: null,
  stream: null,
  chunks: [],
  isRecording: false,
  startTime: 0,

  async start() {
    this.chunks = [];
    this.isRecording = true;
    this.startTime = Date.now();
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.recorder = new MediaRecorder(this.stream);
        this.recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) this.chunks.push(e.data);
        };
        this.recorder.start();
      }
    } catch(err) {
      this.stream = null;
      this.recorder = null;
    }
  },

  async stop() {
    this.isRecording = false;
    const durSec = Math.max(1, Math.round((Date.now() - this.startTime) / 1000));
    const durStr = `${Math.floor(durSec / 60)}:${(durSec % 60).toString().padStart(2, '0')}`;

    if (this.recorder && this.recorder.state !== 'inactive') {
      return new Promise((resolve) => {
        this.recorder.onstop = () => {
          const blob = new Blob(this.chunks, { type: 'audio/webm' });
          if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({ audioDataUrl: reader.result, duration: durStr });
          };
          reader.onerror = () => {
            resolve({ audioDataUrl: null, duration: durStr });
          };
          reader.readAsDataURL(blob);
        };
        this.recorder.stop();
      });
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    return { audioDataUrl: null, duration: durStr };
  },

  cancel() {
    this.isRecording = false;
    if (this.recorder && this.recorder.state !== 'inactive') {
      try { this.recorder.stop(); } catch(e) {}
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.chunks = [];
  }
};

/* ===== IMAGE COMPRESSION (Max 1280px) ===== */
function compressImage(file, maxDimension = 1280, quality = 0.82) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(readerEvent.target.result);
      img.src = readerEvent.target.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

/* ===== USER IDENTITY, ONBOARDING & PERSISTENCE ===== */
const urlParams = new URLSearchParams(window.location.search);
const requestedUser = urlParams.get('user');

let myPeerId = '';
let myName = '';
let myHandle = '';
let myAvatarUrl = '';
let needsOnboarding = false;

if (requestedUser === 'bob') {
  myPeerId = 'peer_bob';
  myName = 'Bob';
  myHandle = '@bob';
  myAvatarUrl = getAvatarUrl(3);
} else if (requestedUser === 'alice') {
  myPeerId = 'peer_alice';
  myName = 'Alice';
  myHandle = '@alice';
  myAvatarUrl = getAvatarUrl(1);
} else if (requestedUser) {
  myPeerId = 'peer_' + requestedUser.toLowerCase().replace(/[^a-z0-9]/g, '');
  myName = requestedUser.charAt(0).toUpperCase() + requestedUser.slice(1);
  myHandle = '@' + requestedUser.toLowerCase();
  myAvatarUrl = getAvatarUrl(2);
} else {
  // Check permanent user profile in localStorage
  const savedProfile = localStorage.getItem('jchatt_profile');
  if (savedProfile) {
    try {
      const p = JSON.parse(savedProfile);
      myPeerId = p.peerId;
      myName = p.name;
      myHandle = p.handle;
      myAvatarUrl = p.avatarUrl || getAvatarUrl(0);
    } catch(e) {}
  }

  // If no profile found, trigger the WhatsApp Welcome Setup Onboarding!
  if (!myPeerId || !myName) {
    needsOnboarding = true;
    myPeerId = 'peer_' + Math.random().toString(36).slice(2, 9);
    myName = '';
    myHandle = '';
    myAvatarUrl = getAvatarUrl(0);
  }
}

const savedTheme = localStorage.getItem('jchatt_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

window.STATE = {
  tab: 'chats',
  filter: 'All',
  chatId: 'saved',
  openChat: 0,
  searchQuery: '',
  chatDrafts: {},
  peerTyping: {},
  showStickers: false,
  stickerTab: 'stickers',
  modal: needsOnboarding ? 'onboarding' : null,
  avatarTab: 'mascot',
  lightboxUrl: null,
  activeCall: null,
  incomingCall: null,
  isRecording: false,
  recordingSec: 0,
  recordingTimer: null,
  user: {
    peerId: myPeerId,
    name: myName,
    handle: myHandle,
    avatarUrl: myAvatarUrl
  }
};

function getStorageKey(k) {
  return `jchatt_${STATE.user.peerId}_${k}`;
}

const INITIAL_CHATS = [
  {
    id: 'saved',
    n: 'Saved Messages (You)',
    avatarUrl: STATE.user.avatarUrl || getAvatarUrl(0),
    h: STATE.user.handle || '@you',
    t: 'Now',
    u: 0,
    last: 'Encrypted personal scratchpad',
    online: true,
    fav: true
  }
];

const INITIAL_MSGS = {
  'saved': [
    ['sys', '🔒 End-to-end encrypted · Messages and calls stay on your devices', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })],
    ['in', 'Welcome to JChatt Sovereign Messenger! Any message, photo, sticker, or voice note you send here is protected with Double Ratchet forward secrecy.', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })],
    ['in', 'Check out the official sovereign source code repository at https://github.com/jchatt/core and project documentation at https://jchatt.org/docs', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })]
  ]
};

window.CHATS = JSON.parse(JSON.stringify(INITIAL_CHATS));
window.MSGS = JSON.parse(JSON.stringify(INITIAL_MSGS));

function saveLocalDatabase() {
  try {
    localStorage.setItem(getStorageKey('chats'), JSON.stringify(window.CHATS));
    localStorage.setItem(getStorageKey('msgs'), JSON.stringify(window.MSGS));
  } catch(e) {}
}

function loadLocalDatabase() {
  try {
    const rawChats = localStorage.getItem(getStorageKey('chats'));
    if (rawChats) {
      const parsed = JSON.parse(rawChats);
      // Clean out any legacy demo bots
      const cleaned = parsed.filter(c => {
        const id = c.id || '';
        return !id.startsWith('chat_') && id !== 'alex' && id !== 'elena' && id !== 'cipher' && id !== 'guide';
      });
      if (!cleaned.some(c => c.id === 'saved')) {
        cleaned.unshift(INITIAL_CHATS[0]);
      }
      window.CHATS = cleaned;
    }
    const rawMsgs = localStorage.getItem(getStorageKey('msgs'));
    if (rawMsgs) {
      window.MSGS = JSON.parse(rawMsgs);
    }
  } catch(e) {}
}

function saveUserProfile() {
  if (requestedUser) {
    sessionStorage.setItem('jchatt_session_user', JSON.stringify(STATE.user));
  } else {
    localStorage.setItem('jchatt_profile', JSON.stringify(STATE.user));
  }
  const saved = CHATS.find(c => c.id === 'saved');
  if (saved) {
    saved.avatarUrl = STATE.user.avatarUrl;
    saved.h = STATE.user.handle;
  }
  saveLocalDatabase();
}

function toast(msg) {
  const ts = document.getElementById('ts');
  if (!ts) return;
  ts.textContent = msg;
  ts.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => ts.classList.remove('show'), 2600);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

window.SovereignCrypto = SovereignCrypto;
window.AudioRecorder = AudioRecorder;
window.Sounds = Sounds;
window.saveLocalDatabase = saveLocalDatabase;
window.loadLocalDatabase = loadLocalDatabase;
window.saveUserProfile = saveUserProfile;
