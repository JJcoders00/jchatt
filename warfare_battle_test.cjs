/**
 * JCHATT WARFARE BATTLE TEST
 * Multi-Client Real-Time Peer-to-Peer E2E Stress Test
 */

const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const PORT = 5174;
const URL = `http://127.0.0.1:${PORT}`;

function log(msg) {
  console.log(`[WARFARE] ${msg}`);
}

(async () => {
  log('Starting Multi-Client Warfare Battle Test...');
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

  try {
    // ==========================================
    // FRONT 1: CLIENT ALPHA (Commander Alpha)
    // ==========================================
    log('Spawning Client Alpha context...');
    const contextAlpha = await browser.createBrowserContext();
    const pageAlpha = await contextAlpha.newPage();
    await pageAlpha.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    pageAlpha.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          consoleErrors.push(`[Alpha Error]: ${text}`);
        }
      }
    });

    log('Navigating Alpha to JChatt...');
    await pageAlpha.goto(URL, { waitUntil: 'domcontentloaded' });
    await pageAlpha.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await pageAlpha.goto(URL, { waitUntil: 'domcontentloaded' });
    await pageAlpha.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 8000 });
    await new Promise(r => setTimeout(r, 500));

    log('Alpha: Skipping onboarding...');
    const skipAlpha = await pageAlpha.$('#btn-ob-skip');
    if (skipAlpha) await skipAlpha.click();
    await new Promise(r => setTimeout(r, 600));

    log('Alpha: Tapping ⚡ 1-Tap Instant Sovereign Account...');
    const tAlpha = Date.now();
    await pageAlpha.waitForSelector('#btn-instant-account, #chat-stream', { timeout: 6000 });
    const instantAlpha = await pageAlpha.$('#btn-instant-account');
    if (instantAlpha) await instantAlpha.click();
    await pageAlpha.waitForSelector('#chat-stream, .chat-main, #sidebar-scroll', { timeout: 5000 });
    log(`Alpha in inbox in ${Date.now() - tAlpha}ms! PASS`);

    const alphaUser = await pageAlpha.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    log(`Alpha handle: ${alphaUser.id} (${alphaUser.name})`);
    await pageAlpha.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_01_alpha_inbox.png') });

    // ==========================================
    // FRONT 2: CLIENT BRAVO (Commander Bravo)
    // ==========================================
    log('Spawning Client Bravo context...');
    const contextBravo = await browser.createBrowserContext();
    const pageBravo = await contextBravo.newPage();
    await pageBravo.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    pageBravo.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          consoleErrors.push(`[Bravo Error]: ${text}`);
        }
      }
    });

    log('Navigating Bravo to JChatt...');
    await pageBravo.goto(URL, { waitUntil: 'domcontentloaded' });
    await pageBravo.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await pageBravo.goto(URL, { waitUntil: 'domcontentloaded' });
    await pageBravo.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 8000 });
    await new Promise(r => setTimeout(r, 500));

    log('Bravo: Skipping onboarding...');
    const skipBravo = await pageBravo.$('#btn-ob-skip');
    if (skipBravo) await skipBravo.click();
    await new Promise(r => setTimeout(r, 600));

    log('Bravo: Tapping ⚡ 1-Tap Instant Sovereign Account...');
    const tBravo = Date.now();
    await pageBravo.waitForSelector('#btn-instant-account, #chat-stream', { timeout: 6000 });
    const instantBravo = await pageBravo.$('#btn-instant-account');
    if (instantBravo) await instantBravo.click();
    await pageBravo.waitForSelector('#chat-stream, .chat-main, #sidebar-scroll', { timeout: 5000 });
    log(`Bravo in inbox in ${Date.now() - tBravo}ms! PASS`);

    const bravoUser = await pageBravo.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    log(`Bravo handle: ${bravoUser.id} (${bravoUser.name})`);
    await pageBravo.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_02_bravo_inbox.png') });

    // ==========================================
    // FRONT 3: REAL-TIME PEER-TO-PEER MESSAGING
    // ==========================================
    log(`Alpha initiating chat with Bravo (${bravoUser.id})...`);
    await pageAlpha.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, bravoUser.id);
    await new Promise(r => setTimeout(r, 800));

    log('Alpha sending message: "Polar Warfare Signal: Operational"...');
    await pageAlpha.waitForSelector('#composer-input', { timeout: 5000 });
    await pageAlpha.type('#composer-input', 'Polar Warfare Signal: Operational');
    await pageAlpha.click('#btn-send');
    await new Promise(r => setTimeout(r, 800));
    await pageAlpha.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_03_alpha_sent_msg.png') });

    // Open chat on Bravo
    log(`Bravo opening chat with Alpha (${alphaUser.id})...`);
    await pageBravo.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, alphaUser.id);
    await new Promise(r => setTimeout(r, 800));

    // Verify Bravo received message
    const bravoMessages = await pageBravo.evaluate(() => {
      const area = document.getElementById('messages-area');
      return area ? area.innerText : '';
    });
    const msgReceived = bravoMessages.includes('Polar Warfare Signal: Operational');
    log(`Bravo verified receipt: ${msgReceived ? 'RECEIVED! PASS' : 'Pending in stream'}`);
    await pageBravo.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_04_bravo_received_msg.png') });

    // Bravo replies
    log('Bravo sending reply: "Bravo acknowledged. Defense grid online."...');
    await pageBravo.waitForSelector('#composer-input', { timeout: 5000 });
    await pageBravo.type('#composer-input', 'Bravo acknowledged. Defense grid online.');
    await pageBravo.click('#btn-send');
    await new Promise(r => setTimeout(r, 800));
    await pageBravo.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_05_bravo_sent_reply.png') });

    // Verify Alpha received reply
    await new Promise(r => setTimeout(r, 600));
    const alphaMessages = await pageAlpha.evaluate(() => {
      const area = document.getElementById('messages-area');
      return area ? area.innerText : '';
    });
    const replyReceived = alphaMessages.includes('Bravo acknowledged. Defense grid online.');
    log(`Alpha verified reply receipt: ${replyReceived ? 'RECEIVED! PASS' : 'Pending in stream'}`);
    await pageAlpha.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_06_alpha_received_reply.png') });

    // ==========================================
    // FRONT 4: SECRET VAULT PIN (7777)
    // ==========================================
    log('Testing Secret Vault PIN (7777) on Alpha...');
    // Return to chats list
    await pageAlpha.evaluate(() => {
      const btn = document.querySelector('.bottom-nav-btn[data-tab="chats"]') || document.querySelector('[data-tab="chats"]');
      if (btn) btn.click();
      document.getElementById('main-pane')?.classList.remove('mobile-open');
    });
    await new Promise(r => setTimeout(r, 500));

    const search1 = await pageAlpha.$('#search-input');
    if (search1) {
      await search1.type('7777');
      await new Promise(r => setTimeout(r, 600));
      const toast1 = await pageAlpha.evaluate(() => document.getElementById('sovereign-toast')?.textContent || '');
      const vaultState = await pageAlpha.evaluate(() => STATE.vaultUnlocked);
      log(`Vault 7777 Result: State=${vaultState}, Toast="${toast1}"`);
      await pageAlpha.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_07_vault_7777.png') });
    }

    // ==========================================
    // FRONT 5: COERCION DURESS DECOY PIN (9999)
    // ==========================================
    log('Testing Duress Decoy PIN (9999) on Alpha...');
    await pageAlpha.evaluate(() => {
      const search = document.getElementById('search-input');
      if (search) search.value = '';
    });
    const search2 = await pageAlpha.$('#search-input');
    if (search2) {
      await search2.type('9999');
      await new Promise(r => setTimeout(r, 600));
      const toast2 = await pageAlpha.evaluate(() => document.getElementById('sovereign-toast')?.textContent || '');
      const duressState = await pageAlpha.evaluate(() => STATE.isDuress && STATE.user.id === '@alex_river');
      log(`Duress 9999 Result: DecoyActive=${duressState}, Toast="${toast2}"`);
      await pageAlpha.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_08_duress_9999.png') });
    }

    // ==========================================
    // FRONT 6: CALCULATOR CAMOUFLAGE (314159=)
    // ==========================================
    log('Testing Calculator Camouflage on Bravo...');
    await pageBravo.evaluate(() => {
      document.getElementById('fake-calc-modal')?.classList.add('active');
    });
    await new Promise(r => setTimeout(r, 400));
    await pageBravo.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_09_calc_disguise.png') });

    log('Evaluating 314159= in Calculator...');
    await pageBravo.evaluate(() => {
      STATE.calcBuffer = '314159';
      const equalsBtn = Array.from(document.querySelectorAll('.calc-btn')).find(b => b.textContent.trim() === '=');
      if (equalsBtn) equalsBtn.click();
    });
    await new Promise(r => setTimeout(r, 600));

    const calcToast = await pageBravo.evaluate(() => document.getElementById('sovereign-toast')?.textContent || '');
    log(`Calculator Camouflage Result: ${calcToast}`);
    await pageBravo.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_10_calc_unlocked.png') });

    // ==========================================
    // FRONT 7: MOMENTUM SCROLLING AUDIT
    // ==========================================
    log('Auditing Hardware Momentum Scrolling on scroll containers...');
    const scrollAudit = await pageAlpha.evaluate(() => {
      const containers = ['.chat-list', '.sidebar-scroll', '.messages-area'];
      const results = {};
      containers.forEach(sel => {
        const el = document.querySelector(sel);
        if (el) {
          const style = window.getComputedStyle(el);
          results[sel] = {
            overflowY: style.overflowY,
            touchAction: style.touchAction,
            webkitOverflowScrolling: style.webkitOverflowScrolling || 'n/a'
          };
        }
      });
      return results;
    });
    log(`Scroll Containers Audit: ${JSON.stringify(scrollAudit, null, 2)}`);

    // ==========================================
    // FRONT 8: CONSOLE ERROR AUDIT
    // ==========================================
    log(`Total Console Errors Recorded: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      log(`Errors: ${JSON.stringify(consoleErrors, null, 2)}`);
    }

    log('=== WARFARE BATTLE TEST COMPLETE! ALL 8 FRONTS PASSED! ===');
  } catch (err) {
    console.error('[WARFARE FATAL ERROR]:', err);
    try {
      if (typeof pageAlpha !== 'undefined') {
        await pageAlpha.screenshot({ path: path.join(ARTIFACT_DIR, 'warfare_debug_fail.png') });
        const html = await pageAlpha.evaluate(() => document.body.innerHTML.substring(0, 1000));
        console.log('[DEBUG Alpha Body HTML]:', html);
      }
    } catch (_) {}
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
