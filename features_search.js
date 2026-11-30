/**
 * ============================================================================
 * JChatt Universal Search & Discovery Engine
 * ============================================================================
 * MAANG-grade deep search engine for JChatt Sovereign Messenger.
 *
 * Core Capabilities:
 * 1. Deep Message Full-Text Search across all chats in window.MSGS
 * 2. 6 Filter Categories: [All], [Chats], [Messages], [Links], [Media / Photos], [Voice]
 * 3. Jump-to-Message Navigation with smooth scroll & glowing flash highlight
 * 4. High-Performance URL & Web Link Extractor with domain parsing
 * 5. Highlighted snippet extraction with contextual ellipsis
 * 6. Self-contained CSS styles injection & seamless window.SearchEngine export
 */

(function () {
  'use strict';

  // Prevent multiple initializations if already active
  if (window.SearchEngine && window.SearchEngine._initialized) {
    return;
  }

  /* -------------------------------------------------------------------------
   * 1. CSS STYLES INJECTION
   * ------------------------------------------------------------------------- */
  const SEARCH_STYLES = `
  /* JChatt MAANG Universal Search Styles */
  :root {
    --se-emerald: #00a884;
    --se-emerald-rgb: 0, 168, 132;
    --se-highlight-bg: rgba(0, 168, 132, 0.28);
    --se-highlight-border: rgba(0, 168, 132, 0.55);
  }

  [data-theme="light"] {
    --se-highlight-bg: rgba(0, 168, 132, 0.22);
    --se-highlight-border: rgba(0, 168, 132, 0.65);
  }

  /* Search Input Wrapper & Clear Button */
  .wa-search-inner {
    position: relative !important;
    display: flex !important;
    align-items: center !important;
  }

  .se-clear-btn {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    color: var(--wa-text-muted);
    cursor: pointer;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: all 0.15s ease;
    z-index: 5;
  }

  .se-clear-btn:hover {
    color: var(--wa-text);
    background: rgba(255, 255, 255, 0.12);
  }

  /* Category Filter Tabs Bar */
  .se-filter-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px 10px;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    flex: none;
    border-bottom: 1px solid var(--wa-line);
    background: var(--wa-bg);
  }

  .se-filter-bar::-webkit-scrollbar {
    display: none;
  }

  .se-tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 20px;
    border: 1px solid var(--wa-line);
    background: var(--wa-header);
    color: var(--wa-text-muted);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.18s ease;
    flex: none;
    user-select: none;
  }

  .se-tab-btn:hover {
    border-color: var(--se-emerald);
    color: var(--wa-text);
  }

  .se-tab-btn.active {
    background: var(--se-emerald) !important;
    border-color: var(--se-emerald) !important;
    color: #ffffff !important;
    box-shadow: 0 2px 8px rgba(var(--se-emerald-rgb), 0.35);
  }

  .se-tab-badge {
    background: rgba(255, 255, 255, 0.22);
    color: inherit;
    font-size: 10.5px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 10px;
    min-width: 16px;
    text-align: center;
    display: inline-block;
  }

  .se-tab-btn:not(.active) .se-tab-badge {
    background: var(--wa-in);
    color: var(--wa-text-muted);
  }

  /* Search Results List Container */
  .se-results-container {
    flex: 1 1 0%;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 8px 0;
    scrollbar-width: thin;
    scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
  }

  /* Section Header */
  .se-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px 6px;
    font-size: 11.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--se-emerald);
  }

  .se-section-count {
    font-size: 11px;
    color: var(--wa-text-muted);
    font-weight: 600;
  }

  /* Universal Search Result Item */
  .se-result-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    position: relative;
  }

  .se-result-item:hover {
    background: var(--wa-header);
  }

  .se-result-avatar {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    overflow: hidden;
    flex: none;
    position: relative;
    background: var(--wa-in);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .se-result-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .se-result-content {
    flex: 1;
    min-width: 0;
  }

  .se-result-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 2px;
  }

  .se-result-sender {
    font-size: 14px;
    font-weight: 700;
    color: var(--wa-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .se-result-chat-badge {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--wa-text-muted);
    background: var(--wa-in);
    padding: 1px 6px;
    border-radius: 6px;
    flex: none;
  }

  .se-result-time {
    font-size: 11px;
    color: var(--wa-text-muted);
    flex: none;
  }

  .se-result-snippet {
    font-size: 12.5px;
    color: var(--wa-text-muted);
    line-height: 1.4;
    word-break: break-word;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Search Highlight Mark */
  mark.search-highlight {
    background: var(--se-highlight-bg) !important;
    color: var(--se-emerald) !important;
    font-weight: 700 !important;
    padding: 1px 4px !important;
    border-radius: 4px !important;
    border: 1px solid var(--se-highlight-border) !important;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  /* Link Card Item */
  .se-link-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    background: var(--wa-header);
    border: 1px solid var(--wa-line);
    border-radius: 12px;
    padding: 10px 12px;
    margin: 6px 16px;
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .se-link-card:hover {
    border-color: var(--se-emerald);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .se-link-domain-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .se-link-domain {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    color: var(--se-emerald);
  }

  .se-link-url {
    font-size: 12.5px;
    color: var(--wa-text);
    word-break: break-all;
    text-decoration: none;
    font-weight: 500;
  }

  .se-link-url:hover {
    text-decoration: underline;
  }

  .se-link-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: var(--wa-text-muted);
    margin-top: 2px;
  }

  /* Media Thumbnail in Search */
  .se-media-thumb {
    width: 44px;
    height: 44px;
    border-radius: 8px;
    overflow: hidden;
    flex: none;
    background: var(--wa-in);
  }

  .se-media-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* Voice Memo Item in Search */
  .se-voice-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
  }

  .se-voice-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--wa-in);
    padding: 4px 10px;
    border-radius: 14px;
    font-size: 11.5px;
    color: var(--se-emerald);
    font-weight: 700;
  }

  /* Empty Search State */
  .se-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 36px 20px;
    text-align: center;
    color: var(--wa-text-muted);
  }

  .se-empty-icon {
    width: 56px;
    height: 56px;
    margin-bottom: 12px;
    opacity: 0.65;
    border-radius: 50%;
    background: var(--wa-header);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--se-emerald);
  }

  /* FLASH HIGHLIGHT PULSE FOR JUMP-TO-MESSAGE */
  @keyframes searchFlashPulse {
    0% {
      background-color: rgba(0, 168, 132, 0.45) !important;
      box-shadow: 0 0 0 4px rgba(0, 168, 132, 0.75), 0 0 24px rgba(0, 168, 132, 0.5) !important;
      transform: scale(1.02);
    }
    30% {
      background-color: rgba(0, 168, 132, 0.35) !important;
      box-shadow: 0 0 0 6px rgba(0, 168, 132, 0.4), 0 0 30px rgba(0, 168, 132, 0.35) !important;
      transform: scale(1.02);
    }
    70% {
      background-color: rgba(0, 168, 132, 0.18) !important;
      box-shadow: 0 0 0 2px rgba(0, 168, 132, 0.25) !important;
      transform: scale(1);
    }
    100% {
      background-color: transparent !important;
      box-shadow: none !important;
      transform: scale(1);
    }
  }

  .search-flash-highlight {
    animation: searchFlashPulse 2.4s cubic-bezier(0.25, 1, 0.5, 1) forwards !important;
    position: relative !important;
    z-index: 20 !important;
    border-radius: 12px !important;
    transition: all 0.3s ease !important;
  }
  `;

  function injectStyles() {
    if (document.getElementById('jchatt-search-styles')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'jchatt-search-styles';
    styleEl.textContent = SEARCH_STYLES;
    document.head.appendChild(styleEl);
  }

  /* -------------------------------------------------------------------------
   * 2. HELPER UTILITIES
   * ------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function ic(name, size = 16) {
    if (typeof window.ic === 'function') {
      return window.ic(name, size);
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
  }

  function getSenderInfo(chatId, type) {
    const myUser = (window.STATE && window.STATE.user) || {};
    const chat = (window.CHATS || []).find(c => c.id === chatId);

    if (type === 'out') {
      return {
        name: myUser.name || 'You',
        handle: myUser.handle || '@you',
        avatarUrl: myUser.avatarUrl || '',
        isSelf: true
      };
    } else if (type === 'in') {
      return {
        name: chat ? chat.n : (chatId.startsWith('peer_') ? chatId.replace('peer_', '') : chatId),
        handle: chat ? (chat.h || '') : '',
        avatarUrl: chat ? (chat.avatarUrl || chat.f) : '',
        isSelf: false
      };
    } else {
      return {
        name: 'System',
        handle: '@system',
        avatarUrl: '',
        isSelf: false
      };
    }
  }

  /* -------------------------------------------------------------------------
   * 3. HIGHLIGHT & SNIPPET EXTRACTION
   * ------------------------------------------------------------------------- */
  function highlightMatch(text, query) {
    if (!text) return '';
    if (!query || !query.trim()) return escapeHtml(text);
    const safeRegex = new RegExp(`(${escapeRegex(query.trim())})`, 'gi');
    const escaped = escapeHtml(text);
    const queryEscaped = escapeRegex(escapeHtml(query.trim()));
    return escaped.replace(new RegExp(`(${queryEscaped})`, 'gi'), '<mark class="search-highlight">$1</mark>');
  }

  function createHighlightedSnippet(text, query, maxSnippetLen = 95) {
    if (!text) return { snippetHtml: '', rawSnippet: '' };
    const cleanText = text.replace(/^(img_attachment:|polar_bear_sticker:|voice_memo:)/, '');
    if (!query || !query.trim()) {
      const raw = cleanText.length > maxSnippetLen ? cleanText.slice(0, maxSnippetLen) + '…' : cleanText;
      return { snippetHtml: escapeHtml(raw), rawSnippet: raw };
    }

    const lowerText = cleanText.toLowerCase();
    const lowerQuery = query.toLowerCase().trim();
    const matchIdx = lowerText.indexOf(lowerQuery);

    if (matchIdx === -1) {
      const raw = cleanText.length > maxSnippetLen ? cleanText.slice(0, maxSnippetLen) + '…' : cleanText;
      return { snippetHtml: escapeHtml(raw), rawSnippet: raw };
    }

    const queryLen = lowerQuery.length;
    const contextBefore = 32;
    const contextAfter = maxSnippetLen - queryLen - contextBefore;

    let start = Math.max(0, matchIdx - contextBefore);
    let end = Math.min(cleanText.length, matchIdx + queryLen + Math.max(25, contextAfter));

    if (start > 0) {
      const spaceBefore = cleanText.indexOf(' ', start);
      if (spaceBefore !== -1 && spaceBefore < matchIdx) {
        start = spaceBefore + 1;
      }
    }
    if (end < cleanText.length) {
      const spaceAfter = cleanText.lastIndexOf(' ', end);
      if (spaceAfter > matchIdx + queryLen) {
        end = spaceAfter;
      }
    }

    const prefix = (start > 0 ? '… ' : '') + escapeHtml(cleanText.slice(start, matchIdx));
    const matched = escapeHtml(cleanText.slice(matchIdx, matchIdx + queryLen));
    const suffix = escapeHtml(cleanText.slice(matchIdx + queryLen, end)) + (end < cleanText.length ? ' …' : '');

    const snippetHtml = `${prefix}<mark class="search-highlight">${matched}</mark>${suffix}`;
    const rawSnippet = (start > 0 ? '… ' : '') + cleanText.slice(start, end) + (end < cleanText.length ? ' …' : '');

    return { snippetHtml, rawSnippet };
  }

  /* -------------------------------------------------------------------------
   * 4. URL & WEB LINK EXTRACTION
   * ------------------------------------------------------------------------- */
  function extractUrlsFromText(text) {
    if (!text || typeof text !== 'string') return [];
    if (text.startsWith('img_attachment:') || text.startsWith('polar_bear_sticker:') || text.startsWith('voice_memo:')) {
      return [];
    }

    const urlRegex = /(?:https?:\/\/|www\.)[^\s<>"'{}|\\^`[\]]+/gi;
    const matches = text.match(urlRegex) || [];

    return matches.map(raw => {
      const clean = raw.replace(/[.,;:!?)]+$/, '');
      let fullUrl = clean;
      if (clean.toLowerCase().startsWith('www.')) {
        fullUrl = 'https://' + clean;
      }
      let domain = '';
      try {
        const parsed = new URL(fullUrl);
        domain = parsed.hostname;
      } catch (e) {
        domain = clean.split('/')[0];
      }
      return {
        rawUrl: clean,
        fullUrl: fullUrl,
        domain: domain
      };
    });
  }

  /* -------------------------------------------------------------------------
   * 5. CORE SEARCH ENGINE LOGIC
   * ------------------------------------------------------------------------- */
  const SearchEngine = {
    version: '2.0.0-maang',
    _initialized: false,
    currentCategory: 'all', // 'all' | 'chats' | 'messages' | 'links' | 'media' | 'voice'
    currentQuery: '',
    isSearching: false,

    // Public Utilities
    extractUrls: extractUrlsFromText,
    highlightMatch: highlightMatch,
    createHighlightedSnippet: createHighlightedSnippet,

    /**
     * Search Chats / Contacts
     */
    searchChats(query = '') {
      const chats = window.CHATS || [];
      const q = (query || '').toLowerCase().trim();
      if (!q) return chats;

      return chats.filter(c => {
        const name = (c.n || '').toLowerCase();
        const handle = (c.h || '').toLowerCase();
        const last = (c.last || '').toLowerCase();
        const id = (c.id || '').toLowerCase();
        return name.includes(q) || handle.includes(q) || last.includes(q) || id.includes(q);
      });
    },

    /**
     * Deep Full-Text Message Search across all chats in window.MSGS
     */
    searchMessages(query = '') {
      const msgsObj = window.MSGS || {};
      const results = [];
      const q = (query || '').toLowerCase().trim();
      if (!q) return results;

      Object.keys(msgsObj).forEach(chatId => {
        const list = msgsObj[chatId] || [];
        const chat = (window.CHATS || []).find(c => c.id === chatId);
        const chatName = chat ? chat.n : chatId;
        const chatAvatar = chat ? (chat.avatarUrl || chat.f) : '';

        list.forEach((m, idx) => {
          const type = m[0]; // 'in', 'out', 'sys'
          const content = String(m[1] || '');
          const time = m[2] || '';
          const status = m[3] || 'delivered';
          const msgId = m[4] || '';

          let isAttachment = content.startsWith('img_attachment:') ||
                             content.startsWith('polar_bear_sticker:') ||
                             content.startsWith('voice_memo:');

          let searchableText = content;
          if (content.startsWith('img_attachment:')) searchableText = 'Photo image attachment';
          else if (content.startsWith('polar_bear_sticker:')) searchableText = 'Polar bear sticker';
          else if (content.startsWith('voice_memo:')) searchableText = 'Voice memo audio note';

          if (searchableText.toLowerCase().includes(q)) {
            const sender = getSenderInfo(chatId, type);
            const { snippetHtml, rawSnippet } = createHighlightedSnippet(searchableText, q);

            results.push({
              chatId,
              chatName,
              chatAvatar,
              senderName: sender.name,
              senderHandle: sender.handle,
              senderAvatar: sender.avatarUrl,
              isSelf: sender.isSelf,
              type,
              content,
              time,
              status,
              msgId,
              msgIdx: idx,
              snippetHtml,
              rawSnippet,
              isAttachment
            });
          }
        });
      });

      return results;
    },

    /**
     * Extract and search all links across all conversations
     */
    getAllLinks(query = '') {
      const msgsObj = window.MSGS || {};
      const links = [];
      const q = (query || '').toLowerCase().trim();

      Object.keys(msgsObj).forEach(chatId => {
        const list = msgsObj[chatId] || [];
        const chat = (window.CHATS || []).find(c => c.id === chatId);
        const chatName = chat ? chat.n : chatId;
        const chatAvatar = chat ? (chat.avatarUrl || chat.f) : '';

        list.forEach((m, idx) => {
          const type = m[0];
          const content = String(m[1] || '');
          const time = m[2] || '';
          const msgId = m[4] || '';

          const extracted = extractUrlsFromText(content);
          if (extracted.length > 0) {
            const sender = getSenderInfo(chatId, type);

            extracted.forEach(linkItem => {
              const matchesQuery = !q ||
                linkItem.fullUrl.toLowerCase().includes(q) ||
                linkItem.domain.toLowerCase().includes(q) ||
                content.toLowerCase().includes(q) ||
                chatName.toLowerCase().includes(q);

              if (matchesQuery) {
                const { snippetHtml } = createHighlightedSnippet(content, q || linkItem.domain);
                links.push({
                  url: linkItem.fullUrl,
                  displayUrl: linkItem.rawUrl,
                  domain: linkItem.domain,
                  chatId,
                  chatName,
                  chatAvatar,
                  senderName: sender.name,
                  senderAvatar: sender.avatarUrl,
                  isSelf: sender.isSelf,
                  time,
                  msgId,
                  msgIdx: idx,
                  content,
                  snippetHtml
                });
              }
            });
          }
        });
      });

      return links;
    },

    /**
     * Search all photos and stickers
     */
    getAllMedia(query = '') {
      const msgsObj = window.MSGS || {};
      const media = [];
      const q = (query || '').toLowerCase().trim();

      Object.keys(msgsObj).forEach(chatId => {
        const list = msgsObj[chatId] || [];
        const chat = (window.CHATS || []).find(c => c.id === chatId);
        const chatName = chat ? chat.n : chatId;

        list.forEach((m, idx) => {
          const type = m[0];
          const content = String(m[1] || '');
          const time = m[2] || '';
          const msgId = m[4] || '';

          const isPhoto = content.startsWith('img_attachment:');
          const isSticker = content.startsWith('polar_bear_sticker:');

          if (isPhoto || isSticker) {
            const url = isPhoto ? content.replace('img_attachment:', '') : content.replace('polar_bear_sticker:', '');
            const mediaType = isPhoto ? 'Photo' : 'Sticker';

            const matchesQuery = !q ||
              mediaType.toLowerCase().includes(q) ||
              chatName.toLowerCase().includes(q) ||
              (q.includes('photo') && isPhoto) ||
              (q.includes('sticker') && isSticker);

            if (matchesQuery) {
              const sender = getSenderInfo(chatId, type);
              media.push({
                mediaType,
                url,
                chatId,
                chatName,
                senderName: sender.name,
                isSelf: sender.isSelf,
                time,
                msgId,
                msgIdx: idx
              });
            }
          }
        });
      });

      return media;
    },

    /**
     * Search all voice memos
     */
    getAllVoice(query = '') {
      const msgsObj = window.MSGS || {};
      const voice = [];
      const q = (query || '').toLowerCase().trim();

      Object.keys(msgsObj).forEach(chatId => {
        const list = msgsObj[chatId] || [];
        const chat = (window.CHATS || []).find(c => c.id === chatId);
        const chatName = chat ? chat.n : chatId;

        list.forEach((m, idx) => {
          const type = m[0];
          const content = String(m[1] || '');
          const time = m[2] || '';
          const msgId = m[4] || '';

          if (content.startsWith('voice_memo:')) {
            const payload = content.replace('voice_memo:', '');
            const parts = payload.split('|');
            const dur = parts[0] || '0:03';
            const audioUrl = parts[1] || '';

            const matchesQuery = !q ||
              chatName.toLowerCase().includes(q) ||
              q.includes('voice') ||
              q.includes('audio') ||
              q.includes('note');

            if (matchesQuery) {
              const sender = getSenderInfo(chatId, type);
              voice.push({
                dur,
                audioUrl,
                chatId,
                chatName,
                senderName: sender.name,
                isSelf: sender.isSelf,
                time,
                msgId,
                msgIdx: idx
              });
            }
          }
        });
      });

      return voice;
    },

    /**
     * Unified search executing across all categories
     */
    search(query = this.currentQuery, category = this.currentCategory) {
      const q = (query || '').trim();
      const chats = this.searchChats(q);
      const messages = this.searchMessages(q);
      const links = this.getAllLinks(q);
      const media = this.getAllMedia(q);
      const voice = this.getAllVoice(q);

      return {
        query: q,
        category,
        totalCount: chats.length + messages.length + links.length + media.length + voice.length,
        chats,
        messages,
        links,
        media,
        voice
      };
    },

    /* -------------------------------------------------------------------------
     * 6. JUMP-TO-MESSAGE NAVIGATION & FLASH HIGHLIGHT
     * ------------------------------------------------------------------------- */
    jumpToMessage(chatId, msgId, msgIdx) {
      if (!chatId) return;

      // 1. Switch active chat and open conversation
      if (window.STATE) {
        window.STATE.chatId = chatId;
        window.STATE.openChat = 1;
        const c = (window.CHATS || []).find(x => x.id === chatId);
        if (c) c.u = 0;
      }

      // 2. Trigger render to open conversation view
      if (typeof window.render === 'function') {
        window.render();
      }

      // 3. Locate target message element in DOM and animate scroll & flash
      requestAnimationFrame(() => {
        setTimeout(() => {
          let targetEl = null;

          // Attempt lookup by msgId
          if (msgId) {
            targetEl = document.querySelector(`.wa-bubble[data-msgid="${msgId}"]`);
          }

          // Fallback lookup by idx
          if (!targetEl && typeof msgIdx === 'number' && msgIdx >= 0) {
            targetEl = document.querySelector(`.wa-bubble[data-idx="${msgIdx}"]`);
          }

          // Fallback index in chatMsgsList children
          if (!targetEl && typeof msgIdx === 'number') {
            const allBubbles = document.querySelectorAll('#chatMsgsList .wa-bubble');
            if (allBubbles && allBubbles[msgIdx]) {
              targetEl = allBubbles[msgIdx];
            }
          }

          if (targetEl) {
            // Scroll to center smoothly
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Trigger glowing pulse animation
            targetEl.classList.remove('search-flash-highlight');
            void targetEl.offsetWidth; // Reflow
            targetEl.classList.add('search-flash-highlight');

            setTimeout(() => {
              targetEl.classList.remove('search-flash-highlight');
            }, 2600);

            if (typeof window.toast === 'function') {
              const chat = (window.CHATS || []).find(x => x.id === chatId);
              window.toast(`Jumped to message in ${chat ? chat.n : chatId}`);
            }
          }
        }, 60);
      });
    },

    /* -------------------------------------------------------------------------
     * 7. UI RENDERING & DOM INTEGRATION
     * ------------------------------------------------------------------------- */
    setCategory(category) {
      this.currentCategory = category;
      this.isSearching = !!(this.currentQuery && this.currentQuery.trim()) || this.currentCategory !== 'all';
      this.render();
    },

    setQuery(query) {
      this.currentQuery = String(query || '');
      const searchInput = document.getElementById('chatSearchInput');
      if (searchInput && searchInput.value !== this.currentQuery) {
        searchInput.value = this.currentQuery;
      }
      this.isSearching = !!this.currentQuery.trim() || this.currentCategory !== 'all';
      if (window.STATE) {
        window.STATE.searchQuery = this.currentQuery;
      }
      this.render();
    },

    clearSearch() {
      this.currentQuery = '';
      this.currentCategory = 'all';
      this.isSearching = false;
      if (window.STATE) {
        window.STATE.searchQuery = '';
      }

      const input = document.getElementById('chatSearchInput');
      if (input) {
        input.value = '';
      }

      this.render();
    },

    renderFilterTabs(counts) {
      const tabs = [
        { id: 'all', label: 'All', count: counts.totalCount },
        { id: 'chats', label: 'Chats', count: counts.chats.length },
        { id: 'messages', label: 'Messages', count: counts.messages.length },
        { id: 'links', label: 'Links', count: counts.links.length },
        { id: 'media', label: 'Media / Photos', count: counts.media.length },
        { id: 'voice', label: 'Voice', count: counts.voice.length }
      ];

      return `
        <div class="se-filter-bar" id="seFilterTabs">
          ${tabs.map(t => `
            <button class="se-tab-btn ${this.currentCategory === t.id ? 'active' : ''}" data-se-tab="${t.id}">
              <span>${t.label}</span>
              ${t.count !== undefined ? `<span class="se-tab-badge">${t.count}</span>` : ''}
            </button>
          `).join('')}
        </div>
      `;
    },

    renderChatResult(chat, query) {
      const isAct = window.STATE && window.STATE.chatId === chat.id;
      const avatarUrl = chat.avatarUrl || (typeof window.getAvatarUrl === 'function' ? window.getAvatarUrl(chat.f) : '');

      return `
        <div class="wa-chat-item witem ${isAct ? 'active act' : ''}" data-act="select-chat" data-id="${chat.id}" data-search="${escapeHtml(chat.n)} ${escapeHtml(chat.h)}">
          <div style="position:relative;flex:none">
            <span class="wa-item-avatar" style="width:48px;height:48px;border-radius:50%;overflow:hidden;flex:none;display:inline-block">
              <img src="${avatarUrl}" width="48" height="48" alt="" style="object-fit:cover;width:100%;height:100%;display:block">
            </span>
            ${chat.online ? '<div class="wa-online-dot wdot"></div>' : ''}
          </div>
          <div class="wa-item-info wmeta" style="flex:1;min-width:0">
            <div class="wa-item-top wtop" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">
              <div class="wa-item-name wnam" style="font-weight:700;font-size:15px;color:var(--wa-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                ${highlightMatch(chat.n, query)} ${chat.isPeer ? '<span style="font-size:10px;background:var(--wa-emerald);color:#fff;padding:1px 6px;border-radius:6px;margin-left:4px">P2P</span>' : ''}
              </div>
              <div class="wa-item-time wtime" style="font-size:11.5px;color:var(--wa-text-muted);flex:none;margin-left:6px">${chat.t || ''}</div>
            </div>
            <div class="wa-item-bottom wbot" style="display:flex;justify-content:space-between;align-items:center">
              <div class="wa-item-snippet wsnip" style="font-size:13px;color:var(--wa-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1">
                ${highlightMatch(chat.last || chat.h || '', query)}
              </div>
            </div>
          </div>
        </div>
      `;
    },

    renderMessageResult(msg, query) {
      const avatarUrl = msg.chatAvatar || msg.senderAvatar || (typeof window.getAvatarUrl === 'function' ? window.getAvatarUrl(0) : '');

      return `
        <div class="se-result-item" data-se-jump="${msg.chatId}" data-se-msgid="${msg.msgId || ''}" data-se-msgidx="${msg.msgIdx}">
          <div class="se-result-avatar">
            <img src="${avatarUrl}" alt="">
          </div>
          <div class="se-result-content">
            <div class="se-result-top">
              <div class="se-result-sender">
                ${escapeHtml(msg.senderName)}
                <span class="se-result-chat-badge">in ${escapeHtml(msg.chatName)}</span>
              </div>
              <span class="se-result-time">${msg.time}</span>
            </div>
            <div class="se-result-snippet">
              ${msg.snippetHtml || escapeHtml(msg.rawSnippet)}
            </div>
          </div>
        </div>
      `;
    },

    renderLinkResult(link, query) {
      return `
        <div class="se-link-card" data-se-jump="${link.chatId}" data-se-msgid="${link.msgId || ''}" data-se-msgidx="${link.msgIdx}">
          <div class="se-link-domain-row">
            <span class="se-link-domain">
              ${ic('link', 14)} ${escapeHtml(link.domain)}
            </span>
            <span class="se-result-time">${link.time}</span>
          </div>
          <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="se-link-url" onclick="event.stopPropagation()">
            ${highlightMatch(link.displayUrl, query)}
          </a>
          <div class="se-link-meta">
            <span>From <b>${escapeHtml(link.senderName)}</b> in <i>${escapeHtml(link.chatName)}</i></span>
            <span style="color:var(--se-emerald);font-weight:700">Jump to chat &rarr;</span>
          </div>
        </div>
      `;
    },

    renderMediaResult(item, query) {
      return `
        <div class="se-result-item" data-se-jump="${item.chatId}" data-se-msgid="${item.msgId || ''}" data-se-msgidx="${item.msgIdx}">
          <div class="se-media-thumb">
            <img src="${item.url}" alt="${item.mediaType}">
          </div>
          <div class="se-result-content">
            <div class="se-result-top">
              <div class="se-result-sender">
                ${item.mediaType === 'Photo' ? '📷 Photo' : '🐻 Sticker'}
                <span class="se-result-chat-badge">in ${escapeHtml(item.chatName)}</span>
              </div>
              <span class="se-result-time">${item.time}</span>
            </div>
            <div class="se-result-snippet">
              Shared by ${escapeHtml(item.senderName)}
            </div>
          </div>
        </div>
      `;
    },

    renderVoiceResult(voice, query) {
      return `
        <div class="se-result-item" data-se-jump="${voice.chatId}" data-se-msgid="${voice.msgId || ''}" data-se-msgidx="${voice.msgIdx}">
          <div class="se-result-avatar" style="background:rgba(0,168,132,0.15);color:var(--se-emerald)">
            ${ic('mic', 20)}
          </div>
          <div class="se-result-content">
            <div class="se-result-top">
              <div class="se-result-sender">
                🎤 Voice Memo
                <span class="se-result-chat-badge">in ${escapeHtml(voice.chatName)}</span>
              </div>
              <span class="se-result-time">${voice.time}</span>
            </div>
            <div class="se-voice-row">
              <span class="se-voice-pill">Duration: ${voice.dur}</span>
              <span style="font-size:11.5px;color:var(--wa-text-muted)">Shared by ${escapeHtml(voice.senderName)}</span>
            </div>
          </div>
        </div>
      `;
    },

    renderEmptyState(query) {
      return `
        <div class="se-empty-state">
          <div class="se-empty-icon">
            ${ic('search', 28)}
          </div>
          <h3 style="font-size:14.5px;font-weight:700;color:var(--wa-text);margin:0 0 6px">No results found</h3>
          <p style="font-size:12px;margin:0;max-width:250px">
            ${query ? `No matches found for "${escapeHtml(query)}".` : 'No items found in this category.'} Try another keyword or tab.
          </p>
        </div>
      `;
    },

    /**
     * Master render function that updates search UI in sidebar
     */
    render() {
      const sidebarEl = document.querySelector('.wa-sidebar, .wlist');
      if (!sidebarEl) return;

      const searchInput = document.getElementById('chatSearchInput');
      const q = (typeof this.currentQuery === 'string'
        ? this.currentQuery
        : (searchInput ? searchInput.value : '')
      ).trim();

      // Ensure Clear Button in Search Input
      const searchInner = document.querySelector('.wa-search-inner');
      if (searchInner) {
        let clearBtn = searchInner.querySelector('.se-clear-btn');
        if (q.length > 0) {
          if (!clearBtn) {
            clearBtn = document.createElement('button');
            clearBtn.className = 'se-clear-btn';
            clearBtn.title = 'Clear search';
            clearBtn.innerHTML = ic('x', 14);
            clearBtn.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              this.clearSearch();
            });
            searchInner.appendChild(clearBtn);
          }
        } else if (clearBtn) {
          clearBtn.remove();
        }
      }

      // Check if Search Mode is active (query entered or specific filter selected)
      const isSearchMode = q.length > 0 || this.currentCategory !== 'all';

      // Ensure Category Filter Bar is displayed
      let filterBar = document.getElementById('seFilterTabs');
      const chipsContainer = document.querySelector('.wa-filter-chips');

      // Execute search query
      const data = this.search(q, this.currentCategory);

      // Insert or update Filter Tabs only when in Search Mode!
      if (isSearchMode) {
        const tabsHtml = this.renderFilterTabs(data);
        if (!filterBar) {
          if (chipsContainer) {
            chipsContainer.insertAdjacentHTML('beforebegin', tabsHtml);
          } else if (searchInner) {
            searchInner.parentElement.insertAdjacentHTML('afterend', tabsHtml);
          }
        } else {
          filterBar.outerHTML = tabsHtml;
        }
      } else if (filterBar) {
        filterBar.remove();
      }

      // Hide or show the original WhatsApp filter chips when deep searching
      if (chipsContainer) {
        chipsContainer.style.display = isSearchMode ? 'none' : 'flex';
      }

      // If NOT in search mode, restore the regular chat list
      const chatListEl = document.getElementById('wlistItems');
      if (!isSearchMode) {
        if (chatListEl && chatListEl._isSearchRendered) {
          const chats = window.CHATS || [];
          chatListEl.innerHTML = chats.map(c => {
            if (typeof window.renderChatItem === 'function') {
              return window.renderChatItem(c);
            }
            return this.renderChatResult(c, '');
          }).join('');
          chatListEl._isSearchRendered = false;
        }
        return;
      }

      // Render Search Results into chatListEl
      if (!chatListEl) return;
      chatListEl._isSearchRendered = true;

      const cat = this.currentCategory;
      let html = '';

      if (data.totalCount === 0 && q) {
        html = this.renderEmptyState(q);
      } else if (cat === 'chats') {
        html = data.chats.length > 0
          ? data.chats.map(c => this.renderChatResult(c, q)).join('')
          : this.renderEmptyState(q);
      } else if (cat === 'messages') {
        html = data.messages.length > 0
          ? data.messages.map(m => this.renderMessageResult(m, q)).join('')
          : this.renderEmptyState(q);
      } else if (cat === 'links') {
        html = data.links.length > 0
          ? data.links.map(l => this.renderLinkResult(l, q)).join('')
          : this.renderEmptyState(q);
      } else if (cat === 'media') {
        html = data.media.length > 0
          ? data.media.map(m => this.renderMediaResult(m, q)).join('')
          : this.renderEmptyState(q);
      } else if (cat === 'voice') {
        html = data.voice.length > 0
          ? data.voice.map(v => this.renderVoiceResult(v, q)).join('')
          : this.renderEmptyState(q);
      } else {
        // [All] Category Tab: Grouped view
        let sections = [];

        if (data.chats.length > 0) {
          sections.push(`
            <div class="se-section-header">
              <span>Chats & Contacts</span>
              <span class="se-section-count">${data.chats.length}</span>
            </div>
            ${data.chats.slice(0, 5).map(c => this.renderChatResult(c, q)).join('')}
          `);
        }

        if (data.messages.length > 0) {
          sections.push(`
            <div class="se-section-header">
              <span>Messages (${data.messages.length})</span>
              <span class="se-section-count">Deep Text Search</span>
            </div>
            ${data.messages.map(m => this.renderMessageResult(m, q)).join('')}
          `);
        }

        if (data.links.length > 0) {
          sections.push(`
            <div class="se-section-header">
              <span>Links & Web URLs (${data.links.length})</span>
            </div>
            ${data.links.map(l => this.renderLinkResult(l, q)).join('')}
          `);
        }

        if (data.media.length > 0) {
          sections.push(`
            <div class="se-section-header">
              <span>Media & Photos (${data.media.length})</span>
            </div>
            ${data.media.map(m => this.renderMediaResult(m, q)).join('')}
          `);
        }

        if (data.voice.length > 0) {
          sections.push(`
            <div class="se-section-header">
              <span>Voice Notes (${data.voice.length})</span>
            </div>
            ${data.voice.map(v => this.renderVoiceResult(v, q)).join('')}
          `);
        }

        html = sections.length > 0 ? sections.join('') : this.renderEmptyState(q);
      }

      chatListEl.innerHTML = html;
    },

    /* -------------------------------------------------------------------------
     * 8. EVENT LISTENERS & LIFECYCLE HOOKS
     * ------------------------------------------------------------------------- */
    init() {
      if (this._initialized) return;
      this._initialized = true;

      injectStyles();

      // Hook into Search Input
      document.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'chatSearchInput') {
          const val = e.target.value.trim();

          // Preserve Secret Vault & Panic Purge pins
          if (val === '7777' || val === '9999') {
            return;
          }

          // Intercept normal search input to drive MAANG Universal Search
          e.stopImmediatePropagation();
          this.currentQuery = e.target.value;
          this.isSearching = !!e.target.value.trim() || this.currentCategory !== 'all';
          if (window.STATE) {
            window.STATE.searchQuery = e.target.value;
          }
          this.render();
        }
      }, true); // Capture phase to take priority

      // Hook into Keyboard shortcuts
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const input = document.getElementById('chatSearchInput');
          if (input && (input.value || this.isSearching)) {
            e.preventDefault();
            this.clearSearch();
          }
        }
      });

      // Hook into Tab Clicks & Jump-to-Message Clicks
      document.addEventListener('click', (e) => {
        // Tab click
        const tabBtn = e.target.closest('[data-se-tab]');
        if (tabBtn) {
          e.preventDefault();
          e.stopPropagation();
          const tabId = tabBtn.dataset.seTab;
          this.setCategory(tabId);
          return;
        }

        // Jump to Message Click
        const jumpEl = e.target.closest('[data-se-jump]');
        if (jumpEl) {
          e.preventDefault();
          e.stopPropagation();
          const chatId = jumpEl.dataset.seJump;
          const msgId = jumpEl.dataset.seMsgid;
          const msgIdx = parseInt(jumpEl.dataset.seMsgidx, 10);
          this.jumpToMessage(chatId, msgId, isNaN(msgIdx) ? undefined : msgIdx);
          return;
        }
      });

      // Wrap window.render so search UI seamlessly re-attaches on app rerender
      const self = this;
      function wrapRender() {
        if (typeof window.render === 'function' && !window.render._seWrapped) {
          const originalRender = window.render;
          window.render = function () {
            const res = originalRender.apply(this, arguments);
            try {
              self.onAppRender();
            } catch (err) {
              console.error('[SearchEngine] onAppRender error:', err);
            }
            return res;
          };
          window.render._seWrapped = true;
        }
      }

      wrapRender();
      window.addEventListener('DOMContentLoaded', () => {
        wrapRender();
        this.onAppRender();
      });

      // Immediate first render pass
      this.onAppRender();
    },

    onAppRender() {
      injectStyles();
      if (this.isSearching || this.currentQuery || this.currentCategory !== 'all') {
        this.render();
      } else {
        const filterBar = document.getElementById('seFilterTabs');
        if (filterBar) filterBar.remove();
        const chipsContainer = document.querySelector('.wa-filter-chips');
        if (chipsContainer) chipsContainer.style.display = 'flex';
      }
    }
  };

  // Export onto window.SearchEngine
  window.SearchEngine = SearchEngine;

  // Auto-initialize when script loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SearchEngine.init());
  } else {
    SearchEngine.init();
  }

})();
