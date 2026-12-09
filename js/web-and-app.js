/* ===== JCHATT v2 DESKTOP + MOBILE CONTROLLER & ACTION DISPATCHER ===== */
(function (global) {
  'use strict';

  var JCA = global.JCA;
  var JFE = global.JFE;
  var JCS = global.JCS;
  var LV = JCS.LV;
  var E = JCA.escHtml;
  var I = JCA.ic;

  if (global.JCS_INIT_EXTRA) global.JCS_INIT_EXTRA();

  var toastTimer = null;
  var typingTimeout = null;
  var lastTypingPing = 0;
  var voiceTimer = null;
  var mediaRec = null;
  var voiceChunks = [];
  var voiceStream = null;
  var voiceAudioCtx = null;
  var voiceAnalyser = null;
  var voiceSampleTimer = null;
  var voiceWaveSamples = [];
  var voiceMicFallback = false;
  var unlockTapCount = 0;
  var unlockTapReset = null;
  var authResolved = false;
  var splashDone = false;
  var initialRouted = false;
  var prevMsgCountByChat = {};
  var audioPlayer = null;
  var viewOncePending = false;
  var photoTargetMode = 'chat'; // 'chat' | 'status'
  var lastRenderedHtml = '';
  var lastCelebratedReady = false;
  var seenNotifMsgIds = new Set();
  var initialHydrationDone = false;
  var inAppNotifTimer = null;

  global.JCHATT_DRAFT = '';
  var DRAFT_KEY = 'jc_form_drafts_v1';
  var _appKodaPuppet = null;
  var _appKodaEl = null;

  function saveFormDrafts() {
    try {
      var payload = {
        chat: global.JCHATT_DRAFT || '',
        createHandle: (LV.draftCreate && LV.draftCreate.handle) || '',
        createName: (LV.draftCreate && LV.draftCreate.name) || '',
        addHandle: (LV.draftAdd && LV.draftAdd.handle) || '',
        groupName: (LV.draftGroup && LV.draftGroup.name) || '',
        restoreHandle: (LV.draftRestore && LV.draftRestore.handle) || '',
        statusText: (LV.draftStatus && LV.draftStatus.text) || '',
        pollQ: (LV.draftPoll && LV.draftPoll.q) || '',
        pollOpts: (LV.draftPoll && Array.isArray(LV.draftPoll.opts)) ? LV.draftPoll.opts : []
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function restoreFormDrafts() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      if (d.chat) global.JCHATT_DRAFT = String(d.chat);
      if (d.createHandle && LV.draftCreate) LV.draftCreate.handle = String(d.createHandle);
      if (d.createName && LV.draftCreate) LV.draftCreate.name = String(d.createName);
      if (d.addHandle && LV.draftAdd) LV.draftAdd.handle = String(d.addHandle);
      if (d.groupName && LV.draftGroup) LV.draftGroup.name = String(d.groupName);
      if (d.restoreHandle && LV.draftRestore) LV.draftRestore.handle = String(d.restoreHandle);
      if (d.statusText && LV.draftStatus) LV.draftStatus.text = String(d.statusText);
      if (d.pollQ && LV.draftPoll) LV.draftPoll.q = String(d.pollQ);
      if (Array.isArray(d.pollOpts) && d.pollOpts.length && LV.draftPoll) LV.draftPoll.opts = d.pollOpts.map(String);
    } catch (e) {}
  }
  restoreFormDrafts();

  function buildSynthesizedWavDataUri(sec) {
    var durSec = Math.min(5, Math.max(1, Number(sec) || 2));
    var sampleRate = 8000;
    var numSamples = Math.floor(sampleRate * durSec);
    var buffer = new ArrayBuffer(44 + numSamples * 2);
    var view = new DataView(buffer);
    function writeStr(off, s) {
      for (var i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    }
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);
    var notes = [440, 523.25, 659.25, 587.33];
    for (var i = 0; i < numSamples; i++) {
      var t = i / sampleRate;
      var noteIdx = Math.floor((t / durSec) * notes.length) % notes.length;
      var freq = notes[noteIdx];
      var env = Math.sin(Math.PI * Math.min(1, t / durSec));
      var localEnv = Math.sin(Math.PI * ((t * notes.length / durSec) % 1));
      var sample = Math.sin(2 * Math.PI * freq * t) * 0.28 * env * (0.4 + 0.6 * localEnv);
      var pcm = Math.max(-32767, Math.min(32767, Math.round(sample * 32767)));
      view.setInt16(44 + i * 2, pcm, true);
    }
    var bytes = new Uint8Array(buffer);
    var bin = '';
    for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
    return 'data:audio/wav;base64,' + btoa(bin);
  }

  function buildWaveformFromSamples(samples) {
    var bars = 16;
    if (!samples || !samples.length) {
      var def = [];
      for (var d = 0; d < bars; d++) def.push(Math.round(24 + Math.abs(Math.sin((d + 1) * 0.7)) * 58));
      return def;
    }
    var out = [];
    for (var i = 0; i < bars; i++) {
      var start = Math.floor((i * samples.length) / bars);
      var end = Math.max(start + 1, Math.floor(((i + 1) * samples.length) / bars));
      var sum = 0;
      for (var k = start; k < end; k++) sum += samples[k];
      var avg = sum / (end - start);
      out.push(Math.max(10, Math.min(100, Math.round(avg))));
    }
    return out;
  }

  function hydrateSeenNotifIds() {
    try {
      Object.keys(JFE.chats || {}).forEach(function (cid) {
        var c = JFE.chats[cid];
        if (c && c.lastMsgId) seenNotifMsgIds.add(c.lastMsgId);
      });
      Object.keys(JFE.messagesByChat || {}).forEach(function (cid) {
        var box = JFE.messagesByChat[cid] || {};
        Object.keys(box).forEach(function (mid) {
          seenNotifMsgIds.add(mid);
        });
      });
    } catch (e) {}
    initialHydrationDone = true;
  }

  function syncUnreadIndicators() {
    try {
      var totalUnread = 0;
      var vaultIds = (LV.settings && LV.settings.vaultChatIds) || {};
      Object.keys(JFE.chats || {}).forEach(function (cid) {
        var c = JFE.chats[cid];
        if (c && !c.archived && !vaultIds[cid] && c.unread > 0) totalUnread += Number(c.unread) || 0;
      });
      document.title = totalUnread > 0 ? ('(' + totalUnread + ') JChatt') : 'JChatt — Private Messenger';
      document.querySelectorAll('.nav button[data-tab="chats"], .wrail button[data-v="chats"]').forEach(function (btnEl) {
        var badge = btnEl.querySelector('.nav-badge');
        if (totalUnread > 0) {
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'nav-badge';
            btnEl.appendChild(badge);
          }
          badge.textContent = totalUnread > 99 ? '99+' : String(totalUnread);
        } else if (badge) {
          badge.remove();
        }
      });
    } catch (e) {}
  }

  function triggerIncomingMessageAlert(info) {
    if (!initialHydrationDone || !info || !info.msgId) return;
    if (seenNotifMsgIds.has(info.msgId)) return;
    if (info.from && (info.from === JFE.uid || info.from === 'system')) return;
    seenNotifMsgIds.add(info.msgId);

    var chat = (JFE.chats && JFE.chats[info.chatId]) || {};
    if (chat.muted || info.muted) {
      syncUnreadIndicators();
      return;
    }

    var hidePrev = !!(LV.settings && LV.settings.notifHidePreview);
    var preset = (LV.settings && LV.settings.notifPreset) || 'neutral';
    var senderName = info.senderName || chat.name || chat.handle || 'New Message';
    var preview = hidePrev ? 'New encrypted message' : (info.preview || 'New encrypted message');

    if (preset === 'off') {
      syncUnreadIndicators();
      return;
    }

    LV.inAppNotif = {
      chatId: info.chatId,
      senderName: senderName,
      preview: preview,
      avatar: info.avatar || chat.avatar || '',
      ts: info.ts || Date.now()
    };
    clearTimeout(inAppNotifTimer);
    inAppNotifTimer = setTimeout(function () {
      LV.inAppNotif = null;
      var el = document.getElementById('inapp-notif-banner');
      if (el) el.remove();
    }, 4500);

    if (global.JCSOUND) {
      if (global.JCSOUND.playMsgReceived) global.JCSOUND.playMsgReceived();
      if (global.JCSOUND.sendNotification && (typeof document === 'undefined' || document.hidden || LV.curChatId !== info.chatId)) {
        global.JCSOUND.sendNotification(senderName, preview);
      }
    }
    syncUnreadIndicators();
    render(false);
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }

  function themeCls() {
    var cls = [];
    if (LV.settings.darkMode) cls.push('ui-dark');
    if (LV.settings.theme === 'mint') cls.push('th-mint');
    if (LV.settings.theme === 'blue') cls.push('th-blue');
    if (LV.settings.largeText) cls.push('large-txt');
    if (LV.settings.reducedMotion) cls.push('reduced-motion');
    return cls.join(' ');
  }

  var PHONE_ONLY_ROUTES = {
    'splash': 1, 'welcome-1': 1, 'welcome-2': 1, 'welcome-3': 1,
    'create-id': 1, 'restore-account': 1, 'secure-device': 1,
    'permissions': 1, 'account-ready': 1,
    'lockscreen': 1, 'duress-decoy': 1, 'burn-account': 1,
    'fake-calc': 1, 'fake-notes': 1, 'fake-weather': 1, 'fake-clock': 1, 'fake-fitness': 1,
    'landing': 1, 'privacy-policy': 1, 'terms-of-service': 1, 'security-whitepaper': 1, 'warrant-canary': 1
  };
  var MODAL_ROUTES = {
    'new-chat': 1, 'add-contact': 1, 'group-new': 1, 'search': 1, 'qr': 1, 'my-qr': 1, 'invite': 1,
    'timer-sheet': 1, 'attach-sheet': 1, 'contact-share': 1, 'stickers': 1, 'poll-create': 1, 'msg-actions': 1,
    'forward-picker': 1, 'chat-info': 1, 'group-info': 1, 'safety': 1, 'chat-media': 1,
    'chat-search': 1, 'message-info': 1, 'mute-sheet': 1, 'delete-chat-sheet': 1, 'delete-msg-confirm': 1,
    'clear-chat-sheet': 1, 'block-confirm': 1, 'leave-group-confirm': 1, 'logout-confirm': 1, 'burn-confirm': 1,
    'voice-record': 1, 'photo-view': 1, 'doc-viewer': 1, 'status-compose': 1, 'status-view': 1,
    'ai-summary': 1, 'user-profile': 1, 'archive': 1, 'folders': 1, 'starred': 1
  };
  var SHIELD_ROUTES = {
    'shield': 1, 'masks': 1, 'devices': 1, 'disguise': 1, 'disguise-icons': 1, 'disguise-notify': 1,
    'disguise-shot': 1, 'disguise-more': 1, 'vault-lock': 1, 'vault': 1, 'network': 1, 'mesh': 1,
    'break-in': 1, 'panic-setup': 1, 'insights': 1
  };

  function isDesktopShellRoute() {
    var r = LV.route;
    if (PHONE_ONLY_ROUTES[r] || (!LV.settings.onboarded && r === 'recovery-phrase')) return false;
    return global.innerWidth > 760 && !!JFE.uid && !LV.locked && !LV.duressMode;
  }

  function go(route, anim) {
    if (!route || !JCS.SCREENS[route]) return;
    if (global.innerWidth > 760 && JFE.uid && !LV.locked && !LV.duressMode && !PHONE_ONLY_ROUTES[route]) {
      LV.route = (route === 'chat' || route === 'chat-group' || MODAL_ROUTES[route]) ? 'chats' : route;
      if (route === 'chats' || route === 'updates' || route === 'calls' || route === 'shield' || route === 'settings') {
        LV.wtab = route;
        LV.wmodal = null;
        if (route === 'shield') LV.wSettingsPage = 'shield';
        if (route === 'settings') LV.wSettingsPage = 'profile-edit';
      } else if (route === 'chat' || route === 'chat-group') {
        LV.wtab = 'chats';
        LV.wmodal = null;
      } else if (MODAL_ROUTES[route]) {
        LV.wmodal = route;
      } else {
        LV.wtab = SHIELD_ROUTES[route] ? 'shield' : 'settings';
        if (LV.wSettingsPage && LV.wSettingsPage !== route) {
          LV.hist.push('ws:' + LV.wSettingsPage);
        }
        LV.wSettingsPage = route;
        LV.wmodal = null;
      }
      render(true);
      return;
    }
    var prevRoute = LV.route;
    if (prevRoute && prevRoute !== route && !anim) {
      LV.hist.push(prevRoute);
      if (LV.hist.length > 24) LV.hist.shift();
    }
    var isRootTab = function (r) { return r === 'chats' || r === 'updates' || r === 'calls' || r === 'shield' || r === 'settings'; };
    if (anim) {
      LV.anim = anim;
    } else if (isRootTab(route)) {
      LV.anim = isRootTab(prevRoute) ? 'tab' : (prevRoute && prevRoute.indexOf('welcome') !== 0 && prevRoute !== 'account-ready' && prevRoute !== 'create-id' ? 'pop' : 'tab');
      LV.wtab = route;
    } else {
      LV.anim = 'push';
    }
    LV.route = route;
    if (route === 'chat' || route === 'chat-group') {
      LV.wtab = 'chats';
    }
    render(true);
  }

  function goBack() {
    if (LV.wmodal && isDesktopShellRoute()) {
      LV.wmodal = null;
      render();
      return;
    }
    var prev = LV.hist.pop();
    if (prev && prev.indexOf('ws:') === 0 && isDesktopShellRoute()) {
      LV.wSettingsPage = prev.slice(3);
      render();
      return;
    }
    if (!prev) {
      prev = JFE.uid ? 'chats' : 'welcome-1';
    }
    LV.anim = 'pop';
    LV.route = prev;
    render(true);
  }

  // --- Desktop Web Workspace Renderer (Adapted from Agent Pack) ---
  function renderDesktopWeb() {
    var me = JFE.me || {};
    var tab = LV.wtab || 'chats';
    var chats = JCS.sortedChats(false);
    var curChat = LV.curChatId && JFE.chats[LV.curChatId];
    var isOpen = !!curChat && tab === 'chats';
    var railItems = [
      ['chats', 'chats', 'Chats'],
      ['updates', 'updates', 'Updates'],
      ['calls', 'calls', 'Calls'],
      ['shield', 'shield', 'Shield'],
      ['settings', 'settings', 'Settings']
    ];

    var railHtml = '<div class="wrail">'
      + '<div class="wlogo"><img src="' + JCA.ASSETS.mascotHero + '" width="42" height="42" style="object-fit:contain;border-radius:12px" alt="JChatt"/></div>'
      + railItems.map(function (it) {
        return '<button class="' + (tab === it[0] ? 'on' : '') + '" data-act="wtab" data-v="' + it[0] + '">' + I(it[1], 20) + '<span>' + it[2] + '</span></button>';
      }).join('')
      + '<div style="margin-top:auto;display:grid;gap:8px;justify-items:center">'
      + '<button title="Toggle Dark Mode" data-act="tg" data-k="darkMode" style="min-height:44px;min-width:44px;height:44px;width:44px">' + I(LV.settings.darkMode ? 'sun' : 'moon', 19) + '</button>'
      + '<button title="' + E(me.handle || 'Account') + '" data-act="wsettings" data-v="profile-edit" style="height:44px">' + JCS.av(me.handle || 'me', 34, me.avatar, false) + '</button>'
      + '</div></div>';

    var listCol = '';
    var mainCol = '';
    var infoCol = '';
    var showInfo = isOpen && LV.winfo && tab === 'chats';

    if (tab === 'chats') {
      var filtChats = chats.filter(function (c) {
        if (LV.filter === 'unread') return (c.unread || 0) > 0;
        if (LV.filter === 'groups') return c.kind === 'group';
        return true;
      });
      var archN = Object.keys(JFE.chats || {}).filter(function (k) { return JFE.chats[k].archived; }).length;
      listCol = '<div class="wlist">'
        + '<div class="whd"><b>jchatt</b>'
        + JCS.rb('search', 'data-act="wmodal" data-v="search" title="Search (Ctrl+K)"')
        + JCS.rb('userPlus', 'data-act="wmodal" data-v="add-contact" title="Add @ID (Ctrl+N)"')
        + JCS.rb('qr', 'data-act="wmodal" data-v="qr" title="QR / Invite"')
        + '</div>'
        + '<button type="button" class="search-trigger" data-act="wmodal" data-v="search" aria-label="Search chats, @IDs, messages, media">'
        + I('search', 17)
        + '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Search chats, @IDs, messages, media...</span>'
        + I('filter', 15)
        + '</button>'
        + '<div class="chips" style="background:transparent;padding:8px 12px">'
        + JCS.chip('all', 'All', LV.filter === 'all')
        + JCS.chip('unread', 'Unread', LV.filter === 'unread')
        + JCS.chip('groups', 'Groups', LV.filter === 'groups')
        + '</div>'
        + '<div style="flex:1;overflow:auto">'
        + (archN ? JCS.row(JCS.ico('archive', 'ink'), 'Archived chats', archN + ' hidden', '', 'data-act="wmodal" data-v="archive"') : '')
        + (filtChats.length ? filtChats.map(function (c) {
          var sel = c.id === LV.curChatId;
          var badge = c.unread > 0 ? '<span class="badge">' + c.unread + '</span>' : '';
          var pres = c.peerUid && JFE.peerPresence[c.peerUid];
          return JCS.row(
            JCS.av(c.name || c.handle, 44, c.avatar, !!(pres && pres.online)),
            E(c.name || c.handle),
            E(c.lastText || (c.kind === 'group' ? 'Group chat' : c.handle || 'Ready')),
            (c.lastTs ? JCS.fmtTime(c.lastTs) + ' ' : '') + badge,
            'data-act="wchat" data-id="' + E(c.id) + '"',
            'wrow ' + (sel ? 'on' : '')
          );
        }).join('') : JCS.emptyP('chats', 'Quiet in here', 'Add any contact by @private-id or generate a single-use invite link.', JCS.btn(I('userPlus', 16) + ' Add by @ID', '', 'data-act="wmodal" data-v="add-contact"') + JCS.btn(I('share', 16) + ' Invite Link', 'ink', 'data-act="wmodal" data-v="invite"')))
        + '</div>'
        + '<div style="padding:10px 12px;border-top:1px solid var(--line);font-size:11px;color:var(--mute);display:flex;justify-content:space-between">'
        + '<span>' + E(me.handle || '') + '</span>'
        + '<span><span class="kbd">Ctrl</span>+<span class="kbd">K</span></span>'
        + '</div></div>';

      if (curChat) {
        var pres = curChat.peerUid && JFE.peerPresence[curChat.peerUid];
        var sub = curChat.kind === 'group'
          ? (Object.keys(curChat.members || {}).length + ' members')
          : (pres && pres.online ? 'online now' : (curChat.handle || 'E2EE verified'));
        var wst = JFE.getSyncStatus ? JFE.getSyncStatus() : { online: true, connected: JFE.connected, pendingCount: 0, syncing: false };
        var wsBanner = '';
        if (!wst.online || !wst.connected) {
          wsBanner = '<div class="wbanner"><span class="spin"></span><span style="flex:1">'
            + (wst.pendingCount > 0 ? ('Offline · ' + wst.pendingCount + ' queued message' + (wst.pendingCount > 1 ? 's' : '') + ' saved locally') : 'Reconnecting to sync relay...')
            + '</span><button class="pill" data-act="syncnow">Retry</button></div>';
        } else if (wst.pendingCount > 0 || wst.syncing) {
          wsBanner = '<div class="wbanner" style="background:#e2f4d0;color:#244708"><span class="spin"></span><span style="flex:1">'
            + (wst.pendingCount > 0 ? ('Syncing ' + wst.pendingCount + ' queued message' + (wst.pendingCount > 1 ? 's' : '') + '...') : 'Catching up messages...')
            + '</span></div>';
        }
        mainCol = '<div class="wmain">'
          + wsBanner
          + JCS.hdr(
            E(curChat.name || curChat.handle),
            E(sub),
            '<button class="rb o wback" data-act="wback">' + I('back', 19) + '</button>' + JCS.av(curChat.name || curChat.handle, 38, curChat.avatar, !!(pres && pres.online)),
            JCS.rb('search', 'data-act="wmodal" data-v="chat-search" title="Search in chat" aria-label="Search in chat"') + ' '
            + JCS.rb('photo', 'data-act="wmodal" data-v="chat-media" title="Shared media" aria-label="Shared media"') + ' '
            + (curChat.peerUid ? JCS.rb('calls', 'data-act="callto" data-uid="' + E(curChat.peerUid) + '" data-v="0" aria-label="Voice call"') + ' ' + JCS.rb('video', 'data-act="callto" data-uid="' + E(curChat.peerUid) + '" data-v="1" aria-label="Video call"') + ' ' : '')
            + '<button type="button" class="rb o" data-act="winfo" title="Toggle info pane" aria-label="Toggle info pane">' + I('info', 19) + '</button>'
          )
          + '<div class="msgs" id="chat-msgs">' + JCS.renderMessagesList(curChat.id) + '</div>'
          + '<button id="jump-bottom-btn" class="jump-bot" data-act="jumpbottom" aria-label="Scroll to latest">' + I('chevronDown', 18) + '</button>'
          + JCS.renderComposer(curChat, true)
          + '</div>';

        if (showInfo) {
          var media = JFE.getChatMessages(curChat.id).filter(function (m) { return m.kind === 'photo' && m.imgData; });
          infoCol = '<div class="winfo">'
            + '<div style="display:grid;place-items:center;text-align:center;margin:2px 4px 14px">'
            + JCS.av(curChat.name || curChat.handle, 72, curChat.avatar, !!(pres && pres.online))
            + '<b style="margin-top:10px;font-size:16px">' + E(curChat.name || 'Chat') + '</b>'
            + '<span style="font-size:12px;color:var(--mute)">' + E(curChat.handle || '') + '</span>'
            + '</div>'
            + '<div class="ios-grp" style="margin:0 4px 12px">'
            + (curChat.kind === 'group' ? JCS.row(JCS.sq('users', 'teal'), 'Group members & settings', Object.keys(curChat.members || {}).length + ' members', I('next', 15), 'data-act="wmodal" data-v="group-info"') : '')
            + JCS.row(JCS.sq('timer', 'green'), 'Vanish timer', (curChat.timer || 'off').toUpperCase(), I('next', 15), 'data-act="wmodal" data-v="timer-sheet"')
            + JCS.row(JCS.sq('lock', 'blue'), 'Safety number', 'Compare fingerprint', I('next', 15), 'data-act="wmodal" data-v="safety"')
            + JCS.row(JCS.sq('pin', curChat.pinned ? 'green' : 'slate'), curChat.pinned ? 'Unpin chat' : 'Pin chat', '', '', 'data-act="pinchat"')
            + JCS.row(JCS.sq('bellOff', curChat.muted ? 'org' : 'slate'), curChat.muted ? 'Unmute chat' : 'Mute chat', '', '', 'data-act="mute" data-v="' + (curChat.muted ? '0' : '1') + '"')
            + JCS.row(JCS.sq('archive', 'indigo'), curChat.archived ? 'Unarchive' : 'Archive chat', '', '', 'data-act="archchat"')
            + JCS.row(JCS.sq('lock', LV.settings.vaultChatIds[curChat.id] ? 'teal' : 'slate'), LV.settings.vaultChatIds[curChat.id] ? 'Remove from Vault' : 'Hide in Vault', '', '', 'data-act="lockchat"')
            + '</div>'
            + (media.length ? '<div class="sec" style="padding-left:6px">Shared Media</div><div class="wmedia">' + media.slice(0, 6).map(function (m) {
              return '<div class="sq" data-act="openphoto" data-id="' + E(m.id) + '"><img src="' + E(m.imgData) + '"/></div>';
            }).join('') + '</div>' : '')
            + '<div style="margin:0 4px">' + JCS.btn(curChat.kind === 'group' ? 'Leave group' : 'Delete conversation', 'subtle-red', curChat.kind === 'group' ? 'data-act="wmodal" data-v="leave-group-confirm"' : 'data-act="delchat"') + '</div>'
            + '</div>';
        }
      } else {
        mainCol = '<div class="wmain"><div class="wcenter" style="flex:1">'
          + '<canvas id="app-koda-canvas" class="app-koda-puppet" width="408" height="494" aria-label="Koda, JChatt privacy mascot"></canvas>'
          + '<h2>JChatt Web Workspace</h2>'
          + '<p style="color:var(--mute);max-width:340px">Select any conversation on the left, add a peer by @private-id, or share a one-time invite link.</p>'
          + '<div style="display:flex;gap:10px">'
          + '<button class="pill on" data-act="wmodal" data-v="add-contact">' + I('userPlus', 15) + ' Add by @ID</button>'
          + '<button class="pill" data-act="wmodal" data-v="invite">' + I('share', 15) + ' Invite Link</button>'
          + '<button class="pill" data-act="wmodal" data-v="group-new">' + I('users', 15) + ' New Group</button>'
          + '</div></div></div>';
      }
    } else if (tab === 'settings' || tab === 'shield') {
      var pages = tab === 'shield'
        ? [['shield', 'Security Shield', 'shield', 'green'], ['masks', 'Identity Masks', 'mask', 'blue'], ['devices', 'Linked Devices', 'laptop', 'indigo'], ['disguise', 'App Disguise', 'calc', 'org'], ['vault-lock', 'Hidden Vault', 'lock', 'teal'], ['network', 'Network & Relay', 'globe', 'blue']]
        : [['profile-edit', 'Account & Profile', 'user', 'blue'], ['appearance', 'Appearance & Themes', 'palette', 'indigo'], ['privacy-settings', 'Privacy & Locks', 'lock', 'blue'], ['notifications', 'Notifications', 'bell', 'org'], ['storage', 'Storage & Backup', 'cloud', 'green'], ['devices', 'Linked Devices', 'laptop', 'indigo'], ['invite', 'Invite & QR', 'share', 'green'], ['wallet', 'Local Ledger', 'wallet', 'teal'], ['explore', 'Workspace Utilities', 'compass', 'org'], ['help-center', 'Help & About', 'info', 'slate']];
      var subId = LV.wSettingsPage || pages[0][0];
      if (!JCS.SCREENS[subId]) subId = pages[0][0];

      listCol = '<div class="wlist"><div class="whd"><b>' + (tab === 'shield' ? 'Shield' : 'Profile & Settings') + '</b></div>'
        + '<div style="flex:1;overflow:auto">'
        + pages.map(function (p) {
          return JCS.row(JCS.sq(p[2], p[3]), E(p[1]), '', '', 'data-act="wsettings" data-v="' + p[0] + '"', 'wrow ' + (subId === p[0] ? 'on' : ''));
        }).join('')
        + '<div style="padding:12px">' + JCS.btn(I('logout', 16) + ' Sign out', 'subtle-red', 'data-act="dologout"') + '</div>'
        + '</div></div>';
      // Render chosen settings/shield subscreen directly inside .wmain!
      mainCol = '<div class="wmain" style="position:relative;overflow:hidden">'
        + '<div class="desktop-sub">' + JCS.SCREENS[subId]() + '</div>'
        + '</div>';
    } else {
      // Updates or Calls fullscreen inside workspace
      mainCol = '<div class="wfull" style="position:relative;height:100%;min-height:0">' + JCS.SCREENS[tab]() + '</div>';
    }

    var modalHtml = renderWebModal() + renderWebCallOverlay();

    return '<div class="webwrap"><div class="wbox">'
      + '<div class="web ' + (showInfo ? '' : 'noinfo ') + (isOpen ? 'open ' : '') + themeCls() + '">'
      + railHtml + listCol + mainCol + infoCol + modalHtml
      + (LV.cmdOpen && JCS.renderCmdPalette ? JCS.renderCmdPalette() : '')
      + '</div></div></div>';
  }

  function renderWebModal() {
    var m = LV.wmodal;
    if (!m && JFE.incomingCall) m = 'incoming-call';
    if (!m) return '';
    var inner = '';
    var title = '';
    if (m === 'incoming-call' && JFE.incomingCall) {
      var inc = JFE.incomingCall;
      return '<div class="wscrim"></div><div class="wmod" style="padding:20px;text-align:center">'
        + JCS.av(inc.fromName || inc.fromHandle, 72, inc.fromAvatar)
        + '<h3 style="margin-top:8px">' + E(inc.fromName || inc.fromHandle) + '</h3>'
        + '<p style="color:var(--mute);margin-bottom:16px">' + (inc.video ? 'Incoming video call' : 'Incoming voice call') + '</p>'
        + '<div class="ctl"><button class="end" data-act="declinecall">' + I('phoneOff', 20) + '</button>'
        + '<button style="background:var(--lime);color:var(--ink)" data-act="answercall">' + I(inc.video ? 'video' : 'calls', 20) + '</button></div></div>';
    }
    if (m === 'confirm-delete-chat') {
      var dc = JFE.chats[LV.curChatId] || {};
      return '<div class="wscrim" data-act="wclose"></div><div class="wmod" style="padding:22px;max-width:400px">'
        + '<h3 style="margin-bottom:8px;font-size:18px;font-weight:700">Delete conversation?</h3>'
        + '<p style="font-size:13.5px;color:var(--mute);line-height:1.45;margin-bottom:18px">All messages with ' + E(dc.name || dc.handle || 'this peer') + ' on this device will be permanently removed from your inbox.</p>'
        + '<div style="display:grid;gap:8px">'
        + JCS.btn('Delete conversation', 'red', 'data-act="delchat_exec"')
        + JCS.btn('Cancel', 'outline', 'data-act="wclose"')
        + '</div></div>';
    }
    if (m === 'confirm-logout') {
      return '<div class="wscrim" data-act="wclose"></div><div class="wmod" style="padding:22px;max-width:400px">'
        + '<h3 style="margin-bottom:8px;font-size:18px;font-weight:700">Sign out from JChatt?</h3>'
        + '<p style="font-size:13.5px;color:var(--mute);line-height:1.45;margin-bottom:18px">This closes your current device session. Make sure you have your 12-word phrase if you want to restore later.</p>'
        + '<div style="display:grid;gap:8px">'
        + JCS.btn(I('logout', 16) + ' Sign out', 'red', 'data-act="dologout_exec"')
        + JCS.btn('Cancel', 'outline', 'data-act="wclose"')
        + '</div></div>';
    }
    if (m === 'delete-msg-confirm' && !JCS.SCREENS['delete-msg-confirm']) {
      var dm = ((JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId]) || {};
      var isMyMsg = dm.from === JFE.uid;
      return '<div class="wscrim" data-act="wclose"></div><div class="wmod" style="padding:22px;max-width:400px">'
        + '<h3 style="margin-bottom:8px;font-size:18px;font-weight:700">Delete message?</h3>'
        + '<p style="font-size:13.5px;color:var(--mute);line-height:1.45;margin-bottom:18px">Choose whether to remove this message only on your device or for everyone in the chat.</p>'
        + '<div style="display:grid;gap:8px">'
        + (isMyMsg && !dm.deleted ? JCS.btn('Delete for everyone', 'red', 'data-act="mdel" data-all="1" data-confirmed="1"') : '')
        + JCS.btn('Delete for me', 'outline', 'data-act="mdel" data-all="0" data-confirmed="1"')
        + JCS.btn('Cancel', 'ghost', 'data-act="wclose"')
        + '</div></div>';
    }
    if (JCS.SCREENS[m]) {
      var rawModal = JCS.SCREENS[m]({ desktopModal: true });
      if (typeof rawModal === 'string') {
        var sheetIdx = rawModal.indexOf('<div class="sheet"');
        if (rawModal.indexOf('<div class="scr"') === 0 && sheetIdx > -1) {
          rawModal = rawModal.slice(sheetIdx);
          rawModal = rawModal.replace(/data-go="(chat|chat-info|group-info|settings|burn-account)"/g, 'data-act="wclose"');
          rawModal = rawModal.replace(/data-back="1"/g, 'data-act="wclose"');
        }
        // Prevent duplicate DOM IDs when desktop .wmain already renders #chat-msgs / #chat-input / #chat-q
        if (LV.curChatId && LV.wtab === 'chats') {
          rawModal = rawModal.replace(/\sid="chat-msgs"/g, '').replace(/\sid="chat-input"/g, '');
          if (document.querySelector('.wmain #chat-q')) {
            rawModal = rawModal.replace(/\sid="chat-q"/g, ' id="chat-q-modal"');
          }
        }
      }
      return '<div class="wscrim" data-act="wclose"></div><div class="wmod" style="height:min(580px,85vh)"><div style="position:relative;flex:1;min-height:0;overflow:auto">' + rawModal + '</div></div>';
    }
    return '';
  }

  function renderWebCallOverlay() {
    if (!JFE.activeCall) return '';
    return '<div class="wcall">' + JCS.SCREENS[JFE.activeCall.video ? 'call-video' : 'call-voice']() + '</div>';
  }

  var callTimerInterval = null;
  function updateCallTicker() {
    if (JFE.activeCall && JFE.activeCall.status === 'connected') {
      if (!callTimerInterval) {
        callTimerInterval = setInterval(function () {
          if (JFE.activeCall && (LV.route === 'call-voice' || LV.route === 'call-video' || isDesktopShellRoute())) {
            render(false);
          } else {
            clearInterval(callTimerInterval);
            callTimerInterval = null;
          }
        }, 1000);
      }
    } else {
      if (callTimerInterval) {
        clearInterval(callTimerInterval);
        callTimerInterval = null;
      }
    }
  }
  // --- Master Render Engine with Input Focus & Scroll Preservation ---
  function render(forceScrollBottom) {
    var root = document.getElementById('app');
    if (!root) return;

    var active = document.activeElement;
    var activeId = active && active.id ? active.id : null;
    var activeVal = active && typeof active.value === 'string' ? active.value : null;
    var selStart = active && typeof active.selectionStart === 'number' ? active.selectionStart : null;
    var selEnd = active && typeof active.selectionEnd === 'number' ? active.selectionEnd : null;
    var msgBox = document.getElementById('chat-msgs');
    var prevScrollBottom = msgBox ? (msgBox.scrollHeight - msgBox.scrollTop - msgBox.clientHeight < 60) : true;

    var animDir = LV.anim || '';
    var nextHtml = '';
    var offlineBanner = (typeof navigator !== 'undefined' && navigator.onLine === false)
      ? '<div class="jc-offline-banner" role="status">Offline mode — cached vault &amp; drafts stay saved locally</div>'
      : '';
    document.body.classList.remove('is-landing');
    if (isDesktopShellRoute()) {
      nextHtml = offlineBanner + renderDesktopWeb();
    } else {
      var sFn = JCS.SCREENS[LV.route] || JCS.SCREENS['splash'];
      var DARK_PHONE_ROUTES = {
        'splash': 1, 'lockscreen': 1, 'fake-calc': 1, 'fake-clock': 1, 'fake-weather': 1,
        'call-voice': 1, 'call-video': 1, 'call-group': 1, 'incoming-call': 1, 'call-ended': 1,
        'photo-view': 1, 'status-compose': 1, 'status-view': 1
      };
      var phoneBg = DARK_PHONE_ROUTES[LV.route] ? '' : 'paper';
      nextHtml = '<div class="studio"><div class="proto"><div class="phone ' + phoneBg + ' ' + themeCls() + '">'
        + offlineBanner
        + sFn().replace('class="scr"', 'class="scr ' + (LV.anim || '') + '"')
        + (LV.cmdOpen && JCS.renderCmdPalette ? JCS.renderCmdPalette() : '')
        + '</div></div></div>';
      LV.anim = '';
    }

    if (nextHtml !== lastRenderedHtml) {
      var prevPhone = root.querySelector('.phone');
      var prevScr = prevPhone ? prevPhone.querySelector('.scr:not(.scr-exit-l):not(.scr-exit-r)') : null;
      var prevProgEl = prevScr ? prevScr.querySelector('.duo-prog-fill') : null;
      var prevProgW = prevProgEl ? prevProgEl.style.width : null;

      lastRenderedHtml = nextHtml;
      if (prevPhone && prevScr && (animDir === 'push' || animDir === 'pop') && nextHtml.indexOf('class="phone ') > -1) {
        var ghost = prevScr.cloneNode(true);
        ghost.classList.remove('push', 'pop', 'tab');
        ghost.classList.add(animDir === 'push' ? 'scr-exit-l' : 'scr-exit-r');
        ghost.removeAttribute('id');
        ghost.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
        ghost.setAttribute('aria-hidden', 'true');
        root.innerHTML = nextHtml;
        var nextPhone = root.querySelector('.phone');
        if (nextPhone) {
          nextPhone.insertBefore(ghost, nextPhone.firstChild);
          setTimeout(function () { if (ghost && ghost.parentNode) ghost.remove(); }, 340);
        }
      } else {
        root.innerHTML = nextHtml;
      }

      if (prevProgW) {
        var newProgEl = root.querySelector('.duo-prog-fill');
        if (newProgEl) {
          var targetW = newProgEl.style.width;
          if (targetW && targetW !== prevProgW) {
            newProgEl.style.width = prevProgW;
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                if (newProgEl) newProgEl.style.width = targetW;
              });
            });
          }
        }
      }

      if (LV.route === 'account-ready' && !lastCelebratedReady) {
        lastCelebratedReady = true;
        setTimeout(function () {
          var bear = document.querySelector('.jc-mascot');
          if (JCA && JCA.launchConfetti) JCA.launchConfetti(bear);
        }, 120);
      } else if (LV.route !== 'account-ready') {
        lastCelebratedReady = false;
      }

      var appKodaCanvas = document.getElementById('app-koda-canvas');
      if (appKodaCanvas && global.KodaPuppet && appKodaCanvas !== _appKodaEl) {
        if (_appKodaPuppet && _appKodaPuppet.destroy) _appKodaPuppet.destroy();
        _appKodaEl = appKodaCanvas;
        _appKodaPuppet = global.KodaPuppet.mount(appKodaCanvas);
        appKodaCanvas.addEventListener('click', function () {
          if (_appKodaPuppet) _appKodaPuppet.poke();
          if (global.JCSOUND && global.JCSOUND.playMascotPurr) global.JCSOUND.playMascotPurr();
          if (JCA && JCA.launchSparkBurst) JCA.launchSparkBurst(appKodaCanvas);
        });
      }
    } else {
      LV.anim = '';
    }

    // Restore focused input cursor smoothly (especially #glob-search and #chat-q)
    if (activeId) {
      var restored = document.getElementById(activeId);
      if (restored) {
        if (activeVal !== null && restored.value !== activeVal) restored.value = activeVal;
        try {
          restored.focus({ preventScroll: true });
          if (selStart !== null && restored.setSelectionRange) {
            restored.setSelectionRange(selStart, selEnd !== null ? selEnd : selStart);
          }
        } catch (e) {}
      }
    }

    // Render floating in-app notification banner if active and not already rendered inside #app
    var screenBanner = root.querySelector('#inapp-notif-banner, .inapp-notif');
    var floatingBanner = document.getElementById('inapp-notif-banner');
    if (floatingBanner && root.contains(floatingBanner)) floatingBanner = null;
    if (LV.inAppNotif && !screenBanner && LV.route !== 'landing') {
      var n = LV.inAppNotif;
      if (!floatingBanner) {
        floatingBanner = document.createElement('div');
        floatingBanner.id = 'inapp-notif-banner';
        floatingBanner.className = 'inapp-notif';
        document.body.appendChild(floatingBanner);
      }
      floatingBanner.innerHTML = '<div class="inapp-notif-hit" data-act="open_notif" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;cursor:pointer">'
        + JCS.av(n.senderName, 36, n.avatar, true)
        + '<div style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(n.senderName) + '</b>'
        + '<div style="font-size:12.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + E(n.preview) + '</div></div>'
        + '</div>'
        + '<button class="rb" data-act="close_notif" aria-label="Dismiss notification" style="width:44px;height:44px;min-width:44px;min-height:44px">' + I('close', 16) + '</button>';
    } else if (floatingBanner) {
      floatingBanner.remove();
    }
    syncUnreadIndicators();

    // Attach media streams if WebRTC call screen active
    var rVid = document.getElementById('remote-video');
    if (rVid && JFE._remoteStream && rVid.srcObject !== JFE._remoteStream) rVid.srcObject = JFE._remoteStream;
    var lVid = document.getElementById('local-video');
    if (lVid && JFE._localStream && lVid.srcObject !== JFE._localStream) lVid.srcObject = JFE._localStream;
    var rAud = document.getElementById('call-screen-audio');
    if (rAud && JFE._remoteStream && rAud.srcObject !== JFE._remoteStream) {
      rAud.srcObject = JFE._remoteStream;
      rAud.play().catch(function () {});
    }
    updateCallTicker();

    // Auto-scroll active chat messages & toggle floating jump-to-bottom pill
    var newMsgBox = document.getElementById('chat-msgs');
    if (newMsgBox) {
      var count = LV.curChatId ? JFE.getChatMessages(LV.curChatId).length : 0;
      var grew = count > (prevMsgCountByChat[LV.curChatId] || 0);
      prevMsgCountByChat[LV.curChatId] = count;
      if (forceScrollBottom || grew || prevScrollBottom) {
        newMsgBox.scrollTop = newMsgBox.scrollHeight;
      }
      var jumpBtn = document.getElementById('jump-bottom-btn');
      if (jumpBtn) {
        var syncJumpBtn = function () {
          var dist = newMsgBox.scrollHeight - newMsgBox.scrollTop - newMsgBox.clientHeight;
          jumpBtn.classList.toggle('on', dist > 120);
        };
        newMsgBox.onscroll = syncJumpBtn;
        syncJumpBtn();
      }
    }
  }

  function tryBiometricUnlock() {
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var Bio = Plugins && (Plugins.BiometricAuth || (Cap && Cap.Plugins && Cap.Plugins.BiometricAuth));
      if (Bio && Bio.authenticate) {
        Bio.authenticate({
          title: 'Unlock JChatt',
          subtitle: 'Touch the fingerprint sensor or confirm face'
        }).then(function (res) {
          if (res && res.success) {
            LV.locked = false;
            LV.showPinInstead = false;
            LV.pinBuffer = '';
            LV.pinError = '';
            if (global.JCSOUND && global.JCSOUND.playMsgReceived) {
              try { global.JCSOUND.playMsgReceived(); } catch (e) {}
            }
            toast('Unlocked with Fingerprint');
            go('chats', 'pop');
          } else if (res && res.error) {
            console.log('Biometric auth:', res.error);
          }
        }).catch(function (err) {
          console.log('Biometric error:', err);
        });
      } else {
        toast('Fingerprint sensor active on device');
      }
    } catch (e) {
      console.log('Biometric error:', e);
    }
  }

  // --- Action Dispatcher ---
  var ACT = {
    set_search_filter: function (el) {
      LV.searchFilter = el.getAttribute('data-v') || 'all';
      render();
    },
    picktier: function (el) {
      var v = el.getAttribute('data-v') || 'balanced';
      LV.privacyTier = v;
      if (v === 'balanced') {
        LV.settings.readReceipts = true;
        LV.settings.typingIndicators = true;
        LV.settings.notifHidePreview = false;
        LV.settings.blockScreenshots = true;
      } else if (v === 'quiet') {
        LV.settings.readReceipts = false;
        LV.settings.typingIndicators = false;
        LV.settings.notifHidePreview = true;
        LV.settings.blockScreenshots = true;
      } else if (v === 'vault') {
        LV.settings.readReceipts = false;
        LV.settings.typingIndicators = false;
        LV.settings.notifHidePreview = true;
        LV.settings.blockScreenshots = true;
        LV.settings.appLock = true;
      }
      LV.save();
      syncDisguiseToNative();
      if (global.JCSOUND) {
        var tierStep = v === 'vault' ? 2 : (v === 'quiet' ? 1 : 0);
        if (global.JCSOUND.playStreakStep) global.JCSOUND.playStreakStep(tierStep);
        else if (global.JCSOUND.playTap) global.JCSOUND.playTap();
      }
      render();
    },
    syncnow: function () {
      if (JFE && JFE.onAppResume) JFE.onAppResume();
      toast('Syncing messages...');
    },
    jumpbottom: function () {
      var msgEl = document.getElementById('chat-msgs');
      if (msgEl) {
        msgEl.scrollTo({ top: msgEl.scrollHeight, behavior: 'smooth' });
      }
      var btn = document.getElementById('jump-bottom-btn');
      if (btn) btn.classList.remove('on');
    },
    pickcreateav: function (el) {
      LV.draftCreate.avatar = el.getAttribute('data-v') || '';
      if (global.JCSOUND && global.JCSOUND.playTap) global.JCSOUND.playTap();
      render();
    },
    poke_bear: function (el) {
      if (!el) return;
      el.classList.remove('poked');
      void el.offsetWidth;
      el.classList.add('poked');
      if (global.JCSOUND && global.JCSOUND.playMascotPurr) global.JCSOUND.playMascotPurr();
      if (JCA && JCA.launchSparkBurst) JCA.launchSparkBurst(el);
      setTimeout(function () { if (el) el.classList.remove('poked'); }, 520);
    },
    seedquiz: function (el) {
      var w = el.getAttribute('data-v') || '';
      var words = LV.settings.phrase || [];
      var qz = LV.seedQuiz || { targets: [2, 8], picked: {}, wrongWord: '' };
      var tA = words[qz.targets[0]];
      var tB = words[qz.targets[1]];
      if (w === tA || w === tB) {
        qz.picked[w] = true;
        qz.wrongWord = '';
        LV.seedQuiz = qz;
        var cnt = (qz.picked[tA] ? 1 : 0) + (qz.picked[tB] ? 1 : 0);
        if (global.JCSOUND) {
          if (cnt === 2 && global.JCSOUND.playSuccess) global.JCSOUND.playSuccess();
          else if (global.JCSOUND.playStreakStep) global.JCSOUND.playStreakStep(cnt);
          else if (global.JCSOUND.playTap) global.JCSOUND.playTap();
        }
        render();
        if (cnt === 2 && JCA && JCA.launchConfetti) {
          var bearEl = document.querySelector('.jc-mascot');
          setTimeout(function () { JCA.launchConfetti(bearEl); }, 60);
        }
        return;
      } else {
        qz.wrongWord = w;
        LV.seedQuiz = qz;
        if (global.JCSOUND && global.JCSOUND.playError) global.JCSOUND.playError();
        toast('Check word #' + (qz.targets[0] + 1) + ' or #' + (qz.targets[1] + 1) + ' above');
      }
      render();
    },
    tgshield: function () {
      LV.shieldExpanded = !LV.shieldExpanded;
      if (LV.advOpen) LV.advOpen.shield_adv = LV.shieldExpanded;
      render();
    },
    toggle_adv: function (el) {
      var id = el.getAttribute('data-id');
      if (!id) return;
      LV.advOpen[id] = !LV.advOpen[id];
      if (id === 'shield_adv') LV.shieldExpanded = !!LV.advOpen[id];
      render();
    },
    reset_search: function () {
      LV.searchQ = '';
      LV.searchFilter = 'all';
      render();
      setTimeout(function () {
        var inp = document.getElementById('glob-search');
        if (inp) inp.focus();
      }, 20);
    },
    open_cmd_palette: function () {
      LV.cmdOpen = true;
      LV.cmdQ = '';
      LV.cmdIdx = 0;
      render();
      setTimeout(function () {
        var inp = document.getElementById('cmd-input');
        if (inp) inp.focus();
      }, 20);
    },
    close_cmd_palette: function () {
      LV.cmdOpen = false;
      if (LV.route === 'cmd-palette') go('chats', 'pop');
      else render();
    },
    go_chats: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('chats', 'pop');
    },
    go_updates: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('updates', 'tab');
    },
    go_shield: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('shield', 'tab');
    },
    go_calls: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('calls', 'tab');
    },
    go_settings: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('settings', 'tab');
    },
    new_chat_prompt: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('add-contact', 'push');
    },
    open_qr: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('qr', 'push');
    },
    open_stealth: function () {
      LV.cmdOpen = false;
      LV.wmodal = null;
      go('disguise', 'push');
    },
    toggle_theme: function () {
      LV.cmdOpen = false;
      LV.settings.darkMode = !LV.settings.darkMode;
      LV.save();
      applyRootTheme();
      render();
      toast('Theme switched to ' + (LV.settings.darkMode ? 'Dark' : 'Light'));
    },
    open_notif: function () {
      var n = LV.inAppNotif;
      LV.inAppNotif = null;
      clearTimeout(inAppNotifTimer);
      var bEl = document.getElementById('inapp-notif-banner');
      if (bEl) bEl.remove();
      if (n && n.chatId) {
        LV.curChatId = n.chatId;
        LV.wmodal = null;
        JFE.openChat(n.chatId);
        var ch = JFE.chats[n.chatId];
        go(ch && ch.kind === 'group' ? 'chat-group' : 'chat', 'push');
      } else {
        render();
      }
    },
    close_notif: function () {
      LV.inAppNotif = null;
      clearTimeout(inAppNotifTimer);
      var bEl = document.getElementById('inapp-notif-banner');
      if (bEl) bEl.remove();
      render();
    },
    reconnect_saved: function () {
      var exAcc = null;
      try {
        exAcc = JSON.parse(localStorage.getItem('jchatt_saved_account') || localStorage.getItem('jchatt_cache_me') || 'null');
      } catch (e) {}
      if (exAcc) {
        JFE.uid = exAcc.uid;
        JFE.me = exAcc;
        LV.settings.onboarded = true;
        LV.save();
        go('chats', 'tab');
        if (exAcc.email && exAcc.password) {
          JFE.auth.signInWithEmailAndPassword(exAcc.email, exAcc.password).catch(function () {});
        }
      }
    },
    dobioauth: function () {
      tryBiometricUnlock();
    },
    open: function (el) {
      var id = el.getAttribute('data-id');
      var mid = el.getAttribute('data-mid');
      if (!id) return;
      LV.cmdOpen = false;
      LV.wmodal = null;
      LV.curChatId = id;
      LV.chatSearchQ = '';
      LV.replyTo = null;
      JFE.openChat(id);
      var chat = JFE.chats[id];
      go(chat && chat.kind === 'group' ? 'chat-group' : 'chat', 'push');
      if (mid) {
        setTimeout(function () {
          ACT.jumpmsg({ getAttribute: function (k) { return k === 'data-id' ? mid : null; } });
        }, 90);
      }
    },
    wtab: function (el) {
      LV.wtab = el.getAttribute('data-v');
      LV.wmodal = null;
      render();
    },
    wchat: function (el) {
      var id = el.getAttribute('data-id');
      LV.curChatId = id;
      LV.replyTo = null;
      LV.wmodal = null;
      JFE.openChat(id);
      render(true);
    },
    wback: function () {
      LV.curChatId = null;
      JFE.closeActiveChat();
      render();
    },
    winfo: function () {
      LV.winfo = !LV.winfo;
      render();
    },
    wmodal: function (el) {
      var v = el.getAttribute('data-v');
      LV.wmodal = v;
      render();
    },
    wclose: function () {
      LV.wmodal = null;
      render();
    },
    wsettings: function (el) {
      LV.wSettingsPage = el.getAttribute('data-v');
      if (LV.wtab !== 'shield') LV.wtab = 'settings';
      render();
    },
    filt: function (el) {
      LV.filter = el.getAttribute('data-v') || 'all';
      render();
    },
    randhandle: function () {
      LV.draftCreate.handle = JCA.randomHandle();
      LV.draftCreate.error = '';
      render();
    },
    pickmask: function (el) {
      LV.draftCreate.mask = el.getAttribute('data-v');
      render();
    },
    signup: async function () {
      if (LV.draftCreate.busy) return;
      var hEl = document.getElementById('cid-handle');
      var nEl = document.getElementById('cid-name');
      if (hEl) LV.draftCreate.handle = hEl.value;
      if (nEl) LV.draftCreate.name = nEl.value;
      var h = JCA.normalizeHandle(LV.draftCreate.handle);
      if (!h || h.length < 4) {
        LV.draftCreate.error = 'Handle must be at least 3 characters (e.g. @alex.r).';
        LV.fieldErrs.cidHandle = LV.draftCreate.error;
        render();
        var eh = document.getElementById('cid-handle');
        if (eh) eh.focus();
        return;
      }
      var phrase = JCA.generatePhrase();
      LV.draftCreate.busy = true;
      LV.draftCreate.error = '';
      LV.fieldErrs.cidHandle = '';
      render();
      var res = await JFE.createAccount({
        handle: h,
        name: LV.draftCreate.name || h.replace(/^@/, ''),
        phrase: phrase,
        avatar: (LV.draftCreate && LV.draftCreate.avatar) || ''
      });
      LV.draftCreate.busy = false;
      if (res.error) {
        LV.draftCreate.error = res.message || 'Could not create private ID.';
        LV.fieldErrs.cidHandle = LV.draftCreate.error;
        render();
        return;
      }
      LV.settings.phrase = res.phrase;
      LV.save();
      if (LV.pendingInviteToken) {
        await claimPendingInvite();
      }
      go('secure-device', 'push');
    },
    add_new_account: function () {
      LV.draftCreate.handle = '';
      LV.draftCreate.name = '';
      LV.draftCreate.error = '';
      go('create-id', 'push');
    },
    switch_account: async function (el) {
      var targetUid = el.getAttribute('data-uid');
      var allAcc = [];
      try { allAcc = JSON.parse(localStorage.getItem('jchatt_all_accounts') || '[]'); } catch (e) {}
      var found = allAcc.find(function (a) { return a.uid === targetUid; });
      if (found) {
        toast('Switching to ' + (found.name || found.handle) + '...');
        var res = await JFE.restoreAccount(found.handle, found.phrase || found.phraseStr);
        if (res.ok) {
          try {
            if (window.AndroidSync) {
              if (window.AndroidSync.setSyncUser) window.AndroidSync.setSyncUser(res.uid);
              if (window.AndroidSync.setSavedAccount) window.AndroidSync.setSavedAccount(JSON.stringify(found));
            }
          } catch (e) {}
          toast('Switched account: ' + (found.name || found.handle));
          go('chats', 'tab');
        } else {
          toast('Could not switch: ' + (res.message || 'Auth error'));
        }
      }
    },
    rtab: function (el) {
      LV.draftRestore.tab = el.getAttribute('data-v');
      LV.draftRestore.error = '';
      LV.fieldErrs.resHandle = '';
      LV.fieldErrs.resPhrase = '';
      LV.fieldErrs.resCode = '';
      render();
    },
    save_recovery_file: function () {
      var me = JFE.me || {};
      var phrase = me.phrase || (LV.draftCreate && LV.draftCreate.phrase) || '';
      if (!phrase) {
        try {
          var saved = JSON.parse(localStorage.getItem('jchatt_saved_account') || 'null');
          if (saved && saved.phrase) phrase = saved.phrase;
        } catch (e) {}
      }
      if (!me.handle || !phrase) {
        toast('Create or unlock an account first');
        return;
      }
      var data = JSON.stringify({ v: 1, app: 'jchatt', handle: me.handle, phrase: phrase, createdAt: Date.now() }, null, 2);
      var blob = new Blob([data], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'jchatt-recovery-' + String(me.handle).replace(/[^a-z0-9._-]/gi, '') + '.jchatt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      toast('Saved 1-tap .jchatt recovery file!');
    },
    import_recovery_file: function () {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.jchatt,.json,.txt,application/json,text/plain';
      inp.onchange = function () {
        var f = inp.files && inp.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || '{}'));
            if (!parsed.handle || !parsed.phrase) throw new Error('Invalid');
            LV.draftRestore.tab = 'phrase';
            LV.draftRestore.handle = String(parsed.handle);
            LV.draftRestore.phrase = String(parsed.phrase);
            LV.draftRestore.error = '';
            render();
            ACT.dorestore();
          } catch (e) {
            toast('Invalid .jchatt recovery file');
          }
        };
        reader.readAsText(f);
      };
      inp.click();
    },
    dorestore: async function () {
      if (LV.draftRestore.busy) return;
      var r = LV.draftRestore;
      LV.fieldErrs.resHandle = '';
      LV.fieldErrs.resPhrase = '';
      LV.fieldErrs.resCode = '';
      if (r.tab === 'phrase') {
        var rh = document.getElementById('res-handle');
        var rp = document.getElementById('res-phrase');
        if (rh) r.handle = rh.value;
        if (rp) r.phrase = rp.value;
        if (!JCA.normalizeHandle(r.handle) || JCA.normalizeHandle(r.handle).length < 3) {
          LV.fieldErrs.resHandle = 'Enter your registered @private.id.';
          render();
          if (rh) rh.focus();
          return;
        }
        var wc = String(r.phrase || '').trim().split(/\s+/).filter(Boolean).length;
        if (wc < 12) {
          LV.fieldErrs.resPhrase = 'Enter all 12 recovery words separated by spaces (' + wc + '/12 entered).';
          render();
          if (rp) rp.focus();
          return;
        }
      } else {
        var rc = document.getElementById('res-code');
        if (rc) r.code = rc.value;
        if (String(r.code || '').replace(/[^a-zA-Z0-9]/g, '').length < 6) {
          LV.fieldErrs.resCode = 'Enter the 8-character code shown on your primary device.';
          render();
          if (rc) rc.focus();
          return;
        }
      }
      r.busy = true;
      r.error = '';
      render();
      var res = r.tab === 'phrase'
        ? await JFE.restoreAccount(r.handle, r.phrase)
        : await JFE.claimPairingCode(r.code);
      r.busy = false;
      if (res.error) {
        r.error = res.message || 'Sign in failed';
        if (r.tab === 'code') LV.fieldErrs.resCode = r.error;
        else LV.fieldErrs.resPhrase = r.error;
        render();
        return;
      }
      LV.settings.phrase = res.phrase || LV.settings.phrase;
      LV.settings.onboarded = true;
      LV.save();
      if (LV.pendingInviteToken) await claimPendingInvite();
      go('chats', 'push');
      toast('Signed in as ' + (res.profile && res.profile.handle));
    },
    savepins: function () {
      var p1 = document.getElementById('sec-pin');
      var p2 = document.getElementById('sec-dpin');
      var pin = p1 ? p1.value.replace(/\D/g, '').slice(0, 4) : '';
      var dpin = p2 ? p2.value.replace(/\D/g, '').slice(0, 4) : '';
      LV.fieldErrs.secPin = '';
      LV.fieldErrs.secDpin = '';
      if (pin && pin.length !== 4) {
        LV.fieldErrs.secPin = 'Unlock PIN must be exactly 4 digits.';
        render();
        if (p1) p1.focus();
        return;
      }
      if (dpin && dpin.length !== 4) {
        LV.fieldErrs.secDpin = 'Duress PIN must be exactly 4 digits.';
        LV.advOpen.duress_pin = true;
        render();
        if (p2) p2.focus();
        return;
      }
      if (pin && dpin && pin === dpin) {
        LV.fieldErrs.secDpin = 'Duress PIN must differ from your primary Unlock PIN.';
        LV.advOpen.duress_pin = true;
        render();
        if (p2) p2.focus();
        return;
      }
      LV.settings.lockPin = pin;
      LV.settings.duressPin = dpin;
      LV.settings.vaultPin = pin || '2468';
      LV.settings.appLock = !!pin;
      LV.save();
      LV.saveState.savepins = 'done';
      render();
      setTimeout(function () {
        LV.saveState.savepins = '';
        go('recovery-phrase', 'push');
      }, 260);
    },
    copyphrase: function () {
      var text = (LV.settings.phrase || []).join(' ');
      if (navigator.clipboard && text) navigator.clipboard.writeText(text).catch(function () {});
      LV.settings.phraseBackedUp = true;
      LV.save();
      LV.saveState.copyphrase = 'done';
      toast('12-word phrase copied');
      render();
      setTimeout(function () { LV.saveState.copyphrase = ''; if (LV.route === 'recovery-phrase') render(); }, 2200);
    },
    backedup: function () {
      LV.settings.phraseBackedUp = true;
      LV.save();
      if (window.JCSOUND && window.JCSOUND.playSuccess) window.JCSOUND.playSuccess();
      go('permissions', 'push');
    },
    reqnotif: function () {
      if (global.Notification && Notification.requestPermission) {
        Notification.requestPermission().then(function (res) {
          toast('Web Notification: ' + res);
          render();
        }).catch(function () {});
      }
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var LocalNotifs = Plugins && (Plugins.LocalNotifications || (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications));
      if (LocalNotifs && LocalNotifs.requestPermissions) {
        LocalNotifs.requestPermissions().then(function () {
          toast('Device Notification permission updated');
          render();
        }).catch(function () {});
      } else {
        toast('Notification configured');
      }
      initFcmPush(true);
    },
    testnotif: function () {
      if (global.JCSOUND) {
        if (global.JCSOUND.playMsgReceived) global.JCSOUND.playMsgReceived();
        if (global.JCSOUND.sendNotification) global.JCSOUND.sendNotification('JChatt Security', 'Encrypted notifications are active');
      }
      LV.inAppNotif = {
        chatId: LV.curChatId || '',
        senderName: 'JChatt Test Alert',
        preview: LV.settings.notifHidePreview ? 'New encrypted message' : 'End-to-end alerts are working',
        avatar: '',
        ts: Date.now()
      };
      clearTimeout(inAppNotifTimer);
      inAppNotifTimer = setTimeout(function () {
        LV.inAppNotif = null;
        var bEl = document.getElementById('inapp-notif-banner');
        if (bEl) bEl.remove();
      }, 4500);
      render(false);
    },
    reqmedia: function () {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          s.getTracks().forEach(function (t) { t.stop(); });
          toast('Microphone ready');
        }).catch(function () { toast('Permission skipped'); });
      }
    },
    enterapp: function () {
      LV.settings.onboarded = true;
      LV.save();
      if (window.JCSOUND && window.JCSOUND.playSuccess) window.JCSOUND.playSuccess();
      go('chats', 'push');
    },
    lookupid: async function () {
      var inp = document.getElementById('add-handle');
      if (inp) LV.draftAdd.handle = inp.value;
      var q = JCA.normalizeHandle(LV.draftAdd.handle);
      LV.fieldErrs.addHandle = '';
      if (!q || q.length < 3) {
        LV.draftAdd.error = 'Enter a valid @private-id (e.g. @alex.r)';
        LV.fieldErrs.addHandle = LV.draftAdd.error;
        LV.draftAdd.result = null;
        render();
        if (inp) inp.focus();
        return;
      }
      LV.draftAdd.searching = true;
      LV.draftAdd.error = '';
      render();
      try {
        var peer = await JFE.lookupHandle(q);
        LV.draftAdd.searching = false;
        if (!peer) {
          LV.draftAdd.result = null;
          LV.draftAdd.error = 'No user registered at ' + q;
        } else if (peer.uid === JFE.uid) {
          LV.draftAdd.result = null;
          LV.draftAdd.error = 'That is your own handle';
        } else {
          LV.draftAdd.result = peer;
        }
      } catch (err) {
        LV.draftAdd.searching = false;
        LV.draftAdd.error = err.message || 'Lookup failed';
      }
      LV.fieldErrs.addHandle = LV.draftAdd.error || '';
      render();
    },
    addandchat: async function () {
      var peer = LV.draftAdd.result;
      if (!peer) return;
      var chatId = await JFE.startDmWith(peer);
      LV.draftAdd = { handle: '', result: null, error: '', searching: false };
      LV.curChatId = chatId;
      LV.wmodal = null;
      JFE.openChat(chatId);
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'push');
    },
    lookupandchat: async function (el) {
      var h = el.getAttribute('data-h');
      var peer = await JFE.lookupHandle(h);
      if (!peer || peer.uid === JFE.uid) { toast('Contact unavailable'); return; }
      var chatId = await JFE.startDmWith(peer);
      LV.curChatId = chatId;
      LV.wmodal = null;
      JFE.openChat(chatId);
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'push');
    },
    startchat: async function (el) {
      var uid = el.getAttribute('data-uid');
      var existing = JCS.knownContacts().find(function (c) { return c.uid === uid; });
      if (!existing) return;
      LV.curChatId = existing.chatId;
      LV.wmodal = null;
      JFE.openChat(existing.chatId);
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'push');
    },
    gsel: function (el) {
      var uid = el.getAttribute('data-uid');
      if (LV.draftGroup.picked[uid]) delete LV.draftGroup.picked[uid];
      else LV.draftGroup.picked[uid] = true;
      render();
    },
    gcreate: async function () {
      var inp = document.getElementById('grp-name');
      if (inp) LV.draftGroup.name = inp.value;
      LV.fieldErrs.grpName = '';
      if (!LV.draftGroup.name.trim()) {
        LV.fieldErrs.grpName = 'Enter a group name before creating.';
        render();
        if (inp) inp.focus();
        return;
      }
      var contacts = JCS.knownContacts().filter(function (c) { return !!LV.draftGroup.picked[c.uid]; });
      var chatId = await JFE.createGroup(LV.draftGroup.name.trim(), contacts);
      LV.draftGroup = { name: '', picked: {} };
      LV.curChatId = chatId;
      LV.wmodal = null;
      JFE.openChat(chatId);
      if (isDesktopShellRoute()) render(true);
      else go('chat-group', 'push');
    },
    openweb: function () {
      try { global.history.pushState(null, '', '/web'); } catch (e) {}
      if (LV.settings.onboarded && JFE.uid) {
        go('chats', 'push');
      } else {
        go('welcome-1', 'push');
      }
    },
    gohome: function () {
      try { global.history.pushState(null, '', '/'); } catch (e) {}
      go('landing', 'pop');
    },
    openlegal: function (el) {
      var doc = (el && el.getAttribute('data-v')) || 'privacy';
      LV.legalModal = doc;
      var routeMap = {
        terms: 'terms-of-service',
        security: 'security-whitepaper',
        canary: 'warrant-canary',
        privacy: 'privacy-policy'
      };
      var targetRoute = routeMap[doc] || 'privacy-policy';
      go(targetRoute, 'push');
    },
    closelegal: function () {
      LV.legalModal = null;
      if (LV.route === 'privacy-policy' || LV.route === 'terms-of-service' || LV.route === 'security-whitepaper' || LV.route === 'warrant-canary') {
        go('landing', 'pop');
      } else {
        render();
      }
    },
    dlapk: function () {
      toast('Downloading JChatt Android APK (v2.0)...');
    },
    send: async function () {
      var inp = document.getElementById('chat-input');
      var txt = (inp ? inp.value : global.JCHATT_DRAFT || '').trim();
      if (!txt) {
        if (isDesktopShellRoute()) { LV.wmodal = 'voice-record'; render(); }
        else go('voice-record', 'push');
        return;
      }
      if (!LV.curChatId) return;
      if (inp) inp.value = '';
      global.JCHATT_DRAFT = '';
  var DRAFT_KEY = 'jc_form_drafts_v1';
  var _appKodaPuppet = null;
  var _appKodaEl = null;

  function saveFormDrafts() {
    try {
      var payload = {
        chat: global.JCHATT_DRAFT || '',
        createHandle: (LV.draftCreate && LV.draftCreate.handle) || '',
        createName: (LV.draftCreate && LV.draftCreate.name) || '',
        addHandle: (LV.draftAdd && LV.draftAdd.handle) || '',
        groupName: (LV.draftGroup && LV.draftGroup.name) || '',
        restoreHandle: (LV.draftRestore && LV.draftRestore.handle) || '',
        statusText: (LV.draftStatus && LV.draftStatus.text) || '',
        pollQ: (LV.draftPoll && LV.draftPoll.q) || '',
        pollOpts: (LV.draftPoll && Array.isArray(LV.draftPoll.opts)) ? LV.draftPoll.opts : []
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function restoreFormDrafts() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      if (d.chat) global.JCHATT_DRAFT = String(d.chat);
      if (d.createHandle && LV.draftCreate) LV.draftCreate.handle = String(d.createHandle);
      if (d.createName && LV.draftCreate) LV.draftCreate.name = String(d.createName);
      if (d.addHandle && LV.draftAdd) LV.draftAdd.handle = String(d.addHandle);
      if (d.groupName && LV.draftGroup) LV.draftGroup.name = String(d.groupName);
      if (d.restoreHandle && LV.draftRestore) LV.draftRestore.handle = String(d.restoreHandle);
      if (d.statusText && LV.draftStatus) LV.draftStatus.text = String(d.statusText);
      if (d.pollQ && LV.draftPoll) LV.draftPoll.q = String(d.pollQ);
      if (Array.isArray(d.pollOpts) && d.pollOpts.length && LV.draftPoll) LV.draftPoll.opts = d.pollOpts.map(String);
    } catch (e) {}
  }
  restoreFormDrafts();
      var sBtn = document.getElementById('send-btn');
      if (sBtn) { sBtn.classList.remove('lime'); sBtn.innerHTML = I('mic', 20); }
      var replyPayload = LV.replyTo ? {
        id: LV.replyTo.id,
        text: LV.replyTo.text || '',
        from: LV.replyTo.from || '',
        fromName: LV.replyTo.fromName || (LV.replyTo.from === JFE.uid ? ((JFE.me && (JFE.me.name || JFE.me.handle)) || 'You') : 'Contact'),
        kind: LV.replyTo.kind || 'text'
      } : null;
      LV.replyTo = null;
      if (global.JCSOUND) global.JCSOUND.playMsgSent();
      try {
        await JFE.sendMessage(LV.curChatId, { kind: 'text', text: txt, replyTo: replyPayload });
      } catch (e) { toast(e.message || 'Send failed'); }
      render(true);
    },
    cancelreply: function () { LV.replyTo = null; render(); },
    openattach: function () {
      if (isDesktopShellRoute()) { LV.wmodal = 'attach-sheet'; render(); }
      else go('attach-sheet', '');
    },
    opentimer: function () {
      if (isDesktopShellRoute()) { LV.wmodal = 'timer-sheet'; render(); }
      else go('timer-sheet', '');
    },
    openstickers: function () {
      if (isDesktopShellRoute()) { LV.wmodal = 'stickers'; render(); }
      else go('stickers', '');
    },
    openpoll: function () {
      if (isDesktopShellRoute()) { LV.wmodal = 'poll-create'; render(); }
      else go('poll-create', '');
    },
    aisum: function () {
      LV.wmodal = 'ai-summary';
      render();
    },
    settimer: function (el) {
      var v = el.getAttribute('data-v') || 'off';
      if (JFE.chats && JFE.chats[LV.curChatId]) JFE.chats[LV.curChatId].timer = v;
      LV.wmodal = null;
      toast('Disappearing timer: ' + v);
      if (isDesktopShellRoute()) render();
      else go('chat', '');
      JFE.updateChatMeta(LV.curChatId, { timer: v }).catch(function () {});
    },
    sendsticker: async function (el) {
      var url = el.getAttribute('data-url');
      if (!url || !LV.curChatId) return;
      LV.wmodal = null;
      await JFE.sendMessage(LV.curChatId, { kind: 'sticker', stickerUrl: url });
      if (isDesktopShellRoute()) render(true);
      else go('chat', '');
    },
    sendpoll: async function () {
      var qEl = document.getElementById('poll-q');
      if (qEl) LV.draftPoll.q = qEl.value;
      LV.fieldErrs.pollQ = '';
      LV.fieldErrs.pollOpts = '';
      var opts = [];
      document.querySelectorAll('.poll-opt').forEach(function (el) {
        if (el.value.trim()) opts.push(el.value.trim());
      });
      if (!LV.draftPoll.q.trim()) {
        LV.fieldErrs.pollQ = 'Enter a question for this poll.';
        render();
        if (qEl) qEl.focus();
        return;
      }
      if (opts.length < 2) {
        LV.fieldErrs.pollOpts = 'Add at least 2 answer choices.';
        render();
        return;
      }
      await JFE.sendMessage(LV.curChatId, { kind: 'poll', poll: { q: LV.draftPoll.q.trim(), opts: opts, votes: {} } });
      LV.draftPoll = { q: '', opts: ['', '', ''] };
      LV.wmodal = null;
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'pop');
    },
    vote: async function (el) {
      var mid = el.getAttribute('data-mid');
      var idx = parseInt(el.getAttribute('data-v'), 10);
      await JFE.votePoll(LV.curChatId, mid, idx);
    },
    pickphoto: function () {
      viewOncePending = false;
      photoTargetMode = 'chat';
      var fi = document.getElementById('file-photo');
      if (fi) { fi.value = ''; fi.click(); }
    },
    pickviewonce: function () {
      viewOncePending = true;
      photoTargetMode = 'chat';
      var fi = document.getElementById('file-photo');
      if (fi) { fi.value = ''; fi.click(); }
    },
    pickstphoto: function () {
      photoTargetMode = 'status';
      var fi = document.getElementById('file-photo');
      if (fi) { fi.value = ''; fi.click(); }
    },
    openphoto: function (el) {
      var id = el.getAttribute('data-id');
      var msg = (JFE.messagesByChat[LV.curChatId] || {})[id];
      if (!msg) return;
      LV.viewingPhoto = msg;
      if (msg.viewOnce && msg.from !== JFE.uid) JFE.markViewOnceOpened(LV.curChatId, id);
      if (isDesktopShellRoute()) { LV.wmodal = 'photo-view'; render(); }
      else go('photo-view', 'push');
    },
    dlphoto: function () {
      var m = LV.viewingPhoto || {};
      if (!m.imgData || m.viewOnce) { toast('Cannot save this photo'); return; }
      var a = document.createElement('a');
      a.href = m.imgData;
      a.download = 'jchatt-photo-' + (m.ts || Date.now()) + '.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('Photo saved');
    },
    dlphoto_msg: function () {
      var msg = ((JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId]) || {};
      if (!msg.imgData || msg.viewOnce) { toast('Cannot save this photo'); return; }
      LV.viewingPhoto = msg;
      ACT.dlphoto();
    },
    mfwd_photo: function () {
      var m = LV.viewingPhoto || {};
      if (!m.id) return;
      LV.selMsgId = m.id;
      LV.wmodal = null;
      if (isDesktopShellRoute()) { LV.wmodal = 'forward-picker'; render(); }
      else go('forward-picker', 'push');
    },
    minfo_photo: function () {
      var m = LV.viewingPhoto || {};
      if (!m.id) return;
      LV.selMsgId = m.id;
      if (isDesktopShellRoute()) { LV.wmodal = 'message-info'; render(); }
      else go('message-info', 'push');
    },
    sendloc: async function () {
      LV.wmodal = null;
      await JFE.sendMessage(LV.curChatId, { kind: 'loc', loc: { label: 'Shared Pin', approx: 'Approximate (+/- 500m privacy fuzzy)' } });
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'pop');
    },
    sendcontact: async function (el) {
      var uid = el && el.getAttribute ? el.getAttribute('data-uid') : '';
      if (!uid || !LV.curChatId) return;
      var contact = JCS.knownContacts().find(function (c) { return c.uid === uid; });
      if (!contact) return;
      LV.wmodal = null;
      await JFE.sendMessage(LV.curChatId, {
        kind: 'contact',
        contact: { uid: contact.uid, name: contact.name, handle: contact.handle, avatar: contact.avatar || '' }
      });
      toast('Contact card sent');
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'pop');
    },
    pickdoc: function () {
      var fd = document.getElementById('file-doc');
      if (fd) { fd.value = ''; fd.click(); }
    },
    opendoc: function (el) {
      var id = el.getAttribute('data-id');
      var msg = (JFE.messagesByChat[LV.curChatId] || {})[id];
      if (!msg || !msg.doc) return;
      LV.viewingDoc = Object.assign({}, msg.doc, { msgId: id, ts: msg.ts, fromName: msg.fromName });
      if (isDesktopShellRoute()) { LV.wmodal = 'doc-viewer'; render(); }
      else go('doc-viewer', 'push');
    },
    downloaddoc: function (el) {
      var doc = LV.viewingDoc;
      var msgId = el && el.getAttribute ? el.getAttribute('data-id') : '';
      if (msgId && LV.curChatId) {
        var m = (JFE.messagesByChat[LV.curChatId] || {})[msgId];
        if (m && m.doc) doc = m.doc;
      }
      if (!doc || !doc.data) {
        toast('Document payload not ready');
        return;
      }
      var fileName = doc.name || 'document';
      var objUrl = null;
      try {
        var raw = String(doc.data);
        var blob;
        if (raw.indexOf('data:') === 0) {
          var comma = raw.indexOf(',');
          var header = raw.slice(5, comma);
          var mime = (header.split(';')[0] || doc.mime || 'application/octet-stream').trim();
          var b64 = raw.slice(comma + 1);
          var binStr = atob(b64);
          var bytes = new Uint8Array(binStr.length);
          for (var i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
          blob = new Blob([bytes], { type: mime });
        } else {
          blob = new Blob([raw], { type: doc.mime || 'application/octet-stream' });
        }
        objUrl = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = objUrl;
        a.download = fileName;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(objUrl); } catch (e) {} }, 1500);
        toast('Downloading ' + fileName);
      } catch (err) {
        try {
          var a2 = document.createElement('a');
          a2.href = doc.data;
          a2.download = fileName;
          a2.style.display = 'none';
          document.body.appendChild(a2);
          a2.click();
          a2.remove();
          toast('Downloading ' + fileName);
        } catch (e2) {
          toast('Download failed');
        }
      }
    },
    voicestart: async function () {
      if (LV.voiceRecording) return;
      LV.voiceRecording = true;
      LV.voiceSeconds = 0;
      LV.voiceLiveWaveform = new Array(16).fill(18);
      voiceChunks = [];
      voiceWaveSamples = [];
      voiceMicFallback = false;
      mediaRec = null;
      if (global.JCSOUND && global.JCSOUND.playVoiceStart) global.JCSOUND.playVoiceStart();

      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
          voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          var recMime = '';
          if (MediaRecorder.isTypeSupported) {
            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) recMime = 'audio/webm;codecs=opus';
            else if (MediaRecorder.isTypeSupported('audio/mp4')) recMime = 'audio/mp4';
            else if (MediaRecorder.isTypeSupported('audio/webm')) recMime = 'audio/webm';
          }
          mediaRec = recMime ? new MediaRecorder(voiceStream, { mimeType: recMime }) : new MediaRecorder(voiceStream);
          mediaRec.ondataavailable = function (ev) { if (ev.data && ev.data.size) voiceChunks.push(ev.data); };
          mediaRec.start(200);

          try {
            var AC = global.AudioContext || global.webkitAudioContext;
            if (AC) {
              voiceAudioCtx = new AC();
              var srcNode = voiceAudioCtx.createMediaStreamSource(voiceStream);
              voiceAnalyser = voiceAudioCtx.createAnalyser();
              voiceAnalyser.fftSize = 64;
              srcNode.connect(voiceAnalyser);
            }
          } catch (ae) { voiceAnalyser = null; }
        } else {
          voiceMicFallback = true;
        }
      } catch (e) {
        mediaRec = null;
        voiceMicFallback = true;
      }

      if (voiceMicFallback) {
        toast('Microphone unavailable — using synthesized audio fallback');
      }

      clearInterval(voiceSampleTimer);
      var freqData = voiceAnalyser ? new Uint8Array(voiceAnalyser.frequencyBinCount) : null;
      voiceSampleTimer = setInterval(function () {
        if (!LV.voiceRecording) return;
        var level = 22;
        if (voiceAnalyser && freqData) {
          voiceAnalyser.getByteFrequencyData(freqData);
          var sum = 0;
          for (var i = 0; i < freqData.length; i++) sum += freqData[i];
          var avg = freqData.length ? (sum / freqData.length) : 0;
          level = Math.max(10, Math.min(100, Math.round((avg / 180) * 90 + 10)));
        } else {
          var step = voiceWaveSamples.length;
          level = Math.max(10, Math.min(100, Math.round(28 + Math.abs(Math.sin(step * 0.65)) * 55)));
        }
        voiceWaveSamples.push(level);
        if (voiceWaveSamples.length > 240) voiceWaveSamples.shift();
        LV.voiceLiveWaveform = buildWaveformFromSamples(voiceWaveSamples);
        var liveWrap = document.getElementById('voice-live-wave');
        if (liveWrap) {
          var bars = liveWrap.querySelectorAll('i, .v-wave');
          bars.forEach(function (b, idx) {
            var hVal = LV.voiceLiveWaveform[idx % LV.voiceLiveWaveform.length] || 20;
            b.style.height = Math.max(4, Math.round(hVal * 0.28)) + 'px';
          });
        }
      }, 100);

      clearInterval(voiceTimer);
      voiceTimer = setInterval(function () {
        LV.voiceSeconds++;
        var el = document.getElementById('voice-timer-display');
        if (el) {
          var m = Math.floor(LV.voiceSeconds / 60);
          var sc = LV.voiceSeconds % 60;
          el.textContent = (m < 10 ? '0' : '') + m + ':' + (sc < 10 ? '0' : '') + sc;
        }
      }, 1000);
      render();
    },
    voicecancel: function () {
      LV.voiceRecording = false;
      LV.voiceSeconds = 0;
      clearInterval(voiceTimer);
      clearInterval(voiceSampleTimer);
      if (mediaRec && mediaRec.state !== 'inactive') {
        try { mediaRec.onstop = null; mediaRec.stop(); } catch (e) {}
      }
      if (voiceStream) {
        try { voiceStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        voiceStream = null;
      }
      if (voiceAudioCtx) {
        try { voiceAudioCtx.close(); } catch (e) {}
        voiceAudioCtx = null;
      }
      voiceAnalyser = null;
      mediaRec = null;
      voiceChunks = [];
      LV.wmodal = null;
      if (isDesktopShellRoute()) render();
      else go('chat', 'pop');
    },
    voicestopsend: function () {
      if (!LV.voiceRecording) return;
      LV.voiceRecording = false;
      clearInterval(voiceTimer);
      clearInterval(voiceSampleTimer);
      var sec = Math.max(1, LV.voiceSeconds);
      LV.voiceSeconds = 0;
      var waveform = buildWaveformFromSamples(voiceWaveSamples);
      if (global.JCSOUND && global.JCSOUND.playVoiceStop) global.JCSOUND.playVoiceStop();

      if (voiceAudioCtx) {
        try { voiceAudioCtx.close(); } catch (e) {}
        voiceAudioCtx = null;
      }
      voiceAnalyser = null;

      function finishSend(audioData, audioMime) {
        if (voiceStream) {
          try { voiceStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          voiceStream = null;
        }
        JFE.sendMessage(LV.curChatId, {
          kind: 'voice',
          audioData: audioData || '',
          audioSec: sec,
          waveform: waveform,
          audioMime: audioMime || 'audio/wav'
        });
        LV.wmodal = null;
        if (isDesktopShellRoute()) render(true);
        else go('chat', 'pop');
      }

      if (mediaRec && mediaRec.state !== 'inactive') {
        var recRef = mediaRec;
        var recMime = recRef.mimeType || 'audio/webm;codecs=opus';
        recRef.onstop = function () {
          var blob = new Blob(voiceChunks, { type: recMime });
          var fr = new FileReader();
          fr.onloadend = function () {
            var res = fr.result;
            if (res && String(res).indexOf('data:') === 0) finishSend(res, recMime);
            else finishSend(buildSynthesizedWavDataUri(sec), 'audio/wav');
          };
          fr.readAsDataURL(blob);
          mediaRec = null;
        };
        try { recRef.stop(); } catch (e) { finishSend(buildSynthesizedWavDataUri(sec), 'audio/wav'); }
      } else {
        finishSend(buildSynthesizedWavDataUri(sec), 'audio/wav');
      }
    },
    playvoice: function (el) {
      var id = el.getAttribute('data-id');
      var msg = (JFE.messagesByChat[LV.curChatId] || {})[id];
      if (!msg) return;

      function syncVoiceDom(targetId, playing, prog) {
        document.querySelectorAll('.vb[data-id]').forEach(function (vb) {
          if (vb.getAttribute('data-id') !== targetId) return;
          vb.classList.toggle('playing', !!playing);
          var pl = vb.querySelector('.pl');
          if (pl) pl.innerHTML = I(playing ? 'pause' : 'play', 14);
          var bars = vb.querySelectorAll('i, .vb-bar');
          var p = Math.max(0, Math.min(1, prog || 0));
          var active = !!playing && p > 0;
          var activeIdx = active ? Math.min(bars.length - 1, Math.max(0, Math.ceil(p * bars.length) - 1)) : -1;
          bars.forEach(function (b, i) {
            b.classList.toggle('played', active && i <= activeIdx);
            b.classList.toggle('on', active && i <= activeIdx);
          });
        });
      }

      if (LV.playingVoiceId === id && audioPlayer) {
        if (!audioPlayer.paused) {
          audioPlayer.pause();
          LV.playingVoiceId = null;
          syncVoiceDom(id, false, LV.voicePlayProgress || 0);
          return;
        }
      }

      if (audioPlayer) {
        var prevId = LV.playingVoiceId;
        try { audioPlayer.pause(); } catch (e) {}
        if (prevId) syncVoiceDom(prevId, false, 0);
      }

      var audioSrc = msg.audioData || buildSynthesizedWavDataUri(msg.audioSec || 2);
      audioPlayer = new Audio(audioSrc);
      LV.playingVoiceId = id;
      LV.voicePlayProgress = 0;
      syncVoiceDom(id, true, 0);

      audioPlayer.ontimeupdate = function () {
        if (!audioPlayer || audioPlayer.paused || LV.playingVoiceId !== id) return;
        if (!audioPlayer.duration || !isFinite(audioPlayer.duration)) return;
        LV.voicePlayProgress = Math.min(1, Math.max(0, audioPlayer.currentTime / audioPlayer.duration));
        syncVoiceDom(id, true, LV.voicePlayProgress);
      };
      audioPlayer.onended = function () {
        if (LV.playingVoiceId !== id) return;
        LV.playingVoiceId = null;
        LV.voicePlayProgress = 0;
        syncVoiceDom(id, false, 0);
      };
      audioPlayer.play().catch(function () {
        LV.playingVoiceId = null;
        syncVoiceDom(id, false, 0);
        toast('Voice message (' + (msg.audioSec || 2) + 's)');
      });
    },
    voicescrub: function (el, ev) {
      var vb = el.closest ? el.closest('.vb') : el;
      var id = el.getAttribute('data-id') || (vb && vb.getAttribute('data-id'));
      if (!id) return;
      var msg = (JFE.messagesByChat[LV.curChatId] || {})[id];
      if (!msg) return;
      var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      var ratio = 0;
      if (rect && rect.width > 0 && ev && typeof ev.clientX === 'number') {
        ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      }
      if (!audioPlayer || LV.playingVoiceId !== id) {
        ACT.playvoice(vb || el);
      }
      if (audioPlayer) {
        var applySeek = function () {
          if (audioPlayer && audioPlayer.duration && isFinite(audioPlayer.duration)) {
            audioPlayer.currentTime = ratio * audioPlayer.duration;
            LV.voicePlayProgress = ratio;
          }
        };
        if (audioPlayer.readyState >= 1) applySeek();
        else audioPlayer.addEventListener('loadedmetadata', applySeek, { once: true });
      }
    },
    quickreact: async function (el) {
      var mid = el.getAttribute('data-mid') || el.getAttribute('data-id') || LV.selMsgId;
      var em = el.getAttribute('data-v');
      if (!LV.curChatId || !mid || !em) return;
      if (global.JCSOUND) {
        if (global.JCSOUND.playReaction) global.JCSOUND.playReaction();
        else if (global.JCSOUND.playTap) global.JCSOUND.playTap('selection');
      }
      await JFE.toggleReaction(LV.curChatId, mid, em);
      render(false);
    },
    jumpmsg: function (el) {
      var targetId = el.getAttribute('data-id');
      var targetCid = el.getAttribute('data-cid');
      if (targetCid && targetCid !== LV.curChatId) {
        LV.curChatId = targetCid;
        LV.wmodal = null;
        JFE.openChat(targetCid);
        var ch = JFE.chats[targetCid];
        go(ch && ch.kind === 'group' ? 'chat-group' : 'chat', 'push');
        setTimeout(function () { ACT.jumpmsg({ getAttribute: function (k) { return k === 'data-id' ? targetId : null; } }); }, 90);
        return;
      }
      if (!targetId) return;
      if (isDesktopShellRoute() && LV.wmodal === 'chat-search') {
        LV.wmodal = null;
        render(false);
      }
      var targetEl = null;
      document.querySelectorAll('[data-msg-id]').forEach(function (node) {
        if (node.getAttribute('data-msg-id') === targetId) targetEl = node;
      });
      if (!targetEl) {
        toast('Message outside current view');
        return;
      }
      try { targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { targetEl.scrollIntoView(); }
      targetEl.classList.remove('msg-flash');
      void targetEl.offsetWidth;
      targetEl.classList.add('msg-flash');
      setTimeout(function () { if (targetEl) targetEl.classList.remove('msg-flash'); }, 1700);
    },
    msel: function (el) {
      LV.selMsgId = el.getAttribute('data-id');
      if (isDesktopShellRoute()) { LV.wmodal = 'msg-actions'; render(); }
      else go('msg-actions', 'push');
    },
    react: async function (el) {
      var em = el.getAttribute('data-v');
      if (global.JCSOUND && global.JCSOUND.playReaction) global.JCSOUND.playReaction();
      await JFE.toggleReaction(LV.curChatId, LV.selMsgId, em);
      LV.wmodal = null;
      if (isDesktopShellRoute()) render();
      else go('chat', 'pop');
    },
    mreply: function () {
      var m = (JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId];
      if (m) LV.replyTo = m;
      LV.wmodal = null;
      if (isDesktopShellRoute()) render();
      else go('chat', 'pop');
    },
    mfwd: function () {
      if (isDesktopShellRoute()) { LV.wmodal = 'forward-picker'; render(); }
      else go('forward-picker', 'push');
    },
    fwdto: async function (el) {
      var destId = el.getAttribute('data-id');
      var m = (JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId];
      if (!m || !destId) return;
      var fwdPayload = {
        kind: m.kind || 'text',
        text: m.text || ''
      };
      if (m.imgData) fwdPayload.imgData = m.imgData;
      if (m.stickerUrl) fwdPayload.stickerUrl = m.stickerUrl;
      if (m.audioData) fwdPayload.audioData = m.audioData;
      if (m.audioSec) fwdPayload.audioSec = m.audioSec;
      if (m.waveform) fwdPayload.waveform = m.waveform;
      if (m.audioMime) fwdPayload.audioMime = m.audioMime;
      if (m.doc) fwdPayload.doc = m.doc;
      if (m.poll) fwdPayload.poll = { q: m.poll.q, opts: (m.poll.opts || []).slice(), votes: {} };
      if (m.loc) fwdPayload.loc = m.loc;
      if (m.contact) fwdPayload.contact = m.contact;
      await JFE.sendMessage(destId, fwdPayload);
      LV.curChatId = destId;
      LV.wmodal = null;
      JFE.openChat(destId);
      toast('Forwarded');
      if (isDesktopShellRoute()) render(true);
      else go('chat', 'push');
    },
    mstar: function () {
      var id = LV.selMsgId;
      if (LV.settings.starredIds[id]) delete LV.settings.starredIds[id];
      else LV.settings.starredIds[id] = true;
      LV.save();
      LV.wmodal = null;
      toast(LV.settings.starredIds[id] ? 'Starred' : 'Unstarred');
      if (isDesktopShellRoute()) render();
      else go('chat', 'pop');
    },
    mcopy: function () {
      var m = (JFE.messagesByChat[LV.curChatId] || {})[LV.selMsgId];
      if (m && m.text && navigator.clipboard) navigator.clipboard.writeText(m.text).catch(function () {});
      LV.wmodal = null;
      toast('Copied');
      if (isDesktopShellRoute()) render();
      else go('chat', 'pop');
    },
    confirm_mdel: function (el) {
      LV.pendingDelForAll = el && el.getAttribute && el.getAttribute('data-all') === '1';
      if (isDesktopShellRoute()) { LV.wmodal = 'delete-msg-confirm'; render(); }
      else go('delete-msg-confirm', 'push');
    },
    mdel_exec: async function (el) {
      var forAll = el && el.hasAttribute && el.hasAttribute('data-all')
        ? el.getAttribute('data-all') === '1'
        : !!LV.pendingDelForAll;
      await JFE.deleteMessage(LV.curChatId, LV.selMsgId, forAll);
      LV.pendingDelForAll = false;
      LV.wmodal = null;
      toast(forAll ? 'Deleted for everyone' : 'Deleted on this device');
      if (isDesktopShellRoute()) render();
      else go('chat', 'pop');
    },
    mdel: async function (el) {
      var confirmed = (el && el.getAttribute && el.getAttribute('data-confirmed') === '1')
        || LV.route === 'delete-msg-confirm'
        || LV.wmodal === 'delete-msg-confirm';
      if (!confirmed) {
        ACT.confirm_mdel(el);
        return;
      }
      await ACT.mdel_exec(el);
    },
    pinchat: async function () {
      var c = JFE.chats[LV.curChatId];
      if (!c) return;
      await JFE.updateChatMeta(c.id, { pinned: !c.pinned });
      toast(c.pinned ? 'Unpinned' : 'Pinned to top');
      render();
    },
    archchat: async function () {
      var c = JFE.chats[LV.curChatId];
      if (!c) return;
      await JFE.updateChatMeta(c.id, { archived: !c.archived });
      toast(c.archived ? 'Restored to inbox' : 'Archived');
      if (!c.archived && !isDesktopShellRoute()) go('chats', 'pop');
      else render();
    },
    unarch: async function (el) {
      var id = el.getAttribute('data-id');
      await JFE.updateChatMeta(id, { archived: false });
      render();
    },
    mute: async function (el) {
      var v = el.getAttribute('data-v') === '1';
      await JFE.updateChatMeta(LV.curChatId, { muted: v });
      toast(v ? 'Muted' : 'Unmuted');
      if (!isDesktopShellRoute()) go('chat-info', 'pop');
      else render();
    },
    lockchat: function () {
      var id = LV.curChatId;
      if (LV.settings.vaultChatIds[id]) delete LV.settings.vaultChatIds[id];
      else LV.settings.vaultChatIds[id] = true;
      LV.save();
      toast(LV.settings.vaultChatIds[id] ? 'Moved to Hidden Vault' : 'Removed from Vault');
      render();
    },
    blockchat: async function () {
      var c = JFE.chats[LV.curChatId];
      if (!c || !c.peerUid) return;
      var cur = !!JFE.blocked[c.peerUid];
      await JFE.setBlocked(c.peerUid, !cur);
      toast(cur ? 'Contact unblocked' : 'Contact blocked');
      if (!isDesktopShellRoute()) go('chat-info', 'pop');
      else render();
    },
    unblock: async function (el) {
      await JFE.setBlocked(el.getAttribute('data-uid'), false);
      toast('Unblocked');
      render();
    },
    clrchat: async function () {
      await JFE.clearChatMessages(LV.curChatId);
      toast('Thread cleared');
      if (!isDesktopShellRoute()) go('chat', 'pop');
      else render();
    },
    delchat: function () {
      if (isDesktopShellRoute()) {
        LV.wmodal = 'confirm-delete-chat';
        render();
      } else {
        go('delete-chat-sheet', 'push');
      }
    },
    delchat_exec: async function () {
      var chat = JFE.chats[LV.curChatId];
      if (chat && chat.kind === 'group') {
        await JFE.leaveGroup(LV.curChatId);
        toast('Left group');
      } else {
        await JFE.deleteChatForMe(LV.curChatId);
        toast('Conversation deleted');
      }
      LV.curChatId = null;
      LV.wmodal = null;
      if (isDesktopShellRoute()) render();
      else go('chats', 'pop');
    },
    grpadd: async function (el) {
      if (!LV.curChatId) return;
      LV.fieldErrs.grpAdd = '';
      var uid = el && el.getAttribute ? el.getAttribute('data-uid') : '';
      var member = null;
      if (uid) {
        member = JCS.knownContacts().find(function (c) { return c.uid === uid; });
      } else {
        var inp = document.getElementById('grp-add-handle');
        var raw = inp ? inp.value.trim() : '';
        if (!raw) {
          LV.fieldErrs.grpAdd = 'Enter a @private-id to add.';
          render();
          if (inp) inp.focus();
          return;
        }
        LV.draftGroupAdd = { handle: raw, error: '', busy: true };
        render();
        member = await JFE.lookupHandle(raw);
        LV.draftGroupAdd = { handle: member ? '' : raw, error: '', busy: false };
        if (!member) {
          LV.fieldErrs.grpAdd = 'No user registered at ' + raw;
          render();
          return;
        }
      }
      if (!member) return;
      try {
        await JFE.addGroupMember(LV.curChatId, member);
        toast('Added ' + (member.name || member.handle));
        render();
      } catch (e) {
        LV.fieldErrs.grpAdd = e.message || 'Could not add member';
        render();
      }
    },
    addgrpmember: function (el) { return ACT.grpadd(el); },
    grpremove: async function (el) {
      var uid = el && el.getAttribute ? el.getAttribute('data-uid') : '';
      if (!LV.curChatId || !uid) return;
      try {
        await JFE.removeGroupMember(LV.curChatId, uid);
        toast('Member removed');
        render();
      } catch (e) { toast(e.message || 'Could not remove member'); }
    },
    remgrpmember: function (el) { return ACT.grpremove(el); },
    grprename: async function () {
      LV.fieldErrs.grpRename = '';
      var inp = document.getElementById('grp-rename-input') || document.getElementById('grp-info-name');
      var name = inp ? inp.value.trim() : '';
      if (!name) {
        LV.fieldErrs.grpRename = 'Enter a group name.';
        render();
        if (inp) inp.focus();
        return;
      }
      try {
        await JFE.renameGroup(LV.curChatId, name);
        LV.draftGroupRename = '';
        toast('Group renamed');
        render();
      } catch (e) {
        LV.fieldErrs.grpRename = e.message || 'Rename failed';
        render();
      }
    },
    leavegrp: async function () {
      if (!LV.curChatId) return;
      await JFE.leaveGroup(LV.curChatId);
      LV.curChatId = null;
      LV.wmodal = null;
      toast('Left group');
      if (isDesktopShellRoute()) render();
      else go('chats', 'pop');
    },
    leavegroup_exec: function () { return ACT.leavegrp(); },
    stcol: function (el) { LV.draftStatus.bg = el.getAttribute('data-v'); render(); },
    poststatus: async function () {
      var tx = document.getElementById('st-text');
      if (tx) LV.draftStatus.text = tx.value;
      LV.fieldErrs.stText = '';
      if (!LV.draftStatus.text.trim() && !LV.draftStatus.imgData) {
        LV.fieldErrs.stText = 'Write an update or attach a photo first.';
        render();
        if (tx) tx.focus();
        return;
      }
      await JFE.postStatus(LV.draftStatus.text.trim(), LV.draftStatus.bg, LV.draftStatus.imgData);
      LV.draftStatus = { text: '', bg: '#0a2230', imgData: null };
      LV.wmodal = null;
      toast('Status shared');
      if (isDesktopShellRoute()) render();
      else go('updates', 'pop');
    },
    viewst: function (el) {
      var sid = el.getAttribute('data-id');
      LV.viewingStatusId = sid;
      JFE.markStatusViewed(sid);
      if (isDesktopShellRoute()) { LV.wmodal = 'status-view'; render(); }
      else go('status-view', 'push');
    },
    callto: async function (el) {
      var uid = el.getAttribute('data-uid');
      var video = el.getAttribute('data-v') === '1';
      var contact = JCS.knownContacts().find(function (c) { return c.uid === uid; }) || { uid: uid, name: 'Contact' };
      if (global.JCSOUND) global.JCSOUND.playRingback();
      await JFE.startCall(contact, video);
      if (!isDesktopShellRoute()) go(video ? 'call-video' : 'call-voice', 'push');
      else render();
    },
    answercall: async function () {
      if (!JFE.incomingCall) return;
      var video = !!JFE.incomingCall.video;
      if (global.JCSOUND) {
        global.JCSOUND.stopAll();
        global.JCSOUND.playCallConnected();
      }
      await JFE.answerCall(JFE.incomingCall);
      LV.wmodal = null;
      if (!isDesktopShellRoute()) go(video ? 'call-video' : 'call-voice', 'push');
      else render();
    },
    declinecall: async function () {
      if (global.JCSOUND) {
        global.JCSOUND.stopAll();
        global.JCSOUND.playCallEnded();
      }
      if (JFE.incomingCall) await JFE.declineCall(JFE.incomingCall);
      LV.wmodal = null;
      render();
    },
    endcall: async function () {
      if (global.JCSOUND) {
        global.JCSOUND.stopAll();
        global.JCSOUND.playCallEnded();
      }
      var call = JFE.activeCall;
      LV.lastCallSummary = call ? {
        name: call.peer && (call.peer.name || call.peer.handle),
        durSec: call.connectedAt ? Math.max(1, Math.round((Date.now() - call.connectedAt) / 1000)) : 0
      } : null;
      await JFE.endCall(false);
      if (!isDesktopShellRoute()) go('call-ended', 'push');
      else { toast('Call ended'); render(); }
    },
    callmute: function () { JFE.toggleCallMute(); render(); },
    mkinvite: async function () {
      try {
        var res = await JFE.createInviteLink(true);
        LV.currentInviteUrl = res.url;
        if (navigator.clipboard) navigator.clipboard.writeText(res.url).catch(function () {});
        LV.saveState.mkinvite = 'done';
        toast('One-time invite copied');
        render();
        setTimeout(function () { LV.saveState.mkinvite = ''; if (LV.route === 'invite') render(); }, 2500);
      } catch (e) { toast(e.message || 'Sign in first'); }
    },
    mkqr: function () { ACT.mkinvite(); },
    claiminput: async function () {
      var el = document.getElementById('qr-paste');
      var raw = el ? el.value.trim() : '';
      LV.fieldErrs.qrPaste = '';
      var parsed = parseInviteInput(raw);
      if (!raw || !parsed) {
        LV.fieldErrs.qrPaste = !raw
          ? 'Paste an invite link (?invite=...) or @private-id.'
          : 'Enter a valid ?invite= link, inv_ token, or @private-id.';
        render();
        var errInp = document.getElementById('qr-paste');
        if (errInp) {
          if (raw) errInp.value = raw;
          errInp.focus();
        }
        return;
      }
      if (parsed.type === 'invite') {
        var res = await JFE.claimInvite(parsed.token);
        if (res.ok) {
          LV.fieldErrs.qrPaste = '';
          LV.curChatId = res.chatId;
          LV.wmodal = null;
          JFE.openChat(res.chatId);
          toast('Connected!');
          if (isDesktopShellRoute()) render(true); else go('chat', 'push');
        } else {
          LV.fieldErrs.qrPaste = res.message || 'Invite invalid or expired.';
          render();
          var errInp2 = document.getElementById('qr-paste');
          if (errInp2) { errInp2.value = raw; errInp2.focus(); }
          toast(LV.fieldErrs.qrPaste);
        }
      } else {
        LV.draftAdd.handle = parsed.handle;
        await ACT.lookupid();
        if (LV.draftAdd.result) {
          LV.fieldErrs.qrPaste = '';
          await ACT.addandchat();
        } else {
          LV.fieldErrs.qrPaste = LV.draftAdd.error || 'User not found';
          render();
          var errInp3 = document.getElementById('qr-paste');
          if (errInp3) { errInp3.value = raw; errInp3.focus(); }
          toast(LV.fieldErrs.qrPaste);
        }
      }
    },
    mkpair: async function () {
      try {
        var res = await JFE.createPairingCode(LV.settings.phrase || []);
        LV.activePairCode = res;
        toast('Device code ready');
        render();
      } catch (e) { toast(e.message || 'Need recovery phrase locally'); }
    },
    key: function (el) {
      var mode = el.getAttribute('data-m');
      var v = el.getAttribute('data-v');
      if (v === 'clr') LV.pinBuffer = '';
      else if (v === 'del') LV.pinBuffer = LV.pinBuffer.slice(0, -1);
      else if (LV.pinBuffer.length < 4) LV.pinBuffer += v;
      LV.pinError = '';
      if (LV.pinBuffer.length === 4) {
        var entered = LV.pinBuffer;
        LV.pinBuffer = '';
        if (LV.settings.duressPin && entered === LV.settings.duressPin) {
          LV.duressMode = true;
          LV.locked = false;
          go('duress-decoy', 'push');
          return;
        }
        if (mode === 'vault') {
          if (!LV.settings.vaultPin || entered === LV.settings.vaultPin || entered === LV.settings.lockPin) {
            LV.vaultUnlocked = true;
            go('vault', 'push');
          } else {
            LV.pinError = 'Wrong vault PIN';
            render();
          }
          return;
        }
        if (!LV.settings.lockPin || entered === LV.settings.lockPin) {
          LV.locked = false;
          LV.showPinInstead = false;
          go('chats', 'push');
        } else {
          LV.pinError = 'Incorrect PIN';
          render();
        }
        return;
      }
      render();
    },
    show_pin_pad: function () {
      LV.showPinInstead = true;
      render();
    },
    show_bio_screen: function () {
      LV.showPinInstead = false;
      render();
      tryBiometricUnlock();
    },
    locknow: function () {
      LV.locked = true;
      LV.showPinInstead = false;
      go('lockscreen', 'push');
      if (LV.settings.biometric) setTimeout(tryBiometricUnlock, 350);
    },
    lockvault: function () { LV.vaultUnlocked = false; go('shield', 'pop'); },
    opendecoy: function (el) { LV.activeDecoyId = el.getAttribute('data-id'); render(); },
    closeDecoy: function () { LV.activeDecoyId = null; render(); },
    decoysend: function () {
      var inp = document.getElementById('decoy-in');
      var dc = JCS.DURESS_CHATS.find(function (c) { return c.id === LV.activeDecoyId; });
      if (dc && inp && inp.value.trim()) {
        dc.msgs.push({ from: 'me', text: inp.value.trim(), time: 'Just now' });
        dc.lastText = inp.value.trim();
        inp.value = '';
        render();
      }
    },
    exitduress: function () { LV.duressMode = false; LV.locked = true; LV.showPinInstead = false; go('lockscreen', 'pop'); },
    dsel: function (el) {
      var v = el.getAttribute('data-v');
      LV.settings.disguise = v;
      LV.save();
      try {
        if (window.AndroidSync && window.AndroidSync.setLauncherDisguise) {
          window.AndroidSync.setLauncherDisguise(v);
        }
      } catch (e) {}
      syncDisguiseToNative();
      toast('Disguise set: ' + v);
      render();
    },
    nsel: function (el) {
      var v = el.getAttribute('data-v');
      LV.settings.notifPreset = v;
      LV.save();
      syncDisguiseToNative();
      toast('Notification disguise saved');
      render();
    },
    calc: function (el) {
      var k = el.getAttribute('data-v');
      if (k === 'C') {
        LV.calcDisplay = '0'; LV.calcAcc = null; LV.calcOp = null; LV.calcReset = false;
      } else if (k === '+/-') {
        LV.calcDisplay = String(-(parseFloat(LV.calcDisplay) || 0));
      } else if (k === '%') {
        LV.calcDisplay = String((parseFloat(LV.calcDisplay) || 0) / 100);
      } else if ('+-*/'.indexOf(k) >= 0) {
        LV.calcAcc = parseFloat(LV.calcDisplay) || 0;
        LV.calcOp = k;
        LV.calcReset = true;
      } else if (k === '=') {
        var secretCalc = LV.calcDisplay.trim();
        if (secretCalc === '314159' || secretCalc === '777' || secretCalc === '1337' || secretCalc === (LV.settings.appLockPin || '')) {
          LV.calcDisplay = '0';
          toast('Disguise Morphed · Welcome to JChatt');
          go('chats', 'push');
          return;
        }
        var cur = parseFloat(LV.calcDisplay) || 0;
        if (LV.calcOp && LV.calcAcc !== null) {
          if (LV.calcOp === '+') cur = LV.calcAcc + cur;
          if (LV.calcOp === '-') cur = LV.calcAcc - cur;
          if (LV.calcOp === '*') cur = LV.calcAcc * cur;
          if (LV.calcOp === '/') cur = cur === 0 ? 0 : LV.calcAcc / cur;
        }
        LV.calcDisplay = String(Number(cur.toFixed(6)));
        LV.calcOp = null;
        LV.calcAcc = null;
        LV.calcReset = true;
      } else {
        if (LV.calcReset || LV.calcDisplay === '0') {
          LV.calcDisplay = k === '.' ? '0.' : k;
          LV.calcReset = false;
        } else if (!(k === '.' && LV.calcDisplay.indexOf('.') >= 0)) {
          LV.calcDisplay += k;
        }
      }
      render();
    },
    unlocktap: function () {
      unlockTapCount++;
      clearTimeout(unlockTapReset);
      unlockTapReset = setTimeout(function () { unlockTapCount = 0; }, 1200);
      if (unlockTapCount >= 2) {
        unlockTapCount = 0;
        toast('Disguise Morphed · Welcome to JChatt');
        go('chats', 'push');
      }
    },
    submit_fake_ai: function () {
      var inEl = document.getElementById('fake-ai-input');
      var txt = (inEl ? inEl.value : '').trim().toLowerCase();
      if (txt === 'open jchatt' || txt === 'jchatt' || txt === 'unlock' || txt === 'secret' || txt === 'open') {
        if (inEl) inEl.value = '';
        toast('Disguise Morphed · Welcome to JChatt');
        go('chats', 'push');
      } else {
        toast('AI: Processing request offline...');
        if (inEl) inEl.value = '';
      }
    },
    tg: function (el) {
      var k = el.getAttribute('data-k');
      LV.settings[k] = !LV.settings[k];
      if (k === 'biometric' && LV.settings.biometric) {
        LV.settings.appLock = true;
        tryBiometricUnlock();
      }
      LV.save();
      if (global.JCSOUND && global.JCSOUND.playSwitch) global.JCSOUND.playSwitch(!!LV.settings[k]);
      if (k === 'notifHidePreview') syncDisguiseToNative();
      applyRootTheme();
      // Slide iOS switch smoothly in place before lightweight state sync
      var swEl = el && el.querySelector ? el.querySelector('.sw') : null;
      if (swEl && k !== 'darkMode') {
        swEl.classList.toggle('on', !!LV.settings[k]);
        setTimeout(function () { render(); }, 220);
      } else {
        render();
      }
    },
    tgl: function (el) {
      return ACT.tg(el);
    },
    theme3: function (el) {
      LV.settings.theme = el.getAttribute('data-v');
      LV.save();
      render();
    },
    setav: function (el) {
      var url = el.getAttribute('data-v');
      JFE.updateProfile({ avatar: url });
      render();
    },
    saveprof: async function () {
      var n = document.getElementById('prof-name');
      var b = document.getElementById('prof-bio');
      var nVal = n ? n.value.trim() : ((JFE.me && JFE.me.name) || '');
      LV.fieldErrs.profName = '';
      if (!nVal) {
        LV.fieldErrs.profName = 'Display name cannot be blank.';
        render();
        if (n) n.focus();
        return;
      }
      LV.saveState.saveprof = 'saving';
      render();
      await JFE.updateProfile({
        name: nVal,
        bio: b ? b.value.trim() : (JFE.me && JFE.me.bio)
      });
      LV.saveState.saveprof = 'done';
      toast('Profile saved');
      render();
      setTimeout(function () {
        LV.saveState.saveprof = '';
        if (!isDesktopShellRoute()) go('settings', 'pop');
        else render();
      }, 360);
    },
    addmask: async function () {
      var me = JFE.me || {};
      var list = (me.masks || []).slice();
      list.push({ id: 'm_' + Date.now().toString(36), name: 'Alt Mask ' + (list.length + 1), handle: me.handle, bio: 'Low profile', active: false });
      await JFE.updateProfile({ masks: list });
      toast('Mask added');
      render();
    },
    usemask: async function (el) {
      var id = el.getAttribute('data-id');
      var me = JFE.me || {};
      var list = (me.masks || []).map(function (m) { return Object.assign({}, m, { active: m.id === id }); });
      var chosen = list.find(function (m) { return m.id === id; });
      await JFE.updateProfile({ masks: list, name: chosen ? chosen.name : me.name, bio: chosen ? chosen.bio : me.bio });
      toast('Active mask switched');
      render();
    },
    exportjson: function () {
      LV.saveState.exportjson = 'saving';
      render();
      var blob = new Blob([JSON.stringify({ me: JFE.me, chats: JFE.chats, settings: LV.settings }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'jchatt-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      LV.saveState.exportjson = 'done';
      toast('Backup exported');
      render();
      setTimeout(function () { LV.saveState.exportjson = ''; if (LV.route === 'storage') render(); }, 2500);
    },
    dologout: function () {
      if (isDesktopShellRoute()) {
        LV.wmodal = 'confirm-logout';
        render();
      } else {
        go('logout-confirm', 'push');
      }
    },
    dologout_exec: async function () {
      await JFE.logout();
      LV.curChatId = null;
      LV.wmodal = null;
      go('welcome-1', 'pop');
    },
    doburn: function () {
      go('burn-confirm', 'push');
    },
    doburn_exec: async function () {
      await JFE.burnAccount();
      LV.resetAllPrefs();
      LV.curChatId = null;
      LV.wmodal = null;
      toast('Account erased permanently');
      go('welcome-1', 'pop');
    },
    paynow: function () {
      var toEl = document.getElementById('wal-to');
      var to = toEl ? toEl.value.trim() : '';
      LV.fieldErrs.walTo = '';
      if (!to) {
        LV.fieldErrs.walTo = 'Enter a recipient name or @handle.';
        render();
        if (toEl) toEl.focus();
        return;
      }
      var amt = Math.max(1, parseInt((document.getElementById('wal-amt') || {}).value || '0', 10));
      LV.settings.walletBalance = Math.max(0, LV.settings.walletBalance - amt);
      LV.settings.walletHistory.unshift({ to: to, note: 'Sent locally', amt: amt, dir: 'out' });
      LV.save();
      toast('Recorded -' + amt + ' pts');
      go('wallet', 'pop');
    },
    reqmoney: function () {
      var amt = Math.max(1, parseInt((document.getElementById('req-amt') || {}).value || '0', 10));
      LV.settings.walletHistory.unshift({ to: 'Self', note: 'Request created', amt: amt, dir: 'in' });
      LV.save();
      toast('Request recorded');
      go('wallet', 'pop');
    },
    copyrecap: function () {
      var msgs = LV.curChatId ? JFE.getChatMessages(LV.curChatId) : [];
      var txt = msgs.slice(-15).map(function (m) { return (m.fromName || 'Peer') + ': ' + (m.text || m.kind); }).join('\n');
      if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).catch(function () {});
      toast('Recap copied');
    },
    savedom: function (el) {
      var k = el.getAttribute('data-v');
      var tx = document.getElementById('dom-note');
      if (tx) LV.settings.selectedDomainData[k] = tx.value;
      LV.save();
      toast('Saved to local device storage');
    },
    sharedom: async function (el) {
      var k = el.getAttribute('data-v');
      var tx = document.getElementById('dom-note');
      var val = (tx ? tx.value : LV.settings.selectedDomainData[k] || '').trim();
      if (!val || !LV.curChatId) { toast('Write a note first'); return; }
      await JFE.sendMessage(LV.curChatId, { kind: 'text', text: '[' + k + '] ' + val });
      toast('Shared to chat');
      if (isDesktopShellRoute()) { LV.wtab = 'chats'; render(true); }
      else go('chat', 'push');
    },
    setmode: function (el) {
      LV.settings.activeMode = el.getAttribute('data-v');
      LV.save();
      toast('Mode: ' + LV.settings.activeMode);
      render();
    },
    setlang: function (el) {
      LV.settings.language = el.getAttribute('data-v');
      LV.save();
      render();
    },
    clearchatsearch: function () {
      LV.chatSearchQ = '';
      LV.chatSearchMatches = [];
      LV.chatSearchMatchIdx = 0;
      if (isDesktopShellRoute()) {
        LV.wmodal = null;
        render();
      } else {
        go('chat', 'pop');
      }
    },
    chatsearch_next: function () {
      var list = computeChatSearchMatches();
      if (!list.length) { toast('No matches in chat'); return; }
      LV.chatSearchMatchIdx = ((LV.chatSearchMatchIdx || 0) + 1) % list.length;
      updateChatSearchCountDom();
      ACT.jumpmsg({ getAttribute: function (k) { return k === 'data-id' ? list[LV.chatSearchMatchIdx] : null; } });
    },
    chatsearch_prev: function () {
      var list = computeChatSearchMatches();
      if (!list.length) { toast('No matches in chat'); return; }
      LV.chatSearchMatchIdx = ((LV.chatSearchMatchIdx || 0) - 1 + list.length) % list.length;
      updateChatSearchCountDom();
      ACT.jumpmsg({ getAttribute: function (k) { return k === 'data-id' ? list[LV.chatSearchMatchIdx] : null; } });
    },
    toast: function (el) { toast(el.getAttribute('data-m') || 'Done'); }
  };

  function computeChatSearchMatches() {
    var q = (LV.chatSearchQ || '').trim().toLowerCase();
    if (!q || !LV.curChatId) {
      LV.chatSearchMatches = [];
      LV.chatSearchMatchIdx = 0;
      return [];
    }
    var msgs = JFE.getChatMessages(LV.curChatId) || [];
    var hits = [];
    msgs.forEach(function (m) {
      if (!m || m.kind === 'system' || m.deleted) return;
      var hay = [
        m.text || '',
        (m.doc && m.doc.name) || '',
        (m.poll && m.poll.q) || '',
        (m.loc && m.loc.label) || '',
        (m.contact && (m.contact.name || m.contact.handle)) || ''
      ].join(' ').toLowerCase();
      if (hay.indexOf(q) > -1) hits.push(m.id);
    });
    LV.chatSearchMatches = hits;
    if (LV.chatSearchMatchIdx >= hits.length) LV.chatSearchMatchIdx = 0;
    return hits;
  }

  function updateChatSearchCountDom() {
    var el = document.getElementById('chat-search-count');
    if (!el) return;
    var q = (LV.chatSearchQ || '').trim();
    var hits = LV.chatSearchMatches || [];
    if (!q) el.textContent = '';
    else if (!hits.length) el.textContent = '0 matches';
    else el.textContent = ((LV.chatSearchMatchIdx || 0) + 1) + ' of ' + hits.length + ' matches';
  }

  async function claimPendingInvite() {
    var tok = LV.pendingInviteToken;
    if (!tok || !JFE.uid) return;
    LV.pendingInviteToken = null;
    LV.pendingInvitePreview = null;
    var res = await JFE.claimInvite(tok);
    if (res && res.ok && res.chatId) {
      LV.curChatId = res.chatId;
      JFE.openChat(res.chatId);
      toast('Connected via invite link!');
      go('chat', 'push');
    }
  }

  function parseInviteInput(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var m = s.match(/(?:^|[?&\s])invite=([^&\s]+)/i);
    if (m && m[1]) {
      return { type: 'invite', token: decodeURIComponent(m[1]) };
    }
    if (/^inv_[a-z0-9_-]{4,}$/i.test(s)) {
      return { type: 'invite', token: s };
    }
    if (/^[a-zA-Z0-9@._-]+$/.test(s) && s.indexOf('..') === -1) {
      var h = JCA.normalizeHandle(s);
      if (h && h.length >= 4) {
        return { type: 'handle', handle: h };
      }
    }
    return null;
  }

  function applyRootTheme() {
    var isDark = !!(LV.settings && LV.settings.darkMode);
    var isReduced = !!(LV.settings && LV.settings.reducedMotion);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('reduced-motion', isReduced);
    if (document.body) document.body.classList.toggle('reduced-motion', isReduced);
    document.querySelectorAll('.phone, .web').forEach(function (el) {
      el.classList.toggle('reduced-motion', isReduced);
    });
    try {
      if (global.AndroidSync && global.AndroidSync.setSystemBarTheme) {
        global.AndroidSync.setSystemBarTheme(isDark);
      }
    } catch (e) {}
  }

  // --- Global Telegram Pointer Ripple + Two-Phase Tactile Press/Release Feedback ---
  document.addEventListener('pointerdown', function (ev) {
    if (ev.button && ev.button !== 0) return;
    var rpEl = ev.target && ev.target.closest ? ev.target.closest('.row, .btn, .duo-card, .tile-btn, .nav button, .chip, .pill, .search-pill, .cmd-item, .rb, .fab, .wrail button, .seed-quiz-pill') : null;
    if (!rpEl) return;
    if (JCA && JCA.triggerRipple) JCA.triggerRipple(rpEl, ev.clientX, ev.clientY);
    var isCta = rpEl.classList.contains('btn') || rpEl.classList.contains('duo-card') || rpEl.classList.contains('seed-quiz-pill') || rpEl.classList.contains('fab');
    if (isCta) {
      rpEl.classList.add('is-pressed');
      if (global.JCSOUND && global.JCSOUND.playCtaPress) global.JCSOUND.playCtaPress();
    } else if (global.JCSOUND && global.JCSOUND.haptic) {
      global.JCSOUND.haptic('light');
    }
  }, { passive: true });

  function releasePressed() {
    var pressed = document.querySelectorAll('.is-pressed');
    if (!pressed || !pressed.length) return;
    pressed.forEach(function (el) { el.classList.remove('is-pressed'); });
    if (global.JCSOUND && global.JCSOUND.playCtaRelease) global.JCSOUND.playCtaRelease();
  }
  document.addEventListener('pointerup', releasePressed, { passive: true });
  document.addEventListener('pointercancel', releasePressed, { passive: true });

  // --- Global Delegated Click, Input & File Handlers ---
  var _actCooldowns = {};
  var GUARDED_ACTS = {
    send: 450, docreate: 900, dorestore: 900, lookupid: 600,
    doadd: 700, dogroup: 700, dostatus: 700, dopoll: 700,
    pairdev: 800, dologout: 900, delchat: 800
  };
  document.addEventListener('contextmenu', function (ev) {
    var msgRow = ev.target && ev.target.closest ? ev.target.closest('[data-msg-id]') : null;
    if (!msgRow) return;
    var mid = msgRow.getAttribute('data-msg-id');
    if (!mid) return;
    ev.preventDefault();
    LV.selMsgId = mid;
    if (isDesktopShellRoute()) { LV.wmodal = 'msg-actions'; render(); }
    else go('msg-actions', 'push');
  });

  // Mobile WhatsApp/Telegram gestures: Long-Press (460ms) -> Actions, Swipe Right (>52px) -> Reply
  (function () {
    var lpTimer = 0, startX = 0, startY = 0, activeRow = null, swiping = false;
    document.addEventListener('touchstart', function (ev) {
      if (!ev.touches || ev.touches.length !== 1) return;
      var msgRow = ev.target && ev.target.closest ? ev.target.closest('[data-msg-id]') : null;
      if (!msgRow) return;
      activeRow = msgRow;
      startX = ev.touches[0].clientX;
      startY = ev.touches[0].clientY;
      swiping = false;
      clearTimeout(lpTimer);
      lpTimer = setTimeout(function () {
        if (!activeRow || swiping) return;
        var mid = activeRow.getAttribute('data-msg-id');
        if (!mid) return;
        if (global.JCSOUND && global.JCSOUND.haptic) global.JCSOUND.haptic('tap');
        LV.selMsgId = mid;
        if (isDesktopShellRoute()) { LV.wmodal = 'msg-actions'; render(); }
        else go('msg-actions', 'push');
        activeRow = null;
      }, 460);
    }, { passive: true });
    document.addEventListener('touchmove', function (ev) {
      if (!activeRow || !ev.touches || ev.touches.length !== 1) return;
      var dx = ev.touches[0].clientX - startX;
      var dy = ev.touches[0].clientY - startY;
      if (Math.abs(dy) > 16 || Math.abs(dx) > 12) clearTimeout(lpTimer);
      if (dx > 14 && Math.abs(dy) < 28) {
        swiping = true;
        activeRow.style.transform = 'translateX(' + Math.min(64, dx) + 'px)';
      }
    }, { passive: true });
    function endTouch(ev) {
      clearTimeout(lpTimer);
      if (!activeRow) return;
      var rowEl = activeRow;
      activeRow = null;
      var dx = (ev.changedTouches && ev.changedTouches[0]) ? (ev.changedTouches[0].clientX - startX) : 0;
      rowEl.style.transform = '';
      if (swiping && dx > 52) {
        var mid = rowEl.getAttribute('data-msg-id');
        if (mid && ACT.mreply) {
          LV.selMsgId = mid;
          if (global.JCSOUND && global.JCSOUND.haptic) global.JCSOUND.haptic('tap');
          ACT.mreply();
        }
      }
    }
    document.addEventListener('touchend', endTouch, { passive: true });
    document.addEventListener('touchcancel', endTouch, { passive: true });
  })();

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act],[data-go],[data-tab],[data-back]');
    if (!el) return;
    if (el.hasAttribute('data-tab') || el.hasAttribute('data-go') || el.hasAttribute('data-back')) {
      var act = el.getAttribute('data-act');
      if (!act && global.JCSOUND && global.JCSOUND.playTap) global.JCSOUND.playTap('selection');
    }
    if (el.hasAttribute('data-act')) {
      var a = el.getAttribute('data-act');
      var cooldown = GUARDED_ACTS[a];
      if (cooldown) {
        var nowMs = Date.now();
        if (_actCooldowns[a] && (nowMs - _actCooldowns[a]) < cooldown) return;
        _actCooldowns[a] = nowMs;
      }
      if (ACT[a]) ACT[a](el, ev);
    }
    if (el.hasAttribute('data-tab')) {
      go(el.getAttribute('data-tab'), 'tab');
    } else if (el.hasAttribute('data-back')) {
      goBack();
    } else if (el.hasAttribute('data-go')) {
      var target = el.getAttribute('data-go');
      if (target) {
        if (target === 'status-view' && el.getAttribute('data-sid')) {
          LV.viewingStatusId = el.getAttribute('data-sid');
        }
        var isBackBtn = el.classList.contains('duo-back') || (el.classList.contains('rb') && el.classList.contains('o') && el.parentElement && el.parentElement.firstElementChild === el);
        go(target, isBackBtn ? 'pop' : '');
      }
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'chat-input') {
      global.JCHATT_DRAFT = t.value;
      var sBtn = document.getElementById('send-btn');
      if (sBtn) {
        var hasText = !!t.value.trim();
        sBtn.classList.toggle('lime', hasText);
        sBtn.innerHTML = I(hasText ? 'send' : 'mic', 20);
      }
      if (LV.settings.typingIndicators && LV.curChatId) {
        var now = Date.now();
        if (now - lastTypingPing > 1800) {
          lastTypingPing = now;
          JFE.setTyping(LV.curChatId, !!t.value.trim());
        }
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(function () { JFE.setTyping(LV.curChatId, false); }, 2500);
      }
    } else if (t.id === 'cmd-input') {
      LV.cmdQ = t.value;
      LV.cmdIdx = 0;
      render();
    } else if (t.id === 'glob-search') {
      LV.searchQ = t.value;
      render();
    } else if (t.id === 'chat-q') {
      var selStartQ = typeof t.selectionStart === 'number' ? t.selectionStart : null;
      var selEndQ = typeof t.selectionEnd === 'number' ? t.selectionEnd : null;
      LV.chatSearchQ = t.value;
      LV.chatSearchMatchIdx = 0;
      var hits = computeChatSearchMatches();
      updateChatSearchCountDom();
      var modEl = document.querySelector('.wmod');
      var isDeskSearchModal = !!(modEl && (LV.wmodal === 'chat-search' || LV.webModal === 'chat-search'));
      if (isDeskSearchModal && JCS.SCREENS['chat-search']) {
        var tmpWrap = document.createElement('div');
        tmpWrap.innerHTML = JCS.SCREENS['chat-search']({ desktopModal: true });
        var freshRes = tmpWrap.querySelector('#chat-search-results');
        var curRes = modEl.querySelector('#chat-search-results');
        if (freshRes && curRes) {
          curRes.innerHTML = freshRes.innerHTML;
        } else {
          var freshBody = tmpWrap.querySelector('.body');
          var curBody = modEl.querySelector('.body');
          if (freshBody && curBody) {
            curBody.querySelectorAll('.ios-grp, .empty').forEach(function (n) { n.remove(); });
            freshBody.querySelectorAll('.ios-grp, .empty').forEach(function (n) { curBody.appendChild(n); });
          }
        }
        var freshCnt = tmpWrap.querySelector('#chat-search-count');
        var curCnt = modEl.querySelector('#chat-search-count');
        if (freshCnt && curCnt) curCnt.textContent = freshCnt.textContent;
        lastRenderedHtml = '';
      }
      var msgEl = document.getElementById('chat-msgs');
      if (msgEl && LV.curChatId) {
        msgEl.innerHTML = JCS.renderMessagesList(LV.curChatId);
        if (hits.length) {
          var firstHit = null;
          msgEl.querySelectorAll('[data-msg-id]').forEach(function (n) {
            if (!firstHit && n.getAttribute('data-msg-id') === hits[0]) firstHit = n;
          });
          if (firstHit) {
            try { firstHit.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
          }
        }
      } else if (!isDeskSearchModal) {
        render();
      }
      if (isDeskSearchModal) {
        var qInp = document.getElementById('chat-q');
        if (qInp) {
          try {
            qInp.focus({ preventScroll: true });
            if (selStartQ !== null && qInp.setSelectionRange) {
              qInp.setSelectionRange(selStartQ, selEndQ !== null ? selEndQ : selStartQ);
            }
          } catch (e) {}
        }
      }
    } else if (t.id === 'cid-handle') {
      LV.draftCreate.handle = t.value;
      if (LV.fieldErrs.cidHandle || LV.draftCreate.error) { LV.fieldErrs.cidHandle = ''; LV.draftCreate.error = ''; clearFieldErrDom(t); }
    } else if (t.id === 'cid-name') {
      LV.draftCreate.name = t.value;
    } else if (t.id === 'add-handle') {
      LV.draftAdd.handle = t.value;
      if (LV.fieldErrs.addHandle || LV.draftAdd.error) { LV.fieldErrs.addHandle = ''; LV.draftAdd.error = ''; clearFieldErrDom(t); }
    } else if (t.id === 'grp-name') {
      LV.draftGroup.name = t.value;
      if (LV.fieldErrs.grpName) { LV.fieldErrs.grpName = ''; clearFieldErrDom(t); }
    } else if (t.id === 'grp-add-handle') {
      LV.draftGroupAdd = Object.assign({}, LV.draftGroupAdd || {}, { handle: t.value });
      if (LV.fieldErrs.grpAdd) { LV.fieldErrs.grpAdd = ''; clearFieldErrDom(t); }
    } else if (t.id === 'grp-rename-input') {
      LV.draftGroupRename = t.value;
      if (LV.fieldErrs.grpRename) { LV.fieldErrs.grpRename = ''; clearFieldErrDom(t); }
    } else if (t.id === 'res-handle') {
      LV.draftRestore.handle = t.value;
      if (LV.fieldErrs.resHandle) { LV.fieldErrs.resHandle = ''; clearFieldErrDom(t); }
    } else if (t.id === 'res-phrase') {
      LV.draftRestore.phrase = t.value;
      if (LV.fieldErrs.resPhrase || LV.draftRestore.error) { LV.fieldErrs.resPhrase = ''; LV.draftRestore.error = ''; clearFieldErrDom(t); }
    } else if (t.id === 'res-code') {
      LV.draftRestore.code = t.value;
      if (LV.fieldErrs.resCode || LV.draftRestore.error) { LV.fieldErrs.resCode = ''; LV.draftRestore.error = ''; clearFieldErrDom(t); }
    } else if (t.id === 'sec-pin') {
      if (LV.fieldErrs.secPin) { LV.fieldErrs.secPin = ''; clearFieldErrDom(t); }
    } else if (t.id === 'sec-dpin') {
      if (LV.fieldErrs.secDpin) { LV.fieldErrs.secDpin = ''; clearFieldErrDom(t); }
    } else if (t.id === 'prof-name') {
      if (LV.fieldErrs.profName) { LV.fieldErrs.profName = ''; clearFieldErrDom(t); }
    } else if (t.id === 'wal-to') {
      if (LV.fieldErrs.walTo) { LV.fieldErrs.walTo = ''; clearFieldErrDom(t); }
    } else if (t.id === 'st-text') {
      LV.draftStatus.text = t.value;
      if (LV.fieldErrs.stText) { LV.fieldErrs.stText = ''; clearFieldErrDom(t); }
    } else if (t.id === 'poll-q') {
      LV.draftPoll.q = t.value;
      if (LV.fieldErrs.pollQ) { LV.fieldErrs.pollQ = ''; clearFieldErrDom(t); }
    } else if (t.id === 'qr-paste') {
      if (LV.fieldErrs.qrPaste) { LV.fieldErrs.qrPaste = ''; clearFieldErrDom(t); }
    } else if (t.classList && t.classList.contains('poll-opt')) {
      var idx = parseInt(t.getAttribute('data-idx'), 10);
      LV.draftPoll.opts[idx] = t.value;
      if (LV.fieldErrs.pollOpts) {
        LV.fieldErrs.pollOpts = '';
        clearFieldErrDom(t);
        document.querySelectorAll('.poll-opt').forEach(function (optEl) {
          clearFieldErrDom(optEl);
        });
      }
    }
    saveFormDrafts();
  });

  var _fcmInited = false;
  function initFcmPush(promptUser) {
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var Push = Plugins && Plugins.PushNotifications;
      if (!Push || !JFE || !JFE.db || !JFE.uid) return;
      if (!_fcmInited) {
        _fcmInited = true;
        Push.addListener('registration', function (tok) {
          if (!tok || !tok.value || !JFE.uid || !JFE.db) return;
          var key = String(tok.value).replace(/[^a-zA-Z0-9_-]/g, '').slice(-32) || 'dev';
          JFE.db.ref('v2/fcmTokens/' + JFE.uid + '/' + key).set({
            token: tok.value,
            platform: 'android',
            updatedAt: Date.now()
          }).catch(function () {});
        });
        Push.addListener('pushNotificationActionPerformed', function (ev) {
          var cid = ev && ev.notification && ev.notification.data && ev.notification.data.chatId;
          if (cid && JFE.chats && JFE.chats[cid]) {
            LV.curChatId = cid;
            if (isDesktopShellRoute()) { LV.wtab = 'chats'; render(true); }
            else go('chat', 'push');
          }
        });
      }
      if (Push.checkPermissions) {
        Push.checkPermissions().then(function (st) {
          if (st && st.receive === 'granted') Push.register();
          else if (promptUser && Push.requestPermissions) {
            Push.requestPermissions().then(function (res) {
              if (res && res.receive === 'granted') Push.register();
            }).catch(function () {});
          }
        }).catch(function () {});
      }
    } catch (e) {}
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('online', function () { render(); toast('Back online — syncing relay'); });
    window.addEventListener('offline', function () { render(); toast('Offline mode — drafts saved locally'); });
    setTimeout(function () { initFcmPush(false); }, 3500);
  }

  function clearFieldErrDom(inp) {
    if (inp && inp.hasAttribute && inp.hasAttribute('aria-invalid')) {
      inp.setAttribute('aria-invalid', 'false');
    }
    var box = inp && inp.closest ? inp.closest('.inw') : null;
    if (box) {
      box.classList.remove('has-err');
      var sib = box.nextElementSibling;
      if (sib && sib.classList && sib.classList.contains('field-err')) sib.remove();
    } else if (inp) {
      inp.classList.remove('has-err');
      var sib2 = inp.nextElementSibling;
      if (sib2 && sib2.classList && sib2.classList.contains('field-err')) sib2.remove();
    }
  }

  document.addEventListener('keydown', function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      if (LV.cmdOpen) ACT.close_cmd_palette();
      else ACT.open_cmd_palette();
      return;
    }
    if (LV.cmdOpen) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ACT.close_cmd_palette();
        return;
      }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        var items = JCS.getCmdItems ? JCS.getCmdItems(LV.cmdQ) : [];
        if (items.length) {
          var dir = ev.key === 'ArrowDown' ? 1 : -1;
          LV.cmdIdx = ((LV.cmdIdx || 0) + dir + items.length) % items.length;
          render();
          var ci = document.getElementById('cmd-input');
          if (ci) { ci.focus(); ci.setSelectionRange(ci.value.length, ci.value.length); }
        }
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        var selEl = document.querySelector('.cmd-item.sel') || document.querySelector('.cmd-item');
        if (selEl) selEl.click();
        return;
      }
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('jc-mascot')) {
      ev.preventDefault();
      ACT.poke_bear(document.activeElement);
      return;
    }
    if (ev.key === 'Enter' && document.activeElement && document.activeElement.id === 'chat-input') {
      ev.preventDefault();
      ACT.send();
    } else if (ev.key === 'Enter' && document.activeElement && document.activeElement.id === 'chat-q') {
      ev.preventDefault();
      ACT.chatsearch_next();
    } else if (ev.key === 'Enter' && document.activeElement && document.activeElement.id === 'add-handle') {
      ev.preventDefault();
      ACT.lookupid();
    } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'n') {
      ev.preventDefault();
      if (isDesktopShellRoute()) { LV.wmodal = 'add-contact'; render(); }
      else if (JFE.uid) go('add-contact', 'push');
    } else if (ev.key === 'Escape') {
      if (LV.wmodal) { LV.wmodal = null; render(); }
      else if (LV.route === 'cmd-palette') { go('chats', 'pop'); }
    }
  });

  // Articulated mascot eye-tracking (throttled via rAF, respects reduced motion)
  (function () {
    var rafId = 0, lastX = 0, lastY = 0;
    document.addEventListener('pointermove', function (ev) {
      if (JCA.isReducedMotion()) return;
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (rafId) return;
      rafId = window.requestAnimationFrame(function () {
        rafId = 0;
        var mascots = document.querySelectorAll('.jc-mascot');
        for (var i = 0; i < mascots.length; i++) {
          var m = mascots[i];
          var rect = m.getBoundingClientRect();
          if (!rect.width || !rect.height) continue;
          var dx = (lastX - (rect.left + rect.width / 2)) / (window.innerWidth * 0.35);
          var dy = (lastY - (rect.top + rect.height / 2)) / (window.innerHeight * 0.35);
          var px = Math.max(-2.2, Math.min(2.2, dx * 2.2));
          var py = Math.max(-1.8, Math.min(1.8, dy * 1.8));
          m.style.setProperty('--koda-px', px.toFixed(2) + 'px');
          m.style.setProperty('--koda-py', py.toFixed(2) + 'px');
        }
      });
    }, { passive: true });
  })();

  // Hidden image & file handlers
  document.addEventListener('change', async function (ev) {
    var t = ev.target;
    if (!t || !t.files || !t.files[0]) return;
    var f = t.files[0];
    if (t.id === 'file-photo') {
      try {
        toast('Compressing photo...');
        var dataUrl = await JFE.compressImageFile(f, 720, 0.72);
        if (photoTargetMode === 'status') {
          LV.draftStatus.imgData = dataUrl;
          render();
        } else if (LV.curChatId) {
          LV.wmodal = null;
          await JFE.sendMessage(LV.curChatId, { kind: 'photo', imgData: dataUrl, viewOnce: viewOncePending });
          toast(viewOncePending ? 'View-once photo sent' : 'Photo sent');
          if (isDesktopShellRoute()) render(true);
          else go('chat', 'pop');
        }
      } catch (e) { toast(e.message || 'Image error'); }
    } else if (t.id === 'file-doc') {
      if (LV.curChatId) {
        var maxDocBytes = 5 * 1024 * 1024;
        if (f.size > maxDocBytes) {
          if (global.JCSOUND && global.JCSOUND.playError) global.JCSOUND.playError();
          toast('Document exceeds 5 MB encrypted size limit');
          return;
        }
        try {
          toast('Encrypting document...');
          var docDataUrl = await new Promise(function (resolve, reject) {
            var fr = new FileReader();
            fr.onerror = function () { reject(new Error('Could not read file')); };
            fr.onload = function () { resolve(fr.result); };
            fr.readAsDataURL(f);
          });
          LV.wmodal = null;
          var kb = Math.max(1, Math.round(f.size / 1024));
          var sizeLabel = kb >= 1024 ? ((f.size / (1024 * 1024)).toFixed(1) + ' MB') : (kb + ' KB');
          await JFE.sendMessage(LV.curChatId, {
            kind: 'doc',
            doc: {
              name: f.name,
              size: sizeLabel,
              bytes: f.size,
              mime: f.type || 'application/octet-stream',
              data: docDataUrl
            }
          });
          toast('Encrypted document sent');
          if (isDesktopShellRoute()) render(true);
          else go('chat', 'pop');
        } catch (err) {
          if (global.JCSOUND && global.JCSOUND.playError) global.JCSOUND.playError();
          toast(err.message || 'Could not encrypt document');
        }
      }
    }
  });

  // --- Boot Sequence ---
  function decideInitialRoute() {
    if (initialRouted) return;
    if (!authResolved && !splashDone) return;
    initialRouted = true;

    var p = (global.location.pathname || '').toLowerCase();
    var hash = (global.location.hash || '').toLowerCase();
    var sp = new URLSearchParams(global.location.search || '');
    var isNative = !!(global.Capacitor && global.Capacitor.isNativePlatform && global.Capacitor.isNativePlatform());
    var wantsWeb = isNative || p === '/web' || p.indexOf('/web') === 0 || p === '/web.html' || p === '/app' || hash === '#/web' || sp.has('app') || sp.has('invite') || sp.has('pair') || hash.indexOf('#chat') === 0;
    var isLegalPrivacy = p === '/privacy' || hash === '#/privacy';
    var isLegalTerms = p === '/terms' || hash === '#/terms';
    var isLegalSecurity = p === '/security' || hash === '#/security';

    if (isLegalPrivacy) { go('privacy-policy', 'tab'); return; }
    if (isLegalTerms) { go('terms-of-service', 'tab'); return; }
    if (isLegalSecurity) { go('security-whitepaper', 'tab'); return; }

    if (!wantsWeb && (p === '/' || p === '' || p === '/index.html')) {
      go('landing', 'tab');
      return;
    }

    var savedAcc = null;
    try {
      savedAcc = JSON.parse(localStorage.getItem('jchatt_saved_account') || localStorage.getItem('jchatt_cache_me') || 'null');
    } catch (e) {}

    if (JFE.uid || (savedAcc && (savedAcc.uid || savedAcc.handle))) {
      if (!JFE.uid && savedAcc && savedAcc.uid) {
        JFE.uid = savedAcc.uid;
        JFE.me = savedAcc;
      }
      LV.settings.onboarded = true;
      LV.save();
      if (LV.pendingInviteToken) {
        claimPendingInvite();
        return;
      }
      if (LV.settings.disguise && LV.settings.disguise !== 'default' && LV.settings.appLock) {
        go(LV.settings.disguise === 'calc' ? 'fake-calc' : 'fake-' + LV.settings.disguise, 'tab');
      } else if (LV.settings.appLock && (LV.settings.lockPin || LV.settings.biometric)) {
        LV.locked = true;
        go('lockscreen', 'tab');
        if (LV.settings.biometric) setTimeout(tryBiometricUnlock, 350);
      } else {
        go('chats', 'tab');
      }
    } else {
      if (LV.pendingPairCode) {
        LV.draftRestore = { tab: 'code', code: LV.pendingPairCode, handle: '', phrase: '', error: '', busy: false };
        go('restore-account', 'tab');
      } else {
        go('welcome-1', 'tab');
      }
    }
  }

  function syncDisguiseToNative() {
    try {
      var d = LV.settings.disguise || 'default';
      var np = LV.settings.notifPreset || 'neutral';
      var hp = !!LV.settings.notifHidePreview;
      if (window.AndroidSync && window.AndroidSync.setDisguiseSettings) {
        window.AndroidSync.setDisguiseSettings(d, np, hp);
      }
    } catch (e) {}
  }

  function boot() {
    applyRootTheme();
    syncDisguiseToNative();
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var AppPlugin = Plugins && (Plugins.App || (Cap && Cap.Plugins && Cap.Plugins.App));
      if (AppPlugin && AppPlugin.addListener) {
        AppPlugin.addListener('backButton', function () {
          var handled = global.handleNativeBack();
          if (!handled && AppPlugin.exitApp) {
            AppPlugin.exitApp();
          }
        });
        AppPlugin.addListener('appStateChange', function (state) {
          if (!state.isActive) {
            if (LV.settings.appLock || LV.settings.biometric) {
              LV.locked = true;
            }
          } else {
            if (JFE && JFE.onAppResume) JFE.onAppResume();
            if (LV.locked && (LV.settings.appLock || LV.settings.biometric)) {
              go('lockscreen', 'tab');
              if (LV.settings.biometric) setTimeout(tryBiometricUnlock, 350);
            }
          }
        });
      }
    } catch (e) {}

    try {
      document.addEventListener('click', function () {
        if (global.Notification && Notification.permission === 'default' && Notification.requestPermission) {
          Notification.requestPermission().catch(function () {});
        }
      }, { once: true });
    } catch (e) {}
    try {
      if (global.JCSOUND) {
        if (global.JCSOUND.ensureNotificationChannel) global.JCSOUND.ensureNotificationChannel();
      }
    } catch (e) {}
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && reg.periodicSync && reg.periodicSync.register) {
            reg.periodicSync.register('jchatt-delta-sync', { minInterval: 15 * 60 * 1000 }).catch(function () {});
          }
        }).catch(function () {});
      }
      if (navigator.serviceWorker && navigator.serviceWorker.addEventListener) {
        navigator.serviceWorker.addEventListener('message', function (ev) {
          if (ev && ev.data && ev.data.type === 'OPEN_CHAT' && ev.data.chatId && JFE.uid) {
            LV.curChatId = ev.data.chatId;
            JFE.openChat(ev.data.chatId);
            go('chat', 'tab');
          }
        });
      }
    } catch (e) {}
    try {
      var sp = new URLSearchParams(global.location.search || '');
      var inv = sp.get('invite');
      var pair = sp.get('pair');
      var openChatParam = sp.get('chatId');
      if (inv) {
        LV.pendingInviteToken = inv;
        JFE.peekInvite(inv).then(function (p) {
          if (p) { LV.pendingInvitePreview = p; render(); }
        }).catch(function () {});
      }
      if (pair) LV.pendingPairCode = pair;
      if (openChatParam && JFE.uid) {
        LV.curChatId = openChatParam;
        JFE.openChat(openChatParam);
      }
    } catch (e) {}

    hydrateSeenNotifIds();
    render();

    var resizeTimer = null;
    global.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(render, 120);
    });

    var renderRaf = null;
    JFE.onChange(function (reason, detail) {
      if (reason === 'chats' || reason === 'messages') {
        syncUnreadIndicators();
      }
      if (reason === 'incoming_msg' && detail) {
        triggerIncomingMessageAlert(detail);
      } else if (reason === 'messages' && initialHydrationDone) {
        // Also detect newly arrived incoming messages in active chat if not yet alerted
        var cids = LV.curChatId ? [LV.curChatId] : Object.keys(JFE.messagesByChat || {});
        cids.forEach(function (cid) {
          var box = JFE.messagesByChat[cid] || {};
          var ch = (JFE.chats && JFE.chats[cid]) || {};
          Object.keys(box).forEach(function (mid) {
            var m = box[mid];
            if (!m || !m.from || m.from === JFE.uid || m.from === 'system') return;
            if (seenNotifMsgIds.has(mid)) return;
            if (m.ts && (Date.now() - m.ts < 30000)) {
              if (m.cipher && m.text === '🔒 Encrypted Message') return;
              triggerIncomingMessageAlert({
                chatId: cid,
                msgId: mid,
                from: m.from,
                senderName: m.fromName || ch.name || ch.handle || 'New Message',
                preview: JFE._msgPreview ? JFE._msgPreview(m) : (m.text || 'New encrypted message'),
                avatar: ch.avatar || '',
                ts: m.ts,
                muted: !!ch.muted
              });
            } else {
              seenNotifMsgIds.add(mid);
            }
          });
        });
      }

      if (reason === 'incoming_call' && JFE.incomingCall && !isDesktopShellRoute() && LV.route !== 'incoming-call') {
        go('incoming-call', 'push');
        return;
      }
      if ((PHONE_ONLY_ROUTES[LV.route] || !LV.settings.onboarded) && LV.route !== 'splash') return;
      if (reason === 'statuses' && LV.route !== 'updates' && LV.wtab !== 'updates') return;
      if (reason === 'calls' && LV.route !== 'calls' && LV.wtab !== 'calls') return;

      // Fast surgical patch for active conversation stream (never tears down composer or bottom sheet!)
      if ((reason === 'messages' || reason === 'typing' || reason === 'vanish') && LV.curChatId) {
        var msgEl = document.getElementById('chat-msgs');
        if (msgEl) {
          var atBottom = msgEl.scrollHeight - msgEl.scrollTop - msgEl.clientHeight < 80;
          msgEl.innerHTML = JCS.renderMessagesList(LV.curChatId);
          if (atBottom) msgEl.scrollTop = msgEl.scrollHeight;
          lastRenderedHtml = '';
          return;
        }
      }

      if (LV.wmodal || MODAL_ROUTES[LV.route]) return;
      var ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName)) {
        // While user is focused in ANY input (including chat-input), NEVER replace the DOM tree!
        // Prevents keystroke loss, focus jumping, and UI lag.
        return;
      }

      if (reason === 'incoming_call' && JFE.incomingCall && global.JCSOUND) {
        global.JCSOUND.playIncomingCall();
        global.JCSOUND.sendNotification('Incoming Call · ' + (JFE.incomingCall.fromName || JFE.incomingCall.fromHandle), 'Tap to answer encrypted call');
      }

      cancelAnimationFrame(renderRaf);
      renderRaf = requestAnimationFrame(function () { render(false); });
    });

    splashDone = true;
    decideInitialRoute();

    // 250ms failsafe watchdog to ensure the screen NEVER gets stuck on loading bar
    setTimeout(function () {
      if (!initialRouted) {
        authResolved = true;
        splashDone = true;
        decideInitialRoute();
      }
    }, 250);

    JFE.watchAuth(async function (user) {
      if (user) {
        await JFE.ensureProfile(user.uid).catch(function () {});
        try {
          if (global.AndroidSync && global.AndroidSync.setSyncUser && user.getIdToken) {
            user.getIdToken().then(function (tok) {
              global.AndroidSync.setSyncUser(user.uid, tok || '');
            }).catch(function () {});
          }
        } catch (e) {}
      }
      authResolved = true;
      if (!initialRouted) {
        decideInitialRoute();
      } else if (user) {
        if (LV.route === 'splash' || LV.route === 'welcome-1' || LV.route === 'welcome-2' || LV.route === 'welcome-3' || LV.route === 'create-id' || LV.route === 'restore-account' || LV.route === 'auth') {
          go('chats', 'tab');
        }
      }
      try {
        var sp2 = new URLSearchParams(global.location.search || '');
        var cidParam = sp2.get('chatId');
        if (user && cidParam) {
          LV.curChatId = cidParam;
          JFE.openChat(cidParam);
          go('chat', 'tab');
        }
      } catch (e) {}
    });
  }

  global.handleNativeBack = function () {
    // 1. If modal/dialog is open -> close it
    if (LV.wmodal) {
      LV.wmodal = null;
      render();
      return true;
    }
    // 2. If photo viewer or attachment drawer is open -> close it
    if (LV.mediaViewer || LV.attachDrawer) {
      LV.mediaViewer = null;
      LV.attachDrawer = false;
      render();
      return true;
    }
    // 3. If in active chat -> return to inbox (chats list)
    if (LV.curChatId || LV.route === 'chat' || LV.route === 'chat-group') {
      LV.curChatId = null;
      go('chats', 'pop');
      return true;
    }
    // 4. If in history stack and not at root
    if (LV.hist && LV.hist.length > 0) {
      var prev = LV.hist.pop();
      if (prev && prev !== LV.route) {
        LV.anim = 'pop';
        LV.route = prev;
        render();
        return true;
      }
    }
    // 5. If on any secondary page (settings, calls, updates, secure-device, vault, etc.) -> return to chats
    if (LV.route && LV.route !== 'chats' && LV.route !== 'landing' && LV.route !== 'splash' && LV.route.indexOf('welcome') === -1 && LV.route !== 'login' && LV.route !== 'auth') {
      go('chats', 'pop');
      return true;
    }
    // 6. At root screen -> return false (tells Android to minimize smoothly)
    return false;
  };

  global.JCHATT = {
    go: go,
    toast: toast,
    render: render,
    LV: LV,
    ACT: ACT,
    handleNativeBack: global.handleNativeBack
  };
  global.go = go;
  global.LV = LV;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
