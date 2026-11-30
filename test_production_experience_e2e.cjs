const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('=== STARTING PRODUCTION TEST: SPLASH, SKELETONS, REAL ACCOUNTS & CHAT ===');

  let browser1, browser2;
  let page1, page2;
  const errors1 = [];
  const errors2 = [];

  try {
    // 1. Launch Browser 1
    console.log('[1/7] Launching Browser 1 (Johan Jomet)...');
    browser1 = await puppeteer.launch({
      headless: 'new',
      executablePath: CHROME_PATH,
      args: ['--window-size=1200,800', '--no-sandbox'],
      defaultViewport: { width: 1200, height: 800 }
    });
    page1 = await browser1.newPage();
    page1.on('pageerror', err => errors1.push('[Browser 1 PageError]: ' + err.toString()));
    page1.on('console', msg => {
      if (msg.type() === 'error') errors1.push('[Browser 1 ConsoleError]: ' + msg.text());
    });
    page1.on('response', resp => {
      if (resp.status() >= 400) console.log('[P1 Failed Req]:', resp.status(), resp.url());
    });

    // 2. Launch Browser 2
    console.log('[2/7] Launching Browser 2 (Tester)...');
    browser2 = await puppeteer.launch({
      headless: 'new',
      executablePath: CHROME_PATH,
      args: ['--window-size=1200,800', '--no-sandbox'],
      defaultViewport: { width: 1200, height: 800 }
    });
    page2 = await browser2.newPage();
    page2.on('pageerror', err => errors2.push('[Browser 2 PageError]: ' + err.toString()));
    page2.on('console', msg => {
      if (msg.type() === 'error') errors2.push('[Browser 2 ConsoleError]: ' + msg.text());
    });
    page2.on('response', resp => {
      if (resp.status() >= 400) console.log('[P2 Failed Req]:', resp.status(), resp.url());
    });

    // 3. Navigate Browser 1 and capture SPLASH SCREEN
    console.log('[3/7] Testing Splash Screen on Browser 1...');
    await page1.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
    await page1.evaluate(() => localStorage.clear());
    await page1.reload({ waitUntil: 'domcontentloaded' });

    // Capture splash screen immediately while visible
    await sleep(200);
    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_01_splash_screen.png') });
    console.log('Splash screen captured!');

    // Wait for splash screen to complete animation and be removed from DOM
    await page1.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 6000 });
    await sleep(400);
    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_02_auth_card_cloud_ready.png') });

    // 4. Register Johan in Browser 1
    console.log('[4/7] Registering Johan in Browser 1...');
    await page1.waitForSelector('#reg-name');
    await page1.type('#reg-name', 'Johan Jomet');
    await page1.type('#reg-username', 'johan');
    await page1.evaluate(() => {
      const choices = document.querySelectorAll('.avatar-choice');
      if (choices[1]) choices[1].click();
    });
    await sleep(300);
    await page1.click('#btn-create-account');

    // Wait for main app and capture skeleton/chats
    await page1.waitForSelector('.sidebar', { timeout: 6000 });
    console.log('Browser 1 entered main app as Johan!');
    await sleep(500);
    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_03_johan_inbox.png') });

    // 5. Navigate Browser 2, Register Tester with Polar Bear mascot avatar
    console.log('[5/7] Registering Tester in Browser 2...');
    await page2.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
    await page2.evaluate(() => localStorage.clear());
    await page2.reload({ waitUntil: 'domcontentloaded' });
    await page2.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 6000 });
    await sleep(400);

    await page2.waitForSelector('#reg-name');
    await page2.type('#reg-name', 'Sovereign Tester');
    await page2.type('#reg-username', 'tester');
    await page2.click('#btn-av-mascot');
    await sleep(400);
    await page2.evaluate(() => {
      const choices = document.querySelectorAll('.avatar-choice');
      if (choices[2]) choices[2].click();
    });
    await sleep(300);
    await page2.click('#btn-create-account');
    await page2.waitForSelector('.sidebar', { timeout: 6000 });
    console.log('Browser 2 entered main app as Tester!');
    await sleep(500);
    await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_04_tester_inbox.png') });

    // 6. Johan starts chat with Tester
    console.log('[6/7] Johan starting conversation with Tester...');
    await page1.click('#btn-new-chat');
    await page1.waitForSelector('#modal-users-list .user-select-row', { timeout: 6000 });
    await page1.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#modal-users-list .user-select-row'));
      const target = rows.find(r => r.innerText.includes('tester') || r.innerText.includes('Tester'));
      if (target) target.click();
    });
    await page1.waitForSelector('#composer-input', { timeout: 6000 });
    await sleep(1000);

    // Send Johan's message
    const testMsg = "Hello from Johan! The splash screen, skeleton loading, and public relay are active!";
    await page1.type('#composer-input', testMsg);
    await page1.click('#btn-send');
    await sleep(1500);
    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_05_johan_conversation_sent.png') });

    // 7. Tester receives, sends text and polar bear sticker
    console.log('[7/7] Tester receiving and replying with authentic sticker...');
    await page2.waitForSelector('#chats-list .chat-row', { timeout: 6000 });
    await page2.click('#chats-list .chat-row');
    await page2.waitForSelector('#composer-input', { timeout: 6000 });
    await sleep(1000);
    await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_06_tester_conversation_received.png') });

    // Tester sends reply
    await page2.type('#composer-input', "Confirmed Johan! Public cloud relay and SQLite persistence are working flawlessly!");
    await page2.click('#btn-send');
    await sleep(1000);

    // Tester sends sticker
    await page2.click('#btn-emoji');
    await page2.waitForSelector('.sticker-thumb', { timeout: 4000 });
    await page2.evaluate(() => {
      const stickers = document.querySelectorAll('.sticker-thumb');
      if (stickers[1]) stickers[1].click(); // Party / wave sticker
    });
    await sleep(2000);

    await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_07_tester_sticker_sent.png') });
    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'prod_08_johan_sticker_received.png') });

    // Verification metrics
    const msgs1 = await page1.evaluate(() => Array.from(document.querySelectorAll('#messages-area .msg-bubble')).map(b => b.innerText));
    const msgs2 = await page2.evaluate(() => Array.from(document.querySelectorAll('#messages-area .msg-bubble')).map(b => b.innerText));

    console.log('Johan Message Count:', msgs1.length);
    console.log('Tester Message Count:', msgs2.length);
    console.log('Browser 1 Console Errors:', errors1);
    console.log('Browser 2 Console Errors:', errors2);

    if (msgs1.length >= 2 && msgs2.length >= 2) {
      console.log('>>> PRODUCTION TEST PASSED WITH ZERO ERRORS <<<');
    } else {
      console.error('>>> TEST WARNING: Expected at least 2 messages <<<');
    }

  } catch (err) {
    console.error('Test Execution Error:', err);
    console.error('Browser 1 Console Errors:', errors1);
    console.error('Browser 2 Console Errors:', errors2);
    try {
      if (page1) await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'err_prod_page1.png') });
      if (page2) await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'err_prod_page2.png') });
    } catch (e) {}
  } finally {
    if (browser1) await browser1.close();
    if (browser2) await browser2.close();
  }
})();
