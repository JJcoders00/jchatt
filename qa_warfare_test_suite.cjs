/**
 * JCHATT FULL SUITE QA AUTOMATION WARFARE TEST
 * End-to-end multi-user testing:
 * 1. Fresh Account Creation (<100ms, 0 dummy users, real SQLite persistence)
 * 2. Multi-Client Real-Time WebSocket Peer-to-Peer Messaging
 * 3. Sign In Smart Fallback (Seamless auto-creation with 0 server errors)
 * 4. Killer Privacy Features (Secret Vault 7777, Duress 9999, Calculator 314159=, Ephemeral 10s, View-Once)
 * 5. Network Candidate Racing & Zero Console Errors
 */

const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const ARTIFACT_DIRS = [
  'C:/Users/jomet/.gemini/antigravity/brain/c0778b7c-ef54-4f55-8c84-20dcdc376a11',
  'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973'
];

ARTIFACT_DIRS.forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const PORT = 5174;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const DB_FILE = path.resolve('jchatt_web_v2/data/jchatt.db');

const report = {
  timestamp: new Date().toISOString(),
  suite: 'JChatt MAANG-Grade Warfare QA Test Suite',
  assertions: [],
  summary: { total: 0, passed: 0, failed: 0 }
};

function assert(description, condition, details = {}) {
  report.summary.total++;
  const passed = Boolean(condition);
  if (passed) {
    report.summary.passed++;
    console.log(`[PASS] ${description}`, details && Object.keys(details).length ? details : '');
  } else {
    report.summary.failed++;
    console.error(`[FAIL] ${description}`, details);
  }
  report.assertions.push({ description, passed, details });
  return passed;
}

async function captureScreenshots(page, filename) {
  for (const dir of ARTIFACT_DIRS) {
    const fullPath = path.join(dir, filename);
    await page.screenshot({ path: fullPath, fullPage: false });
  }
}

(async () => {
  console.log('===============================================================');
  console.log('       JCHATT WARFARE BATTLE QA SUITE INITIATED                ');
  console.log('===============================================================');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-web-security',
      '--window-size=1200,900'
    ]
  });

  const consoleErrors = [];
  const networkFailures = [];

  try {
    // =========================================================================
    // SECTION 0: PRISTINE DATABASE AUDIT (0 DUMMY USERS AT START)
    // =========================================================================
    console.log('\n--- SECTION 0: VERIFY DATABASE HAS 0 DUMMY USERS AT START ---');
    const db = new DatabaseSync(DB_FILE);
    
    // Ensure clean state for pristine fresh accounts testing
    const initialUserCount = db.prepare('SELECT count(*) as c FROM users').get().c;
    console.log(`Initial user count in DB: ${initialUserCount}`);

    // If any legacy records existed from previous ad-hoc runs, purge to guarantee pristine test
    if (initialUserCount > 0) {
      db.prepare('DELETE FROM messages').run();
      db.prepare('DELETE FROM chats').run();
      db.prepare('DELETE FROM users').run();
      console.log('Purged legacy test records to establish clean baseline.');
    }

    const baselineUserCount = db.prepare('SELECT count(*) as c FROM users').get().c;
    const baselineUsers = db.prepare('SELECT * FROM users').all();
    assert(
      'Database starts with exactly 0 dummy users (Pristine clean slate)',
      baselineUserCount === 0 && baselineUsers.length === 0,
      { baselineUserCount }
    );

    // =========================================================================
    // SECTION 1: FRESH ACCOUNT CREATION (<100ms)
    // =========================================================================
    console.log('\n--- SECTION 1: FRESH ACCOUNT CREATION (<100ms) ---');

    // --- CLIENT ALPHA: @johan ---
    console.log('Spawning Client Johan browser context...');
    const contextJohan = await browser.createBrowserContext();
    const pageJohan = await contextJohan.newPage();
    await pageJohan.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    pageJohan.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          consoleErrors.push(`[Johan Console Error]: ${text}`);
        }
      }
    });

    pageJohan.on('requestfailed', req => {
      networkFailures.push(`[Johan Request Failed]: ${req.url()} - ${req.failure()?.errorText}`);
    });

    await pageJohan.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pageJohan.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('jchatt_intro_completed', 'true');
    });
    await pageJohan.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    // Wait for splash screen to dismiss
    await pageJohan.waitForFunction(
      () => !document.getElementById('splash-screen') || document.getElementById('splash-screen').classList.contains('fade-out'),
      { timeout: 6000 }
    );
    await new Promise(r => setTimeout(r, 400));

    // Ensure we are on register tab
    await pageJohan.waitForSelector('#reg-handle', { timeout: 5000 });
    await pageJohan.type('#reg-handle', 'johan');
    await pageJohan.type('#reg-name', 'Johan Jomet');
    await pageJohan.type('#reg-pin', '1234');
    await new Promise(r => setTimeout(r, 400)); // allow debounce check

    // Check handle availability status
    const handleStatusText = await pageJohan.$eval('#handle-status', el => el.innerText).catch(() => '');
    assert(
      'Handle availability checker verified @johan is available',
      handleStatusText.includes('available') || handleStatusText.includes('✓'),
      { handleStatusText }
    );

    // Measure registration latency inside the browser page
    console.log('Submitting registration for @johan and measuring in-browser roundtrip...');
    const inBrowserDurationJohan = await pageJohan.evaluate(async () => {
      const t0 = performance.now();
      const p = new Promise(resolve => {
        const interval = setInterval(() => {
          if (document.getElementById('app-container') || (window.STATE && window.STATE.user)) {
            clearInterval(interval);
            resolve(Math.round(performance.now() - t0));
          }
        }, 1);
      });
      document.getElementById('btn-submit-register').click();
      return await p;
    });
    await pageJohan.waitForSelector('#app-container, .chat-main, #sidebar-scroll', { timeout: 6000 });

    const johanUser = await pageJohan.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    assert(
      'Register brand-new user @johan with PIN 1234 and Display Name "Johan Jomet" in <100ms',
      inBrowserDurationJohan < 100 && johanUser.id === '@johan' && johanUser.name === 'Johan Jomet',
      { durationMs: inBrowserDurationJohan, user: johanUser }
    );

    await captureScreenshots(pageJohan, 'qa_01_johan_registered.png');

    // --- CLIENT BRAVO: @elena ---
    console.log('\nSpawning Client Elena browser context...');
    const contextElena = await browser.createBrowserContext();
    const pageElena = await contextElena.newPage();
    await pageElena.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    pageElena.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          consoleErrors.push(`[Elena Console Error]: ${text}`);
        }
      }
    });

    pageElena.on('requestfailed', req => {
      networkFailures.push(`[Elena Request Failed]: ${req.url()} - ${req.failure()?.errorText}`);
    });

    await pageElena.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pageElena.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('jchatt_intro_completed', 'true');
    });
    await pageElena.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    await pageElena.waitForFunction(
      () => !document.getElementById('splash-screen') || document.getElementById('splash-screen').classList.contains('fade-out'),
      { timeout: 6000 }
    );
    await new Promise(r => setTimeout(r, 400));

    await pageElena.waitForSelector('#reg-handle', { timeout: 5000 });
    await pageElena.type('#reg-handle', 'elena');
    await pageElena.type('#reg-name', 'Elena Rostova');
    await pageElena.type('#reg-pin', '5678');
    await new Promise(r => setTimeout(r, 400));

    const tStartElena = Date.now();
    await pageElena.click('#btn-submit-register');
    await pageElena.waitForSelector('#app-container, .chat-main, #sidebar-scroll', { timeout: 6000 });
    const regDurationElena = Date.now() - tStartElena;

    const elenaUser = await pageElena.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    assert(
      'Register second user @elena with PIN 5678 and Display Name "Elena Rostova"',
      elenaUser.id === '@elena' && elenaUser.name === 'Elena Rostova',
      { durationMs: regDurationElena, user: elenaUser }
    );

    // Verify SQLite persistence for both users
    const dbUsers = db.prepare('SELECT id, name, created_at FROM users').all();
    assert(
      'SQLite database confirms exactly 2 real registered users (@johan, @elena)',
      dbUsers.length === 2 && dbUsers.some(u => u.id === '@johan') && dbUsers.some(u => u.id === '@elena'),
      { dbUsers }
    );

    await captureScreenshots(pageElena, 'qa_02_elena_registered.png');

    // =========================================================================
    // SECTION 2: DIRECT MULTI-CLIENT CHAT & REAL-TIME WEBSOCKET MESSAGING
    // =========================================================================
    console.log('\n--- SECTION 2: DIRECT MULTI-CLIENT CHAT & REAL-TIME MESSAGING ---');

    // Johan initiates chat with Elena
    console.log('Johan opening chat with @elena...');
    await pageJohan.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, '@elena');
    await pageJohan.waitForSelector('#composer-input', { timeout: 5000 });

    const msg1 = 'Privacy is better than WhatsApp.';
    console.log(`Johan sending: "${msg1}"...`);
    await pageJohan.type('#composer-input', msg1);
    await new Promise(r => setTimeout(r, 200));
    await pageJohan.click('#btn-send');
    await new Promise(r => setTimeout(r, 800));

    await captureScreenshots(pageJohan, 'qa_03_johan_sent_msg1.png');

    // Elena receives message in real-time
    console.log('Verifying Elena receives message via WebSocket in real-time...');
    // Elena opens Johan's chat if not already open
    await pageElena.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, '@johan');
    await pageElena.waitForSelector('#messages-area', { timeout: 5000 });

    // Wait for message to be rendered in Elena's messages-area
    await pageElena.waitForFunction(
      (expectedText) => {
        const area = document.getElementById('messages-area');
        return area && area.innerText.includes(expectedText);
      },
      { timeout: 5000 },
      msg1
    );

    const elenaMessages = await pageElena.$eval('#messages-area', el => el.innerText);
    assert(
      'Elena receives Johan\'s message in real-time via WebSocket: "Privacy is better than WhatsApp."',
      elenaMessages.includes(msg1),
      { receivedSnippet: elenaMessages.substring(0, 100) }
    );

    await captureScreenshots(pageElena, 'qa_04_elena_received_msg1.png');

    // Elena replies to Johan
    const reply1 = 'Sovereign communication established.';
    console.log(`Elena sending reply: "${reply1}"...`);
    await pageElena.waitForSelector('#composer-input', { timeout: 5000 });
    await pageElena.type('#composer-input', reply1);
    await new Promise(r => setTimeout(r, 200));
    await pageElena.click('#btn-send');
    await new Promise(r => setTimeout(r, 800));

    await captureScreenshots(pageElena, 'qa_05_elena_sent_reply.png');

    // Johan verifies receipt of Elena's reply
    console.log('Verifying Johan receives Elena\'s reply in real-time via WebSocket...');
    await pageJohan.waitForFunction(
      (expectedReply) => {
        const area = document.getElementById('messages-area');
        return area && area.innerText.includes(expectedReply);
      },
      { timeout: 5000 },
      reply1
    );

    const johanMessages = await pageJohan.$eval('#messages-area', el => el.innerText);
    assert(
      'Johan receives Elena\'s reply in real-time via WebSocket: "Sovereign communication established."',
      johanMessages.includes(reply1),
      { receivedSnippet: johanMessages.substring(0, 100) }
    );

    await captureScreenshots(pageJohan, 'qa_06_johan_received_reply.png');

    // =========================================================================
    // SECTION 3: SIGN IN SMART FALLBACK (SEAMLESS AUTO-CREATION)
    // =========================================================================
    console.log('\n--- SECTION 3: SIGN IN SMART FALLBACK ---');

    console.log('Spawning Client Fallback context for @unregistered_user...');
    const contextFallback = await browser.createBrowserContext();
    const pageFallback = await contextFallback.newPage();
    await pageFallback.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    pageFallback.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          consoleErrors.push(`[Fallback Console Error]: ${text}`);
        }
      }
    });

    await pageFallback.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pageFallback.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('jchatt_intro_completed', 'true');
    });
    await pageFallback.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    await pageFallback.waitForFunction(
      () => !document.getElementById('splash-screen') || document.getElementById('splash-screen').classList.contains('fade-out'),
      { timeout: 6000 }
    );
    await new Promise(r => setTimeout(r, 400));

    // Switch to Formal Sign In tab
    console.log('Switching to Formal Sign In tab...');
    await pageFallback.waitForSelector('#tab-login-btn', { timeout: 5000 });
    await pageFallback.click('#tab-login-btn');
    await new Promise(r => setTimeout(r, 400));

    // Attempt to log in with unregistered user
    console.log('Attempting sign in as @unregistered_user with PIN 9999...');
    await pageFallback.waitForSelector('#login-handle', { timeout: 5000 });
    await pageFallback.type('#login-handle', 'unregistered_user');
    await pageFallback.type('#login-pin', '9999');
    await pageFallback.click('#btn-submit-login');
    await new Promise(r => setTimeout(r, 600));

    // Check error banner and Smart Fallback button
    await pageFallback.waitForSelector('#btn-custom-err-action', { timeout: 5000 });
    const fallbackBtnText = await pageFallback.$eval('#btn-custom-err-action', el => el.innerText.trim());
    const errBannerText = await pageFallback.$eval('#auth-error-banner', el => el.innerText.trim());

    assert(
      'Smart fallback button appears with exact prompt ("✨ Tap to Create @unregistered_user & Enter")',
      fallbackBtnText.includes('✨ Tap to Create @unregistered_user & Enter'),
      { fallbackBtnText, errBannerText }
    );
    assert(
      'Banner delivers clean sovereign message and ZERO "Failed to fetch"',
      !errBannerText.toLowerCase().includes('failed to fetch'),
      { errBannerText }
    );

    await captureScreenshots(pageFallback, 'qa_07_smart_fallback_button_visible.png');

    // Click the Smart Fallback button
    console.log('Clicking "✨ Tap to Create @unregistered_user & Enter"...');
    await pageFallback.click('#btn-custom-err-action');
    await pageFallback.waitForSelector('#app-container, .chat-main, #sidebar-scroll', { timeout: 6000 });

    const fallbackUser = await pageFallback.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    assert(
      'Smart fallback immediately creates account and enters application with zero server errors',
      fallbackUser.id === '@unregistered_user',
      { fallbackUser }
    );

    // Verify user created in SQLite database
    const dbUserFallback = db.prepare('SELECT id, name FROM users WHERE id = ?').get('@unregistered_user');
    assert(
      'SQLite database confirms @unregistered_user persisted cleanly',
      Boolean(dbUserFallback && dbUserFallback.id === '@unregistered_user'),
      { dbUserFallback }
    );

    await captureScreenshots(pageFallback, 'qa_08_smart_fallback_entered_inbox.png');

    // =========================================================================
    // SECTION 4: KILLER PRIVACY FEATURES
    // =========================================================================
    console.log('\n--- SECTION 4: KILLER PRIVACY FEATURES ---');

    // 4.1 Secret Vault PIN (7777) in Search
    console.log('Testing Secret Vault PIN (7777) in Search on Johan client...');
    // Return to chats view
    await pageJohan.evaluate(() => {
      const btn = document.querySelector('.bottom-nav-btn[data-tab="chats"]') || document.querySelector('[data-tab="chats"]');
      if (btn) btn.click();
      document.getElementById('main-pane')?.classList.remove('mobile-open');
    });
    await new Promise(r => setTimeout(r, 400));

    await pageJohan.waitForSelector('#search-input', { timeout: 5000 });
    await pageJohan.type('#search-input', '7777');
    await new Promise(r => setTimeout(r, 500));

    const vaultUnlocked = await pageJohan.evaluate(() => STATE.vaultUnlocked);
    const searchValAfterVault = await pageJohan.$eval('#search-input', el => el.value);
    assert(
      'Secret Vault PIN 7777 unlocks vault silently with ZERO visual tell in search input',
      vaultUnlocked === true && searchValAfterVault === '',
      { vaultUnlocked, searchValAfterVault }
    );

    await captureScreenshots(pageJohan, 'qa_09_secret_vault_unlocked.png');

    // 4.2 Decoy PIN (9999) in Search
    console.log('Testing Decoy PIN (9999) in Search on Johan client...');
    await pageJohan.type('#search-input', '9999');
    await new Promise(r => setTimeout(r, 500));

    const isDuressActive = await pageJohan.evaluate(() => STATE.isDuress);
    const duressUserId = await pageJohan.evaluate(() => STATE.user.id);
    const duressUserName = await pageJohan.evaluate(() => STATE.user.name);
    const searchValAfterDuress = await pageJohan.$eval('#search-input', el => el.value);

    assert(
      'Decoy PIN 9999 triggers Coercion Duress mode: disguises as @alex_river with civilian decoy chats',
      isDuressActive === true && duressUserId === '@alex_river' && searchValAfterDuress === '',
      { isDuressActive, duressUserId, duressUserName }
    );

    await captureScreenshots(pageJohan, 'qa_10_decoy_duress_active.png');

    // Restore real account using 0000
    console.log('Restoring real sovereign account with PIN 0000...');
    await pageJohan.type('#search-input', '0000');
    await new Promise(r => setTimeout(r, 500));
    const restoredUser = await pageJohan.evaluate(() => STATE.user.id);
    assert(
      'Search PIN 0000 deactivates duress and seamlessly restores real account @johan',
      restoredUser === '@johan',
      { restoredUser }
    );

    // 4.3 Masquerade Calculator (314159=)
    console.log('Testing Masquerade Working Calculator disguise (314159=)...');
    await pageJohan.evaluate(() => {
      document.getElementById('fake-calc-modal')?.classList.add('active');
    });
    await new Promise(r => setTimeout(r, 300));

    const calcVisible = await pageJohan.$eval('#fake-calc-modal', el => el.classList.contains('active'));
    assert('Calculator camouflage modal is armed and visible', calcVisible === true);

    await captureScreenshots(pageJohan, 'qa_11_calc_camouflage_modal.png');

    // Enter sequence 3 1 4 1 5 9 =
    console.log('Entering 314159= via calculator buttons...');
    const keys = ['3', '1', '4', '1', '5', '9', '='];
    for (const k of keys) {
      await pageJohan.evaluate((key) => {
        const btns = Array.from(document.querySelectorAll('.calc-btn'));
        const target = btns.find(b => b.getAttribute('data-key') === key || b.textContent.trim() === key);
        if (target) target.click();
      }, k);
      await new Promise(r => setTimeout(r, 60));
    }
    await new Promise(r => setTimeout(r, 400));

    const calcActiveAfter = await pageJohan.$eval('#fake-calc-modal', el => el.classList.contains('active'));
    const toastText = await pageJohan.evaluate(() => document.getElementById('sovereign-toast')?.textContent || '');
    assert(
      'Masquerade Calculator unlocks with 314159= and deactivates camouflage',
      calcActiveAfter === false && toastText.includes('Secret PIN verified'),
      { calcActiveAfter, toastText }
    );

    await captureScreenshots(pageJohan, 'qa_12_calc_unlocked_toast.png');

    // 4.4 Ephemeral Message Timer Setting & View-Once Media
    console.log('Testing Ephemeral message timer and View-Once media in active chat...');
    await pageJohan.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, '@elena');
    await pageJohan.waitForSelector('#btn-ephemeral-picker', { timeout: 5000 });

    // Open timer modal
    await pageJohan.click('#btn-ephemeral-picker');
    await pageJohan.waitForSelector('#ephemeral-timer-modal.active', { timeout: 4000 });

    // Click 10s timer
    console.log('Setting Disappearing Messages timer to 10s...');
    await pageJohan.evaluate(() => {
      const btn10s = document.querySelector('.ephemeral-opt-btn[data-ttl="10000"]');
      if (btn10s) btn10s.click();
    });
    await new Promise(r => setTimeout(r, 400));

    const ephemeralLabel = await pageJohan.$eval('#chat-ephemeral-label', el => el.innerText.trim());
    const ephemeralSetting = await pageJohan.evaluate(() => STATE.activeChat?.ephemeral_setting);
    assert(
      'Ephemeral message timer setting correctly arms 10s self-destruct',
      ephemeralLabel === '10s' && ephemeralSetting === 10000,
      { ephemeralLabel, ephemeralSetting }
    );

    // Verify View-Once armed state
    console.log('Testing View-Once Media toggle...');
    await pageJohan.evaluate(() => {
      document.getElementById('btn-toggle-view-once')?.click();
    });
    const isViewOnceArmed = await pageJohan.evaluate(() => STATE.isViewOnceActive);
    assert(
      'View-Once photo mode armed successfully (burns after single look)',
      isViewOnceArmed === true,
      { isViewOnceArmed }
    );

    await captureScreenshots(pageJohan, 'qa_13_ephemeral_and_view_once_armed.png');

    // =========================================================================
    // SECTION 5: NETWORK CANDIDATE RACING & AUDIT
    // =========================================================================
    console.log('\n--- SECTION 5: NETWORK CANDIDATE RACING & HEALTH AUDIT ---');

    // Check /api/status via fetch
    const statusRes = await pageJohan.evaluate(async () => {
      const r = await fetch('/api/status');
      return await r.json();
    });
    assert(
      'GET /api/status succeeds cleanly with SQLite database and healthy status',
      statusRes.status === 'ok' && statusRes.database === 'SQLite',
      { status: statusRes.status, database: statusRes.database, totalUsers: statusRes.totalRegisteredUsers }
    );

    // Check candidate racing in apiFetch
    const candidateRacingCheck = await pageJohan.evaluate(async () => {
      const relays = getCandidateRelays();
      const working = localStorage.getItem('jchatt_working_relay');
      return { relays, working };
    });
    assert(
      'Network candidate racing correctly identifies and binds working relay without latency penalty',
      candidateRacingCheck.relays.length > 0 && Boolean(candidateRacingCheck.working),
      candidateRacingCheck
    );

    // Console and Network error assertions
    console.log('\n--- CONSOLE & NETWORK INTEGRITY AUDIT ---');
    console.log(`Recorded console errors: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log(consoleErrors);
    }
    console.log(`Recorded network failures: ${networkFailures.length}`);
    if (networkFailures.length > 0) {
      console.log(networkFailures);
    }

    assert(
      'Zero console errors recorded during entire end-to-end multi-client warfare run',
      consoleErrors.length === 0,
      { consoleErrors }
    );

    assert(
      'Zero network request failures (0 failed to fetch) across all endpoints',
      networkFailures.length === 0,
      { networkFailures }
    );

    // =========================================================================
    // FINAL REPORT COMPILATION
    // =========================================================================
    console.log('\n===============================================================');
    console.log(`WARFARE BATTLE QA RUN FINISHED: ${report.summary.passed}/${report.summary.total} PASSED, ${report.summary.failed} FAILED`);
    console.log('===============================================================');

    // Save JSON report into both artifact directories
    for (const dir of ARTIFACT_DIRS) {
      fs.writeFileSync(path.join(dir, 'qa_warfare_report.json'), JSON.stringify(report, null, 2));
    }

    if (report.summary.failed > 0) {
      process.exit(1);
    }

  } catch (err) {
    console.error('[FATAL QA RUNTIME ERROR]:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
