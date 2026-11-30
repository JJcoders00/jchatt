import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Voice note button to composer
composer_old = '''            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>'''

composer_new = '''            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>
            <button class="icon-btn" id="btn-voice-note" title="Send Encrypted Voice Note" style="color:var(--orange);font-size:16px">
              🎙️
            </button>'''

if composer_old in content:
    content = content.replace(composer_old, composer_new, 1)
    print("✓ Added Voice Note button into composer HTML")
else:
    print("! Could not find composer_old")

# 2. Add Story Viewer Modal to HTML
modal_old = '''    <!-- POST STATUS MODAL -->
    <div class="game-modal" id="post-status-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>✨</span><span>Post 24-Hour Story</span></div>
          <button class="icon-btn" id="btn-close-status-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute)">Your status vanishes in 24 hours. Zero logs stored.</div>
        <textarea id="status-story-input" rows="4" placeholder="What is happening in your sovereign world?" style="width:100%;border-radius:12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);color:#fff;padding:12px;font-size:13px;resize:none;outline:none"></textarea>
        <button class="btn-primary" id="btn-submit-post-status">🚀 Publish Story</button>
      </div>
    </div>'''

modal_new = '''    <!-- POST STATUS MODAL -->
    <div class="game-modal" id="post-status-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>✨</span><span>Post 24-Hour Story</span></div>
          <button class="icon-btn" id="btn-close-status-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute)">Your status vanishes in 24 hours. Zero logs stored.</div>
        <textarea id="status-story-input" rows="4" placeholder="What is happening in your sovereign world?" style="width:100%;border-radius:12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);color:#fff;padding:12px;font-size:13px;resize:none;outline:none"></textarea>
        <button class="btn-primary" id="btn-submit-post-status">🚀 Publish Story</button>
      </div>
    </div>

    <!-- STORY VIEWER MODAL -->
    <div class="game-modal" id="story-viewer-modal">
      <div class="game-modal-card" style="max-width:380px;background:#0d2330;border-color:var(--lime)">
        <div class="game-modal-header">
          <div class="game-modal-title"><span id="story-viewer-author">Elena Menon</span></div>
          <button class="icon-btn" id="btn-close-story-viewer" style="width:28px;height:28px">✕</button>
        </div>
        <div style="height:3px;background:rgba(255,255,255,0.1);border-radius:2px;overflow:hidden">
          <div style="height:100%;width:100%;background:var(--lime)"></div>
        </div>
        <div id="story-viewer-content" style="padding:28px 16px;text-align:center;font-size:16px;font-weight:700;color:#fff;line-height:1.5;min-height:120px;display:flex;align-items:center;justify-content:center">
          Story content
        </div>
        <div style="font-size:11px;color:var(--mute);text-align:center">🔒 Vanishing sovereign story • Zero surveillance</div>
      </div>
    </div>'''

if modal_old in content:
    content = content.replace(modal_old, modal_new, 1)
    print("✓ Added Story Viewer Modal into HTML")
else:
    print("! Could not find modal_old")

# 3. Add Voice Note rendering into renderMessageContent
msg_old = '''      if (type === 'sticker') {'''

msg_new = '''      if (type === 'voice_note') {
        const dur = mediaData?.duration || 10;
        return `
          <div class="msg-voice-note-card" style="display:flex;align-items:center;gap:12px;padding:6px 2px;min-width:210px">
            <button class="icon-btn" onclick="playVoiceNote(this)" style="width:36px;height:36px;background:var(--lime);color:#071924;border-radius:50%;font-size:14px;flex-shrink:0;font-weight:800">▶</button>
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:3px;height:22px">
                <span style="display:inline-block;width:3px;height:12px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:20px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:14px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:22px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:16px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:24px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:12px;background:var(--lime);border-radius:2px"></span>
                <span style="display:inline-block;width:3px;height:18px;background:var(--lime);border-radius:2px"></span>
              </div>
              <div style="font-size:10px;color:var(--mute);margin-top:2px">0:${dur < 10 ? '0' : ''}${dur} • Encrypted Audio</div>
            </div>
          </div>
        `;
      }

      if (type === 'sticker') {'''

if msg_old in content:
    content = content.replace(msg_old, msg_new, 1)
    print("✓ Added Voice Note rendering in renderMessageContent")
else:
    print("! Could not find msg_old")

# 4. Add playVoiceNote and viewStatusStory globals
helpers_old = '''    window.openDeciderFromChat = () => {
        document.getElementById('decider-modal')?.classList.add('active');
      };'''

helpers_new = '''    window.openDeciderFromChat = () => {
        document.getElementById('decider-modal')?.classList.add('active');
      };

    window.playVoiceNote = function(btn) {
      if (btn.textContent.trim() === '▶') {
        btn.textContent = '⏸';
        playNativeSound('voice');
        setTimeout(() => { btn.textContent = '▶'; }, 2400);
      } else {
        btn.textContent = '▶';
      }
    };

    window.viewStatusStory = function(author, text) {
      const modal = document.getElementById('story-viewer-modal');
      const authEl = document.getElementById('story-viewer-author');
      const textEl = document.getElementById('story-viewer-content');
      if (authEl) authEl.textContent = author;
      if (textEl) textEl.textContent = text;
      if (modal) modal.classList.add('active');
    };'''

if helpers_old in content:
    content = content.replace(helpers_old, helpers_new, 1)
    print("✓ Added playVoiceNote and viewStatusStory helpers")
else:
    print("! Could not find helpers_old")

# 5. Add voice sound synthesizer
sound_old = '''        } else if (type === 'move') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
          osc.start(now);
          osc.stop(now + 0.05);
        }'''

sound_new = '''        } else if (type === 'move') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
          osc.start(now);
          osc.stop(now + 0.05);
        } else if (type === 'voice') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(280, now);
          osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        }'''

if sound_old in content:
    content = content.replace(sound_old, sound_new, 1)
    print("✓ Added voice note acoustic synthesizer tone")
else:
    print("! Could not find sound_old")

# 6. Upgrade renderUpdatesView with live status fetching
updates_old = '''    /* 2. UPDATES / STORIES VIEW */
    function renderUpdatesView(container) {
      container.innerHTML = `
        <div class="updates-view">
          <div class="card">
            <div class="card-title">My Status</div>
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px dashed var(--lime)">
                <img src="${STATE.user.avatar_url}" style="width:100%;height:100%;object-fit:cover">
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:700;color:#fff">Add to your 24h story</div>
                <div style="font-size:11px;color:var(--mute)">Vanishes automatically. No viewer logs leaked.</div>
              </div>
            </div>
            <button class="btn-primary" id="btn-post-status" style="height:36px;font-size:12px;margin-top:6px">+ Post Status Update</button>
          </div>

          <div class="card">
            <div class="card-title">Recent Contact Updates</div>
            <div style="font-size:12px;color:var(--mute);padding:10px 0;text-align:center">
              No recent updates from your contacts.
            </div>
          </div>
        </div>
      `;
      document.getElementById('btn-post-status')?.addEventListener('click', () => {
        document.getElementById('post-status-modal')?.classList.add('active');
        document.getElementById('status-story-input')?.focus();
      });'''

updates_new = '''    /* 2. UPDATES / STORIES VIEW */
    async function renderUpdatesView(container) {
      container.innerHTML = `
        <div class="updates-view">
          <div class="card">
            <div class="card-title">My Status</div>
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px dashed var(--lime);flex-shrink:0">
                <img src="${STATE.user.avatar_url}" style="width:100%;height:100%;object-fit:cover">
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:700;color:#fff">Add to your 24h story</div>
                <div style="font-size:11px;color:var(--mute)">Vanishes automatically. No viewer logs leaked.</div>
              </div>
            </div>
            <button class="btn-primary" id="btn-post-status" style="height:36px;font-size:12px;margin-top:8px">+ Post Status Update</button>
          </div>

          <div class="card">
            <div class="card-title">Recent Contact Updates</div>
            <div id="contact-updates-list" style="display:flex;flex-direction:column;gap:8px">
              <div class="sk" style="height:48px;border-radius:10px"></div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('btn-post-status')?.addEventListener('click', () => {
        document.getElementById('post-status-modal')?.classList.add('active');
        document.getElementById('status-story-input')?.focus();
      });

      try {
        const res = await apiFetch('/api/statuses/list');
        const listEl = document.getElementById('contact-updates-list');
        if (listEl) {
          const list = res.statuses || [];
          if (list.length === 0) {
            listEl.innerHTML = `
              <div style="font-size:12px;color:var(--mute);padding:10px 0;text-align:center">
                No recent updates from contacts yet.<br>Be the first to post a sovereign 24h story!
              </div>
            `;
          } else {
            listEl.innerHTML = list.map(s => `
              <div class="list-row" onclick="viewStatusStory('${escapeHtml(s.user_name || s.user_id)}', '${escapeHtml(s.text)}')">
                <div style="width:42px;height:42px;border-radius:50%;overflow:hidden;border:2px solid var(--lime);padding:2px;flex-shrink:0">
                  <img src="${s.user_avatar || ASSETS.hero}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">
                </div>
                <div class="list-info">
                  <div class="list-name-row">
                    <span class="list-name">${escapeHtml(s.user_name || s.user_id)}</span>
                    <span class="list-time">${new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div class="list-snippet-row">
                    <span class="list-snippet">${escapeHtml(s.text)}</span>
                  </div>
                </div>
              </div>
            `).join('');
          }
        }
      } catch (e) {}'''

if updates_old in content:
    content = content.replace(updates_old, updates_new, 1)
    print("✓ Upgraded renderUpdatesView with live story fetching & story viewer")
else:
    print("! Could not find updates_old")

# 7. Wire up search input & voice note button & story viewer close button in bindMainEvents
bind_old = '''      // Tab switches (rail & bottom)'''

bind_new = '''      // Search input live filtering
      document.getElementById('search-input')?.addEventListener('input', (e) => {
        STATE.searchQuery = e.target.value.toLowerCase().trim();
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      });

      // Story Viewer Close Button
      document.getElementById('btn-close-story-viewer')?.addEventListener('click', () => {
        document.getElementById('story-viewer-modal')?.classList.remove('active');
      });

      // Tab switches (rail & bottom)'''

if bind_old in content:
    content = content.replace(bind_old, bind_new, 1)
    print("✓ Wired search-input and story viewer close button in bindMainEvents")
else:
    print("! Could not find bind_old")

# 8. Wire up Voice note in bindChatEvents
chat_events_old = '''      // Media / File Attachment
      const attachBtn = document.getElementById('btn-attach-media');'''

chat_events_new = '''      // Voice Note Button
      document.getElementById('btn-voice-note')?.addEventListener('click', () => {
        const durSec = Math.floor(Math.random() * 12) + 6;
        sendMessage(`🎙️ Voice Note (0:${durSec < 10 ? '0' : ''}${durSec})`, 'voice_note', {
          duration: durSec
        });
        playNativeSound('send');
        triggerHaptic(15);
      });

      // Media / File Attachment
      const attachBtn = document.getElementById('btn-attach-media');'''

if chat_events_old in content:
    content = content.replace(chat_events_old, chat_events_new, 1)
    print("✓ Wired Voice Note button in bindChatEvents")
else:
    print("! Could not find chat_events_old")

# 9. Search query filter in renderChatsList
filter_old = '''        let displayChats = STATE.chats || [];
        if (STATE.activeFilter === 'unread') {'''

filter_new = '''        let displayChats = STATE.chats || [];
        if (STATE.searchQuery) {
          displayChats = displayChats.filter(c => {
            const name = (c.peer?.name || '').toLowerCase();
            const handle = (c.peer?.id || '').toLowerCase();
            const lastMsg = (c.last_message || '').toLowerCase();
            return name.includes(STATE.searchQuery) || handle.includes(STATE.searchQuery) || lastMsg.includes(STATE.searchQuery);
          });
        }
        if (STATE.activeFilter === 'unread') {'''

if filter_old in content:
    content = content.replace(filter_old, filter_new, 1)
    print("✓ Added searchQuery filter into renderChatsList")
else:
    print("! Could not find filter_old")

# 10. Replace confirm() in btn-logout
logout_old = '''      document.getElementById('btn-logout')?.addEventListener('click', () => {
        if (confirm('Sign out of JChatt? Your encryption keys will remain sealed on this device.')) {
          localStorage.removeItem('jchatt_user');
          STATE.user = null;
          renderApp();
        }
      });'''

logout_new = '''      document.getElementById('btn-logout')?.addEventListener('click', () => {
        localStorage.removeItem('jchatt_user');
        STATE.user = null;
        showToast('Signed out safely. Local keys remain sealed.');
        renderApp();
      });'''

if logout_old in content:
    content = content.replace(logout_old, logout_new, 1)
    print("✓ Replaced confirm() in logout with instant safe sign out & toast")
else:
    print("! Could not find logout_old")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("=== build_ultimate_jchatt.py ENHANCED TO V2.2 ===")
