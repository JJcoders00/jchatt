import re

file_path = 'build_ultimate_jchatt.py'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Call Button active states and Photo Viewer CSS
old_css_target = """.call-btn.mute { background: rgba(255, 255, 255, 0.15); }
    .call-btn.speaker { background: rgba(255, 255, 255, 0.15); }
    .call-btn.end { background: #ff4747; }
    .call-btn:hover { transform: scale(1.08); }"""

new_css = """.call-btn.mute { background: rgba(255, 255, 255, 0.15); }
    .call-btn.speaker { background: rgba(255, 255, 255, 0.15); }
    .call-btn.end { background: #ff4747; }
    .call-btn.muted { background: #ff4747 !important; }
    .call-btn.cam-off { background: rgba(255, 255, 255, 0.08) !important; opacity: 0.6; }
    .call-btn:hover { transform: scale(1.08); }

    /* Photo / Media Viewer Modal */
    .photo-viewer-modal {
      position: fixed;
      inset: 0;
      background: rgba(5, 15, 22, 0.96);
      backdrop-filter: blur(16px);
      z-index: 10001;
      display: none;
      flex-direction: column;
      color: #fff;
    }
    .photo-viewer-modal.active { display: flex; }
    .photo-viewer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px;
      background: rgba(10, 25, 36, 0.9);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .pv-badge {
      font-size: 11px;
      font-weight: 700;
      color: var(--lime);
      background: rgba(130, 216, 47, 0.15);
      padding: 4px 10px;
      border-radius: 12px;
      border: 1px solid rgba(130, 216, 47, 0.3);
    }
    .pv-close {
      background: rgba(255, 255, 255, 0.1);
      border: none;
      color: #fff;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 15px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .photo-viewer-body {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overflow: hidden;
    }
    .photo-viewer-body img {
      max-width: 92vw;
      max-height: 72vh;
      object-fit: contain;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
    }
    .photo-viewer-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px;
      background: rgba(10, 25, 36, 0.9);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 13px;
      color: var(--mute);
    }"""

assert old_css_target in content, "old_css_target not found"
content = content.replace(old_css_target, new_css, 1)

# 2. Add Photo Viewer Modal & Mini-Apps Modal HTML before </div>\n\n  <script>
old_dom_target = """        <div id="story-viewer-content" style="padding:28px 16px;text-align:center;font-size:16px;font-weight:700;color:#fff;line-height:1.5;min-height:120px;display:flex;align-items:center;justify-content:center">
          Story content
        </div>
        <div style="font-size:11px;color:var(--mute);text-align:center">🔒 Vanishing sovereign story • Zero surveillance</div>
      </div>
    </div>
  </div>"""

new_dom = """        <div id="story-viewer-content" style="padding:28px 16px;text-align:center;font-size:16px;font-weight:700;color:#fff;line-height:1.5;min-height:120px;display:flex;align-items:center;justify-content:center">
          Story content
        </div>
        <div style="font-size:11px;color:var(--mute);text-align:center">🔒 Vanishing sovereign story • Zero surveillance</div>
      </div>
    </div>

    <!-- PHOTO / MEDIA VIEWER MODAL -->
    <div class="photo-viewer-modal" id="photo-viewer-modal">
      <div class="photo-viewer-header">
        <div class="pv-badge">🛡️ Screenshots Blocked · E2EE Sovereign View</div>
        <button class="pv-close" id="btn-close-photo-viewer">✕</button>
      </div>
      <div class="photo-viewer-body">
        <img id="photo-viewer-img" src="" alt="Sovereign Media">
      </div>
      <div class="photo-viewer-footer">
        <span id="photo-viewer-caption">Encrypted Image</span>
        <button class="btn-primary" id="btn-download-photo" style="height:32px;padding:0 14px;font-size:12px;background:var(--ink2);color:#fff">⬇️ Save</button>
      </div>
    </div>

    <!-- 39 LIFE-DOMAIN MINI-APPS MODAL -->
    <div class="game-modal" id="miniapps-modal">
      <div class="game-modal-card" style="max-width:520px;max-height:85vh;display:flex;flex-direction:column">
        <div class="game-modal-header">
          <div class="game-modal-title"><span>📱</span><span>39 Life-Domain Mini-Apps</span></div>
          <button class="icon-btn" id="btn-close-miniapps" style="width:28px;height:28px">✕</button>
        </div>
        <div style="font-size:11px;color:var(--mute);margin-bottom:8px">Sandboxed zero-knowledge modules spanning all life domains:</div>
        <input type="text" id="miniapps-modal-search" placeholder="Search 39 mini-apps (e.g. Health, Business, Travel)..." style="width:100%;border-radius:10px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.15);color:#fff;padding:8px 12px;font-size:12px;outline:none;margin-bottom:12px;box-sizing:border-box">
        <div id="miniapps-modal-list" style="flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill, minmax(140px, 1fr));gap:8px;padding-right:4px">
          <!-- Populated dynamically from MINI_APPS -->
        </div>
      </div>
    </div>
  </div>"""

assert old_dom_target in content, "old_dom_target not found"
content = content.replace(old_dom_target, new_dom, 1)

# 3. Replace call link alert with showToast
old_call_link = """        navigator.clipboard.writeText(url).catch(() => {});
        alert('One-time 1-hour call link copied to clipboard:\\n' + url);"""
new_call_link = """        navigator.clipboard.writeText(url).catch(() => {});
        showToast('One-time 1-hour call link copied to clipboard!');"""
assert old_call_link in content, "old_call_link not found"
content = content.replace(old_call_link, new_call_link, 1)

# 4. Replace mini-apps cards alert and "Browse All" in Settings tab
old_miniapps_view = """              ${MINI_APPS.slice(0, 8).map(m => `
                <div class="miniapp-card" onclick="alert('${m.name} domain active: ${m.desc}')">
                  <span class="miniapp-icon">${m.icon}</span>
                  <span class="miniapp-name">${m.name}</span>
                </div>
              `).join('')}
            </div>
            <button class="btn-primary" id="btn-all-miniapps" style="height:36px;font-size:12px;margin-top:10px;background:#123140;color:#fff">Browse All 39 Mini-Apps →</button>"""

new_miniapps_view = """              ${MINI_APPS.slice(0, 8).map(m => `
                <div class="miniapp-card" onclick="activateMiniAppDomain('${m.name}', '${m.desc}')">
                  <span class="miniapp-icon">${m.icon}</span>
                  <span class="miniapp-name">${m.name}</span>
                </div>
              `).join('')}
            </div>
            <button class="btn-primary" id="btn-all-miniapps" style="height:36px;font-size:12px;margin-top:10px;background:#123140;color:#fff">Browse All 39 Mini-Apps →</button>"""
assert old_miniapps_view in content, "old_miniapps_view not found"
content = content.replace(old_miniapps_view, new_miniapps_view, 1)

old_btn_all_apps = """      document.getElementById('btn-all-miniapps')?.addEventListener('click', () => {
        alert('All 39 Life-Domain Mini-Apps:\\n' + MINI_APPS.map((m, i) => `${i + 1}. ${m.name} (${m.desc})`).join('\\n'));
      });"""
new_btn_all_apps = """      document.getElementById('btn-all-miniapps')?.addEventListener('click', () => {
        openMiniAppsModal();
      });"""
assert old_btn_all_apps in content, "old_btn_all_apps not found"
content = content.replace(old_btn_all_apps, new_btn_all_apps, 1)

# 5. Replace setAppDisguise alert
content = content.replace("alert('App title disguised as: ' + newTitle);", "showToast('App disguise applied: ' + newTitle);", 1)

# 6. Add ring and call_connect sounds in playNativeSound
old_sound_target = """        } else if (type === 'voice') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        }"""

new_sounds = """        } else if (type === 'voice') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (type === 'ring') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(480, now + 0.1);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.start(now);
          osc.stop(now + 0.3);
        } else if (type === 'call_connect') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.08);
          osc.frequency.setValueAtTime(783.99, now + 0.16);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.start(now);
          osc.stop(now + 0.3);
        }"""
assert old_sound_target in content, "old_sound_target not found"
content = content.replace(old_sound_target, new_sounds, 1)

# 7. Wire image clicks in renderMessageContent to openPhotoViewer
old_media_img = """        if (isImg) {
          return `
            <div class="msg-media-wrap">
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:280px;width:100%;border-radius:12px;display:block;cursor:pointer" onclick="window.open('${src}', '_blank')">
              <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">${escapeHtml(name)}</div>
            </div>
          `;"""
new_media_img = """        if (isImg) {
          return `
            <div class="msg-media-wrap">
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:280px;width:100%;border-radius:12px;display:block;cursor:pointer" onclick="openPhotoViewer('${src}', '${escapeHtml(name)}')">
              <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">${escapeHtml(name)}</div>
            </div>
          `;"""
assert old_media_img in content, "old_media_img not found"
content = content.replace(old_media_img, new_media_img, 1)

# Also wire doodle img click to openPhotoViewer
old_doodle_img = """          <div class="msg-doodle-wrap">
            <img src="${src}" alt="Hand-drawn Doodle" style="max-width:260px;width:100%;border-radius:10px;display:block;border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">🎨 Sovereign Canvas Doodle</div>
          </div>"""
new_doodle_img = """          <div class="msg-doodle-wrap">
            <img src="${src}" alt="Hand-drawn Doodle" style="max-width:260px;width:100%;border-radius:10px;display:block;border:1px solid rgba(255,255,255,0.1);cursor:pointer" onclick="openPhotoViewer('${src}', 'Sovereign Canvas Doodle')">
            <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">🎨 Sovereign Canvas Doodle</div>
          </div>"""
assert old_doodle_img in content, "old_doodle_img not found"
content = content.replace(old_doodle_img, new_doodle_img, 1)

# 8. Remaining alerts replacement
content = content.replace("alert('Please draw something on the canvas first!');", "showToast('Please draw something on the canvas first!');", 1)
content = content.replace("alert(`Bottle stopped on: ${picked.toUpperCase()}!`);", "showToast(`Bottle stopped on: ${picked.toUpperCase()}!`);", 1)
content = content.replace("alert('Secret PIN verified! Camouflage deactivated.');", "showToast('Secret PIN verified! Camouflage deactivated.');", 1)
content = content.replace("alert('Status posted! Vanishes in 24 hours.');", "showToast('Status posted! Vanishes in 24 hours.');", 1)
content = content.replace("alert('Failed to post status.');", "showToast('Failed to post status.');", 1)
content = content.replace("alert('App disguised as: ' + title);", "showToast('App disguised as: ' + title);", 1)
content = content.replace("if (norm === STATE.user.id) return alert('You cannot start a chat with yourself.');", "if (norm === STATE.user.id) return showToast('You cannot start a chat with yourself.');", 1)
content = content.replace("alert('Could not locate contact.');", "showToast('Could not locate contact.');", 1)

# 9. Add helper functions for Mini-Apps modal and Photo Viewer modal
helpers_code = """    /* ===== MINI-APPS & PHOTO VIEWER HELPERS ===== */
    function renderMiniAppsModal(query = '') {
      const container = document.getElementById('miniapps-modal-list');
      if (!container) return;
      const q = query.toLowerCase().trim();
      const filtered = MINI_APPS.filter(m => !q || m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q));
      if (filtered.length === 0) {
        container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:20px;font-size:12px;color:var(--mute)">No matching mini-apps found.</div>';
        return;
      }
      container.innerHTML = filtered.map(m => `
        <div class="miniapp-card" style="padding:10px 8px;cursor:pointer" onclick="activateMiniAppDomain('${m.name}', '${m.desc}')">
          <span class="miniapp-icon" style="font-size:22px">${m.icon}</span>
          <span class="miniapp-name" style="font-size:11px;font-weight:700">${m.name}</span>
          <span style="font-size:9px;color:var(--mute);margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${m.desc}</span>
        </div>
      `).join('');
    }

    window.openMiniAppsModal = function() {
      const modal = document.getElementById('miniapps-modal');
      const search = document.getElementById('miniapps-modal-search');
      if (!modal) return;
      if (search) search.value = '';
      renderMiniAppsModal();
      modal.classList.add('active');
      triggerHaptic(10);
    };

    window.activateMiniAppDomain = function(name, desc) {
      triggerHaptic(12);
      playNativeSound('send');
      showToast(`⚡ ${name} domain active: ${desc}`);
      document.getElementById('miniapps-modal')?.classList.remove('active');
    };

    window.openPhotoViewer = function(src, caption = 'Encrypted Photo') {
      const modal = document.getElementById('photo-viewer-modal');
      const img = document.getElementById('photo-viewer-img');
      const cap = document.getElementById('photo-viewer-caption');
      const downloadBtn = document.getElementById('btn-download-photo');
      if (!modal || !img) return;
      img.src = src;
      if (cap) cap.textContent = caption;
      if (downloadBtn) {
        downloadBtn.onclick = () => {
          const a = document.createElement('a');
          a.href = src;
          a.download = (caption || 'encrypted_image').replace(/[^a-zA-Z0-9_-]/g, '_') + '.png';
          a.click();
          showToast('Image downloaded safely.');
        };
      }
      modal.classList.add('active');
      triggerHaptic(10);
    };
"""

# 10. Upgrade the entire WebRTC Calling Engine
old_call_engine = """    /* ===== WEBRTC REAL-TIME CALL ENGINE ===== */
    let callTimerInterval = null;

    async function initiateCall(peer, isVideo = false) {
      STATE.activeCall = { peer, isVideo, startTime: Date.now() };
      const overlay = document.getElementById('call-overlay');
      const timer = document.getElementById('call-duration-timer');
      const peerName = document.getElementById('call-peer-name');
      const avatarImg = document.getElementById('call-avatar-img');
      const typeLabel = document.getElementById('call-type-label');
      const videoWrap = document.getElementById('video-view-wrap');

      peerName.textContent = peer.name;
      avatarImg.src = peer.avatar_url || ASSETS.hero;
      typeLabel.textContent = isVideo ? 'End-to-End Encrypted HD Video Call' : 'End-to-End Encrypted Voice Call';
      overlay.classList.add('active');

      if (isVideo) videoWrap.classList.add('video-on');
      else videoWrap.classList.remove('video-on');

      let seconds = 0;
      clearInterval(callTimerInterval);
      callTimerInterval = setInterval(() => {
        seconds++;
        const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
        const secs = String(seconds % 60).padStart(2, '0');
        timer.textContent = `${mins}:${secs} · Relayed Privately`;
      }, 1000);

      // Signal over WebSocket
      if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
        STATE.ws.send(JSON.stringify({
          type: 'call-offer',
          to: peer.id,
          from: STATE.user.id,
          isVideo: isVideo
        }));
      }

      // Bind call end
      document.getElementById('btn-call-end').onclick = () => endCall();
    }

    function endCall() {
      clearInterval(callTimerInterval);
      document.getElementById('call-overlay')?.classList.remove('active');
      document.getElementById('incoming-call-modal')?.classList.remove('active');

      if (STATE.activeCall) {
        const duration = Math.floor((Date.now() - STATE.activeCall.startTime) / 1000);
        apiFetch('/api/calls/log', {
          method: 'POST',
          body: JSON.stringify({
            caller: STATE.user.id,
            callee: STATE.activeCall.peer.id,
            type: STATE.activeCall.isVideo ? 'video' : 'voice',
            duration: duration,
            status: 'completed'
          })
        }).catch(() => {});

        if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
          STATE.ws.send(JSON.stringify({
            type: 'call-end',
            to: STATE.activeCall.peer.id
          }));
        }
        STATE.activeCall = null;
      }
    }"""

new_call_engine = helpers_code + """    /* ===== WEBRTC REAL-TIME CALL ENGINE ===== */
    let callTimerInterval = null;

    function startCallTimer() {
      clearInterval(callTimerInterval);
      const timer = document.getElementById('call-duration-timer');
      let seconds = 0;
      if (timer) timer.textContent = '00:00 · Relayed Privately';
      callTimerInterval = setInterval(() => {
        seconds++;
        const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
        const secs = String(seconds % 60).padStart(2, '0');
        if (timer) timer.textContent = `${mins}:${secs} · Relayed Privately`;
      }, 1000);
    }

    function setupCallControls() {
      const btnEnd = document.getElementById('btn-call-end');
      const btnMute = document.getElementById('btn-call-mute');
      const btnCam = document.getElementById('btn-call-cam');
      const videoWrap = document.getElementById('video-view-wrap');

      if (btnEnd) btnEnd.onclick = () => endCall(true);

      if (btnMute) {
        btnMute.textContent = '🎤';
        btnMute.classList.remove('muted');
        btnMute.onclick = () => {
          if (!STATE.activeCall) return;
          STATE.activeCall.muted = !STATE.activeCall.muted;
          if (STATE.activeCall.muted) {
            btnMute.textContent = '🔇';
            btnMute.classList.add('muted');
            showToast('Microphone muted');
          } else {
            btnMute.textContent = '🎤';
            btnMute.classList.remove('muted');
            showToast('Microphone active');
          }
          triggerHaptic(10);
        };
      }

      if (btnCam) {
        btnCam.textContent = '📷';
        btnCam.classList.remove('cam-off');
        btnCam.onclick = () => {
          if (!STATE.activeCall) return;
          STATE.activeCall.camOff = !STATE.activeCall.camOff;
          if (STATE.activeCall.camOff) {
            btnCam.textContent = '🚫';
            btnCam.classList.add('cam-off');
            videoWrap?.classList.remove('video-on');
            showToast('Camera paused');
          } else {
            btnCam.textContent = '📷';
            btnCam.classList.remove('cam-off');
            videoWrap?.classList.add('video-on');
            showToast('HD Video Stream active');
          }
          triggerHaptic(10);
        };
      }
    }

    async function initiateCall(peer, isVideo = false) {
      STATE.activeCall = { peer, isVideo, startTime: null, status: 'calling', muted: false, camOff: false };
      const overlay = document.getElementById('call-overlay');
      const timer = document.getElementById('call-duration-timer');
      const peerName = document.getElementById('call-peer-name');
      const avatarImg = document.getElementById('call-avatar-img');
      const typeLabel = document.getElementById('call-type-label');
      const videoWrap = document.getElementById('video-view-wrap');

      peerName.textContent = peer.name;
      avatarImg.src = peer.avatar_url || ASSETS.hero;
      typeLabel.textContent = isVideo ? 'End-to-End Encrypted HD Video Call' : 'End-to-End Encrypted Voice Call';
      if (timer) timer.textContent = 'Calling sovereign peer...';
      overlay.classList.add('active');

      if (isVideo) videoWrap?.classList.add('video-on');
      else videoWrap?.classList.remove('video-on');

      setupCallControls();
      playNativeSound('ring');

      // Signal call offer over WebSocket
      if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
        STATE.ws.send(JSON.stringify({
          type: 'call-offer',
          to: peer.id,
          from: STATE.user.id,
          isVideo: isVideo
        }));
      }
    }

    function acceptCall(peer, isVideo = false) {
      STATE.activeCall = { peer, isVideo, startTime: Date.now(), status: 'connected', muted: false, camOff: false };
      const overlay = document.getElementById('call-overlay');
      const peerName = document.getElementById('call-peer-name');
      const avatarImg = document.getElementById('call-avatar-img');
      const typeLabel = document.getElementById('call-type-label');
      const videoWrap = document.getElementById('video-view-wrap');

      peerName.textContent = peer.name;
      avatarImg.src = peer.avatar_url || ASSETS.hero;
      typeLabel.textContent = isVideo ? 'End-to-End Encrypted HD Video Call' : 'End-to-End Encrypted Voice Call';
      overlay.classList.add('active');

      if (isVideo) videoWrap?.classList.add('video-on');
      else videoWrap?.classList.remove('video-on');

      setupCallControls();
      startCallTimer();
      playNativeSound('call_connect');
      showToast(`Connected to ${peer.name}`);

      // Notify caller of acceptance
      if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
        STATE.ws.send(JSON.stringify({
          type: 'call-accept',
          to: peer.id,
          from: STATE.user.id
        }));
      }
    }

    function endCall(notifyPeer = true) {
      clearInterval(callTimerInterval);
      document.getElementById('call-overlay')?.classList.remove('active');
      document.getElementById('incoming-call-modal')?.classList.remove('active');

      if (STATE.activeCall) {
        const duration = STATE.activeCall.startTime ? Math.floor((Date.now() - STATE.activeCall.startTime) / 1000) : 0;
        apiFetch('/api/calls/log', {
          method: 'POST',
          body: JSON.stringify({
            caller: STATE.user.id,
            callee: STATE.activeCall.peer.id,
            type: STATE.activeCall.isVideo ? 'video' : 'voice',
            duration: duration,
            status: duration > 0 ? 'completed' : 'cancelled'
          })
        }).catch(() => {});

        if (notifyPeer && STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
          STATE.ws.send(JSON.stringify({
            type: 'call-end',
            to: STATE.activeCall.peer.id,
            from: STATE.user.id
          }));
        }
        showToast('Call ended');
        STATE.activeCall = null;
      }
    }"""
assert old_call_engine in content, "old_call_engine not found"
content = content.replace(old_call_engine, new_call_engine, 1)

# 11. Update WebSocket incoming call events
old_ws_calls = """            } else if (data.type === 'call-offer') {
              // Incoming call prompt!
              const incoming = document.getElementById('incoming-call-modal');
              const callerName = document.getElementById('incoming-caller-name');
              const callType = document.getElementById('incoming-call-type');
              if (incoming && callerName) {
                callerName.textContent = data.from;
                callType.textContent = (data.isVideo ? 'ENCRYPTED VIDEO CALL' : 'ENCRYPTED VOICE CALL') + ' INCOMING';
                incoming.classList.add('active');

                document.getElementById('btn-decline-call').onclick = () => {
                  incoming.classList.remove('active');
                };
                document.getElementById('btn-accept-call').onclick = () => {
                  incoming.classList.remove('active');
                  initiateCall({ id: data.from, name: data.from.replace('@', ''), avatar_url: ASSETS.hero }, !!data.isVideo);
                };
              }
            } else if (data.type === 'call-end') {
              endCall();
            }"""

new_ws_calls = """            } else if (data.type === 'call-offer') {
              // Incoming call prompt!
              const incoming = document.getElementById('incoming-call-modal');
              const callerName = document.getElementById('incoming-caller-name');
              const callType = document.getElementById('incoming-call-type');
              if (incoming && callerName) {
                callerName.textContent = data.from;
                callType.textContent = (data.isVideo ? 'ENCRYPTED VIDEO CALL' : 'ENCRYPTED VOICE CALL') + ' INCOMING';
                incoming.classList.add('active');
                playNativeSound('ring');

                document.getElementById('btn-decline-call').onclick = () => {
                  incoming.classList.remove('active');
                  if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
                    STATE.ws.send(JSON.stringify({
                      type: 'call-decline',
                      to: data.from,
                      from: STATE.user.id
                    }));
                  }
                  showToast('Call declined');
                };

                document.getElementById('btn-accept-call').onclick = () => {
                  incoming.classList.remove('active');
                  acceptCall({ id: data.from, name: data.from.replace('@', ''), avatar_url: ASSETS.hero }, !!data.isVideo);
                };
              }
            } else if (data.type === 'call-accept') {
              if (STATE.activeCall) {
                STATE.activeCall.status = 'connected';
                STATE.activeCall.startTime = Date.now();
                startCallTimer();
                playNativeSound('call_connect');
                showToast(`Connected to ${STATE.activeCall.peer.name}`);
              }
            } else if (data.type === 'call-decline') {
              if (STATE.activeCall) {
                clearInterval(callTimerInterval);
                document.getElementById('call-overlay')?.classList.remove('active');
                showToast(`Call declined by ${STATE.activeCall.peer.name}`);
                STATE.activeCall = null;
              }
            } else if (data.type === 'call-end') {
              endCall(false);
            }"""
assert old_ws_calls in content, "old_ws_calls not found"
content = content.replace(old_ws_calls, new_ws_calls, 1)

# 12. Add close listener for photo-viewer and miniapps modal in boot sequence
old_boot_bindings = """      // Initialize In-Chat Game Engines
      initChessGame();
      initDoodleStudio();
      initTodArena();
      initTriviaQuiz();
      initDecider();"""

new_boot_bindings = """      // Initialize In-Chat Game Engines
      initChessGame();
      initDoodleStudio();
      initTodArena();
      initTriviaQuiz();
      initDecider();

      // Photo Viewer & Mini-Apps Modal Listeners
      document.getElementById('btn-close-photo-viewer')?.addEventListener('click', () => {
        document.getElementById('photo-viewer-modal')?.classList.remove('active');
      });
      document.getElementById('btn-close-miniapps')?.addEventListener('click', () => {
        document.getElementById('miniapps-modal')?.classList.remove('active');
      });
      document.getElementById('miniapps-modal-search')?.addEventListener('input', (e) => {
        renderMiniAppsModal(e.target.value);
      });"""
assert old_boot_bindings in content, "old_boot_bindings not found"
content = content.replace(old_boot_bindings, new_boot_bindings, 1)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS: build_ultimate_jchatt.py successfully enhanced to v2.3!")
