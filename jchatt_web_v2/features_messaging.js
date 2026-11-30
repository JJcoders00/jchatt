/* ===== JCHATT ADVANCED MESSAGING & CONVERSATION SUITE =====
 * WhatsApp / Telegram-grade message interaction features for JChatt.
 * 
 * Features:
 *  1. Message Quote & Reply (Reply pill above input, quoted snippet in bubble, scroll-to-quote)
 *  2. Quick Emoji Reactions (👍, ❤️, 😂, 😮, 😢, 🔥 with interactive reaction drawer & badge counters)
 *  3. Link Preview Card Generator (URL parser, Google favicon, domain & metadata preview cards)
 *  4. Text Formatting Parser (*bold*, _italic_, ~strikethrough~, `code`, ```codeblock```)
 *  5. Chat Organization (Pinning to top, Muting notifications 🔕, Mark as unread ✉️, Context menu)
 * 
 * Exported onto: win.MessagingFeatures
 */

(function (root) {
  'use strict';

  const win = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});

  // --- STYLESHEET (WhatsApp & Telegram Production Grade) ---
  const CSS = `
/* ===== JCHATT MESSAGING FEATURES CSS ===== */

/* 1. Quote & Reply */
.wa-bubble {
  position: relative;
}

.wa-quote-block {
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.18);
  border-left: 4px solid var(--wa-emerald);
  border-radius: 6px;
  padding: 5px 9px;
  margin-bottom: 6px;
  cursor: pointer;
  user-select: none;
  transition: background 0.15s ease, transform 0.1s ease;
  max-width: 100%;
  overflow: hidden;
}

[data-theme="light"] .wa-quote-block {
  background: rgba(0, 0, 0, 0.06);
}

.wa-quote-block:hover {
  background: rgba(0, 0, 0, 0.28);
  transform: translateY(-1px);
}

[data-theme="light"] .wa-quote-block:hover {
  background: rgba(0, 0, 0, 0.1);
}

.wa-quote-sender {
  font-size: 12px;
  font-weight: 700;
  color: var(--wa-emerald);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wa-quote-snippet {
  font-size: 12px;
  color: var(--wa-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

/* Reply Preview Pill above Input */
.wa-reply-preview-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--wa-header);
  border-left: 4px solid var(--wa-emerald);
  border-top: 1px solid var(--wa-line);
  padding: 8px 14px;
  gap: 12px;
  animation: waSlideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.12);
  z-index: 10;
}

@keyframes waSlideUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.wa-reply-info {
  min-width: 0;
  flex: 1;
}

.wa-reply-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--wa-emerald);
  margin-bottom: 2px;
}

.wa-reply-snippet {
  font-size: 12px;
  color: var(--wa-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wa-reply-close-btn {
  background: transparent;
  border: none;
  color: var(--wa-text-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  transition: background 0.15s, color 0.15s;
}

.wa-reply-close-btn:hover {
  background: var(--wa-in);
  color: var(--wa-text);
}

/* 2. Message Actions & Quick Reactions */
.wa-bubble-actions {
  position: absolute;
  top: -12px;
  right: 8px;
  display: none;
  align-items: center;
  gap: 3px;
  background: var(--wa-card);
  border: 1px solid var(--wa-line);
  border-radius: 18px;
  padding: 2px 6px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
  z-index: 20;
  animation: waFadeIn 0.14s ease-out;
}

.wa-bubble-row:hover .wa-bubble-actions {
  display: flex;
}

@media (hover: none) {
  .wa-bubble-actions {
    display: none;
  }
  .wa-bubble-row:active .wa-bubble-actions,
  .wa-bubble-row.active .wa-bubble-actions {
    display: flex;
  }
}

.wa-bubble-action-btn {
  background: transparent;
  border: none;
  font-size: 13.5px;
  cursor: pointer;
  padding: 3px 5px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: var(--wa-text-muted);
  transition: transform 0.12s, color 0.12s, background 0.12s;
  line-height: 1;
}

.wa-bubble-action-btn:hover {
  transform: scale(1.22);
  color: var(--wa-text);
  background: var(--wa-in);
}

/* Reaction Picker Drawer */
.wa-reaction-picker-drawer {
  position: absolute;
  bottom: calc(100% + 8px);
  right: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--wa-card);
  border: 1px solid var(--wa-line);
  border-radius: 28px;
  padding: 5px 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  z-index: 50;
  animation: waReactionPop 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  backdrop-filter: blur(10px);
}

@keyframes waReactionPop {
  0% { transform: scale(0.6) translateY(10px); opacity: 0; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}

@keyframes waFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.wa-reaction-emoji-btn {
  font-size: 22px;
  cursor: pointer;
  border: none;
  background: transparent;
  padding: 4px 6px;
  border-radius: 50%;
  transition: transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: grid;
  place-items: center;
  user-select: none;
}

.wa-reaction-emoji-btn:hover {
  transform: scale(1.4);
}

/* Attached Reaction Badges */
.wa-reaction-badges-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
  align-items: center;
}

.wa-reaction-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--wa-header);
  border: 1px solid var(--wa-line);
  border-radius: 12px;
  padding: 1px 7px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--wa-text);
  cursor: pointer;
  user-select: none;
  transition: transform 0.12s, border-color 0.15s, background 0.15s;
}

.wa-reaction-pill:hover {
  transform: scale(1.08);
}

.wa-reaction-pill.reacted {
  border-color: var(--wa-emerald);
  background: rgba(0, 168, 132, 0.18);
  color: var(--wa-emerald);
}

.wa-reaction-emoji-glyph {
  font-size: 13.5px;
  line-height: 1;
}

.wa-reaction-count {
  font-size: 11px;
}

/* 3. Link Preview Card */
.wa-link-preview-card {
  display: block;
  text-decoration: none;
  background: rgba(0, 0, 0, 0.16);
  border-left: 3px solid var(--wa-emerald);
  border-radius: 8px;
  margin-top: 6px;
  padding: 8px 10px;
  transition: background 0.15s ease, transform 0.1s ease;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

[data-theme="light"] .wa-link-preview-card {
  background: rgba(0, 0, 0, 0.05);
}

.wa-link-preview-card:hover {
  background: rgba(0, 0, 0, 0.26);
  transform: translateY(-1px);
}

[data-theme="light"] .wa-link-preview-card:hover {
  background: rgba(0, 0, 0, 0.09);
}

.wa-link-site {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--wa-text-muted);
  margin-bottom: 3px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.wa-link-favicon {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  object-fit: contain;
  flex: none;
}

.wa-link-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--wa-text);
  margin-bottom: 3px;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wa-link-desc {
  font-size: 11.5px;
  color: var(--wa-text-muted);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 4. Text Formatting */
.wa-fmt-bold {
  font-weight: 700;
  color: var(--wa-text);
}

.wa-fmt-italic {
  font-style: italic;
}

.wa-fmt-strike {
  text-decoration: line-through;
  opacity: 0.85;
}

.wa-code-inline {
  font-family: 'SF Mono', Consolas, Monaco, monospace;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.28);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--wa-tick-read);
  word-break: break-all;
}

[data-theme="light"] .wa-code-inline {
  background: rgba(0, 0, 0, 0.08);
  color: #0b5c71;
}

.wa-code-block {
  font-family: 'SF Mono', Consolas, Monaco, monospace;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.35);
  padding: 8px 10px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 6px 0;
  color: var(--wa-tick-read);
  white-space: pre-wrap;
  border-left: 2px solid var(--wa-emerald);
}

[data-theme="light"] .wa-code-block {
  background: rgba(0, 0, 0, 0.08);
  color: #0b5c71;
}

.wa-inline-link {
  color: var(--wa-tick-read);
  text-decoration: underline;
  text-underline-offset: 2px;
  word-break: break-all;
  transition: opacity 0.15s;
}

.wa-inline-link:hover {
  opacity: 0.8;
}

/* 5. Chat Item Badges & Context Menu */
.wa-chat-pin-icon {
  display: inline-flex;
  align-items: center;
  color: var(--wa-emerald);
  margin-left: 4px;
  flex: none;
}

.wa-chat-mute-icon {
  display: inline-flex;
  align-items: center;
  color: var(--wa-text-muted);
  margin-left: 4px;
  flex: none;
}

.wa-chat-options-trigger {
  background: transparent;
  border: none;
  color: var(--wa-text-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.15s, background 0.15s;
  flex: none;
  margin-left: 4px;
}

.wa-chat-item:hover .wa-chat-options-trigger {
  opacity: 1;
}

@media (hover: none) {
  .wa-chat-options-trigger {
    opacity: 0.85;
  }
}

.wa-chat-options-trigger:hover {
  background: var(--wa-in);
  color: var(--wa-text);
}

/* Chat Context Menu */
.wa-chat-context-menu {
  position: fixed;
  z-index: 5000;
  background: var(--wa-card);
  border: 1px solid var(--wa-line);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  min-width: 190px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  animation: waFadeIn 0.15s ease-out;
  backdrop-filter: blur(12px);
}

.wa-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 12px;
  background: transparent;
  border: none;
  color: var(--wa-text);
  font-size: 13.5px;
  font-weight: 500;
  font-family: inherit;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: background 0.12s, color 0.12s;
}

.wa-menu-item:hover {
  background: var(--wa-in);
  color: var(--wa-emerald);
}

/* Highlight pulse when scrolling to quoted message */
@keyframes waHighlightPulse {
  0% { box-shadow: 0 0 0 4px var(--wa-emerald); }
  50% { box-shadow: 0 0 0 8px rgba(0, 168, 132, 0.4); }
  100% { box-shadow: 0 0 0 0 transparent; }
}

.wa-bubble.highlighted {
  animation: waHighlightPulse 1.2s ease-out;
}
`;

  // Standard Reaction Emojis
  const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

  // State Management
  const state = {
    replyTarget: null,         // { chatId, msgId, senderName, text }
    activeReactionPicker: null, // msgId
    activeContextMenu: null,   // { chatId, x, y }
    urlCache: {}
  };

  // Helper: HTML Escaper
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- 1. TEXT FORMATTING PARSER ---
  /**
   * Safely parses WhatsApp/Telegram markdown text:
   *  - *bold* -> <strong>
   *  - _italic_ -> <em>
   *  - ~strikethrough~ -> <del>
   *  - `monospace` -> <code>
   *  - ```code block``` -> <pre><code>
   * Protects URLs and escapes HTML to prevent XSS.
   */
  function parseFormatting(rawText) {
    if (!rawText) return '';

    // First escape HTML
    let text = escapeHtml(rawText);

    // Tokens store
    const tokens = [];
    const saveToken = (html) => {
      const token = `__WA_TOKEN_${tokens.length}__`;
      tokens.push(html);
      return token;
    };

    // 1. Extract and protect Multi-line Code blocks: ```code```
    text = text.replace(/```([\s\S]*?)```/g, (_, code) => {
      return saveToken(`<pre class="wa-code-block"><code>${code}</code></pre>`);
    });

    // 2. Extract and protect Inline Code: `code`
    text = text.replace(/`([^`\r\n]+)`/g, (_, code) => {
      return saveToken(`<code class="wa-code-inline">${code}</code>`);
    });

    // 3. Extract and protect URLs
    const urlRegex = /(https?:\/\/[^\s<>"'{}|\\^`]+)/gi;
    text = text.replace(urlRegex, (url) => {
      const linkHtml = `<a href="${url}" target="_blank" rel="noopener noreferrer" class="wa-inline-link">${url}</a>`;
      return saveToken(linkHtml);
    });

    // 4. Bold: *text* (word boundary or punctuation aware)
    text = text.replace(/(^|[\s.,!?;:()[\]{}'"~_])\*([^*\r\n\s]+|[^*\r\n\s].*?[^*\r\n\s])\*(?=$|[\s.,!?;:()[\]{}'"~_])/g, '$1<strong class="wa-fmt-bold">$2</strong>');

    // 5. Italic: _text_
    text = text.replace(/(^|[\s.,!?;:()[\]{}'"*~])_([^_\r\n\s]+|[^_\r\n\s].*?[^_\r\n\s])_(?=$|[\s.,!?;:()[\]{}'"*~])/g, '$1<em class="wa-fmt-italic">$2</em>');

    // 6. Strikethrough: ~text~
    text = text.replace(/(^|[\s.,!?;:()[\]{}'"*_])~([^~\r\n\s]+|[^~\r\n\s].*?[^~\r\n\s])~(?=$|[\s.,!?;:()[\]{}'"*_])/g, '$1<del class="wa-fmt-strike">$2</del>');

    // 7. Restore tokens in reverse order
    for (let i = 0; i < tokens.length; i++) {
      text = text.replace(`__WA_TOKEN_${i}__`, tokens[i]);
    }

    return text;
  }

  // --- 2. LINK PREVIEW CARD GENERATOR ---
  /**
   * Parses URLs and generates rich metadata for link cards
   */
  function extractUrls(text) {
    if (!text) return [];
    const urlRegex = /(https?:\/\/[^\s<>"'{}|\\^`]+)/gi;
    const matches = text.match(urlRegex);
    return matches ? Array.from(new Set(matches)) : [];
  }

  function generateLinkPreview(rawUrl) {
    if (!rawUrl) return null;
    if (state.urlCache[rawUrl]) return state.urlCache[rawUrl];

    try {
      const parsed = new URL(rawUrl);
      const domain = parsed.hostname.replace(/^www\./, '');
      const path = parsed.pathname;
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;

      let title = domain;
      let description = `Visit ${domain} · Secure web resource`;

      // Smart authentic domain metadata heuristics
      if (domain.includes('github.com')) {
        const parts = path.split('/').filter(Boolean);
        if (parts.length >= 2) {
          title = `${parts[0]}/${parts[1]}`;
          description = 'GitHub repository · Source code and collaboration';
        } else if (parts.length === 1) {
          title = `${parts[0]} on GitHub`;
          description = 'GitHub developer profile & repositories';
        } else {
          title = 'GitHub · Where software is built';
          description = 'Over 100M developers collaborate on code and host projects.';
        }
      } else if (domain.includes('youtube.com') || domain.includes('youtu.be')) {
        title = 'YouTube';
        description = 'Enjoy the videos and music you love on YouTube.';
      } else if (domain.includes('wikipedia.org')) {
        const slug = path.replace(/^\/wiki\//, '').replace(/_/g, ' ');
        title = slug ? decodeURIComponent(slug) + ' - Wikipedia' : 'Wikipedia, the free encyclopedia';
        description = 'The free collaborative encyclopedia.';
      } else if (domain.includes('twitter.com') || domain.includes('x.com')) {
        title = 'X (formerly Twitter)';
        description = 'Breaking news, real-time updates, and conversations.';
      } else if (domain.includes('reddit.com')) {
        const parts = path.split('/').filter(Boolean);
        if (parts.length >= 2 && parts[0] === 'r') {
          title = `r/${parts[1]} on Reddit`;
          description = 'Community discussions and trending topics.';
        } else {
          title = 'Reddit · Dive into anything';
          description = 'Network of communities where people dive into interests.';
        }
      } else if (domain.includes('news.ycombinator.com')) {
        title = 'Hacker News';
        description = 'Tech news, startups, and engineering discussions.';
      } else {
        const segments = path.split('/').filter(Boolean);
        if (segments.length > 0) {
          const last = segments[segments.length - 1].replace(/[-_]/g, ' ').replace(/\.[a-z0-9]+$/i, '');
          if (last && last.length > 2) {
            title = last.charAt(0).toUpperCase() + last.slice(1) + ' · ' + domain;
          } else {
            title = domain.charAt(0).toUpperCase() + domain.slice(1);
          }
        } else {
          title = domain.charAt(0).toUpperCase() + domain.slice(1);
        }
      }

      const preview = {
        url: rawUrl,
        domain,
        faviconUrl,
        title,
        description
      };
      state.urlCache[rawUrl] = preview;
      return preview;
    } catch (e) {
      return null;
    }
  }

  function renderLinkPreviewCard(preview) {
    if (!preview) return '';
    return `
      <a href="${escapeHtml(preview.url)}" target="_blank" rel="noopener noreferrer" class="wa-link-preview-card" title="Open ${escapeHtml(preview.url)}">
        <div class="wa-link-site">
          <img class="wa-link-favicon" src="${escapeHtml(preview.faviconUrl)}" alt="" onerror="this.style.display='none'">
          <span>${escapeHtml(preview.domain)}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-left:auto;opacity:0.65"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3"/></svg>
        </div>
        <div class="wa-link-title">${escapeHtml(preview.title)}</div>
        <div class="wa-link-desc">${escapeHtml(preview.description)}</div>
      </a>
    `;
  }

  function formatMessageContent(rawText) {
    const formatted = parseFormatting(rawText);
    const urls = extractUrls(rawText);
    let cardHtml = '';
    if (urls.length > 0) {
      const preview = generateLinkPreview(urls[0]);
      if (preview) {
        cardHtml = renderLinkPreviewCard(preview);
      }
    }
    return {
      formattedHtml: formatted,
      cardHtml: cardHtml,
      hasUrls: urls.length > 0
    };
  }

  // --- 3. MESSAGE QUOTE & REPLY ---
  function setReplyTarget(chatId, msgId, senderName, text) {
    state.replyTarget = {
      chatId: chatId || (typeof window !== 'undefined' && win.STATE && win.STATE.chatId),
      msgId: msgId,
      senderName: senderName || 'Contact',
      text: text || ''
    };
    if (typeof document !== 'undefined') {
      renderReplyPreviewPill();
      const inp = document.getElementById('msgInput');
      if (inp) inp.focus();
    }
  }

  function clearReplyTarget() {
    state.replyTarget = null;
    if (typeof document !== 'undefined') {
      const pill = document.getElementById('waReplyPreviewBar');
      if (pill) pill.remove();
    }
  }

  function getReplyTarget() {
    return state.replyTarget;
  }

  function renderReplyPreviewPill() {
    if (typeof document === 'undefined') return;
    const target = state.replyTarget;
    let pill = document.getElementById('waReplyPreviewBar');
    if (!target) {
      if (pill) pill.remove();
      return;
    }

    const inputBar = document.querySelector('.wa-input-bar, .winp');
    if (!inputBar) return;

    const html = `
      <div id="waReplyPreviewBar" class="wa-reply-preview-pill">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--wa-emerald)" stroke-width="2.2" style="flex:none"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v2"/></svg>
          <div class="wa-reply-info">
            <div class="wa-reply-title">Replying to ${escapeHtml(target.senderName)}</div>
            <div class="wa-reply-snippet">${escapeHtml(target.text)}</div>
          </div>
        </div>
        <button class="wa-reply-close-btn" data-act="cancel-reply" title="Cancel Reply">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    `;

    if (pill) {
      pill.outerHTML = html;
    } else {
      inputBar.insertAdjacentHTML('beforebegin', html);
    }
  }

  function renderQuoteSnippet(quote) {
    if (!quote || !quote.text) return '';
    return `
      <div class="wa-quote-block" data-act="scroll-to-quote" data-targetid="${escapeHtml(quote.id || '')}" title="Click to view original message">
        <div class="wa-quote-sender">${escapeHtml(quote.senderName || 'Contact')}</div>
        <div class="wa-quote-snippet">${escapeHtml(quote.text)}</div>
      </div>
    `;
  }

  function scrollToMessage(msgId) {
    if (!msgId) return;
    const bubble = document.querySelector(`.wa-bubble[data-msgid="${msgId}"]`);
    if (bubble) {
      bubble.scrollIntoView({ behavior: 'smooth', block: 'center' });
      bubble.classList.add('highlighted');
      setTimeout(() => bubble.classList.remove('highlighted'), 1500);
    }
  }

  // --- 4. QUICK EMOJI REACTIONS ---
  function renderReactionPicker(msgId) {
    return `
      <div class="wa-reaction-picker-drawer" data-msgid="${escapeHtml(msgId)}">
        ${REACTION_EMOJIS.map(e => `
          <button class="wa-reaction-emoji-btn" data-act="add-reaction" data-emoji="${e}" data-msgid="${escapeHtml(msgId)}" title="${e}">${e}</button>
        `).join('')}
      </div>
    `;
  }

  function renderReactionBadges(reactions, msgId) {
    if (!reactions || typeof reactions !== 'object') return '';
    const keys = Object.keys(reactions);
    if (keys.length === 0) return '';

    const myId = (win.STATE && win.STATE.user && (win.STATE.user.peerId || win.STATE.user.name)) || 'me';

    let badgesHtml = '';
    for (const emoji of keys) {
      const val = reactions[emoji];
      let count = 0;
      let reacted = false;
      let userList = [];

      if (Array.isArray(val)) {
        count = val.length;
        reacted = val.includes(myId);
        userList = val;
      } else if (typeof val === 'number') {
        count = val;
        reacted = false;
      }

      if (count > 0) {
        badgesHtml += `
          <button class="wa-reaction-pill ${reacted ? 'reacted' : ''}" data-act="toggle-reaction" data-emoji="${escapeHtml(emoji)}" data-msgid="${escapeHtml(msgId)}" title="${escapeHtml(userList.join(', ') || emoji)}">
            <span class="wa-reaction-emoji-glyph">${emoji}</span>
            ${count > 1 ? `<span class="wa-reaction-count">${count}</span>` : ''}
          </button>
        `;
      }
    }

    if (!badgesHtml) return '';
    return `<div class="wa-reaction-badges-row">${badgesHtml}</div>`;
  }

  function toggleReaction(chatId, msgId, emoji) {
    const cId = chatId || (win.STATE && win.STATE.chatId);
    if (!cId || !win.MSGS || !win.MSGS[cId]) return;

    const list = win.MSGS[cId];
    const msg = list.find(m => m[4] === msgId);
    if (!msg) return;

    if (!msg[6] || typeof msg[6] !== 'object') {
      msg[6] = {};
    }

    const myId = (win.STATE && win.STATE.user && (win.STATE.user.peerId || win.STATE.user.name)) || 'me';
    let users = msg[6][emoji];
    if (!Array.isArray(users)) {
      users = typeof users === 'number' && users > 0 ? Array(users).fill('peer') : [];
    }

    const idx = users.indexOf(myId);
    if (idx >= 0) {
      users.splice(idx, 1);
    } else {
      users.push(myId);
    }

    if (users.length === 0) {
      delete msg[6][emoji];
    } else {
      msg[6][emoji] = users;
    }

    if (win.saveLocalDatabase) win.saveLocalDatabase();

    // Broadcast reaction over P2P mesh
    if (win.P2PMesh && cId !== 'saved') {
      win.P2PMesh.send({
        to: cId,
        type: 'reaction',
        msgId: msgId,
        emoji: emoji,
        users: msg[6][emoji] || []
      });
    }

    if (win.Sounds && win.Sounds.playPop) win.Sounds.playPop();

    // Re-render or update bubble
    if (win.render) {
      win.render();
    }
  }

  function addReaction(chatId, msgId, emoji) {
    toggleReaction(chatId, msgId, emoji);
  }

  function removeReaction(chatId, msgId, emoji) {
    toggleReaction(chatId, msgId, emoji);
  }

  function getReactions(chatId, msgId) {
    const cId = chatId || (win.STATE && win.STATE.chatId);
    if (!cId || !win.MSGS || !win.MSGS[cId]) return {};
    const msg = win.MSGS[cId].find(m => m[4] === msgId);
    return (msg && msg[6]) || {};
  }

  // --- 5. CHAT ORGANIZATION (Pinning, Muting, Mark Unread) ---
  function sortChats(chats) {
    if (!chats || !Array.isArray(chats)) return chats;
    return chats.sort((a, b) => {
      // Pinned chats (fav: true) always first
      const aFav = !!a.fav;
      const bFav = !!b.fav;
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      return 0;
    });
  }

  function pinChat(chatId, isPinned) {
    if (!win.CHATS) return;
    const c = win.CHATS.find(x => x.id === chatId);
    if (!c) return;
    c.fav = (typeof isPinned === 'boolean') ? isPinned : !c.fav;
    sortChats(win.CHATS);
    if (win.saveLocalDatabase) win.saveLocalDatabase();
    if (win.render) win.render();
    if (win.toast) win.toast(c.fav ? '📌 Chat pinned to top' : 'Chat unpinned');
  }

  function togglePin(chatId) {
    pinChat(chatId);
  }

  function muteChat(chatId, isMuted) {
    if (!win.CHATS) return;
    const c = win.CHATS.find(x => x.id === chatId);
    if (!c) return;
    c.muted = (typeof isMuted === 'boolean') ? isMuted : !c.muted;
    if (win.saveLocalDatabase) win.saveLocalDatabase();
    if (win.render) win.render();
    if (win.toast) win.toast(c.muted ? '🔕 Notifications muted' : '🔔 Notifications unmuted');
  }

  function toggleMute(chatId) {
    muteChat(chatId);
  }

  function markUnread(chatId, isUnread) {
    if (!win.CHATS) return;
    const c = win.CHATS.find(x => x.id === chatId);
    if (!c) return;
    const setUnread = (typeof isUnread === 'boolean') ? isUnread : !(c.u > 0);
    c.u = setUnread ? 1 : 0;
    if (win.saveLocalDatabase) win.saveLocalDatabase();
    if (win.render) win.render();
    if (win.toast) win.toast(c.u > 0 ? '✉️ Marked as unread' : 'Marked as read');
  }

  function toggleUnread(chatId) {
    markUnread(chatId);
  }

  // Chat Item Context Menu
  function openContextMenu(chatId, x, y) {
    if (typeof document === 'undefined') return;
    closeContextMenu();
    const c = (typeof window !== 'undefined' && win.CHATS ? win.CHATS : []).find(x => x.id === chatId);
    if (!c) return;

    state.activeContextMenu = { chatId, x, y };

    const menu = document.createElement('div');
    menu.id = 'waChatContextMenu';
    menu.className = 'wa-chat-context-menu';
    menu.style.left = `${Math.min(x, win.innerWidth - 210)}px`;
    menu.style.top = `${Math.min(y, win.innerHeight - 170)}px`;

    menu.innerHTML = `
      <button class="wa-menu-item" data-act="ctx-pin" data-id="${escapeHtml(c.id)}">
        <span>${c.fav ? '📌' : '📍'}</span>
        <span>${c.fav ? 'Unpin Chat' : 'Pin to Top'}</span>
      </button>
      <button class="wa-menu-item" data-act="ctx-mute" data-id="${escapeHtml(c.id)}">
        <span>${c.muted ? '🔔' : '🔕'}</span>
        <span>${c.muted ? 'Unmute Notifications' : 'Mute Notifications'}</span>
      </button>
      <button class="wa-menu-item" data-act="ctx-unread" data-id="${escapeHtml(c.id)}">
        <span>✉️</span>
        <span>${c.u > 0 ? 'Mark as Read' : 'Mark as Unread'}</span>
      </button>
    `;

    document.body.appendChild(menu);
  }

  function closeContextMenu() {
    state.activeContextMenu = null;
    if (typeof document === 'undefined') return;
    const menu = document.getElementById('waChatContextMenu');
    if (menu) menu.remove();
  }

  // --- 6. ENHANCED BUBBLE & CHAT ITEM RENDERERS ---

  /**
   * Complete WhatsApp-grade bubble renderer that incorporates:
   *  - Quoted replies (`m[5]`)
   *  - Rich Markdown text formatting
   *  - Rich link preview cards
   *  - Reactions drawer and badge counters (`m[6]`)
   *  - Hover action toolbar (Reply & React buttons)
   */
  function renderBubble(m, isOut, idx) {
    if (!m) return '';
    const type = m[0];
    const rawContent = m[1] || '';
    const time = m[2] || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const status = m[3] || 'delivered';
    const msgId = m[4] || ('msg_' + idx);
    const quoteData = m[5] || null;
    const reactions = m[6] || null;

    if (type === 'sys') {
      const lockIcon = (win.ic && win.ic('lock', 13)) || '🔒';
      return `
        <div class="wa-sys-banner">
          ${lockIcon}
          <span>${escapeHtml(rawContent)}</span>
        </div>
      `;
    }

    const out = (type === 'out');
    const tickIcon = (win.ic)
      ? (status === 'sent' ? win.ic('check', 14) : win.ic('doublecheck', 14))
      : (status === 'sent' ? '✓' : '✓✓');

    const quoteHtml = renderQuoteSnippet(quoteData);
    const reactionsHtml = renderReactionBadges(reactions, msgId);
    const reactionPickerHtml = (state.activeReactionPicker === msgId) ? renderReactionPicker(msgId) : '';

    const actionsBarHtml = `
      <div class="wa-bubble-actions">
        <button class="wa-bubble-action-btn" data-act="open-reactions" data-msgid="${escapeHtml(msgId)}" data-idx="${idx}" title="React">😊</button>
        <button class="wa-bubble-action-btn" data-act="quote-reply" data-msgid="${escapeHtml(msgId)}" data-idx="${idx}" title="Reply">↩️</button>
      </div>
    `;

    // 1. Polar Bear Sticker
    if (rawContent.startsWith('polar_bear_sticker:')) {
      const url = rawContent.replace('polar_bear_sticker:', '');
      return `
        <div class="wa-bubble-row ${out ? 'out' : 'in'}">
          <div class="wa-bubble wbub ${out ? 'out' : 'in'}" style="background:transparent;box-shadow:none;border:none;padding:4px" data-idx="${idx}" data-msgid="${escapeHtml(msgId)}">
            ${actionsBarHtml}
            ${reactionPickerHtml}
            ${quoteHtml}
            <div style="width:130px;height:130px;position:relative;cursor:pointer" data-act="open-lightbox" data-url="${escapeHtml(url)}">
              <img src="${escapeHtml(url)}" alt="Polar Bear Sticker" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.25))">
            </div>
            <div class="wa-bubble-meta wbtm" style="margin-top:4px">
              <span class="wtm">${time}</span>
              ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
            </div>
            ${reactionsHtml}
          </div>
        </div>
      `;
    }

    // 2. Image Attachment
    if (rawContent.startsWith('img_attachment:')) {
      const raw = rawContent.replace('img_attachment:', '');
      let url = raw;
      let caption = '';
      if (raw.includes('|caption=')) {
        const parts = raw.split('|caption=');
        url = parts[0];
        try { caption = decodeURIComponent(parts[1]); } catch(e) { caption = parts[1]; }
      }
      return `
        <div class="wa-bubble-row ${out ? 'out' : 'in'}">
          <div class="wa-bubble wbub ${out ? 'out' : 'in'}" style="padding:6px" data-idx="${idx}" data-msgid="${escapeHtml(msgId)}">
            ${actionsBarHtml}
            ${reactionPickerHtml}
            ${quoteHtml}
            <div style="max-width:280px;max-height:240px;border-radius:8px;overflow:hidden;cursor:pointer" data-act="open-lightbox" data-url="${escapeHtml(url)}" data-caption="${escapeHtml(caption)}">
              <img src="${escapeHtml(url)}" alt="Photo" style="width:100%;height:100%;object-fit:cover;display:block">
            </div>
            ${caption ? `<div class="vm-photo-caption">${escapeHtml(caption)}</div>` : ''}
            <div class="wa-bubble-meta wbtm" style="margin-top:4px">
              <span class="wtm">${time}</span>
              ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
            </div>
            ${reactionsHtml}
          </div>
        </div>
      `;
    }

    // 3. Voice Memo
    if (rawContent.startsWith('voice_memo:')) {
      const payload = rawContent.replace('voice_memo:', '');
      const parts = payload.split('|');
      const dur = parts[0] || '0:03';
      const audioUrl = parts[1] || '';
      const playIcon = (win.ic && win.ic('play', 16)) || '▶';

      const waveformHtml = (win.VoiceMediaFeatures && win.VoiceMediaFeatures.WaveformScrubber)
        ? win.VoiceMediaFeatures.WaveformScrubber.renderWaveform(audioUrl, dur, msgId)
        : `
          <div class="wa-waveform waveform-container">
            <button class="wa-waveform-play" data-act="play-audio" data-url="${escapeHtml(audioUrl)}">
              ${playIcon}
            </button>
            <div class="wa-wave-bars voice-wave-bars">
              <span class="wa-wave-bar" style="height:12px"></span>
              <span class="wa-wave-bar" style="height:18px"></span>
              <span class="wa-wave-bar" style="height:8px"></span>
              <span class="wa-wave-bar" style="height:22px"></span>
              <span class="wa-wave-bar" style="height:14px"></span>
              <span class="wa-wave-bar" style="height:20px"></span>
              <span class="wa-wave-bar" style="height:10px"></span>
            </div>
            <span style="font-size:11.5px;font-weight:700;color:var(--wa-text-muted);margin-left:4px">${escapeHtml(dur)}</span>
          </div>
        `;

      return `
        <div class="wa-bubble-row ${out ? 'out' : 'in'}">
          <div class="wa-bubble wbub ${out ? 'out' : 'in'}" data-idx="${idx}" data-msgid="${escapeHtml(msgId)}">
            ${actionsBarHtml}
            ${reactionPickerHtml}
            ${quoteHtml}
            ${waveformHtml}
            <div class="wa-bubble-meta wbtm">
              <span class="wtm">${time}</span>
              ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
            </div>
            ${reactionsHtml}
          </div>
        </div>
      `;
    }

    // 4. Standard Formatted Text Message & Rich Link Previews
    const parsed = formatMessageContent(rawContent);

    return `
      <div class="wa-bubble-row ${out ? 'out' : 'in'}">
        <div class="wa-bubble wbub ${out ? 'out' : 'in'}" data-idx="${idx}" data-msgid="${escapeHtml(msgId)}">
          ${actionsBarHtml}
          ${reactionPickerHtml}
          ${quoteHtml}
          <div class="wa-bubble-text wtxt">${parsed.formattedHtml}</div>
          ${parsed.cardHtml}
          <div class="wa-bubble-meta wbtm">
            <span class="wtm">${time}</span>
            ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
          </div>
          ${reactionsHtml}
        </div>
      </div>
    `;
  }

  /**
   * Enhanced chat item renderer with:
   *  - 📌 Pin icon badge
   *  - 🔕 Mute icon badge
   *  - Unread badge counter
   *  - 3-dots chat options menu trigger
   */
  function renderChatItem(c) {
    if (!c) return '';
    const isAct = (win.STATE && win.STATE.chatId === c.id);
    const avatarHtml = (typeof av === 'function') ? av(c.avatarUrl || c.f, 48) : ((win && win.av) ? win.av(c.avatarUrl || c.f, 48) : '');
    const isPinned = !!c.fav;
    const isMuted = !!c.muted;
    const isUnread = (c.u && c.u > 0);

    return `
      <div class="wa-chat-item witem ${isAct ? 'active act' : ''}" data-act="select-chat" data-id="${escapeHtml(c.id)}" data-search="${escapeHtml(c.n)} ${escapeHtml(c.h || '')}">
        <div style="position:relative;flex:none">
          ${avatarHtml}
          ${c.online ? '<div class="wa-online-dot wdot"></div>' : ''}
        </div>
        <div class="wa-item-info wmeta" style="flex:1;min-width:0">
          <div class="wa-item-top wtop" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">
            <div class="wa-item-name wnam" style="font-weight:700;font-size:15px;color:var(--wa-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center">
              <span>${escapeHtml(c.n)}</span>
              ${c.isPeer ? '<span style="font-size:10px;background:var(--wa-emerald);color:#fff;padding:1px 6px;border-radius:6px;margin-left:5px">P2P</span>' : ''}
              ${isPinned ? '<span class="wa-chat-pin-icon" title="Pinned to top">📌</span>' : ''}
              ${isMuted ? '<span class="wa-chat-mute-icon" title="Muted">🔕</span>' : ''}
            </div>
            <div style="display:flex;align-items:center;flex:none;margin-left:6px">
              <span class="wa-item-time wtime" style="font-size:11.5px;color:var(--wa-text-muted)">${escapeHtml(c.t || '')}</span>
              <button class="wa-chat-options-trigger" data-act="open-chat-menu" data-id="${escapeHtml(c.id)}" title="Chat Options">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="12" cy="19" r="2"/></svg>
              </button>
            </div>
          </div>
          <div class="wa-item-bottom wbot" style="display:flex;justify-content:space-between;align-items:center">
            <div class="wa-item-snippet wsnip" style="font-size:13px;color:var(--wa-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1">
              ${escapeHtml(c.last || '')}
            </div>
            ${isUnread ? `<div class="wa-item-badge wbadge" style="background:var(--wa-badge);color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:12px;margin-left:6px;flex:none">${c.u}</div>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  // --- 7. EVENT LISTENERS & INTEGRATION DISPATCHER ---
  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('wa-messaging-features-styles')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'wa-messaging-features-styles';
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
  }

  let initialized = false;

  function init() {
    if (typeof document === 'undefined') return;
    if (initialized) return;
    initialized = true;

    injectStyles();

    // Sort initial chats with pinned on top
    if (win.CHATS) {
      sortChats(win.CHATS);
    }

    // Wrap / override global renderBubble and renderChatItem
    if (win.renderBubble) {
      win._origRenderBubble = win.renderBubble;
    }
    win.renderBubble = renderBubble;

    if (win.renderChatItem) {
      win._origRenderChatItem = win.renderChatItem;
    }
    win.renderChatItem = renderChatItem;

    // CAPTURE PHASE: Intercept Send actions to attach quote metadata
    let pendingQuote = null;

    document.addEventListener('click', (e) => {
      const sendBtn = e.target.closest('.snd, [data-act="send"]');
      if (sendBtn && state.replyTarget) {
        pendingQuote = { ...state.replyTarget };
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.id === 'msgInput' && state.replyTarget) {
        pendingQuote = { ...state.replyTarget };
      }
    }, true);

    // After message is added, attach quote and clear
    const originalSave = win.saveLocalDatabase;
    win.saveLocalDatabase = function () {
      if (pendingQuote && win.STATE && win.STATE.chatId) {
        const cId = win.STATE.chatId;
        const list = win.MSGS && win.MSGS[cId];
        if (list && list.length > 0) {
          const lastMsg = list[list.length - 1];
          if (lastMsg && lastMsg[0] === 'out' && !lastMsg[5]) {
            lastMsg[5] = pendingQuote;
            // Also notify peer if P2P
            if (win.P2PMesh && cId !== 'saved') {
              win.P2PMesh.send({
                to: cId,
                type: 'quote_info',
                msgId: lastMsg[4],
                quote: pendingQuote
              });
            }
          }
        }
        pendingQuote = null;
        clearReplyTarget();
      }
      if (typeof originalSave === 'function') {
        return originalSave.apply(this, arguments);
      }
    };

    // BUBBLE / CLICK DISPATCHER
    document.addEventListener('click', (e) => {
      // 1. Close active reaction picker if clicked outside
      if (state.activeReactionPicker && !e.target.closest('.wa-reaction-picker-drawer') && !e.target.closest('[data-act="open-reactions"]')) {
        state.activeReactionPicker = null;
        if (win.render) win.render();
      }

      // 2. Close active context menu if clicked outside
      if (state.activeContextMenu && !e.target.closest('.wa-chat-context-menu') && !e.target.closest('[data-act="open-chat-menu"]')) {
        closeContextMenu();
      }

      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;

      // Handle Quote Reply Click on Bubble
      if (act === 'quote-reply') {
        e.stopPropagation();
        const msgId = btn.dataset.msgid;
        const cId = win.STATE && win.STATE.chatId;
        const list = (win.MSGS && win.MSGS[cId]) || [];
        const msg = list.find(m => m[4] === msgId) || list[parseInt(btn.dataset.idx, 10)];
        if (!msg) return;

        let senderName = 'Contact';
        if (msg[0] === 'out') {
          senderName = (win.STATE && win.STATE.user && win.STATE.user.name) || 'You';
        } else {
          const c = (win.CHATS || []).find(x => x.id === cId);
          senderName = (c && c.n) || 'Contact';
        }

        let snippet = msg[1] || '';
        if (snippet.startsWith('polar_bear_sticker:')) snippet = '🐻 Sticker';
        else if (snippet.startsWith('img_attachment:')) snippet = '📷 Photo';
        else if (snippet.startsWith('voice_memo:')) snippet = '🎤 Voice note';
        else snippet = snippet.length > 80 ? snippet.slice(0, 80) + '...' : snippet;

        setReplyTarget(cId, msg[4] || msgId, senderName, snippet);
      }

      // Cancel Reply Pill
      else if (act === 'cancel-reply') {
        e.stopPropagation();
        clearReplyTarget();
      }

      // Scroll to Quoted Message
      else if (act === 'scroll-to-quote') {
        e.stopPropagation();
        scrollToMessage(btn.dataset.targetid);
      }

      // Open Reaction Drawer
      else if (act === 'open-reactions') {
        e.stopPropagation();
        const msgId = btn.dataset.msgid;
        state.activeReactionPicker = (state.activeReactionPicker === msgId) ? null : msgId;
        if (win.render) win.render();
      }

      // Add / Toggle Reaction
      else if (act === 'add-reaction' || act === 'toggle-reaction') {
        e.stopPropagation();
        const msgId = btn.dataset.msgid;
        const emoji = btn.dataset.emoji;
        state.activeReactionPicker = null;
        toggleReaction(null, msgId, emoji);
      }

      // Open Chat Item Context Menu (3-dots button)
      else if (act === 'open-chat-menu') {
        e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        openContextMenu(btn.dataset.id, rect.left, rect.bottom + 4);
      }

      // Context Menu Actions
      else if (act === 'ctx-pin') {
        e.stopPropagation();
        const id = btn.dataset.id;
        closeContextMenu();
        togglePin(id);
      } else if (act === 'ctx-mute') {
        e.stopPropagation();
        const id = btn.dataset.id;
        closeContextMenu();
        toggleMute(id);
      } else if (act === 'ctx-unread') {
        e.stopPropagation();
        const id = btn.dataset.id;
        closeContextMenu();
        toggleUnread(id);
      }
    });

    // Right Click Context Menu on Chat Item
    document.addEventListener('contextmenu', (e) => {
      const chatItem = e.target.closest('.wa-chat-item, .witem');
      if (chatItem && chatItem.dataset.id) {
        e.preventDefault();
        openContextMenu(chatItem.dataset.id, e.clientX, e.clientY);
      }
    });

    // Handle P2P Reaction Packets
    if (win.P2PMesh) {
      const origHandlePacket = win.P2PMesh.handlePacket;
      win.P2PMesh.handlePacket = async function (data) {
        if (data && data.type === 'reaction' && data.msgId) {
          const peerId = data.from;
          const list = (win.MSGS && win.MSGS[peerId]) || [];
          const msg = list.find(m => m[4] === data.msgId);
          if (msg) {
            if (!msg[6]) msg[6] = {};
            msg[6][data.emoji] = data.users;
            if (win.saveLocalDatabase) win.saveLocalDatabase();
            if (win.render) win.render();
          }
          return;
        }

        if (data && data.type === 'quote_info' && data.msgId) {
          const peerId = data.from;
          const list = (win.MSGS && win.MSGS[peerId]) || [];
          const msg = list.find(m => m[4] === data.msgId);
          if (msg) {
            msg[5] = data.quote;
            if (win.saveLocalDatabase) win.saveLocalDatabase();
            if (win.render) win.render();
          }
          return;
        }

        if (typeof origHandlePacket === 'function') {
          return origHandlePacket.apply(this, arguments);
        }
      };
    }

    // Suppress pop sound for muted chats
    if (win.Sounds && win.Sounds.playPop) {
      const origPop = win.Sounds.playPop;
      win.Sounds.playPop = function () {
        const activeChat = (win.CHATS || []).find(c => c.id === (win.STATE && win.STATE.chatId));
        if (activeChat && activeChat.muted) {
          return; // muted
        }
        return origPop.apply(this, arguments);
      };
    }
  }

  // Auto-init on DOMContentLoaded or immediately if DOM is ready
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  // --- PUBLIC API EXPORT ---
  const MessagingFeatures = {
    version: '1.0.0',
    CSS: CSS,
    state: state,
    REACTION_EMOJIS: REACTION_EMOJIS,

    // 1. Text Formatting & Markdown Parser
    parseFormatting: parseFormatting,
    extractUrls: extractUrls,
    formatMessageContent: formatMessageContent,
    formatMessageText: (txt) => formatMessageContent(txt).formattedHtml,

    // 2. Link Preview Generator
    generateLinkPreview: generateLinkPreview,
    renderLinkPreviewCard: renderLinkPreviewCard,

    // 3. Message Quote & Reply
    setReplyTarget: setReplyTarget,
    clearReplyTarget: clearReplyTarget,
    getReplyTarget: getReplyTarget,
    renderReplyPreviewPill: renderReplyPreviewPill,
    renderQuoteSnippet: renderQuoteSnippet,
    scrollToMessage: scrollToMessage,

    // 4. Quick Emoji Reactions
    renderReactionPicker: renderReactionPicker,
    renderReactionBadges: renderReactionBadges,
    toggleReaction: toggleReaction,
    addReaction: addReaction,
    removeReaction: removeReaction,
    getReactions: getReactions,

    // 5. Chat Organization
    sortChats: sortChats,
    pinChat: pinChat,
    togglePin: togglePin,
    muteChat: muteChat,
    toggleMute: toggleMute,
    markUnread: markUnread,
    toggleUnread: toggleUnread,
    openContextMenu: openContextMenu,
    closeContextMenu: closeContextMenu,

    // 6. Enhanced Component Renderers
    renderBubble: renderBubble,
    renderChatItem: renderChatItem,
    injectStyles: injectStyles,
    init: init
  };

  root.MessagingFeatures = MessagingFeatures;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MessagingFeatures;
  }
})(typeof window !== 'undefined' ? window : this);
