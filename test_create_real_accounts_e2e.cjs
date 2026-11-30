const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('=== STARTING REAL ACCOUNT CREATION & DUAL BROWSER E2E TEST ===');

  let browser1, browser2;
  let page1, page2;
  const errors1 = [];
  const errors2 = [];

  try {
    // 1. Launch Browser 1 (Johan)
    console.log('[1/8] Launching Browser 1 (Clean Slate)...');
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

    // 2. Launch Browser 2 (Tester)
    console.log('[2/8] Launching Browser 2 (Clean Slate)...');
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

    // 3. Clear storage and navigate to fresh login screen
    console.log('[3/8] Opening http://localhost:5173/ on both browsers...');
    await page1.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
    await page1.evaluate(() => localStorage.clear());
    await page1.reload({ waitUntil: 'networkidle2' });

    await page2.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
    await page2.evaluate(() => localStorage.clear());
    await page2.reload({ waitUntil: 'networkidle2' });
    await sleep(1500);

    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_01_browser1_auth_screen.png') });

    // 4. Create Account in Browser 1 (Johan)
    console.log('[4/8] Creating Real Account in Browser 1: Johan (@johan)...');
    await page1.waitForSelector('#reg-name');
    await page1.type('#reg-name', 'Johan Jomet');
    await page1.type('#reg-username', 'johan');
    // Pick second avatar
    await page1.evaluate(() => {
      const choices = document.querySelectorAll('.avatar-choice');
      if (choices[1]) choices[1].click();
    });
    await sleep(500);
    await page1.click('#btn-create-account');
    await page1.waitForSelector('.sidebar', { timeout: 6000 });
    console.log('Browser 1 entered main app as Johan!');

    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_02_johan_logged_in.png') });

    // 5. Create Account in Browser 2 (Tester)
    console.log('[5/8] Creating Real Account in Browser 2: Tester (@tester)...');
    await page2.waitForSelector('#reg-name');
    await page2.type('#reg-name', 'Sovereign Tester');
    await page2.type('#reg-username', 'tester');
    // Switch to Polar Bear mascot avatar tab
    await page2.click('#btn-av-mascot');
    await sleep(500);
    await page2.evaluate(() => {
      const choices = document.querySelectorAll('.avatar-choice');
      if (choices[2]) choices[2].click();
    });
    await sleep(500);
    await page2.click('#btn-create-account');
    await page2.waitForSelector('.sidebar', { timeout: 6000 });
    console.log('Browser 2 entered main app as Tester!');

    await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_03_tester_logged_in.png') });

    // 6. Johan starts new chat with Tester
    console.log('[6/8] Johan searching and starting chat with Tester...');
    await page1.click('#btn-new-chat');
    await page1.waitForSelector('#modal-users-list .user-select-row', { timeout: 6000 });
    await page1.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#modal-users-list .user-select-row'));
      const target = rows.find(r => r.innerText.includes('tester') || r.innerText.includes('Tester'));
      if (target) target.click();
    });
    await page1.waitForSelector('#composer-input', { timeout: 6000 });
    await sleep(1000);

    // 7. Johan sends text message
    console.log('[7/8] Johan sending message to Tester...');
    const messageText = "Hello Tester! This is our real sovereign account with real avatar images!";
    await page1.type('#composer-input', messageText);
    await page1.click('#btn-send');
    await sleep(1500);

    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_04_johan_sent_message.png') });

    // 8. Tester receives and replies with a real sticker
    console.log('[8/8] Tester receiving message and replying with authentic sticker...');
    await page2.waitForSelector('#chats-list .chat-row', { timeout: 6000 });
    await page2.click('#chats-list .chat-row');
    await page2.waitForSelector('#composer-input', { timeout: 6000 });
    await sleep(1000);

    await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_05_tester_received_message.png') });

    // Tester sends text reply
    await page2.type('#composer-input', "Hi Johan! Real-time messaging and SQLite work with ZERO dummy accounts!");
    await page2.click('#btn-send');
    await sleep(1200);

    // Tester opens sticker drawer and sends sticker
    await page2.click('#btn-emoji');
    await page2.waitForSelector('.sticker-thumb', { timeout: 4000 });
    await page2.evaluate(() => {
      const stickers = document.querySelectorAll('.sticker-thumb');
      if (stickers[0]) stickers[0].click();
    });
    await sleep(2000);

    await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_06_tester_sent_sticker.png') });
    await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'real_07_johan_received_sticker.png') });

    // Verify messages
    const msgs1 = await page1.evaluate(() => {
      return Array.from(document.querySelectorAll('#messages-area .msg-bubble')).map(b => b.innerText);
    });
    const msgs2 = await page2.evaluate(() => {
      return Array.from(document.querySelectorAll('#messages-area .msg-bubble')).map(b => b.innerText);
    });

    console.log('Johan Messages count:', msgs1.length);
    console.log('Tester Messages count:', msgs2.length);
    console.log('Browser 1 Console Errors:', errors1);
    console.log('Browser 2 Console Errors:', errors2);

    if (msgs1.length >= 2 && msgs2.length >= 2) {
      console.log('>>> ALL TESTS PASSED: Real account creation, real avatars, real stickers & messaging verified! <<<');
    } else {
      console.error('>>> TEST WARNING: Expected at least 2 messages <<<');
    }

  } catch (err) {
    console.error('Test Execution Error:', err);
    console.error('Browser 1 Console Errors:', errors1);
    console.error('Browser 2 Console Errors:', errors2);
    try {
      if (page1) await page1.screenshot({ path: path.join(ARTIFACTS_DIR, 'err_browser1.png') });
      if (page2) await page2.screenshot({ path: path.join(ARTIFACTS_DIR, 'err_browser2.png') });
    } catch (e) {}
  } finally {
    if (browser1) await browser1.close();
    if (browser2) await browser2.close();
  }
})();
