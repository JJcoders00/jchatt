# -*- coding: utf-8 -*-
import sys
import os

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

print("Starting JChatt v2 MAANG Architecture Upgrade...")

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update Viewport and overscroll-behavior
code = code.replace(
    'height: 100dvh;\n      width: 100vw;\n      overflow: hidden;',
    'height: var(--vvh, 100dvh);\n      width: 100vw;\n      overflow: hidden;\n      overscroll-behavior: none;'
)

# 2. Update Composer CSS to support textarea and Reactions
old_comp_css = '''.composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: #123140;
      border-radius: 20px;
      padding: 0 16px;
      height: 42px;
    }
    .composer-input-wrap input {
      flex: 1;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      outline: none;
    }'''

new_comp_css = '''.composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: #123140;
      border-radius: 20px;
      padding: 6px 14px;
      min-height: 42px;
      max-height: 120px;
      border: 1.5px solid transparent;
      transition: border-color 0.15s;
    }
    .composer-input-wrap:focus-within {
      border-color: var(--lime);
    }
    .composer-input-wrap textarea {
      flex: 1;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      outline: none;
      resize: none;
      line-height: 1.4;
      max-height: 100px;
      height: 22px;
      overflow-y: auto;
      padding: 0;
      display: block;
    }
    .composer-input-wrap textarea::placeholder {
      color: rgba(255, 255, 255, 0.45);
    }

    /* Message Reactions & Rich Bubble Styles */
    .msg-text-content {
      word-break: break-word;
      white-space: pre-wrap;
      line-height: 1.45;
    }
    .msg-text-content a {
      color: #00e5ff;
      text-decoration: underline;
    }
    .msg-reaction-bar {
      position: absolute;
      top: -28px;
      right: 4px;
      background: #09202c;
      border: 1px solid rgba(130, 216, 47, 0.35);
      border-radius: 16px;
      padding: 2px 6px;
      display: none;
      align-items: center;
      gap: 4px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.6);
      z-index: 15;
    }
    .msg-row:hover .msg-reaction-bar,
    .msg-row:active .msg-reaction-bar {
      display: flex;
    }
    .rx-pill-btn {
      cursor: pointer;
      font-size: 14px;
      padding: 2px 4px;
      transition: transform 0.15s;
      user-select: none;
    }
    .rx-pill-btn:hover {
      transform: scale(1.3);
    }
    .msg-reactions-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgba(0, 0, 0, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      padding: 2px 8px;
      font-size: 11px;
      margin-top: 6px;
      width: fit-content;
    }
    @keyframes flipCoin {
      0% { transform: rotateY(0deg) scale(1); }
      50% { transform: rotateY(900deg) scale(1.25); }
      100% { transform: rotateY(1800deg) scale(1); }
    }
    .flip-coin.flipping {
      animation: flipCoin 0.8s cubic-bezier(0.2, 0.8, 0.4, 1);
    }'''

if old_comp_css in code:
    code = code.replace(old_comp_css, new_comp_css)
    print("✓ Replaced Composer CSS")
else:
    print("! Notice: old_comp_css exact match skipped (may already be updated)")

# 3. Update the composer HTML in renderActiveChatView
old_composer_html = '''          <div class="composer">
            <!-- STICKERS DRAWER POPUP -->
            <div class="sticker-drawer" id="sticker-drawer">
              <div class="sticker-drawer-header">AUTHENTIC POLAR BEAR STICKERS</div>
              <div class="sticker-grid">
                ${ASSETS.stickers.map(s => `
                  <div class="sticker-thumb" data-url="${s}">
                    <img src="${s}" alt="Sticker">
                  </div>
                `).join('')}
              </div>
            </div>

            <button class="icon-btn" id="btn-emoji" title="Stickers">
              ${icon('smile', 20)}
            </button>
            <div class="composer-input-wrap">
              <input id="composer-input" placeholder="Type a sovereign message..." autocomplete="off">
            </div>
            <button class="send-btn" id="btn-send" title="Send Message">
              ${icon('send', 18)}
            </button>
          </div>'''

new_composer_html = '''          <div class="composer">
            <!-- STICKERS DRAWER POPUP -->
            <div class="sticker-drawer" id="sticker-drawer">
              <div class="sticker-drawer-header">AUTHENTIC POLAR BEAR STICKERS</div>
              <div class="sticker-grid">
                ${ASSETS.stickers.map(s => `
                  <div class="sticker-thumb" data-url="${s}">
                    <img src="${s}" alt="Sticker">
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- GAMES HUB DRAWER -->
            <div class="games-hub-drawer" id="games-hub-drawer">
              <div class="games-hub-header">
                <span style="font-size:12px;font-weight:800;color:var(--lime);display:flex;align-items:center;gap:6px">
                  <span>🎮</span> IN-CHAT FUN & GAMES
                </span>
                <button class="icon-btn" id="btn-close-games-hub" style="width:24px;height:24px;font-size:12px">✕</button>
              </div>
              <div class="games-grid">
                <div class="game-hub-card" id="hub-item-chess">
                  <span class="game-icon">♟️</span>
                  <div class="game-info">
                    <span class="game-name">Chess Match</span>
                    <span class="game-desc">Live 2-player board</span>
                  </div>
                </div>
                <div class="game-hub-card" id="hub-item-doodle">
                  <span class="game-icon">🎨</span>
                  <div class="game-info">
                    <span class="game-name">Draw & Doodle</span>
                    <span class="game-desc">Canvas sketch studio</span>
                  </div>
                </div>
                <div class="game-hub-card" id="hub-item-tod">
                  <span class="game-icon">🎲</span>
                  <div class="game-info">
                    <span class="game-name">Truth or Dare</span>
                    <span class="game-desc">Spin bottle & prompts</span>
                  </div>
                </div>
                <div class="game-hub-card" id="hub-item-trivia">
                  <span class="game-icon">🧠</span>
                  <div class="game-info">
                    <span class="game-name">Trivia Quiz</span>
                    <span class="game-desc">Cyber & privacy quiz</span>
                  </div>
                </div>
                <div class="game-hub-card" id="hub-item-decider">
                  <span class="game-icon">🪙</span>
                  <div class="game-info">
                    <span class="game-name">Coin & Dice</span>
                    <span class="game-desc">Instant decider tool</span>
                  </div>
                </div>
              </div>
            </div>

            <button class="icon-btn" id="btn-emoji" title="Authentic Stickers">
              ${icon('smile', 20)}
            </button>
            <button class="icon-btn" id="btn-games-hub" title="Fun & Games" style="color:var(--lime);font-size:18px">
              🎮
            </button>
            <button class="icon-btn" id="btn-attach-media" title="Attach Media / Photo" style="color:var(--cyan);font-size:16px">
              📎
            </button>
            <input type="file" id="media-file-input" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt" style="display:none">

            <div class="composer-input-wrap">
              <textarea id="composer-input" rows="1" placeholder="Type a message (Shift+Enter for newline)..." autocomplete="off"></textarea>
            </div>
            <button class="send-btn" id="btn-send" title="Send Message">
              ${icon('send', 18)}
            </button>
          </div>'''

if old_composer_html in code:
    code = code.replace(old_composer_html, new_composer_html)
    print("✓ Replaced Composer HTML in renderActiveChatView")
else:
    print("! Notice: old_composer_html exact match skipped")

# 4. Replace message mapping in renderActiveChatView and fetchMessages with renderMessageRow
old_msg_render = '''            ${msgs.map(m => {
              const isOut = m.from_user === STATE.user.id || m.from === STATE.user.id;
              const timeStr = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              return `
                <div class="msg-row ${isOut ? 'out' : 'in'}" data-msg-id="${m.id}">
                  <div class="msg-bubble">
                    ${m.type === 'sticker' ? `
                      <div class="msg-sticker">
                        <img src="${m.media_data || m.mediaData}" alt="Sticker">
                      </div>
                    ` : `
                      <div>${escapeHtml(m.text || '')}</div>
                    `}
                    <div class="msg-meta">
                      <span>${timeStr}</span>
                      ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}'''

new_msg_render = '''            ${msgs.map(m => renderMessageRow(m)).join('')}'''

if old_msg_render in code:
    code = code.replace(old_msg_render, new_msg_render)
    print("✓ Replaced inline message mapping in renderActiveChatView")

old_fetch_render = '''            ${(STATE.messages[chatId] || []).map(m => {
              const isOut = m.from_user === STATE.user.id || m.from === STATE.user.id;
              const timeStr = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              return `
                <div class="msg-row ${isOut ? 'out' : 'in'}" data-msg-id="${m.id}">
                  <div class="msg-bubble">
                    ${m.type === 'sticker' ? `
                      <div class="msg-sticker">
                        <img src="${m.media_data || m.mediaData}" alt="Sticker">
                      </div>
                    ` : `
                      <div>${escapeHtml(m.text || '')}</div>
                    `}
                    <div class="msg-meta">
                      <span>${timeStr}</span>
                      ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}'''

new_fetch_render = '''            ${(STATE.messages[chatId] || []).map(m => renderMessageRow(m)).join('')}'''

if old_fetch_render in code:
    code = code.replace(old_fetch_render, new_fetch_render)
    print("✓ Replaced inline message mapping in fetchMessages")

# 5. Insert Audio, Haptics, Rich Message Renderer, and Games Engines before selectChat
HELPER_ENGINES = r'''
    /* ===== NATIVE SENSORY FEEDBACK & AUDIO SYNTHESIZER ===== */
    let audioCtx = null;
    function getAudioContext() {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioCtx = new AudioCtx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playNativeSound(type) {
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'send') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.08);
        } else if (type === 'receive') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(700, now);
          osc.frequency.setValueAtTime(1050, now + 0.06);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.start(now);
          osc.stop(now + 0.16);
        } else if (type === 'move') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(260, now);
          osc.frequency.exponentialRampToValueAtTime(90, now + 0.04);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.start(now);
          osc.stop(now + 0.04);
        }
      } catch (e) {}
    }

    function triggerHaptic(duration = 12) {
      if (navigator.vibrate) {
        try { navigator.vibrate(duration); } catch (e) {}
      }
    }

    /* ===== RICH MESSAGE RENDERER ===== */
    function formatMessageText(text) {
      if (!text) return '';
      let safe = escapeHtml(text);
      safe = safe.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
      safe = safe.replace(/\n/g, '<br>');
      return safe;
    }

    function renderMessageContent(m) {
      const type = m.type || 'text';
      let mediaData = m.media_data || m.mediaData;
      if (typeof mediaData === 'string' && (mediaData.startsWith('{') || mediaData.startsWith('['))) {
        try { mediaData = JSON.parse(mediaData); } catch (e) {}
      }

      if (type === 'sticker') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.url || ASSETS.stickers[0]);
        return `
          <div class="msg-sticker">
            <img src="${src}" alt="Sticker">
          </div>
        `;
      }

      if (type === 'doodle') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.data || mediaData?.url);
        return `
          <div class="msg-doodle-wrap">
            <img src="${src}" alt="Hand-drawn Doodle" style="max-width:260px;width:100%;border-radius:10px;display:block;border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">🎨 Sovereign Canvas Doodle</div>
          </div>
        `;
      }

      if (type === 'chess') {
        const notation = (mediaData && mediaData.notation) ? mediaData.notation : (m.text || 'Move played');
        const turn = mediaData?.turn === 'black' ? "Black's Turn (♚)" : "White's Turn (♔)";
        return `
          <div class="msg-game-card">
            <div style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:var(--lime)">
              <span>♟️</span><span>SOVEREIGN CHESS MATCH</span>
            </div>
            <div style="font-size:14px;font-weight:700;margin:6px 0;color:#fff">${escapeHtml(notation)}</div>
            <div style="font-size:11px;color:var(--mute);margin-bottom:8px">${escapeHtml(turn)}</div>
            <button class="btn-primary" onclick="openChessFromChat('${m.id}')" style="height:28px;font-size:11px;padding:0 12px;width:100%">
              ♟️ Open & Play Move
            </button>
          </div>
        `;
      }

      if (type === 'truth_or_dare') {
        const mode = mediaData?.mode || (m.text?.toLowerCase().includes('dare') ? 'dare' : 'truth');
        const promptText = mediaData?.prompt || m.text || '';
        const badgeColor = mode === 'dare' ? '#ff2a85' : '#00e5ff';
        return `
          <div class="msg-game-card" style="border-color:${badgeColor}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <span style="font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px;background:${badgeColor};color:#071924;text-transform:uppercase">${mode} CHALLENGE</span>
              <span style="font-size:14px">🎲</span>
            </div>
            <div style="font-size:13px;font-weight:600;color:#fff;line-height:1.4;margin:6px 0">${escapeHtml(promptText)}</div>
            <button class="btn-primary" onclick="openTodFromChat()" style="height:28px;font-size:11px;padding:0 12px;width:100%;background:${badgeColor};color:#071924">
              🔥 Respond or Pass
            </button>
          </div>
        `;
      }

      if (type === 'trivia') {
        const score = mediaData?.score ?? 0;
        const total = mediaData?.total ?? 5;
        const pct = mediaData?.pct ?? Math.round((score / total) * 100);
        return `
          <div class="msg-game-card" style="border-color:var(--lime)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <span style="font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px;background:var(--lime);color:#071924">TRIVIA QUIZ RESULT</span>
              <span style="font-size:14px">🧠</span>
            </div>
            <div style="font-size:18px;font-weight:800;color:#fff;margin:4px 0">${score} / ${total} Correct (${pct}%)</div>
            <div style="font-size:11px;color:var(--mute);margin-bottom:8px">Sovereign Privacy & Security Challenge</div>
            <button class="btn-primary" onclick="openTriviaFromChat()" style="height:28px;font-size:11px;padding:0 12px;width:100%">
              ⚡ Take The Quiz Now
            </button>
          </div>
        `;
      }

      if (type === 'decider') {
        const res = mediaData?.result || m.text || '';
        return `
          <div class="msg-game-card" style="border-color:var(--teal)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
              <span style="font-size:10px;font-weight:800;color:var(--cyan);text-transform:uppercase">DECIDER PROOF</span>
              <span style="font-size:14px">🪙</span>
            </div>
            <div style="font-size:16px;font-weight:800;color:#fff;margin:4px 0">${escapeHtml(res)}</div>
            <button class="btn-primary" onclick="openDeciderFromChat()" style="height:26px;font-size:11px;padding:0 10px;width:100%;background:rgba(255,255,255,0.08);color:#fff">
              🪙 Toss Your Own
            </button>
          </div>
        `;
      }

      if (type === 'media' || type === 'image') {
        const src = typeof mediaData === 'string' ? mediaData : (mediaData?.data || mediaData?.url);
        const name = mediaData?.name || 'Attachment';
        const isImg = src && (src.startsWith('data:image/') || src.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i));
        if (isImg) {
          return `
            <div class="msg-media-wrap">
              <img src="${src}" alt="${escapeHtml(name)}" style="max-width:280px;width:100%;border-radius:12px;display:block;cursor:pointer" onclick="window.open('${src}', '_blank')">
              <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-top:4px">${escapeHtml(name)}</div>
            </div>
          `;
        } else {
          return `
            <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:rgba(0,0,0,0.25);border-radius:10px">
              <span style="font-size:24px">📄</span>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(name)}</div>
                <div style="font-size:11px;color:var(--mute)">Encrypted Attachment</div>
              </div>
              <a href="${src}" download="${escapeHtml(name)}" class="icon-btn" style="width:32px;height:32px">⬇️</a>
            </div>
          `;
        }
      }

      return `<div class="msg-text-content">${formatMessageText(m.text || '')}</div>`;
    }

    function renderMessageRow(m) {
      const isOut = m.from_user === STATE.user?.id || m.from === STATE.user?.id;
      const timeStr = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const reactions = m.reactions || {};
      const rxKeys = Object.keys(reactions);

      return `
        <div class="msg-row ${isOut ? 'out' : 'in'}" data-msg-id="${m.id}">
          <div class="msg-bubble">
            ${renderMessageContent(m)}
            <div class="msg-meta">
              <span>${timeStr}</span>
              ${isOut ? `<span class="msg-tick">${icon('doubleCheck', 14)}</span>` : ''}
            </div>
            <div class="msg-reaction-bar">
              <span class="rx-pill-btn" onclick="addReactionToMsg('${m.id}', '❤️')">❤️</span>
              <span class="rx-pill-btn" onclick="addReactionToMsg('${m.id}', '👍')">👍</span>
              <span class="rx-pill-btn" onclick="addReactionToMsg('${m.id}', '😂')">😂</span>
              <span class="rx-pill-btn" onclick="addReactionToMsg('${m.id}', '🔥')">🔥</span>
              <span class="rx-pill-btn" onclick="addReactionToMsg('${m.id}', '😮')">😮</span>
            </div>
            ${rxKeys.length > 0 ? `
              <div class="msg-reactions-badge">
                ${rxKeys.map(k => `<span>${k} ${reactions[k].length}</span>`).join(' ')}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    window.addReactionToMsg = function(msgId, reaction) {
      if (!STATE.activeChat) return;
      const chatId = STATE.activeChat.id;
      const msgs = STATE.messages[chatId] || [];
      const m = msgs.find(x => x.id === msgId);
      if (m) {
        if (!m.reactions) m.reactions = {};
        if (!m.reactions[reaction]) m.reactions[reaction] = [];
        if (!m.reactions[reaction].includes(STATE.user.id)) {
          m.reactions[reaction].push(STATE.user.id);
        }
        triggerHaptic(8);
        playNativeSound('send');
        const area = document.getElementById('messages-area');
        if (area) {
          const scrollPos = area.scrollTop;
          const el = area.querySelector(`[data-msg-id="${msgId}"]`);
          if (el) {
            const dummy = document.createElement('div');
            dummy.innerHTML = renderMessageRow(m);
            el.replaceWith(dummy.firstElementChild);
          }
          area.scrollTop = scrollPos;
        }
        if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
          STATE.ws.send(JSON.stringify({
            type: 'reaction',
            chatId: chatId,
            msgId: msgId,
            reaction: reaction,
            user: STATE.user.id
          }));
        }
      }
    };

    /* ===== CHESS GAME ENGINE ===== */
    const CHESS = {
      board: [
        ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
        ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
        ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
      ],
      turn: 'white',
      selected: null,
      validMoves: [],
      lastMove: null,
      history: []
    };

    const PIECES = {
      P: '♙', R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔',
      p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚'
    };

    function isWhite(p) { return p && p === p.toUpperCase(); }
    function isBlack(p) { return p && p === p.toLowerCase(); }

    function getLegalMoves(r, c) {
      const p = CHESS.board[r][c];
      if (!p) return [];
      const isW = isWhite(p);
      const moves = [];

      function check(tr, tc) {
        if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) return false;
        const target = CHESS.board[tr][tc];
        if (!target) { moves.push([tr, tc]); return true; }
        if (isW && isBlack(target)) { moves.push([tr, tc]); return false; }
        if (!isW && isWhite(target)) { moves.push([tr, tc]); return false; }
        return false;
      }

      const up = isW ? -1 : 1;
      const startRow = isW ? 6 : 1;

      if (p.toUpperCase() === 'P') {
        if (r + up >= 0 && r + up < 8 && !CHESS.board[r + up][c]) {
          moves.push([r + up, c]);
          if (r === startRow && !CHESS.board[r + 2 * up][c]) {
            moves.push([r + 2 * up, c]);
          }
        }
        // Captures
        for (const dc of [-1, 1]) {
          const tc = c + dc;
          const tr = r + up;
          if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
            const tgt = CHESS.board[tr][tc];
            if (tgt && (isW ? isBlack(tgt) : isWhite(tgt))) {
              moves.push([tr, tc]);
            }
          }
        }
      } else if (p.toUpperCase() === 'N') {
        const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
        for (const [dr, dc] of jumps) check(r + dr, c + dc);
      } else if (p.toUpperCase() === 'B' || p.toUpperCase() === 'R' || p.toUpperCase() === 'Q') {
        const dirs = [];
        if (p.toUpperCase() !== 'B') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        if (p.toUpperCase() !== 'R') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        for (const [dr, dc] of dirs) {
          let tr = r + dr, tc = c + dc;
          while (check(tr, tc)) {
            tr += dr;
            tc += dc;
          }
        }
      } else if (p.toUpperCase() === 'K') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) check(r + dr, c + dc);
          }
        }
      }

      return moves;
    }

    function renderChessBoard() {
      const grid = document.getElementById('chess-grid');
      const badge = document.getElementById('chess-turn-badge');
      const status = document.getElementById('chess-status-text');
      if (!grid) return;

      if (badge) {
        badge.textContent = CHESS.turn === 'white' ? "White's Turn (♔)" : "Black's Turn (♚)";
      }

      grid.innerHTML = '';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const sq = document.createElement('div');
          const isLight = (r + c) % 2 === 0;
          sq.className = `chess-sq ${isLight ? 'light' : 'dark'}`;
          sq.setAttribute('data-r', r);
          sq.setAttribute('data-c', c);

          if (CHESS.selected && CHESS.selected[0] === r && CHESS.selected[1] === c) {
            sq.classList.add('selected');
          }
          if (CHESS.validMoves.some(([vr, vc]) => vr === r && vc === c)) {
            sq.classList.add('valid');
          }
          if (CHESS.lastMove && ((CHESS.lastMove[0] === r && CHESS.lastMove[1] === c) || (CHESS.lastMove[2] === r && CHESS.lastMove[3] === c))) {
            sq.classList.add('last-move');
          }

          const piece = CHESS.board[r][c];
          if (piece) {
            sq.textContent = PIECES[piece] || piece;
          }

          sq.addEventListener('click', () => handleChessSquareClick(r, c));
          grid.appendChild(sq);
        }
      }
    }

    function handleChessSquareClick(r, c) {
      const clickedPiece = CHESS.board[r][c];
      const isCurrentTurnPiece = clickedPiece && ((CHESS.turn === 'white' && isWhite(clickedPiece)) || (CHESS.turn === 'black' && isBlack(clickedPiece)));

      if (CHESS.selected) {
        const [fromR, fromC] = CHESS.selected;
        const isValid = CHESS.validMoves.some(([vr, vc]) => vr === r && vc === c);

        if (isValid) {
          const movingPiece = CHESS.board[fromR][fromC];
          const captured = CHESS.board[r][c];
          CHESS.board[r][c] = movingPiece;
          CHESS.board[fromR][fromC] = null;

          if (movingPiece === 'P' && r === 0) CHESS.board[r][c] = 'Q';
          if (movingPiece === 'p' && r === 7) CHESS.board[r][c] = 'q';

          CHESS.lastMove = [fromR, fromC, r, c];
          const cols = 'abcdefgh';
          const notation = `${movingPiece}${captured ? 'x' : '-'}${cols[c]}${8 - r}`;
          CHESS.history.push(notation);

          CHESS.turn = CHESS.turn === 'white' ? 'black' : 'white';
          CHESS.selected = null;
          CHESS.validMoves = [];

          playNativeSound('move');
          triggerHaptic(15);
          renderChessBoard();

          const status = document.getElementById('chess-status-text');
          if (status) status.textContent = `Moved: ${notation}. Now ${CHESS.turn}'s turn.`;
          return;
        }
      }

      if (isCurrentTurnPiece) {
        CHESS.selected = [r, c];
        CHESS.validMoves = getLegalMoves(r, c);
        renderChessBoard();
      } else {
        CHESS.selected = null;
        CHESS.validMoves = [];
        renderChessBoard();
      }
    }

    window.openChessFromChat = function(msgId) {
      document.getElementById('chess-modal')?.classList.add('active');
      renderChessBoard();
    };

    function initChessGame() {
      document.getElementById('btn-close-chess')?.addEventListener('click', () => {
        document.getElementById('chess-modal')?.classList.remove('active');
      });

      document.getElementById('btn-reset-chess')?.addEventListener('click', () => {
        CHESS.board = [
          ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
          ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, null, null, null, null],
          ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
          ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
        ];
        CHESS.turn = 'white';
        CHESS.selected = null;
        CHESS.validMoves = [];
        CHESS.lastMove = null;
        CHESS.history = [];
        renderChessBoard();
      });

      document.getElementById('btn-sync-chess')?.addEventListener('click', () => {
        const lastNot = CHESS.history[CHESS.history.length - 1] || 'Game Initialized';
        sendMessage(`♟️ Chess Move: ${lastNot}`, 'chess', {
          board: CHESS.board,
          turn: CHESS.turn,
          lastMove: CHESS.lastMove,
          notation: lastNot
        });
        document.getElementById('chess-modal')?.classList.remove('active');
        triggerHaptic(12);
      });
    }

    /* ===== DRAW & DOODLE ENGINE ===== */
    const DOODLE = {
      color: '#82d82f',
      size: 5,
      isDrawing: false,
      hasDrawn: false
    };

    function initDoodleStudio() {
      const canvas = document.getElementById('doodle-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      function getCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return [
          (clientX - rect.left) * (canvas.width / rect.width),
          (clientY - rect.top) * (canvas.height / rect.height)
        ];
      }

      function startDraw(e) {
        DOODLE.isDrawing = true;
        DOODLE.hasDrawn = true;
        const [x, y] = getCoords(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.strokeStyle = DOODLE.color;
        ctx.lineWidth = DOODLE.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }

      function drawMove(e) {
        if (!DOODLE.isDrawing) return;
        e.preventDefault();
        const [x, y] = getCoords(e);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      function stopDraw() {
        if (DOODLE.isDrawing) {
          ctx.closePath();
          DOODLE.isDrawing = false;
        }
      }

      canvas.addEventListener('mousedown', startDraw);
      canvas.addEventListener('mousemove', drawMove);
      canvas.addEventListener('mouseup', stopDraw);
      canvas.addEventListener('mouseleave', stopDraw);

      canvas.addEventListener('touchstart', startDraw, { passive: false });
      canvas.addEventListener('touchmove', drawMove, { passive: false });
      canvas.addEventListener('touchend', stopDraw);

      document.querySelectorAll('.color-swatch').forEach(sw => {
        sw.addEventListener('click', () => {
          document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
          sw.classList.add('active');
          DOODLE.color = sw.getAttribute('data-color');
        });
      });

      document.getElementById('doodle-size')?.addEventListener('input', (e) => {
        DOODLE.size = parseInt(e.target.value) || 5;
      });

      document.getElementById('btn-clear-doodle')?.addEventListener('click', () => {
        ctx.fillStyle = '#05141d';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        DOODLE.hasDrawn = false;
      });

      // Fill dark initial
      ctx.fillStyle = '#05141d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      document.getElementById('btn-close-doodle')?.addEventListener('click', () => {
        document.getElementById('doodle-modal')?.classList.remove('active');
      });

      document.getElementById('btn-send-doodle')?.addEventListener('click', () => {
        if (!DOODLE.hasDrawn) {
          alert('Please draw something on the canvas first!');
          return;
        }
        const dataUrl = canvas.toDataURL('image/png');
        sendMessage('🎨 Hand-drawn Doodle', 'doodle', dataUrl);
        document.getElementById('doodle-modal')?.classList.remove('active');
        triggerHaptic(15);
      });
    }

    /* ===== TRUTH OR DARE ARENA ===== */
    const TOD = {
      mode: 'truth',
      bottleAngle: 0,
      isSpinning: false,
      truths: [
        "What is a secret you have never told anyone online?",
        "What is the biggest lie you ever told to avoid a conversation?",
        "What app do you open first every single morning?",
        "If someone read your entire message history, what would shock them most?",
        "What is the most embarrassing purchase you ever made?",
        "Have you ever ghosted someone and regretted it later?",
        "What is your biggest irrational fear?",
        "What is one thing about yourself you rarely share with friends?",
        "What is the weirdest rumor you ever heard about yourself?",
        "If you had to delete every app except one, which one stays?",
        "What is your guilty pleasure song that nobody knows you like?",
        "What is the most awkward text you ever sent to the wrong person?"
      ],
      dares: [
        "Send a voice note singing the chorus of your favorite song right now!",
        "Send the last photo in your gallery with zero explanation!",
        "Type a paragraph with your eyes closed and send it without correcting typos!",
        "Do 15 pushups or jumping jacks right now and send a voice confirmation!",
        "Change your avatar to a polar bear mascot for the next 24 hours!",
        "Speak in an accent for the next 3 voice notes!",
        "Send a selfie making the funniest face possible right now!",
        "Write a 4-line poem about why sovereign privacy matters and send it!",
        "Drop an audio message doing your best impression of a cartoon character!",
        "Send the weirdest emoji combination you can find in 10 seconds!"
      ]
    };

    function initTodArena() {
      const badge = document.getElementById('tod-badge');
      const promptEl = document.getElementById('tod-prompt-text');
      const bottle = document.getElementById('tod-bottle');
      const btnTruth = document.getElementById('btn-tod-truth');
      const btnDare = document.getElementById('btn-tod-dare');
      const btnSpin = document.getElementById('btn-tod-spin');
      const card = document.getElementById('tod-prompt-card');
      const spinWrap = document.getElementById('bottle-spinner-wrap');

      function setMode(m) {
        TOD.mode = m;
        btnTruth?.classList.toggle('active', m === 'truth');
        btnDare?.classList.toggle('active', m === 'dare');
        btnSpin?.classList.toggle('active', m === 'spin');

        if (m === 'spin') {
          if (card) card.style.display = 'none';
          if (spinWrap) spinWrap.style.display = 'flex';
        } else {
          if (card) card.style.display = 'flex';
          if (spinWrap) spinWrap.style.display = 'none';
          if (badge) {
            badge.textContent = m.toUpperCase();
            badge.className = 'tod-mode-badge ' + m;
          }
          pickRandomPrompt();
        }
      }

      function pickRandomPrompt() {
        const list = TOD.mode === 'dare' ? TOD.dares : TOD.truths;
        const item = list[Math.floor(Math.random() * list.length)];
        if (promptEl) promptEl.textContent = item;
      }

      btnTruth?.addEventListener('click', () => setMode('truth'));
      btnDare?.addEventListener('click', () => setMode('dare'));
      btnSpin?.addEventListener('click', () => setMode('spin'));

      document.getElementById('btn-next-tod')?.addEventListener('click', () => {
        if (TOD.mode === 'spin') spinTheBottle();
        else pickRandomPrompt();
        triggerHaptic(10);
      });

      function spinTheBottle() {
        if (TOD.isSpinning) return;
        TOD.isSpinning = true;
        const extraRot = 1080 + Math.floor(Math.random() * 360);
        TOD.bottleAngle += extraRot;
        if (bottle) {
          bottle.style.transition = 'transform 2.4s cubic-bezier(0.15, 0.85, 0.35, 1)';
          bottle.style.transform = `rotate(${TOD.bottleAngle}deg)`;
        }
        triggerHaptic(20);
        setTimeout(() => {
          TOD.isSpinning = false;
          const picked = Math.random() > 0.5 ? 'dare' : 'truth';
          setMode(picked);
          alert(`Bottle stopped on: ${picked.toUpperCase()}!`);
        }, 2500);
      }

      bottle?.addEventListener('click', spinTheBottle);

      document.getElementById('btn-close-tod')?.addEventListener('click', () => {
        document.getElementById('tod-modal')?.classList.remove('active');
      });

      document.getElementById('btn-send-tod')?.addEventListener('click', () => {
        const text = promptEl?.textContent || 'Truth or Dare Challenge';
        sendMessage(`🎲 ${TOD.mode.toUpperCase()}: ${text}`, 'truth_or_dare', {
          mode: TOD.mode,
          prompt: text
        });
        document.getElementById('tod-modal')?.classList.remove('active');
        triggerHaptic(15);
      });

      window.openTodFromChat = () => {
        document.getElementById('tod-modal')?.classList.add('active');
        setMode('truth');
      };
    }

    /* ===== TRIVIA QUIZ ENGINE ===== */
    const TRIVIA = {
      currentIdx: 0,
      score: 0,
      timerInterval: null,
      questions: [
        {
          q: "Which cryptographic standard guarantees that only sender and recipient can decrypt messages?",
          opts: ["End-to-End Encryption (E2EE)", "Basic TLS in transit only", "Base64 encoding", "Symmetric MD5"],
          ans: 0,
          cat: "CRYPTOGRAPHY"
        },
        {
          q: "What transport protocol powers low-latency sovereign audio and video calls between peers?",
          opts: ["WebRTC Data & Media Streams", "FTP over SSL", "IMAP4 with TLS", "SNMP packets"],
          ans: 0,
          cat: "NETWORKING"
        },
        {
          q: "Which database mode allows concurrent reads without blocking writes in high-performance SQLite?",
          opts: ["WAL (Write-Ahead Logging)", "Exclusive Rollback", "TRUNCATE mode", "Memory Lock"],
          ans: 0,
          cat: "SYSTEMS ARCHITECTURE"
        },
        {
          q: "What is a Duress PIN designed to do in high-security privacy applications?",
          opts: ["Unlock a decoy profile with sanitized clean history", "Wipe the device operating system", "Send SMS to carrier", "Turn on dark mode"],
          ans: 0,
          cat: "SECURITY MOMENTS"
        },
        {
          q: "Why does JChatt avoid requiring phone numbers for account registration?",
          opts: ["To prevent SIM-swapping, metadata correlation, and identity leaks", "Because phone numbers are too long", "To save cloud bandwidth", "Because telecom networks are slow"],
          ans: 0,
          cat: "PRIVACY SOVEREIGNTY"
        }
      ]
    };

    function initTriviaQuiz() {
      const qText = document.getElementById('trivia-question-text');
      const catLabel = document.getElementById('trivia-cat-label');
      const qNum = document.getElementById('trivia-q-num');
      const optsBox = document.getElementById('trivia-opts-container');
      const scoreTally = document.getElementById('trivia-score-tally');
      const timerFill = document.getElementById('trivia-timer-fill');
      const shareBtn = document.getElementById('btn-share-trivia');

      function startQuiz() {
        TRIVIA.currentIdx = 0;
        TRIVIA.score = 0;
        if (shareBtn) shareBtn.style.display = 'none';
        renderQuestion();
      }

      function renderQuestion() {
        clearInterval(TRIVIA.timerInterval);
        if (TRIVIA.currentIdx >= TRIVIA.questions.length) {
          if (qText) qText.textContent = `🎉 Quiz Completed! You scored ${TRIVIA.score} out of ${TRIVIA.questions.length}!`;
          if (catLabel) catLabel.textContent = "FINAL RESULTS";
          if (qNum) qNum.textContent = "Complete";
          if (optsBox) optsBox.innerHTML = '';
          if (timerFill) timerFill.style.width = '100%';
          if (shareBtn) shareBtn.style.display = 'block';
          return;
        }

        const cur = TRIVIA.questions[TRIVIA.currentIdx];
        if (catLabel) catLabel.textContent = cur.cat;
        if (qNum) qNum.textContent = `Question ${TRIVIA.currentIdx + 1} / ${TRIVIA.questions.length}`;
        if (qText) qText.textContent = cur.q;
        if (scoreTally) scoreTally.textContent = `Score: ${TRIVIA.score} / ${TRIVIA.currentIdx}`;

        let timeLeft = 15;
        if (timerFill) {
          timerFill.style.transition = 'none';
          timerFill.style.width = '100%';
          setTimeout(() => {
            timerFill.style.transition = 'width 15s linear';
            timerFill.style.width = '0%';
          }, 50);
        }

        TRIVIA.timerInterval = setInterval(() => {
          timeLeft--;
          if (timeLeft <= 0) {
            clearInterval(TRIVIA.timerInterval);
            handleAnswer(-1);
          }
        }, 1000);

        if (optsBox) {
          optsBox.innerHTML = cur.opts.map((opt, i) => `
            <button class="trivia-opt-btn" data-idx="${i}">
              <span style="opacity:0.6;margin-right:6px">${String.fromCharCode(65 + i)}.</span> ${escapeHtml(opt)}
            </button>
          `).join('');

          optsBox.querySelectorAll('.trivia-opt-btn').forEach(b => {
            b.addEventListener('click', () => {
              const idx = parseInt(b.getAttribute('data-idx'));
              handleAnswer(idx);
            });
          });
        }
      }

      function handleAnswer(choiceIdx) {
        clearInterval(TRIVIA.timerInterval);
        const cur = TRIVIA.questions[TRIVIA.currentIdx];
        const btns = optsBox?.querySelectorAll('.trivia-opt-btn') || [];

        btns.forEach((btn, i) => {
          btn.disabled = true;
          if (i === cur.ans) btn.classList.add('correct');
          if (i === choiceIdx && choiceIdx !== cur.ans) btn.classList.add('wrong');
        });

        if (choiceIdx === cur.ans) {
          TRIVIA.score++;
          playNativeSound('send');
          triggerHaptic(15);
        } else {
          triggerHaptic(30);
        }

        if (scoreTally) scoreTally.textContent = `Score: ${TRIVIA.score} / ${TRIVIA.currentIdx + 1}`;

        setTimeout(() => {
          TRIVIA.currentIdx++;
          renderQuestion();
        }, 1400);
      }

      shareBtn?.addEventListener('click', () => {
        sendMessage(`🧠 Trivia Quiz Score: ${TRIVIA.score} / ${TRIVIA.questions.length}`, 'trivia', {
          score: TRIVIA.score,
          total: TRIVIA.questions.length,
          pct: Math.round((TRIVIA.score / TRIVIA.questions.length) * 100)
        });
        document.getElementById('trivia-modal')?.classList.remove('active');
        triggerHaptic(15);
      });

      document.getElementById('btn-close-trivia')?.addEventListener('click', () => {
        clearInterval(TRIVIA.timerInterval);
        document.getElementById('trivia-modal')?.classList.remove('active');
      });

      window.openTriviaFromChat = () => {
        document.getElementById('trivia-modal')?.classList.add('active');
        startQuiz();
      };
    }

    /* ===== COIN & DICE DECIDER ENGINE ===== */
    const DECIDER = {
      lastResult: 'Heads 👑',
      kind: 'coin'
    };

    function initDecider() {
      const coin = document.getElementById('coin-elem');
      const resText = document.getElementById('decider-result-text');
      const btnFlip = document.getElementById('btn-flip-coin');
      const btnRoll = document.getElementById('btn-roll-dice');
      const btnPost = document.getElementById('btn-post-decider');

      btnFlip?.addEventListener('click', () => {
        DECIDER.kind = 'coin';
        if (coin) {
          coin.textContent = '🪙';
          coin.classList.remove('flipping');
          void coin.offsetWidth;
          coin.classList.add('flipping');
        }
        triggerHaptic(15);

        setTimeout(() => {
          const isHeads = Math.random() > 0.5;
          DECIDER.lastResult = isHeads ? 'Heads 👑' : 'Tails 🪙';
          if (coin) coin.textContent = isHeads ? '👑' : '🪙';
          if (resText) resText.textContent = DECIDER.lastResult;
          playNativeSound('send');
        }, 800);
      });

      btnRoll?.addEventListener('click', () => {
        DECIDER.kind = 'dice';
        if (coin) {
          coin.classList.remove('flipping');
          void coin.offsetWidth;
          coin.classList.add('flipping');
        }
        triggerHaptic(15);

        const diceGlyphs = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        setTimeout(() => {
          const roll = Math.floor(Math.random() * 6);
          DECIDER.lastResult = `Rolled ${roll + 1} (${diceGlyphs[roll]})`;
          if (coin) coin.textContent = diceGlyphs[roll];
          if (resText) resText.textContent = DECIDER.lastResult;
          playNativeSound('send');
        }, 800);
      });

      btnPost?.addEventListener('click', () => {
        sendMessage(`📢 Decider: ${DECIDER.lastResult}`, 'decider', {
          type: DECIDER.kind,
          result: DECIDER.lastResult
        });
        document.getElementById('decider-modal')?.classList.remove('active');
        triggerHaptic(15);
      });

      document.getElementById('btn-close-decider')?.addEventListener('click', () => {
        document.getElementById('decider-modal')?.classList.remove('active');
      });

      window.openDeciderFromChat = () => {
        document.getElementById('decider-modal')?.classList.add('active');
      };
    }
'''

if '/* ===== NATIVE SENSORY FEEDBACK' not in code:
    code = code.replace(
        '/* ===== CHAT SELECTION & MESSAGING ===== */',
        HELPER_ENGINES + '\n    /* ===== CHAT SELECTION & MESSAGING ===== */'
    )
    print("✓ Injected Native Sensory Feedback and Game Engines")

# 6. Update bindChatEvents
old_bind_chat = '''    function bindChatEvents() {
      document.getElementById('btn-back-mobile')?.addEventListener('click', () => {
        document.getElementById('main-pane').classList.remove('mobile-open');
        STATE.activeChat = null;
      });

      const input = document.getElementById('composer-input');
      const sendBtn = document.getElementById('btn-send');

      const doSend = () => {
        const val = input.value.trim();
        if (val) {
          sendMessage(val, 'text');
          input.value = '';
        }
      };

      sendBtn?.addEventListener('click', doSend);
      input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doSend();
      });

      // Sticker drawer
      const stickerBtn = document.getElementById('btn-emoji');
      const drawer = document.getElementById('sticker-drawer');
      stickerBtn?.addEventListener('click', () => {
        drawer?.classList.toggle('open');
      });

      drawer?.querySelectorAll('.sticker-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
          const url = thumb.getAttribute('data-url');
          sendMessage('🎨 Sticker', 'sticker', url);
          drawer.classList.remove('open');
        });
      });

      // Calling buttons
      document.getElementById('btn-voice-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, false);
      });
      document.getElementById('btn-video-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, true);
      });
    }'''

new_bind_chat = '''    function bindChatEvents() {
      document.getElementById('btn-back-mobile')?.addEventListener('click', () => {
        document.getElementById('main-pane').classList.remove('mobile-open');
        STATE.activeChat = null;
      });

      const textarea = document.getElementById('composer-input');
      const sendBtn = document.getElementById('btn-send');

      const doSend = () => {
        const val = textarea.value.trim();
        if (val) {
          sendMessage(val, 'text');
          textarea.value = '';
          textarea.style.height = '22px';
          playNativeSound('send');
          triggerHaptic(12);
        }
      };

      sendBtn?.addEventListener('click', doSend);
      textarea?.addEventListener('input', () => {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
      });
      textarea?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          doSend();
        }
      });

      // Stickers drawer
      const stickerBtn = document.getElementById('btn-emoji');
      const stickerDrawer = document.getElementById('sticker-drawer');
      stickerBtn?.addEventListener('click', () => {
        document.getElementById('games-hub-drawer')?.classList.remove('open');
        stickerDrawer?.classList.toggle('open');
      });

      stickerDrawer?.querySelectorAll('.sticker-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
          const url = thumb.getAttribute('data-url');
          sendMessage('🎨 Sticker', 'sticker', url);
          stickerDrawer.classList.remove('open');
          playNativeSound('send');
          triggerHaptic(10);
        });
      });

      // Games Hub Drawer
      const gamesHubBtn = document.getElementById('btn-games-hub');
      const gamesHubDrawer = document.getElementById('games-hub-drawer');
      const closeGamesHubBtn = document.getElementById('btn-close-games-hub');

      gamesHubBtn?.addEventListener('click', () => {
        stickerDrawer?.classList.remove('open');
        gamesHubDrawer?.classList.toggle('open');
      });

      closeGamesHubBtn?.addEventListener('click', () => {
        gamesHubDrawer?.classList.remove('open');
      });

      // Launchers
      document.getElementById('hub-item-chess')?.addEventListener('click', () => {
        gamesHubDrawer?.classList.remove('open');
        document.getElementById('chess-modal')?.classList.add('active');
        renderChessBoard();
      });

      document.getElementById('hub-item-doodle')?.addEventListener('click', () => {
        gamesHubDrawer?.classList.remove('open');
        document.getElementById('doodle-modal')?.classList.add('active');
      });

      document.getElementById('hub-item-tod')?.addEventListener('click', () => {
        gamesHubDrawer?.classList.remove('open');
        document.getElementById('tod-modal')?.classList.add('active');
      });

      document.getElementById('hub-item-trivia')?.addEventListener('click', () => {
        gamesHubDrawer?.classList.remove('open');
        window.openTriviaFromChat?.();
      });

      document.getElementById('hub-item-decider')?.addEventListener('click', () => {
        gamesHubDrawer?.classList.remove('open');
        document.getElementById('decider-modal')?.classList.add('active');
      });

      // Media / File Attachment
      const attachBtn = document.getElementById('btn-attach-media');
      const fileInput = document.getElementById('media-file-input');

      attachBtn?.addEventListener('click', () => fileInput?.click());
      fileInput?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
          const dataUrl = evt.target.result;
          sendMessage(file.name, 'media', {
            name: file.name,
            size: file.size,
            mime: file.type,
            data: dataUrl
          });
          playNativeSound('send');
          triggerHaptic(15);
        };
        reader.readAsDataURL(file);
      });

      // Calling buttons
      document.getElementById('btn-voice-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, false);
      });
      document.getElementById('btn-video-call')?.addEventListener('click', () => {
        initiateCall(STATE.activeChat.peer, true);
      });
    }'''

if old_bind_chat in code:
    code = code.replace(old_bind_chat, new_bind_chat)
    print("✓ Replaced bindChatEvents with Games Hub, Attachment, and Textarea handlers")

# 7. Update optimistic append in sendMessage to use renderMessageRow
old_opt_append = '''        const timeStr = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const row = document.createElement('div');
        row.className = 'msg-row out';
        row.setAttribute('data-msg-id', tempId);
        row.innerHTML = `
          <div class="msg-bubble">
            ${type === 'sticker' ? `<div class="msg-sticker"><img src="${mediaData}" alt="Sticker"></div>` : `<div>${escapeHtml(text)}</div>`}
            <div class="msg-meta">
              <span>${timeStr}</span>
              <span class="msg-tick">${icon('doubleCheck', 14)}</span>
            </div>
          </div>
        `;
        area.appendChild(row);
        area.scrollTop = area.scrollHeight;'''

new_opt_append = '''        const dummy = document.createElement('div');
        dummy.innerHTML = renderMessageRow(newMsg);
        area.appendChild(dummy.firstElementChild);
        area.scrollTop = area.scrollHeight;'''

if old_opt_append in code:
    code = code.replace(old_opt_append, new_opt_append)
    print("✓ Replaced optimistic append with renderMessageRow")

# 8. Update boot sequence to init games and sync visualViewport
old_boot = '''    /* ===== BOOT SEQUENCE ===== */
    document.addEventListener('DOMContentLoaded', () => {
      renderApp();

      // Animate Splash Screen for 2.1 seconds, then fade out
      setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        if (splash) {
          splash.classList.add('fade-out');
          setTimeout(() => splash.remove(), 400);
        }

        if (STATE.user) {
          connectWebSocket();
        }
      }, 2100);
    });'''

new_boot = '''    /* ===== BOOT SEQUENCE ===== */
    document.addEventListener('DOMContentLoaded', () => {
      renderApp();

      // Visual Viewport Sync for On-Screen Keyboard
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => {
          document.documentElement.style.setProperty('--vvh', `${window.visualViewport.height}px`);
          const area = document.getElementById('messages-area');
          if (area) area.scrollTop = area.scrollHeight;
        });
        window.visualViewport.addEventListener('scroll', () => {
          window.scrollTo(0, 0);
        });
      }

      // Initialize In-Chat Game Engines
      initChessGame();
      initDoodleStudio();
      initTodArena();
      initTriviaQuiz();
      initDecider();

      // Animate Splash Screen for 2.1 seconds, then fade out
      setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        if (splash) {
          splash.classList.add('fade-out');
          setTimeout(() => splash.remove(), 400);
        }

        if (STATE.user) {
          connectWebSocket();
        }
      }, 2100);
    });'''

if old_boot in code:
    code = code.replace(old_boot, new_boot)
    print("✓ Updated Boot sequence with game initializations and visualViewport")

# 9. In WebSocket message handling, trigger sound & haptics and chess board sync
old_ws_msg = '''              if (STATE.activeChat && STATE.activeChat.id === chatId) {
                fetchMessages(chatId);
              }'''

new_ws_msg = '''              if (STATE.activeChat && STATE.activeChat.id === chatId) {
                fetchMessages(chatId);
                playNativeSound('receive');
                triggerHaptic(12);
              }
              if (msg.type === 'chess' && msg.media_data) {
                const md = typeof msg.media_data === 'string' ? JSON.parse(msg.media_data) : msg.media_data;
                if (md.board) {
                  CHESS.board = md.board;
                  CHESS.turn = md.turn || CHESS.turn;
                  CHESS.lastMove = md.lastMove || null;
                  renderChessBoard();
                }
              }'''

if old_ws_msg in code:
    code = code.replace(old_ws_msg, new_ws_msg)
    print("✓ Added WebSocket sound, haptics, and live chess board sync")

# Write out the updated build_ultimate_jchatt.py
with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(code)

print("Saved updated build_ultimate_jchatt.py successfully!")
