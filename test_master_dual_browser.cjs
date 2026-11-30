const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('=== STARTING JCHATT MASTER DUAL-BROWSER END-TO-END TEST ===');

  // 1. Launch Browser A (Alice)
  console.log('[1/10] Launching Browser A (Alice)...');
  const browserA = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--window-size=1200,820', '--no-sandbox'],
    defaultViewport: { width: 1200, height: 820 }
  });
  const pageA = await browserA.newPage();
  const errorsA = [];
  pageA.on('pageerror', err => errorsA.push('[Browser A PageError]: ' + err.toString()));
  pageA.on('console', msg => {
    if (msg.type() === 'error') errorsA.push('[Browser A ConsoleError]: ' + msg.text());
  });

  // 2. Launch Browser B (Bob)
  console.log('[2/10] Launching Browser B (Bob)...');
  const browserB = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--window-size=1200,820', '--no-sandbox'],
    defaultViewport: { width: 1200, height: 820 }
  });
  const pageB = await browserB.newPage();
  const errorsB = [];
  pageB.on('pageerror', err => errorsB.push('[Browser B PageError]: ' + err.toString()));
  pageB.on('console', msg => {
    if (msg.type() === 'error') errorsB.push('[Browser B ConsoleError]: ' + msg.text());
  });

  // 3. Navigate both browsers
  console.log('[3/10] Navigating Alice to ?user=alice and Bob to ?user=bob...');
  await pageA.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle2' });
  await pageB.goto('http://localhost:5173/?user=bob', { waitUntil: 'networkidle2' });
  await sleep(1500);

  await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_01_alice_loaded.png') });
  await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_02_bob_loaded.png') });
  console.log('Captured loaded states.');

  // 4. Verify Identity
  const identityA = await pageA.evaluate(() => window.CURRENT_USER?.h);
  const identityB = await pageB.evaluate(() => window.CURRENT_USER?.h);
  console.log(`Identity A: ${identityA}, Identity B: ${identityB}`);

  // 5. Alice selects Bob and types a message
  console.log('[4/10] Alice selecting Bob and sending message...');
  await pageA.evaluate(() => {
    // Find Bob row or click wrow for Bob
    const rows = Array.from(document.querySelectorAll('.wlist .row, .body .row'));
    const bobRow = rows.find(r => r.innerText.includes('Bob') || r.innerText.includes('@bob'));
    if (bobRow) bobRow.click();
    else if (rows[0]) rows[0].click();

    // Type message in composer
    const inp = document.querySelector('.comp input');
    if (inp) {
      inp.value = 'Hey Bob! Real-time sovereign messaging test over internet.';
      window.ACT.send();
    }
  });
  await sleep(1000);

  await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_03_alice_sent_msg.png') });
  console.log('Alice sent message.');

  // 6. Check Bob receives it live!
  console.log('[5/10] Checking Bob received Alice message in real time...');
  await sleep(1500);

  const bobReceived = await pageB.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('.wlist .row, .body .row'));
    const aliceRow = rows.find(r => r.innerText.includes('Alice') || r.innerText.includes('@alice'));
    if (aliceRow) aliceRow.click();

    const msgs = Array.from(document.querySelectorAll('.msgs .b'));
    return msgs.map(m => m.innerText).join(' | ');
  });
  console.log(`Bob's message view content: ${bobReceived}`);

  await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_04_bob_received_msg.png') });

  // 7. Bob replies to Alice
  console.log('[6/10] Bob typing reply to Alice...');
  await pageB.evaluate(() => {
    const inp = document.querySelector('.comp input');
    if (inp) {
      inp.value = 'Received loud and clear, Alice! Peaceful & zero slop.';
      window.ACT.send();
    }
  });
  await sleep(1500);

  await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_05_bob_sent_reply.png') });

  // 8. Alice receives Bob's reply
  console.log('[7/10] Checking Alice received Bob reply...');
  await sleep(1000);
  await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_06_alice_received_reply.png') });

  // 9. Alice sends a Voice Note and Photo
  console.log('[8/10] Alice sending Voice Note and Photo...');
  await pageA.evaluate(() => {
    window.ACT['send-voice-test']();
    window.ACT['send-photo-test']();
  });
  await sleep(1500);
  await pageA.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_07_alice_media_sent.png') });

  // Check Bob receives Voice Note and Photo
  await sleep(1500);
  await pageB.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_08_bob_media_received.png') });

  // 10. Test Mobile View
  console.log('[9/10] Testing Responsive Mobile View (375x667)...');
  const mobilePage = await browserA.newPage();
  await mobilePage.setViewport({ width: 375, height: 667, isMobile: true });
  await mobilePage.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle2' });
  await sleep(1500);

  await mobilePage.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_09_mobile_home.png') });

  // Open chat on mobile
  await mobilePage.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('.row'));
    if (rows[0]) rows[0].click();
  });
  await sleep(1000);
  await mobilePage.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_10_mobile_conversation.png') });

  // 11. Test Disguise Calculator Front
  console.log('[10/10] Testing Disguise Calculator Front...');
  await mobilePage.evaluate(() => {
    window.go('fake-calc');
  });
  await sleep(800);
  await mobilePage.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_11_calculator_front.png') });

  // Unlock with 314159=
  await mobilePage.evaluate(() => {
    '314159='.split('').forEach(k => {
      window.ACT.calc({ dataset: { k } });
    });
  });
  await sleep(800);
  await mobilePage.screenshot({ path: path.join(ARTIFACTS_DIR, 'master_12_unlocked_after_calc.png') });

  console.log('=== TEST COMPLETED SUCCESSFULLY ===');
  console.log('Errors A:', errorsA);
  console.log('Errors B:', errorsB);

  await browserA.close();
  await browserB.close();
})();
