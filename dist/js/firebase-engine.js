/* ===== JCHATT v2 REAL-TIME FIREBASE ENGINE & WEBRTC CALLS ===== */
(function (global) {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDkISiLKl_1XuY66Y52rLoryKL8m9J7BK8',
    authDomain: 'jjcodersjchatt.firebaseapp.com',
    databaseURL: 'https://jjcodersjchatt-default-rtdb.firebaseio.com',
    projectId: 'jjcodersjchatt',
    storageBucket: 'jjcodersjchatt.firebasestorage.app',
    messagingSenderId: '306552756545',
    appId: '1:306552756545:web:f7cf551b8560b77b5ca9c0',
    measurementId: 'G-HDLNBL64PV'
  };

  var ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' }
  ];

  function uidShort() {
    return Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function mapAuthError(err) {
    var code = (err && err.code) || '';
    var msg = (err && err.message) || 'Connection error';
    if (code === 'auth/email-already-in-use') {
      return { error: 'taken', code: 'taken', message: 'That private ID is already taken. Try another or restore it with your 12-word phrase.' };
    }
    if (code === 'auth/invalid-email' || code === 'auth/missing-email') {
      return { error: 'invalid_handle', code: 'invalid_handle', message: 'Use 3-28 letters, numbers, dots, underscores, or hyphens.' };
    }
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials' || code === 'auth/user-not-found') {
      return { error: 'bad_credentials', code: 'bad_credentials', message: 'Private ID or 12-word recovery phrase did not match.' };
    }
    if (code === 'auth/network-request-failed') {
      return { error: 'network', code: 'network', message: 'Network unreachable. Check your connection and retry.' };
    }
    if (code === 'auth/too-many-requests') {
      return { error: 'rate_limit', code: 'rate_limit', message: 'Too many attempts. Wait a few seconds and try again.' };
    }
    return { error: code || 'unknown', code: code || 'unknown', message: msg };
  }

  var _savedAcc = (function () {
    try {
      var raw = localStorage.getItem('jchatt_saved_account');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    try {
      if (global.AndroidSync && global.AndroidSync.getSavedAccount) {
        var nRaw = global.AndroidSync.getSavedAccount();
        if (nRaw) {
          var parsed = JSON.parse(nRaw);
          try { localStorage.setItem('jchatt_saved_account', nRaw); } catch (e) {}
          return parsed;
        }
      }
    } catch (e) {}
    return null;
  })();

  var _idbPromise = null;
  function getIdb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (_idbPromise) return _idbPromise;
    _idbPromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open('JChattDB_v2', 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = function () {
          var db = req.result;
          db.onclose = function () { _idbPromise = null; };
          resolve(db);
        };
        req.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return _idbPromise;
  }

  function idbPut(key, val) {
    return getIdb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(['kv'], 'readwrite');
          tx.objectStore('kv').put(val, key);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }

  function idbGet(key) {
    return getIdb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(['kv'], 'readonly');
          var req = tx.objectStore('kv').get(key);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }

  function loadOutboxMirror() {
    try { return JSON.parse(localStorage.getItem('jchatt_outbox_v1') || '{}'); } catch (e) { return {}; }
  }

  function saveOutboxMirror(obj) {
    try { localStorage.setItem('jchatt_outbox_v1', JSON.stringify(obj || {})); } catch (e) {}
    idbPut('outbox', obj || {}).catch(function () {});
  }

  var _savedOutbox = loadOutboxMirror();
  var _initialPending = {};
  Object.keys(_savedOutbox).forEach(function (mid) {
    var ent = _savedOutbox[mid];
    if (ent && ent.chatId && ent.record) {
      if (!_initialPending[ent.chatId]) _initialPending[ent.chatId] = {};
      _initialPending[ent.chatId][mid] = Object.assign({}, ent.record, { _optimistic: true, _queued: true });
    }
  });

  var _syncChannel = (typeof BroadcastChannel !== 'undefined') ? (function () {
    try { return new BroadcastChannel('jchatt_sync_bus'); } catch (e) { return null; }
  })() : null;

  function broadcastSync(kind, detail) {
    if (!_syncChannel) return;
    try { _syncChannel.postMessage(Object.assign({ kind: kind, ts: Date.now() }, detail || {})); } catch (e) {}
  }

  function notifySwCredentials(uid, token) {
    try {
      var hidePrev = !!(global.JCS && global.JCS.LV && global.JCS.LV.settings && global.JCS.LV.settings.notifHidePreview);
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SYNC_CREDENTIALS', uid: uid || '', token: token || '', hidePreview: hidePrev });
      } else {
        idbPut('syncMeta', { uid: uid || '', token: token || '', hidePreview: hidePrev, savedAt: Date.now() }).catch(function () {});
      }
    } catch (e) {}
  }

  var Engine = {
    app: null,
    auth: null,
    db: null,
    uid: (_savedAcc && _savedAcc.uid) || null,
    me: (function () {
      if (_savedAcc) return _savedAcc;
      try { return JSON.parse(localStorage.getItem('jchatt_cache_me') || 'null'); } catch (e) { return null; }
    })(),
    connected: (typeof navigator !== 'undefined' && navigator.onLine) ? true : false,
    ready: false,
    syncing: false,
    lastSyncAt: 0,
    listeners: new Set(),

    // Live reactive mirrors synced from /v2/ (pre-warmed from local cache + IndexedDB for 0ms startup)
    chats: (function () {
      try { return JSON.parse(localStorage.getItem('jchatt_cache_chats') || '{}'); } catch (e) { return {}; }
    })(),
    messagesByChat: (function () {
      try { return JSON.parse(localStorage.getItem('jchatt_cache_msgs') || '{}'); } catch (e) { return {}; }
    })(),
    pendingByChat: _initialPending,  // chatId -> { msgId -> optimistic msgObj }
    outboxByMsgId: _savedOutbox,     // msgId -> { msgId, chatId, record, restPatch, recipients }
    typingByChat: {},   // chatId -> { uid -> { name, ts } }
    peerPresence: {},   // uid -> { online, lastSeen, name, handle, avatar, bio }
    statuses: {},       // statusId -> statusObj
    callLogs: {},       // logId -> callLogObj
    blocked: {},        // uid -> true
    incomingCall: null, // active incoming call payload
    activeCall: null,   // active call state

    _activeChatId: null,
    _activeChatRef: null,
    _activeTypingRef: null,
    _activePeerRef: null,
    _activePeerUid: null,
    _userChatsRef: null,
    _statusesRef: null,
    _callLogsRef: null,
    _incomingCallsRef: null,
    _blockedRef: null,
    _connRef: null,
    _callSignalRef: null,
    _pc: null,
    _localStream: null,
    _remoteStream: null,
    _vanishTimer: null,
    _syncWatchdog: null,
    _flushingOutbox: false,
    _lifecycleBound: false,
    _authUnsub: null,
    _idTokenUnsub: null,
    _notifiedMsgIds: new Set(),
    _initialChatsLoaded: false,

    // --- 0. Identity Keypair Wrapping & Continuity Helpers ---
    _u8ToB64: function (u8) {
      var s = '';
      for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
      if (typeof btoa !== 'undefined') return btoa(s);
      if (typeof Buffer !== 'undefined') return Buffer.from(s, 'binary').toString('base64');
      return '';
    },

    _b64ToU8: function (b64) {
      var s = typeof atob !== 'undefined' ? atob(b64)
        : (typeof Buffer !== 'undefined' ? Buffer.from(b64, 'base64').toString('binary') : '');
      var u8 = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
      return u8;
    },

    _exportIdentityKeyPair: async function (kp) {
      if (!kp) return null;
      var rec = { publicKeyB64: kp.publicKeyB64 || '' };
      if (kp.privateKey && global.crypto && global.crypto.subtle) {
        try {
          rec.privateKeyJwk = await global.crypto.subtle.exportKey('jwk', kp.privateKey);
        } catch (e) {}
        if (!rec.privateKeyJwk) {
          try {
            var pkcs8 = await global.crypto.subtle.exportKey('pkcs8', kp.privateKey);
            rec.privateKeyPkcs8 = Engine._u8ToB64(new Uint8Array(pkcs8));
          } catch (e) {}
        }
      }
      if (kp.seed) {
        rec.seedB64 = Engine._u8ToB64(kp.seed instanceof Uint8Array ? kp.seed : new Uint8Array(kp.seed));
      }
      return rec;
    },

    _deriveIdentityWrapSecret: function (handleHash, phraseWords) {
      var canonP = Array.isArray(phraseWords)
        ? phraseWords.join(' ').trim().toLowerCase().replace(/\s+/g, ' ')
        : String(phraseWords || '').trim().toLowerCase().replace(/\s+/g, ' ');
      return global.JCA.sha256('jchatt:v3:idwrap:' + String(handleHash || '') + ':' + canonP);
    },

    _wrapIdentityKey: async function (keyRecord, handleHash, phraseWords) {
      if (!keyRecord || !global.JCA) return '';
      var secret = Engine._deriveIdentityWrapSecret(handleHash, phraseWords);
      if (global.JCA.encryptMessagePayload) {
        try {
          return await global.JCA.encryptMessagePayload(keyRecord, secret);
        } catch (e) {}
      }
      if (global.JCA.sealJson) {
        return 'wrap:stream:' + global.JCA.sealJson(keyRecord, secret);
      }
      return '';
    },

    _unwrapIdentityKey: async function (wrappedStr, handleHash, phraseWords) {
      if (!wrappedStr || typeof wrappedStr !== 'string' || !global.JCA) return null;
      var secret = Engine._deriveIdentityWrapSecret(handleHash, phraseWords);
      try {
        if (wrappedStr.indexOf('wrap:stream:') === 0 && global.JCA.openJson) {
          return global.JCA.openJson(wrappedStr.slice(12), secret);
        }
        if (global.JCA.decryptMessagePayload) {
          return await global.JCA.decryptMessagePayload(wrappedStr, secret);
        }
      } catch (e) {}
      return null;
    },

    _persistIdentityKeyLocal: function (uid, keyRecord) {
      if (!uid || !keyRecord) return;
      try {
        localStorage.setItem('jchatt_identity_key_' + uid, JSON.stringify(keyRecord));
      } catch (e) {}
      idbPut('identityKey_' + uid, keyRecord).catch(function () {});
    },

    _loadIdentityKeyLocal: async function (uid) {
      if (!uid) return null;
      try {
        var raw = localStorage.getItem('jchatt_identity_key_' + uid);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      try {
        var idbVal = await idbGet('identityKey_' + uid);
        if (idbVal) {
          try { localStorage.setItem('jchatt_identity_key_' + uid, JSON.stringify(idbVal)); } catch (e) {}
          return idbVal;
        }
      } catch (e) {}
      return null;
    },

    getMyIdentityKeyPair: async function () {
      if (!Engine.uid) return null;
      return Engine._loadIdentityKeyLocal(Engine.uid);
    },

    fetchPeerIdentityKey: async function (peerUid) {
      if (!peerUid || !Engine.db) return '';
      var cached = Engine.peerPresence[peerUid] && Engine.peerPresence[peerUid].identityPubKey;
      if (cached) return cached;
      try {
        var ref = Engine.db.ref('v2/users/' + peerUid);
        if (!ref || typeof ref.once !== 'function') return '';
        var snap = await ref.once('value');
        var val = snap && snap.val ? snap.val() : null;
        if (val) {
          Engine.peerPresence[peerUid] = Object.assign({}, Engine.peerPresence[peerUid] || {}, val);
          if (val.identityPubKey) {
            Object.keys(Engine.chats || {}).forEach(function (cid) {
              var ch = Engine.chats[cid];
              if (ch && ch.peerUid === peerUid) {
                ch.peerIdentityPubKey = val.identityPubKey;
              }
            });
            Engine._emit('presence');
            return val.identityPubKey;
          }
        }
      } catch (e) {}
      return '';
    },

    getSafetyNumbers: function (chatId) {
      var chat = (Engine.chats && Engine.chats[chatId]) || {};
      var peerUid = chat.peerUid || chat.id || chatId;
      var myPub = (Engine.me && Engine.me.identityPubKey) || '';
      var peerPub = chat.peerIdentityPubKey
        || (chat.peerUid && Engine.peerPresence[chat.peerUid] && Engine.peerPresence[chat.peerUid].identityPubKey)
        || '';
      if (myPub && peerPub) {
        return global.JCA.safetyNumbers(Engine.uid, peerUid, myPub, peerPub);
      }
      return global.JCA.safetyNumbers(Engine.uid, peerUid);
    },

    init: function () {
      if (Engine.ready) return true;
      if (!global.firebase) throw new Error('Firebase SDK failed to load');
      Engine.app = firebase.apps && firebase.apps.length
        ? firebase.app()
        : firebase.initializeApp(FIREBASE_CONFIG);
      Engine.auth = firebase.auth();
      Engine.db = firebase.database();
      Engine.ready = true;

      // Hydrate chats, messages, and outbox from IndexedDB asynchronously in case localStorage quota evicted older entries
      idbGet('chats').then(function (idbChats) {
        if (idbChats && typeof idbChats === 'object' && (!Engine._initialChatsLoaded || !Object.keys(Engine.chats || {}).length)) {
          var chatsChanged = false;
          Object.keys(idbChats).forEach(function (cid) {
            var idbCh = idbChats[cid];
            if (!idbCh) return;
            var curCh = Engine.chats[cid];
            if (!curCh) {
              Engine.chats[cid] = idbCh;
              chatsChanged = true;
            } else if ((idbCh.lastTs || 0) > (curCh.lastTs || 0)) {
              Engine.chats[cid] = Object.assign({}, idbCh, curCh);
              chatsChanged = true;
            }
          });
          if (chatsChanged) Engine._emit('chats');
        }
      }).catch(function () {});

      idbGet('messages').then(function (idbMsgs) {
        if (idbMsgs && typeof idbMsgs === 'object') {
          var msgsChanged = false;
          Object.keys(idbMsgs).forEach(function (cid) {
            var idbBox = idbMsgs[cid];
            if (!idbBox || typeof idbBox !== 'object') return;
            if (!Engine.messagesByChat[cid]) Engine.messagesByChat[cid] = {};
            Object.keys(idbBox).forEach(function (mid) {
              var idbMsg = idbBox[mid];
              if (!idbMsg) return;
              var curMsg = Engine.messagesByChat[cid][mid];
              if (!curMsg) {
                Engine.messagesByChat[cid][mid] = idbMsg;
                msgsChanged = true;
              } else {
                if (curMsg._mediaStrippedFromLs) {
                  delete curMsg._mediaStrippedFromLs;
                  msgsChanged = true;
                }
                if (!curMsg.imgData && idbMsg.imgData) { curMsg.imgData = idbMsg.imgData; msgsChanged = true; }
                if (!curMsg.audioData && idbMsg.audioData) { curMsg.audioData = idbMsg.audioData; msgsChanged = true; }
                if (curMsg.doc && !curMsg.doc.data && idbMsg.doc && idbMsg.doc.data) {
                  curMsg.doc = Object.assign({}, curMsg.doc, { data: idbMsg.doc.data });
                  delete curMsg.doc._strippedFromLs;
                  msgsChanged = true;
                }
              }
            });
          });
          if (msgsChanged) Engine._emit('messages');
        }
      }).catch(function () {});

      idbGet('outbox').then(function (idbOut) {
        if (idbOut && typeof idbOut === 'object') {
          var merged = false;
          Object.keys(idbOut).forEach(function (mid) {
            if (!Engine.outboxByMsgId[mid] && idbOut[mid]) {
              Engine.outboxByMsgId[mid] = idbOut[mid];
              var cId = idbOut[mid].chatId;
              if (cId && idbOut[mid].record) {
                if (!Engine.pendingByChat[cId]) Engine.pendingByChat[cId] = {};
                Engine.pendingByChat[cId][mid] = Object.assign({}, idbOut[mid].record, { _optimistic: true, _queued: true });
              }
              merged = true;
            }
          });
          if (merged) Engine._emit('messages');
        }
      }).catch(function () {});

      Engine.drainNativeSyncCache();

      Engine._connRef = Engine.db.ref('.info/connected');
      Engine._connRef.on('value', function (snap) {
        Engine.connected = !!snap.val();
        if (Engine.connected && Engine.uid) {
          var presRef = Engine.db.ref('v2/users/' + Engine.uid);
          presRef.onDisconnect().update({
            online: false,
            lastSeen: firebase.database.ServerValue.TIMESTAMP
          }).catch(function () {});
          presRef.update({
            online: true,
            lastSeen: firebase.database.ServerValue.TIMESTAMP
          }).catch(function () {});
          Engine.syncDeltaNow('connected');
        }
        Engine._emit('connection');
      });

      if (!Engine._lifecycleBound && typeof global.addEventListener === 'function') {
        Engine._lifecycleBound = true;
        global.addEventListener('online', function () {
          try { if (Engine.db) Engine.db.goOnline(); } catch (e) {}
          Engine.connected = true;
          Engine._emit('connection');
          Engine.syncDeltaNow('online');
        });
        global.addEventListener('offline', function () {
          Engine.connected = false;
          Engine._emit('connection');
        });
        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', function () {
            if (!document.hidden) Engine.onAppResume();
          });
        }
        global.addEventListener('focus', function () {
          Engine.onAppResume();
        });
        if (_syncChannel) {
          _syncChannel.onmessage = function (ev) {
            var d = ev && ev.data;
            if (!d) return;
            if (d.kind === 'outbox_flushed' || d.kind === 'outbox_updated') {
              Engine.outboxByMsgId = loadOutboxMirror();
              Engine.pendingByChat = {};
              Object.keys(Engine.outboxByMsgId).forEach(function (mid) {
                var ent = Engine.outboxByMsgId[mid];
                if (ent && ent.chatId && ent.record) {
                  if (!Engine.pendingByChat[ent.chatId]) Engine.pendingByChat[ent.chatId] = {};
                  Engine.pendingByChat[ent.chatId][mid] = Object.assign({}, ent.record, { _optimistic: true, _queued: true });
                }
              });
              try {
                var lsMsgs = JSON.parse(localStorage.getItem('jchatt_cache_msgs') || '{}');
                Object.keys(lsMsgs).forEach(function (cid) {
                  if (!Engine.messagesByChat[cid]) Engine.messagesByChat[cid] = {};
                  Object.assign(Engine.messagesByChat[cid], lsMsgs[cid] || {});
                });
              } catch (e) {}
              if (d.kind === 'outbox_flushed') Engine.syncDeltaNow('tab_sync');
              Engine._emit('messages');
              Engine._emit('chats');
            } else if (d.kind === 'chat_cache_updated') {
              try {
                var nextChats = JSON.parse(localStorage.getItem('jchatt_cache_chats') || '{}');
                if (nextChats && Object.keys(nextChats).length) {
                  Engine.chats = Object.assign({}, Engine.chats || {}, nextChats);
                }
                var nextMsgs = JSON.parse(localStorage.getItem('jchatt_cache_msgs') || '{}');
                if (nextMsgs && Object.keys(nextMsgs).length) {
                  Object.keys(nextMsgs).forEach(function (cid) {
                    if (!Engine.messagesByChat[cid]) Engine.messagesByChat[cid] = {};
                    Object.assign(Engine.messagesByChat[cid], nextMsgs[cid] || {});
                  });
                }
                Engine._emit('chats');
                Engine._emit('messages');
              } catch (e) {}
            }
          };
        }
        if (typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.addEventListener) {
          navigator.serviceWorker.addEventListener('message', function (ev) {
            var m = ev && ev.data;
            if (!m) return;
            if (m.type === 'OUTBOX_FLUSHED') {
              Engine.outboxByMsgId = loadOutboxMirror();
              Engine.syncDeltaNow('sw_flushed');
            }
          });
        }
      }

      if (!Engine._syncWatchdog) {
        Engine._syncWatchdog = setInterval(function () {
          if (typeof navigator !== 'undefined' && !navigator.onLine) return;
          if (!Engine.uid) return;
          if (Engine.getOutboxCount() > 0) {
            if (!Engine.connected && Engine.db) {
              try { Engine.db.goOffline(); Engine.db.goOnline(); } catch (e) {}
            }
            Engine.flushOutbox();
          } else if (Engine.connected && (Date.now() - Engine.lastSyncAt > 45000)) {
            Engine.syncDeltaNow('watchdog');
          }
        }, 12000);
      }

      if (!Engine._vanishTimer) {
        Engine._vanishTimer = setInterval(Engine._sweepExpiredMessages.bind(Engine), 1000);
      }
      if (_savedAcc && _savedAcc.email && _savedAcc.password) {
        setTimeout(function () {
          if (Engine.auth && !Engine.auth.currentUser) {
            Engine.auth.signInWithEmailAndPassword(_savedAcc.email, _savedAcc.password).catch(function () {});
          }
        }, 80);
      }
      return true;
    },

    getOutboxCount: function () {
      return Object.keys(Engine.outboxByMsgId || {}).length;
    },

    getSyncStatus: function () {
      var online = (typeof navigator === 'undefined') || navigator.onLine !== false;
      return {
        online: online,
        connected: !!Engine.connected,
        syncing: !!Engine.syncing,
        pendingCount: Engine.getOutboxCount(),
        lastSyncAt: Engine.lastSyncAt || 0
      };
    },

    onAppResume: function () {
      Engine.drainNativeSyncCache();
      if (typeof navigator !== 'undefined' && navigator.onLine !== false && Engine.db) {
        if (!Engine.connected) {
          try { Engine.db.goOffline(); Engine.db.goOnline(); } catch (e) {}
        }
        Engine.syncDeltaNow('resume');
      }
      try {
        if (global.AndroidSync && global.AndroidSync.triggerNativeSyncNow) {
          global.AndroidSync.triggerNativeSyncNow();
        }
      } catch (e) {}
    },

    drainNativeSyncCache: function () {
      try {
        if (!global.AndroidSync || !global.AndroidSync.drainNativeSyncCache) return;
        var raw = global.AndroidSync.drainNativeSyncCache();
        if (!raw) return;
        var data = JSON.parse(raw);
        var changed = false;
        if (data && data.chats && typeof data.chats === 'object') {
          Object.keys(data.chats).forEach(function (cid) {
            var ch = data.chats[cid];
            if (ch && (!Engine.chats[cid] || (ch.lastTs || 0) >= (Engine.chats[cid].lastTs || 0))) {
              Engine.chats[cid] = Object.assign({}, Engine.chats[cid] || {}, ch);
              changed = true;
            }
          });
        }
        if (data && data.messages && typeof data.messages === 'object') {
          Object.keys(data.messages).forEach(function (cid) {
            if (!Engine.messagesByChat[cid]) Engine.messagesByChat[cid] = {};
            var box = data.messages[cid];
            Object.keys(box).forEach(function (mid) {
              var m = box[mid];
              if (m && !Engine.messagesByChat[cid][mid]) {
                Engine.messagesByChat[cid][mid] = m;
                changed = true;
              }
            });
          });
        }
        if (changed) {
          try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(Engine.chats)); } catch (e) {}
          Engine._saveMsgsCache();
          Engine._emit('chats');
          Engine._emit('messages');
        }
      } catch (e) {}
    },

    flushOutbox: async function () {
      if (Engine._flushingOutbox || !Engine.uid || !Engine.db) return;
      var ids = Object.keys(Engine.outboxByMsgId || {});
      if (!ids.length) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      Engine._flushingOutbox = true;
      Engine.syncing = true;
      Engine._emit('sync_state');
      try {
        ids.sort(function (a, b) {
          return ((Engine.outboxByMsgId[a] && Engine.outboxByMsgId[a].createdAt) || 0)
            - ((Engine.outboxByMsgId[b] && Engine.outboxByMsgId[b].createdAt) || 0);
        });
        for (var i = 0; i < ids.length; i++) {
          var mid = ids[i];
          var ent = Engine.outboxByMsgId[mid];
          if (!ent || !ent.sdkPatch) {
            delete Engine.outboxByMsgId[mid];
            continue;
          }
          try {
            var up = Object.assign({}, ent.sdkPatch);
            var msgPath = 'v2/messages/' + ent.chatId + '/' + mid + '/ts';
            if (up['v2/messages/' + ent.chatId + '/' + mid]) {
              up['v2/messages/' + ent.chatId + '/' + mid] = Object.assign({}, up['v2/messages/' + ent.chatId + '/' + mid], {
                ts: firebase.database.ServerValue.TIMESTAMP
              });
            }
            up['v2/userChats/' + Engine.uid + '/' + ent.chatId + '/lastTs'] = firebase.database.ServerValue.TIMESTAMP;
            (ent.recipients || []).forEach(function (rUid) {
              up['v2/userChats/' + rUid + '/' + ent.chatId + '/lastTs'] = firebase.database.ServerValue.TIMESTAMP;
              up['v2/userChats/' + rUid + '/' + ent.chatId + '/unread'] = firebase.database.ServerValue.increment(1);
            });
            await Promise.race([
              Engine.db.ref().update(up),
              new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 5000); })
            ]);
            if (Engine.pendingByChat[ent.chatId]) delete Engine.pendingByChat[ent.chatId][mid];
            if (ent.record) {
              if (!Engine.messagesByChat[ent.chatId]) Engine.messagesByChat[ent.chatId] = {};
              Engine.messagesByChat[ent.chatId][mid] = ent.record;
              Engine._saveMsgsCache();
            }
            delete Engine.outboxByMsgId[mid];
            saveOutboxMirror(Engine.outboxByMsgId);
            try {
              if (global.AndroidSync && global.AndroidSync.removeOutbox) global.AndroidSync.removeOutbox(mid);
            } catch (e) {}
            broadcastSync('outbox_flushed', { chatId: ent.chatId, msgId: mid });
          } catch (err) {
            break;
          }
        }
      } finally {
        Engine._flushingOutbox = false;
        Engine.syncing = false;
        Engine._emit('messages');
        Engine._emit('sync_state');
      }
    },

    syncDeltaNow: async function (reason) {
      if (!Engine.uid || !Engine.db) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      Engine.syncing = true;
      Engine._emit('sync_state');
      try {
        await Engine.flushOutbox();
        var chatsSnap = await Promise.race([
          Engine.db.ref('v2/userChats/' + Engine.uid).once('value'),
          new Promise(function (_, rej) { setTimeout(function () { rej(new Error('sync_timeout')); }, 6000); })
        ]);
        var allChats = (chatsSnap && chatsSnap.val()) || {};
        var changedIds = [];
        for (var cid of Object.keys(allChats)) {
          var ch = allChats[cid];
          if (!ch) continue;
          if (ch.lastCipher && global.JCA && global.JCA.decryptMessagePayload) {
            try {
              var decPrev = await global.JCA.decryptMessagePayload(ch.lastCipher, Engine.getChatKey(cid, ch));
              if (decPrev && typeof decPrev === 'object' && (decPrev.text || decPrev.kind)) {
                ch.lastText = Engine._msgPreview(decPrev);
              }
            } catch (e) {}
          }
          if (ch.peerUid && ch.peerIdentityPubKey) {
            Engine.peerPresence[ch.peerUid] = Object.assign({}, Engine.peerPresence[ch.peerUid] || {}, { identityPubKey: ch.peerIdentityPubKey });
          } else if (ch.peerUid && !(Engine.peerPresence[ch.peerUid] && Engine.peerPresence[ch.peerUid].identityPubKey)) {
            Engine.fetchPeerIdentityKey(ch.peerUid).catch(function () {});
          }
          var localBox = Engine.messagesByChat[cid] || {};
          if (ch.lastMsgId && !localBox[ch.lastMsgId]) {
            changedIds.push(cid);
          }
          if (ch.lastMsgId && ch.lastFrom && ch.lastFrom !== Engine.uid) {
            Engine.db.ref('v2/messages/' + cid + '/' + ch.lastMsgId + '/deliveredTo/' + Engine.uid).set(true).catch(function () {});
          }
        }
        Engine.chats = allChats;
        try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(allChats)); } catch (e) {}
        idbPut('chats', allChats).catch(function () {});

        // Fetch missed message bodies in background even for chats user hasn't tapped open yet!
        for (var j = 0; j < changedIds.length; j++) {
          var cId = changedIds[j];
          try {
            var mSnap = await Engine.db.ref('v2/messages/' + cId).orderByChild('ts').limitToLast(40).once('value');
            var mVal = (mSnap && mSnap.val()) || {};
            if (!Engine.messagesByChat[cId]) Engine.messagesByChat[cId] = {};
            var k = Engine.getChatKey(cId, allChats[cId]);
            var mKeys = Object.keys(mVal);
            for (var x = 0; x < mKeys.length; x++) {
              var mid = mKeys[x];
              var mv = mVal[mid];
              if (!mv) continue;
              mv.id = mv.id || mid;
              if (mv.cipher && global.JCA && global.JCA.decryptMessagePayload) {
                try {
                  var d = await global.JCA.decryptMessagePayload(mv.cipher, k);
                  if (d && typeof d === 'object') Object.assign(mv, d);
                } catch (e) {}
              }
              if (mv.from !== Engine.uid && (!mv.deliveredTo || !mv.deliveredTo[Engine.uid])) {
                Engine.db.ref('v2/messages/' + cId + '/' + mv.id + '/deliveredTo/' + Engine.uid).set(true).catch(function () {});
              }
              Engine.messagesByChat[cId][mv.id] = mv;
            }
          } catch (e) {}
        }
        if (changedIds.length) {
          Engine._saveMsgsCache();
          broadcastSync('chat_cache_updated', { reason: reason });
          Engine._emit('messages');
        }
        Engine.lastSyncAt = Date.now();
        Engine._emit('chats');
      } catch (e) {
      } finally {
        Engine.syncing = false;
        Engine._emit('sync_state');
      }
    },

    onChange: function (fn) {
      Engine.listeners.add(fn);
      return function () { Engine.listeners.delete(fn); };
    },

    _emit: function (reason, detail) {
      Engine.listeners.forEach(function (fn) {
        try { fn(reason, detail); } catch (e) { console.error('[Engine listener]', e); }
      });
    },

    watchAuth: function (cb) {
      Engine.init();
      if (Engine._authUnsub) Engine._authUnsub();
      if (Engine._idTokenUnsub) Engine._idTokenUnsub();
      Engine._idTokenUnsub = Engine.auth.onIdTokenChanged(function (user) {
        if (!user) return;
        user.getIdToken().then(function (tok) {
          notifySwCredentials(user.uid, tok);
          try {
            if (global.AndroidSync && global.AndroidSync.setSyncUser) {
              global.AndroidSync.setSyncUser(user.uid, tok);
            }
          } catch (e) {}
        }).catch(function () {});
      });
      Engine._authUnsub = Engine.auth.onAuthStateChanged(function (user) {
        if (user) {
          Engine.uid = user.uid;
          Engine._attachGlobalListeners(user.uid);
          Engine.syncDeltaNow('auth_ready');
          user.getIdToken().then(function (tok) {
            notifySwCredentials(user.uid, tok);
            try {
              if (global.AndroidSync && global.AndroidSync.setSyncUser) {
                global.AndroidSync.setSyncUser(user.uid, tok);
              }
            } catch (e) {}
          }).catch(function () {
            notifySwCredentials(user.uid, '');
            try {
              if (global.AndroidSync && global.AndroidSync.setSyncUser) {
                global.AndroidSync.setSyncUser(user.uid, '');
              }
            } catch (e) {}
          });
          try {
            var Cap = global.Capacitor;
            var Plugins = (Cap && Cap.Plugins) || global.Plugins;
            var Bio = Plugins && (Plugins.BiometricAuth || (Cap && Cap.Plugins && Cap.Plugins.BiometricAuth));
            if (Bio && Bio.setSyncUser) {
              Bio.setSyncUser({ uid: user.uid }).catch(function () {});
            }
          } catch (e) {}
        } else {
          // If we have a saved local account, never destroy session on transient boot state
          if (_savedAcc && _savedAcc.email && _savedAcc.password) {
            Engine.auth.signInWithEmailAndPassword(_savedAcc.email, _savedAcc.password).catch(function () {});
            return;
          }
          try {
            if (global.AndroidSync && global.AndroidSync.clearSyncUser) {
              global.AndroidSync.clearSyncUser();
            }
          } catch (e) {}
          Engine._detachAllListeners();
          Engine.uid = null;
          Engine.me = null;
        }
        if (cb) cb(user);
      });
    },

    // --- 1. Authentication & Private ID Management ---
    createAccount: async function (opts) {
      Engine.init();
      var handle = global.JCA.normalizeHandle(opts.handle);
      if (!handle || handle.length < 4) {
        return { error: 'invalid_handle', message: 'Private ID must be at least 3 characters (e.g. @alex.r).' };
      }
      var phrase = Array.isArray(opts.phrase) ? opts.phrase : global.JCA.generatePhrase();
      var cred = global.JCA.deriveCredentials(handle, phrase);
      var avatar = opts.avatar || global.JCA.pickAvatar(handle);
      var displayName = (opts.name || handle.replace(/^@/, '')).trim();
      var bio = (opts.bio || 'Available on JChatt').trim();

      try {
        var res = await Engine.auth.createUserWithEmailAndPassword(cred.email, cred.password);
        var uid = res.user.uid;
        Engine.uid = uid;

        var identityPubKey = '';
        var wrappedIdentityKey = '';
        var identityKeyRecord = null;
        if (global.JCA && global.JCA.generateIdentityKeyPair) {
          try {
            var kp = await global.JCA.generateIdentityKeyPair();
            identityKeyRecord = await Engine._exportIdentityKeyPair(kp);
            if (identityKeyRecord && identityKeyRecord.publicKeyB64) {
              identityPubKey = identityKeyRecord.publicKeyB64;
              Engine._persistIdentityKeyLocal(uid, identityKeyRecord);
              wrappedIdentityKey = await Engine._wrapIdentityKey(identityKeyRecord, cred.handleHash, phrase);
            }
          } catch (e) {}
        }

        var profile = {
          uid: uid,
          handle: cred.handle,
          handleHash: cred.handleHash,
          name: displayName,
          bio: bio,
          avatar: avatar,
          identityPubKey: identityPubKey,
          wrappedIdentityKey: wrappedIdentityKey,
          masks: opts.masks || [
            { id: 'main', name: displayName, handle: cred.handle, bio: bio, active: true }
          ],
          online: true,
          lastSeen: firebase.database.ServerValue.TIMESTAMP,
          createdAt: firebase.database.ServerValue.TIMESTAMP
        };
        await Engine.db.ref().update((function () {
          var up = {};
          up['v2/users/' + uid] = profile;
          up['v2/handles/' + cred.handleHash] = {
            uid: uid,
            handle: cred.handle,
            name: displayName,
            bio: bio,
            avatar: avatar,
            identityPubKey: identityPubKey,
            createdAt: firebase.database.ServerValue.TIMESTAMP
          };
          return up;
        })());
        Engine.me = Object.assign({}, profile, { createdAt: Date.now(), lastSeen: Date.now() });
        var savedAccount = {
          uid: uid,
          handle: cred.handle,
          handleHash: cred.handleHash,
          email: cred.email,
          password: cred.password,
          phrase: phrase,
          phraseStr: Array.isArray(phrase) ? phrase.join(' ') : String(phrase),
          name: displayName,
          bio: bio,
          avatar: avatar,
          identityPubKey: identityPubKey,
          savedAt: Date.now()
        };
        _savedAcc = savedAccount;
        try {
          localStorage.setItem('jchatt_saved_account', JSON.stringify(savedAccount));
          localStorage.setItem('jchatt_last_handle', cred.handle);
          localStorage.setItem('jchatt_cache_me', JSON.stringify(Engine.me));
          
          // Telegram/WhatsApp Multi-Account Registry
          var allAcc = [];
          try { allAcc = JSON.parse(localStorage.getItem('jchatt_all_accounts') || '[]'); } catch (e) {}
          allAcc = allAcc.filter(function (a) { return a.uid !== uid && a.handle !== cred.handle; });
          allAcc.unshift(savedAccount);
          localStorage.setItem('jchatt_all_accounts', JSON.stringify(allAcc));

          if (global.AndroidSync && global.AndroidSync.setSavedAccount) {
            global.AndroidSync.setSavedAccount(JSON.stringify(savedAccount));
          }
        } catch (e) {}
        Engine._attachGlobalListeners(uid);
        return { ok: true, uid: uid, profile: Engine.me, phrase: phrase };
      } catch (err) {
        return mapAuthError(err);
      }
    },

    restoreAccount: async function (handleRaw, phraseText) {
      Engine.init();
      var handle = global.JCA.normalizeHandle(handleRaw);
      if (!handle) {
        return { error: 'invalid_handle', message: 'Enter your private ID (for example @alex.r).' };
      }
      var words = String(phraseText || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (words.length < 6) {
        return { error: 'bad_phrase', message: 'Enter your 12-word recovery phrase.' };
      }
      var cred = global.JCA.deriveCredentials(handle, words);
      try {
        var res = await Engine.auth.signInWithEmailAndPassword(cred.email, cred.password);
        var uid = res.user.uid;
        Engine.uid = uid;
        var profile = await Engine.ensureProfile(uid, cred);

        // Restore or initialize wrapped ECDH identity keypair for consistent safety numbers across devices
        var identityKeyRec = null;
        if (profile && profile.wrappedIdentityKey) {
          identityKeyRec = await Engine._unwrapIdentityKey(profile.wrappedIdentityKey, cred.handleHash, words);
        }
        if (!identityKeyRec || !identityKeyRec.publicKeyB64) {
          identityKeyRec = await Engine._loadIdentityKeyLocal(uid);
        }
        if ((!identityKeyRec || !identityKeyRec.publicKeyB64) && global.JCA && global.JCA.generateIdentityKeyPair) {
          try {
            var kpNew = await global.JCA.generateIdentityKeyPair();
            identityKeyRec = await Engine._exportIdentityKeyPair(kpNew);
          } catch (e) {}
        }
        if (identityKeyRec && identityKeyRec.publicKeyB64) {
          Engine._persistIdentityKeyLocal(uid, identityKeyRec);
          var needsPubUpdate = !profile || profile.identityPubKey !== identityKeyRec.publicKeyB64 || !profile.wrappedIdentityKey;
          if (profile) profile.identityPubKey = identityKeyRec.publicKeyB64;
          if (needsPubUpdate) {
            try {
              var wrapped = await Engine._wrapIdentityKey(identityKeyRec, cred.handleHash, words);
              var ikUp = {};
              ikUp['v2/users/' + uid + '/identityPubKey'] = identityKeyRec.publicKeyB64;
              if (wrapped) {
                ikUp['v2/users/' + uid + '/wrappedIdentityKey'] = wrapped;
                if (profile) profile.wrappedIdentityKey = wrapped;
              }
              ikUp['v2/handles/' + cred.handleHash + '/identityPubKey'] = identityKeyRec.publicKeyB64;
              await Engine.db.ref().update(ikUp);
            } catch (e) {}
          }
          if (Engine.me) Engine.me.identityPubKey = identityKeyRec.publicKeyB64;
        }

        var savedAccount = {
          uid: uid,
          handle: cred.handle,
          handleHash: cred.handleHash,
          email: cred.email,
          password: cred.password,
          phrase: words,
          phraseStr: words.join(' '),
          name: (profile && profile.name) || cred.handle.replace(/^@/, ''),
          bio: (profile && profile.bio) || '',
          avatar: (profile && profile.avatar) || global.JCA.pickAvatar(cred.handle),
          identityPubKey: (profile && profile.identityPubKey) || (identityKeyRec && identityKeyRec.publicKeyB64) || '',
          savedAt: Date.now()
        };
        _savedAcc = savedAccount;
        try {
          localStorage.setItem('jchatt_saved_account', JSON.stringify(savedAccount));
          localStorage.setItem('jchatt_last_handle', cred.handle);
          localStorage.setItem('jchatt_cache_me', JSON.stringify(profile));

          // Telegram/WhatsApp Multi-Account Registry
          var allAcc = [];
          try { allAcc = JSON.parse(localStorage.getItem('jchatt_all_accounts') || '[]'); } catch (e) {}
          allAcc = allAcc.filter(function (a) { return a.uid !== uid && a.handle !== cred.handle; });
          allAcc.unshift(savedAccount);
          localStorage.setItem('jchatt_all_accounts', JSON.stringify(allAcc));

          if (global.AndroidSync && global.AndroidSync.setSavedAccount) {
            global.AndroidSync.setSavedAccount(JSON.stringify(savedAccount));
          }
        } catch (e) {}
        Engine._attachGlobalListeners(uid);
        return { ok: true, uid: uid, profile: profile, phrase: words };
      } catch (err) {
        return mapAuthError(err);
      }
    },

    ensureProfile: async function (uid, fallbackCred) {
      Engine.init();
      var snap = await Engine.db.ref('v2/users/' + uid).once('value');
      var prof = snap.val();
      if (!prof && fallbackCred) {
        var dName = fallbackCred.handle.replace(/^@/, '');
        prof = {
          uid: uid,
          handle: fallbackCred.handle,
          handleHash: fallbackCred.handleHash,
          name: dName,
          bio: 'Available on JChatt',
          avatar: global.JCA.pickAvatar(fallbackCred.handle),
          masks: [{ id: 'main', name: dName, handle: fallbackCred.handle, bio: 'Available on JChatt', active: true }],
          online: true,
          lastSeen: firebase.database.ServerValue.TIMESTAMP,
          createdAt: firebase.database.ServerValue.TIMESTAMP
        };
        await Engine.db.ref('v2/users/' + uid).set(prof);
      }
      if (prof && prof.handleHash) {
        // Verify handle directory entry exists so peers can always find this user
        Engine.db.ref('v2/handles/' + prof.handleHash).once('value').then(function (hSnap) {
          if (!hSnap.exists()) {
            Engine.db.ref('v2/handles/' + prof.handleHash).set({
              uid: uid,
              handle: prof.handle,
              name: prof.name || prof.handle,
              bio: prof.bio || '',
              avatar: prof.avatar || global.JCA.pickAvatar(prof.handle),
              createdAt: firebase.database.ServerValue.TIMESTAMP
            });
          }
        }).catch(function () {});
      }
      Engine.me = prof;
      try {
        localStorage.setItem('jchatt_cache_me', JSON.stringify(prof));
        if (_savedAcc) {
          _savedAcc.name = prof.name || _savedAcc.name;
          _savedAcc.bio = prof.bio !== undefined ? prof.bio : _savedAcc.bio;
          _savedAcc.avatar = prof.avatar || _savedAcc.avatar;
          _savedAcc.masks = prof.masks || _savedAcc.masks;
          localStorage.setItem('jchatt_saved_account', JSON.stringify(_savedAcc));
          if (global.AndroidSync && global.AndroidSync.setSavedAccount) {
            global.AndroidSync.setSavedAccount(JSON.stringify(_savedAcc));
          }
        }
      } catch (e) {}
      return prof;
    },

    updateProfile: async function (patch) {
      if (!Engine.uid || !Engine.me) return;
      var next = Object.assign({}, Engine.me, patch);
      Engine.me = next;
      var up = {};
      if (patch.name !== undefined) up['v2/users/' + Engine.uid + '/name'] = patch.name;
      if (patch.bio !== undefined) up['v2/users/' + Engine.uid + '/bio'] = patch.bio;
      if (patch.avatar !== undefined) up['v2/users/' + Engine.uid + '/avatar'] = patch.avatar;
      if (patch.masks !== undefined) up['v2/users/' + Engine.uid + '/masks'] = patch.masks;
      if (Engine.me.handleHash) {
        if (patch.name !== undefined) up['v2/handles/' + Engine.me.handleHash + '/name'] = patch.name;
        if (patch.bio !== undefined) up['v2/handles/' + Engine.me.handleHash + '/bio'] = patch.bio;
        if (patch.avatar !== undefined) up['v2/handles/' + Engine.me.handleHash + '/avatar'] = patch.avatar;
      }
      await Engine.db.ref().update(up);
      try {
        localStorage.setItem('jchatt_cache_me', JSON.stringify(next));
        if (_savedAcc) {
          _savedAcc = Object.assign({}, _savedAcc, patch);
          localStorage.setItem('jchatt_saved_account', JSON.stringify(_savedAcc));
          if (global.AndroidSync && global.AndroidSync.setSavedAccount) {
            global.AndroidSync.setSavedAccount(JSON.stringify(_savedAcc));
          }
        }
      } catch (e) {}
      Engine._emit('profile');
    },

    logout: async function () {
      try {
        if (Engine.uid) {
          await Engine.db.ref('v2/users/' + Engine.uid).update({
            online: false,
            lastSeen: firebase.database.ServerValue.TIMESTAMP
          }).catch(function () {});
        }
      } finally {
        Engine._detachAllListeners();
        await Engine.auth.signOut().catch(function () {});
        _savedAcc = null;
        try {
          localStorage.removeItem('jchatt_saved_account');
          if (global.AndroidSync && global.AndroidSync.clearSavedAccount) {
            global.AndroidSync.clearSavedAccount();
          }
        } catch (e) {}
        Engine.uid = null;
        Engine.me = null;
        Engine._resetMirrors();
        Engine._emit('logout');
      }
    },

    burnAccount: async function () {
      if (!Engine.uid || !Engine.auth.currentUser) return;
      var uid = Engine.uid;
      var hHash = Engine.me && Engine.me.handleHash;
      var up = {};
      up['v2/users/' + uid] = null;
      up['v2/userChats/' + uid] = null;
      up['v2/callLogs/' + uid] = null;
      up['v2/calls/' + uid] = null;
      up['v2/blocked/' + uid] = null;
      if (hHash) up['v2/handles/' + hHash] = null;
      await Engine.db.ref().update(up).catch(function () {});
      try {
        await Engine.auth.currentUser.delete();
      } catch (e) {
        await Engine.auth.signOut().catch(function () {});
      }
      Engine._detachAllListeners();
      Engine.uid = null;
      Engine.me = null;
      Engine._resetMirrors();
      Engine._emit('burn');
    },

    // --- 2. Device Pairing (/v2/pairings) & One-Time Invites (/v2/invites) ---
    createPairingCode: async function (phraseWords) {
      if (!Engine.uid || !Engine.me) throw new Error('Not signed in');
      var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      var partA = '', partB = '';
      for (var i = 0; i < 4; i++) {
        partA += chars[Math.floor(Math.random() * chars.length)];
        partB += chars[Math.floor(Math.random() * chars.length)];
      }
      var code = partA + '-' + partB;
      var pairId = 'pair_' + partA;
      var localIk = await Engine._loadIdentityKeyLocal(Engine.uid);
      var box = global.JCA.sealJson({
        h: Engine.me.handle,
        p: Array.isArray(phraseWords) ? phraseWords.join(' ') : String(phraseWords || ''),
        ik: localIk || null,
        ts: Date.now()
      }, partB + ':jchatt:pair');
      await Engine.db.ref('v2/pairings/' + pairId).set({
        box: box,
        handle: Engine.me.handle,
        ts: firebase.database.ServerValue.TIMESTAMP
      });
      return { code: code, pairId: pairId };
    },

    claimPairingCode: async function (rawCode) {
      Engine.init();
      var cleaned = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleaned.length !== 8) {
        return { error: 'bad_code', message: 'Enter an 8-character pairing code (e.g. ABCD-EF23).' };
      }
      var partA = cleaned.slice(0, 4), partB = cleaned.slice(4, 8);
      var pairId = 'pair_' + partA;
      try {
        var snap = await Engine.db.ref('v2/pairings/' + pairId).once('value');
        var val = snap.val();
        if (!val || !val.box) {
          return { error: 'not_found', message: 'Pairing code expired or already used.' };
        }
        var payload = global.JCA.openJson(val.box, partB + ':jchatt:pair');
        var res = await Engine.restoreAccount(payload.h, payload.p);
        if (res.ok) {
          if (payload.ik && payload.ik.publicKeyB64 && (!res.profile || !res.profile.identityPubKey || res.profile.identityPubKey === payload.ik.publicKeyB64)) {
            Engine._persistIdentityKeyLocal(res.uid, payload.ik);
            if (Engine.me) Engine.me.identityPubKey = payload.ik.publicKeyB64;
            if (res.profile) res.profile.identityPubKey = payload.ik.publicKeyB64;
            if (_savedAcc) {
              _savedAcc.identityPubKey = payload.ik.publicKeyB64;
              try { localStorage.setItem('jchatt_saved_account', JSON.stringify(_savedAcc)); } catch (e) {}
            }
          }
          Engine.db.ref('v2/pairings/' + pairId).remove().catch(function () {});
        }
        return res;
      } catch (err) {
        return { error: 'decrypt_failed', message: 'Invalid or expired device link code.' };
      }
    },

    claimPairCode: function (rawCode) {
      return Engine.claimPairingCode(rawCode);
    },

    createInviteLink: async function (singleUse) {
      if (!Engine.uid || !Engine.me) throw new Error('Sign in required');
      var token = 'inv_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      await Engine.db.ref('v2/invites/' + token).set({
        token: token,
        uid: Engine.uid,
        handle: Engine.me.handle,
        name: Engine.me.name,
        avatar: Engine.me.avatar || '',
        maxUses: singleUse === false ? 25 : 1,
        used: 0,
        ts: firebase.database.ServerValue.TIMESTAMP
      });
      var base = (global.location && global.location.origin && global.location.origin.indexOf('http') === 0)
        ? (global.location.origin + global.location.pathname)
        : 'https://jjcodersjchatt.web.app/';
      return { token: token, url: base + '?invite=' + encodeURIComponent(token) };
    },

    peekInvite: async function (token) {
      Engine.init();
      var snap = await Engine.db.ref('v2/invites/' + token).once('value');
      return snap.val();
    },

    claimInvite: async function (token) {
      Engine.init();
      if (!Engine.uid) return { error: 'auth_required', message: 'Create or sign into your account first.' };
      var snap = await Engine.db.ref('v2/invites/' + token).once('value');
      var inv = snap.val();
      if (!inv || !inv.uid) return { error: 'not_found', message: 'Invite link invalid or expired.' };
      if (inv.uid === Engine.uid) return { error: 'self', message: 'That is your own invite link.' };
      if ((inv.used || 0) >= (inv.maxUses || 1)) {
        return { error: 'used', message: 'This one-time invite link has already been used.' };
      }
      var chatId = await Engine.startDmWith({
        uid: inv.uid,
        handle: inv.handle,
        name: inv.name,
        avatar: inv.avatar
      });
      var ref = Engine.db.ref('v2/invites/' + token);
      if ((inv.maxUses || 1) <= 1) {
        ref.remove().catch(function () {});
      } else {
        ref.child('used').transaction(function (n) { return (n || 0) + 1; }).catch(function () {});
      }
      return { ok: true, chatId: chatId, peer: inv };
    },

    // --- 3. Peer Lookup & Real Chats ---
    lookupHandle: async function (rawHandle) {
      Engine.init();
      var canon = global.JCA.normalizeHandle(rawHandle);
      if (!canon) return null;
      var hHash = global.JCA.sha256('jchatt:v2:handle:' + canon).slice(0, 32);
      var snap = await Engine.db.ref('v2/handles/' + hHash).once('value');
      var entry = snap.val();
      if (!entry || !entry.uid) return null;
      try {
        var uSnap = await Engine.db.ref('v2/users/' + entry.uid).once('value');
        if (uSnap.exists()) return uSnap.val();
      } catch (e) {}
      return entry;
    },

    dmChatId: function (uidA, uidB) {
      return 'dm_' + [String(uidA), String(uidB)].sort().join('__');
    },

    getChatKey: function (chatId, chat) {
      if (chatId && typeof chatId === 'string' && chatId.indexOf('dm_') === 0) {
        var raw = chatId.replace(/^dm_/, '');
        var parts = raw.split('__');
        if (parts.length >= 2) {
          return [String(parts[0]), String(parts[1])].sort().join(':');
        }
      }
      chat = chat || (Engine.chats && Engine.chats[chatId]);
      if (chat && chat.peerUid && Engine.uid) {
        return [String(Engine.uid), String(chat.peerUid)].sort().join(':');
      }
      return 'jchatt:chat:' + (chatId || 'global');
    },

    startDmWith: async function (peer) {
      if (!Engine.uid || !Engine.me) throw new Error('Not signed in');
      if (!peer || !peer.uid) throw new Error('Peer UID missing');
      if (peer.uid === Engine.uid) throw new Error('Cannot start a chat with yourself');
      var chatId = Engine.dmChatId(Engine.uid, peer.uid);
      var existing = Engine.chats[chatId];
      var peerPub = peer.identityPubKey || (Engine.peerPresence[peer.uid] && Engine.peerPresence[peer.uid].identityPubKey) || '';
      if (!peerPub) {
        peerPub = await Engine.fetchPeerIdentityKey(peer.uid).catch(function () { return ''; });
      }
      if (peerPub) {
        Engine.peerPresence[peer.uid] = Object.assign({}, Engine.peerPresence[peer.uid] || {}, { identityPubKey: peerPub });
      }
      if (!existing) {
        var up = {};
        var nowTs = firebase.database.ServerValue.TIMESTAMP;
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/id'] = chatId;
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/kind'] = 'dm';
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/peerUid'] = peer.uid;
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/handle'] = peer.handle || '';
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/name'] = peer.name || peer.handle || 'Contact';
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/avatar'] = peer.avatar || global.JCA.pickAvatar(peer.handle || peer.uid);
        if (peerPub) up['v2/userChats/' + Engine.uid + '/' + chatId + '/peerIdentityPubKey'] = peerPub;
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastTs'] = Date.now();
        up['v2/userChats/' + Engine.uid + '/' + chatId + '/unread'] = 0;

        // Also seed peer's inbox row so both sides see the thread cleanly (preserve peer local flags via child path updates)
        up['v2/userChats/' + peer.uid + '/' + chatId + '/id'] = chatId;
        up['v2/userChats/' + peer.uid + '/' + chatId + '/kind'] = 'dm';
        up['v2/userChats/' + peer.uid + '/' + chatId + '/peerUid'] = Engine.uid;
        up['v2/userChats/' + peer.uid + '/' + chatId + '/handle'] = Engine.me.handle;
        up['v2/userChats/' + peer.uid + '/' + chatId + '/name'] = Engine.me.name || Engine.me.handle;
        up['v2/userChats/' + peer.uid + '/' + chatId + '/avatar'] = Engine.me.avatar || global.JCA.pickAvatar(Engine.me.handle);
        if (Engine.me.identityPubKey) up['v2/userChats/' + peer.uid + '/' + chatId + '/peerIdentityPubKey'] = Engine.me.identityPubKey;
        up['v2/userChats/' + peer.uid + '/' + chatId + '/lastTs'] = nowTs;
        await Engine.db.ref().update(up);
      } else if (peerPub && !existing.peerIdentityPubKey) {
        existing.peerIdentityPubKey = peerPub;
        Engine.db.ref('v2/userChats/' + Engine.uid + '/' + chatId + '/peerIdentityPubKey').set(peerPub).catch(function () {});
      }
      return chatId;
    },

    createGroup: async function (name, memberList) {
      if (!Engine.uid || !Engine.me) throw new Error('Not signed in');
      var gName = (name || 'New Group').trim();
      var chatId = 'grp_' + uidShort();
      var members = {};
      members[Engine.uid] = { uid: Engine.uid, name: Engine.me.name, handle: Engine.me.handle, avatar: Engine.me.avatar || '', role: 'admin' };
      (memberList || []).forEach(function (m) {
        if (m && m.uid) {
          members[m.uid] = { uid: m.uid, name: m.name || m.handle, handle: m.handle || '', avatar: m.avatar || '', role: 'member' };
        }
      });
      var up = {};
      var nowTs = firebase.database.ServerValue.TIMESTAMP;
      var msgId = Engine.db.ref('v2/messages/' + chatId).push().key;
      var sysText = (Engine.me.name || Engine.me.handle) + ' created "' + gName + '"';
      var sysMsg = {
        id: msgId,
        from: 'system',
        fromName: 'System',
        kind: 'system',
        text: sysText,
        ts: nowTs
      };
      up['v2/messages/' + chatId + '/' + msgId] = sysMsg;
      Object.keys(members).forEach(function (mUid) {
        up['v2/userChats/' + mUid + '/' + chatId] = {
          id: chatId,
          kind: 'group',
          name: gName,
          avatar: '',
          members: members,
          lastText: 'Group created',
          lastTs: nowTs,
          lastMsgId: msgId,
          lastFrom: 'system',
          unread: mUid === Engine.uid ? 0 : 1
        };
      });
      Engine.chats[chatId] = {
        id: chatId,
        kind: 'group',
        name: gName,
        avatar: '',
        members: members,
        lastText: 'Group created',
        lastTs: Date.now(),
        lastMsgId: msgId,
        lastFrom: 'system',
        unread: 0
      };
      if (!Engine.messagesByChat[chatId]) Engine.messagesByChat[chatId] = {};
      Engine.messagesByChat[chatId][msgId] = Object.assign({}, sysMsg, { ts: Date.now() });
      await Engine.db.ref().update(up);
      Engine._emit('chats');
      Engine._emit('messages');
      return chatId;
    },

    addGroupMember: async function (chatId, member) {
      if (!Engine.uid || !Engine.me || !chatId || !member || !member.uid) throw new Error('Invalid group member');
      var chat = Engine.chats[chatId];
      if (!chat || chat.kind !== 'group') throw new Error('Group not found');
      var members = Object.assign({}, chat.members || {});
      if (members[member.uid]) return { ok: true, already: true, members: members };
      members[member.uid] = {
        uid: member.uid,
        name: member.name || member.handle || 'Member',
        handle: member.handle || '',
        avatar: member.avatar || '',
        role: member.role || 'member'
      };
      var nowTs = firebase.database.ServerValue.TIMESTAMP;
      var msgId = Engine.db.ref('v2/messages/' + chatId).push().key;
      var sysText = (Engine.me.name || Engine.me.handle) + ' added ' + (member.name || member.handle || 'a member');
      var sysMsg = {
        id: msgId,
        from: 'system',
        fromName: 'System',
        kind: 'system',
        text: sysText,
        ts: nowTs
      };
      var up = {};
      up['v2/messages/' + chatId + '/' + msgId] = sysMsg;
      Object.keys(members).forEach(function (mUid) {
        up['v2/userChats/' + mUid + '/' + chatId + '/id'] = chatId;
        up['v2/userChats/' + mUid + '/' + chatId + '/kind'] = 'group';
        up['v2/userChats/' + mUid + '/' + chatId + '/name'] = chat.name || 'Group';
        up['v2/userChats/' + mUid + '/' + chatId + '/members'] = members;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastText'] = sysText;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastTs'] = nowTs;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastMsgId'] = msgId;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastFrom'] = 'system';
        if (mUid === member.uid) {
          up['v2/userChats/' + mUid + '/' + chatId + '/avatar'] = chat.avatar || '';
          up['v2/userChats/' + mUid + '/' + chatId + '/unread'] = 1;
        }
      });
      chat.members = members;
      chat.lastText = sysText;
      chat.lastTs = Date.now();
      chat.lastMsgId = msgId;
      chat.lastFrom = 'system';
      if (!Engine.messagesByChat[chatId]) Engine.messagesByChat[chatId] = {};
      Engine.messagesByChat[chatId][msgId] = Object.assign({}, sysMsg, { ts: Date.now() });
      try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(Engine.chats)); } catch (e) {}
      Engine._saveMsgsCache();
      Engine._emit('chats');
      Engine._emit('messages');
      await Engine.db.ref().update(up);
      return { ok: true, members: members };
    },

    removeGroupMember: async function (chatId, memberUid) {
      if (!Engine.uid || !Engine.me || !chatId || !memberUid) throw new Error('Invalid member removal');
      var chat = Engine.chats[chatId];
      if (!chat || chat.kind !== 'group') throw new Error('Group not found');
      var members = Object.assign({}, chat.members || {});
      var removed = members[memberUid];
      if (!removed) return { ok: true, missing: true, members: members };
      delete members[memberUid];
      var nowTs = firebase.database.ServerValue.TIMESTAMP;
      var msgId = Engine.db.ref('v2/messages/' + chatId).push().key;
      var sysText = (Engine.me.name || Engine.me.handle) + ' removed ' + (removed.name || removed.handle || 'a member');
      var sysMsg = {
        id: msgId,
        from: 'system',
        fromName: 'System',
        kind: 'system',
        text: sysText,
        ts: nowTs
      };
      var up = {};
      up['v2/messages/' + chatId + '/' + msgId] = sysMsg;
      up['v2/userChats/' + memberUid + '/' + chatId] = null;
      Object.keys(members).forEach(function (mUid) {
        up['v2/userChats/' + mUid + '/' + chatId + '/members'] = members;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastText'] = sysText;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastTs'] = nowTs;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastMsgId'] = msgId;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastFrom'] = 'system';
      });
      chat.members = members;
      chat.lastText = sysText;
      chat.lastTs = Date.now();
      chat.lastMsgId = msgId;
      chat.lastFrom = 'system';
      if (!Engine.messagesByChat[chatId]) Engine.messagesByChat[chatId] = {};
      Engine.messagesByChat[chatId][msgId] = Object.assign({}, sysMsg, { ts: Date.now() });
      try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(Engine.chats)); } catch (e) {}
      Engine._saveMsgsCache();
      Engine._emit('chats');
      Engine._emit('messages');
      await Engine.db.ref().update(up);
      return { ok: true, members: members };
    },

    renameGroup: async function (chatId, name) {
      if (!Engine.uid || !Engine.me || !chatId) throw new Error('Group missing');
      var gName = String(name || '').trim();
      if (!gName) throw new Error('Group name cannot be empty');
      var chat = Engine.chats[chatId];
      if (!chat || chat.kind !== 'group') throw new Error('Group not found');
      var members = chat.members || {};
      var activeUids = Object.keys(members);
      if (activeUids.indexOf(Engine.uid) === -1) activeUids.push(Engine.uid);
      var nowTs = firebase.database.ServerValue.TIMESTAMP;
      var msgId = Engine.db.ref('v2/messages/' + chatId).push().key;
      var sysText = (Engine.me.name || Engine.me.handle) + ' renamed the group to "' + gName + '"';
      var sysMsg = {
        id: msgId,
        from: 'system',
        fromName: 'System',
        kind: 'system',
        text: sysText,
        ts: nowTs
      };
      var up = {};
      up['v2/messages/' + chatId + '/' + msgId] = sysMsg;
      activeUids.forEach(function (mUid) {
        up['v2/userChats/' + mUid + '/' + chatId + '/name'] = gName;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastText'] = sysText;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastTs'] = nowTs;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastMsgId'] = msgId;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastFrom'] = 'system';
      });
      chat.name = gName;
      chat.lastText = sysText;
      chat.lastTs = Date.now();
      chat.lastMsgId = msgId;
      chat.lastFrom = 'system';
      if (!Engine.messagesByChat[chatId]) Engine.messagesByChat[chatId] = {};
      Engine.messagesByChat[chatId][msgId] = Object.assign({}, sysMsg, { ts: Date.now() });
      try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(Engine.chats)); } catch (e) {}
      Engine._saveMsgsCache();
      Engine._emit('chats');
      Engine._emit('messages');
      await Engine.db.ref().update(up);
      return { ok: true, name: gName };
    },

    leaveGroup: async function (chatId) {
      if (!Engine.uid || !Engine.me || !chatId) return;
      var chat = Engine.chats[chatId];
      if (!chat) return;
      if (chat.kind !== 'group') {
        return Engine.deleteChatForMe(chatId);
      }
      var members = Object.assign({}, chat.members || {});
      delete members[Engine.uid];
      var remUids = Object.keys(members);
      if (remUids.length && !remUids.some(function (u) { return members[u] && members[u].role === 'admin'; })) {
        members[remUids[0]] = Object.assign({}, members[remUids[0]], { role: 'admin' });
      }
      var nowTs = firebase.database.ServerValue.TIMESTAMP;
      var msgId = Engine.db.ref('v2/messages/' + chatId).push().key;
      var sysText = (Engine.me.name || Engine.me.handle) + ' left the group';
      var sysMsg = {
        id: msgId,
        from: 'system',
        fromName: 'System',
        kind: 'system',
        text: sysText,
        ts: nowTs
      };
      var up = {};
      up['v2/messages/' + chatId + '/' + msgId] = sysMsg;
      up['v2/userChats/' + Engine.uid + '/' + chatId] = null;
      remUids.forEach(function (mUid) {
        up['v2/userChats/' + mUid + '/' + chatId + '/members'] = members;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastText'] = sysText;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastTs'] = nowTs;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastMsgId'] = msgId;
        up['v2/userChats/' + mUid + '/' + chatId + '/lastFrom'] = 'system';
      });
      delete Engine.chats[chatId];
      if (Engine._activeChatId === chatId) Engine.closeActiveChat();
      try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(Engine.chats)); } catch (e) {}
      Engine._emit('chats');
      await Engine.db.ref().update(up);
      return { ok: true, members: members };
    },

    // --- 4. Active Chat Listener (.limitToLast(80)) & Messaging ---
    openChat: function (chatId) {
      if (Engine._activeChatId === chatId) {
        Engine.markChatRead(chatId);
        return;
      }
      Engine.closeActiveChat();
      Engine._activeChatId = chatId;
      if (!chatId || !Engine.uid) return;

      if (!Engine.messagesByChat[chatId]) Engine.messagesByChat[chatId] = {};
      var ref = Engine.db.ref('v2/messages/' + chatId).orderByChild('ts').limitToLast(80);
      Engine._activeChatRef = ref;

      ref.on('child_added', function (snap) {
        var val = snap.val();
        if (!val) return;
        val.id = val.id || snap.key;
        if (Engine.pendingByChat[chatId] && Engine.pendingByChat[chatId][val.id]) {
          delete Engine.pendingByChat[chatId][val.id];
        }

        // Telegram-Grade E2EE: Decrypt payload on arrival
        if (val.cipher && global.JCA && global.JCA.decryptMessagePayload) {
          var chatKey = Engine.getChatKey(chatId, Engine.chats[chatId]);
          global.JCA.decryptMessagePayload(val.cipher, chatKey).then(function (dec) {
            if (dec && typeof dec === 'object') {
              Object.assign(val, dec);
              Engine._saveMsgsCache();
              Engine._emit('messages');
            }
          }).catch(function () {});
        }

        Engine.messagesByChat[chatId][val.id] = val;
        Engine._saveMsgsCache();
        if (val.from !== Engine.uid) {
          // Mark as delivered on receipt (Grey double tick)
          if (!val.deliveredTo || !val.deliveredTo[Engine.uid]) {
            Engine.db.ref('v2/messages/' + chatId + '/' + val.id + '/deliveredTo/' + Engine.uid).set(true).catch(function () {});
          }
        }
        if (Engine._activeChatId === chatId && val.from !== Engine.uid) {
          Engine.markMessageSeen(chatId, val);
          if (Engine.chats[chatId] && Engine.chats[chatId].unread) {
            Engine.chats[chatId].unread = 0;
            Engine.db.ref('v2/userChats/' + Engine.uid + '/' + chatId + '/unread').set(0).catch(function () {});
          }
        }
        Engine._emit('messages');
      });

      ref.on('child_changed', function (snap) {
        var val = snap.val();
        if (!val) return;
        val.id = val.id || snap.key;

        // Telegram-Grade E2EE: Decrypt payload on update
        if (val.cipher && global.JCA && global.JCA.decryptMessagePayload) {
          var chatKey = Engine.getChatKey(chatId, Engine.chats[chatId]);
          global.JCA.decryptMessagePayload(val.cipher, chatKey).then(function (dec) {
            if (dec && typeof dec === 'object') {
              Object.assign(val, dec);
              Engine._saveMsgsCache();
              Engine._emit('messages');
            }
          }).catch(function () {});
        }

        Engine.messagesByChat[chatId][val.id] = val;
        Engine._saveMsgsCache();
        Engine._emit('messages');
      });

      ref.on('child_removed', function (snap) {
        if (Engine.messagesByChat[chatId]) {
          delete Engine.messagesByChat[chatId][snap.key];
          Engine._emit('messages');
        }
      });

      var tRef = Engine.db.ref('v2/typing/' + chatId);
      Engine._activeTypingRef = tRef;
      tRef.on('value', function (snap) {
        Engine.typingByChat[chatId] = snap.val() || {};
        Engine._emit('typing');
      });

      var meta = Engine.chats[chatId];
      if (meta && meta.peerUid) {
        Engine._activePeerUid = meta.peerUid;
        Engine._activePeerRef = Engine.db.ref('v2/users/' + meta.peerUid);
        Engine._activePeerRef.on('value', function (snap) {
          if (snap.exists()) {
            var pVal = snap.val();
            Engine.peerPresence[meta.peerUid] = pVal;
            if (pVal && pVal.identityPubKey && Engine.chats[chatId]) {
              Engine.chats[chatId].peerIdentityPubKey = pVal.identityPubKey;
            }
            Engine._emit('presence');
          }
        });
      }
      Engine.markChatRead(chatId);
    },

    closeActiveChat: function () {
      if (Engine._activeChatRef) {
        Engine._activeChatRef.off();
        Engine._activeChatRef = null;
      }
      if (Engine._activeTypingRef) {
        if (Engine.uid && Engine._activeChatId) {
          Engine.db.ref('v2/typing/' + Engine._activeChatId + '/' + Engine.uid).remove().catch(function () {});
        }
        Engine._activeTypingRef.off();
        Engine._activeTypingRef = null;
      }
      if (Engine._activePeerRef) {
        Engine._activePeerRef.off();
        Engine._activePeerRef = null;
        Engine._activePeerUid = null;
      }
      Engine._activeChatId = null;
    },

    setTyping: function (chatId, isTyping) {
      if (!Engine.uid || !chatId || !Engine.db) return;
      var ref = Engine.db.ref('v2/typing/' + chatId + '/' + Engine.uid);
      if (isTyping) {
        if (ref && typeof ref.set === 'function') ref.set({ name: (Engine.me && Engine.me.name) || 'Peer', ts: Date.now() }).catch(function () {});
      } else {
        if (ref && typeof ref.remove === 'function') ref.remove().catch(function () {});
      }
    },

    markChatRead: function (chatId) {
      if (!Engine.uid || !chatId) return;
      var chat = Engine.chats[chatId];
      if (chat && chat.unread) {
        Engine.db.ref('v2/userChats/' + Engine.uid + '/' + chatId + '/unread').set(0).catch(function () {});
      }
      var msgs = Engine.messagesByChat[chatId] || {};
      Object.keys(msgs).forEach(function (mid) {
        Engine.markMessageSeen(chatId, msgs[mid]);
      });
    },

    markMessageSeen: function (chatId, msg) {
      if (!Engine.uid || !msg || !msg.id) return;
      if (msg.from === Engine.uid || msg.from === 'system') return;
      if (global.LV && global.LV.settings && global.LV.settings.readReceipts === false) return;
      var alreadySeen = msg.seenBy && msg.seenBy[Engine.uid];
      if (!alreadySeen) {
        Engine.db.ref('v2/messages/' + chatId + '/' + msg.id + '/seenBy/' + Engine.uid).set(true).catch(function () {});
        // Burn-after-reading starts 5s countdown once peer sees the message
        if (msg.timerMode === 'burn' && !msg.expAt) {
          Engine.db.ref('v2/messages/' + chatId + '/' + msg.id + '/expAt').set(Date.now() + 5000).catch(function () {});
        }
      }
    },

    getChatMessages: function (chatId) {
      var list = [];
      var now = Date.now();
      var persisted = Engine.messagesByChat[chatId] || {};
      var pending = Engine.pendingByChat[chatId] || {};
      var seenIds = {};
      Object.keys(persisted).forEach(function (id) {
        var m = persisted[id];
        if (!m) return;
        if (m.deletedFor && m.deletedFor[Engine.uid]) return;
        if (m.expAt && m.expAt > 0 && now >= m.expAt) return;
        seenIds[id] = true;
        list.push(m);
      });
      Object.keys(pending).forEach(function (id) {
        if (!seenIds[id]) list.push(pending[id]);
      });
      list.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
      return list;
    },

    computeTick: function (msg) {
      if (!msg || msg.from !== Engine.uid) return null;
      if (msg._optimistic) return 0; // clock (sending)
      var seenBy = msg.seenBy || {};
      var peerRead = Object.keys(seenBy).some(function (u) { return u !== Engine.uid && seenBy[u]; });
      if (peerRead) return 3; // WhatsApp Blue Double Check (read/seen)
      var deliveredTo = msg.deliveredTo || {};
      var peerDelivered = Object.keys(deliveredTo).some(function (u) { return u !== Engine.uid && deliveredTo[u]; });
      if (peerDelivered) return 2; // WhatsApp Grey Double Check (delivered)
      return 1; // WhatsApp Single Grey Check (sent to server)
    },

    sendMessage: async function (chatId, payload) {
      if (!Engine.uid || !Engine.me || !chatId) return null;
      var chat = Engine.chats[chatId];
      if (!chat) return null;
      if (chat.peerUid && Engine.blocked[chat.peerUid]) {
        throw new Error('Unblock this contact before messaging');
      }

      var msgRef = Engine.db.ref('v2/messages/' + chatId).push();
      var msgId = msgRef.key;
      var now = Date.now();
      var timerId = (payload && payload.timer) || chat.timer || 'off';
      var timerObj = global.JCA.TIMERS.find(function (t) { return t.id === timerId; });
      var expAt = (timerObj && timerObj.sec > 0 && timerId !== 'burn') ? (now + timerObj.sec * 1000) : 0;

      var kind = (payload && payload.kind) || 'text';
      var text = (payload && payload.text) || '';
      var preview = Engine._msgPreview({ kind: kind, text: text, poll: payload && payload.poll });

      // Telegram-Grade E2EE: Encrypt payload with AES-256-GCM before sending
      var chatKey = Engine.getChatKey(chatId, chat);
      var e2eePayload = {
        kind: kind,
        text: text
      };
      if (payload && payload.replyTo) e2eePayload.replyTo = payload.replyTo;
      if (payload && payload.imgData) e2eePayload.imgData = payload.imgData;
      if (payload && payload.stickerUrl) e2eePayload.stickerUrl = payload.stickerUrl;
      if (payload && payload.audioData) {
        e2eePayload.audioData = payload.audioData;
        e2eePayload.audioSec = payload.audioSec || 3;
        if (payload.waveform) e2eePayload.waveform = payload.waveform;
        if (payload.audioMime) e2eePayload.audioMime = payload.audioMime;
      }
      if (payload && payload.poll) e2eePayload.poll = payload.poll;
      if (payload && payload.loc) e2eePayload.loc = payload.loc;
      if (payload && payload.contact) e2eePayload.contact = payload.contact;
      if (payload && payload.doc) e2eePayload.doc = payload.doc;
      if (payload && payload.viewOnce) e2eePayload.viewOnce = true;

      var cipher = null;
      if (global.JCA && global.JCA.encryptMessagePayload) {
        try {
          cipher = await global.JCA.encryptMessagePayload(e2eePayload, chatKey);
        } catch (e) {
          console.warn('[E2EE] Encrypt fallback:', e);
        }
      }

      // Compact lastCipher <= 2 KB: NEVER write full heavy photo/voice/doc cipher strings to userChats
      var lastCipher = '';
      var isHeavyKind = (kind === 'photo' || kind === 'voice' || kind === 'doc');
      if (!isHeavyKind && cipher && cipher.length <= 2048) {
        lastCipher = cipher;
      } else if (global.JCA && global.JCA.encryptMessagePayload) {
        try {
          var compactPreview = {
            kind: kind,
            text: String(preview || '').slice(0, 200)
          };
          var compactCipher = await global.JCA.encryptMessagePayload(compactPreview, chatKey);
          if (compactCipher && compactCipher.length <= 2048) {
            lastCipher = compactCipher;
          }
        } catch (e) {}
      }

      var record = {
        id: msgId,
        from: Engine.uid,
        fromName: Engine.me.name || Engine.me.handle,
        kind: kind,
        text: text,
        cipher: cipher,
        ts: now,
        timerMode: timerId,
        expAt: expAt,
        seenBy: (function () { var s = {}; s[Engine.uid] = true; return s; })()
      };
      if (payload && payload.replyTo) record.replyTo = payload.replyTo;
      if (payload && payload.imgData) record.imgData = payload.imgData;
      if (payload && payload.stickerUrl) record.stickerUrl = payload.stickerUrl;
      if (payload && payload.audioData) {
        record.audioData = payload.audioData;
        record.audioSec = payload.audioSec || 3;
        if (payload.waveform) record.waveform = payload.waveform;
        if (payload.audioMime) record.audioMime = payload.audioMime;
      }
      if (payload && payload.poll) record.poll = payload.poll;
      if (payload && payload.loc) record.loc = payload.loc;
      if (payload && payload.contact) record.contact = payload.contact;
      if (payload && payload.doc) record.doc = payload.doc;
      if (payload && payload.viewOnce) record.viewOnce = true;

      // 1. Persist locally BEFORE network so closing app or losing signal never drops the message!
      if (!Engine.pendingByChat[chatId]) Engine.pendingByChat[chatId] = {};
      Engine.pendingByChat[chatId][msgId] = Object.assign({}, record, { _optimistic: true, _queued: true });
      chat.lastText = preview;
      chat.lastTs = now;
      chat.lastFrom = Engine.uid;
      chat.lastMsgId = msgId;
      Engine.setTyping(chatId, false);
      Engine._emit('messages');
      Engine._emit('chats');

      // 2. Build both SDK multi-path update & REST-compatible patch (for Android native SQLite / SW Background Sync)
      var serverRecord = {
        id: msgId,
        from: Engine.uid,
        fromName: Engine.me.name || Engine.me.handle,
        kind: kind,
        cipher: cipher || '',
        text: cipher ? '🔒 Encrypted Message' : text,
        ts: firebase.database.ServerValue.TIMESTAMP,
        timerMode: timerId,
        expAt: expAt,
        seenBy: (function () { var s = {}; s[Engine.uid] = true; return s; })()
      };
      if (payload && payload.viewOnce) serverRecord.viewOnce = true;

      var up = {};
      up['v2/messages/' + chatId + '/' + msgId] = serverRecord;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastText'] = preview;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastCipher'] = lastCipher;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastTs'] = firebase.database.ServerValue.TIMESTAMP;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastFrom'] = Engine.uid;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastMsgId'] = msgId;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastExpAt'] = expAt || 0;
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/unread'] = 0;

      var recipients = [];
      if (chat.kind === 'group' && chat.members) {
        recipients = Object.keys(chat.members).filter(function (u) { return u !== Engine.uid; });
      } else if (chat.peerUid) {
        recipients = [chat.peerUid];
      }

      recipients.forEach(function (rUid) {
        up['v2/userChats/' + rUid + '/' + chatId + '/id'] = chatId;
        up['v2/userChats/' + rUid + '/' + chatId + '/kind'] = chat.kind || 'dm';
        if (chat.kind === 'group') {
          up['v2/userChats/' + rUid + '/' + chatId + '/name'] = chat.name;
          up['v2/userChats/' + rUid + '/' + chatId + '/members'] = chat.members;
        } else {
          up['v2/userChats/' + rUid + '/' + chatId + '/peerUid'] = Engine.uid;
          up['v2/userChats/' + rUid + '/' + chatId + '/name'] = Engine.me.name || Engine.me.handle;
          up['v2/userChats/' + rUid + '/' + chatId + '/handle'] = Engine.me.handle;
          up['v2/userChats/' + rUid + '/' + chatId + '/avatar'] = Engine.me.avatar || '';
          if (Engine.me.identityPubKey) {
            up['v2/userChats/' + rUid + '/' + chatId + '/peerIdentityPubKey'] = Engine.me.identityPubKey;
          }
        }
        up['v2/userChats/' + rUid + '/' + chatId + '/lastText'] = cipher ? '🔒 Encrypted Message' : preview;
        up['v2/userChats/' + rUid + '/' + chatId + '/lastCipher'] = lastCipher;
        up['v2/userChats/' + rUid + '/' + chatId + '/lastTs'] = firebase.database.ServerValue.TIMESTAMP;
        up['v2/userChats/' + rUid + '/' + chatId + '/lastFrom'] = Engine.uid;
        up['v2/userChats/' + rUid + '/' + chatId + '/lastMsgId'] = msgId;
        up['v2/userChats/' + rUid + '/' + chatId + '/lastExpAt'] = expAt || 0;
        up['v2/userChats/' + rUid + '/' + chatId + '/unread'] = firebase.database.ServerValue.increment(1);
      });

      var svTs = { '.sv': 'timestamp' };
      var svInc = { '.sv': { increment: 1 } };
      var restPatch = {};
      Object.keys(up).forEach(function (k) {
        var shortK = k.indexOf('v2/') === 0 ? k.slice(3) : k;
        var v = up[k];
        if (v === firebase.database.ServerValue.TIMESTAMP) v = svTs;
        else if (v && typeof v === 'object' && v['.sv'] && typeof v['.sv'] === 'object') v = svInc;
        else if (shortK.indexOf('messages/') === 0 && v && typeof v === 'object') {
          v = Object.assign({}, v, { ts: svTs });
        }
        restPatch[shortK] = v;
      });

      Engine.outboxByMsgId[msgId] = {
        msgId: msgId,
        chatId: chatId,
        record: record,
        sdkPatch: up,
        restPatch: restPatch,
        recipients: recipients,
        createdAt: now
      };
      saveOutboxMirror(Engine.outboxByMsgId);
      broadcastSync('outbox_updated', { chatId: chatId, msgId: msgId });
      Engine._emit('sync_state');
      try {
        if (global.AndroidSync && global.AndroidSync.enqueueOutbox) {
          global.AndroidSync.enqueueOutbox(msgId, chatId, JSON.stringify(restPatch));
        }
      } catch (e) {}

      // Notify SW immediately in case user closes tab mid-flight
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.ready) {
          navigator.serviceWorker.ready.then(function (reg) {
            if (reg && reg.sync && reg.sync.register) reg.sync.register('jchatt-outbox-sync').catch(function () {});
          }).catch(function () {});
        }
      } catch (e) {}

      var isOfflineNow = (typeof navigator !== 'undefined' && navigator.onLine === false) || !Engine.connected;
      if (!isOfflineNow) {
        try {
          await Promise.race([
            Engine.db.ref().update(up),
            new Promise(function (_, rej) { setTimeout(function () { rej(new Error('send_timeout')); }, 4500); })
          ]);
          if (Engine.pendingByChat[chatId]) delete Engine.pendingByChat[chatId][msgId];
          if (!Engine.messagesByChat[chatId]) Engine.messagesByChat[chatId] = {};
          Engine.messagesByChat[chatId][msgId] = record;
          Engine._saveMsgsCache();
          delete Engine.outboxByMsgId[msgId];
          saveOutboxMirror(Engine.outboxByMsgId);
          try {
            if (global.AndroidSync && global.AndroidSync.removeOutbox) global.AndroidSync.removeOutbox(msgId);
          } catch (e) {}
          broadcastSync('outbox_flushed', { chatId: chatId, msgId: msgId });
          Engine._emit('messages');
          Engine._emit('sync_state');
          return msgId;
        } catch (sendErr) {
          // Retain safely in durable outbox until connection resumes
        }
      }
      return msgId;
    },

    toggleReaction: async function (chatId, msgId, emoji) {
      if (!Engine.uid || !chatId || !msgId) return;
      var msg = (Engine.messagesByChat[chatId] || {})[msgId];
      var cur = msg && msg.reactions && msg.reactions[Engine.uid];
      var nextVal = (cur === emoji) ? null : emoji;
      if (msg) {
        if (!msg.reactions) msg.reactions = {};
        if (nextVal) msg.reactions[Engine.uid] = nextVal;
        else delete msg.reactions[Engine.uid];
        Engine._saveMsgsCache();
        Engine._emit('messages');
      }
      await Engine.db.ref('v2/messages/' + chatId + '/' + msgId + '/reactions/' + Engine.uid).set(nextVal);
    },

    votePoll: async function (chatId, msgId, optIdx) {
      if (!Engine.uid || !chatId || !msgId) return;
      await Engine.db.ref('v2/messages/' + chatId + '/' + msgId + '/poll/votes/' + Engine.uid).set(optIdx);
    },

    markViewOnceOpened: async function (chatId, msgId) {
      if (!Engine.uid || !chatId || !msgId) return;
      await Engine.db.ref('v2/messages/' + chatId + '/' + msgId + '/openedBy/' + Engine.uid).set(true);
    },

    deleteMessage: async function (chatId, msgId, forEveryone) {
      if (!Engine.uid || !chatId || !msgId) return;
      var msg = (Engine.messagesByChat[chatId] || {})[msgId];
      if (forEveryone && msg && msg.from === Engine.uid) {
        await Engine.db.ref('v2/messages/' + chatId + '/' + msgId).update({
          deleted: true,
          kind: 'deleted',
          text: 'This message was deleted',
          imgData: null,
          audioData: null,
          stickerUrl: null,
          poll: null
        });
      } else {
        await Engine.db.ref('v2/messages/' + chatId + '/' + msgId + '/deletedFor/' + Engine.uid).set(true);
      }
    },

    updateChatMeta: async function (chatId, patch) {
      if (!Engine.uid || !chatId) return;
      if (Engine.chats[chatId] && patch) {
        Object.keys(patch).forEach(function (k) { Engine.chats[chatId][k] = patch[k]; });
        Engine._emit('chats');
      }
      await Engine.db.ref('v2/userChats/' + Engine.uid + '/' + chatId).update(patch);
    },

    clearChatMessages: async function (chatId) {
      if (!Engine.uid || !chatId) return;
      var msgs = Engine.messagesByChat[chatId] || {};
      var up = {};
      Object.keys(msgs).forEach(function (mid) {
        up['v2/messages/' + chatId + '/' + mid + '/deletedFor/' + Engine.uid] = true;
      });
      up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastText'] = '';
      await Engine.db.ref().update(up);
    },

    deleteChatForMe: async function (chatId) {
      if (!Engine.uid || !chatId) return;
      await Engine.db.ref('v2/userChats/' + Engine.uid + '/' + chatId).remove();
      if (Engine._activeChatId === chatId) Engine.closeActiveChat();
    },

    setBlocked: async function (peerUid, isBlocked) {
      if (!Engine.uid || !peerUid) return;
      await Engine.db.ref('v2/blocked/' + Engine.uid + '/' + peerUid).set(isBlocked ? true : null);
    },

    _msgPreview: function (m) {
      if (!m) return '';
      if (m.text) return m.text;
      var k = m.kind || 'text';
      return k === 'photo' ? 'Photo'
        : k === 'sticker' ? 'Sticker'
        : k === 'voice' ? 'Voice message'
        : k === 'poll' ? ('Poll: ' + (m.poll ? m.poll.q : ''))
        : k === 'loc' ? 'Location pin'
        : k === 'contact' ? 'Contact card'
        : k === 'doc' ? 'Document'
        : 'Message';
    },

    _sweepExpiredMessages: function () {
      var now = Date.now();
      var dirty = false;
      var chatDirty = false;
      var sweptOwnChats = {};
      var sweptAnyChats = {};
      Object.keys(Engine.messagesByChat).forEach(function (chatId) {
        var box = Engine.messagesByChat[chatId];
        Object.keys(box).forEach(function (mid) {
          var m = box[mid];
          if (m && m.expAt && m.expAt > 0 && now >= m.expAt) {
            dirty = true;
            sweptAnyChats[chatId] = sweptAnyChats[chatId] || [];
            sweptAnyChats[chatId].push(m);
            if (m.from === Engine.uid) {
              sweptOwnChats[chatId] = sweptOwnChats[chatId] || [];
              sweptOwnChats[chatId].push(m);
              Engine.db.ref('v2/messages/' + chatId + '/' + mid).remove().catch(function () {});
            }
            delete box[mid];
          }
        });
      });

      var up = {};
      var hasMetaUpdate = false;
      Object.keys(Engine.chats).forEach(function (chatId) {
        var c = Engine.chats[chatId];
        if (!c) return;
        var sweptList = sweptAnyChats[chatId];
        var hitExpPreview = c.lastExpAt && c.lastExpAt > 0 && now >= c.lastExpAt;
        var hitSweptText = sweptList && sweptList.some(function (m) {
          return m.id === c.lastMsgId || (m.text && c.lastText === m.text);
        });
        if (!hitExpPreview && !hitSweptText) return;

        var rem = Engine.getChatMessages(chatId);
        var lastRem = rem.length ? rem[rem.length - 1] : null;
        var fallback = lastRem ? Engine._msgPreview(lastRem) : 'Disappearing message expired';

        c.lastText = fallback;
        c.lastExpAt = (lastRem && lastRem.expAt) || 0;
        c.lastMsgId = lastRem ? lastRem.id : '';
        chatDirty = true;

        if (Engine.uid) {
          up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastText'] = fallback;
          up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastExpAt'] = c.lastExpAt;
          up['v2/userChats/' + Engine.uid + '/' + chatId + '/lastMsgId'] = c.lastMsgId;
          hasMetaUpdate = true;
          if (sweptOwnChats[chatId] && sweptOwnChats[chatId].length) {
            var targets = (c.kind === 'group' && c.members)
              ? Object.keys(c.members).filter(function (u) { return u !== Engine.uid; })
              : (c.peerUid ? [c.peerUid] : []);
            targets.forEach(function (rUid) {
              up['v2/userChats/' + rUid + '/' + chatId + '/lastText'] = fallback;
              up['v2/userChats/' + rUid + '/' + chatId + '/lastExpAt'] = c.lastExpAt;
              up['v2/userChats/' + rUid + '/' + chatId + '/lastMsgId'] = c.lastMsgId;
            });
          }
        }
      });

      if (hasMetaUpdate) Engine.db.ref().update(up).catch(function () {});
      if (dirty) Engine._emit('vanish');
      if (chatDirty) Engine._emit('chats');
    },

    // --- 5. Statuses (/v2/statuses) ---
    postStatus: async function (text, bg, imgData) {
      if (!Engine.uid || !Engine.me) throw new Error('Not signed in');
      var ref = Engine.db.ref('v2/statuses').push();
      var sid = ref.key;
      await ref.set({
        id: sid,
        uid: Engine.uid,
        name: Engine.me.name || Engine.me.handle,
        handle: Engine.me.handle,
        avatar: Engine.me.avatar || '',
        text: text || '',
        bg: bg || '#0a2230',
        imgData: imgData || null,
        ts: firebase.database.ServerValue.TIMESTAMP,
        expAt: Date.now() + 86400000
      });
      return sid;
    },

    markStatusViewed: function (statusId) {
      if (!Engine.uid || !statusId) return;
      Engine.db.ref('v2/statuses/' + statusId + '/viewers/' + Engine.uid).set({
        uid: Engine.uid,
        name: (Engine.me && (Engine.me.name || Engine.me.handle)) || 'You',
        ts: Date.now()
      }).catch(function () {});
    },

    getVisibleStatuses: function () {
      if (!Engine.uid) return [];
      var now = Date.now();
      var contactUids = {};
      contactUids[Engine.uid] = true;
      Object.keys(Engine.chats).forEach(function (cid) {
        var c = Engine.chats[cid];
        if (c.peerUid) contactUids[c.peerUid] = true;
        if (c.members) Object.keys(c.members).forEach(function (m) { contactUids[m] = true; });
      });
      return Object.keys(Engine.statuses)
        .map(function (k) { return Engine.statuses[k]; })
        .filter(function (s) {
          return s && (!s.expAt || s.expAt > now) && contactUids[s.uid] && !Engine.blocked[s.uid];
        })
        .sort(function (a, b) {
          if (a.uid === Engine.uid && b.uid !== Engine.uid) return -1;
          if (b.uid === Engine.uid && a.uid !== Engine.uid) return 1;
          return (b.ts || 0) - (a.ts || 0);
        });
    },

    // --- 6. WebRTC Real Phone-to-Phone Calls & Call Logs ---
    _attachRemoteAudio: function (stream) {
      if (!stream) return;
      var el = document.getElementById('webrtc-call-audio');
      if (!el) {
        el = document.createElement('audio');
        el.id = 'webrtc-call-audio';
        el.autoplay = true;
        el.playsInline = true;
        el.style.display = 'none';
        document.body.appendChild(el);
      }
      if (el.srcObject !== stream) {
        el.srcObject = stream;
        el.play().catch(function () {});
      }
    },

    startCall: async function (peer, isVideo) {
      if (!Engine.uid || !Engine.me || !peer || !peer.uid) throw new Error('Peer missing');
      var callId = 'call_' + uidShort();
      Engine.activeCall = {
        callId: callId,
        peer: peer,
        video: !!isVideo,
        outgoing: true,
        status: 'calling',
        startedAt: Date.now(),
        muted: false,
        speaker: true
      };
      if (global.JCSOUND) global.JCSOUND.playRingback();
      Engine._emit('call');

      var stream = null;
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: !!isVideo
          });
        }
      } catch (e) { stream = null; }
      Engine._localStream = stream;

      var offer = null;
      var pendingCalleeCandidates = [];
      if (typeof RTCPeerConnection !== 'undefined') {
        var pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
        Engine._pc = pc;
        try { pc.addTransceiver('audio', { direction: 'sendrecv' }); } catch (e) {}
        if (isVideo) { try { pc.addTransceiver('video', { direction: 'sendrecv' }); } catch (e) {} }
        if (stream) stream.getTracks().forEach(function (t) { pc.addTrack(t, stream); });
        pc.ontrack = function (ev) {
          if (ev.streams && ev.streams[0]) {
            Engine._remoteStream = ev.streams[0];
          } else {
            if (!Engine._remoteStream) Engine._remoteStream = new MediaStream();
            Engine._remoteStream.addTrack(ev.track);
          }
          Engine._attachRemoteAudio(Engine._remoteStream);
          Engine._emit('call_media');
        };
        pc.onicecandidate = function (ev) {
          if (ev.candidate) {
            Engine.db.ref('v2/callSignals/' + callId + '/callerCandidates').push(ev.candidate.toJSON()).catch(function () {});
          }
        };
        try {
          var sdpOffer = await pc.createOffer();
          await pc.setLocalDescription(sdpOffer);
          offer = { type: sdpOffer.type, sdp: sdpOffer.sdp };
        } catch (err) {}
      }

      await Engine.db.ref('v2/calls/' + peer.uid + '/' + callId).set({
        callId: callId,
        from: Engine.uid,
        fromName: Engine.me.name || Engine.me.handle,
        fromHandle: Engine.me.handle,
        fromAvatar: Engine.me.avatar || '',
        to: peer.uid,
        video: !!isVideo,
        status: 'ringing',
        offer: offer,
        ts: firebase.database.ServerValue.TIMESTAMP
      });

      var sigRef = Engine.db.ref('v2/calls/' + peer.uid + '/' + callId);
      Engine._callSignalRef = sigRef;
      sigRef.on('value', async function (snap) {
        var data = snap.val();
        if (!data || !Engine.activeCall || Engine.activeCall.callId !== callId) return;
        if (data.status === 'connected' && data.answer && Engine._pc && !Engine._pc.currentRemoteDescription) {
          try {
            await Engine._pc.setRemoteDescription(new RTCSessionDescription(data.answer));
            while (pendingCalleeCandidates.length > 0) {
              var c = pendingCalleeCandidates.shift();
              try { await Engine._pc.addIceCandidate(new RTCIceCandidate(c)); } catch (e) {}
            }
          } catch (e) {}
          Engine.activeCall.status = 'connected';
          Engine.activeCall.connectedAt = Date.now();
          if (global.JCSOUND) {
            global.JCSOUND.stopAll();
            global.JCSOUND.playCallConnected();
          }
          Engine._emit('call');
        } else if (data.status === 'ended' || data.status === 'declined') {
          Engine.endCall(true);
        }
      });

      Engine.db.ref('v2/callSignals/' + callId + '/calleeCandidates').on('child_added', function (snap) {
        var cand = snap.val();
        if (!cand || !Engine._pc) return;
        if (!Engine._pc.remoteDescription || !Engine._pc.remoteDescription.type) {
          pendingCalleeCandidates.push(cand);
        } else {
          Engine._pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {});
        }
      });

      return callId;
    },

    answerCall: async function (inc) {
      if (!Engine.uid || !inc || !inc.callId) return;
      var callId = inc.callId;
      if (!inc.offer) {
        try {
          var snap = await Engine.db.ref('v2/calls/' + Engine.uid + '/' + callId).once('value');
          if (snap && snap.exists()) {
            inc = Object.assign({}, snap.val(), inc);
          }
        } catch (e) {}
      }
      var fromUid = inc.from || (inc.caller && inc.caller.uid) || inc.callerUid || '';
      var fromName = inc.fromName || (inc.caller && inc.caller.name) || inc.callerName || 'Contact';
      var fromHandle = inc.fromHandle || (inc.caller && inc.caller.handle) || inc.callerHandle || '';
      var fromAvatar = inc.fromAvatar || (inc.caller && inc.caller.avatar) || inc.callerAvatar || '';

      Engine.incomingCall = null;
      if (global.JCSOUND) global.JCSOUND.stopAll();
      Engine.activeCall = {
        callId: callId,
        peer: { uid: fromUid, name: fromName, handle: fromHandle, avatar: fromAvatar },
        video: !!inc.video,
        outgoing: false,
        status: 'connected',
        startedAt: Date.now(),
        connectedAt: Date.now(),
        muted: false,
        speaker: true
      };
      Engine._emit('call');

      var stream = null;
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: !!inc.video
          });
        }
      } catch (e) { stream = null; }
      Engine._localStream = stream;

      var answer = null;
      var pendingCallerCandidates = [];
      if (typeof RTCPeerConnection !== 'undefined' && inc.offer) {
        var pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
        Engine._pc = pc;
        try { pc.addTransceiver('audio', { direction: 'sendrecv' }); } catch (e) {}
        if (inc.video) { try { pc.addTransceiver('video', { direction: 'sendrecv' }); } catch (e) {} }
        if (stream) stream.getTracks().forEach(function (t) { pc.addTrack(t, stream); });
        pc.ontrack = function (ev) {
          if (ev.streams && ev.streams[0]) {
            Engine._remoteStream = ev.streams[0];
          } else {
            if (!Engine._remoteStream) Engine._remoteStream = new MediaStream();
            Engine._remoteStream.addTrack(ev.track);
          }
          Engine._attachRemoteAudio(Engine._remoteStream);
          Engine._emit('call_media');
        };
        pc.onicecandidate = function (ev) {
          if (ev.candidate) {
            Engine.db.ref('v2/callSignals/' + callId + '/calleeCandidates').push(ev.candidate.toJSON()).catch(function () {});
          }
        };
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(inc.offer));
          var ans = await pc.createAnswer();
          await pc.setLocalDescription(ans);
          answer = { type: ans.type, sdp: ans.sdp };
        } catch (err) {}
      }

      var myCallRef = Engine.db.ref('v2/calls/' + Engine.uid + '/' + callId);
      Engine._callSignalRef = myCallRef;
      await myCallRef.update({ status: 'connected', answer: answer });
      if (global.JCSOUND) global.JCSOUND.playCallConnected();
      while (pendingCallerCandidates.length > 0) {
        var c = pendingCallerCandidates.shift();
        try { await Engine._pc.addIceCandidate(new RTCIceCandidate(c)); } catch (e) {}
      }
      myCallRef.on('value', function (snap) {
        var d = snap.val();
        if (d && d.status === 'ended') Engine.endCall(true);
      });
      Engine.db.ref('v2/callSignals/' + callId + '/callerCandidates').on('child_added', function (snap) {
        var cand = snap.val();
        if (!cand || !Engine._pc) return;
        if (!Engine._pc.remoteDescription || !Engine._pc.remoteDescription.type) {
          pendingCallerCandidates.push(cand);
        } else {
          Engine._pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {});
        }
      });
    },

    declineCall: async function (inc) {
      if (!Engine.uid || !inc || !inc.callId) return;
      Engine.incomingCall = null;
      if (global.JCSOUND) global.JCSOUND.stopAll();
      await Engine.db.ref('v2/calls/' + Engine.uid + '/' + inc.callId).update({ status: 'declined' }).catch(function () {});
      Engine._emit('call');
    },

    endCall: async function (fromRemote) {
      var call = Engine.activeCall;
      if (global.JCSOUND) {
        global.JCSOUND.stopAll();
        global.JCSOUND.playCallEnded();
      }
      var aEl = document.getElementById('webrtc-call-audio');
      if (aEl) {
        aEl.srcObject = null;
        try { aEl.pause(); } catch (e) {}
      }
      if (call) {
        var targetUid = call.outgoing ? call.peer.uid : Engine.uid;
        if (!fromRemote && targetUid) {
          Engine.db.ref('v2/calls/' + targetUid + '/' + call.callId).update({ status: 'ended' }).catch(function () {});
        }
        var durSec = call.connectedAt ? Math.max(1, Math.round((Date.now() - call.connectedAt) / 1000)) : 0;
        if (Engine.uid) {
          var logId = 'clog_' + uidShort();
          Engine.db.ref('v2/callLogs/' + Engine.uid + '/' + logId).set({
            id: logId,
            peerUid: call.peer.uid,
            name: call.peer.name || call.peer.handle,
            handle: call.peer.handle || '',
            avatar: call.peer.avatar || '',
            video: !!call.video,
            dir: call.outgoing ? 'out' : 'in',
            incoming: !call.outgoing,
            durSec: durSec,
            missed: !call.connectedAt && !call.outgoing,
            ts: firebase.database.ServerValue.TIMESTAMP
          }).catch(function () {});
        }
        Engine.db.ref('v2/callSignals/' + call.callId).off();
      }
      if (Engine._callSignalRef) { Engine._callSignalRef.off(); Engine._callSignalRef = null; }
      if (Engine._pc) { try { Engine._pc.close(); } catch (e) {} Engine._pc = null; }
      if (Engine._localStream) {
        Engine._localStream.getTracks().forEach(function (t) { t.stop(); });
        Engine._localStream = null;
      }
      Engine._remoteStream = null;
      Engine.activeCall = null;
      Engine._emit('call');
    },

    toggleCallMute: function () {
      if (!Engine.activeCall) return;
      Engine.activeCall.muted = !Engine.activeCall.muted;
      if (Engine._localStream) {
        Engine._localStream.getAudioTracks().forEach(function (t) { t.enabled = !Engine.activeCall.muted; });
      }
      Engine._emit('call');
    },

    // --- 7. Media Compression Helpers (Direct RTDB Data URLs, Zero Storage CORS) ---
    compressImageFile: function (file, maxPx, quality) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onerror = function () { reject(new Error('Could not read image')); };
        reader.onload = function (ev) {
          var img = new Image();
          img.onerror = function () { reject(new Error('Invalid image format')); };
          img.onload = function () {
            var m = maxPx || 720;
            var w = img.width, h = img.height;
            if (w > m || h > m) {
              if (w >= h) { h = Math.round(h * m / w); w = m; }
              else { w = Math.round(w * m / h); h = m; }
            }
            var canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', quality || 0.72));
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    },

    // --- 8. Internal Subscription Management ---
    _attachGlobalListeners: function (uid) {
      Engine._detachAllListeners();
      var presRef = Engine.db.ref('v2/users/' + uid);
      presRef.update({ online: true, lastSeen: firebase.database.ServerValue.TIMESTAMP }).catch(function () {});

      Engine._initialChatsLoaded = false;
      Engine._userChatsRef = Engine.db.ref('v2/userChats/' + uid).orderByChild('lastTs');
      Engine._userChatsRef.on('value', function (snap) {
        var oldChats = Engine.chats || {};
        var newChats = snap.val() || {};
        var needCatchup = false;

        Object.keys(newChats).forEach(function (cId) {
          var ch = newChats[cId];
          if (!ch) return;
          var prevChat = oldChats[cId];
          var isNewMsg = Engine._initialChatsLoaded && ch.lastMsgId && (!prevChat || prevChat.lastMsgId !== ch.lastMsgId) && ch.lastFrom && ch.lastFrom !== uid;
          var localBox = Engine.messagesByChat[cId] || {};
          if (ch.lastMsgId && !localBox[ch.lastMsgId] && Engine._activeChatId !== cId) {
            needCatchup = true;
          }
          if (ch.peerUid && ch.peerIdentityPubKey) {
            Engine.peerPresence[ch.peerUid] = Object.assign({}, Engine.peerPresence[ch.peerUid] || {}, { identityPubKey: ch.peerIdentityPubKey });
          } else if (ch.peerUid && !(Engine.peerPresence[ch.peerUid] && Engine.peerPresence[ch.peerUid].identityPubKey)) {
            Engine.fetchPeerIdentityKey(ch.peerUid).catch(function () {});
          }

          var notifyWithText = function (bodyText) {
            if (!isNewMsg || ch.muted || !ch.lastMsgId) return;
            if (Engine._notifiedMsgIds.has(ch.lastMsgId)) return;
            Engine._notifiedMsgIds.add(ch.lastMsgId);
            var sName = ch.name || ch.handle || 'New Message';
            var hidePrev = !!(global.JCS && global.JCS.LV && global.JCS.LV.settings && global.JCS.LV.settings.notifHidePreview);
            var sBody = hidePrev ? 'New encrypted message' : (bodyText || 'New encrypted message');
            Engine._emit('incoming_msg', {
              chatId: cId,
              msgId: ch.lastMsgId,
              senderName: sName,
              preview: sBody,
              avatar: ch.avatar || '',
              ts: ch.lastTs || Date.now(),
              muted: !!ch.muted
            });
          };

          if (ch.lastCipher && global.JCA && global.JCA.decryptMessagePayload) {
            var k = Engine.getChatKey(cId, ch);
            global.JCA.decryptMessagePayload(ch.lastCipher, k).then(function (dec) {
              if (dec && typeof dec === 'object' && (dec.text || dec.kind)) {
                ch.lastText = Engine._msgPreview(dec);
                try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(Engine.chats)); } catch (e) {}
                Engine._emit('chats');
                notifyWithText(ch.lastText);
              } else {
                notifyWithText(ch.lastText);
              }
            }).catch(function () { notifyWithText(ch.lastText); });
          } else {
            notifyWithText(ch.lastText);
          }

          if (ch.lastMsgId && ch.lastFrom && ch.lastFrom !== uid) {
            Engine.db.ref('v2/messages/' + cId + '/' + ch.lastMsgId + '/deliveredTo/' + uid).set(true).catch(function () {});
          }
        });

        Engine._initialChatsLoaded = true;
        Engine.chats = newChats;
        Engine.lastSyncAt = Date.now();
        try { localStorage.setItem('jchatt_cache_chats', JSON.stringify(newChats)); } catch (e) {}
        idbPut('chats', newChats).catch(function () {});
        broadcastSync('chat_cache_updated', { reason: 'value' });
        if (Engine._activeChatId && Engine.chats[Engine._activeChatId] && Engine.chats[Engine._activeChatId].unread > 0) {
          Engine.chats[Engine._activeChatId].unread = 0;
          Engine.db.ref('v2/userChats/' + uid + '/' + Engine._activeChatId + '/unread').set(0).catch(function () {});
        }
        if (needCatchup) {
          setTimeout(function () { Engine.syncDeltaNow('bg_chat_delta'); }, 120);
        }
        Engine._emit('chats');
      });

      Engine._statusesRef = Engine.db.ref('v2/statuses').orderByChild('ts').limitToLast(40);
      Engine._statusesRef.on('value', function (snap) {
        Engine.statuses = snap.val() || {};
        Engine._emit('statuses');
      });

      Engine._callLogsRef = Engine.db.ref('v2/callLogs/' + uid).orderByChild('ts').limitToLast(40);
      Engine._callLogsRef.on('value', function (snap) {
        Engine.callLogs = snap.val() || {};
        Engine._emit('calls');
      });

      Engine._blockedRef = Engine.db.ref('v2/blocked/' + uid);
      Engine._blockedRef.on('value', function (snap) {
        Engine.blocked = snap.val() || {};
        Engine._emit('blocked');
      });

      Engine._incomingCallsRef = Engine.db.ref('v2/calls/' + uid).orderByChild('ts').limitToLast(5);
      Engine._incomingCallsRef.on('value', function (snap) {
        var val = snap.val() || {};
        var now = Date.now();
        var ringing = Object.keys(val).map(function (k) { return val[k]; })
          .filter(function (c) { return c && c.status === 'ringing' && (!c.ts || now - c.ts < 60000); })
          .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); })[0] || null;
        Engine.incomingCall = ringing;
        Engine._emit('incoming_call');
      });
    },

    _detachAllListeners: function () {
      Engine.closeActiveChat();
      if (Engine._userChatsRef) { Engine._userChatsRef.off(); Engine._userChatsRef = null; }
      if (Engine._statusesRef) { Engine._statusesRef.off(); Engine._statusesRef = null; }
      if (Engine._callLogsRef) { Engine._callLogsRef.off(); Engine._callLogsRef = null; }
      if (Engine._blockedRef) { Engine._blockedRef.off(); Engine._blockedRef = null; }
      if (Engine._incomingCallsRef) { Engine._incomingCallsRef.off(); Engine._incomingCallsRef = null; }
    },

    _saveMsgsCache: function () {
      idbPut('messages', Engine.messagesByChat).catch(function () {});
      try {
        var raw = JSON.stringify(Engine.messagesByChat || {});
        if (raw.length > 2500000) {
          var slim = {};
          Object.keys(Engine.messagesByChat || {}).forEach(function (cid) {
            var box = Engine.messagesByChat[cid] || {};
            var slimBox = {};
            Object.keys(box).forEach(function (mid) {
              var m = box[mid];
              if (!m || typeof m !== 'object') return;
              var copy = Object.assign({}, m);
              if (typeof copy.imgData === 'string' && copy.imgData.length > 200000) {
                copy.imgData = '';
                copy._mediaStrippedFromLs = true;
              }
              if (typeof copy.audioData === 'string' && copy.audioData.length > 200000) {
                copy.audioData = '';
                copy._mediaStrippedFromLs = true;
              }
              if (copy.doc && typeof copy.doc === 'object' && typeof copy.doc.data === 'string' && copy.doc.data.length > 200000) {
                copy.doc = Object.assign({}, copy.doc, { data: '', _strippedFromLs: true });
              }
              slimBox[mid] = copy;
            });
            slim[cid] = slimBox;
          });
          raw = JSON.stringify(slim);
        }
        localStorage.setItem('jchatt_cache_msgs', raw);
      } catch (e) {}
    },

    _resetMirrors: function () {
      try {
        localStorage.removeItem('jchatt_cache_chats');
        localStorage.removeItem('jchatt_cache_msgs');
        localStorage.removeItem('jchatt_cache_me');
        localStorage.removeItem('jchatt_outbox_v1');
      } catch (e) {}
      idbPut('chats', {}).catch(function () {});
      idbPut('messages', {}).catch(function () {});
      idbPut('outbox', {}).catch(function () {});
      Engine.chats = {};
      Engine.messagesByChat = {};
      Engine.pendingByChat = {};
      Engine.outboxByMsgId = {};
      Engine.typingByChat = {};
      Engine.peerPresence = {};
      Engine.statuses = {};
      Engine.callLogs = {};
      Engine.blocked = {};
      Engine.incomingCall = null;
      Engine.activeCall = null;
      if (Engine._notifiedMsgIds) Engine._notifiedMsgIds.clear();
      Engine._initialChatsLoaded = false;
    }
  };

  global.JFE = Engine;
})(window);
