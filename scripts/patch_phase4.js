const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('jchatt_web_v2/index.html');
let content = fs.readFileSync(targetPath, 'utf8');

const settingsRegex = /function renderSettingsTab\(\) \{[\s\S]*?return `[\s\S]*?<\/header>[\s\S]*?<div class="body">[\s\S]*?<\/div>\s*`;\s*\}/;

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

if (settingsRegex.test(content)) {
  content = content.replace(settingsRegex, settingsReplacement);
  console.log('✓ Successfully replaced renderSettingsTab with regex');
} else {
  console.error('Failed to match settingsRegex');
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Phase 4 complete!');
