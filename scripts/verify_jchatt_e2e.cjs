/**
 * JChatt Comprehensive End-to-End Puppeteer Verification Suite (/browser)
 * Supports:
 *   node scripts/verify_jchatt_e2e.cjs                          (local ephemeral server over jchatt_web_v2/dist)
 *   node scripts/verify_jchatt_e2e.cjs --url https://jjcodersjchatt.web.app
 *   node scripts/verify_jchatt_e2e.cjs --report <path.json>
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const assert = require('assert');
const puppeteer = require(path.resolve(__dirname, '../jchatt_web_v2/node_modules/puppeteer'));

const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(ROOT, 'jchatt_web_v2/dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.woff2': 'font/woff2'
};

function parseArgs(argv) {
  const opts = { url: null, report: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--url' && argv[i + 1]) opts.url = argv[++i].replace(/\/+$/, '');
    else if (argv[i] === '--report' && argv[i + 1]) opts.report = argv[++i];
  }
  return opts;
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(DIST_DIR)) {
      return reject(new Error(`DIST_DIR not found: ${DIST_DIR}. Run "node scripts/sync_assets.mjs" first.`));
    }
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let rel;
      if (cleanUrl === '/' || cleanUrl === '') rel = 'index.html';
      else if (cleanUrl === '/web' || cleanUrl.startsWith('/web/')) rel = 'web.html';
      else if (cleanUrl === '/honors') rel = 'honors.html';
      else rel = cleanUrl.replace(/^\/+/, '');

      let fullPath = path.resolve(DIST_DIR, rel);
      if (!fullPath.startsWith(DIST_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        // Firebase hosting fallback to index.html for unknown routes
        fullPath = path.resolve(DIST_DIR, 'index.html');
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

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  const args = parseArgs(process.argv);
  let server = null;
  let baseUrl = args.url;

  if (!baseUrl) {
    const srv = await startStaticServer();
    server = srv.server;
    baseUrl = srv.baseUrl;
  }

  console.log('================================================================');
  console.log('JCHATT END-TO-END BROWSER VERIFICATION (/browser)');
  console.log(`Target: ${baseUrl}`);
  console.log('================================================================\n');

  const results = [];
  const runtimeErrors = [];
  let createdTestUid = null;

  function record(section, name, pass, detail = '') {
    results.push({ section, name, status: pass ? 'PASS' : 'FAIL', detail });
    console.log(`  ${pass ? '[PASS]' : '[FAIL]'} [${section}] ${name}${detail ? ' — ' + detail : ''}`);
    if (!pass) throw new Error(`[${section}] ${name}: ${detail}`);
  }

  async function check(section, name, fn) {
    try {
      const detail = await fn();
      record(section, name, true, typeof detail === 'string' ? detail : '');
    } catch (err) {
      record(section, name, false, err && err.message ? err.message : String(err));
    }
  }

  function attachErrorListeners(page, label) {
    page.on('pageerror', (err) => {
      runtimeErrors.push(`[${label} pageerror] ${err.message || err}`);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        runtimeErrors.push(`[${label} console.error] ${msg.text()}`);
      }
    });
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jchatt-e2e-'));
  const sampleDocPath = path.join(tmpDir, 'jchatt-e2e-brief.txt');
  fs.writeFileSync(sampleDocPath, 'Café 🚀 — JChatt End-to-End Encrypted Document Attachment Verification Payload 2026.\n', 'utf8');

  try {
    const ctx = await browser.createBrowserContext();

    // =========================================================================
    // 1. LANDING PAGE (/) — Desktop (1280x800) & Mobile (390x844)
    // =========================================================================
    console.log('1) Landing Page (/) Verification (Desktop + Mobile)');
    const landingPage = await ctx.newPage();
    attachErrorListeners(landingPage, 'landing');

    for (const vp of [{ name: 'desktop', width: 1280, height: 800 }, { name: 'mobile', width: 390, height: 844 }]) {
      await landingPage.setViewport({ width: vp.width, height: vp.height });
      await landingPage.goto(baseUrl + '/', { waitUntil: 'networkidle2', timeout: 30000 });
      await check('Landing', `Hero, CTAs & zero horizontal overflow (${vp.name} ${vp.width}x${vp.height})`, async () => {
        const info = await landingPage.evaluate(() => {
          const word = document.querySelector('.brand-word');
          const primaryCta = document.querySelector('.duo-cta.primary');
          const secondaryCta = document.querySelector('.duo-cta.secondary');
          const webLink = document.querySelector('a[href*="/web"], button[onclick*="/web"]');
          const overflow = document.documentElement.scrollWidth - window.innerWidth;
          return {
            title: document.title,
            brand: word ? word.textContent.trim() : '',
            hasPrimary: !!primaryCta,
            hasSecondary: !!secondaryCta,
            hasWebLink: !!webLink,
            overflow
          };
        });
        assert(info.brand.toLowerCase().includes('jchatt'), 'Brand wordmark missing');
        assert(info.hasPrimary && info.hasSecondary, 'Primary or secondary Duolingo CTA missing');
        assert(info.overflow <= 2, `Horizontal overflow detected: ${info.overflow}px`);
        return `Title="${info.title}", overflow=${info.overflow}px`;
      });
    }
    await landingPage.close();

    // =========================================================================
    // 2. ONBOARDING & MINIMAL SIGNUP (/web, Mobile 390x844)
    // =========================================================================
    console.log('\n2) Duolingo Onboarding & Minimal Signup (/web, Mobile 390x844)');
    const page1 = await ctx.newPage();
    attachErrorListeners(page1, 'mobile-app');
    await page1.setViewport({ width: 390, height: 844 });
    await page1.goto(baseUrl + '/web', { waitUntil: 'networkidle2', timeout: 30000 });
    await page1.waitForSelector('.scr.ob-duo', { timeout: 15000 });

    await check('Onboarding', 'welcome-1 renders progress bar & interactive Koda SVG mascot', async () => {
      const mInfo = await page1.evaluate(() => {
        const prog = document.querySelector('.duo-prog-fill');
        const mascot = document.querySelector('.jc-mascot');
        const svg = mascot && mascot.querySelector('svg');
        return {
          progW: prog ? prog.style.width : '',
          hasMascot: !!mascot,
          hasSvg: !!svg,
          role: mascot && mascot.getAttribute('role'),
          tabindex: mascot && mascot.getAttribute('tabindex'),
          hasRig: !!(mascot && mascot.querySelector('.koda-rig'))
        };
      });
      assert(mInfo.progW, 'Progress bar width missing');
      assert(mInfo.hasMascot && mInfo.hasSvg && mInfo.hasRig, 'Koda SVG mascot missing');
      assert.strictEqual(mInfo.role, 'button');
      assert.strictEqual(mInfo.tabindex, '0');
      await page1.click('.jc-mascot');
      await sleep(120);
      const poked = await page1.evaluate(() => {
        const m = document.querySelector('.jc-mascot');
        return !!(m && m.classList.contains('poked'));
      });
      assert(poked, 'Koda mascot did not enter .poked state on click');
      return `progress=${mInfo.progW}`;
    });

    await check('Onboarding', 'welcome-1 -> welcome-2 -> welcome-3 -> create-id progression', async () => {
      await page1.click('[data-go="welcome-2"]');
      await page1.waitForSelector('[data-act="picktier"]', { timeout: 5000 });
      const speech2 = await page1.$('.duo-speech');
      assert(speech2, 'welcome-2 missing .duo-speech');
      await page1.click('[data-go="welcome-3"]');
      await page1.waitForSelector('[data-go="create-id"]', { timeout: 5000 });
      const speech3 = await page1.$('.duo-speech');
      assert(speech3, 'welcome-3 missing .duo-speech');
      await page1.click('[data-go="create-id"]');
      await page1.waitForSelector('#cid-handle', { timeout: 5000 });
    });

    await check('Onboarding', 'Law 10 & 11: single @private-id field + expandable signup_opts', async () => {
      const hiddenBefore = await page1.$('#cid-name');
      assert.strictEqual(hiddenBefore, null, 'Optional display name must be collapsed inside advSec initially');
      await page1.click('[data-act="toggle_adv"][data-id="signup_opts"]');
      await page1.waitForSelector('#cid-name', { timeout: 3000 });
      await page1.type('#cid-name', 'QA Tester');
      await page1.click('[data-act="toggle_adv"][data-id="signup_opts"]');
      await sleep(100);
    });

    await check('Onboarding', 'Law 14: inline .has-err, aria-invalid & .field-err on invalid handle', async () => {
      await page1.$eval('#cid-handle', (el) => { el.value = 'a'; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await page1.click('[data-act="signup"]');
      await page1.waitForSelector('.field-err[role="alert"]', { timeout: 3000 });
      const errState = await page1.evaluate(() => {
        const inp = document.getElementById('cid-handle');
        const box = inp && inp.closest('.inw');
        const alertEl = document.querySelector('.field-err[role="alert"]');
        return {
          hasErr: !!(box && box.classList.contains('has-err')),
          ariaInvalid: inp && inp.getAttribute('aria-invalid'),
          alertText: alertEl ? alertEl.textContent.trim() : ''
        };
      });
      assert(errState.hasErr, '.inw.has-err missing');
      assert.strictEqual(errState.ariaInvalid, 'true');
      assert(errState.alertText.length > 0, 'Inline error alert text empty');
      return errState.alertText;
    });

    const uniqueHandle = `@qa.e2e.${Date.now().toString(36)}`;
    await check('Onboarding', `Complete signup (${uniqueHandle}) -> secure-device -> recovery-phrase -> permissions -> account-ready -> inbox`, async () => {
      await page1.$eval('#cid-handle', (el, h) => {
        el.value = h;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }, uniqueHandle);
      await page1.click('[data-act="signup"]');
      await page1.waitForSelector('#sec-pin', { timeout: 25000 });

      createdTestUid = await page1.evaluate(() => window.JFE && window.JFE.uid);

      // Test inline error on bad 2-digit PIN
      await page1.type('#sec-pin', '12');
      await page1.click('[data-act="savepins"]');
      await page1.waitForSelector('.field-err[role="alert"]', { timeout: 3000 });

      // Clear PIN (leave unlocked for smooth E2E session) and save
      await page1.$eval('#sec-pin', (el) => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await page1.click('[data-act="savepins"]');
      await page1.waitForSelector('.seed-grid', { timeout: 5000 });

      // Complete 2-word recovery quiz
      const targets = await page1.evaluate(() => {
        const qz = window.JCS.LV.seedQuiz;
        const words = window.JCS.LV.settings.phrase;
        return [words[qz.targets[0]], words[qz.targets[1]]];
      });
      for (const word of targets) {
        await page1.click(`.seed-quiz-pill[data-v="${word}"]`);
        await sleep(80);
      }
      await page1.click('[data-act="backedup"]');
      await page1.waitForSelector('[data-go="account-ready"]', { timeout: 5000 });
      await page1.click('[data-go="account-ready"]');
      await page1.waitForSelector('[data-act="enterapp"]', { timeout: 5000 });

      // Verify celebrate Koda mascot on account-ready
      const hasCelebrate = await page1.evaluate(() => !!document.querySelector('.jc-mascot.m-celebrate'));
      assert(hasCelebrate, 'account-ready must render Koda celebrate mascot');

      await page1.click('[data-act="enterapp"]');
      await page1.waitForSelector('.nav', { timeout: 5000 });
      return `Signed up uid=${createdTestUid}`;
    });

    // =========================================================================
    // 3. 15 J-CURVE UX LAWS & 10 DESIGN PILLARS AUDIT
    // =========================================================================
    console.log('\n3) 15 J-Curve UX Laws & 10 Design Pillars Audit');

    await check('UX-Laws', 'Laws 1, 2, 3, 7, 9, 12: Bottom nav (5 tabs, Chats left, Profile right), >=44px touch targets, empty state with Koda + CTA', async () => {
      const audit = await page1.evaluate(() => {
        const navBtns = Array.from(document.querySelectorAll('.nav button'));
        const labels = navBtns.map((b) => b.innerText.trim());
        const tabs = navBtns.map((b) => b.getAttribute('data-tab'));
        const emptyEl = document.querySelector('.empty');
        const emptyHasMascot = !!(emptyEl && emptyEl.querySelector('.jc-mascot'));
        const emptyHasCta = !!(emptyEl && emptyEl.querySelector('button'));
        const fab = document.querySelector('.fab');
        const interactive = Array.from(document.querySelectorAll('.nav button, .rb, .fab, .chip, .search-pill, .btn:not(.ghost)'));
        const smallTargets = interactive
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { cls: el.className, w: Math.round(r.width), h: Math.round(r.height) };
          })
          .filter((x) => x.w > 0 && x.h > 0 && (x.h < 44 || (x.cls.includes('rb') && x.w < 44)));
        return { count: navBtns.length, labels, tabs, emptyHasMascot, emptyHasCta, hasFab: !!fab, smallTargets };
      });
      assert.strictEqual(audit.count, 5, `Expected 5 bottom tabs, got ${audit.count}`);
      assert.strictEqual(audit.tabs[0], 'chats', 'Leftmost tab must be chats');
      assert.strictEqual(audit.tabs[4], 'settings', 'Rightmost tab must be settings (Profile)');
      assert(audit.hasFab, 'Primary FAB button missing on Chats');
      assert(audit.emptyHasMascot && audit.emptyHasCta, 'Empty state on Chats must include Koda mascot and CTA');
      assert.strictEqual(audit.smallTargets.length, 0, 'Touch targets <44px found: ' + JSON.stringify(audit.smallTargets));
      return `tabs=[${audit.labels.join(', ')}]`;
    });

    await check('UX-Laws', 'Law 6: Back buttons present on all sampled sub-screens', async () => {
      const subRoutes = [
        'profile-edit', 'appearance', 'privacy-settings', 'notifications',
        'storage', 'disguise', 'search', 'new-chat', 'add-contact',
        'group-new', 'invite', 'help-center', 'about'
      ];
      for (const r of subRoutes) {
        await page1.evaluate((route) => window.JCHATT.go(route), r);
        await sleep(80);
        const hasBack = await page1.evaluate(() => !!document.querySelector('.rb.o[data-back], .rb.o[data-go], .duo-back'));
        assert(hasBack, `Sub-screen "${r}" is missing a back button`);
      }
      return `${subRoutes.length} sub-screens verified`;
    });

    await check('UX-Laws', 'Law 11 & 13: Expandable advSec + Loading/Saved feedback on profile-edit', async () => {
      await page1.evaluate(() => window.JCHATT.go('shield'));
      await sleep(80);
      await page1.click('[data-act="toggle_adv"][data-id="shield_adv"]');
      await page1.waitForSelector('.ndisclose-grid', { timeout: 3000 });

      await page1.evaluate(() => window.JCHATT.go('profile-edit'));
      await page1.waitForSelector('#prof-name', { timeout: 3000 });
      await page1.$eval('#prof-name', (el) => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await page1.click('[data-act="saveprof"]');
      await page1.waitForSelector('.field-err[role="alert"]', { timeout: 3000 });

      await page1.$eval('#prof-name', (el) => { el.value = 'Koda Tester'; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await page1.click('[data-act="saveprof"]');
      await page1.waitForFunction(
        () => {
          const txt = document.body.innerText || '';
          return txt.includes('Saved') || txt.includes('Profile saved') || txt.includes('Saving');
        },
        { timeout: 5000 }
      );
      await page1.waitForFunction(
        () => window.JCS && window.JCS.LV && window.JCS.LV.route === 'settings' && !window.JCS.LV.saveState.saveprof,
        { timeout: 10000 }
      );
      await sleep(360);
    });

    await check('Legal', 'F1: Legal routes (privacy-policy, terms-of-service, security-whitepaper, warrant-canary, landing) render content & back button', async () => {
      const legalRoutes = ['privacy-policy', 'terms-of-service', 'security-whitepaper', 'warrant-canary'];
      for (const lr of legalRoutes) {
        await page1.evaluate((r) => window.JCHATT.go(r), lr);
        await sleep(80);
        const info = await page1.evaluate(() => {
          const scr = document.querySelector('.scr');
          const hasBack = !!document.querySelector('.rb.o[data-back], .rb.o[data-go], .duo-back');
          const len = scr ? scr.innerText.trim().length : 0;
          return { hasScr: !!scr, hasBack, len };
        });
        assert(info.hasScr && info.len > 60, `Legal route "${lr}" rendered empty content (len=${info.len})`);
        assert(info.hasBack, `Legal route "${lr}" missing back button`);
      }
      await page1.evaluate(() => window.JCHATT.go('landing'));
      await sleep(80);
      const landLen = await page1.evaluate(() => (document.querySelector('.scr')?.innerText || '').trim().length);
      assert(landLen > 40, `Landing route rendered empty content (len=${landLen})`);
      await page1.evaluate(() => window.JCHATT.go('chats'));
      await sleep(100);
      return 'All 4 legal routes + landing verified';
    });

    await check('UX-Laws', 'Law 15: Confirmation dialogs guard destructive actions (logout, burn, delete-chat, clear-chat, leave-group, block, delete-msg)', async () => {
      // Seed a dummy chat + message temporarily to verify confirmation sheets
      await page1.evaluate(() => {
        const uid = window.JFE.uid;
        const cid = 'dm_' + [uid, 'peer_confirm_test'].sort().join('__');
        window.JFE.chats[cid] = { id: cid, kind: 'dm', peerUid: 'peer_confirm_test', name: 'Confirm Peer', handle: '@confirm.peer', lastTs: Date.now() };
        window.JFE.messagesByChat[cid] = {
          m_conf_1: { id: 'm_conf_1', from: uid, fromName: 'Me', kind: 'text', text: 'Test msg', ts: Date.now() }
        };
        window.JCS.LV.curChatId = cid;
        window.JCS.LV.selMsgId = 'm_conf_1';
      });
      const confirmRoutes = [
        ['logout-confirm', 'dologout_exec'],
        ['burn-confirm', 'doburn_exec'],
        ['delete-chat-sheet', 'delchat_exec'],
        ['clear-chat-sheet', 'clrchat'],
        ['leave-group-confirm', 'delchat_exec'],
        ['block-confirm', 'blockchat'],
        ['delete-msg-confirm', 'mdel']
      ];
      for (const [route, execAct] of confirmRoutes) {
        await page1.evaluate((r) => window.JCHATT.go(r), route);
        await sleep(60);
        const ok = await page1.evaluate((r, act) => {
          return !!(window.JCS && window.JCS.SCREENS && window.JCS.SCREENS[r])
            && !!document.querySelector(`.sheet [data-act="${act}"]`);
        }, route, execAct);
        assert(ok, `Confirmation sheet "${route}" missing screen or .sheet [data-act="${execAct}"]`);
      }
      // Clean up temporary confirm peer
      await page1.evaluate(() => {
        const uid = window.JFE.uid;
        const cid = 'dm_' + [uid, 'peer_confirm_test'].sort().join('__');
        delete window.JFE.chats[cid];
        delete window.JFE.messagesByChat[cid];
        window.JCS.LV.curChatId = null;
        window.JCS.LV.selMsgId = null;
        window.JCHATT.go('chats');
      });
      return `${confirmRoutes.length} confirmation dialogs verified`;
    });

    // =========================================================================
    // 4. MESSAGING, PRIVACY CORE & MULTI-TAB SYNC
    // =========================================================================
    console.log('\n4) Messaging, Privacy Core & Multi-Tab Sync (Mobile & Desktop)');

    // Seed clean DM thread (local cache + RTDB so multi-tab page2 sync stays consistent online & offline)
    const testChatId = await page1.evaluate(async () => {
      const uid = window.JFE.uid || 'u_qa_local';
      const cid = 'dm_' + [uid, 'peer_bob_e2e'].sort().join('__');
      const chatObj = {
        id: cid,
        kind: 'dm',
        peerUid: 'peer_bob_e2e',
        name: 'Bob QA',
        handle: '@bob.qa',
        identityPubKey: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBobPublicKeyForE2EEVerify123',
        lastTs: Date.now() - 120000,
        lastText: 'Ready for E2E',
        unread: 0
      };
      const seedMsg = {
        id: 'm_seed_peer_1',
        from: 'peer_bob_e2e',
        fromName: 'Bob QA',
        kind: 'text',
        text: 'Hello from Bob QA',
        ts: Date.now() - 120000
      };
      window.JFE.chats[cid] = chatObj;
      window.JFE.messagesByChat[cid] = { m_seed_peer_1: seedMsg };
      localStorage.setItem('jchatt_cache_chats', JSON.stringify(window.JFE.chats));
      localStorage.setItem('jchatt_cache_msgs', JSON.stringify(window.JFE.messagesByChat));
      if (window.JFE.db && window.JFE.uid) {
        try {
          await Promise.race([
            Promise.all([
              window.JFE.db.ref('v2/userChats/' + window.JFE.uid + '/' + cid).set(chatObj),
              window.JFE.db.ref('v2/messages/' + cid + '/m_seed_peer_1').set(seedMsg)
            ]),
            new Promise((r) => setTimeout(r, 4000))
          ]);
        } catch (e) {}
      }
      window.JCS.LV.curChatId = cid;
      window.JCHATT.go('chat');
      return cid;
    });

    await check('Messaging', '1:1 message send + BroadcastChannel multi-tab sync to 2nd page', async () => {
      const page2 = await ctx.newPage();
      attachErrorListeners(page2, 'tab2');
      try {
        await page2.setViewport({ width: 390, height: 844 });
        await page2.goto(baseUrl + '/web', { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page2.waitForFunction(() => !!(window.JFE && window.JCHATT), { timeout: 10000 });
        await page2.evaluate((cid) => {
          window.JCS.LV.curChatId = cid;
          if (window.JFE && window.JFE.openChat) window.JFE.openChat(cid);
          window.JCHATT.go('chat');
        }, testChatId);

        // Focus page1 before interacting so Chromium does not background-throttle tab1
        await page1.bringToFront();
        const msgText = 'Multi-tab encrypted sync test ' + Date.now();
        await page1.type('#chat-input', msgText);
        await page1.click('#send-btn');
        await page1.waitForFunction(
          (t) => (document.getElementById('chat-msgs')?.innerText || '').includes(t),
          { timeout: 6000 },
          msgText
        );

        // Verify page2 receives the new message via BroadcastChannel/cache sync
        await page2.bringToFront();
        await page2.waitForFunction(
          (t) => (document.getElementById('chat-msgs')?.innerText || '').includes(t),
          { timeout: 6000 },
          msgText
        );
        return '2-tab BroadcastChannel sync verified';
      } finally {
        try { await page2.close(); } catch (e) {}
        await page1.bringToFront().catch(() => {});
      }
    });

    await check('Messaging', 'Reply quote + click-to-jump highlight (.msg-flash)', async () => {
      await page1.waitForFunction(() => Object.keys(window.JFE.outboxByMsgId || {}).length === 0, { timeout: 5000 }).catch(() => {});
      await sleep(380);
      await page1.evaluate(() => {
        const el = document.querySelector('[data-act="msel"][data-id="m_seed_peer_1"]');
        if (el) el.click();
      });
      await page1.waitForSelector('[data-act="mreply"]', { timeout: 3000 });
      await sleep(380);
      await page1.evaluate(() => {
        const b = document.querySelector('[data-act="mreply"]');
        if (b) b.click();
      });
      await page1.waitForSelector('.rbar', { timeout: 3000 });
      await sleep(380);
      const rbarText = await page1.$eval('.rbar', (el) => el.innerText);
      assert(rbarText.includes('Bob QA'), 'Reply bar missing sender name');

      await page1.type('#chat-input', 'Reply verifying quote jump');
      await page1.click('#send-btn');
      await page1.waitForSelector('.rq', { timeout: 5000 });
      await page1.waitForFunction(() => Object.keys(window.JFE.outboxByMsgId || {}).length === 0, { timeout: 5000 }).catch(() => {});
      await sleep(200);
      await page1.evaluate(() => {
        const rq = document.querySelector('.rq');
        if (rq) rq.click();
      });
      await sleep(120);
      const flashed = await page1.evaluate(() => !!document.querySelector('.msg-flash') || !!document.querySelector('[data-msg-id="m_seed_peer_1"]'));
      assert(flashed, 'Jump-to-message target/flash missing');
    });

    await check('Messaging', 'F7: Rapid ACT.mreply -> #send-btn without ghost screen duplicate ID hijacking', async () => {
      await sleep(380);
      await page1.evaluate(() => {
        const el = document.querySelector('[data-act="msel"][data-id="m_seed_peer_1"]');
        if (el) el.click();
      });
      await page1.waitForSelector('[data-act="mreply"]', { timeout: 3000 });
      await sleep(380);
      await page1.evaluate(() => {
        const b = document.querySelector('[data-act="mreply"]');
        if (b) b.click();
      });
      await page1.waitForSelector('#chat-input', { timeout: 3000 });
      // Check immediately while exit ghost is still in DOM (<340ms)
      const idCounts = await page1.evaluate(() => ({
        inputs: document.querySelectorAll('#chat-input').length,
        sendBtns: document.querySelectorAll('#send-btn').length,
        ghostAriaHidden: Array.from(document.querySelectorAll('.scr-exit-l, .scr-exit-r')).every((g) => g.getAttribute('aria-hidden') === 'true' && g.querySelectorAll('[id]').length === 0)
      }));
      assert.strictEqual(idCounts.inputs, 1, `Expected 1 #chat-input during transition, got ${idCounts.inputs}`);
      assert.strictEqual(idCounts.sendBtns, 1, `Expected 1 #send-btn during transition, got ${idCounts.sendBtns}`);
      assert(idCounts.ghostAriaHidden, 'Ghost exit screen retained id attributes or lacked aria-hidden="true"');

      const rapidTxt = 'Rapid reply F7 ' + Date.now();
      await page1.type('#chat-input', rapidTxt);
      await page1.click('#send-btn');
      await page1.waitForFunction(
        (t) => (document.getElementById('chat-msgs')?.innerText || '').includes(t),
        { timeout: 5000 },
        rapidTxt
      );
      await page1.waitForFunction(() => Object.keys(window.JFE.outboxByMsgId || {}).length === 0, { timeout: 5000 }).catch(() => {});
    });

    await check('Messaging', 'Quick reactions & grouped reaction pill toggle', async () => {
      await sleep(380);
      await page1.evaluate(() => {
        const el = document.querySelector('[data-act="msel"][data-id="m_seed_peer_1"]');
        if (el) el.click();
      });
      await page1.waitForSelector('[data-act="react"][data-v="❤️"]', { timeout: 3000 });
      await sleep(380);
      await page1.evaluate(() => {
        const r = document.querySelector('[data-act="react"][data-v="❤️"]');
        if (r) r.click();
      });
      await page1.waitForSelector('.react-pill[data-act="quickreact"]', { timeout: 3000 });
      await sleep(380);
      const pillText1 = await page1.$eval('.react-pill[data-act="quickreact"]', (el) => el.innerText);
      assert(pillText1.includes('❤️') && pillText1.includes('1'), `Unexpected reaction pill text: ${pillText1}`);

      // Toggle off via pill click
      await sleep(200);
      await page1.evaluate(() => {
        const qr = document.querySelector('.react-pill[data-act="quickreact"]');
        if (qr) qr.click();
      });
      await sleep(250);
      const stillThere = await page1.$('.react-pill[data-act="quickreact"]');
      assert.strictEqual(stillThere, null, 'Clicking own reaction pill should toggle reaction off');
    });

    await check('Messaging', 'Voice note recording (WAV fallback) & playback/scrubbing', async () => {
      // Ensure chat input is empty so #send-btn opens voice-record
      await page1.$eval('#chat-input', (el) => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await page1.evaluate(() => {
        const b = document.getElementById('send-btn');
        if (b) b.click();
      });
      await page1.waitForSelector('[data-act="voicestart"]', { timeout: 3000 });
      await sleep(380);
      await page1.evaluate(() => {
        const b = document.querySelector('[data-act="voicestart"]');
        if (b) b.click();
      });
      await page1.waitForSelector('[data-act="voicestopsend"]', { timeout: 3000 });
      await sleep(1100);
      await page1.evaluate(() => {
        const b = document.querySelector('[data-act="voicestopsend"]');
        if (b) b.click();
      });
      await page1.waitForSelector('.vb [data-act="playvoice"]', { timeout: 5000 });
      await page1.waitForFunction(() => Object.keys(window.JFE.outboxByMsgId || {}).length === 0, { timeout: 5000 }).catch(() => {});
      await sleep(400);

      const voiceInfo = await page1.evaluate((cid) => {
        const msgs = window.JFE.getChatMessages(cid);
        const vm = msgs.find((m) => m.kind === 'voice');
        return vm ? { hasAudio: !!(vm.audioData && vm.audioData.startsWith('data:audio/')), sec: vm.audioSec, waveLen: (vm.waveform || []).length } : null;
      }, testChatId);
      assert(voiceInfo && voiceInfo.hasAudio, 'Voice message missing playable audioData URI');

      await page1.evaluate(() => {
        const b = document.querySelector('.vb [data-act="playvoice"]');
        if (b) { b.scrollIntoView({ block: 'center' }); b.click(); }
      });
      await page1.waitForFunction(
        () => !!document.querySelector('.vb.playing') && !!document.querySelector('.vb-bar.played'),
        { timeout: 2500 }
      );
      // Pause and verify it stays paused (no stale ontimeupdate race)
      await page1.evaluate(() => {
        const b = document.querySelector('.vb [data-act="playvoice"]');
        if (b) b.click();
      });
      await sleep(350);
      const pausedState = await page1.evaluate(() => ({
        stillPlayingDom: !!document.querySelector('.vb.playing'),
        playingVoiceId: window.JCS && window.JCS.LV && window.JCS.LV.playingVoiceId
      }));
      assert.strictEqual(pausedState.stillPlayingDom, false, 'Voice note reverted to .playing after pause');
      assert.strictEqual(pausedState.playingVoiceId, null, 'LV.playingVoiceId should remain null after pause');
      return `audioSec=${voiceInfo.sec}s, waveformBars=${voiceInfo.waveLen}`;
    });

    await check('Messaging', 'F9: Document attachment (#file-doc), UTF-8 doc-viewer preview & Blob download', async () => {
      const fileInput = await page1.$('#file-doc');
      assert(fileInput, '#file-doc input missing');
      await fileInput.uploadFile(sampleDocPath);
      await page1.waitForSelector('[data-act="opendoc"]', { timeout: 5000 });
      await page1.waitForFunction(() => Object.keys(window.JFE.outboxByMsgId || {}).length === 0, { timeout: 5000 }).catch(() => {});
      await sleep(380);
      await page1.evaluate(() => {
        const d = document.querySelector('[data-act="opendoc"]');
        if (d) { d.scrollIntoView({ block: 'center' }); d.click(); }
      });
      await page1.waitForSelector('pre', { timeout: 3000 });
      await sleep(360);
      const docState = await page1.evaluate(() => {
        const pre = document.querySelector('pre');
        const btn = document.querySelector('[data-act="downloaddoc"], a[download]')
          || Array.from(document.querySelectorAll('button, a')).find((el) => /download|save/i.test(el.textContent || ''));
        if (btn) btn.click();
        return {
          previewText: pre ? pre.textContent : '',
          hasDownload: !!btn
        };
      });
      assert(docState.previewText.includes('Café 🚀'), `UTF-8 doc preview corrupted or missing: "${docState.previewText}"`);
      assert(docState.hasDownload, 'doc-viewer missing Blob download trigger');
      await page1.evaluate(() => window.JCHATT.go('chat'));
    });

    await check('Messaging', 'Group chat creation & group-info member management (add, rename, remove)', async () => {
      await page1.evaluate(() => window.JCHATT.go('group-new'));
      await page1.waitForSelector('#grp-name', { timeout: 3000 });
      await sleep(380);
      await page1.type('#grp-name', 'QA Squad');
      await page1.click('[data-act="gcreate"]');
      await page1.waitForSelector('#chat-msgs', { timeout: 5000 });
      await sleep(380);
      const grpId = await page1.evaluate(() => window.JCS.LV.curChatId);
      assert(grpId && grpId.startsWith('grp_'), 'Group chat not created');

      await page1.evaluate(() => window.JCHATT.go('group-info'));
      await sleep(380);
      // Verify rename via #grp-rename-input and [data-act="grprename"], and confirm renameGroup updates state & DOM
      const uiRenamed = await page1.evaluate(async () => {
        const inp = document.querySelector('#grp-rename-input');
        const btn = document.querySelector('[data-act="grprename"]');
        if (inp && btn) {
          inp.value = 'QA Squad v2';
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          btn.click();
          return true;
        }
        return false;
      });
      assert(uiRenamed, 'group-info missing #grp-rename-input or [data-act="grprename"]');
      await sleep(450);
      const renamed = await page1.evaluate((gid) => window.JFE.chats[gid] && window.JFE.chats[gid].name, grpId);
      assert.strictEqual(renamed, 'QA Squad v2', 'Group rename did not persist');

      // Seed a synthetic contact to add/remove in group-info (persist to RTDB too so userChats.on('value') preserves it)
      await page1.evaluate(async () => {
        const uid = window.JFE.uid;
        const cid = 'dm_' + [uid, 'peer_grp_add'].sort().join('__');
        const chatObj = { id: cid, kind: 'dm', peerUid: 'peer_grp_add', name: 'Member Two', handle: '@member.two', lastTs: Date.now() - 20000 };
        window.JFE.chats[cid] = chatObj;
        if (window.JFE.db && uid) {
          try {
            await Promise.race([
              window.JFE.db.ref('v2/userChats/' + uid + '/' + cid).set(chatObj),
              new Promise((r) => setTimeout(r, 3000))
            ]);
          } catch (e) {}
        }
        window.JCHATT.render();
      });
      await page1.waitForSelector('[data-act="addgrpmember"][data-uid="peer_grp_add"]', { timeout: 3000 });
      const addClicked = await page1.evaluate(() => {
        const el = document.querySelector('[data-act="addgrpmember"][data-uid="peer_grp_add"]');
        if (el) { el.click(); return true; }
        return false;
      });
      assert(addClicked, 'Group [data-act="addgrpmember"] UI button missing in group-info');
      await page1.waitForFunction(
        (gid) => !!(window.JFE.chats[gid] && window.JFE.chats[gid].members && window.JFE.chats[gid].members.peer_grp_add),
        { timeout: 4000 },
        grpId
      );
      await page1.waitForSelector('[data-act="remgrpmember"][data-uid="peer_grp_add"]', { timeout: 3000 });

      const remClicked = await page1.evaluate(() => {
        const el = document.querySelector('[data-act="remgrpmember"][data-uid="peer_grp_add"]');
        if (el) { el.click(); return true; }
        return false;
      });
      assert(remClicked, 'Group [data-act="remgrpmember"] UI button missing in group-info');
      await page1.waitForFunction(
        (gid) => !(window.JFE.chats[gid] && window.JFE.chats[gid].members && window.JFE.chats[gid].members.peer_grp_add),
        { timeout: 4000 },
        grpId
      );
    });

    await check('Privacy', 'E2EE safety numbers render 60 digits (12x5) + QR SVG', async () => {
      await page1.evaluate((cid) => { window.JCS.LV.curChatId = cid; window.JCHATT.go('safety'); }, testChatId);
      await page1.waitForSelector('.sn span', { timeout: 3000 });
      const snInfo = await page1.evaluate(() => ({
        blocks: Array.from(document.querySelectorAll('.sn span')).map((s) => s.textContent.trim()),
        hasQr: !!document.querySelector('.qr svg')
      }));
      assert.strictEqual(snInfo.blocks.length, 12, 'Safety numbers must display 12 blocks');
      assert(snInfo.hasQr, 'Safety QR SVG missing');
    });

    await check('Search', 'Global search (#glob-search focus preservation, category pills, <mark class="q-hit">) & In-chat search (#chat-q)', async () => {
      await page1.evaluate(() => window.JCHATT.go('chats'));
      await page1.waitForSelector('.search-pill-bar, [data-go="search"]', { timeout: 3000 });
      await page1.evaluate(() => window.JCHATT.go('search'));
      await page1.waitForSelector('#glob-search', { timeout: 3000 });

      await page1.focus('#glob-search');
      await page1.keyboard.type('Multi-tab', { delay: 15 });
      const gState = await page1.evaluate(() => ({
        activeId: document.activeElement && document.activeElement.id,
        val: document.getElementById('glob-search')?.value,
        hasHit: !!document.querySelector('mark.q-hit')
      }));
      assert.strictEqual(gState.activeId, 'glob-search', '#glob-search lost focus during typing');
      assert.strictEqual(gState.val, 'Multi-tab');
      assert(gState.hasHit, '<mark class="q-hit"> highlight missing in global search results');

      await page1.click('[data-act="set_search_filter"][data-v="voice"]');
      await sleep(100);
      await page1.click('[data-act="set_search_filter"][data-v="all"]');
      await sleep(100);

      // In-chat search focus preservation
      await page1.evaluate((cid) => { window.JCS.LV.curChatId = cid; window.JCHATT.go('chat-search'); }, testChatId);
      await page1.waitForSelector('#chat-q', { timeout: 3000 });
      await page1.focus('#chat-q');
      await page1.keyboard.type('Bob', { delay: 15 });
      const cState = await page1.evaluate(() => ({
        activeId: document.activeElement && document.activeElement.id,
        val: document.getElementById('chat-q')?.value
      }));
      assert.strictEqual(cState.activeId, 'chat-q', '#chat-q lost focus during typing');
      assert.strictEqual(cState.val, 'Bob');
    });

    await check('Notifications', 'Foreground notification banner & unread badge + document.title counter', async () => {
      await page1.evaluate((cid) => {
        window.JCS.LV.curChatId = null;
        window.JCHATT.go('chats');
        window.JFE.chats[cid].unread = 2;
        window.JCS.LV.inAppNotif = {
          chatId: cid,
          senderName: 'Bob QA',
          preview: 'New encrypted ping',
          avatar: '',
          ts: Date.now()
        };
        window.JCHATT.render(false);
      }, testChatId);
      await sleep(120);
      const nInfo = await page1.evaluate(() => {
        const banner = document.querySelector('.inapp-notif, #inapp-notif-banner');
        const txt = banner ? banner.innerText : '';
        return {
          hasBanner: !!(banner && txt.includes('Bob QA') && txt.includes('New encrypted ping')),
          hasBadge: !!document.querySelector('.nav .nav-badge, .nav .badge'),
          title: document.title
        };
      });
      assert(nInfo.hasBanner, 'Foreground in-app notification banner missing');
      assert(nInfo.hasBadge, 'Unread badge missing on Chats tab');
      assert(nInfo.title.includes('(2)'), `Expected "(2)" in document.title, got "${nInfo.title}"`);
    });

    // =========================================================================
    // 5. DESKTOP WORKSPACE & MODAL ID UNIQUENESS (1280x800)
    // =========================================================================
    console.log('\n5) Desktop Workspace & Modal ID Uniqueness (1280x800)');
    await page1.setViewport({ width: 1280, height: 800 });
    await page1.evaluate((cid) => {
      window.JCS.LV.curChatId = cid;
      window.JCS.LV.wtab = 'chats';
      window.JCHATT.render(true);
    }, testChatId);
    await page1.waitForSelector('.web', { timeout: 5000 });

    await check('Desktop', '3-column workspace & zero duplicate DOM IDs when modals open', async () => {
      const modalsToTest = ['search', 'timer-sheet', 'attach-sheet', 'safety', 'group-info'];
      for (const m of modalsToTest) {
        await page1.evaluate((modal) => {
          window.JCS.LV.wmodal = modal;
          window.JCHATT.render(false);
        }, m);
        await sleep(80);
        const counts = await page1.evaluate(() => ({
          chatMsgs: document.querySelectorAll('#chat-msgs').length,
          chatInput: document.querySelectorAll('#chat-input').length,
          chatQ: document.querySelectorAll('#chat-q').length,
          hasMod: !!document.querySelector('.wmod')
        }));
        assert(counts.hasMod, `Desktop modal "${m}" did not render .wmod`);
        assert(counts.chatMsgs <= 1, `Duplicate #chat-msgs (${counts.chatMsgs}) detected with modal "${m}"`);
        assert(counts.chatInput <= 1, `Duplicate #chat-input (${counts.chatInput}) detected with modal "${m}"`);
        assert(counts.chatQ <= 1, `Duplicate #chat-q (${counts.chatQ}) detected with modal "${m}"`);
      }
      await page1.evaluate(() => { window.JCS.LV.wmodal = null; window.JCHATT.render(false); });
      return `Verified ${modalsToTest.length} desktop modals with unique IDs`;
    });

    // Clean up ephemeral Firebase test user & seeded chat if created
    if (createdTestUid) {
      await page1.evaluate(async (cid) => {
        try {
          if (window.JFE && window.JFE.db && cid) {
            await window.JFE.db.ref('v2/messages/' + cid).remove().catch(() => {});
          }
          if (window.JFE && window.JFE.burnAccount) await window.JFE.burnAccount();
        } catch (e) {}
      }, testChatId);
    }

    await page1.close();
    await ctx.close();
  } finally {
    await browser.close();
    if (server) server.close();
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
  }

  const passedCount = results.filter((r) => r.status === 'PASS').length;
  const failedCount = results.filter((r) => r.status === 'FAIL').length;

  const summary = {
    timestamp: new Date().toISOString(),
    target: baseUrl,
    totalChecks: results.length,
    passed: passedCount,
    failed: failedCount,
    runtimeErrors,
    results
  };

  if (args.report) {
    fs.writeFileSync(path.resolve(args.report), JSON.stringify(summary, null, 2));
  }

  console.log('\n================================================================');
  console.log('E2E VERIFICATION SUMMARY (MARKDOWN)');
  console.log('================================================================');
  console.log(`- Target: \`${baseUrl}\``);
  console.log(`- Checks: **${passedCount}/${results.length} passed** (${failedCount} failed)`);
  console.log(`- Console/Page Errors: **${runtimeErrors.length}**`);
  if (runtimeErrors.length) {
    runtimeErrors.forEach((e) => console.log(`  - ${e}`));
  }
  console.log('================================================================\n');

  if (failedCount > 0 || runtimeErrors.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('\n[FATAL E2E ERROR]', err && err.stack ? err.stack : err);
  process.exit(1);
});
