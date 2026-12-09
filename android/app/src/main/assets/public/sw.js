// JChatt Unified Sovereign Service Worker (Offline App Shell + Push + Background Sync)
const CACHE_NAME = 'jchatt-v6-obsidian-liquid';
const IDB_NAME = 'JChattDB_v2';
const IDB_STORE = 'kv';
const FIREBASE_DB_URL = 'https://jjcodersjchatt-default-rtdb.firebaseio.com';

const PRECACHE_URLS = [
  './',
  './index.html',
  './web.html',
  './styles.css',
  './favicon.svg',
  './icon-192.png',
  './images/mascot/mascot_hero.png',
  './images/stickers/sticker_wave.png',
  './images/stickers/sticker_thinking.png',
  './images/stickers/sticker_celebrate.png',
  './images/stickers/sticker_secret.png',
  './images/koda_rig/body.png',
  './images/koda_rig/head.png',
  './images/koda_rig/ear_l.png',
  './images/koda_rig/ear_r.png',
  './images/koda_rig/arm_wave.png',
  './images/koda_rig/wave_lines.png',
  './images/koda_rig/scarf_tail.png',
  './images/koda_rig/eyelid_l.png',
  './images/koda_rig/eyelid_r.png',
  './manifest.json',
  './js/crypto-and-assets.js',
  './js/sound-engine.js',
  './js/koda-puppet.js',
  './js/firebase-engine.js',
  './js/screens-core.js',
  './js/screens-extra.js',
  './js/web-and-app.js',
  './vendor/firebase-app-compat.js',
  './vendor/firebase-auth-compat.js',
  './vendor/firebase-database-compat.js'
];

function openSyncDb() {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function idbGet(key) {
  try {
    const db = await openSyncDb();
    return await new Promise((resolve) => {
      const tx = db.transaction([IDB_STORE], 'readonly');
      const r = tx.objectStore(IDB_STORE).get(key);
      r.onsuccess = () => resolve(r.result || null);
      r.onerror = () => resolve(null);
    });
  } catch (e) {
    return null;
  }
}

async function idbPut(key, val) {
  try {
    const db = await openSyncDb();
    return await new Promise((resolve) => {
      const tx = db.transaction([IDB_STORE], 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {
    return false;
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        PRECACHE_URLS.map((u) => fetch(u, { cache: 'no-cache' }).then((res) => {
          if (res && res.ok) return cache.put(u, res);
        }).catch(() => null))
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    }).then(() => self.clients.claim())
  );
});

// Network-first for app assets with offline cached shell fallback
self.addEventListener('fetch', (e) => {
  if (!e.request || e.request.method !== 'GET') return;
  const url = e.request.url || '';
  if (url.indexOf('firebaseio.com') > -1 || url.indexOf('googleapis.com') > -1) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.ok && url.indexOf(self.location.origin) === 0) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

async function flushOutboxInWorker() {
  const meta = await idbGet('syncMeta');
  const outbox = await idbGet('outbox');
  if (!outbox || typeof outbox !== 'object') return false;
  const ids = Object.keys(outbox);
  if (!ids.length) return true;

  const authQ = (meta && meta.token) ? ('?auth=' + encodeURIComponent(meta.token)) : '';
  const remaining = Object.assign({}, outbox);
  let sentAny = false;

  for (const msgId of ids) {
    const entry = outbox[msgId];
    if (!entry || !entry.restPatch) {
      delete remaining[msgId];
      continue;
    }
    try {
      const res = await fetch(FIREBASE_DB_URL + '/v2.json' + authQ, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry.restPatch)
      });
      if (res.ok) {
        delete remaining[msgId];
        sentAny = true;
      }
    } catch (err) {
      break;
    }
  }

  await idbPut('outbox', remaining);
  if (sentAny) {
    try {
      const bc = new BroadcastChannel('jchatt_sync_bus');
      bc.postMessage({ kind: 'outbox_flushed' });
      bc.close();
    } catch (err) {}
    const cls = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    cls.forEach((cl) => cl.postMessage({ type: 'OUTBOX_FLUSHED' }));
  }
  return Object.keys(remaining).length === 0;
}

async function pullDeltaInWorker() {
  const meta = await idbGet('syncMeta');
  if (!meta || !meta.uid) return;
  const authQ = meta.token ? ('?auth=' + encodeURIComponent(meta.token)) : '';
  try {
    const res = await fetch(FIREBASE_DB_URL + '/v2/userChats/' + encodeURIComponent(meta.uid) + '.json' + authQ);
    if (!res.ok) return;
    const allChats = await res.json();
    if (!allChats || typeof allChats !== 'object') return;

    const lastNotifiedTs = Number((await idbGet('swLastNotifiedTs')) || 0);
    let maxTs = lastNotifiedTs;
    const openClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const hasVisibleClient = openClients.some((c) => c.visibilityState === 'visible');

    for (const chatId of Object.keys(allChats)) {
      const c = allChats[chatId];
      if (!c || !c.lastMsgId || !c.lastFrom || c.lastFrom === meta.uid) continue;
      if ((c.lastTs || 0) > maxTs) {
        maxTs = c.lastTs;
        if (!hasVisibleClient && !c.muted) {
          await self.registration.showNotification(c.name || c.handle || 'JChatt', {
            body: meta.hidePreview ? 'New encrypted message' : (c.lastText || 'New encrypted message'),
            icon: './icon-192.png',
            badge: './favicon.svg',
            tag: 'chat_' + chatId,
            data: { chatId }
          });
        }
      }
    }
    if (maxTs > lastNotifiedTs) {
      await idbPut('swLastNotifiedTs', maxTs);
    }
  } catch (err) {}
}

self.addEventListener('sync', (e) => {
  if (e.tag === 'jchatt-outbox-sync') {
    e.waitUntil(flushOutboxInWorker());
  } else if (e.tag === 'jchatt-delta-sync') {
    e.waitUntil(pullDeltaInWorker());
  }
});

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'jchatt-delta-sync') {
    e.waitUntil(flushOutboxInWorker().then(() => pullDeltaInWorker()));
  }
});

self.addEventListener('push', (e) => {
  let data = { title: 'JChatt', body: 'New encrypted message' };
  try {
    if (e.data) data = e.data.json();
  } catch (err) {}
  const title = (data.notification && data.notification.title) || data.title || 'JChatt';
  const body = (data.notification && data.notification.body) || data.body || 'New encrypted message';
  const chatId = (data.data && data.data.chatId) || data.chatId || '';

  e.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: './icon-192.png',
      badge: './favicon.svg',
      vibrate: [200, 100, 200],
      tag: chatId ? ('chat_' + chatId) : 'jchatt_push',
      data: { chatId }
    })
  );
});

self.addEventListener('message', (e) => {
  const msg = e.data;
  if (!msg) return;
  if (msg.type === 'SHOW_NOTIFICATION') {
    self.registration.showNotification(msg.title || 'JChatt', {
      body: msg.body || '',
      icon: './icon-192.png',
      badge: './favicon.svg',
      vibrate: [200, 100, 200],
      data: { chatId: msg.chatId || '' }
    });
  } else if (msg.type === 'SYNC_CREDENTIALS') {
    e.waitUntil(idbPut('syncMeta', { uid: msg.uid || '', token: msg.token || '', hidePreview: !!msg.hidePreview, savedAt: Date.now() }));
  } else if (msg.type === 'FLUSH_OUTBOX') {
    e.waitUntil(flushOutboxInWorker());
  }
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const chatId = (e.notification && e.notification.data && e.notification.data.chatId) || '';
  const targetUrl = chatId ? ('./web.html?chatId=' + encodeURIComponent(chatId)) : './web.html';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url && 'focus' in client) {
          client.postMessage({ type: 'OPEN_CHAT', chatId });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
