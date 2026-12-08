/* ===== JCHATT v2 LIVE STORE, PRIMITIVES & CORE SCREENS ===== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'jchatt_v2_prefs_v1';

  var DEFAULT_PREFS = {
    onboarded: false,
    phrase: [],
    phraseBackedUp: false,
    theme: 'default',     // 'default' | 'mint' | 'blue'
    darkMode: false,
    disguise: 'default',  // 'default' | 'calc' | 'notes' | 'weather' | 'clock' | 'fit' | 'ai'
    notifPreset: 'neutral',
    notifHidePreview: true,
    hideScreenInRecents: true,
    lockPin: '',          // 4-digit real unlock PIN (empty = off)
    duressPin: '',        // 4-digit duress PIN -> opens decoy inbox
    vaultPin: '',
    appLock: false,
    biometric: false,
    readReceipts: true,
    typingIndicators: true,
    relayCalls: false,
    onionRoute: false,
    blockScreenshots: true,
    incognitoKeyboard: true,
    largeText: false,
    reducedMotion: false,
    highContrast: false,
    soundEffects: true,
    vibration: true,
    language: 'English (Global)',
    autoDownloadWifi: true,
    autoDownloadCell: false,
    starredIds: {},       // msgId -> true
    pinnedMsgIds: {},     // chatId -> { msgId -> true }
    vaultChatIds: {},     // chatId -> true
    folders: [
      { id: 'all', name: 'All' },
      { id: 'unread', name: 'Unread' },
      { id: 'groups', name: 'Groups' }
    ],
    scheduled: [],        // [{ id, chatId, text, sendAt }]
    notesList: [
      { id: 'n1', title: 'Grocery list', body: 'Oat milk, sourdough, avocados, cold brew', time: '09:15' },
      { id: 'n2', title: 'Project milestones', body: 'Finalize Q4 design tokens and QA sweep', time: 'Yesterday' }
    ],
    walletBalance: 2450,
    walletHistory: [],
    streakDays: 1,
    activeMode: 'Standard',
    selectedDomainData: {}
  };

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_PREFS);
      var parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_PREFS, parsed || {});
    } catch (e) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(LV.settings));
    } catch (e) {}
  }

  var isNativePlatform = !!(global.Capacitor && global.Capacitor.isNativePlatform && global.Capacitor.isNativePlatform());
  var initialRoute = 'landing';
  var hasLocalAccount = false;
  try {
    hasLocalAccount = !!(localStorage.getItem('jchatt_saved_account') || localStorage.getItem('jchatt_cache_me'));
    if (!hasLocalAccount && global.AndroidSync && global.AndroidSync.getSavedAccount) {
      hasLocalAccount = !!global.AndroidSync.getSavedAccount();
    }
  } catch (e) {}

  if (isNativePlatform) {
    initialRoute = hasLocalAccount ? 'chats' : 'welcome-1';
  } else {
    var p = (global.location.pathname || '').toLowerCase();
    var hash = (global.location.hash || '').toLowerCase();
    var sp = new URLSearchParams(global.location.search || '');
    if (p === '/web' || p.indexOf('/web') === 0 || p === '/app' || hash === '#/web' || sp.has('app') || sp.has('invite') || sp.has('pair')) {
      initialRoute = hasLocalAccount ? 'chats' : 'welcome-1';
    } else {
      initialRoute = 'landing';
    }
  }

  var LV = {
    settings: loadPrefs(),
    route: initialRoute,
    hist: [],
    anim: '',
    curChatId: null,
    filter: 'all',
    searchQ: '',
    searchFilter: 'all',
    chatSearchQ: '',
    chatSearchOpen: false,
    chatSearchMatchIdx: 0,
    cmdOpen: false,
    cmdQ: '',
    cmdIdx: 0,
    privacyTier: 'balanced',
    shieldExpanded: false,
    advOpen: {},
    fieldErrs: {},
    saveState: {},
    seedQuiz: { targets: [2, 8], picked: {}, wrongWord: '' },
    replyTo: null,
    selMsgId: null,
    pendingTimer: null,
    pendingPhoto: null,     // { dataUrl, viewOnce }
    pendingVoice: null,
    voiceRecording: false,
    voiceSeconds: 0,
    playingVoiceId: null,
    voicePlayProgress: 0,
    voiceLiveWaveform: null,
    inAppNotif: null,       // { chatId, senderName, preview, avatar, ts }
    duressMode: false,
    locked: false,
    vaultUnlocked: false,
    calcDisplay: '0',
    calcAcc: null,
    calcOp: null,
    calcReset: false,
    pinBuffer: '',
    pinMode: 'app',
    draftCreate: { handle: '', name: '', mask: 'Personal', avatar: '', error: '' },
    draftRestore: { tab: 'phrase', handle: '', phrase: '', code: '', error: '', busy: false },
    draftAdd: { handle: '', result: null, error: '', searching: false },
    draftGroup: { name: '', picked: {} },
    draftGroupAdd: { handle: '', error: '', busy: false },
    draftGroupRename: '',
    draftPoll: { q: '', opts: ['', '', ''] },
    draftStatus: { text: '', bg: '#0a2230', imgData: null },
    viewingStatusId: null,
    viewingPeerProfile: null,
    viewingPhoto: null,
    viewingDoc: null,
    activeDomain: null,
    aiPromptResult: '',
    // Desktop workspace state
    wtab: 'chats',          // 'chats' | 'updates' | 'calls' | 'shield' | 'settings'
    winfo: true,
    wmodal: null,
    wSettingsPage: 'profile-edit',
    pendingInviteToken: null,
    pendingInvitePreview: null,
    lastCallSummary: null,

    save: savePrefs,
    resetAllPrefs: function () {
      LV.settings = Object.assign({}, DEFAULT_PREFS);
      savePrefs();
    }
  };

  // Strict isolated decoy data ONLY rendered behind Duress PIN ('duress-decoy' or LV.duressMode)
  var DURESS_CHATS = [
    { id: 'decoy-1', name: 'Mom', handle: '@mom', lastText: 'Remember to bring the umbrella today!', time: '10:12', msgs: [
      { from: 'peer', text: 'Did you get the groceries on your way?', time: '10:10' },
      { from: 'me', text: 'Yes, picking up milk and bread now.', time: '10:11' },
      { from: 'peer', text: 'Remember to bring the umbrella today!', time: '10:12' }
    ]},
    { id: 'decoy-2', name: 'Office Catering', handle: '@catering', lastText: 'Lunch boxes arrive at 12:30 PM', time: 'Yesterday', msgs: [
      { from: 'peer', text: 'Lunch boxes arrive at 12:30 PM at lobby desk.', time: 'Yesterday' }
    ]}
  ];

  // --- Shared UI Primitives ---
  function E(s) { return global.JCA.escHtml(s); }
  function I(name, size) { return global.JCA.ic(name, size); }
  function peacockInk() {
    return 'var(--peacock-ink, ' + (LV.settings && LV.settings.darkMode ? '#49e6b4' : '#007d63') + ')';
  }

  function av(seed, sz, photoUrl, online) {
    var html = global.JCA.face(seed, sz || 44, photoUrl);
    if (online) return '<span class="avw">' + html + '<i class="onl"></i></span>';
    return html;
  }

  function rb(iconName, attr) {
    return '<button type="button" class="rb" ' + (attr || '') + '>' + I(iconName, 20) + '</button>';
  }

  function backBtn(toRoute) {
    return '<button type="button" class="rb o" aria-label="Back" ' + (toRoute ? 'data-go="' + E(toRoute) + '"' : 'data-back="1"') + '>' + I('back', 20) + '</button>';
  }

  function hdr(title, sub, leftHtml, rightHtml) {
    return '<div class="top">'
      + (leftHtml || '')
      + '<div class="ttl">' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>'
      + (rightHtml || '')
      + '</div>';
  }

  function duoTop(pct, backTo, rightHtml) {
    var left = backTo
      ? '<button type="button" class="duo-back" ' + (backTo === 'back' ? 'data-back="1"' : 'data-go="' + E(backTo) + '"') + ' aria-label="Back">' + I('back', 20) + '</button>'
      : '<span style="width:44px;flex:none"></span>';
    return '<div class="duo-top">'
      + left
      + '<div class="duo-prog" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="duo-prog-fill" style="width:' + pct + '%"></div></div>'
      + (rightHtml || '<span style="width:44px;flex:none"></span>')
      + '</div>';
  }

  function btn(label, cls, attr) {
    return '<button type="button" class="btn ' + (cls || '') + '" ' + (attr || '') + '>' + label + '</button>';
  }

  function chip(id, label, active) {
    return '<button type="button" class="chip ' + (active ? 'on' : '') + '" data-act="filt" data-v="' + E(id) + '">' + E(label) + '</button>';
  }

  function ico(name, cls, sz) {
    return '<span class="ico ' + (cls || '') + '">' + I(name, sz || 20) + '</span>';
  }

  function sq(name, tone, sz) {
    return '<span class="sq-ic sq-' + (tone || 'blue') + '">' + I(name, sz || 16) + '</span>';
  }

  function errCls(key) {
    return (LV.fieldErrs && LV.fieldErrs[key]) ? ' has-err' : '';
  }

  function fieldErr(key) {
    var msg = LV.fieldErrs && LV.fieldErrs[key];
    if (!msg) return '';
    return '<div class="field-err" role="alert">' + I('alert', 14) + '<span>' + E(msg) + '</span></div>';
  }

  function advSec(id, title, sub, bodyHtml, isInline, forceOpen) {
    var open = !!(forceOpen || (LV.advOpen && LV.advOpen[id]));
    return '<div class="adv-sec ' + (isInline ? 'inline ' : '') + (open ? 'open' : '') + '">'
      + '<button type="button" class="adv-hd" data-act="toggle_adv" data-id="' + E(id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">'
      + '<div class="adv-hd-t"><b>' + E(title) + '</b>' + (sub ? '<span>' + E(sub) + '</span>' : '') + '</div>'
      + '<span class="adv-chev">' + I('next', 16) + '</span>'
      + '</button>'
      + (open ? '<div class="adv-bd' + (isInline ? ' pad' : '') + '">' + bodyHtml + '</div>' : '')
      + '</div>';
  }

  function togSq(iconName, tone, title, sub, isOn, toggleKey, extraAttr) {
    return '<button type="button" class="row" data-act="tg" data-k="' + E(toggleKey) + '" ' + (extraAttr || '') + '>'
      + sq(iconName, tone)
      + '<div class="rt"><b>' + E(title) + '</b>' + (sub ? '<p>' + E(sub) + '</p>' : '') + '</div>'
      + '<span class="sw ' + (isOn ? 'on' : '') + '"></span>'
      + '</button>';
  }

  function togRow(iconName, iconCls, title, sub, isOn, toggleKey, extraAttr) {
    return '<button type="button" class="row" data-act="tg" data-k="' + E(toggleKey) + '" ' + (extraAttr || '') + '>'
      + ico(iconName, iconCls)
      + '<div class="rt"><b>' + E(title) + '</b>' + (sub ? '<p>' + E(sub) + '</p>' : '') + '</div>'
      + '<span class="sw ' + (isOn ? 'on' : '') + '"></span>'
      + '</button>';
  }

  function row(leadHtml, title, sub, metaHtml, attr, cls) {
    var mStr = metaHtml ? String(metaHtml) : '';
    var isKbd = mStr && /^\s*<span class="kbd"[\s\S]*<\/span>\s*$/.test(mStr);
    var isSvg = mStr && /^\s*<svg[\s\S]*<\/svg>\s*$/.test(mStr);
    var isTrail = isKbd || isSvg;
    return '<button type="button" class="row ' + (cls || '') + '" ' + (attr || '') + '>'
      + leadHtml
      + '<div class="rt"><b><span>' + title + '</span>' + (!isTrail && mStr ? '<em>' + mStr + '</em>' : '') + '</b>'
      + (sub ? '<p>' + sub + '</p>' : '')
      + '</div>'
      + (isSvg ? '<span class="row-trail">' + mStr + '</span>' : (isKbd ? mStr : ''))
      + '</button>';
  }

  function fmtTime(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function totalUnreadCount() {
    var Engine = global.JFE || {};
    var sum = 0;
    Object.keys(Engine.chats || {}).forEach(function (cid) {
      var c = Engine.chats[cid];
      if (!c || c.archived) return;
      if (LV.settings.vaultChatIds && LV.settings.vaultChatIds[cid]) return;
      sum += (c.unread || 0);
    });
    return sum;
  }

  function isDesktopModalRender(opts) {
    if (opts && opts.desktopModal) return true;
    return typeof global.innerWidth === 'number'
      && global.innerWidth > 760
      && !!LV.wmodal
      && !!(global.JFE && global.JFE.uid)
      && !LV.locked
      && !LV.duressMode;
  }

  function renderInAppNotif() {
    // Floating #inapp-notif-banner is rendered & managed directly by web-and-app.js
    return '';
  }

  function navBar(activeTab) {
    var me = (global.JFE && global.JFE.me) || {};
    var unread = totalUnreadCount();
    var tabs = [
      ['chats', 'chats', 'Chats'],
      ['updates', 'updates', 'Updates'],
      ['calls', 'calls', 'Calls'],
      ['shield', 'shield', 'Shield']
    ];
    var leftHtml = tabs.map(function (t) {
      var on = activeTab === t[0];
      var badgeHtml = (t[0] === 'chats' && unread > 0)
        ? '<span class="badge nav-badge" aria-label="' + unread + ' unread">' + (unread > 99 ? '99+' : unread) + '</span>'
        : '';
      return '<button type="button" class="' + (on ? 'on' : '') + '" data-tab="' + t[0] + '" style="position:relative">'
        + I(t[1], 19) + badgeHtml + '<span>' + t[2] + '</span></button>';
    }).join('');
    var profOn = activeTab === 'settings';
    var profHtml = '<button type="button" class="' + (profOn ? 'on' : '') + '" data-tab="settings" aria-label="Profile">'
      + '<span class="nav-av">' + av(me.handle || 'me', 24, me.avatar, false) + '</span>'
      + '<span>Profile</span></button>';
    return '<div class="nav">' + leftHtml + profHtml + '</div>';
  }

  function emptyP(iconName, title, sub, ctasHtml, mood) {
    var mascotMood = mood || (iconName === 'search' || iconName === 'filter' ? 'think' : (iconName === 'lock' || iconName === 'shield' ? 'secret' : 'wave'));
    var actionHtml = ctasHtml || btn('Back to Chats', 'outline', 'data-go="chats"');
    var stickerMap = {
      happy: './images/stickers/sticker_wave.png',
      wave: './images/stickers/sticker_wave.png',
      think: './images/stickers/sticker_thinking.png',
      celebrate: './images/stickers/sticker_celebrate.png',
      concerned: './images/stickers/sticker_shocked.png',
      secret: './images/stickers/sticker_secret.png',
      laugh: './images/stickers/sticker_laugh.png',
      shocked: './images/stickers/sticker_shocked.png',
      sleep: './images/stickers/sticker_thinking.png',
      shield: './images/stickers/sticker_secret.png'
    };
    return '<div class="empty">'
      + global.JCA.mascot(mascotMood, 88, stickerMap[mascotMood] || './images/stickers/sticker_wave.png')
      + '<h3>' + E(title) + '</h3>'
      + '<p>' + E(sub) + '</p>'
      + '<div class="empty-ctas" style="display:grid;gap:8px;width:min(280px,100%);margin-top:10px">' + actionHtml + '</div>'
      + '</div>';
  }

  function skList(n) {
    var out = '';
    for (var i = 0; i < (n || 6); i++) {
      out += '<div class="skr"><span class="sk c" style="width:46px;height:46px"></span><div><span class="sk" style="height:13px;width:' + (55 + (i % 3) * 14) + '%"></span><span class="sk" style="height:10px;width:' + (40 + (i % 2) * 28) + '%"></span></div></div>';
    }
    return out;
  }

  function sheet(title, bodyHtml, closeTarget) {
    var closeAttr = closeTarget ? 'data-go="' + E(closeTarget) + '"' : 'data-back="1"';
    return '<div class="scrim" ' + closeAttr + '></div>'
      + '<div class="sheet"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><h3 style="margin:0">' + E(title) + '</h3>'
      + '<button type="button" class="rb" aria-label="Close" style="min-width:44px;min-height:44px;background:var(--in)" ' + closeAttr + '>' + I('close', 17) + '</button></div>'
      + bodyHtml + '</div>';
  }

  function modalSheetScreen(baseScreenName, title, bodyHtml, closeTarget, opts) {
    if (isDesktopModalRender(opts)) {
      return '<div class="scr wmod-scr">'
        + hdr(E(title), '', '', '<button type="button" class="rb" data-act="wclose" aria-label="Close">' + I('close', 18) + '</button>')
        + '<div class="body pad nonav">' + bodyHtml + '</div>'
        + '</div>';
    }
    return SCREENS[baseScreenName]() + sheet(title, bodyHtml, closeTarget);
  }

  function sortedChats(includeArchived) {
    var Engine = global.JFE;
    var list = Object.keys(Engine.chats || {}).map(function (k) { return Engine.chats[k]; }).filter(Boolean);
    if (!includeArchived) list = list.filter(function (c) { return !c.archived; });
    list.sort(function (a, b) {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return (b.lastTs || 0) - (a.lastTs || 0);
    });
    return list;
  }

  function knownContacts() {
    var Engine = global.JFE;
    var seen = {};
    var out = [];
    Object.keys(Engine.chats || {}).forEach(function (cid) {
      var c = Engine.chats[cid];
      if (c && c.kind === 'dm' && c.peerUid && !seen[c.peerUid]) {
        seen[c.peerUid] = true;
        out.push({ uid: c.peerUid, name: c.name || c.handle, handle: c.handle || '', avatar: c.avatar || '', chatId: c.id });
      }
    });
    return out;
  }

  function shieldScore() {
    var s = LV.settings;
    var pts = 40;
    if (s.phraseBackedUp) pts += 15;
    if (s.appLock) pts += 15;
    if (s.duressPin) pts += 10;
    if (s.disguise && s.disguise !== 'default') pts += 10;
    if (s.hideScreenInRecents) pts += 5;
    if (s.blockScreenshots) pts += 5;
    return Math.min(100, pts);
  }

  function getSearchMatches(chatId, query) {
    var Engine = global.JFE;
    var q = (query || '').trim().toLowerCase();
    if (!q || !chatId) return [];
    var msgs = Engine.getChatMessages(chatId) || [];
    return msgs.filter(function (m) {
      return !m.deleted && ((m.text && m.text.toLowerCase().indexOf(q) > -1) || (m.doc && m.doc.name && m.doc.name.toLowerCase().indexOf(q) > -1));
    });
  }

  // --- Conversation Message Renderer (Shared by Mobile & Desktop Web) ---
  function renderMessagesList(chatId) {
    var Engine = global.JFE;
    var msgs = Engine.getChatMessages(chatId);
    var chat = Engine.chats[chatId] || {};
    var myUid = Engine.uid;
    var typ = Engine.typingByChat[chatId] || {};
    var peerTyping = Object.keys(typ).some(function (u) {
      return u !== myUid && typ[u] && (Date.now() - (typ[u].ts || 0) < 8000);
    });

    if (!msgs.length && !peerTyping) {
      return '<div class="empty" style="padding:36px 20px">'
        + global.JCA.mascot('wave', 92, './images/stickers/sticker_wave.png')
        + '<h3>Say hello privately</h3>'
        + '<p>End-to-end encrypted thread. Messages sync directly across devices with zero spam or bots.</p>'
        + '<div class="empty-ctas" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px">'
        + '<button type="button" class="pill on" data-act="openstickers">' + I('sparkles', 15) + ' Send Koda sticker</button>'
        + '<button type="button" class="pill" data-act="openattach">' + I('plus', 15) + ' Share media or voice</button>'
        + '</div>'
        + '</div>';
    }

    var qFilter = (LV.chatSearchQ || '').trim().toLowerCase();
    var activeMatches = qFilter ? getSearchMatches(chatId, qFilter) : [];
    var activeMatchId = activeMatches.length ? activeMatches[Math.max(0, Math.min(LV.chatSearchMatchIdx || 0, activeMatches.length - 1))].id : null;
    var html = '<div class="sys">' + I('lock', 12) + ' End-to-end encrypted · Verified on device</div>';
    var lastDay = '';
    var lastSender = '';

    msgs.forEach(function (m) {
      var day = m.ts ? new Date(m.ts).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) : '';
      if (day && day !== lastDay) {
        html += '<div class="sys g">' + E(day) + '</div>';
        lastDay = day;
        lastSender = '';
      }
      if (m.kind === 'system') {
        html += '<div class="sys g">' + E(m.text) + '</div>';
        lastSender = '';
        return;
      }

      var isSearchHit = qFilter && ((m.text && m.text.toLowerCase().indexOf(qFilter) > -1) || (m.doc && m.doc.name && m.doc.name.toLowerCase().indexOf(qFilter) > -1));
      var isMe = m.from === myUid;
      var grouped = lastSender === m.from;
      lastSender = m.from;
      var tick = Engine.computeTick(m);
      var tickHtml = '';
      if (isMe) {
        if (tick === 0) tickHtml = '<span class="tk" title="Saved locally; sends when connected">' + I('clock', 11) + (m._queued ? ' Queued' : '') + '</span>';
        else if (tick === 1) tickHtml = '<span class="tk">' + I('tick1', 13) + '</span>';
        else if (tick === 2) tickHtml = '<span class="tk">' + I('tick2', 14) + '</span>';
        else tickHtml = '<span class="tk r">' + I('tick2', 14) + '</span>';
      }

      var vanishTag = '';
      if (m.expAt && m.expAt > 0) {
        var remSec = Math.max(0, Math.ceil((m.expAt - Date.now()) / 1000));
        vanishTag = '<span style="margin-right:6px;opacity:.85">' + I('timer', 10) + ' ' + remSec + 's</span>';
      } else if (m.timerMode === 'burn') {
        vanishTag = '<span style="margin-right:6px;opacity:.85">' + I('flame', 10) + ' Burn</span>';
      }

      var starredTag = LV.settings.starredIds[m.id] ? ' ' + I('star', 10) : '';
      var senderHeader = (!isMe && chat.kind === 'group' && !grouped)
        ? '<div style="font-size:11px;font-weight:700;color:var(--teal);margin-bottom:2px">' + E(m.fromName || 'Member') + '</div>'
        : '';
      var replyKindTag = (m.replyTo && m.replyTo.kind && m.replyTo.kind !== 'text') ? (' · ' + E(m.replyTo.kind)) : '';
      var replyHtml = m.replyTo
        ? '<button type="button" class="rq" data-act="jumpmsg" data-id="' + E(m.replyTo.id || '') + '" style="width:100%;text-align:left">'
          + '<b>' + E(m.replyTo.fromName || 'Message') + replyKindTag + '</b>'
          + '<div>' + E((m.replyTo.text || m.replyTo.kind || 'Message').slice(0, 72)) + '</div>'
          + '</button>'
        : '';

      var body = '';
      if (m.deleted || m.kind === 'deleted') {
        body = '<span style="opacity:.6;font-style:italic">' + I('block', 12) + ' This message was deleted</span>';
      } else if (m.kind === 'sticker' && m.stickerUrl) {
        body = '<img class="msg-sticker" src="' + E(m.stickerUrl) + '" alt="Sticker"/>';
      } else if (m.kind === 'photo' && m.imgData) {
        var openedOnce = m.viewOnce && !isMe && m.openedBy && m.openedBy[myUid];
        if (openedOnce) {
          body = '<div style="display:flex;align-items:center;gap:6px;opacity:.7">' + I('eyeOff', 15) + ' View-once photo opened</div>';
        } else if (m.viewOnce && !isMe) {
          body = '<button type="button" data-act="openphoto" data-id="' + E(m.id) + '" style="display:flex;align-items:center;gap:8px;padding:6px 4px;min-height:44px;font-weight:600">'
            + ico('eye', 'lime', 16) + '<span>Tap to view once photo</span></button>';
        } else {
          body = '<div class="ph1" data-act="openphoto" data-id="' + E(m.id) + '"><img src="' + E(m.imgData) + '" alt="Shared photo"/></div>'
            + (m.text ? '<div style="margin-top:6px">' + E(m.text) + '</div>' : '');
        }
      } else if (m.kind === 'voice') {
        var bars = (Array.isArray(m.waveform) && m.waveform.length === 16)
          ? m.waveform
          : [28, 52, 74, 42, 68, 48, 86, 36, 64, 46, 72, 34, 58, 44, 62, 30];
        var isPlaying = !!(LV.playingVoiceId && LV.playingVoiceId === m.id);
        var progress = isPlaying ? Math.max(0, Math.min(1, LV.voicePlayProgress || 0)) : 0;
        body = '<div class="vb' + (isPlaying ? ' playing' : '') + '" data-id="' + E(m.id) + '">'
          + '<button type="button" class="pl" data-act="playvoice" data-id="' + E(m.id) + '" aria-label="' + (isPlaying ? 'Pause voice note' : 'Play voice note') + '">' + I(isPlaying ? 'pause' : 'play', 14) + '</button>'
          + '<div class="vb-bars" data-act="voicescrub" data-id="' + E(m.id) + '" role="slider" aria-label="Voice note scrubber" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(progress * 100) + '">'
          + bars.map(function (val, bIdx) {
            var h = Math.max(4, Math.min(26, Math.round((val || 40) * 0.26)));
            var played = progress > 0 && ((bIdx + 1) / bars.length) <= progress;
            return '<i class="vb-bar' + (played ? ' played on' : '') + '" style="height:' + h + 'px"></i>';
          }).join('')
          + '</div>'
          + '<span class="vb-dur">' + fmtDur(m.audioSec || 3) + '</span>'
          + '</div>';
      } else if (m.kind === 'poll' && m.poll) {
        var votes = m.poll.votes || {};
        var totalVotes = Object.keys(votes).length;
        var myVote = votes[myUid];
        body = '<div style="min-width:210px"><b>' + I('poll', 14) + ' ' + E(m.poll.q) + '</b>'
          + (m.poll.opts || []).map(function (opt, idx) {
            var cnt = Object.keys(votes).filter(function (u) { return votes[u] === idx; }).length;
            var pct = totalVotes ? Math.round((cnt / totalVotes) * 100) : 0;
            var mine = myVote === idx;
            return '<button type="button" class="pollb ' + (pct > 0 ? 'voted' : '') + '" data-act="vote" data-mid="' + E(m.id) + '" data-v="' + idx + '">'
              + '<i style="width:' + pct + '%"></i>'
              + '<span><span>' + (mine ? I('check', 13) + ' ' : '') + E(opt) + '</span><b>' + cnt + '</b></span></button>';
          }).join('')
          + '<div style="font-size:10px;opacity:.7;margin-top:2px">' + totalVotes + ' vote' + (totalVotes === 1 ? '' : 's') + '</div></div>';
      } else if (m.kind === 'loc' && m.loc) {
        body = '<div style="display:grid;gap:4px"><b>' + I('location', 14) + ' ' + E(m.loc.label || 'Shared location') + '</b>'
          + '<span style="font-size:11px;opacity:.75">' + E(m.loc.approx || 'Approximate area (+/- 500m)') + '</span></div>';
      } else if (m.kind === 'contact' && m.contact) {
        body = '<div style="display:flex;align-items:center;gap:10px">'
          + av(m.contact.handle, 34, m.contact.avatar)
          + '<div><b>' + E(m.contact.name) + '</b><div style="font-size:11px;opacity:.75">' + E(m.contact.handle) + '</div></div>'
          + '<button type="button" class="pill on" data-act="lookupandchat" data-h="' + E(m.contact.handle) + '">Chat</button>'
          + '</div>';
      } else if (m.kind === 'doc' && m.doc) {
        body = '<button type="button" class="doc-card" data-act="opendoc" data-id="' + E(m.id) + '" style="display:flex;align-items:center;gap:10px;min-height:44px;text-align:left">'
          + ico('file', 'lime', 18)
          + '<div><b>' + E(m.doc.name) + '</b><div style="font-size:11px;opacity:.75">' + E(m.doc.size || 'Document') + ' · Tap to view</div></div>'
          + '</button>';
      } else {
        var txt = String(m.text || '');
        if (isSearchHit) {
          var hitIdx = txt.toLowerCase().indexOf(qFilter);
          if (hitIdx >= 0) {
            body = E(txt.slice(0, hitIdx)) + '<mark class="q-hit">' + E(txt.slice(hitIdx, hitIdx + qFilter.length)) + '</mark>' + E(txt.slice(hitIdx + qFilter.length));
          } else {
            body = E(txt);
          }
        } else {
          body = E(txt).replace(/(https?:\/\/[^\s<>"']+)/g, function (u) {
            return '<a class="b-link" href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>';
          });
        }
      }

      // Grouped reactions ({ emoji -> { count, mine } })
      var reactGroups = [];
      var reactMap = {};
      if (m.reactions && typeof m.reactions === 'object') {
        Object.keys(m.reactions).forEach(function (u) {
          var em = m.reactions[u];
          if (!em) return;
          if (!reactMap[em]) {
            reactMap[em] = { em: em, count: 0, mine: false };
            reactGroups.push(reactMap[em]);
          }
          reactMap[em].count++;
          if (u === myUid) reactMap[em].mine = true;
        });
      }
      var reactHtml = reactGroups.length
        ? '<div class="react-row">' + reactGroups.map(function (g) {
            return '<button type="button" class="react-pill' + (g.mine ? ' mine' : '') + '" data-act="quickreact" data-mid="' + E(m.id) + '" data-v="' + E(g.em) + '">'
              + '<span>' + E(g.em) + '</span><b>' + g.count + '</b></button>';
          }).join('') + '</div>'
        : '';

      var quickHoverHtml = (!m.deleted && m.kind !== 'deleted')
        ? '<div class="msg-quick-bar" style="display:flex;gap:8px;margin-bottom:2px;opacity:.85">'
          + ['❤️', '👍', '😂', '😮'].map(function (em) {
              return '<button type="button" class="msg-qbtn" style="min-width:44px;min-height:44px;border-radius:999px;font-size:14px;display:grid;place-items:center" data-act="quickreact" data-mid="' + E(m.id) + '" data-v="' + em + '" aria-label="React ' + em + '">' + em + '</button>';
            }).join('')
          + '<button type="button" class="msg-qbtn" style="min-width:44px;min-height:44px;border-radius:999px;display:grid;place-items:center" data-act="msel" data-id="' + E(m.id) + '" aria-label="More message actions">' + I('more', 14) + '</button>'
          + '</div>'
        : '';

      var matchCls = (m.id === activeMatchId) ? ' msg-match-cur' : (isSearchHit ? ' msg-match' : '');

      if (m.kind === 'sticker') {
        html += '<div class="mr ' + (isMe ? 'me ' : '') + (grouped ? 'g' : '') + matchCls + '" data-msg-id="' + E(m.id) + '">'
          + '<div class="msg-wrap" style="display:flex;flex-direction:column;align-items:' + (isMe ? 'flex-end' : 'flex-start') + '">'
          + quickHoverHtml
          + '<div data-act="msel" data-id="' + E(m.id) + '" style="display:flex;flex-direction:column;align-items:' + (isMe ? 'flex-end' : 'flex-start') + '">'
          + body + '<small style="font-size:10px;color:var(--mute);margin-top:2px">' + vanishTag + fmtTime(m.ts) + ' ' + tickHtml + '</small>'
          + '</div>'
          + reactHtml + '</div></div>';
      } else {
        html += '<div class="mr ' + (isMe ? 'me ' : '') + (grouped ? 'g' : '') + matchCls + '" data-msg-id="' + E(m.id) + '">'
          + '<div class="msg-wrap" style="display:flex;flex-direction:column;align-items:' + (isMe ? 'flex-end' : 'flex-start') + ';max-width:85%">'
          + quickHoverHtml
          + '<div class="b ' + (isMe ? 'me ' : '') + (grouped ? '' : 'tail') + '" style="max-width:100%" data-act="msel" data-id="' + E(m.id) + '">'
          + (grouped ? '' : global.JCA.bubbleTail(isMe))
          + senderHeader + replyHtml + '<span class="b-msg">' + body + '</span>'
          + '<small>' + vanishTag + starredTag + fmtTime(m.ts) + tickHtml + '</small>'
          + '</div>'
          + reactHtml
          + '</div></div>';
      }
    });

    if (peerTyping) {
      html += '<div class="mr"><div class="tp"><i></i><i></i><i></i></div></div>';
    }
    return html;
  }

  function renderComposer(chat, isDesktop) {
    var html = '';
    if (LV.replyTo) {
      html += '<div class="rbar"><div style="flex:1;min-width:0"><b>Replying to ' + E(LV.replyTo.fromName || 'Message') + '</b>'
        + '<div style="color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + E(LV.replyTo.text || LV.replyTo.kind || 'Message') + '</div></div>'
        + '<button type="button" data-act="cancelreply" aria-label="Cancel reply" style="min-width:44px;min-height:44px;display:grid;place-items:center">' + I('close', 16) + '</button></div>';
    }

    var val = global.JCHATT_DRAFT || '';
    html += '<div class="comp">'
      + '<button type="button" class="pl" title="Attach" aria-label="Attach media or file" data-act="openattach">' + I('plus', 20) + '</button>'
      + '<div class="inw">'
      + '<button type="button" title="Stickers" aria-label="Open stickers" data-act="openstickers">' + I('smile', 19) + '</button>'
      + '<input id="chat-input" type="text" autocomplete="off" placeholder="Message quietly..." value="' + E(val) + '"/>'
      + '<button type="button" title="Photo" aria-label="Send photo" data-act="pickphoto">' + I('cam', 19) + '</button>'
      + '</div>'
      + '<button type="button" id="send-btn" class="snd ' + (val.trim() ? 'lime' : '') + '" data-act="send" title="Send or Record" aria-label="Send or Record voice note">'
      + I(val.trim() ? 'send' : 'mic', 20)
      + '</button></div>';
    return html;
  }

  function renderGroupManageHtml(chat, isDesktop) {
    var Engine = global.JFE || {};
    chat = chat || {};
    var myUid = Engine.uid;
    var membersObj = chat.members || {};
    var memberUids = Object.keys(membersObj);
    if (!memberUids.length && myUid) {
      memberUids = [myUid];
      membersObj[myUid] = { name: (Engine.me && Engine.me.name) || 'You', handle: (Engine.me && Engine.me.handle) || '', role: 'admin' };
    }
    var myMember = membersObj[myUid] || {};
    var iAmAdmin = myMember.role === 'admin' || chat.createdBy === myUid || memberUids.length <= 1;
    var availableContacts = knownContacts().filter(function (c) { return !membersObj[c.uid]; });
    var addDraft = LV.draftGroupAdd || { handle: '', error: '', busy: false };

    var membersListHtml = memberUids.map(function (uid) {
      var m = membersObj[uid] || {};
      var isSelf = uid === myUid;
      var roleLabel = (m.role === 'admin' || chat.createdBy === uid) ? 'Admin' : 'Member';
      var name = m.name || m.handle || uid.slice(0, 10);
      var sub = (m.handle ? m.handle + ' · ' : '') + roleLabel + (isSelf ? ' (You)' : '');
      var trailHtml = (!isSelf && iAmAdmin)
        ? '<button type="button" class="pill" style="min-height:44px;color:var(--orange)" data-act="remgrpmember" data-uid="' + E(uid) + '">Remove</button>'
        : '<span class="tag" style="background:var(--in);color:var(--mute)">' + E(roleLabel) + '</span>';
      return '<div class="row" style="cursor:default">'
        + av(m.handle || name, 40, m.avatar)
        + '<div class="rt"><b>' + E(name) + '</b><p>' + E(sub) + '</p></div>'
        + trailHtml
        + '</div>';
    }).join('');

    var addPickerHtml = '<div style="padding:12px 14px;border-top:0.5px solid var(--line)">'
      + '<div class="sec" style="padding:0 0 8px">Add participant</div>'
      + '<div style="display:flex;gap:8px;align-items:center">'
      + '<div class="inw' + errCls('grpAdd') + '" style="flex:1"><input id="grp-add-handle" type="text" value="' + E(addDraft.handle || '') + '" placeholder="@friend.handle" aria-invalid="' + (LV.fieldErrs.grpAdd ? 'true' : 'false') + '"/></div>'
      + '<button type="button" class="pill on" style="min-height:44px;padding:0 16px" data-act="addgrpmember">' + (addDraft.busy ? 'Adding...' : 'Add') + '</button>'
      + '</div>'
      + fieldErr('grpAdd')
      + (availableContacts.length
        ? '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
          + availableContacts.slice(0, 8).map(function (c) {
              return '<button type="button" class="pill" style="min-height:44px" data-act="addgrpmember" data-uid="' + E(c.uid) + '">' + I('userPlus', 14) + ' ' + E(c.name || c.handle) + '</button>';
            }).join('')
          + '</div>'
        : '<p style="font-size:12px;color:var(--mute);margin-top:8px">Enter any @private-id above to invite them into this encrypted group.</p>')
      + '</div>';

    var renameVal = (LV.draftGroupRename !== undefined && LV.draftGroupRename !== '') ? LV.draftGroupRename : (chat.name || '');
    var renameHtml = '<div class="ios-grp" style="' + (isDesktop ? 'margin:0 4px 12px;' : '') + 'padding:12px 14px">'
      + '<div class="sec" style="padding:0 0 6px">Rename group</div>'
      + '<div style="display:flex;gap:8px;align-items:center">'
      + '<div class="inw' + errCls('grpRename') + '" style="flex:1"><input id="grp-rename-input" type="text" value="' + E(renameVal) + '" placeholder="Group name" aria-invalid="' + (LV.fieldErrs.grpRename ? 'true' : 'false') + '"/></div>'
      + '<button type="button" class="pill on" style="min-height:44px;padding:0 16px" data-act="grprename">Save</button>'
      + '</div>'
      + fieldErr('grpRename')
      + '</div>';

    return renameHtml
      + '<div class="sec" style="' + (isDesktop ? 'padding-left:6px' : '') + '">Members (' + memberUids.length + ')</div>'
      + '<div class="ios-grp" style="' + (isDesktop ? 'margin:0 4px 12px' : '') + '">'
      + membersListHtml
      + addPickerHtml
      + '</div>'
      + '<div style="margin:' + (isDesktop ? '0 4px 12px' : '0 16px 14px') + '">'
      + btn(I('logout', 16) + ' Leave group', 'subtle-red', 'data-go="leave-group-confirm"')
      + '</div>';
  }

  // --- Screen Registry ---
  var SCREENS = {
    'splash': function () {
      return '<div class="scr center" style="background:var(--ink);color:#fff">'
        + global.JCA.mascot('happy', 112, './images/stickers/sticker_wave.png')
        + '<div class="wordmark">jchatt</div>'
        + '<p class="mute">Private by architecture</p>'
        + '<div class="load"><i></i></div></div>';
    },

    'welcome-1': function () {
      var exAcc = null;
      try {
        exAcc = JSON.parse(localStorage.getItem('jchatt_saved_account') || localStorage.getItem('jchatt_cache_me') || 'null');
      } catch (e) {}
      var reconnectCard = '';
      if (exAcc && (exAcc.handle || exAcc.name)) {
        var hName = exAcc.handle || exAcc.name;
        reconnectCard = '<div class="duo-card on" style="margin-bottom:4px;cursor:pointer" data-act="reconnect_saved" role="button" tabindex="0">'
          + av(exAcc.handle || hName, 44, exAcc.avatar, true)
          + '<div style="flex:1;min-width:0">'
          + '<div style="font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:' + peacockInk() + '">Saved on this device</div>'
          + '<b style="display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis">' + E(hName) + '</b>'
          + '</div>'
          + '<span class="pill on" style="font-weight:700">Continue</span>'
          + '</div>';
      }
      return '<div class="scr ob-duo">'
        + duoTop(14, '', '<button type="button" style="color:' + peacockInk() + ';font-weight:700;font-size:14px;min-height:44px;min-width:44px;padding:0 10px" data-go="restore-account">Sign in</button>')
        + '<div class="duo-body" style="align-items:center;text-align:center">'
        + (reconnectCard ? '<div style="width:100%;margin-bottom:18px;text-align:left">' + reconnectCard + '</div>' : '')
        + '<div class="duo-bear" style="margin-bottom:16px">' + global.JCA.mascot('wave', 148, './images/stickers/sticker_wave.png') + '</div>'
        + '<h1 style="font-size:26px;font-weight:800;letter-spacing:-0.025em;line-height:1.18;margin-bottom:10px;max-width:300px">Private chats. Zero phone numbers.</h1>'
        + '<p style="font-size:14.5px;line-height:1.5;color:var(--mute);max-width:296px;margin-bottom:20px">End-to-end encrypted messaging with local keys, vanishing threads, and discreet lock.</p>'
        + '<div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;font-size:12.5px;font-weight:600;color:var(--mute)">'
        + '<span style="display:inline-flex;align-items:center;gap:5px"><span style="color:#00a884">' + I('lock', 14) + '</span> Local Keys</span>'
        + '<span style="display:inline-flex;align-items:center;gap:5px"><span style="color:#00a884">' + I('timer', 14) + '</span> Self-Destruct</span>'
        + '<span style="display:inline-flex;align-items:center;gap:5px"><span style="color:#00a884">' + I('mask', 14) + '</span> Stealth Lock</span>'
        + '</div></div>'
        + '<div class="duo-foot">'
        + btn('Get started', '', 'data-go="welcome-2"')
        + btn('I already have an account', 'outline', 'data-go="restore-account"')
        + '<div style="font-size:12px;color:var(--mute);text-align:center;line-height:1.5;padding-top:2px">'
        + 'By continuing you accept our <button type="button" data-act="openlegal" data-v="terms" style="color:' + peacockInk() + ';font-weight:600;min-height:44px;padding:0 6px;display:inline-flex;align-items:center">Terms</button> &amp; <button type="button" data-act="openlegal" data-v="privacy" style="color:' + peacockInk() + ';font-weight:600;min-height:44px;padding:0 6px;display:inline-flex;align-items:center">Privacy Policy</button>'
        + '</div></div></div>';
    },

    'welcome-2': function () {
      var tier = LV.privacyTier || 'balanced';
      var tiers = [
        { id: 'balanced', ic: 'shield', cls: 'lime', title: 'Balanced Private', sub: 'Read receipts on · encrypted chats & calls' },
        { id: 'quiet', ic: 'eyeOff', cls: 'ink', title: 'Extra Quiet', sub: 'Hide read receipts, typing status & alert previews' },
        { id: 'vault', ic: 'lock', cls: 'org', title: 'Strict Vault', sub: 'Screenshot shield + require PIN lock on every open' }
      ];
      return '<div class="scr ob-duo">'
        + duoTop(28, 'welcome-1', '<button type="button" style="color:' + peacockInk() + ';font-weight:700;font-size:14px;min-height:44px;min-width:44px;padding:0 10px" data-go="restore-account">Sign in</button>')
        + '<div class="duo-body">'
        + '<div class="duo-hero">'
        + '<div class="duo-bear">' + global.JCA.mascot('think', 80, './images/stickers/sticker_thinking.png') + '</div>'
        + '<div class="duo-speech"><h2 style="font-size:21px;font-weight:800;letter-spacing:-.025em;margin-bottom:4px">Choose privacy preset</h2><p style="font-size:13px;font-weight:400;color:var(--mute)">You can customize every option anytime in Settings.</p></div>'
        + '</div>'
        + '<div class="duo-list">'
        + tiers.map(function (t) {
          var on = tier === t.id;
          return '<button type="button" class="duo-card ' + (on ? 'on' : '') + '" data-act="picktier" data-v="' + t.id + '">'
            + ico(t.ic, t.cls)
            + '<div style="flex:1;min-width:0"><b style="display:block;font-size:15px;font-weight:700;margin-bottom:2px">' + E(t.title) + '</b><span style="display:block;font-size:12.5px;color:var(--mute)">' + E(t.sub) + '</span></div>'
            + '<span class="duo-ck">' + (on ? I('check', 13) : '') + '</span>'
            + '</button>';
        }).join('')
        + '</div></div>'
        + '<div class="duo-foot">'
        + btn('Continue', '', 'data-go="welcome-3"')
        + '</div></div>';
    },

    'welcome-3': function () {
      return '<div class="scr ob-duo">'
        + duoTop(42, 'welcome-2', '')
        + '<div class="duo-body">'
        + '<div class="duo-hero">'
        + '<div class="duo-bear">' + global.JCA.mascot('secret', 80, './images/stickers/sticker_secret.png') + '</div>'
        + '<div class="duo-speech"><h2 style="font-size:21px;font-weight:800;letter-spacing:-.025em;margin-bottom:4px">Identity without a SIM</h2><p style="font-size:13px;font-weight:400;color:var(--mute)">Secured by a 12-word recovery phrase created only on your device.</p></div>'
        + '</div>'
        + '<div class="duo-facts">'
        + '<div class="duo-fact">' + ico('key', 'lime') + '<div><b>Generated on your device</b><span>Only you hold your private handle credentials and recovery phrase.</span></div></div>'
        + '<div class="duo-fact">' + ico('users', 'ink') + '<div><b>Separate identity masks</b><span>Keep Personal, Work, and Ghost handles neatly isolated.</span></div></div>'
        + '</div></div>'
        + '<div class="duo-foot">'
        + btn('Create my private ID', '', 'data-go="create-id"')
        + btn('Restore existing account', 'outline', 'data-go="restore-account"')
        + '</div></div>';
    },

    'create-id': function () {
      var d = LV.draftCreate;
      var suggest = d.handle || global.JCA.randomHandle();
      if (!d.handle) d.handle = suggest;
      var avChoices = global.JCA.ASSETS.humans.slice(0, 6).concat(global.JCA.ASSETS.mascots.slice(0, 4));
      var curAv = d.avatar || '';
      var invBanner = LV.pendingInvitePreview
        ? '<div class="card" style="background:#e6f7f3;color:#0a2230;margin:0 0 14px"><b>Invite ready from ' + E(LV.pendingInvitePreview.name || LV.pendingInvitePreview.handle) + '</b><p style="font-size:12.5px">Finish creating your ID and your encrypted chat opens automatically.</p></div>'
        : '';
      var optionalCustomHtml = '<div style="display:grid;place-items:center;margin:4px 0 8px">' + av(d.handle, 64, curAv) + '</div>'
        + '<div class="av-pick-row">'
        + avChoices.map(function (u) {
          var sel = curAv === u;
          return '<button type="button" class="av-pick ' + (sel ? 'on' : '') + '" data-act="pickcreateav" data-v="' + E(u) + '" aria-label="Select avatar"><img src="' + E(u) + '" alt="Avatar"/></button>';
        }).join('')
        + '</div>'
        + '<div class="sec" style="padding:4px 0 6px">Display Name (optional)</div>'
        + '<div class="inw" style="margin-bottom:12px">'
        + '<input id="cid-name" type="text" value="' + E(d.name) + '" placeholder="Friendly name shown to contacts"/>'
        + '</div>'
        + '<div class="sec" style="padding:2px 0 6px">Starting Mask</div>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
        + ['Personal', 'Work', 'Ghost'].map(function (mk) {
          return '<button type="button" class="pill ' + (d.mask === mk ? 'on' : '') + '" data-act="pickmask" data-v="' + mk + '">' + mk + '</button>';
        }).join('')
        + '</div>';
      var signupErr = (LV.fieldErrs && LV.fieldErrs.cidHandle) || d.error || '';
      return '<div class="scr ob-duo">'
        + duoTop(56, 'welcome-3', '')
        + '<div class="duo-body" style="justify-content:flex-start">'
        + invBanner
        + '<div class="duo-hero" style="margin-top:4px">'
        + '<div class="duo-bear">' + global.JCA.mascot('happy', 72, './images/stickers/sticker_wave.png') + '</div>'
        + '<div class="duo-speech"><h2 style="font-size:21px;font-weight:800;letter-spacing:-.025em;margin-bottom:4px">Pick your private @ID</h2><p style="font-size:13px;font-weight:400;color:var(--mute)">Only an @handle is needed to start. No phone number or email required.</p></div>'
        + '</div>'
        + '<div class="sec" style="padding-left:0">Private Handle</div>'
        + '<div class="inw' + (signupErr ? ' has-err' : '') + '" style="margin-bottom:' + (signupErr ? '0' : '6px') + '">'
        + '<input id="cid-handle" type="text" value="' + E(d.handle) + '" placeholder="@your.private.id" aria-invalid="' + (signupErr ? 'true' : 'false') + '"/>'
        + '<button type="button" title="Randomize" aria-label="Suggest random handle" style="min-width:44px;min-height:44px;display:grid;place-items:center" data-act="randhandle">' + I('refresh', 18) + '</button>'
        + '</div>'
        + (signupErr ? '<div class="field-err" role="alert">' + I('alert', 14) + '<span>' + E(signupErr) + '</span></div>' : '<p style="font-size:12px;color:var(--mute);margin:0 4px 14px">People can reach you by sharing this handle or a one-time QR.</p>')
        + advSec('signup_opts', 'Add display name, avatar & mask', 'Optional · You can change this anytime in Profile', optionalCustomHtml, true)
        + '</div>'
        + '<div class="duo-foot">'
        + btn(d.busy ? '<span class="btn-spin"></span> Creating encrypted ID...' : 'Continue', d.busy ? 'is-loading' : '', 'data-act="signup"')
        + '<button type="button" class="btn ghost" data-go="restore-account">Already have an ID or link code?</button>'
        + '</div></div>';
    },

    'restore-account': function () {
      var r = LV.draftRestore;
      var exAcc = null;
      try {
        exAcc = JSON.parse(localStorage.getItem('jchatt_saved_account') || localStorage.getItem('jchatt_cache_me') || 'null');
      } catch (e) {}
      var hErr = (LV.fieldErrs && LV.fieldErrs.resHandle) || '';
      var pErr = (LV.fieldErrs && LV.fieldErrs.resPhrase) || (!hErr && r.tab === 'phrase' ? (r.error || '') : '');
      var cErr = (LV.fieldErrs && LV.fieldErrs.resCode) || (r.tab === 'code' ? (r.error || '') : '');
      return '<div class="scr ob-duo">'
        + duoTop(35, 'welcome-1', '<span style="font-size:12.5px;font-weight:600;color:var(--mute)">Sign in</span>')
        + '<div class="duo-body" style="justify-content:flex-start">'
        + '<div style="margin-bottom:14px">'
        + '<h2 style="font-size:22px;font-weight:800;letter-spacing:-.025em;margin-bottom:2px">Restore or Link</h2>'
        + '<p style="font-size:13.5px;color:var(--mute)">Sign in on this device with zero tracking.</p>'
        + '</div>'
        + (exAcc && (exAcc.handle || exAcc.name)
          ? '<div class="card" style="' + (LV.settings.darkMode ? 'background:#0d332a;border:1px solid rgba(73,230,180,0.28);color:#f1f7fb;' : 'background:#e6f7f3;border:1px solid rgba(0,168,132,0.28);color:#0a2230;') + 'margin:0 0 14px;text-align:left">'
            + '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:' + peacockInk() + '">Saved on this device</div>'
            + '<div style="font-size:15px;font-weight:700;margin:3px 0 8px">' + E(exAcc.handle || exAcc.name) + '</div>'
            + btn('Continue as ' + E(exAcc.handle || exAcc.name), 'ink', 'data-act="reconnect_saved"')
            + '</div>'
          : '')
        + '<div style="display:flex;gap:8px;margin-bottom:14px">'
        + '<button type="button" class="pill ' + (r.tab === 'phrase' ? 'on' : '') + '" style="min-height:44px" data-act="rtab" data-v="phrase">12-Word Phrase</button>'
        + '<button type="button" class="pill ' + (r.tab === 'code' ? 'on' : '') + '" style="min-height:44px" data-act="rtab" data-v="code">Device Link Code</button>'
        + '</div>'
        + (r.tab === 'phrase'
          ? '<div class="sec" style="padding-left:0">Your Private ID</div>'
            + '<div class="inw' + (hErr ? ' has-err' : '') + '" style="margin-bottom:' + (hErr ? '0' : '10px') + '"><input id="res-handle" type="text" value="' + E(r.handle) + '" placeholder="@your.private.id" aria-invalid="' + (hErr ? 'true' : 'false') + '"/></div>'
            + (hErr ? '<div class="field-err" role="alert">' + I('alert', 14) + '<span>' + E(hErr) + '</span></div>' : '')
            + '<div class="sec" style="padding-left:0">12-Word Recovery Phrase</div>'
            + '<textarea id="res-phrase" rows="3" class="' + (pErr ? 'has-err' : '') + '" aria-invalid="' + (pErr ? 'true' : 'false') + '" style="width:100%;border-radius:14px;padding:12px;border:1px solid var(--line);font:inherit;background:var(--paper);color:var(--text)" placeholder="Enter all 12 words separated by spaces...">' + E(r.phrase) + '</textarea>'
            + (pErr ? '<div class="field-err" role="alert">' + I('alert', 14) + '<span>' + E(pErr) + '</span></div>' : '')
          : '<div class="sec" style="padding-left:0">One-Time Device Code</div>'
            + '<div class="inw' + (cErr ? ' has-err' : '') + '" style="margin-bottom:' + (cErr ? '0' : '10px') + '"><input id="res-code" type="text" value="' + E(r.code) + '" placeholder="ABCD-EF23" aria-invalid="' + (cErr ? 'true' : 'false') + '" style="text-transform:uppercase;letter-spacing:.12em;font-weight:700"/></div>'
            + (cErr ? '<div class="field-err" role="alert">' + I('alert', 14) + '<span>' + E(cErr) + '</span></div>' : '')
            + '<div class="handoff-card">'
            + '<b style="font-size:13px">Link your existing JChatt account</b>'
            + '<div class="handoff-steps">'
            + '<div class="handoff-step"><span class="handoff-num">1</span><span>Open JChatt on your primary phone or browser</span></div>'
            + '<div class="handoff-step"><span class="handoff-num">2</span><span>Open <b>Shield &rarr; Linked Devices &rarr; Link a device</b></span></div>'
            + '<div class="handoff-step"><span class="handoff-num">3</span><span>Enter the 8-character code above or scan the QR</span></div>'
            + '</div></div>'
        )
        + '</div>'
        + '<div class="duo-foot">'
        + btn(r.busy ? '<span class="btn-spin"></span> Verifying credentials...' : (r.tab === 'phrase' ? 'Restore account' : 'Link this device'), r.busy ? 'is-loading' : '', 'data-act="dorestore"')
        + btn('Import .jchatt Backup File', 'ink', 'data-act="import_recovery_file"')
        + btn('Create a brand new ID', 'outline', 'data-go="create-id"')
        + '</div></div>';
    },

    'secure-device': function () {
      var s = LV.settings;
      var duressHtml = '<div class="sec" style="padding:2px 0 6px">Duress Decoy PIN (optional)</div>'
        + '<div class="inw' + errCls('secDpin') + '"><input id="sec-dpin" type="password" maxlength="4" inputmode="numeric" value="' + E(s.duressPin || '') + '" placeholder="Opens empty decoy inbox (e.g. 9999)" aria-invalid="' + (LV.fieldErrs.secDpin ? 'true' : 'false') + '"/></div>'
        + fieldErr('secDpin')
        + '<p style="font-size:12px;color:var(--mute);margin-top:6px;line-height:1.45">Entering this secondary PIN reveals a decoy chat list while keeping real threads sealed.</p>';
      return '<div class="scr ob-duo">'
        + duoTop(70, 'create-id', '<button type="button" style="color:' + peacockInk() + ';font-weight:700;font-size:14px;min-height:44px;min-width:44px;padding:0 10px" data-go="recovery-phrase">Skip</button>')
        + '<div class="duo-body" style="justify-content:flex-start">'
        + '<div class="duo-hero" style="margin-top:4px">'
        + '<div class="duo-bear">' + global.JCA.mascot('shield', 72, './images/stickers/sticker_secret.png') + '</div>'
        + '<div class="duo-speech"><h2 style="font-size:21px;font-weight:800;letter-spacing:-.025em;margin-bottom:4px">Lock this device</h2><p style="font-size:13px;font-weight:400;color:var(--mute)">Protect your messages when your phone is unlocked.</p></div>'
        + '</div>'
        + '<div class="ios-grp" style="margin:0 0 14px">' + togSq('fingerprint', 'green', 'Fingerprint / Face Unlock', 'Touch sensor to open', s.biometric, 'biometric') + togSq('lock', 'blue', 'Require 4-digit PIN', 'Prompt on every launch', s.appLock, 'appLock') + '</div>'
        + '<div class="sec" style="padding-left:0">4-Digit Unlock PIN</div>'
        + '<div class="inw' + errCls('secPin') + '" style="margin-bottom:' + (LV.fieldErrs.secPin ? '0' : '12px') + '"><input id="sec-pin" type="password" maxlength="4" inputmode="numeric" value="' + E(s.lockPin || '') + '" placeholder="Leave blank or enter 4 digits (e.g. 2468)" aria-invalid="' + (LV.fieldErrs.secPin ? 'true' : 'false') + '"/></div>'
        + fieldErr('secPin')
        + advSec('duress_pin', 'Advanced: Duress decoy PIN', 'Secondary PIN opens a harmless decoy inbox', duressHtml, true, !!(s.duressPin || LV.fieldErrs.secDpin))
        + '</div>'
        + '<div class="duo-foot">' + btn(LV.saveState.savepins === 'done' ? '<span class="save-pill">' + I('check', 14) + ' Saved!</span>' : 'Save &amp; continue', '', 'data-act="savepins"') + '</div>'
        + '</div>';
    },

    'recovery-phrase': function () {
      var words = (LV.settings.phrase && LV.settings.phrase.length === 12) ? LV.settings.phrase : global.JCA.generatePhrase();
      LV.settings.phrase = words;
      var qz = LV.seedQuiz || { targets: [2, 8], picked: {}, wrongWord: '' };
      var tA = words[qz.targets[0]];
      var tB = words[qz.targets[1]];
      var pool = [tA, tB, words[0] !== tA && words[0] !== tB ? words[0] : words[4], words[11] !== tA && words[11] !== tB ? words[11] : words[6]].slice().sort();
      var doneCount = (qz.picked[tA] ? 1 : 0) + (qz.picked[tB] ? 1 : 0);
      return '<div class="scr ob-duo">'
        + duoTop(84, 'secure-device', '')
        + '<div class="duo-body" style="justify-content:flex-start">'
        + '<div class="duo-hero">'
        + '<div class="duo-bear">' + global.JCA.mascot(doneCount === 2 ? 'celebrate' : 'secret', 76, doneCount === 2 ? './images/stickers/sticker_celebrate.png' : './images/stickers/sticker_secret.png') + '</div>'
        + '<div class="duo-speech"><h2 style="font-size:20px;font-weight:800;letter-spacing:-.02em;margin-bottom:3px">' + (doneCount === 2 ? 'Recovery key confirmed' : 'Save your 12 recovery words') + '</h2><p style="font-size:13px;font-weight:400;color:var(--mute)">' + (doneCount === 2 ? 'Keep this written offline in a safe place.' : 'Write these words down offline. Only you can restore your @ID.') + '</p></div>'
        + '</div>'
        + '<div class="seed-grid">'
        + words.map(function (w, i) { return '<div class="seed-word"><em>' + (i + 1) + '.</em>' + E(w) + '</div>'; }).join('')
        + '</div>'
        + '<div class="seed-quiz-box' + (doneCount === 2 ? ' row-shine' : '') + '">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:600">'
        + '<span>' + (doneCount === 2 ? 'Quick check passed' : 'Verify: tap word #' + (qz.targets[0] + 1) + ' &amp; #' + (qz.targets[1] + 1)) + '</span>'
        + '<span style="color:' + peacockInk() + '">' + doneCount + '/2</span>'
        + '</div>'
        + '<div class="seed-quiz-row">'
        + pool.map(function (pw) {
          var isOk = !!qz.picked[pw];
          var isErr = qz.wrongWord === pw;
          return '<button type="button" class="seed-quiz-pill ' + (isOk ? 'ok' : (isErr ? 'err' : '')) + '" style="min-height:44px" data-act="seedquiz" data-v="' + E(pw) + '">' + (isOk ? I('check', 12) + ' ' : '') + E(pw) + '</button>';
        }).join('')
        + '</div></div></div>'
        + '<div class="duo-foot">'
        + btn(LV.saveState.copyphrase === 'done' ? '<span class="save-pill">' + I('check', 14) + ' Copied to clipboard</span>' : I('copy', 16) + ' Copy phrase safely', 'outline', 'data-act="copyphrase"')
        + btn('I wrote it down · Continue', '', 'data-act="backedup"')
        + '</div></div>';
    },

    'permissions': function () {
      var perm = (typeof global.Notification !== 'undefined') ? global.Notification.permission : 'default';
      var permBadge = perm === 'granted'
        ? '<span class="save-pill">' + I('check', 12) + ' Enabled</span>'
        : I('next', 16);
      return '<div class="scr ob-duo">'
        + duoTop(94, 'recovery-phrase', '')
        + '<div class="duo-body">'
        + '<div class="duo-hero">'
        + '<div class="duo-bear">' + global.JCA.mascot('happy', 78, './images/stickers/sticker_wave.png') + '</div>'
        + '<div class="duo-speech"><h2 style="font-size:21px;font-weight:800;letter-spacing:-.02em;margin-bottom:4px">Notifications &amp; Audio</h2><p style="font-size:13px;font-weight:400;color:var(--mute)">Optional permissions so alerts and calls work reliably.</p></div>'
        + '</div>'
        + '<div class="duo-list">'
        + '<button type="button" class="duo-card" data-act="reqnotif">' + sq('bell', 'org') + '<div style="flex:1"><b style="display:block;font-size:14.5px;font-weight:700">Message notifications</b><span style="display:block;font-size:12.5px;color:var(--mute)">Disguised previews without leaking message text</span></div>' + permBadge + '</button>'
        + '<button type="button" class="duo-card" data-act="reqmedia">' + sq('mic', 'blue') + '<div style="flex:1"><b style="display:block;font-size:14.5px;font-weight:700">Microphone &amp; camera</b><span style="display:block;font-size:12.5px;color:var(--mute)">Only active during calls, voice notes &amp; QR scans</span></div>' + I('next', 16) + '</button>'
        + '</div></div>'
        + '<div class="duo-foot">'
        + btn('Finish setup', '', 'data-go="account-ready"')
        + '</div></div>';
    },

    'account-ready': function () {
      var me = global.JFE.me || {};
      return '<div class="scr ob-duo">'
        + duoTop(100, 'permissions', '')
        + '<div style="flex:1;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;padding:12px 0">'
        + '<div class="duo-bear">' + global.JCA.mascot('celebrate', 136, './images/stickers/sticker_celebrate.png') + '</div>'
        + '<span class="pill on row-shine" style="font-weight:700">' + I('check', 13) + ' Encrypted Vault Ready</span>'
        + '<h2 style="font-size:26px;font-weight:800;letter-spacing:-.03em">You are live on JChatt</h2>'
        + '<p style="font-size:14px;color:var(--mute);max-width:300px;line-height:1.5">Your handle <b style="color:var(--text)">' + E(me.handle || '@user') + '</b> is active with end-to-end encryption.</p>'
        + '</div>'
        + '<div class="duo-foot">'
        + btn('Save 1-Tap .jchatt Backup File', 'ink', 'data-act="save_recovery_file"')
        + btn('Open my inbox', '', 'data-act="enterapp"')
        + '</div></div>';
    },

    // --- Tab 1: Chats ---
    'chats': function () {
      var Engine = global.JFE;
      var me = Engine.me || {};
      var allChats = sortedChats(false);
      var archCount = Object.keys(Engine.chats || {}).filter(function (k) { return Engine.chats[k].archived; }).length;
      var list = allChats.filter(function (c) {
        if (LV.filter === 'unread') return (c.unread || 0) > 0;
        if (LV.filter === 'groups') return c.kind === 'group';
        return true;
      });
      var pinned = list.filter(function (c) { return c.pinned; });
      var normal = list.filter(function (c) { return !c.pinned; });

      function chatRowHtml(c) {
        var isMeLast = c.lastFrom && c.lastFrom === Engine.uid;
        var pres = c.peerUid && Engine.peerPresence[c.peerUid];
        var online = !!(pres && pres.online);
        var badge = c.unread > 0
          ? (c.muted ? '<span class="tag">' + I('bellOff', 11) + ' ' + c.unread + '</span>' : '<span class="badge">' + c.unread + '</span>')
          : (c.muted ? I('bellOff', 13) : '');
        var subPrefix = isMeLast ? '<span class="tk ' + (c.lastRead ? 'r' : '') + '">' + I('tick2', 14) + '</span>' : '';
        return row(
          av(c.name || c.handle || c.id, 48, c.avatar, online),
          E(c.name || c.handle || 'Conversation'),
          subPrefix + E(c.lastText || (c.kind === 'group' ? 'Group created' : 'Encrypted chat ready')),
          (c.lastTs ? fmtTime(c.lastTs) + ' ' : '') + badge,
          'data-act="open" data-id="' + E(c.id) + '"'
        );
      }

      var bodyInner = '';
      if (!allChats.length && !archCount) {
        bodyInner = emptyP(
          'chats',
          'Quiet in here',
          'Your inbox starts 100% clean. Add a friend by @private-id, scan their QR, or share an invite link.',
          btn(I('userPlus', 17) + ' Add contact by @ID', '', 'data-go="add-contact"')
          + btn(I('share', 17) + ' Share one-time invite', 'ink', 'data-go="invite"'),
          'wave'
        );
      } else {
        if (archCount) {
          bodyInner += row(ico('archive', 'ink'), 'Archived chats', archCount + ' hidden thread' + (archCount > 1 ? 's' : ''), '', 'data-go="archive"');
        }
        if (pinned.length) {
          bodyInner += '<div class="sec">Pinned</div>' + pinned.map(chatRowHtml).join('');
        }
        if (normal.length) {
          if (pinned.length) bodyInner += '<div class="sec">Recent</div>';
          bodyInner += normal.map(chatRowHtml).join('');
        } else if (!pinned.length) {
          bodyInner += emptyP('filter', 'No matches', 'No conversations match the current filter.', btn('Show all chats', 'outline', 'data-act="filt" data-v="all"'), 'think');
        }
      }

      var sst = Engine.getSyncStatus ? Engine.getSyncStatus() : { online: true, connected: true, pendingCount: 0, syncing: false };
      var statusBanner = '';
      if (!sst.online || (!sst.connected && sst.pendingCount > 0)) {
        statusBanner = '<div class="sync-bar">'
          + '<span style="display:flex;align-items:center;gap:8px"><span class="spin"></span>'
          + (sst.pendingCount > 0 ? ('Waiting for network · ' + sst.pendingCount + ' queued') : 'Waiting for network...')
          + '</span>'
          + '<button type="button" class="pill" data-act="syncnow">Retry</button></div>';
      } else if (sst.pendingCount > 0 || sst.syncing) {
        statusBanner = '<div class="sync-bar" style="background:#e2f4d0;border-color:#bfe39f;color:#244708">'
          + '<span style="display:flex;align-items:center;gap:8px"><span class="spin"></span>'
          + (sst.pendingCount > 0 ? ('Syncing ' + sst.pendingCount + ' queued message' + (sst.pendingCount > 1 ? 's' : '') + '...') : 'Updating messages...')
          + '</span></div>';
      }

      var airbnbSearchPill = '<button type="button" class="search-trigger" data-go="search" aria-label="Search chats, @IDs, messages, media">'
        + I('search', 17)
        + '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Search chats, @IDs, messages, media...</span>'
        + I('filter', 15)
        + '</button>';

      return '<div class="scr">'
        + renderInAppNotif()
        + hdr(
          '<span style="font-size:26px;font-weight:800;letter-spacing:-.04em">jchatt</span>',
          E(me.handle || ''),
          '',
          rb('userPlus', 'data-go="add-contact" aria-label="Add by @ID"') + ' ' + rb('qr', 'data-go="qr" aria-label="Scan or Share QR"')
        )
        + airbnbSearchPill
        + statusBanner
        + '<div class="chips">'
        + chip('all', 'All', LV.filter === 'all')
        + chip('unread', 'Unread', LV.filter === 'unread')
        + chip('groups', 'Groups', LV.filter === 'groups')
        + '<button type="button" class="chip" data-go="folders" aria-label="Folders">' + I('folder', 14) + ' Folders</button>'
        + '</div>'
        + '<div class="body">' + bodyInner + '</div>'
        + '<button type="button" class="fab" data-go="new-chat" title="New chat" aria-label="New chat">' + I('edit', 22) + '</button>'
        + navBar('chats')
        + '</div>';
    },

    'chats-empty': function () { return SCREENS['chats'](); },
    'inbox': function () { return SCREENS['chats'](); },

    // --- Tab 2: Updates (Statuses & Channels) ---
    'updates': function () {
      var Engine = global.JFE;
      var me = Engine.me || {};
      var statuses = Engine.getVisibleStatuses();
      var mine = statuses.filter(function (s) { return s.uid === Engine.uid; });
      var others = statuses.filter(function (s) { return s.uid !== Engine.uid; });

      var body = '<div class="sec">My status</div>'
        + row(
          '<span class="ring ' + (mine.length ? '' : 'd') + '">' + av(me.handle || 'me', 46, me.avatar) + '</span>',
          'My Status',
          mine.length ? E(mine[0].text || 'Photo update') + ' · ' + fmtTime(mine[0].ts) : 'Tap to post an encrypted 24h update',
          '',
          'data-go="' + (mine.length ? 'status-view' : 'status-compose') + '"' + (mine.length ? ' data-sid="' + E(mine[0].id) + '"' : '')
        )
        + '<div style="padding:4px 16px 8px;display:flex;gap:8px">'
        + btn(I('plus', 16) + ' New status', '', 'data-go="status-compose"')
        + '</div>'
        + '<div class="sec">Contacts (24h encrypted)</div>';

      if (!others.length) {
        body += emptyP('updates', 'No contact updates yet', 'Statuses shared by your contacts disappear automatically after 24 hours.', btn('Share your first status', 'outline', 'data-go="status-compose"'), 'happy');
      } else {
        body += others.map(function (st) {
          var viewed = st.viewers && st.viewers[Engine.uid];
          return row(
            '<span class="ring ' + (viewed ? 'd' : '') + '">' + av(st.name || st.handle, 46, st.avatar) + '</span>',
            E(st.name || st.handle),
            E(st.text || 'Photo update'),
            fmtTime(st.ts),
            'data-act="viewst" data-id="' + E(st.id) + '"'
          );
        }).join('');
      }

      return '<div class="scr">'
        + renderInAppNotif()
        + hdr('<span class="ttl big">Updates</span>', '', '', rb('plus', 'data-go="status-compose" aria-label="New status"'))
        + '<div class="body">' + body + '</div>'
        + navBar('updates')
        + '</div>';
    },

    // --- Tab 3: Calls ---
    'calls': function () {
      var Engine = global.JFE;
      var logs = Object.keys(Engine.callLogs || {}).map(function (k) { return Engine.callLogs[k]; })
        .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      var body = '';
      if (!logs.length) {
        body = emptyP(
          'calls',
          'No recent calls',
          'End-to-end WebRTC voice and video calls with any contact will appear here.',
          btn('Start a call', '', 'data-go="new-chat"'),
          'wave'
        );
      } else {
        body = logs.map(function (c) {
          var sub = (c.dir === 'out' ? 'Outgoing' : (c.missed ? 'Missed' : 'Incoming'))
            + (c.durSec ? ' · ' + fmtDur(c.durSec) : '')
            + ' · ' + fmtTime(c.ts);
          return row(
            av(c.name || c.handle, 46, c.avatar),
            '<span style="' + (c.missed ? 'color:var(--orange)' : '') + '">' + E(c.name || c.handle) + '</span>',
            sub,
            I(c.video ? 'video' : 'calls', 18),
            'data-act="callto" data-uid="' + E(c.peerUid) + '" data-v="' + (c.video ? '1' : '0') + '"'
          );
        }).join('');
      }
      return '<div class="scr">'
        + renderInAppNotif()
        + hdr('<span class="ttl big">Calls</span>', '', '', rb('plus', 'data-go="new-chat" aria-label="New call"'))
        + '<div class="body">' + body + '</div>'
        + navBar('calls')
        + '</div>';
    },

    // --- Tab 4: Shield (Notion-style Dashboard) ---
    'shield': function () {
      var s = LV.settings;
      var score = shieldScore();
      var disObj = global.JCA.DIS.find(function (d) { return d.id === s.disguise; }) || global.JCA.DIS[0];
      var nextTip = !s.phraseBackedUp
        ? { t: 'Back up your 12-word recovery phrase', sub: 'Required if you lose or switch this phone', cta: 'Back up now', g: 'recovery-phrase' }
        : (!s.appLock ? { t: 'Turn on 4-digit App Lock PIN', sub: 'Prevent anyone near your phone from opening chats', cta: 'Set up PIN', g: 'secure-device' }
          : (s.disguise === 'default' ? { t: 'Device protection active', sub: 'Optional: disguise launcher as Calculator or Notes', cta: 'App Disguise', g: 'disguise' }
            : { t: 'Everything protected', sub: 'E2EE keys verified, lock armed, and disguise active', cta: 'Linked Devices', g: 'devices' }));
      var sst = (global.JFE && global.JFE.getSyncStatus) ? global.JFE.getSyncStatus() : { pendingCount: 0, online: true };
      var syncLabel = sst.pendingCount > 0 ? (sst.pendingCount + ' queued') : (sst.online ? 'All synced' : 'Offline ready');
      var advBody = '<div style="padding:12px 14px">'
        + '<div class="ndisclose-grid" style="margin-top:0;padding-top:0;border-top:0">'
        + '<div class="ndisclose-stat"><span>Message cipher</span><b>AES-256-GCM</b></div>'
        + '<div class="ndisclose-stat"><span>Session ratchet</span><b>Forward v3</b></div>'
        + '<div class="ndisclose-stat"><span>Offline queue</span><b>' + E(syncLabel) + '</b></div>'
        + '<div class="ndisclose-stat"><span>Recovery backup</span><b>' + (s.phraseBackedUp ? 'Verified' : 'Pending') + '</b></div>'
        + '</div></div>'
        + '<div style="border-top:0.5px solid var(--line)">'
        + row(sq('shield', 'blue'), 'Privacy &amp; anti-screenshot', 'Relay calls, read receipts &amp; lock', I('next', 15), 'data-go="privacy-settings"')
        + row(sq('globe', 'teal'), 'Network &amp; onion relay', s.onionRoute ? 'Relay armed' : 'Direct P2P / Firebase', I('next', 15), 'data-go="network"')
        + '</div>';

      return '<div class="scr">'
        + renderInAppNotif()
        + hdr('<span class="ttl big">Shield</span>', 'Device privacy &amp; vault', '', rb('settings', 'data-go="privacy-settings" aria-label="Privacy settings"'))
        + '<div class="body pad" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="padding:14px;display:flex;align-items:center;gap:14px">'
        + '<div class="ringc" style="--p:' + score + ';width:78px;height:78px"><div style="width:60px;height:60px"><b style="font-size:19px">' + score + '%</b><small>Health</small></div></div>'
        + '<div style="flex:1;min-width:0">'
        + '<b style="display:block;font-size:15.5px;letter-spacing:-.01em">' + E(nextTip.t) + '</b>'
        + '<p style="font-size:12.5px;color:var(--mute);margin:2px 0 8px;line-height:1.35">' + E(nextTip.sub) + '</p>'
        + '<button type="button" class="pill on" style="min-height:44px" data-go="' + nextTip.g + '">' + E(nextTip.cta) + '</button>'
        + '</div></div>'
        + '<div class="sec">Protection &amp; Disguise</div>'
        + '<div class="ios-grp">'
        + row(sq('key', 'green'), 'Recovery phrase &amp; keys', s.phraseBackedUp ? 'Verified offline' : 'Backup recommended', I('next', 15), 'data-go="recovery-phrase"')
        + row(sq('lock', 'blue'), 'Hidden Vault', 'Separate PIN space for chats', I('next', 15), 'data-go="vault-lock"')
        + row(sq(disObj.ic, 'org'), 'App Disguise', E(disObj.name), I('next', 15), 'data-go="disguise"')
        + row(sq('mask', 'indigo'), 'Identity Masks', 'Switch display persona', I('next', 15), 'data-go="masks"')
        + row(sq('laptop', 'teal'), 'Linked Devices', 'Pair Web &amp; secondary phones', I('next', 15), 'data-go="devices"')
        + '</div>'
        + advSec('shield_adv', 'Advanced diagnostics & network', 'Cipher telemetry, offline queue & onion relay', advBody, false, !!(LV.shieldExpanded || (LV.advOpen && LV.advOpen.shield_adv)))
        + '</div>'
        + navBar('shield')
        + '</div>';
    },

    // --- Tab 5: Profile (Rightmost per J-Curve Law) ---
    'settings': function () {
      var me = global.JFE.me || {};
      var s = LV.settings;
      var multiAcc = [];
      try {
        multiAcc = JSON.parse(localStorage.getItem('jchatt_all_accounts') || '[]');
      } catch (e) {}

      var accountSwitcherHtml = '';
      if (multiAcc.length > 0) {
        accountSwitcherHtml = '<div class="ios-grp" style="padding:12px 14px">'
          + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">'
          + '<b style="font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)">Accounts (' + (multiAcc.length) + ')</b>'
          + '<button type="button" class="pill on" style="min-height:44px" data-act="add_new_account">+ Add Account</button>'
          + '</div>'
          + multiAcc.map(function (acc) {
            var isCurrent = acc.uid === me.uid || acc.handle === me.handle;
            return '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;' + (isCurrent ? 'font-weight:600;' : 'opacity:0.85;') + '">'
              + av(acc.handle || 'user', 36, acc.avatar, true)
              + '<div style="flex:1;min-width:0">'
              + '<div style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(acc.name || acc.handle) + (isCurrent ? ' <span style="font-size:11px;color:' + peacockInk() + '">Active</span>' : '') + '</div>'
              + '<div style="font-size:12px;color:var(--mute)">' + E(acc.handle) + '</div>'
              + '</div>'
              + (!isCurrent ? '<button type="button" class="pill" style="min-height:44px" data-act="switch_account" data-uid="' + E(acc.uid) + '">Switch</button>' : '')
              + '</div>';
          }).join('')
          + '</div>';
      }

      var toolsHtml = row(sq('search', 'slate'), 'Quick commands', 'Jump between chats or lock', '<span class="kbd">&#8984;K</span>', 'data-act="open_cmd_palette"')
        + row(sq('star', 'org'), 'Starred messages', Object.keys(s.starredIds || {}).length + ' saved', I('next', 15), 'data-go="starred"')
        + row(sq('wallet', 'teal'), 'Private ledger', 'Local IOU &amp; contact balances', I('next', 15), 'data-go="wallet"')
        + row(sq('compass', 'org'), 'Mini-Apps &amp; Digests', 'On-device workspace utilities', I('next', 15), 'data-go="explore"');

      return '<div class="scr">'
        + renderInAppNotif()
        + hdr('<span class="ttl big">Profile</span>', E(me.handle || ''), '', rb('qr', 'data-go="my-qr" aria-label="My QR code"'))
        + '<div class="body pad" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="margin-top:2px">'
        + row(av(me.handle || 'me', 54, me.avatar, false), E(me.name || me.handle || 'Account'), E(me.bio || 'Available on JChatt') + (me.handle ? ' · ' + E(me.handle) : ''), I('edit', 17), 'data-go="profile-edit"')
        + '</div>'
        + accountSwitcherHtml
        + '<div class="sec">Preferences</div>'
        + '<div class="ios-grp">'
        + row(sq('palette', 'indigo'), 'Appearance', (s.darkMode ? 'Dark' : 'Light') + ' · ' + E(s.theme), I('next', 15), 'data-go="appearance"')
        + row(sq('lock', 'blue'), 'Privacy &amp; Locks', 'Receipts, PIN &amp; screenshots', I('next', 15), 'data-go="privacy-settings"')
        + row(sq('bell', 'org'), 'Notifications', 'Disguised alerts &amp; sound', I('next', 15), 'data-go="notifications"')
        + row(sq('cloud', 'green'), 'Storage &amp; Backup', 'Media &amp; JSON export', I('next', 15), 'data-go="storage"')
        + '</div>'
        + '<div class="sec">Account &amp; Support</div>'
        + '<div class="ios-grp">'
        + row(sq('share', 'green'), 'Invite a friend', 'Create a one-time link or QR', I('next', 15), 'data-go="invite"')
        + row(sq('help', 'blue'), 'Help &amp; About JChatt', 'FAQ, changelog &amp; privacy docs', I('next', 15), 'data-go="settings-more"')
        + row(sq('logout', 'red'), 'Sign out or lock', 'Return to welcome or lock screen', I('next', 15), 'data-go="logout-confirm"')
        + '</div>'
        + advSec('profile_tools', 'Advanced workspace tools', 'Quick commands, starred, local ledger & utilities', toolsHtml, false)
        + '</div>'
        + navBar('settings')
        + '</div>';
    },

    // --- Active Conversation (1:1 & Group) ---
    'chat': function () { return renderChatScreen(false); },
    'chat-group': function () { return renderChatScreen(true); },

    // --- Sheets & Modals over Chat (Zero Duplicate DOM IDs on Desktop!) ---
    'attach-sheet': function (opts) {
      return modalSheetScreen('chat', 'Attach securely',
        '<div class="grid3">'
        + '<button type="button" data-act="pickphoto">' + ico('photo', 'lime') + '<span>Photo</span></button>'
        + '<button type="button" data-act="pickviewonce">' + ico('eye', 'org') + '<span>View-Once Photo</span></button>'
        + '<button type="button" data-go="voice-record">' + ico('mic', 'ink') + '<span>Voice Note</span></button>'
        + '<button type="button" data-go="poll-create">' + ico('poll', 'lime') + '<span>Live Poll</span></button>'
        + '<button type="button" data-act="sendloc">' + ico('location', 'ink') + '<span>Approx. Location</span></button>'
        + '<button type="button" data-go="contact-share">' + ico('user', 'ink') + '<span>Contact Card</span></button>'
        + '<button type="button" data-act="pickdoc">' + ico('file', 'ink') + '<span>Document</span></button>'
        + '<button type="button" data-go="stickers">' + ico('sparkles', 'lime') + '<span>Stickers</span></button>'
        + '<button type="button" data-go="timer-sheet">' + ico('timer', 'org') + '<span>Vanish Timer</span></button>'
        + '</div>', 'chat', opts);
    },

    'contact-share': function (opts) {
      var contacts = knownContacts();
      var body = contacts.length
        ? contacts.map(function (c) {
            return row(av(c.handle || c.name, 42, c.avatar), E(c.name), E(c.handle), I('send', 16), 'data-act="sendcontact" data-uid="' + E(c.uid) + '"');
          }).join('')
        : emptyP('users', 'No contacts to share yet', 'Add a contact by @private-id first to share their card in chat.', btn('Add by @ID', '', 'data-go="add-contact"'), 'think');
      return modalSheetScreen('chat', 'Share contact card', body, 'chat', opts);
    },

    'timer-sheet': function (opts) {
      var chat = global.JFE.chats[LV.curChatId] || {};
      return modalSheetScreen('chat', 'Disappearing messages',
        global.JCA.TIMERS.map(function (t) {
          var on = (chat.timer || 'off') === t.id;
          return row(ico(t.id === 'burn' ? 'flame' : 'timer', on ? 'lime' : ''), E(t.label), E(t.sub), on ? I('check', 17) : '', 'data-act="settimer" data-v="' + t.id + '"');
        }).join(''), 'chat', opts);
    },

    'stickers': function (opts) {
      var items = global.JCA.ASSETS.stickers.map(function (st) {
        return '<button type="button" style="padding:8px;min-height:44px;border-radius:14px;background:var(--in);display:grid;place-items:center;gap:4px" data-act="sendsticker" data-url="' + E(st.url) + '">'
          + '<img src="' + E(st.url) + '" width="68" height="68" alt="' + E(st.label) + '" style="object-fit:contain"/>'
          + '<span style="font-size:10px;color:var(--mute)">' + E(st.label) + '</span></button>';
      }).join('');
      return modalSheetScreen('chat', 'Mascot Stickers', '<div class="grid3">' + items + '</div>', 'chat', opts);
    },

    'voice-record': function (opts) {
      var liveWave = Array.isArray(LV.voiceLiveWaveform) && LV.voiceLiveWaveform.length
        ? LV.voiceLiveWaveform
        : [22, 36, 54, 42, 68, 48, 76, 38, 64, 46, 72, 34, 58, 44, 62, 28];
      return modalSheetScreen('chat', 'Voice Note',
        '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px 0;text-align:center">'
        + '<div style="position:relative;width:68px;height:68px;border-radius:34px;background:rgba(0,168,132,0.14);border:2px solid #00a884;display:flex;align-items:center;justify-content:center;' + (LV.voiceRecording ? 'box-shadow:0 0 24px rgba(0,168,132,0.45);animation:pulse 1.4s infinite ease-in-out;' : '') + '">'
        + ico('mic', LV.voiceRecording ? 'org' : 'lime', 30)
        + '</div>'
        + '<div id="voice-timer-display" style="font-size:32px;font-weight:800;color:var(--text);font-variant-numeric:tabular-nums;letter-spacing:1px">' + fmtDur(LV.voiceSeconds) + '</div>'
        + (LV.voiceRecording
          ? '<div id="voice-live-wave" style="display:flex;align-items:center;gap:4px;height:28px;margin:2px 0">'
            + liveWave.map(function (v) { return '<span class="v-wave" style="height:' + Math.max(4, Math.round(v * 0.28)) + 'px"></span>'; }).join('')
            + '</div>'
            + '<p style="font-size:12px;color:#00a884;font-weight:600;display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:4px;background:#e53935;animation:pulse 1s infinite"></span> Encrypted Voice Recording...</p>'
            + '<div style="display:grid;gap:8px;width:100%">'
            + btn(I('send', 17) + ' Stop &amp; Send Voice Note', '', 'data-act="voicestopsend"')
            + btn('Cancel recording', 'outline', 'data-act="voicecancel"')
            + '</div>'
          : '<p style="font-size:12px;color:var(--mute)">Tap below to start recording high-fidelity encrypted voice note</p>'
            + btn(I('mic', 17) + ' Start Recording', 'ink', 'data-act="voicestart"'))
        + '</div>', 'chat', opts);
    },

    'photo-view': function (opts) {
      var m = LV.viewingPhoto || {};
      var isDesk = isDesktopModalRender(opts);
      return '<div class="scr" style="background:#000;color:#fff">'
        + hdr('Photo', m.viewOnce ? 'View-once protected' : fmtTime(m.ts), isDesk ? '<button type="button" class="rb" data-act="wclose" aria-label="Close">' + I('close', 18) + '</button>' : backBtn('chat'), '')
        + '<div style="flex:1;display:grid;place-items:center;padding:16px;min-height:0">'
        + (m.imgData ? '<img src="' + E(m.imgData) + '" alt="Shared photo" style="max-width:100%;max-height:100%;border-radius:16px;object-fit:contain"/>' : '<p>No image</p>')
        + '</div>'
        + (m.imgData && !m.viewOnce
          ? '<div class="photo-bar">'
            + '<button type="button" data-act="dlphoto" aria-label="Save photo">' + I('download', 17) + '<span>Save</span></button>'
            + '<button type="button" data-act="mfwd_photo" aria-label="Forward photo">' + I('forward', 17) + '<span>Forward</span></button>'
            + '<button type="button" data-act="minfo_photo" aria-label="Photo info">' + I('info', 17) + '<span>Info</span></button>'
            + '</div>'
          : '')
        + '</div>';
    },

    'msg-actions': function (opts) {
      var msg = ((global.JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId]) || {};
      var isMe = msg.from === global.JFE.uid;
      var emojis = ['❤️', '👍', '😂', '😮', '😢', '🙏'];
      return modalSheetScreen('chat', 'Message',
        '<div class="react-bar" style="margin-bottom:14px">'
        + emojis.map(function (em) {
            return '<button type="button" class="react-btn" data-act="react" data-v="' + em + '" aria-label="React ' + em + '">' + em + '</button>';
          }).join('')
        + '</div>'
        + row(ico('reply', 'lime'), 'Reply', '', '', 'data-act="mreply"')
        + row(ico('forward', 'ink'), 'Forward to chat', '', '', 'data-act="mfwd"')
        + (msg.imgData && !msg.viewOnce ? row(ico('download', 'lime'), 'Save / Download photo', 'Save image to device', '', 'data-act="dlphoto_msg"') : '')
        + row(ico('star', 'ink'), LV.settings.starredIds[msg.id] ? 'Unstar message' : 'Star message', '', '', 'data-act="mstar"')
        + row(ico('copy', 'ink'), 'Copy text', '', '', 'data-act="mcopy"')
        + row(ico('info', 'ink'), 'Message info', 'Delivered &amp; read receipts', '', 'data-go="message-info"')
        + (isMe && !msg.deleted ? row(ico('trash', 'org'), 'Delete for everyone', 'Confirm before removing from all devices', '', 'data-act="confirm_mdel" data-all="1"') : '')
        + row(ico('trash', 'org'), 'Delete for me', 'Confirm hide on this device', '', 'data-act="confirm_mdel" data-all="0"'), 'chat', opts);
    },

    'delete-msg-confirm': function (opts) {
      var msg = ((global.JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId]) || {};
      var isMe = msg.from === global.JFE.uid;
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('chat', 'Delete message?',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">Choose whether to delete this message only on your device or remove it for everyone in the chat.</p>'
        + '<div style="display:grid;gap:8px">'
        + (isMe && !msg.deleted ? btn('Delete for everyone', 'red', 'data-act="mdel" data-all="1" data-confirmed="1"') : '')
        + btn('Delete for me', 'outline', 'data-act="mdel" data-all="0" data-confirmed="1"')
        + btn('Cancel', 'ghost', isDesk ? 'data-act="wclose"' : 'data-go="chat"')
        + '</div>', 'chat', opts);
    },

    'forward-picker': function (opts) {
      var list = sortedChats(true);
      var isDesk = isDesktopModalRender(opts);
      return '<div class="scr">'
        + hdr('Forward to', 'Select destination', isDesk ? '<button type="button" class="rb" data-act="wclose" aria-label="Close">' + I('close', 18) + '</button>' : backBtn('chat'), '')
        + '<div class="body nonav">'
        + (list.length ? list.map(function (c) {
          return row(av(c.name || c.handle, 42, c.avatar), E(c.name || c.handle), E(c.handle || 'Group'), I('send', 16), 'data-act="fwdto" data-id="' + E(c.id) + '"');
        }).join('') : emptyP('forward', 'No chats yet', 'Add a contact first to forward messages privately.', btn('Add contact by @ID', '', 'data-go="add-contact"'), 'think'))
        + '</div></div>';
    },

    'poll-create': function () {
      var p = LV.draftPoll;
      return '<div class="scr">'
        + hdr('Create Live Poll', 'Synced instantly to chat', backBtn('chat'), '')
        + '<div class="body pad nonav">'
        + '<div class="sec" style="padding-left:0">Question</div>'
        + '<div class="inw' + errCls('pollQ') + '" style="margin-bottom:' + (LV.fieldErrs.pollQ ? '0' : '12px') + '"><input id="poll-q" type="text" value="' + E(p.q) + '" placeholder="Ask the chat..." aria-invalid="' + (LV.fieldErrs.pollQ ? 'true' : 'false') + '"/></div>'
        + fieldErr('pollQ')
        + '<div class="sec" style="padding-left:0">Options</div>'
        + p.opts.map(function (o, idx) {
          return '<div class="inw' + errCls('pollOpts') + '" style="margin-bottom:8px"><input class="poll-opt" data-idx="' + idx + '" type="text" value="' + E(o) + '" placeholder="Option ' + (idx + 1) + '" aria-invalid="' + (LV.fieldErrs.pollOpts ? 'true' : 'false') + '"/></div>';
        }).join('')
        + fieldErr('pollOpts')
        + '<div style="margin-top:14px">' + btn('Send Poll to Chat', '', 'data-act="sendpoll"') + '</div>'
        + '</div></div>';
    },

    'chat-info': function () { return renderChatInfo(false); },
    'group-info': function () { return renderChatInfo(true); },

    'safety': function () {
      var chat = global.JFE.chats[LV.curChatId] || {};
      var peerPub = chat.peerIdentityPubKey || (chat.peerUid && global.JFE.peerPresence[chat.peerUid] && global.JFE.peerPresence[chat.peerUid].identityPubKey) || '';
      var myPub = (global.JFE.me && global.JFE.me.identityPubKey) || '';
      var nums = global.JCA.safetyNumbers(global.JFE.uid, chat.peerUid || chat.id, myPub, peerPub);
      return '<div class="scr">'
        + hdr('Safety number', E(chat.name || 'Verification'), backBtn('chat-info'), '')
        + '<div class="body pad nonav">'
        + '<div class="qr" style="margin-bottom:14px">' + global.JCA.qrSvg('jchatt-verify:' + nums.join(''), 172) + '</div>'
        + '<p style="font-size:12px;color:var(--mute);text-align:center;margin-bottom:12px">Compare these 60 digits with ' + E(chat.name || 'your peer') + ' over voice or in person.</p>'
        + '<div class="sn" style="margin-bottom:14px">' + nums.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>'
        + btn('Mark as verified', '', 'data-act="toast" data-m="Safety number marked verified" data-go="chat-info"')
        + '</div></div>';
    },

    'chat-media': function () {
      var msgs = global.JFE.getChatMessages(LV.curChatId);
      var media = msgs.filter(function (m) { return m.kind === 'photo' && m.imgData; });
      return '<div class="scr">'
        + hdr('Shared Media', media.length + ' photos', backBtn('chat-info'), '')
        + '<div class="body nonav">'
        + (media.length ? '<div class="mg">' + media.map(function (m) { return '<div class="sq" data-act="openphoto" data-id="' + E(m.id) + '"><img src="' + E(m.imgData) + '" alt="Media"/></div>'; }).join('') + '</div>' : emptyP('photo', 'No shared media yet', 'Photos shared in this conversation will appear here.', btn('Back to conversation', 'outline', 'data-go="chat"'), 'happy'))
        + '</div></div>';
    },

    'chat-search': function () {
      var matches = getSearchMatches(LV.curChatId, LV.chatSearchQ);
      var q = (LV.chatSearchQ || '').trim().toLowerCase();
      var mIdx = matches.length ? (Math.max(0, Math.min(LV.chatSearchMatchIdx || 0, matches.length - 1)) + 1) : 0;
      return '<div class="scr">'
        + hdr('Search chat', '<span id="chat-search-count">' + (q ? (matches.length ? (mIdx + ' of ' + matches.length + ' matches') : '0 matches') : '') + '</span>', backBtn('chat'), '')
        + '<div class="body pad nonav">'
        + '<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">'
        + '<div class="inw" style="flex:1">' + I('search', 18) + '<input id="chat-q" type="text" value="' + E(LV.chatSearchQ) + '" placeholder="Search messages in this thread..."/></div>'
        + '<button type="button" class="rb" data-act="chatsearch_prev" aria-label="Previous match">' + I('back', 16) + '</button>'
        + '<button type="button" class="rb" data-act="chatsearch_next" aria-label="Next match">' + I('next', 16) + '</button>'
        + '</div>'
        + '<div style="display:flex;gap:8px;margin-bottom:14px">'
        + '<div style="flex:1">' + btn('Filter thread', '', 'data-go="chat"') + '</div>'
        + '<div style="flex:1">' + btn('Clear filter', 'outline', 'data-act="clearchatsearch"') + '</div>'
        + '</div>'
        + '<div id="chat-search-results">'
        + (q ? (matches.length ? '<div class="ios-grp" style="margin:0">' + matches.slice().reverse().map(function (m) {
          var txt = m.text || (m.doc && m.doc.name) || '';
          var idx = txt.toLowerCase().indexOf(q);
          var snippet = idx >= 0
            ? E(txt.slice(0, idx)) + '<mark class="q-hit">' + E(txt.slice(idx, idx + q.length)) + '</mark>' + E(txt.slice(idx + q.length))
            : E(txt);
          return row(ico('chats', 'lime'), E(m.fromName || 'Message'), snippet, fmtTime(m.ts), 'data-act="jumpmsg" data-id="' + E(m.id) + '"');
        }).join('') + '</div>' : emptyP('search', 'No matches in thread', 'Try another keyword or clear your search filter.', btn('Clear filter', 'outline', 'data-act="clearchatsearch"'), 'think')) : '')
        + '</div>'
        + '</div></div>';
    },

    'message-info': function () {
      var msg = ((global.JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId]) || {};
      var seenUids = Object.keys(msg.seenBy || {}).filter(function (u) { return u !== global.JFE.uid && msg.seenBy[u]; });
      return '<div class="scr">'
        + hdr('Message info', '', backBtn('chat'), '')
        + '<div class="body pad nonav">'
        + '<div class="card"><b>' + E(msg.text || msg.kind || 'Message') + '</b><p style="font-size:12px;color:var(--mute);margin-top:4px">Sent ' + fmtTime(msg.ts) + '</p></div>'
        + '<div class="sec">Read receipts</div>'
        + (seenUids.length ? seenUids.map(function (u) { return row(ico('dcheck', 'lime'), 'Read by peer', u.slice(0, 14) + '...', fmtTime(msg.ts), ''); }).join('') : row(ico('check', 'ink'), 'Delivered to server', 'Waiting for recipient read', '', ''))
        + '</div></div>';
    },

    'mute-sheet': function (opts) {
      return modalSheetScreen('chat-info', 'Mute notifications',
        row(ico('bellOff', 'ink'), 'Mute conversation', 'Unread messages will not alert', '', 'data-act="mute" data-v="1"')
        + row(ico('bell', 'lime'), 'Unmute conversation', 'Restore alert badges &amp; sound', '', 'data-act="mute" data-v="0"'), 'chat-info', opts);
    },

    'delete-chat-sheet': function (opts) {
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('chat-info', 'Delete conversation?',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">All messages in this chat will be permanently removed from your inbox on this device.</p>'
        + '<div style="display:grid;gap:8px">'
        + btn('Delete conversation', 'red', 'data-act="delchat_exec"')
        + btn('Cancel', 'outline', isDesk ? 'data-act="wclose"' : 'data-go="chat-info"')
        + '</div>', 'chat-info', opts);
    },

    'clear-chat-sheet': function (opts) {
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('chat-info', 'Clear message history?',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">This erases all loaded messages in this thread from your view. Your peer keeps their copy.</p>'
        + '<div style="display:grid;gap:8px">'
        + btn('Clear messages on this device', 'red', 'data-act="clrchat"')
        + btn('Cancel', 'outline', isDesk ? 'data-act="wclose"' : 'data-go="chat-info"')
        + '</div>', 'chat-info', opts);
    },

    'block-confirm': function (opts) {
      var chat = global.JFE.chats[LV.curChatId] || {};
      var blocked = !!(chat.peerUid && global.JFE.blocked[chat.peerUid]);
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('chat-info', blocked ? 'Unblock contact?' : 'Block contact?',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">' + (blocked ? 'They will be able to message and call you again.' : 'Blocked contacts cannot message you, call you, or view status updates.') + '</p>'
        + '<div style="display:grid;gap:8px">'
        + btn(blocked ? 'Unblock contact' : 'Block contact', blocked ? '' : 'red', 'data-act="blockchat"')
        + btn('Cancel', 'outline', isDesk ? 'data-act="wclose"' : 'data-go="chat-info"')
        + '</div>', 'chat-info', opts);
    },

    'leave-group-confirm': function (opts) {
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('group-info', 'Leave & remove group?',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">You will stop receiving group messages and this thread will be removed.</p>'
        + '<div style="display:grid;gap:8px">'
        + btn('Leave group', 'red', 'data-act="delchat_exec"')
        + btn('Cancel', 'outline', isDesk ? 'data-act="wclose"' : 'data-go="group-info"')
        + '</div>', 'group-info', opts);
    },

    'logout-confirm': function (opts) {
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('settings', 'Account session',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">Lock keeps your session signed in behind your PIN. Signing out clears this device session.</p>'
        + '<div style="display:grid;gap:8px">'
        + (LV.settings.appLock ? btn(I('lock', 17) + ' Lock app now', 'ink', 'data-act="locknow"') : '')
        + btn(I('logout', 17) + ' Sign out from this device', 'red', 'data-act="dologout_exec"')
        + btn('Cancel', 'outline', isDesk ? 'data-act="wclose"' : 'data-go="settings"')
        + '</div>', 'settings', opts);
    },

    'burn-confirm': function (opts) {
      var isDesk = isDesktopModalRender(opts);
      return modalSheetScreen('burn-account', 'Permanently erase account?',
        '<p style="font-size:13.5px;color:var(--mute);margin-bottom:14px;line-height:1.45">This action cannot be undone. Your @handle, cloud identity, and local recovery keys will be destroyed permanently.</p>'
        + '<div style="display:grid;gap:8px">'
        + btn(I('trash2', 17) + ' Yes, erase permanently', 'red', 'data-act="doburn_exec"')
        + btn('Cancel', 'outline', isDesk ? 'data-act="wclose"' : 'data-go="burn-account"')
        + '</div>', 'burn-account', opts);
    },

    // --- Discovery, QR, Contacts & Invite ---
    'new-chat': function () {
      var contacts = knownContacts();
      return '<div class="scr">'
        + hdr('New chat', 'Real verified contacts', backBtn('chats'), '')
        + '<div class="body nonav">'
        + row(ico('userPlus', 'lime'), 'Add friend by @private-id', 'Look up any JChatt user worldwide', I('next', 16), 'data-go="add-contact"')
        + row(ico('users', 'ink'), 'New encrypted group', 'Up to 256 members', I('next', 16), 'data-go="group-new"')
        + row(ico('qr', 'ink'), 'Scan QR or paste invite', 'Connect in person or by link', I('next', 16), 'data-go="qr"')
        + row(ico('share', 'ink'), 'Share one-time invite link', 'No public directory listing needed', I('next', 16), 'data-go="invite"')
        + (contacts.length ? '<div class="sec">Your contacts</div>' + contacts.map(function (c) {
          return row(av(c.handle || c.name, 42, c.avatar), E(c.name), E(c.handle), '', 'data-act="startchat" data-uid="' + E(c.uid) + '"');
        }).join('') : '')
        + '</div></div>';
    },

    'add-contact': function () {
      var a = LV.draftAdd;
      var errMsg = (LV.fieldErrs && LV.fieldErrs.addHandle) || a.error || '';
      return '<div class="scr">'
        + hdr('Add by @private-id', 'Global handle lookup', backBtn('new-chat'), '')
        + '<div class="body pad nonav">'
        + '<div class="sec" style="padding-left:0">Enter Friend\'s Private ID</div>'
        + '<div class="inw' + (errMsg ? ' has-err' : '') + '" style="margin-bottom:' + (errMsg ? '0' : '12px') + '"><input id="add-handle" type="text" value="' + E(a.handle) + '" placeholder="@friend.handle" aria-invalid="' + (errMsg ? 'true' : 'false') + '"/></div>'
        + (errMsg ? '<div class="field-err" role="alert">' + I('alert', 14) + '<span>' + E(errMsg) + '</span></div>' : '')
        + btn(a.searching ? '<span class="btn-spin"></span> Searching...' : 'Look up @ID', a.searching ? 'is-loading' : '', 'data-act="lookupid"')
        + (a.result ? '<div class="ios-grp" style="margin:16px 0 0">'
          + row(av(a.result.handle, 48, a.result.avatar, a.result.online), E(a.result.name || a.result.handle), E(a.result.handle) + ' · ' + E(a.result.bio || 'On JChatt'), '', '')
          + '<div style="padding:0 14px 14px">' + btn('Message now', '', 'data-act="addandchat"') + '</div></div>' : '')
        + '</div></div>';
    },

    'group-new': function () {
      var contacts = knownContacts();
      var g = LV.draftGroup;
      return '<div class="scr">'
        + hdr('New group', Object.keys(g.picked).length + ' selected', backBtn('new-chat'), rb('check', 'data-act="gcreate" aria-label="Create group"'))
        + '<div class="body pad nonav">'
        + '<div class="sec" style="padding-left:0">Group Name</div>'
        + '<div class="inw' + errCls('grpName') + '" style="margin-bottom:' + (LV.fieldErrs.grpName ? '0' : '12px') + '"><input id="grp-name" type="text" value="' + E(g.name) + '" placeholder="Group name (e.g. Weekend Trip)" aria-invalid="' + (LV.fieldErrs.grpName ? 'true' : 'false') + '"/></div>'
        + fieldErr('grpName')
        + '<div class="sec" style="padding-left:0">Select members from contacts</div>'
        + (contacts.length ? '<div class="ios-grp" style="margin:0">' + contacts.map(function (c) {
          var on = !!g.picked[c.uid];
          return row(av(c.handle, 40, c.avatar), E(c.name), E(c.handle), '<span class="ck ' + (on ? 'on' : '') + '">' + (on ? I('check', 13) : '') + '</span>', 'data-act="gsel" data-uid="' + E(c.uid) + '"');
        }).join('') + '</div><div style="margin-top:14px">' + btn('Create encrypted group', '', 'data-act="gcreate"') + '</div>'
          : emptyP('users', 'Add a contact first', 'Connect with at least one @private-id first, or start a personal group note.', btn('Add @ID', '', 'data-go="add-contact"'), 'think'))
        + '</div></div>';
    },

    'search': function () {
      var Engine = global.JFE;
      var q = (LV.searchQ || '').trim().toLowerCase();
      var filter = LV.searchFilter || 'all';
      var allChats = sortedChats(true);
      function hi(txt) {
        var s = String(txt || '');
        if (!q) return E(s);
        var idx = s.toLowerCase().indexOf(q);
        if (idx === -1) return E(s);
        return E(s.slice(0, idx)) + '<mark class="q-hit">' + E(s.slice(idx, idx + q.length)) + '</mark>' + E(s.slice(idx + q.length));
      }

      var contactResults = [];
      var msgResults = [];
      var mediaResults = [];

      allChats.forEach(function (c) {
        if (filter === 'unread' && !(c.unread > 0)) return;
        if (filter === 'chats' && c.kind === 'group') return;
        if (filter === 'vault' && !(LV.settings.vaultChatIds && LV.settings.vaultChatIds[c.id])) return;
        var msgs = Engine.getChatMessages(c.id) || [];

        if (filter === 'photos' || filter === 'voice' || filter === 'doc') {
          var kindWant = filter === 'photos' ? 'photo' : filter;
          var hits = msgs.filter(function (m) {
            if (m.kind !== kindWant) return false;
            return !q || (m.text && m.text.toLowerCase().indexOf(q) > -1) || (m.doc && m.doc.name && m.doc.name.toLowerCase().indexOf(q) > -1);
          });
          hits.slice(-4).reverse().forEach(function (m) {
            mediaResults.push({
              chat: c,
              mid: m.id,
              sub: hi(m.text || (m.doc && m.doc.name) || (kindWant === 'voice' ? 'Voice note (' + fmtDur(m.audioSec || 3) + ')' : 'Shared ' + kindWant)),
              ts: m.ts || c.lastTs
            });
          });
          return;
        }

        var headerMatch = !q || (c.name && c.name.toLowerCase().indexOf(q) > -1) || (c.handle && c.handle.toLowerCase().indexOf(q) > -1) || (c.lastText && c.lastText.toLowerCase().indexOf(q) > -1);
        if (headerMatch) {
          contactResults.push({ chat: c, sub: hi(c.lastText || c.handle || ''), ts: c.lastTs });
        }
        if (q) {
          msgs.slice().reverse().forEach(function (m) {
            if (m.deleted) return;
            if ((m.text && m.text.toLowerCase().indexOf(q) > -1) || (m.doc && m.doc.name && m.doc.name.toLowerCase().indexOf(q) > -1)) {
              if (m.kind === 'photo' || m.kind === 'voice' || m.kind === 'doc') {
                mediaResults.push({ chat: c, mid: m.id, sub: hi(m.text || (m.doc && m.doc.name) || m.kind), ts: m.ts || c.lastTs });
              } else {
                msgResults.push({ chat: c, mid: m.id, sub: hi(m.text), ts: m.ts || c.lastTs });
              }
            }
          });
        }
      });

      var pills = [
        ['all', 'All'],
        ['chats', 'Chats'],
        ['unread', 'Unread'],
        ['photos', 'Media'],
        ['voice', 'Voice'],
        ['doc', 'Files'],
        ['vault', 'Vault']
      ].map(function (p) {
        return '<button type="button" class="search-pill ' + (filter === p[0] ? 'on' : '') + '" data-act="set_search_filter" data-v="' + p[0] + '">' + p[1] + '</button>';
      }).join('');

      var hasAny = contactResults.length || msgResults.length || mediaResults.length;
      var resultsHtml = '';
      if (contactResults.length) {
        resultsHtml += '<div class="sec" style="padding-left:4px">People &amp; Chats (' + contactResults.length + ')</div>'
          + contactResults.map(function (r) {
            var c = r.chat;
            return row(av(c.name || c.handle, 42, c.avatar), hi(c.name || c.handle), r.sub, fmtTime(r.ts), 'data-act="open" data-id="' + E(c.id) + '"');
          }).join('');
      }
      if (msgResults.length) {
        resultsHtml += '<div class="sec" style="padding-left:4px">Messages (' + msgResults.length + ')</div>'
          + msgResults.slice(0, 20).map(function (r) {
            var c = r.chat;
            return row(av(c.name || c.handle, 42, c.avatar), hi(c.name || c.handle), r.sub, fmtTime(r.ts), 'data-act="open" data-id="' + E(c.id) + '" data-mid="' + E(r.mid) + '"');
          }).join('');
      }
      if (mediaResults.length) {
        resultsHtml += '<div class="sec" style="padding-left:4px">Media &amp; Files (' + mediaResults.length + ')</div>'
          + mediaResults.slice(0, 20).map(function (r) {
            var c = r.chat;
            return row(ico('file', 'lime'), hi(c.name || c.handle), r.sub, fmtTime(r.ts), 'data-act="open" data-id="' + E(c.id) + '" data-mid="' + E(r.mid) + '"');
          }).join('');
      }

      return '<div class="scr">'
        + hdr('Search', 'On this device', backBtn('chats'), '')
        + '<div class="body pad nonav">'
        + '<div class="inw" style="margin-bottom:10px">' + I('search', 18)
        + '<input id="glob-search" type="text" value="' + E(LV.searchQ) + '" placeholder="Search names, @IDs or messages..."/>'
        + (LV.searchQ ? '<button type="button" data-act="reset_search" aria-label="Clear search" style="min-width:44px;min-height:44px;display:grid;place-items:center">' + I('close', 16) + '</button>' : '')
        + '</div>'
        + '<div class="search-pills">' + pills + '</div>'
        + (hasAny ? resultsHtml : emptyP('search', 'No matches found', 'Try another name, phrase, or switch category filters.', btn('Reset search &amp; filters', 'outline', 'data-act="reset_search"'), 'think'))
        + '</div></div>';
    },

    'cmd-palette': function () {
      return SCREENS['chats']() + renderCmdPalette();
    },

    'qr': function () {
      var invUrl = LV.currentInviteUrl || ('https://jjcodersjchatt.web.app/?handle=' + encodeURIComponent((global.JFE.me && global.JFE.me.handle) || ''));
      var qrErr = LV.fieldErrs && LV.fieldErrs.qrPaste;
      return '<div class="scr">'
        + hdr('Scan or Share QR', 'In-person pairing', backBtn('chats'), rb('refresh', 'data-act="mkqr" aria-label="Refresh invite QR"'))
        + '<div class="body pad nonav">'
        + '<div class="qr" style="margin-bottom:12px">' + global.JCA.qrSvg(invUrl, 172) + '</div>'
        + '<p style="font-size:12px;color:var(--mute);text-align:center;margin-bottom:12px">Scan this QR with any phone camera, or paste an invite token/link below.</p>'
        + '<div class="inw' + errCls('qrPaste') + '" style="margin-bottom:' + (qrErr ? '0' : '10px') + '"><input id="qr-paste" type="text" placeholder="Paste ?invite=inv_... link or @handle" aria-invalid="' + (qrErr ? 'true' : 'false') + '"/></div>'
        + fieldErr('qrPaste')
        + '<div style="display:grid;gap:8px">'
        + btn('Open invite / lookup @ID', '', 'data-act="claiminput"')
        + btn('Copy my invite link', 'ink', 'data-act="mkqr"')
        + '</div></div></div>';
    },

    'my-qr': function () { return SCREENS['qr'](); },

    'invite': function () {
      return '<div class="scr">'
        + hdr('One-Time Invite Link', 'Single-use capability link', backBtn('settings'), '')
        + '<div class="body pad nonav">'
        + '<div class="card" style="text-align:center">'
        + (LV.currentInviteUrl
          ? '<div class="qr" style="margin-bottom:10px">' + global.JCA.qrSvg(LV.currentInviteUrl, 168) + '</div><p style="font-size:11px;word-break:break-all;color:var(--mute)">' + E(LV.currentInviteUrl) + '</p>'
          : '<p style="font-size:13px;color:var(--mute)">Generate a private single-use link stored encrypted in Firebase `/v2/invites`. Expires cleanly after one peer joins.</p>')
        + '</div>'
        + '<div style="display:grid;gap:8px">'
        + btn(LV.saveState.mkinvite === 'done' ? '<span class="save-pill">' + I('check', 14) + ' Invite Link Copied</span>' : I('share', 17) + ' Generate &amp; Copy One-Time Link', '', 'data-act="mkinvite"')
        + '</div></div></div>';
    },

    'archive': function () {
      var archived = Object.keys(global.JFE.chats || {}).map(function (k) { return global.JFE.chats[k]; }).filter(function (c) { return c.archived; });
      return '<div class="scr">'
        + hdr('Archived chats', archived.length + ' threads', backBtn('chats'), '')
        + '<div class="body nonav">'
        + (archived.length ? archived.map(function (c) {
          return row(av(c.name || c.handle, 44, c.avatar), E(c.name || c.handle), E(c.lastText || ''), '<button type="button" class="pill" data-act="unarch" data-id="' + E(c.id) + '">Restore</button>', 'data-act="open" data-id="' + E(c.id) + '"');
        }).join('') : emptyP('archive', 'No archived threads', 'Threads you archive quietly from chat settings appear here.', btn('Back to Chats', 'outline', 'data-go="chats"'), 'happy'))
        + '</div></div>';
    },

    'folders': function () {
      return '<div class="scr">'
        + hdr('Chat folders', '', backBtn('chats'), '')
        + '<div class="body nonav">'
        + LV.settings.folders.map(function (f) {
          return row(ico('folder', 'lime'), E(f.name), 'Tap to filter inbox', I('next', 16), 'data-act="filt" data-v="' + E(f.id) + '" data-go="chats"');
        }).join('')
        + '</div></div>';
    },

    'starred': function () {
      var items = [];
      Object.keys(global.JFE.messagesByChat || {}).forEach(function (cid) {
        var box = global.JFE.messagesByChat[cid];
        Object.keys(box).forEach(function (mid) {
          if (LV.settings.starredIds[mid]) items.push({ chatId: cid, msg: box[mid] });
        });
      });
      return '<div class="scr">'
        + hdr('Starred messages', items.length + ' saved', backBtn('settings'), '')
        + '<div class="body nonav">'
        + (items.length ? items.map(function (it) {
          return row(ico('star', 'lime'), E(it.msg.text || it.msg.kind), E(it.msg.fromName || ''), fmtTime(it.msg.ts), 'data-act="open" data-id="' + E(it.chatId) + '" data-mid="' + E(it.msg.id) + '"');
        }).join('') : emptyP('star', 'No starred messages', 'Tap any message in a chat and choose Star to bookmark it here.', btn('Back to Profile', 'outline', 'data-go="settings"'), 'happy'))
        + '</div></div>';
    },

    'status-compose': function () {
      var st = LV.draftStatus;
      var colors = ['#0a2230', '#14453f', '#0f4fb8', '#7c2d12', '#4c1d95'];
      return '<div class="scr" style="background:' + E(st.bg) + ';color:#fff">'
        + hdr('Post 24h Status', '', backBtn('updates'), rb('photo', 'data-act="pickstphoto" aria-label="Attach status photo"'))
        + '<div style="flex:1;display:grid;place-items:center;padding:24px">'
        + (st.imgData ? '<img src="' + E(st.imgData) + '" alt="Status attachment" style="max-height:220px;border-radius:16px;margin-bottom:12px"/>' : '')
        + '<textarea id="st-text" rows="4" class="' + errCls('stText') + '" aria-invalid="' + (LV.fieldErrs.stText ? 'true' : 'false') + '" style="width:100%;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:18px;padding:14px;font:18px/1.35 Nunito,Inter,sans-serif;text-align:center" placeholder="Type a private update...">' + E(st.text) + '</textarea>'
        + (LV.fieldErrs.stText ? '<div class="field-err" role="alert" style="color:#ffd2cf;justify-content:center">' + I('alert', 14) + '<span>' + E(LV.fieldErrs.stText) + '</span></div>' : '')
        + '</div>'
        + '<div style="padding:14px 18px;display:grid;gap:12px">'
        + '<div class="sw3" style="justify-content:center">' + colors.map(function (c) { return '<button type="button" class="dotc" style="background:' + c + ';min-width:44px;min-height:44px" data-act="stcol" data-v="' + c + '" aria-label="Pick background color"></button>'; }).join('') + '</div>'
        + btn(I('send', 17) + ' Share 24h update', '', 'data-act="poststatus"')
        + '</div></div>';
    },

    'status-view': function () {
      var list = global.JFE.getVisibleStatuses();
      var st = list.find(function (s) { return s.id === LV.viewingStatusId; }) || list[0];
      if (!st) return SCREENS['updates']();
      var viewers = Object.keys(st.viewers || {}).map(function (u) { return st.viewers[u]; });
      return '<div class="scr" style="background:' + E(st.bg || '#0a2230') + ';color:#fff">'
        + hdr(E(st.name || st.handle), fmtTime(st.ts), backBtn('updates'), '')
        + '<div style="flex:1;display:grid;place-items:center;padding:28px;text-align:center">'
        + (st.imgData ? '<img src="' + E(st.imgData) + '" alt="Status media" style="max-height:55vh;border-radius:16px;margin-bottom:12px"/>' : '')
        + '<div style="font-size:22px;font-weight:700">' + E(st.text || '') + '</div>'
        + '</div>'
        + '<div style="padding:14px 18px;font-size:12px;opacity:.8;text-align:center">' + I('eye', 14) + ' Viewed by ' + viewers.length + ' contact' + (viewers.length === 1 ? '' : 's') + '</div>'
        + '</div>';
    },

    'call-voice': function () { return renderCallScreen(false); },
    'call-video': function () { return renderCallScreen(true); },
    'call-group': function () { return renderCallScreen(true); },

    'incoming-call': function () {
      var inc = global.JFE.incomingCall;
      if (!inc) return SCREENS['chats']();
      return '<div class="scr center" style="background:linear-gradient(170deg,#0a2230,#14453f);color:#fff">'
        + av(inc.fromName || inc.fromHandle, 92, inc.fromAvatar)
        + '<h2>' + E(inc.fromName || inc.fromHandle || 'Caller') + '</h2>'
        + '<p class="mute">' + (inc.video ? 'Incoming encrypted video call' : 'Incoming encrypted voice call') + '</p>'
        + '<div class="ctl" style="margin-top:28px">'
        + '<button type="button" class="end" data-act="declinecall" aria-label="Decline call">' + I('phoneOff', 22) + '</button>'
        + '<button type="button" style="background:var(--lime);color:var(--ink)" data-act="answercall" aria-label="Answer call">' + I(inc.video ? 'video' : 'calls', 22) + '</button>'
        + '</div></div>';
    },

    'call-ended': function () {
      var sum = LV.lastCallSummary || { name: 'Call ended', durSec: 0 };
      return '<div class="scr center" style="background:var(--ink);color:#fff">'
        + ico('calls', 'lime', 28)
        + '<h2>' + E(sum.name || 'Call ended') + '</h2>'
        + '<p class="mute">Duration: ' + fmtDur(sum.durSec || 0) + ' · Logged locally</p>'
        + '<div style="width:220px;margin-top:14px">' + btn('Back to Chats', '', 'data-go="chats"') + '</div>'
        + '</div>';
    },

    'privacy-policy': function () {
      return '<div class="scr">'
        + hdr('Privacy Policy', 'Zero-knowledge &amp; DPDPA / GDPR', backBtn(''), '')
        + '<div class="body pad nonav" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="padding:16px;display:grid;gap:12px">'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('shield', 'lime', 22) + '<div><b style="display:block;font-size:15px">Zero phone numbers or contact scraping</b><span style="font-size:12.5px;color:var(--mute)">Accounts derive on-device from your @private-id and 12-word phrase.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('lock', 'ink', 22) + '<div><b style="display:block;font-size:15px">End-to-end encrypted payloads</b><span style="font-size:12.5px;color:var(--mute)">Messages, voice notes, photos, and files are sealed with AES-256-GCM before leaving your device.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('trash2', 'org', 22) + '<div><b style="display:block;font-size:15px">Full deletion sovereignty</b><span style="font-size:12.5px;color:var(--mute)">Zero telemetry or ad tracking. Burn your @handle and keys permanently anytime.</span></div></div>'
        + '</div>'
        + '<div style="padding:0 16px;display:grid;gap:10px">'
        + '<a class="btn" href="./privacy.html" target="_blank" rel="noopener noreferrer">' + I('globe', 17) + ' Read full Privacy Policy</a>'
        + btn('Go back', 'outline', 'data-back="1"')
        + '</div></div></div>';
    },

    'terms-of-service': function () {
      return '<div class="scr">'
        + hdr('Terms of Service', 'Sovereign communications agreement', backBtn(''), '')
        + '<div class="body pad nonav" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="padding:16px;display:grid;gap:12px">'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('key', 'lime', 22) + '<div><b style="display:block;font-size:15px">Non-custodial key ownership</b><span style="font-size:12.5px;color:var(--mute)">You are the sole custodian of your 12-word recovery phrase and private identity keys.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('file', 'ink', 22) + '<div><b style="display:block;font-size:15px">Intermediary safe harbor</b><span style="font-size:12.5px;color:var(--mute)">JChatt relays encrypted blobs with zero inspection or editorial control over transmissions.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('check', 'lime', 22) + '<div><b style="display:block;font-size:15px">Lawful &amp; responsible use</b><span style="font-size:12.5px;color:var(--mute)">Use private channels respectfully without spam, abuse, or automated scraping.</span></div></div>'
        + '</div>'
        + '<div style="padding:0 16px;display:grid;gap:10px">'
        + '<a class="btn" href="./terms.html" target="_blank" rel="noopener noreferrer">' + I('file', 17) + ' Read full Terms of Service</a>'
        + btn('Go back', 'outline', 'data-back="1"')
        + '</div></div></div>';
    },

    'security-whitepaper': function () {
      return '<div class="scr">'
        + hdr('Security Whitepaper', 'Cryptographic specification v2.4', backBtn(''), '')
        + '<div class="body pad nonav" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="padding:16px;display:grid;gap:12px">'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('lock', 'lime', 22) + '<div><b style="display:block;font-size:15px">Double Ratchet &amp; AES-256-GCM</b><span style="font-size:12.5px;color:var(--mute)">HKDF-SHA256 session keys, ECDH P-256 identity pairs, and 96-bit random nonces.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('photo', 'ink', 22) + '<div><b style="display:block;font-size:15px">Sealed media envelopes</b><span style="font-size:12.5px;color:var(--mute)">Every photo, voice note, and document uses a fresh 256-bit CEK with SHA-256 verification.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('mask', 'org', 22) + '<div><b style="display:block;font-size:15px">Duress decoy &amp; device locks</b><span style="font-size:12.5px;color:var(--mute)">Secondary Duress PIN, Hidden Vault, and stealth Calculator+ launcher protection.</span></div></div>'
        + '</div>'
        + '<div style="padding:0 16px;display:grid;gap:10px">'
        + '<a class="btn" href="./whitepaper.html" target="_blank" rel="noopener noreferrer">' + I('lock', 17) + ' Read full Whitepaper</a>'
        + btn('Go back', 'outline', 'data-back="1"')
        + '</div></div></div>';
    },

    'warrant-canary': function () {
      return '<div class="scr">'
        + hdr('Warrant Canary', 'Transparency declaration', backBtn(''), '')
        + '<div class="body pad nonav" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="padding:16px;display:grid;gap:12px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">'
        + '<b style="font-size:16px">Active Canary Declaration</b>'
        + '<span class="save-pill">' + I('check', 13) + ' Verified 2026</span>'
        + '</div>'
        + '<p style="font-size:13.5px;color:var(--mute);line-height:1.5">JChatt has never installed cryptographic backdoors, never turned over plaintext user keys, and cannot decrypt client-side E2EE messages or media.</p>'
        + '<p style="font-size:12.5px;color:var(--mute);line-height:1.45">All safety numbers can be verified out-of-band via QR or 60-digit fingerprints inside any conversation.</p>'
        + '</div>'
        + '<div style="padding:0 16px;display:grid;gap:10px">'
        + '<a class="btn" href="./honors.html" target="_blank" rel="noopener noreferrer">' + I('shield', 17) + ' Open Sovereignty Archive</a>'
        + btn('Go back', 'outline', 'data-back="1"')
        + '</div></div></div>';
    },

    'landing': function () {
      return '<div class="scr">'
        + hdr('jchatt', 'Private by architecture', backBtn(''), rb('chats', 'data-act="openweb" aria-label="Open web messenger"'))
        + '<div class="body pad nonav" style="padding-left:0;padding-right:0">'
        + '<div class="ios-grp" style="padding:20px 16px;text-align:center;display:grid;justify-items:center;gap:10px">'
        + global.JCA.mascot('wave', 96, './images/stickers/sticker_wave.png')
        + '<h1 style="font-size:24px;font-weight:800;letter-spacing:-0.025em;line-height:1.18">Private chats. Zero phone numbers.</h1>'
        + '<p style="font-size:13.5px;color:var(--mute);max-width:300px;line-height:1.45">End-to-end encrypted messaging, voice notes, WebRTC calls, vanishing threads, and stealth disguise.</p>'
        + '</div>'
        + '<div class="ios-grp" style="padding:14px 16px;display:grid;gap:12px">'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('key', 'lime', 20) + '<div><b style="display:block;font-size:14.5px">12-Word Sovereign ID</b><span style="font-size:12.5px;color:var(--mute)">No SIM, email, or phone book upload required.</span></div></div>'
        + '<div style="display:flex;align-items:center;gap:12px">' + ico('lock', 'ink', 20) + '<div><b style="display:block;font-size:14.5px">Ratcheted E2EE &amp; Vault</b><span style="font-size:12.5px;color:var(--mute)">AES-256-GCM encryption, Duress PIN &amp; Calculator+ disguise.</span></div></div>'
        + '</div>'
        + '<div style="padding:0 16px;display:grid;gap:10px">'
        + btn(I('chats', 17) + ' Open Messenger', '', 'data-act="openweb"')
        + '<a class="btn outline" href="./index.html" target="_blank" rel="noopener noreferrer">' + I('globe', 17) + ' Open Full Landing Page</a>'
        + '<div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">'
        + '<button type="button" class="btn ghost" style="width:auto" data-go="privacy-policy">Privacy</button>'
        + '<button type="button" class="btn ghost" style="width:auto" data-go="terms-of-service">Terms</button>'
        + '<button type="button" class="btn ghost" style="width:auto" data-go="security-whitepaper">Whitepaper</button>'
        + '</div></div></div></div>';
    }
  };

  function renderChatScreen(isGroup) {
    var Engine = global.JFE;
    var chatId = LV.curChatId;
    var chat = Engine.chats[chatId] || { id: chatId, name: isGroup ? 'Group' : 'Chat', timer: 'off' };
    var pres = chat.peerUid && Engine.peerPresence[chat.peerUid];
    var sub = isGroup
      ? (Object.keys(chat.members || {}).length + ' members')
      : (pres && pres.online ? 'online now' : (chat.handle || 'encrypted'));
    var right = rb('search', 'data-go="chat-search" aria-label="Search in chat"') + ' '
      + (chat.peerUid
        ? rb('calls', 'data-act="callto" data-uid="' + E(chat.peerUid) + '" data-v="0" aria-label="Voice call"')
          + ' ' + rb('video', 'data-act="callto" data-uid="' + E(chat.peerUid) + '" data-v="1" aria-label="Video call"') + ' '
        : '') + rb('more', 'data-go="' + (isGroup ? 'group-info' : 'chat-info') + '" aria-label="Chat info"');

    var inlineSearchBar = '';
    if (LV.chatSearchQ) {
      var matches = getSearchMatches(chatId, LV.chatSearchQ);
      var mIdx = matches.length ? (Math.max(0, Math.min(LV.chatSearchMatchIdx || 0, matches.length - 1)) + 1) : 0;
      inlineSearchBar = '<div class="sync-bar" style="margin:6px 12px">'
        + '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Filter: "' + E(LV.chatSearchQ) + '"</span>'
        + '<span id="chat-search-count" style="font-size:12px;color:var(--mute);white-space:nowrap">' + (matches.length ? (mIdx + ' of ' + matches.length + ' matches') : '0 matches') + '</span>'
        + '<button type="button" class="rb" data-act="chatsearch_prev" aria-label="Previous match">' + I('back', 16) + '</button>'
        + '<button type="button" class="rb" data-act="chatsearch_next" aria-label="Next match">' + I('next', 16) + '</button>'
        + '<button type="button" class="rb" data-act="clearchatsearch" aria-label="Close search">' + I('close', 16) + '</button>'
        + '</div>';
    }

    return '<div class="scr">'
      + renderInAppNotif()
      + hdr(
        '<span data-go="' + (isGroup ? 'group-info' : 'chat-info') + '" style="cursor:pointer">' + E(chat.name || chat.handle || 'Chat') + '</span>',
        E(sub),
        backBtn('chats') + ' ' + av(chat.name || chat.handle || chatId, 38, chat.avatar, !!(pres && pres.online)),
        right
      )
      + inlineSearchBar
      + '<div class="msgs" id="chat-msgs">' + renderMessagesList(chatId) + '</div>'
      + '<button type="button" id="jump-bottom-btn" class="jump-bot" data-act="jumpbottom" aria-label="Scroll to latest">' + I('chevronDown', 18) + '</button>'
      + renderComposer(chat, false)
      + '</div>';
  }

  function renderChatInfo(isGroup) {
    var Engine = global.JFE;
    var chat = Engine.chats[LV.curChatId] || {};
    var actualGroup = !!(isGroup || chat.kind === 'group');
    var blocked = !!(chat.peerUid && Engine.blocked[chat.peerUid]);
    var advHtml = row(sq('lock', LV.settings.vaultChatIds[LV.curChatId] ? 'teal' : 'slate'), 'Move to Hidden Vault', 'Require Vault PIN to view', '<span class="sw ' + (LV.settings.vaultChatIds[LV.curChatId] ? 'on' : '') + '"></span>', 'data-act="lockchat"')
      + (!actualGroup ? row(sq('block', 'org'), blocked ? 'Unblock contact' : 'Block contact', 'Stop incoming messages &amp; calls', I('next', 15), 'data-go="block-confirm"') : '')
      + row(sq('trash', 'red'), 'Clear messages', 'Erase thread on this device', I('next', 15), 'data-go="clear-chat-sheet"')
      + row(sq('trash2', 'red'), actualGroup ? 'Leave &amp; remove group' : 'Delete conversation', 'Remove thread from your inbox', I('next', 15), 'data-go="' + (actualGroup ? 'leave-group-confirm' : 'delete-chat-sheet') + '"');

    var body = '<div style="display:grid;place-items:center;padding:14px 16px">'
      + av(chat.name || chat.handle || 'peer', 78, chat.avatar)
      + '<h2 style="margin-top:10px;font-size:20px;font-weight:700">' + E(chat.name || 'Chat') + '</h2>'
      + '<p style="font-size:13px;color:var(--mute)">' + E(chat.handle || (actualGroup ? (Object.keys(chat.members || {}).length + ' participants') : '')) + '</p>'
      + '</div>'
      + (actualGroup ? renderGroupManageHtml(chat, false) : '')
      + '<div class="ios-grp">'
      + row(sq('timer', 'green'), 'Disappearing timer', (chat.timer || 'off').toUpperCase(), I('next', 15), 'data-go="timer-sheet"')
      + row(sq('lock', 'blue'), 'Verify safety number', 'Compare 60-digit fingerprint', I('next', 15), 'data-go="safety"')
      + row(sq('photo', 'indigo'), 'Shared media', 'Photos &amp; files in this thread', I('next', 15), 'data-go="chat-media"')
      + row(sq('search', 'slate'), 'Search inside thread', 'On-device instant filter', I('next', 15), 'data-go="chat-search"')
      + '</div>'
      + '<div class="ios-grp">'
      + row(sq('pin', chat.pinned ? 'green' : 'slate'), chat.pinned ? 'Unpin conversation' : 'Pin conversation', 'Keep at top of inbox', '<span class="sw ' + (chat.pinned ? 'on' : '') + '"></span>', 'data-act="pinchat"')
      + row(sq('bellOff', chat.muted ? 'org' : 'slate'), 'Mute notifications', chat.muted ? 'Muted' : 'Active alerts', '<span class="sw ' + (chat.muted ? 'on' : '') + '"></span>', 'data-go="mute-sheet"')
      + row(sq('archive', 'indigo'), chat.archived ? 'Unarchive chat' : 'Archive chat', 'Hide from main list', '<span class="sw ' + (chat.archived ? 'on' : '') + '"></span>', 'data-act="archchat"')
      + '</div>'
      + advSec('chat_adv', 'Privacy vault & destructive options', 'Hidden Vault, block contact, clear or delete thread', advHtml, false);
    return '<div class="scr">'
      + hdr(actualGroup ? 'Group info' : 'Contact info', '', backBtn(actualGroup ? 'chat-group' : 'chat'), '')
      + '<div class="body pad nonav" style="padding-left:0;padding-right:0">' + body + '</div></div>';
  }

  function renderCallScreen(isVideo) {
    var c = global.JFE.activeCall;
    if (!c) return SCREENS['calls']();
    var elapsed = c.connectedAt ? fmtDur((Date.now() - c.connectedAt) / 1000) : 'Ringing...';
    return '<div class="scr center" style="background:linear-gradient(170deg,#0a2230,#091922);color:#fff">'
      + '<audio id="call-screen-audio" autoplay playsinline style="display:none"></audio>'
      + (isVideo
        ? '<video id="remote-video" autoplay playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.9"></video>'
          + '<video id="local-video" autoplay muted playsinline style="position:absolute;right:14px;top:64px;width:96px;height:132px;border-radius:14px;object-fit:cover;border:2px solid var(--lime)"></video>'
        : '')
      + '<div style="position:relative;z-index:2;display:grid;place-items:center;gap:10px">'
      + av(c.peer.name || c.peer.handle, 96, c.peer.avatar)
      + '<h2>' + E(c.peer.name || c.peer.handle) + '</h2>'
      + '<p class="mute">' + E(elapsed) + ' · Encrypted E2EE WebRTC</p>'
      + '</div>'
      + '<div class="ctl" style="position:relative;z-index:2;margin-top:32px">'
      + '<button type="button" data-act="callmute" aria-label="Toggle microphone" style="background:' + (c.muted ? '#fff' : 'rgba(255,255,255,.18)') + ';color:' + (c.muted ? '#0a2230' : '#fff') + '">' + I(c.muted ? 'micOff' : 'mic', 20) + '</button>'
      + '<button type="button" class="end" data-act="endcall" aria-label="End call">' + I('phoneOff', 22) + '</button>'
      + '</div></div>';
  }

  function getCmdItems(qRaw) {
    var q = (qRaw || '').trim().toLowerCase();
    var chats = sortedChats(true).slice(0, 8).map(function (c) {
      return { group: 'Recent Chats', icon: 'chats', label: c.name || c.handle || 'Conversation', sub: c.handle || '', act: 'open', id: c.id, kbd: 'Open' };
    });
    var actions = [
      { group: 'Navigate', icon: 'chats', label: 'Chats', act: 'go_chats', kbd: 'G C' },
      { group: 'Navigate', icon: 'updates', label: 'Updates', act: 'go_updates', kbd: 'G U' },
      { group: 'Navigate', icon: 'calls', label: 'Calls', act: 'go_calls', kbd: 'G A' },
      { group: 'Navigate', icon: 'shield', label: 'Shield & Vault', act: 'go_shield', kbd: 'G V' },
      { group: 'Navigate', icon: 'settings', label: 'Profile & Settings', act: 'go_settings', kbd: 'G S' },
      { group: 'Actions', icon: 'userPlus', label: 'Add contact by @ID', act: 'new_chat_prompt', kbd: '⌘ N' },
      { group: 'Actions', icon: 'qr', label: 'Scan or share QR code', act: 'open_qr', kbd: '⌘ Q' },
      { group: 'Security', icon: 'lock', label: 'Lock JChatt now', act: 'locknow', kbd: '⌘ L' },
      { group: 'Security', icon: 'calc', label: 'App disguise & decoy mode', act: 'open_stealth', kbd: '⌘ D' },
      { group: 'Appearance', icon: LV.settings.darkMode ? 'sun' : 'moon', label: LV.settings.darkMode ? 'Switch to Light theme' : 'Switch to Dark theme', act: 'toggle_theme', kbd: '⌘ T' }
    ];
    return chats.concat(actions).filter(function (a) {
      return !q || a.label.toLowerCase().indexOf(q) > -1 || a.group.toLowerCase().indexOf(q) > -1 || (a.sub && a.sub.toLowerCase().indexOf(q) > -1);
    });
  }

  function renderCmdPalette() {
    var items = getCmdItems(LV.cmdQ);
    var selIdx = Math.max(0, Math.min(LV.cmdIdx || 0, Math.max(0, items.length - 1)));
    LV.cmdIdx = selIdx;
    var groups = {};
    var order = [];
    items.forEach(function (a, i) {
      a._idx = i;
      if (!groups[a.group]) { groups[a.group] = []; order.push(a.group); }
      groups[a.group].push(a);
    });
    var listHtml = order.length ? order.map(function (grp) {
      return '<div class="cmd-grp">' + E(grp) + '</div>' + groups[grp].map(function (it) {
        var extra = it.id ? ' data-id="' + E(it.id) + '"' : '';
        return '<button type="button" class="cmd-item ' + (it._idx === selIdx ? 'sel' : '') + '" data-act="' + E(it.act) + '"' + extra + '>'
          + '<span class="cmd-item-l">' + I(it.icon, 16) + '<span>' + E(it.label) + '</span></span>'
          + '<span class="kbd">' + E(it.kbd) + '</span>'
          + '</button>';
      }).join('');
    }).join('') : '<div style="padding:28px;text-align:center;color:var(--mute);font-size:13px">No matching chats or commands</div>';

    return '<div class="cmd-bg" data-act="close_cmd_palette">'
      + '<div class="cmd-box" onclick="event.stopPropagation()">'
      + '<div class="cmd-top">' + I('search', 18)
      + '<input id="cmd-input" type="text" value="' + E(LV.cmdQ || '') + '" placeholder="Search chats, @handles, or commands..."/>'
      + '<button type="button" class="kbd" data-act="close_cmd_palette" style="min-height:44px;min-width:44px">ESC</button>'
      + '</div>'
      + '<div class="cmd-list">' + listHtml + '</div>'
      + '</div></div>';
  }

  global.JCS = {
    LV: LV,
    DURESS_CHATS: DURESS_CHATS,
    SCREENS: SCREENS,
    av: av,
    rb: rb,
    backBtn: backBtn,
    hdr: hdr,
    btn: btn,
    chip: chip,
    ico: ico,
    sq: sq,
    errCls: errCls,
    fieldErr: fieldErr,
    advSec: advSec,
    togSq: togSq,
    togRow: togRow,
    row: row,
    fmtTime: fmtTime,
    fmtDur: fmtDur,
    totalUnreadCount: totalUnreadCount,
    isDesktopModalRender: isDesktopModalRender,
    modalSheetScreen: modalSheetScreen,
    renderInAppNotif: renderInAppNotif,
    renderGroupManageHtml: renderGroupManageHtml,
    navBar: navBar,
    emptyP: emptyP,
    skList: skList,
    sheet: sheet,
    sortedChats: sortedChats,
    knownContacts: knownContacts,
    shieldScore: shieldScore,
    getSearchMatches: getSearchMatches,
    renderMessagesList: renderMessagesList,
    renderComposer: renderComposer,
    getCmdItems: getCmdItems,
    renderCmdPalette: renderCmdPalette
  };
})(window);
