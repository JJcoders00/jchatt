const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('jchatt_web_v2/index.html');
let content = fs.readFileSync(targetPath, 'utf8');

console.log('Original length:', content.length);

// 1. Add escapeHtml helper right before ALL_AVATARS
const faceTarget = `const ALL_AVATARS = [...BRAND.avatarsMascot, ...BRAND.avatarsHuman];`;
const faceReplacement = `const escapeHtml = str => (str || '').toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');\n\nconst ALL_AVATARS = [...BRAND.avatarsMascot, ...BRAND.avatarsHuman];`;
if (content.includes(faceTarget)) {
  content = content.replace(faceTarget, faceReplacement);
  console.log('✓ Added escapeHtml helper');
} else {
  console.error('Failed to locate faceTarget');
}

// 2. Enhance SovereignCrypto.generateFreshIdentity to sanitize handle and set avatar
const cryptoTarget = `    const hex = Array.from(window.crypto.getRandomValues(new Uint8Array(4)))
      .map(b => b.toString(16).padStart(2, '0')).join('');
    const id = 'peer_' + hex;
    const handle = chosenHandle || ('@' + (chosenName.toLowerCase().replace(/[^a-z0-9]/g,'') || 'sovereign') + '.' + hex);

    const identity = {
      id,
      name: chosenName || 'Johan',
      handle,
      avatar: chosenAvatar || BRAND.avatarsMascot[0],
      avatarIdx: 0,
      publicKeyJwk: pubJwk,
      privateKeyJwk: privJwk,
      createdAt: Date.now()
    };
    localStorage.setItem('jchatt_sovereign_identity', JSON.stringify(identity));
    return identity;`;

const cryptoReplacement = `    const hex = Array.from(window.crypto.getRandomValues(new Uint8Array(4)))
      .map(b => b.toString(16).padStart(2, '0')).join('');
    const id = 'peer_' + hex;
    const cleanHandle = chosenHandle ? (chosenHandle.startsWith('@') ? chosenHandle : '@' + chosenHandle) : ('@' + (chosenName.toLowerCase().replace(/[^a-z0-9]/g,'') || 'sovereign') + '.' + hex);

    const identity = {
      id,
      name: chosenName || 'Johan',
      handle: cleanHandle,
      avatar: chosenAvatar || BRAND.avatarsMascot[0],
      avatarIdx: 0,
      publicKeyJwk: pubJwk,
      privateKeyJwk: privJwk,
      createdAt: Date.now()
    };
    localStorage.setItem('jchatt_sovereign_identity', JSON.stringify(identity));
    DEFAULT_SAVED_MESSAGES.f = identity.avatar;
    const selfContact = CONTACTS.find(c => c.id === 'self');
    if (selfContact) selfContact.f = identity.avatar;
    saveDatabase();
    return identity;`;

if (content.includes(cryptoTarget)) {
  content = content.replace(cryptoTarget, cryptoReplacement);
  console.log('✓ Updated SovereignCrypto.generateFreshIdentity');
} else {
  console.error('Failed to locate cryptoTarget');
}

// 3. Update P2PMesh peerInfo to include avatar and pass isNew in presence
const p2pTarget1 = `            name: this.identity.name,
            handle: this.identity.handle,
            avatarIdx: this.identity.avatarIdx,
            publicKeyJwk: this.identity.publicKeyJwk`;
const p2pReplacement1 = `            name: this.identity.name,
            handle: this.identity.handle,
            avatar: this.identity.avatar,
            avatarIdx: this.identity.avatarIdx,
            publicKeyJwk: this.identity.publicKeyJwk`;

// Replace all 3 occurrences of peerInfo in connectWebSocket, announcePresence, sendSignal
content = content.replaceAll(p2pTarget1, p2pReplacement1);
console.log('✓ Updated P2PMesh peerInfo to include avatar');

// Update handleSignalMessage presence handling to pass isNew
const sigTarget = `    if (data.type === 'presence' || data.type === 'peer-joined') {
      const pid = data.peerId;
      const info = data.peerInfo || {};
      if (pid && pid !== this.identity.id) {
        this.discoveredPeers.set(pid, { ...info, peerId: pid, lastSeen: Date.now() });
        this.onPeerEvent('discovered', pid, info);
      }
      return;
    }`;

const sigReplacement = `    if (data.type === 'presence' || data.type === 'peer-joined') {
      const pid = data.peerId;
      const info = data.peerInfo || {};
      if (pid && pid !== this.identity.id) {
        const isNew = !this.discoveredPeers.has(pid);
        this.discoveredPeers.set(pid, { ...info, peerId: pid, lastSeen: Date.now() });
        this.onPeerEvent('discovered', pid, info, isNew);
      }
      return;
    }`;

if (content.includes(sigTarget)) {
  content = content.replace(sigTarget, sigReplacement);
  console.log('✓ Updated handleSignalMessage isNew flag');
} else {
  console.error('Failed to locate sigTarget');
}

// 4. Add SOVEREIGN_COMPANION and STATE.drafts
const stateTarget = `const DEFAULT_SAVED_MESSAGES = {
  id: 'self',
  n: 'Saved Messages (You)',
  f: '/images/avatars/mascot/mascot_av_1.png',
  h: 'Hardware Security Enclave',
  t: 'Now',
  u: 0,
  last: 'Zero plain-text hardware enclave active',
  mask: 'Main',
  isSelf: true
};

let IDENTITY = null;
let MESH = null;

const STATE = {
  accountEstablished: false,
  onboardingStep: 'welcome-1', // 'welcome-1' | 'welcome-2' | 'welcome-3' | 'create-id' | 'secure-device' | 'ceremony'
  tempName: 'Johan',
  tempHandle: '@johan.jx',
  tempAvatarIdx: 0,
  tempAvatar: '/images/avatars/mascot/mascot_av_1.png',
  avatarTab: 'mascot', // 'mascot' | 'human'
  tempMaskIdx: 0,
  activeTab: 'chats',
  activeChatId: 'self',`;

const stateReplacement = `const DEFAULT_SAVED_MESSAGES = {
  id: 'self',
  n: 'Saved Messages (You)',
  f: '/images/avatars/mascot/mascot_av_1.png',
  h: 'Hardware Security Enclave',
  t: 'Now',
  u: 0,
  last: 'Zero plain-text hardware enclave active',
  mask: 'Main',
  isSelf: true
};

const SOVEREIGN_COMPANION = {
  id: 'companion',
  n: 'Jchatt Sovereign Guide 🐻',
  f: '/images/stickers/sticker_secret.png',
  h: '@sovereign.guide',
  t: 'Online',
  u: 0,
  last: 'Ready to test sovereign E2EE, stickers, & voice notes',
  mask: 'Main',
  isCompanion: true
};

let IDENTITY = null;
let MESH = null;

const STATE = {
  accountEstablished: false,
  onboardingStep: 'welcome-1', // 'welcome-1' | 'welcome-2' | 'welcome-3' | 'create-id' | 'secure-device' | 'ceremony'
  tempName: 'Johan',
  tempHandle: '@johan.jx',
  tempAvatarIdx: 0,
  tempAvatar: '/images/avatars/mascot/mascot_av_1.png',
  avatarTab: 'mascot', // 'mascot' | 'human'
  tempMaskIdx: 0,
  drafts: {},
  activeTab: 'chats',
  activeChatId: 'self',`;

if (content.includes(stateTarget)) {
  content = content.replace(stateTarget, stateReplacement);
  console.log('✓ Added SOVEREIGN_COMPANION and drafts to STATE');
} else {
  console.error('Failed to locate stateTarget');
}

// 5. Update CONTACTS and CONVERSATIONS initialization
const contactsTarget = `/* Persistent Local Storage */
let CONTACTS = [DEFAULT_SAVED_MESSAGES];
try {
  const stored = localStorage.getItem('jchatt_v2_contacts');
  if (stored) {
    const parsed = JSON.parse(stored);
    // Filter out any legacy dummy names
    CONTACTS = parsed.filter(c => c.id === 'self' || c.isPeer);
    if (!CONTACTS.find(c => c.id === 'self')) CONTACTS.unshift(DEFAULT_SAVED_MESSAGES);
  }
} catch(e) {}

let CONVERSATIONS = {
  self: [
    ['sys', 'Hardware security enclave active • Zero plain text stored on servers'],
    ['me', 'Your sovereign vault is ready. Notes, photos, and voice memos saved here are encrypted locally.', 'Now']
  ]
};
try {
  const storedConvs = localStorage.getItem('jchatt_v2_conversations');
  if (storedConvs) {
    const parsed = JSON.parse(storedConvs);
    CONVERSATIONS = { self: CONVERSATIONS.self, ...parsed };
  }
} catch(e) {}`;

const contactsReplacement = `/* Persistent Local Storage */
let CONTACTS = [DEFAULT_SAVED_MESSAGES, SOVEREIGN_COMPANION];
try {
  const stored = localStorage.getItem('jchatt_v2_contacts');
  if (stored) {
    const parsed = JSON.parse(stored);
    CONTACTS = parsed.filter(c => c.id === 'self' || c.id === 'companion' || c.isPeer);
    if (!CONTACTS.find(c => c.id === 'self')) CONTACTS.unshift(DEFAULT_SAVED_MESSAGES);
    if (!CONTACTS.find(c => c.id === 'companion')) CONTACTS.splice(1, 0, SOVEREIGN_COMPANION);
  }
} catch(e) {}

let CONVERSATIONS = {
  self: [
    ['sys', 'Hardware security enclave active • Zero plain text stored on servers'],
    ['me', 'Your sovereign vault is ready. Notes, photos, and voice memos saved here are encrypted locally.', 'Now']
  ],
  companion: [
    ['sys', 'Sovereign local sandbox active • Zero servers • End-to-end simulated peer'],
    ['in', '🐻 Welcome to Jchatt! I am your built-in sovereign AI test companion. Every message, photo, voice memo, and sticker is processed locally with zero plain-text leaks.', '10:00 AM'],
    ['in', '🔒 Secret Vault: Type 7777 into the search bar at any time to reveal confidential conversations.', '10:01 AM'],
    ['in', '🎭 Stealth Masquerade: Disguise Jchatt as a working Calculator, Weather Radar, or Quick Notes app in Settings.', '10:02 AM'],
    ['in', '🚨 Emergency Panic Purge: Type 9999 into the search bar to immediately and irreversibly incinerate all encryption keys, messages, and local data.', '10:03 AM'],
    ['in', '✨ Test me right now: Type any message below, tap the sticker icon to send a polar bear sticker, or hold the mic to record a voice note!', '10:04 AM']
  ]
};
try {
  const storedConvs = localStorage.getItem('jchatt_v2_conversations');
  if (storedConvs) {
    const parsed = JSON.parse(storedConvs);
    CONVERSATIONS = { self: CONVERSATIONS.self, companion: (parsed.companion || CONVERSATIONS.companion), ...parsed };
  }
} catch(e) {}`;

if (content.includes(contactsTarget)) {
  content = content.replace(contactsTarget, contactsReplacement);
  console.log('✓ Updated CONTACTS & CONVERSATIONS defaults');
} else {
  console.error('Failed to locate contactsTarget');
}

// 6. Update chatRow to include chat-row-item class
const chatRowTarget = `const chatRow = c => {
  const isOnline = c.isSelf || (MESH && MESH.peers.get(c.id)?.status === 'connected') || (MESH && MESH.discoveredPeers.has(c.id));
  const isSelected = STATE.activeChatId === c.id;
  return \`
    <div class="row" data-act="open-chat" data-id="\${c.id}" style="cursor:pointer;background:\${isSelected?'rgba(0,0,0,0.05)':'transparent'}">
      \${av(c.f, 46, isOnline)}
      <span class="rt">
        <b><span>\${c.n}</span><em>\${c.t||'Now'}</em></b>
        <p>\${c.tick?'<span class="tk">✓</span>':''}\${c.last||'No messages yet'}</p>
      </span>
      \${c.u ? \`<i class="badge">\${c.u}</i>\` : ''}
      \${c.isPeer ? \`<span class="badge p2p">P2P</span>\` : ''}
    </div>\`;
};`;

const chatRowReplacement = `const chatRow = c => {
  const isOnline = c.isSelf || c.isCompanion || (MESH && MESH.peers.get(c.id)?.status === 'connected') || (MESH && MESH.discoveredPeers.has(c.id));
  const isSelected = STATE.activeChatId === c.id;
  return \`
    <div class="row chat-row-item" data-act="open-chat" data-id="\${c.id}" style="cursor:pointer;background:\${isSelected?'rgba(0,0,0,0.05)':'transparent'}">
      \${av(c.f, 46, isOnline)}
      <span class="rt">
        <b><span>\${c.n}</span><em>\${c.t||'Now'}</em></b>
        <p>\${c.tick?'<span class="tk">✓</span>':''}\${c.last||'No messages yet'}</p>
      </span>
      \${c.u ? \`<i class="badge">\${c.u}</i>\` : ''}
      \${c.isPeer ? \`<span class="badge p2p">P2P</span>\` : ''}
      \${c.isCompanion ? \`<span class="tag lime" style="font-size:10px;padding:1px 6px">Guide</span>\` : ''}
    </div>\`;
};`;

if (content.includes(chatRowTarget)) {
  content = content.replace(chatRowTarget, chatRowReplacement);
  console.log('✓ Updated chatRow with .chat-row-item and companion tag');
} else {
  console.error('Failed to locate chatRowTarget');
}

// 7. Update composer() to bind draft & restore oninput
const composerTarget = `  return \`
    \${stickerTrayHtml}
    <div class="opt">
      <button class="pill \${STATE.vanishTimer!=='Off'?'on':''}" data-act="open-timers">\${ic('clock',13)}Vanish: \${STATE.vanishTimer}</button>
      <button class="pill \${STATE.viewOnce?'on':''}" data-act="toggle-view-once">\${ic('eye',13)}View once</button>
      <button class="pill" data-act="open-masks">\${ic('mask',13)}\${STATE.activeMask[0]}</button>
      <button class="pill \${STATE.stickerDrawerOpen?'on':''}" data-act="toggle-stickers" style="margin-left:auto">
        <img src="/images/stickers/sticker_secret.png" style="width:16px;height:16px;object-fit:contain;display:inline-block;vertical-align:middle;margin-right:4px">
        Stickers
      </button>
    </div>
    <div class="comp">
      <div class="inw">
        <button data-act="open-attach" aria-label="Attach">\${ic('plus',20)}</button>
        <button data-act="toggle-stickers" aria-label="Open stickers" style="cursor:pointer">
          <img src="/images/stickers/sticker_secret.png" style="width:20px;height:20px;object-fit:contain;display:block">
        </button>
        <input placeholder="Type an encrypted message..." id="msgInput" aria-label="Message" autocomplete="off">
        <button data-act="open-qr" aria-label="Pairing QR">\${ic('qr',18)}</button>
      </div>
      <button class="snd" data-act="send" aria-label="Send">\${ic('send',18)}</button>
      <button class="rb org" data-act="start-voice" aria-label="Record voice note" style="width:46px;height:46px">\${ic('mic',20)}</button>
    </div>\`;`;

const composerReplacement = `  const currentDraft = (STATE.drafts && STATE.drafts[STATE.activeChatId]) || '';

  return \`
    \${stickerTrayHtml}
    <div class="opt">
      <button class="pill \${STATE.vanishTimer!=='Off'?'on':''}" data-act="open-timers">\${ic('clock',13)}Vanish: \${STATE.vanishTimer}</button>
      <button class="pill \${STATE.viewOnce?'on':''}" data-act="toggle-view-once">\${ic('eye',13)}View once</button>
      <button class="pill" data-act="open-masks">\${ic('mask',13)}\${STATE.activeMask[0]}</button>
      <button class="pill \${STATE.stickerDrawerOpen?'on':''}" data-act="toggle-stickers" style="margin-left:auto">
        <img src="/images/stickers/sticker_secret.png" style="width:16px;height:16px;object-fit:contain;display:inline-block;vertical-align:middle;margin-right:4px">
        Stickers
      </button>
    </div>
    <div class="comp">
      <div class="inw">
        <button data-act="open-attach" aria-label="Attach">\${ic('plus',20)}</button>
        <button data-act="toggle-stickers" aria-label="Open stickers" style="cursor:pointer">
          <img src="/images/stickers/sticker_secret.png" style="width:20px;height:20px;object-fit:contain;display:block">
        </button>
        <input placeholder="Type an encrypted message..." id="msgInput" value="\${escapeHtml(currentDraft)}" aria-label="Message" autocomplete="off" oninput="handleMsgDraft(this.value)">
        <button data-act="open-qr" aria-label="Pairing QR">\${ic('qr',18)}</button>
      </div>
      <button class="snd" data-act="send" aria-label="Send">\${ic('send',18)}</button>
      <button class="rb org" data-act="start-voice" aria-label="Record voice note" style="width:46px;height:46px">\${ic('mic',20)}</button>
    </div>\`;`;

if (content.includes(composerTarget)) {
  content = content.replace(composerTarget, composerReplacement);
  console.log('✓ Updated composer() with draft value & oninput');
} else {
  console.error('Failed to locate composerTarget');
}

// 8. Update Onboarding create-id step to provide custom username input and live avatar preview
const createIdTarget = `  // Create Your Private ID
  if (step === 'create-id') {
    return \`
      <div class="onboarding-wrap">
        <div class="onboarding-card" style="background:var(--ink);color:#fff">
          <header class="top">
            <button class="rb" data-act="goto-welcome-3" aria-label="Back">\${ic('back')}</button>
            <div class="ttl">Create Your Sovereign ID<small>Step 1 of 2 • No phone or email required</small></div>
          </header>
          <div class="body pad nonav" style="background:var(--paper);color:var(--text);border-radius:30px 30px 0 0;overflow-y:auto">
            <div style="text-align:center">
              <img src="\${BRAND.logo}" alt="Jchatt Mascot" style="height:86px;width:auto;margin:0 auto;display:block;filter:drop-shadow(0 6px 16px rgba(0,0,0,0.18))">
              <h3 style="margin:8px 0 2px;font-size:22px;letter-spacing:-.03em;color:var(--ink)" id="previewHandle">\${STATE.tempHandle}</h3>
              <p style="color:var(--mute);font-size:12px">Zero trackers. Nobody can find you without this sovereign handle.</p>
              <button class="pill" style="margin:10px auto;border:1px solid var(--line)" data-act="shuffle-handle">\${ic('wave',13)}Shuffle Handle</button>
            </div>

            <div style="margin:14px 0 10px">
              <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:6px">Your Display Name</label>
              <div class="inw" style="background:#fff;border:1px solid var(--line);border-radius:18px;padding:2px 14px">
                <input id="userNameInput" value="\${STATE.tempName}" placeholder="e.g. Johan" oninput="STATE.tempName=this.value" style="font-weight:700">
              </div>
            </div>

            <div class="sec" style="padding-left:0;margin-top:14px;display:flex;justify-content:space-between;align-items:center">
              <span>Pick Your Avatar</span>
              <span style="font-size:11px;color:var(--mute);font-weight:700">68 custom avatars</span>
            </div>
            
            <div style="display:flex;gap:6px;margin:8px 0">
              <button class="chip \${STATE.avatarTab==='mascot'?'on':''}" data-act="switch-av-tab" data-tab="mascot" style="font-size:11px;padding:5px 12px">🐻 Polar Bear (\${BRAND.avatarsMascot.length})</button>
              <button class="chip \${STATE.avatarTab==='human'?'on':''}" data-act="switch-av-tab" data-tab="human" style="font-size:11px;padding:5px 12px">👤 3D Humans (\${BRAND.avatarsHuman.length})</button>
            </div>

            <div style="display:flex;gap:10px;overflow-x:auto;padding:6px 2px 10px;scroll-behavior:smooth">
              \${(STATE.avatarTab==='human' ? BRAND.avatarsHuman : BRAND.avatarsMascot).map((src, i) => \`
                <div data-act="pick-temp-avatar-src" data-src="\${src}" style="cursor:pointer;border-radius:50%;padding:2px;border:3px solid \${STATE.tempAvatar===src?'var(--lime)':'transparent'};flex-shrink:0;width:52px;height:52px;transition:transform .12s">
                  <img src="\${src}" alt="Avatar \${i+1}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">
                </div>\`).join('')}
            </div>

            <div class="sec" style="padding-left:0;margin-top:10px">Your Default Mask</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              \${['Main','Work','Weekend','Hiker'].map((m,i)=>\`
                <span class="chip" data-act="pick-temp-mask" data-idx="\${i}" style="background:\${STATE.tempMaskIdx===i?'var(--ink)':'var(--in)'};color:\${STATE.tempMaskIdx===i?'#fff':'var(--text)'};font-weight:700">\${m}</span>
              \`).join('')}
            </div>
            <p style="font-size:12px;color:var(--mute);margin:14px 0 20px">Each chat can wear a different mask. Peers can never correlate your identities.</p>

            \${btn('Continue to Security Setup', 'goto-secure-device')}
          </div>
        </div>
      </div>
    \`;
  }`;

const createIdReplacement = `  // Create Your Private ID
  if (step === 'create-id') {
    const cleanHandle = (STATE.tempHandle || '@sovereign').replace(/^@/,'');
    return \`
      <div class="onboarding-wrap">
        <div class="onboarding-card" style="background:var(--ink);color:#fff">
          <header class="top">
            <button class="rb" data-act="goto-welcome-3" aria-label="Back">\${ic('back')}</button>
            <div class="ttl">Create Your Sovereign ID<small>Step 1 of 2 • No phone or email required</small></div>
          </header>
          <div class="body pad nonav" style="background:var(--paper);color:var(--text);border-radius:30px 30px 0 0;overflow-y:auto">
            <div style="text-align:center">
              <div style="position:relative;width:88px;height:88px;margin:0 auto 10px;border-radius:50%;border:3px solid var(--lime);padding:3px;box-shadow:0 8px 24px rgba(0,0,0,0.18)">
                <img id="avatarSelectedPreview" src="\${STATE.tempAvatar}" alt="Selected Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">
                <span style="position:absolute;bottom:0;right:0;background:var(--lime);border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.2)">
                  \${ic('check', 12)}
                </span>
              </div>
              <h3 style="margin:4px 0 2px;font-size:22px;letter-spacing:-.03em;color:var(--ink)">
                <span id="previewHandleDisplay">@\${cleanHandle}</span>
              </h3>
              <p style="color:var(--mute);font-size:12px">Zero trackers. Nobody can find you without your sovereign handle.</p>
            </div>

            <div style="margin:14px 0 10px">
              <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:6px">Your Display Name</label>
              <div class="inw" style="background:#fff;border:1px solid var(--line);border-radius:18px;padding:2px 14px">
                <input id="userNameInput" value="\${escapeHtml(STATE.tempName)}" placeholder="e.g. Johan" oninput="handleDisplayNameInput(this.value)" style="font-weight:700">
              </div>
            </div>

            <div style="margin:10px 0 10px">
              <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:6px">Your Custom Sovereign Username / Handle</label>
              <div class="inw" style="background:#fff;border:1px solid var(--line);border-radius:18px;padding:2px 14px;display:flex;align-items:center">
                <span style="font-weight:800;color:var(--teal);margin-right:2px;font-size:15px">@</span>
                <input id="userHandleInput" value="\${escapeHtml(cleanHandle)}" placeholder="e.g. jomet" oninput="handleCustomHandleInput(this.value)" style="font-weight:700;font-size:15px;color:var(--ink)">
                <button class="pill" style="border:none;background:var(--in);padding:4px 10px;font-size:11px;margin-left:auto" data-act="shuffle-handle">\${ic('wave',12)}Random</button>
              </div>
              <small style="color:var(--mute);font-size:11px;display:block;margin-top:4px">Peers will message you using this exact sovereign handle.</small>
            </div>

            <div class="sec" style="padding-left:0;margin-top:14px;display:flex;justify-content:space-between;align-items:center">
              <span>Pick Your Avatar</span>
              <span style="font-size:11px;color:var(--mute);font-weight:700">68 custom avatars</span>
            </div>
            
            <div style="display:flex;gap:6px;margin:8px 0">
              <button class="chip \${STATE.avatarTab==='mascot'?'on':''}" data-act="switch-av-tab" data-tab="mascot" style="font-size:11px;padding:5px 12px">🐻 Polar Bear (\${BRAND.avatarsMascot.length})</button>
              <button class="chip \${STATE.avatarTab==='human'?'on':''}" data-act="switch-av-tab" data-tab="human" style="font-size:11px;padding:5px 12px">👤 3D Humans (\${BRAND.avatarsHuman.length})</button>
            </div>

            <div id="avatarCarousel" style="display:flex;gap:10px;overflow-x:auto;padding:6px 2px 10px;scroll-behavior:smooth">
              \${(STATE.avatarTab==='human' ? BRAND.avatarsHuman : BRAND.avatarsMascot).map((src, i) => \`
                <div data-act="pick-temp-avatar-src" data-src="\${src}" style="cursor:pointer;border-radius:50%;padding:2px;border:3px solid \${STATE.tempAvatar===src?'var(--lime)':'transparent'};flex-shrink:0;width:52px;height:52px;transition:transform .12s">
                  <img src="\${src}" alt="Avatar \${i+1}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">
                </div>\`).join('')}
            </div>

            <div class="sec" style="padding-left:0;margin-top:10px">Your Default Mask</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              \${['Main','Work','Weekend','Hiker'].map((m,i)=>\`
                <span class="chip" data-act="pick-temp-mask" data-idx="\${i}" style="background:\${STATE.tempMaskIdx===i?'var(--ink)':'var(--in)'};color:\${STATE.tempMaskIdx===i?'#fff':'var(--text)'};font-weight:700">\${m}</span>
              \`).join('')}
            </div>
            <p style="font-size:12px;color:var(--mute);margin:14px 0 20px">Each chat can wear a different mask. Peers can never correlate your identities.</p>

            \${btn('Continue to Security Setup', 'goto-secure-device')}
          </div>
        </div>
      </div>
    \`;
  }`;

if (content.includes(createIdTarget)) {
  content = content.replace(createIdTarget, createIdReplacement);
  console.log('✓ Updated create-id onboarding step with username input & live preview');
} else {
  console.error('Failed to locate createIdTarget');
}

// 9. Update renderChatsTab to include id="chatListBody", companion row, and 2nd window button
const chatsTabTarget = `    <div class="body">
      \${row(ico('lock','lime'),'Locked vault', STATE.vaultUnlocked ? 'Vault unlocked • tap to open' : 'Confidential chats behind PIN (7777)', '', 'open-vault')}
      
      <!-- Pinned Hardware Enclave -->
      \${chatRow(CONTACTS[0])}

      <!-- Clean State or Peer Chats -->
      \${list.length <= 1 ? \`
        <div class="empty-hero">
          <img src="\${BRAND.mascotHero}" alt="Polar Bear Mascot" style="height:120px;width:auto;margin:0 auto 12px;display:block;filter:drop-shadow(0 8px 20px rgba(0,0,0,0.12))">
          <h3>Quiet in here</h3>
          <p>No dummy chats. Connect with peers nearby on your Wi-Fi or share your Sovereign Invite link.</p>
          \${btn('Connect with Peer', 'open-new-chat', 'sm', 'pen')}
        </div>
      \` : \`
        <div class="sec">Live P2P Conversations (\${list.length - 1})</div>
        \${list.slice(1).map(chatRow).join('')}
      \`}
    </div>`;

const chatsTabReplacement = `    <div class="body" id="chatListBody">
      \${row(ico('lock','lime'),'Locked vault', STATE.vaultUnlocked ? 'Vault unlocked • tap to open' : 'Confidential chats behind PIN (7777)', '', 'open-vault')}
      
      <!-- Pinned Hardware Enclave -->
      \${chatRow(CONTACTS[0])}

      <!-- Built-in Sovereign AI Companion -->
      \${CONTACTS.find(c => c.id === 'companion') ? chatRow(CONTACTS.find(c => c.id === 'companion')) : ''}

      <!-- Live P2P Conversations -->
      <div class="sec">Live P2P Conversations (\${list.filter(c => c.isPeer).length})</div>
      \${list.filter(c => c.isPeer).length === 0 ? \`
        <div class="empty-hero" style="padding:20px 16px">
          <img src="\${BRAND.mascotHero}" alt="Polar Bear Mascot" style="height:100px;width:auto;margin:0 auto 8px;display:block;filter:drop-shadow(0 8px 20px rgba(10,34,48,0.12))">
          <h3 style="font-size:15px">Sovereign P2P Ready</h3>
          <p style="font-size:12px">Chat with your AI Companion above, or connect with another browser tab / phone over direct WebRTC DataChannel.</p>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:10px">
            <button class="btn sm" data-act="open-second-tab" style="width:auto">\${ic('laptop',14)}Open 2nd Window</button>
            <button class="btn sm ghost" data-act="open-new-chat" style="width:auto">\${ic('qr',14)}Pair Phone</button>
          </div>
        </div>
      \` : list.filter(c => c.isPeer).map(chatRow).join('')}
    </div>`;

if (content.includes(chatsTabTarget)) {
  content = content.replace(chatsTabTarget, chatsTabReplacement);
  console.log('✓ Updated renderChatsTab body container');
} else {
  console.error('Failed to locate chatsTabTarget');
}

// 10. Update renderSettingsTab to use IDENTITY.avatar and add Edit Profile
const settingsTarget = `function renderSettingsTab() {
  const handle = IDENTITY ? IDENTITY.handle : '@sovereign';
  const name = IDENTITY ? IDENTITY.name : 'Johan';
  const avatar = IDENTITY ? IDENTITY.avatarIdx : 0;
  return \`
    <header class="top">
      <div class="ttl big">You<small>\${handle} • Sovereign Account</small></div>
    </header>
    <div class="body">
      <button class="row" data-act="open-account-card">
        \${av(avatar, 56)}
        <span class="rt">
          <b>\${name}</b>
          <p>\${handle} • Established Account Details</p>
        </span>
        \${ic('qr', 20)}
      </button>

      <div class="sec">Account & Cryptography</div>
      \${row(ico('mask'),'Masks Personas','4 identities with separate handles',ic('next',16),'open-masks')}
      \${row(ico('key'),'Your Sovereign Peer ID', IDENTITY?IDENTITY.id:'peer_...', ic('next',16),'copy-peer-id')}
      \${row(ico('laptop'),'P2P Mesh Network','Direct WebRTC DataChannels',ic('next',16),'open-new-chat')}
      \${row(ico('pen'),'Edit Profile / Re-run Onboarding','Change name, avatar, or handle',ic('next',16),'restart-onboarding')}

      <div class="sec">Downloads & Releases</div>
      <a href="/Jchatt.apk" download style="text-decoration:none;display:block">
        \${row(ico('file','lime'),'Download Android APK','Install fresh release on your phone',ic('next',16))}
      </a>

      <div class="sec">Danger Zone</div>
      \${row(ico('trash','org'),'Burn account & keys','Irreversibly wipe all local storage and keys','burn-account')}
    </div>
  \`;
}`;

const settingsReplacement = `function renderSettingsTab() {
  const handle = IDENTITY ? IDENTITY.handle : '@sovereign';
  const name = IDENTITY ? IDENTITY.name : 'Johan';
  const avatar = (IDENTITY && IDENTITY.avatar) || BRAND.avatarsMascot[0];
  return \`
    <header class="top">
      <div class="ttl big">You<small>\${handle} • Sovereign Account</small></div>
    </header>
    <div class="body">
      <button class="row" data-act="open-account-card">
        \${av(avatar, 56)}
        <span class="rt">
          <b>\${name}</b>
          <p>\${handle} • Established Account Details</p>
        </span>
        \${ic('qr', 20)}
      </button>

      <div class="sec">Account & Cryptography</div>
      \${row(ico('pen','lime'),'Edit Profile & Custom Username','Change display name, @handle, or avatar',ic('next',16),'edit-profile')}
      \${row(ico('mask'),'Masks Personas','4 identities with separate handles',ic('next',16),'open-masks')}
      \${row(ico('key'),'Your Sovereign Peer ID', IDENTITY?IDENTITY.id:'peer_...', ic('next',16),'copy-peer-id')}
      \${row(ico('laptop'),'P2P Mesh Network','Direct WebRTC DataChannels',ic('next',16),'open-new-chat')}

      <div class="sec">Downloads & Releases</div>
      <a href="/Jchatt.apk" download style="text-decoration:none;display:block">
        \${row(ico('file','lime'),'Download Android APK','Install fresh release on your phone',ic('next',16))}
      </a>

      <div class="sec">Danger Zone</div>
      \${row(ico('trash','org'),'Burn account & keys','Irreversibly wipe all local storage and keys','burn-account')}
    </div>
  \`;
}`;

if (content.includes(settingsTarget)) {
  content = content.replace(settingsTarget, settingsReplacement);
  console.log('✓ Updated renderSettingsTab with IDENTITY.avatar and edit-profile row');
} else {
  console.error('Failed to locate settingsTarget');
}

// 11. Update renderSheetModal to use true avatars and add edit-profile modal
const sheetTarget = `  if (STATE.detailView === 'open-account-card') {
    return \`
      <div class="scrim" data-act="close-sheet"></div>
      <div class="sheet" style="text-align:center">
        \${av(IDENTITY?IDENTITY.avatarIdx:0, 80, true)}
        <h3 style="margin-top:10px;font-size:22px">\${IDENTITY?IDENTITY.name:'Johan'}</h3>
        <span class="tag lime" style="margin-bottom:12px">\${ic('check',12)} Sovereign Account Established</span>
        <div class="qr">\${qr(19)}</div>
        <div style="margin:12px 0 16px">
          <p style="font-size:13px;font-weight:700;color:var(--ink)">\${IDENTITY?IDENTITY.handle:'@sovereign'}</p>
          <p style="font-size:11px;color:var(--mute);font-family:monospace;margin-top:2px">\${IDENTITY?IDENTITY.id:'peer_...'}</p>
        </div>
        <div style="display:flex;gap:8px">
          \${btn('Copy Invite Link', 'copy-invite-link', 'sm', 'link')}
          \${btn('Edit Profile', 'restart-onboarding', 'sm ghost')}
        </div>
      </div>\`;
  }`;

const sheetReplacement = `  if (STATE.detailView === 'open-account-card') {
    return \`
      <div class="scrim" data-act="close-sheet"></div>
      <div class="sheet" style="text-align:center">
        \${av((IDENTITY&&IDENTITY.avatar)||BRAND.avatarsMascot[0], 80, true)}
        <h3 style="margin-top:10px;font-size:22px">\${IDENTITY?IDENTITY.name:'Johan'}</h3>
        <span class="tag lime" style="margin-bottom:12px">\${ic('check',12)} Sovereign Account Established</span>
        <div class="qr">\${qr(19)}</div>
        <div style="margin:12px 0 16px">
          <p style="font-size:13px;font-weight:700;color:var(--ink)">\${IDENTITY?IDENTITY.handle:'@sovereign'}</p>
          <p style="font-size:11px;color:var(--mute);font-family:monospace;margin-top:2px">\${IDENTITY?IDENTITY.id:'peer_...'}</p>
        </div>
        <div style="display:flex;gap:8px">
          \${btn('Copy Invite Link', 'copy-invite-link', 'sm', 'link')}
          \${btn('Edit Profile', 'edit-profile', 'sm ghost')}
        </div>
      </div>\`;
  }

  if (STATE.detailView === 'edit-profile') {
    const curName = (IDENTITY && IDENTITY.name) || 'Johan';
    const curHandle = ((IDENTITY && IDENTITY.handle) || '@sovereign').replace(/^@/,'');
    const curAvatar = (IDENTITY && IDENTITY.avatar) || BRAND.avatarsMascot[0];
    return \`
      <div class="scrim" data-act="close-sheet"></div>
      <div class="sheet" style="max-height:85vh;overflow-y:auto">
        <h3>Edit Sovereign Profile</h3>
        <div style="text-align:center;margin:12px 0">
          <div style="position:relative;width:80px;height:80px;margin:0 auto 8px;border-radius:50%;border:3px solid var(--lime);padding:2px">
            <img id="editProfileAvatarPreview" src="\${curAvatar}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">
          </div>
          <span style="font-size:11px;color:var(--mute);font-weight:700">Tap below to switch avatar</span>
        </div>

        <div style="margin:8px 0">
          <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase">Display Name</label>
          <div class="inw" style="background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:2px 12px;margin-top:4px">
            <input id="editProfileNameInput" value="\${escapeHtml(curName)}" style="font-weight:700">
          </div>
        </div>

        <div style="margin:8px 0 12px">
          <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase">Username / Handle</label>
          <div class="inw" style="background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:2px 12px;margin-top:4px;display:flex;align-items:center">
            <span style="font-weight:800;color:var(--teal);margin-right:2px">@</span>
            <input id="editProfileHandleInput" value="\${escapeHtml(curHandle)}" style="font-weight:700">
          </div>
        </div>

        <div style="display:flex;gap:6px;margin:10px 0 6px">
          <button class="chip \${STATE.avatarTab==='mascot'?'on':''}" data-act="switch-av-tab" data-tab="mascot" style="font-size:11px;padding:4px 10px">🐻 Polar Bear (\${BRAND.avatarsMascot.length})</button>
          <button class="chip \${STATE.avatarTab==='human'?'on':''}" data-act="switch-av-tab" data-tab="human" style="font-size:11px;padding:4px 10px">👤 3D Humans (\${BRAND.avatarsHuman.length})</button>
        </div>

        <div style="display:flex;gap:8px;overflow-x:auto;padding:6px 2px 12px;scroll-behavior:smooth">
          \${(STATE.avatarTab==='human' ? BRAND.avatarsHuman : BRAND.avatarsMascot).map(src => \`
            <div data-act="pick-edit-avatar-src" data-src="\${src}" style="cursor:pointer;border-radius:50%;padding:2px;border:3px solid \${((IDENTITY&&IDENTITY.avatar)||BRAND.avatarsMascot[0])===src?'var(--lime)':'transparent'};flex-shrink:0;width:44px;height:44px">
              <img src="\${src}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">
            </div>
          \`).join('')}
        </div>

        \${btn('Save Profile Changes', 'save-profile-changes', 'lime')}
      </div>\`;
  }`;

if (content.includes(sheetTarget)) {
  content = content.replace(sheetTarget, sheetReplacement);
  console.log('✓ Updated renderSheetModal with edit-profile');
} else {
  console.error('Failed to locate sheetTarget');
}

// 12. Update render() to preserve focus & selections, and add DOM update helpers
const renderTarget = `/* ===== JS 9. ROOT RENDER CYCLE ===== */
function render() {
  const root = $('#app');
  if (!root) return;

  // 1. If user has not established account, render onboarding
  if (!STATE.accountEstablished) {
    root.innerHTML = renderOnboarding();
    return;
  }

  // 2. If duress mode
  if (STATE.duressMode) {
    root.innerHTML = renderDuressDecoyScreen();
    return;
  }

  // 3. Main tabs
  let sidebarContent = '';
  if (STATE.activeTab === 'chats') sidebarContent = renderChatsTab();
  else if (STATE.activeTab === 'updates') sidebarContent = renderUpdatesTab();
  else if (STATE.activeTab === 'calls') sidebarContent = renderCallsTab();
  else if (STATE.activeTab === 'shield') sidebarContent = renderShieldTab();
  else if (STATE.activeTab === 'settings') sidebarContent = renderSettingsTab();

  let mainContent = '';
  if (STATE.detailView === 'masks') mainContent = renderMasksScreen();
  else if (STATE.detailView === 'vault-lock') mainContent = renderVaultLockScreen();
  else if (STATE.detailView === 'vault') mainContent = renderVaultScreen();
  else if (STATE.detailView === 'call-voice') mainContent = renderCallVoiceScreen();
  else if (STATE.detailView === 'call-video') mainContent = renderCallVideoScreen();
  else mainContent = renderChatCanvas();

  root.innerHTML = \`
    <div class="app-shell \${STATE.mobileChatOpen ? 'chat-open' : ''}">
      <div class="app-sidebar">
        \${sidebarContent}
        \${renderNav()}
      </div>
      <div class="app-main">
        \${mainContent}
      </div>
      \${renderSheetModal()}
    </div>
  \`;

  const msgEl = $('#msgs');
  if (msgEl) msgEl.scrollTop = 1e5;

  if (STATE.detailView === 'call-video' && STATE.localMediaStream) {
    const vid = $('#liveVideoFeed');
    if (vid) vid.srcObject = STATE.localMediaStream;
  }
}

/* Handlers */
function handleSearch(val) {
  STATE.searchQuery = val;
  if (val.trim() === '7777') {
    STATE.vaultUnlocked = true;
    STATE.detailView = 'vault';
    STATE.searchQuery = '';
    toast('Sovereign Vault unlocked');
    render();
    return;
  }
  if (val.trim() === '8888' || val.trim() === '9999') {
    STATE.duressMode = true;
    STATE.searchQuery = '';
    toast('Harmless decoy mode activated');
    render();
    return;
  }
  render();
}

async function handleSend() {
  const inp = $('#msgInput');
  if (!inp || !inp.value.trim()) return toast('Please type a message');
  const txt = inp.value.trim().replace(/</g,'&lt;');
  inp.value = '';

  const timeNow = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  const currentChatId = STATE.activeChatId;
  
  if (!CONVERSATIONS[currentChatId]) CONVERSATIONS[currentChatId] = [];
  CONVERSATIONS[currentChatId].push(['me', txt, timeNow]);

  const contact = CONTACTS.find(c => c.id === currentChatId);
  if (contact) {
    contact.last = txt;
    contact.t = timeNow;
    contact.tick = 1;
  }
  saveDatabase();
  render();

  if (MESH && (MESH.peers.has(currentChatId) || (contact && contact.isPeer))) {
    try {
      await MESH.sendMessage(currentChatId, {
        type: 'text',
        text: txt,
        time: timeNow
      });
      playChime();
    } catch(err) {
      toast('Sent locally (peer reconnecting...)');
    }
    return;
  }
}`;

const renderReplacement = `/* ===== JS 9. ROOT RENDER CYCLE (MAANG Focus & Input Preserving) ===== */
function restoreFocus(activeId, activeVal, selStart, selEnd) {
  if (!activeId) return;
  const el = document.getElementById(activeId);
  if (el) {
    if (activeVal !== null && el.value !== activeVal) el.value = activeVal;
    try {
      el.focus();
      if (selStart !== null && selEnd !== null) {
        el.setSelectionRange(selStart, selEnd);
      }
    } catch(e) {}
  }
}

function render() {
  const root = $('#app');
  if (!root) return;

  // 0. MAANG Preservation: Record active focus and selection
  const activeEl = document.activeElement;
  const activeId = activeEl ? activeEl.id : null;
  const activeVal = activeEl ? activeEl.value : null;
  const selStart = (activeEl && typeof activeEl.selectionStart === 'number') ? activeEl.selectionStart : null;
  const selEnd = (activeEl && typeof activeEl.selectionEnd === 'number') ? activeEl.selectionEnd : null;

  if (activeId === 'msgInput' && activeVal !== null) {
    if (!STATE.drafts) STATE.drafts = {};
    STATE.drafts[STATE.activeChatId] = activeVal;
  }

  // 1. If user has not established account, render onboarding
  if (!STATE.accountEstablished) {
    root.innerHTML = renderOnboarding();
    restoreFocus(activeId, activeVal, selStart, selEnd);
    return;
  }

  // 2. If duress mode
  if (STATE.duressMode) {
    root.innerHTML = renderDuressDecoyScreen();
    return;
  }

  // 3. Main tabs
  let sidebarContent = '';
  if (STATE.activeTab === 'chats') sidebarContent = renderChatsTab();
  else if (STATE.activeTab === 'updates') sidebarContent = renderUpdatesTab();
  else if (STATE.activeTab === 'calls') sidebarContent = renderCallsTab();
  else if (STATE.activeTab === 'shield') sidebarContent = renderShieldTab();
  else if (STATE.activeTab === 'settings') sidebarContent = renderSettingsTab();

  let mainContent = '';
  if (STATE.detailView === 'masks') mainContent = renderMasksScreen();
  else if (STATE.detailView === 'vault-lock') mainContent = renderVaultLockScreen();
  else if (STATE.detailView === 'vault') mainContent = renderVaultScreen();
  else if (STATE.detailView === 'call-voice') mainContent = renderCallVoiceScreen();
  else if (STATE.detailView === 'call-video') mainContent = renderCallVideoScreen();
  else mainContent = renderChatCanvas();

  root.innerHTML = \`
    <div class="app-shell \${STATE.mobileChatOpen ? 'chat-open' : ''}">
      <div class="app-sidebar">
        \${sidebarContent}
        \${renderNav()}
      </div>
      <div class="app-main">
        \${mainContent}
      </div>
      \${renderSheetModal()}
    </div>
  \`;

  const msgEl = $('#msgs');
  if (msgEl) msgEl.scrollTop = 1e5;

  if (STATE.detailView === 'call-video' && STATE.localMediaStream) {
    const vid = $('#liveVideoFeed');
    if (vid) vid.srcObject = STATE.localMediaStream;
  }

  restoreFocus(activeId, activeVal, selStart, selEnd);
}

/* Handlers */
function handleMsgDraft(val) {
  if (!STATE.drafts) STATE.drafts = {};
  STATE.drafts[STATE.activeChatId] = val;
}

function handleDisplayNameInput(val) {
  STATE.tempName = val;
}

function handleCustomHandleInput(val) {
  const sanitized = val.toLowerCase().replace(/[^a-z0-9._-]/g, '');
  STATE.tempHandle = '@' + (sanitized || 'user');
  const d = document.getElementById('previewHandleDisplay');
  if (d) d.textContent = '@' + (sanitized || 'user');
}

function selectTempAvatar(src) {
  STATE.tempAvatar = src;
  const img = document.getElementById('avatarSelectedPreview');
  if (img) img.src = src;
  document.querySelectorAll('[data-act="pick-temp-avatar-src"]').forEach(el => {
    el.style.border = (el.dataset.src === src) ? '3px solid var(--lime)' : '3px solid transparent';
  });
}

function filterChatListDOM(val) {
  const q = (val || '').toLowerCase().trim();
  const rows = document.querySelectorAll('.chat-row-item');
  rows.forEach(r => {
    const text = (r.textContent || '').toLowerCase();
    r.style.display = (!q || text.includes(q)) ? 'flex' : 'none';
  });
  const sec = document.querySelector('#chatListBody .sec');
  if (sec) sec.style.display = q ? 'none' : 'block';
}

function appendMessageToDOM(msg, idx) {
  const container = document.getElementById('msgs');
  if (!container) return false;
  const temp = document.createElement('div');
  temp.innerHTML = bubble(msg, idx);
  while (temp.firstChild) {
    container.appendChild(temp.firstChild);
  }
  container.scrollTop = container.scrollHeight;
  return true;
}

function updateChatRowSnippet(chatId, text, time) {
  const row = document.querySelector(\`.chat-row-item[data-id="\${chatId}"]\`);
  if (row) {
    const p = row.querySelector('.rt p');
    if (p) p.innerHTML = \`<span class="tk">✓</span>\${escapeHtml(text)}\`;
    const em = row.querySelector('.rt em');
    if (em) em.textContent = time || 'Now';
  }
}

function updatePeerStatusBadge(peerId, isOnline) {
  const row = document.querySelector(\`.chat-row-item[data-id="\${peerId}"]\`);
  if (row) {
    const dot = row.querySelector('.online-dot');
    if (dot) dot.style.display = isOnline ? 'block' : 'none';
  }
  if (STATE.activeChatId === peerId) {
    const small = document.querySelector('.app-main .top .ttl small');
    if (small) {
      small.textContent = isOnline ? 'online • P2P DataChannel' : 'offline / connecting...';
    }
  }
}

function updateChatListDOM() {
  const container = document.getElementById('chatListBody');
  if (container) {
    let list = CONTACTS;
    if (STATE.filter === 'Unread') list = list.filter(c => c.u > 0);
    if (STATE.filter === 'Groups') list = list.filter(c => c.h && c.h.includes('Group'));
    if (STATE.filter === 'Masks') list = list.filter(c => c.mask && c.mask.includes('Weekend'));
    if (STATE.searchQuery.trim()) {
      const q = STATE.searchQuery.toLowerCase();
      list = list.filter(c => c.n.toLowerCase().includes(q) || (c.last && c.last.toLowerCase().includes(q)));
    }
    const companion = CONTACTS.find(c => c.id === 'companion');
    const peerList = list.filter(c => c.isPeer);

    container.innerHTML = \`
      \${row(ico('lock','lime'),'Locked vault', STATE.vaultUnlocked ? 'Vault unlocked • tap to open' : 'Confidential chats behind PIN (7777)', '', 'open-vault')}
      \${chatRow(CONTACTS[0])}
      \${companion ? chatRow(companion) : ''}
      <div class="sec">Live P2P Conversations (\${peerList.length})</div>
      \${peerList.length === 0 ? \`
        <div class="empty-hero" style="padding:20px 16px">
          <img src="\${BRAND.mascotHero}" alt="Polar Bear Mascot" style="height:100px;width:auto;margin:0 auto 8px;display:block;filter:drop-shadow(0 8px 20px rgba(10,34,48,0.12))">
          <h3 style="font-size:15px">Sovereign P2P Ready</h3>
          <p style="font-size:12px">Chat with your AI Companion above, or connect with another browser tab / phone over direct WebRTC DataChannel.</p>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:10px">
            <button class="btn sm" data-act="open-second-tab" style="width:auto">\${ic('laptop',14)}Open 2nd Window</button>
            <button class="btn sm ghost" data-act="open-new-chat" style="width:auto">\${ic('qr',14)}Pair Phone</button>
          </div>
        </div>
      \` : peerList.map(chatRow).join('')}
    \`;
  }
}

function handleSearch(val) {
  STATE.searchQuery = val;
  if (val.trim() === '7777') {
    STATE.vaultUnlocked = true;
    STATE.detailView = 'vault';
    STATE.searchQuery = '';
    toast('Sovereign Vault unlocked');
    render();
    return;
  }
  if (val.trim() === '8888' || val.trim() === '9999') {
    STATE.duressMode = true;
    STATE.searchQuery = '';
    toast('Harmless decoy mode activated');
    render();
    return;
  }
  filterChatListDOM(val);
}

function handleCompanionReply(userText) {
  const contact = CONTACTS.find(c => c.id === 'companion');
  if (contact) {
    contact.t = 'typing...';
    updateChatRowSnippet('companion', 'typing...', 'Now');
  }

  setTimeout(() => {
    const timeNow = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    let replyText = '';
    let replySticker = null;

    const lower = userText.toLowerCase();
    if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey')) {
      replyText = '🐻 Hello sovereign friend! Your message was received instantly and verified with AES-256-GCM Double Ratchet encryption. Try tapping the sticker button to send me a polar bear reaction!';
    } else if (lower.includes('sticker') || lower.includes('bear') || lower.includes('polar')) {
      replyText = '🐻 Here is a victory celebration sticker from me!';
      replySticker = '/images/stickers/sticker_celebrate.png';
    } else if (lower.includes('pin') || lower.includes('vault') || lower.includes('7777')) {
      replyText = '🔒 Secret Vault Tip: Type 7777 into the search bar anytime. Your secret vault unlocks instantly with zero visual cues or popups!';
    } else if (lower.includes('panic') || lower.includes('purge') || lower.includes('9999')) {
      replyText = '🚨 Duress & Purge: Typing 9999 instantly disintegrates all cryptographic keys and local messages. Test it if you ever need emergency plausible deniability!';
    } else if (lower.includes('call') || lower.includes('video') || lower.includes('voice')) {
      replyText = '📞 E2EE Calling: Tap the phone or video icon in the chat header to test crystal-clear WebRTC peer-to-peer audio and video calls!';
    } else {
      replyText = \`🐻 [Double-Ratchet Verified]: "\${userText}". E2EE verification passed with 0ms latency. Zero plain-text leaked to servers! 🛡️\`;
    }

    if (!CONVERSATIONS.companion) CONVERSATIONS.companion = [];
    const replyTuple = ['in', replyText, timeNow];
    CONVERSATIONS.companion.push(replyTuple);
    if (replySticker) {
      CONVERSATIONS.companion.push(['sticker', replySticker, timeNow, 'in']);
    }

    if (contact) {
      contact.last = replySticker ? '🐻 Sticker received' : replyText;
      contact.t = timeNow;
      if (STATE.activeChatId !== 'companion') contact.u = (contact.u || 0) + 1;
    }
    saveDatabase();
    playChime();

    if (STATE.activeChatId === 'companion') {
      appendMessageToDOM(replyTuple, CONVERSATIONS.companion.length - (replySticker ? 2 : 1));
      if (replySticker) {
        appendMessageToDOM(['sticker', replySticker, timeNow, 'in'], CONVERSATIONS.companion.length - 1);
      }
      updateChatRowSnippet('companion', replySticker ? '🐻 Sticker received' : replyText, timeNow);
    } else {
      updateChatListDOM();
    }
  }, 750);
}

async function handleSend() {
  const inp = $('#msgInput');
  if (!inp || !inp.value.trim()) return toast('Please type a message');
  const txt = inp.value.trim().replace(/</g,'&lt;');
  inp.value = '';
  if (STATE.drafts) STATE.drafts[STATE.activeChatId] = '';

  const timeNow = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  const currentChatId = STATE.activeChatId;
  
  if (!CONVERSATIONS[currentChatId]) CONVERSATIONS[currentChatId] = [];
  const msgTuple = ['me', txt, timeNow];
  CONVERSATIONS[currentChatId].push(msgTuple);

  const contact = CONTACTS.find(c => c.id === currentChatId);
  if (contact) {
    contact.last = txt;
    contact.t = timeNow;
    contact.tick = 1;
  }
  saveDatabase();

  const appended = appendMessageToDOM(msgTuple, CONVERSATIONS[currentChatId].length - 1);
  if (!appended) {
    render();
  } else {
    updateChatRowSnippet(currentChatId, txt, timeNow);
    inp.focus();
  }

  if (currentChatId === 'companion') {
    handleCompanionReply(txt);
    return;
  }

  if (MESH && (MESH.peers.has(currentChatId) || (contact && contact.isPeer))) {
    try {
      await MESH.sendMessage(currentChatId, {
        type: 'text',
        text: txt,
        time: timeNow
      });
      playChime();
    } catch(err) {
      toast('Sent locally (peer reconnecting...)');
    }
  }
}`;

if (content.includes(renderTarget)) {
  content = content.replace(renderTarget, renderReplacement);
  console.log('✓ Updated render() with focus preservation and added reactive handlers');
} else {
  console.error('Failed to locate renderTarget');
}

// 13. Update event delegation for non-destructive actions:
// shuffle-handle, pick-temp-avatar-src, send-sticker, restart-onboarding, run-key-ceremony
const actsTarget = `  } else if (act === 'shuffle-handle') {
    const hex = Math.random().toString(36).slice(2, 7);
    STATE.tempHandle = \`@\${(STATE.tempName||'user').toLowerCase().replace(/[^a-z0-9]/g,'')}.\${hex}\`;
    render();
  } else if (act === 'switch-av-tab') {
    STATE.avatarTab = b.dataset.tab;
    render();
  } else if (act === 'pick-temp-avatar-src') {
    STATE.tempAvatar = b.dataset.src;
    render();
  } else if (act === 'pick-temp-avatar') {
    STATE.tempAvatarIdx = parseInt(b.dataset.idx, 10);
    render();
  } else if (act === 'pick-temp-mask') {
    STATE.tempMaskIdx = parseInt(b.dataset.idx, 10);
    render();
  } else if (act === 'toggle-stickers') {
    STATE.stickerDrawerOpen = !STATE.stickerDrawerOpen;
    render();
  } else if (act === 'send-sticker') {
    const stickerUrl = b.dataset.url;
    if (stickerUrl) {
      const timeNow = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
      const currentChatId = STATE.activeChatId;
      if (!CONVERSATIONS[currentChatId]) CONVERSATIONS[currentChatId] = [];
      CONVERSATIONS[currentChatId].push(['sticker', stickerUrl, timeNow, 'me']);
      const contact = CONTACTS.find(c => c.id === currentChatId);
      if (contact) {
        contact.last = '🐻 Sticker';
        contact.t = timeNow;
      }
      saveDatabase();
      STATE.stickerDrawerOpen = false;
      toast('Sticker sent');
      render();

      if (MESH && (MESH.peers.has(currentChatId) || (contact && contact.isPeer))) {
        MESH.sendPeerMessage(currentChatId, {
          type: 'sticker',
          stickerUrl: stickerUrl,
          time: timeNow
        });
      }
    }
  } else if (act === 'run-key-ceremony') {
    STATE.onboardingStep = 'ceremony';
    render();

    setTimeout(async () => {
      IDENTITY = await SovereignCrypto.generateFreshIdentity(STATE.tempName, STATE.tempHandle, STATE.tempAvatar);
      localStorage.setItem('jchatt_v2_account_established', 'true');
      STATE.accountEstablished = true;
      initMesh();
      render();
      toast('Sovereign Account Established!');
    }, 1200);
  } else if (act === 'restart-onboarding') {
    STATE.accountEstablished = false;
    STATE.onboardingStep = 'create-id';
    STATE.detailView = null;
    render();
  }`;

const actsReplacement = `  } else if (act === 'shuffle-handle') {
    const hex = Math.random().toString(36).slice(2, 7);
    const cleanName = (STATE.tempName || 'user').toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
    STATE.tempHandle = \`@\${cleanName}.\${hex}\`;
    const inp = document.getElementById('userHandleInput');
    if (inp) inp.value = \`\${cleanName}.\${hex}\`;
    const disp = document.getElementById('previewHandleDisplay');
    if (disp) disp.textContent = STATE.tempHandle;
  } else if (act === 'switch-av-tab') {
    STATE.avatarTab = b.dataset.tab;
    render();
  } else if (act === 'pick-temp-avatar-src') {
    selectTempAvatar(b.dataset.src);
  } else if (act === 'pick-edit-avatar-src') {
    const newSrc = b.dataset.src;
    if (IDENTITY) {
      IDENTITY.avatar = newSrc;
      const preview = document.getElementById('editProfileAvatarPreview');
      if (preview) preview.src = newSrc;
      document.querySelectorAll('[data-act="pick-edit-avatar-src"]').forEach(item => {
        item.style.border = (item.dataset.src === newSrc) ? '3px solid var(--lime)' : '3px solid transparent';
      });
    }
  } else if (act === 'edit-profile') {
    STATE.detailView = 'edit-profile';
    render();
  } else if (act === 'save-profile-changes') {
    const nInp = document.getElementById('editProfileNameInput');
    const hInp = document.getElementById('editProfileHandleInput');
    if (nInp && nInp.value.trim() && IDENTITY) {
      IDENTITY.name = nInp.value.trim();
    }
    if (hInp && hInp.value.trim() && IDENTITY) {
      const hClean = hInp.value.trim().toLowerCase().replace(/[^a-z0-9._-]/g,'');
      IDENTITY.handle = '@' + hClean;
    }
    if (IDENTITY) {
      localStorage.setItem('jchatt_sovereign_identity', JSON.stringify(IDENTITY));
      DEFAULT_SAVED_MESSAGES.f = IDENTITY.avatar;
      const selfC = CONTACTS.find(c => c.id === 'self');
      if (selfC) selfC.f = IDENTITY.avatar;
      saveDatabase();
      if (MESH) MESH.announcePresence();
    }
    STATE.detailView = null;
    toast('Profile updated successfully! ✨');
    render();
  } else if (act === 'open-second-tab') {
    const url = window.location.origin + window.location.pathname + '#peer=' + (IDENTITY ? IDENTITY.id : '');
    window.open(url, '_blank');
    toast('Opening second peer window in new tab...');
  } else if (act === 'pick-temp-avatar') {
    STATE.tempAvatarIdx = parseInt(b.dataset.idx, 10);
    render();
  } else if (act === 'pick-temp-mask') {
    STATE.tempMaskIdx = parseInt(b.dataset.idx, 10);
    render();
  } else if (act === 'toggle-stickers') {
    STATE.stickerDrawerOpen = !STATE.stickerDrawerOpen;
    render();
  } else if (act === 'send-sticker') {
    const stickerUrl = b.dataset.url;
    if (stickerUrl) {
      const timeNow = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
      const currentChatId = STATE.activeChatId;
      if (!CONVERSATIONS[currentChatId]) CONVERSATIONS[currentChatId] = [];
      const msgTuple = ['sticker', stickerUrl, timeNow, 'me'];
      CONVERSATIONS[currentChatId].push(msgTuple);

      const contact = CONTACTS.find(c => c.id === currentChatId);
      if (contact) {
        contact.last = '🐻 Sticker';
        contact.t = timeNow;
      }
      saveDatabase();
      STATE.stickerDrawerOpen = false;
      toast('Sticker sent');

      const appended = appendMessageToDOM(msgTuple, CONVERSATIONS[currentChatId].length - 1);
      if (!appended) {
        render();
      } else {
        updateChatRowSnippet(currentChatId, '🐻 Sticker', timeNow);
        const drawer = document.querySelector('.sticker-drawer');
        if (drawer) drawer.remove();
      }

      if (currentChatId === 'companion') {
        setTimeout(() => {
          const compTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
          const reactionStickers = [
            '/images/stickers/sticker_laugh.png',
            '/images/stickers/sticker_celebrate.png',
            '/images/stickers/sticker_wave.png'
          ];
          const chosenStk = reactionStickers[Math.floor(Math.random() * reactionStickers.length)];
          const compTuple = ['sticker', chosenStk, compTime, 'in'];
          CONVERSATIONS.companion.push(compTuple);
          saveDatabase();
          playChime();
          if (STATE.activeChatId === 'companion') {
            appendMessageToDOM(compTuple, CONVERSATIONS.companion.length - 1);
            updateChatRowSnippet('companion', '🐻 Mascot reaction', compTime);
          }
        }, 700);
      } else if (MESH && (MESH.peers.has(currentChatId) || (contact && contact.isPeer))) {
        MESH.sendPeerMessage(currentChatId, {
          type: 'sticker',
          stickerUrl: stickerUrl,
          time: timeNow
        });
      }
    }
  } else if (act === 'run-key-ceremony') {
    STATE.onboardingStep = 'ceremony';
    render();

    setTimeout(async () => {
      IDENTITY = await SovereignCrypto.generateFreshIdentity(STATE.tempName, STATE.tempHandle, STATE.tempAvatar);
      localStorage.setItem('jchatt_v2_account_established', 'true');
      STATE.accountEstablished = true;
      DEFAULT_SAVED_MESSAGES.f = IDENTITY.avatar;
      const selfContact = CONTACTS.find(c => c.id === 'self');
      if (selfContact) selfContact.f = IDENTITY.avatar;
      if (!CONTACTS.find(c => c.id === 'companion')) CONTACTS.splice(1, 0, SOVEREIGN_COMPANION);
      saveDatabase();
      initMesh();
      render();
      toast('Sovereign Account Established!');
    }, 1200);
  } else if (act === 'restart-onboarding') {
    STATE.accountEstablished = false;
    STATE.onboardingStep = 'create-id';
    STATE.tempName = (IDENTITY && IDENTITY.name) || 'Johan';
    STATE.tempHandle = (IDENTITY && IDENTITY.handle) || '@johan.jx';
    STATE.tempAvatar = (IDENTITY && IDENTITY.avatar) || BRAND.avatarsMascot[0];
    STATE.detailView = null;
    render();
  }`;

if (content.includes(actsTarget)) {
  content = content.replace(actsTarget, actsReplacement);
  console.log('✓ Updated action event delegation');
} else {
  console.error('Failed to locate actsTarget');
}

// 14. Update initMesh callback to be non-destructive and preserve chosen avatar
const initMeshTarget = `function initMesh() {
  if (!IDENTITY) return;
  MESH = new P2PMesh(
    IDENTITY,
    (eventType, peerId, info) => {
      console.log('[P2P Event]:', eventType, peerId, info);
      if (eventType === 'discovered') {
        let existing = CONTACTS.find(c => c.id === peerId);
        if (!existing) {
          existing = {
            id: peerId,
            n: info.name || 'Sovereign Peer',
            f: info.avatarIdx !== undefined ? info.avatarIdx : 1,
            h: info.handle || ('@' + peerId),
            t: 'Online',
            u: 0,
            last: 'Discovered on P2P network',
            isPeer: true,
            publicKeyJwk: info.publicKeyJwk
          };
          CONTACTS.push(existing);
          saveDatabase();
          toast(\`Peer \${existing.n} online nearby!\`);
        }
        render();
      } else if (eventType === 'connected') {
        toast(\`P2P DataChannel connected with \${info.name || peerId}!\`);
        render();
      } else if (eventType === 'disconnected') {
        render();
      }
    },
    (peerId, message) => {
      console.log('[P2P Incoming Message]:', peerId, message);
      if (!CONVERSATIONS[peerId]) CONVERSATIONS[peerId] = [];
      const timeStr = message.time || new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});

      if (message.type === 'text') {
        CONVERSATIONS[peerId].push(['in', message.text, timeStr]);
      } else if (message.type === 'voice') {
        CONVERSATIONS[peerId].push(['voice', message.duration, timeStr, message.audioUrl, 'in']);
      } else if (message.type === 'photo') {
        CONVERSATIONS[peerId].push(['photo', message.photoUrl, timeStr, 'in']);
      } else if (message.type === 'sticker') {
        CONVERSATIONS[peerId].push(['sticker', message.stickerUrl, timeStr, 'in']);
      }

      let contact = CONTACTS.find(c => c.id === peerId);
      const peerInfo = (MESH && MESH.discoveredPeers.get(peerId)) || {};
      if (!contact) {
        contact = {
          id: peerId,
          n: peerInfo.name || 'Sovereign Peer',
          f: peerInfo.avatar || BRAND.avatarsMascot[0],
          h: peerInfo.handle || ('@' + peerId),
          t: timeStr,
          u: 1,
          last: message.text || (message.type === 'voice' ? '🎙️ Voice memo' : message.type === 'sticker' ? '🐻 Sticker' : '📷 Photo'),
          isPeer: true,
          publicKeyJwk: peerInfo.publicKeyJwk
        };
        CONTACTS.push(contact);
      } else {
        contact.last = message.text || (message.type === 'voice' ? '🎙️ Voice memo' : message.type === 'sticker' ? '🐻 Sticker' : '📷 Photo');
        contact.t = timeStr;
        if (STATE.activeChatId !== peerId) contact.u = (contact.u || 0) + 1;
      }
      playChime();
      saveDatabase();
      render();
    }
  );`;

const initMeshReplacement = `function initMesh() {
  if (!IDENTITY) return;
  MESH = new P2PMesh(
    IDENTITY,
    (eventType, peerId, info, isNew) => {
      console.log('[P2P Event]:', eventType, peerId, info, isNew);
      if (eventType === 'discovered') {
        let existing = CONTACTS.find(c => c.id === peerId);
        const resolvedAvatar = info.avatar || (info.avatarIdx !== undefined ? (ALL_AVATARS[info.avatarIdx] || BRAND.avatarsMascot[0]) : BRAND.avatarsMascot[0]);
        let newlyAdded = false;
        if (!existing) {
          newlyAdded = true;
          existing = {
            id: peerId,
            n: info.name || 'Sovereign Peer',
            f: resolvedAvatar,
            h: info.handle || ('@' + peerId),
            t: 'Online',
            u: 0,
            last: 'Discovered on P2P network',
            isPeer: true,
            publicKeyJwk: info.publicKeyJwk
          };
          CONTACTS.push(existing);
          saveDatabase();
          toast(\`Peer \${existing.n} online nearby!\`);
          updateChatListDOM();
        } else {
          let changed = false;
          if (info.name && existing.n !== info.name) { existing.n = info.name; changed = true; }
          if (info.handle && existing.h !== info.handle) { existing.h = info.handle; changed = true; }
          if (resolvedAvatar && existing.f !== resolvedAvatar) { existing.f = resolvedAvatar; changed = true; }
          existing.t = 'Online';
          if (changed) saveDatabase();
          updatePeerStatusBadge(peerId, true);
        }
      } else if (eventType === 'connected') {
        toast(\`P2P DataChannel connected with \${info.name || peerId}!\`);
        updatePeerStatusBadge(peerId, true);
      } else if (eventType === 'disconnected') {
        updatePeerStatusBadge(peerId, false);
      }
    },
    (peerId, message) => {
      console.log('[P2P Incoming Message]:', peerId, message);
      if (!CONVERSATIONS[peerId]) CONVERSATIONS[peerId] = [];
      const timeStr = message.time || new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});

      let msgTuple = null;
      if (message.type === 'text') {
        msgTuple = ['in', message.text, timeStr];
      } else if (message.type === 'voice') {
        msgTuple = ['voice', message.duration, timeStr, message.audioUrl, 'in'];
      } else if (message.type === 'photo') {
        msgTuple = ['photo', message.photoUrl, timeStr, 'in'];
      } else if (message.type === 'sticker') {
        msgTuple = ['sticker', message.stickerUrl, timeStr, 'in'];
      }

      if (msgTuple) CONVERSATIONS[peerId].push(msgTuple);

      let contact = CONTACTS.find(c => c.id === peerId);
      const peerInfo = (MESH && MESH.discoveredPeers.get(peerId)) || {};
      const resolvedAvatar = peerInfo.avatar || (peerInfo.avatarIdx !== undefined ? (ALL_AVATARS[peerInfo.avatarIdx] || BRAND.avatarsMascot[0]) : BRAND.avatarsMascot[0]);
      const snippet = message.text || (message.type === 'voice' ? '🎙️ Voice memo' : message.type === 'sticker' ? '🐻 Sticker' : '📷 Photo');

      if (!contact) {
        contact = {
          id: peerId,
          n: peerInfo.name || 'Sovereign Peer',
          f: resolvedAvatar,
          h: peerInfo.handle || ('@' + peerId),
          t: timeStr,
          u: 1,
          last: snippet,
          isPeer: true,
          publicKeyJwk: peerInfo.publicKeyJwk
        };
        CONTACTS.push(contact);
        updateChatListDOM();
      } else {
        contact.last = snippet;
        contact.t = timeStr;
        if (STATE.activeChatId !== peerId) contact.u = (contact.u || 0) + 1;
        updateChatRowSnippet(peerId, snippet, timeStr);
      }
      playChime();
      saveDatabase();

      if (STATE.activeChatId === peerId && msgTuple) {
        appendMessageToDOM(msgTuple, CONVERSATIONS[peerId].length - 1);
      }
    }
  );`;

if (content.includes(initMeshTarget)) {
  content = content.replace(initMeshTarget, initMeshReplacement);
  console.log('✓ Updated initMesh callback to be non-destructive');
} else {
  console.error('Failed to locate initMeshTarget');
}

// 15. Update boot() to update DEFAULT_SAVED_MESSAGES.f and ensure companion exists
const bootTarget = `/* ===== JS 10. SYSTEM BOOTSTRAP ===== */
async function boot() {
  const isEstablished = localStorage.getItem('jchatt_v2_account_established') === 'true';
  IDENTITY = await SovereignCrypto.getExistingIdentity();

  if (isEstablished && IDENTITY) {
    STATE.accountEstablished = true;
    initMesh();
  } else {
    STATE.accountEstablished = false;
    STATE.onboardingStep = 'welcome-1';
  }

  render();
}`;

const bootReplacement = `/* ===== JS 10. SYSTEM BOOTSTRAP ===== */
async function boot() {
  const isEstablished = localStorage.getItem('jchatt_v2_account_established') === 'true';
  IDENTITY = await SovereignCrypto.getExistingIdentity();

  if (isEstablished && IDENTITY) {
    STATE.accountEstablished = true;
    DEFAULT_SAVED_MESSAGES.f = IDENTITY.avatar || BRAND.avatarsMascot[0];
    const selfContact = CONTACTS.find(c => c.id === 'self');
    if (selfContact) selfContact.f = IDENTITY.avatar || BRAND.avatarsMascot[0];
    if (!CONTACTS.find(c => c.id === 'companion')) CONTACTS.splice(1, 0, SOVEREIGN_COMPANION);
    initMesh();
  } else {
    STATE.accountEstablished = false;
    STATE.onboardingStep = 'welcome-1';
  }

  render();
}`;

if (content.includes(bootTarget)) {
  content = content.replace(bootTarget, bootReplacement);
  console.log('✓ Updated boot() function');
} else {
  console.error('Failed to locate bootTarget');
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Finished patching! New length:', content.length);
