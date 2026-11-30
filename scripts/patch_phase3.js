const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('jchatt_web_v2/index.html');
let content = fs.readFileSync(targetPath, 'utf8');

// Replace renderChatsTab body block
const startMarker = '<div class="body">\n      ${row(ico(\'lock\',\'lime\'),\'Locked vault\'';
const endMarker = '    </div>\n\n    <button class="fab" data-act="open-new-chat"';

const sIdx = content.indexOf(startMarker);
const eIdx = content.indexOf(endMarker, sIdx);

if (sIdx !== -1 && eIdx !== -1) {
  const replacement = `<div class="body" id="chatListBody">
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

  content = content.slice(0, sIdx) + replacement + content.slice(eIdx + '    </div>'.length);
  console.log('✓ Successfully replaced renderChatsTab body');
} else {
  console.error('Failed to locate markers:', sIdx, eIdx);
}

// Ensure CONTACTS includes companion initially if not present
const contactsInitMarker = `let CONTACTS = [DEFAULT_SAVED_MESSAGES];`;
if (content.includes(contactsInitMarker)) {
  content = content.replace(contactsInitMarker, `let CONTACTS = [DEFAULT_SAVED_MESSAGES, SOVEREIGN_COMPANION];`);
  console.log('✓ Updated initial CONTACTS array to include SOVEREIGN_COMPANION');
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Phase 3 complete! Current length:', content.length);
