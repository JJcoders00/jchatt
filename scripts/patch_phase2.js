const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('jchatt_web_v2/index.html');
let content = fs.readFileSync(targetPath, 'utf8');

// 1. chatRow
const chatRowRegex = /const chatRow = c => \{[\s\S]*?return `[\s\S]*?<\/div>`;\s*\};/;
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

if (chatRowRegex.test(content)) {
  content = content.replace(chatRowRegex, chatRowReplacement);
  console.log('✓ Replaced chatRow with regex');
} else {
  console.error('Failed to match chatRow');
}

// 2. create-id in renderOnboarding
const createIdRegex = /\/\/ Create Your Private ID\s*if \(step === 'create-id'\) \{[\s\S]*?\${btn\('Continue to Security Setup', 'goto-secure-device'\)\}\s*<\/div>\s*<\/div>\s*<\/div>\s*`;\s*\}/;
const createIdReplacement = `// Create Your Private ID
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

if (createIdRegex.test(content)) {
  content = content.replace(createIdRegex, createIdReplacement);
  console.log('✓ Replaced create-id with regex');
} else {
  console.error('Failed to match createId');
}

// 3. chatsTab body
const chatsTabRegex = /<div class="body">\s*\$\{row\(ico\('lock','lime'\),'Locked vault'[\s\S]*?<\/div>\s*<\/div>\s*`\s*:\s*`[\s\S]*?\${list\.slice\(1\)\.map\(chatRow\)\.join\(''\)\}\s*`\}\s*<\/div>/;
const chatsTabReplacement = `<div class="body" id="chatListBody">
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

if (chatsTabRegex.test(content)) {
  content = content.replace(chatsTabRegex, chatsTabReplacement);
  console.log('✓ Replaced chatsTab body with regex');
} else {
  console.error('Failed to match chatsTab');
}

// 4. initMesh
const initMeshRegex = /function initMesh\(\) \{[\s\S]*?if \(!IDENTITY\) return;[\s\S]*?MESH = new P2PMesh\([\s\S]*?playChime\(\);\s*saveDatabase\(\);\s*render\(\);\s*\}\s*\);/;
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

if (initMeshRegex.test(content)) {
  content = content.replace(initMeshRegex, initMeshReplacement);
  console.log('✓ Replaced initMesh with regex');
} else {
  console.error('Failed to match initMesh');
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Phase 2 complete! Final length:', content.length);
