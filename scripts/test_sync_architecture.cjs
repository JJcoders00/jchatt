const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('c:/Users/jomet/Documents/projects/Jchatt/jchatt_web_v2/node_modules/puppeteer');

const DIST_DIR = path.resolve(__dirname, '../dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const fullPath = path.resolve(DIST_DIR, rel);
      if (!fullPath.startsWith(DIST_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

(async () => {
  console.log('=== JCHATT SYNC ARCHITECTURE & OFFLINE-CLOSED VERIFICATION ===');
  const { server, baseUrl } = await startStaticServer();
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const ctx = await browser.createBrowserContext();
    const page1 = await ctx.newPage();
    const errors = [];
    page1.on('pageerror', e => errors.push('pageerror: ' + e.message));

    await page1.setViewport({ width: 412, height: 890 });
    await page1.goto(baseUrl + '/web.html?app=1', { waitUntil: 'networkidle0' });

    // 1. Register & Verify Unified Service Worker Shell Cache
    const swInfo = await page1.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return { ok: false, reason: 'no_sw' };
      const reg = await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
      let tries = 0;
      while (!navigator.serviceWorker.controller && tries < 20) {
        await new Promise(r => setTimeout(r, 150));
        tries++;
      }
      const keys = await caches.keys();
      return { ok: true, caches: keys, controlled: !!navigator.serviceWorker.controller };
    });
    console.log('  [1] Unified SW & Offline Shell Cache:', JSON.stringify(swInfo));
    if (!swInfo.ok || !swInfo.caches.some(k => k.includes('jchatt-v3-shell'))) {
      throw new Error('Unified SW failed to precache shell: ' + JSON.stringify(swInfo));
    }

    // 2. Seed User Account & Offline Send -> Verify Outbox Survival Across Page Close!
    await page1.evaluate(async () => {
      const me = { uid: 'u1_alice', handle: '@alice.test', name: 'Alice', bio: 'Testing', avatar: '' };
      localStorage.setItem('jchatt_saved_account', JSON.stringify(me));
      localStorage.setItem('jchatt_cache_me', JSON.stringify(me));
      window.JFE.uid = me.uid;
      window.JFE.me = me;
      window.JFE.connected = false;
      window.JFE.chats = {
        dm_u1_alice__u2_bob: {
          id: 'dm_u1_alice__u2_bob',
          kind: 'dm',
          peerUid: 'u2_bob',
          name: 'Bob',
          handle: '@bob.test',
          lastTs: Date.now() - 5000,
          unread: 0
        }
      };
      window.JCHATT.LV.settings.onboarded = true;
      window.JCHATT.LV.curChatId = 'dm_u1_alice__u2_bob';
      window.JCHATT.go('chat');
    });

    await page1.setOfflineMode(true);
    await new Promise(r => setTimeout(r, 250));
    await page1.evaluate(async () => {
      await window.JFE.sendMessage('dm_u1_alice__u2_bob', { text: 'Offline encrypted note survives close' });
    });

    const outboxBeforeClose = await page1.evaluate(() => ({
      count: window.JFE.getOutboxCount(),
      rawLen: (localStorage.getItem('jchatt_outbox_v1') || '').length,
      chatHtml: document.getElementById('chat-msgs')?.innerText || ''
    }));
    console.log('  [2] Queued offline send before closing tab:', JSON.stringify({
      count: outboxBeforeClose.count,
      hasRaw: outboxBeforeClose.rawLen > 20,
      showsQueued: outboxBeforeClose.chatHtml.includes('Queued') && outboxBeforeClose.chatHtml.includes('Offline encrypted note survives close')
    }));
    if (outboxBeforeClose.count !== 1 || !outboxBeforeClose.chatHtml.includes('Queued')) {
      throw new Error('Message not queued properly offline');
    }

    // Close page completely (simulates closing app while offline!)
    await page1.close();

    // 3. Reopen new page while STILL OFFLINE (tests offline SW shell + persistent outbox restore!)
    const page2 = await ctx.newPage();
    page2.on('pageerror', e => errors.push('page2 error: ' + e.message));
    await page2.setViewport({ width: 412, height: 890 });
    await page2.setOfflineMode(true);
    await page2.goto(baseUrl + '/web.html?app=1', { waitUntil: 'domcontentloaded' });
    await page2.waitForFunction(() => !!(window.JFE && window.JCHATT && window.JFE.getOutboxCount), { timeout: 10000 });
    await new Promise(r => setTimeout(r, 400));

    // Inject mock AndroidSync bridge returning message arrived natively while app was closed
    const afterReopenOffline = await page2.evaluate(() => {
      const outCnt = window.JFE.getOutboxCount();
      window.JFE.chats.dm_u1_alice__u2_bob = {
        id: 'dm_u1_alice__u2_bob',
        kind: 'dm',
        peerUid: 'u2_bob',
        name: 'Bob',
        handle: '@bob.test',
        lastTs: Date.now()
      };
      window.AndroidSync = {
        drainNativeSyncCache: () => JSON.stringify({
          chats: {
            dm_u1_alice__u2_bob: {
              id: 'dm_u1_alice__u2_bob',
              kind: 'dm',
              peerUid: 'u2_bob',
              name: 'Bob',
              handle: '@bob.test',
              lastMsgId: 'm_closed_bg_1',
              lastText: 'Arrived while closed in Android service',
              lastTs: Date.now()
            }
          },
          messages: {
            dm_u1_alice__u2_bob: {
              m_closed_bg_1: {
                id: 'm_closed_bg_1',
                from: 'u2_bob',
                fromName: 'Bob',
                kind: 'text',
                text: 'Arrived while closed in Android service',
                ts: Date.now()
              }
            }
          }
        })
      };
      window.JFE.drainNativeSyncCache();
      window.JCHATT.LV.settings.onboarded = true;
      window.JCHATT.go('chats');
      const syncBannerText = document.querySelector('.sync-bar')?.textContent || '';
      window.JCHATT.LV.curChatId = 'dm_u1_alice__u2_bob';
      window.JCHATT.go('chat');
      const msgs = window.JFE.getChatMessages('dm_u1_alice__u2_bob').map(m => ({ id: m.id, text: m.text, queued: !!m._queued }));
      const hasJumpBtn = !!document.getElementById('jump-bottom-btn');
      return { outCnt, syncBannerText, msgs, hasJumpBtn };
    });
    console.log('  [3] Reopened offline + Android native sync drain:', JSON.stringify(afterReopenOffline));
    if (afterReopenOffline.outCnt !== 1) throw new Error('Outbox count lost across close!');
    if (!afterReopenOffline.msgs.some(m => m.text.includes('Offline encrypted note') && m.queued)) {
      throw new Error('Offline queued message missing after reopen!');
    }
    if (!afterReopenOffline.msgs.some(m => m.id === 'm_closed_bg_1')) {
      throw new Error('Native SQLite closed-app sync drain failed!');
    }
    if (!afterReopenOffline.syncBannerText.includes('1 queued') || !afterReopenOffline.hasJumpBtn) {
      throw new Error('Sync banner or jump-bottom button missing!');
    }

    // 4. Verify 3-step Linked Device handoff card UI
    await page2.evaluate(() => {
      window.JCHATT.LV.draftRestore.tab = 'code';
      window.JCHATT.go('restore-account');
    });
    const handoffCount = await page2.$$eval('.handoff-step', els => els.length);
    console.log('  [4] Linked-Device 3-Step Card steps:', handoffCount);
    if (handoffCount !== 3) throw new Error('Expected 3 handoff steps, got ' + handoffCount);

    await page2.setOfflineMode(false);
    await ctx.close();
    if (errors.length) throw new Error('Console/Page errors: ' + errors.join('; '));
    console.log('=== ALL SYNC ARCHITECTURE TESTS PASSED (100%) ===');
  } finally {
    await browser.close();
    server.close();
  }
})();
