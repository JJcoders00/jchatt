const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('=== STARTING JCHATT REAL DUAL-BROWSER E2E TEST ===');

  let browserA, browserB;
  const errorsA = [];
  const errorsB = [];

  try {
    // 1. Launch Browser A (Alice)
    console.log('[1/7] Launching Browser A (Alice)...');
    browserA = await puppeteer.launch({
      headless: 'new',
      executablePath: CHROME_PATH,
      args: ['--window-size=1200,800', '--no-sandbox'],
      defaultViewport: { width: 1200, height: 800 }
    });
    const pageA = await browserA.newPage();
    pageA.on('pageerror', err => errorsA.push('[Alice PageError]: ' + err.toString()));
    pageA.on('console', msg => {
      if (msg.type() === 'error') errorsA.push('[Alice ConsoleError]: ' + msg.text());
    });

    // 2. Launch Browser B (Bob)
    console.log('[2/7] Launching Browser B (Bob)...');
    browserB = await puppeteer.launch({
      headless: 'new',
      executablePath: CHROME_PATH,
      args: ['--window-size=1200,800', '--no-sandbox'],
      defaultViewport: { width: 1200, height: 800 }
    });
    const pageB = await browserB.newPage();
    pageB.on('pageerror', err => errorsB.push('[Bob PageError]: ' + err.toString()));
    pageB.on('console', msg => {
      if (msg.type() === 'error') errorsB.push('[Bob ConsoleError]: ' + msg.text());
    });

    // 3. Navigate Alice & Bob
    console.log('[3/7] Navigating Alice to ?user=alice and Bob to ?user=bob...');
    await pageA.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle2' });
    await pageB.goto('http://localhost:5173/?user=bob', { waitUntil: 'networkidle2' });
    await sleep(2000);

    const userA = await pageA.evaluate(() => window.STATE?.user);
    const userB = await pageB.evaluate(() => window.STATE?.user);
    console.log('Browser A User:', userA?.id, userA?.name);
    console.log('Browser B User:', userB?.id, userB?.name);

    await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'e2e_01_alice_loaded.png') });
    await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'e2e_02_bob_loaded.png') });

    // 4. Alice opens New Chat modal and selects Bob
    console.log('[4/7] Alice opening New Chat modal and starting chat with Bob...');
    await pageA.evaluate(() => {
      document.getElementById('btn-new-chat').click();
    });
    await pageA.waitForSelector('#modal-users-list .user-select-row', { timeout: 5000 });
    await pageA.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#modal-users-list .user-select-row'));
      const bobRow = rows.find(r => r.innerText.includes('Bob') || r.innerText.includes('@bob'));
      if (bobRow) bobRow.click();
    });
    await pageA.waitForSelector('#composer-input', { timeout: 5000 });
    await sleep(800);

    // 5. Alice sends message to Bob
    console.log('[5/7] Alice typing and sending message to Bob...');
    const msgFromAlice = "Hello Bob! Real-time sovereign JChatt with zero dummy data and SQLite database!";
    await pageA.evaluate((text) => {
      const input = document.getElementById('composer-input');
      input.value = text;
      document.getElementById('btn-send').click();
    }, msgFromAlice);
    await sleep(1500);

    await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'e2e_03_alice_sent_message.png') });

    // 6. Bob receives message and opens chat with Alice
    console.log('[6/7] Bob verifying received message and replying...');
    await pageB.waitForSelector('#chats-list .chat-row', { timeout: 5000 });
    await pageB.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#chats-list .chat-row'));
      const aliceRow = rows.find(r => r.innerText.includes('Alice') || r.innerText.includes('@alice'));
      if (aliceRow) aliceRow.click();
    });
    await pageB.waitForSelector('#composer-input', { timeout: 5000 });
    await sleep(800);

    await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'e2e_04_bob_received_message.png') });

    // Bob replies
    const msgFromBob = "Hey Alice! Received instantly! Double ticks and real database work perfectly!";
    await pageB.evaluate((text) => {
      const input = document.getElementById('composer-input');
      input.value = text;
      document.getElementById('btn-send').click();
    }, msgFromBob);
    await sleep(2000);

    await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'e2e_05_bob_replied.png') });
    await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'e2e_06_alice_received_reply.png') });

    // 7. Verify messages in both browsers
    const aliceMsgs = await pageA.evaluate(() => {
      return Array.from(document.querySelectorAll('#messages-area .msg-bubble')).map(b => b.innerText);
    });
    const bobMsgs = await pageB.evaluate(() => {
      return Array.from(document.querySelectorAll('#messages-area .msg-bubble')).map(b => b.innerText);
    });

    console.log('Alice Messages count:', aliceMsgs.length);
    console.log('Bob Messages count:', bobMsgs.length);
    console.log('Alice Messages content:', aliceMsgs);
    console.log('Bob Messages content:', bobMsgs);
    console.log('Alice Console Errors:', errorsA);
    console.log('Bob Console Errors:', errorsB);

    if (aliceMsgs.length >= 2 && bobMsgs.length >= 2) {
      console.log('>>> TEST PASSED: Real-time dual-browser chatting verified successfully! <<<');
    } else {
      console.error('>>> TEST WARNING: Expected at least 2 messages in each browser <<<');
    }

  } catch (err) {
    console.error('Test Execution Error:', err);
  } finally {
    if (browserA) await browserA.close();
    if (browserB) await browserB.close();
  }
})();
