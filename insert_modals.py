import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

target = '''        <button class="btn-primary" id="btn-post-decider" style="background:rgba(255,255,255,0.08);color:#fff">📢 Post Result To Chat</button>
      </div>
    </div>
  </div>'''

replacement = '''        <button class="btn-primary" id="btn-post-decider" style="background:rgba(255,255,255,0.08);color:#fff">📢 Post Result To Chat</button>
      </div>
    </div>

    <!-- NEW CHAT MODAL -->
    <div class="game-modal" id="new-chat-modal">
      <div class="game-modal-card">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>💬</span><span>Start Sovereign Chat</span></div>
          <button class="icon-btn" id="btn-close-new-chat-modal" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:12px;color:var(--mute)">Connect instantly with any private sovereign handle:</div>
        <div class="field-group">
          <div class="field-input" style="background:rgba(0,0,0,0.3);border:1px solid rgba(130,216,47,0.35);border-radius:12px;display:flex;align-items:center;padding:0 12px">
            <span style="font-weight:700;color:var(--lime);font-size:16px">@</span>
            <input id="modal-new-chat-input" placeholder="e.g. elena, johan, tester" style="flex:1;background:transparent;border:none;outline:none;color:#fff;padding:12px 8px;font-size:14px">
          </div>
        </div>
        <div style="font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:0.5px">Quick Connect</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@elena" style="cursor:pointer">@elena (Elena Menon)</button>
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@johan" style="cursor:pointer">@johan (Johan Jomet)</button>
          <button type="button" class="filter-chip quick-peer-btn" data-handle="@tester" style="cursor:pointer">@tester (Polar Ops)</button>
        </div>
        <button class="btn-primary" id="btn-submit-new-chat" style="margin-top:8px">Start Encrypted Chat</button>
      </div>
    </div>

    <!-- POST STATUS MODAL -->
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
  </div>'''

if target in content:
    content = content.replace(target, replacement, 1)
    with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
        f.write(content)
    print("✓ Successfully inserted new modals into build_ultimate_jchatt.py")
else:
    print("! Could not find target")
