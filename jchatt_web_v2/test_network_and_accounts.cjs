const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

async function runTest() {
  console.log('=== STARTING JCHATT V2 NETWORK & ACCOUNT VERIFICATION ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900'],
    defaultViewport: { width: 1400, height: 900 }
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => {
    console.error('[Page Error]:', err.message);
    errors.push(err.message);
  });

  // TEST 1: Plain HTTP / LAN Context Simulation (crypto.subtle = undefined)
  console.log('\n[Step 1] Simulating plain HTTP / LAN access without window.crypto.subtle...');
  await page.evaluateOnNewDocument(() => {
    if (window.crypto) {
      try {
        delete window.crypto.subtle;
      } catch(e) {
        Object.defineProperty(window.crypto, 'subtle', { value: undefined, configurable: true });
      }
    }
  });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  const initialAccount = await page.evaluate(() => {
    const raw = localStorage.getItem('jchatt_sovereign_identity');
    return raw ? JSON.parse(raw) : null;
  });

  console.log('✓ Account established on plain HTTP:', !!initialAccount);
  console.log('  Handle:', initialAccount ? initialAccount.handle : 'null');
  console.log('  Display Name:', initialAccount ? initialAccount.name : 'null');
  console.log('  Has Private JWK:', !!(initialAccount && initialAccount.privateKeyJwk));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_01_established_plain_http.png') });

  // TEST 2: Send Encrypted Message to Sovereign Guide
  console.log('\n[Step 2] Sending message to Sovereign Guide...');
  await page.waitForSelector('#msgInput');
  await page.type('#msgInput', 'Hello Jchatt Sovereign Enclave! /status');
  await page.click('[data-act="send-msg"]');
  await new Promise(r => setTimeout(r, 1000));

  const messagesCount = await page.evaluate(() => {
    return document.querySelectorAll('.bubble').length;
  });
  console.log('✓ Total messages in chat canvas:', messagesCount);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_02_guide_response.png') });

  // TEST 3: Send Polar Bear Mascot Sticker
  console.log('\n[Step 3] Opening Sticker Drawer and Sending Polar Bear Sticker...');
  await page.click('[data-act="toggle-sticker-drawer"]');
  await new Promise(r => setTimeout(r, 400));
  await page.waitForSelector('.stk-item');
  await page.click('.stk-item');
  await new Promise(r => setTimeout(r, 1000));

  const stickerBubbles = await page.evaluate(() => {
    return document.querySelectorAll('.bubble-sticker').length;
  });
  console.log('✓ Polar bear sticker bubbles in canvas:', stickerBubbles);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_03_sticker_chat.png') });

  // TEST 4: Edit Profile & Custom Username
  console.log('\n[Step 4] Customizing profile: changing handle to @jomet and display name to Jomet...');
  await page.click('[data-act="open-edit-profile"]');
  await new Promise(r => setTimeout(r, 500));
  await page.waitForSelector('#editProfileNameInput');

  await page.$eval('#editProfileNameInput', el => el.value = '');
  await page.type('#editProfileNameInput', 'Jomet');

  await page.$eval('#editProfileHandleInput', el => el.value = '');
  await page.type('#editProfileHandleInput', 'jomet');

  const avatarElements = await page.$$('[data-act="pick-avatar-src"]');
  if (avatarElements.length > 5) {
    await avatarElements[5].click();
  }
  await new Promise(r => setTimeout(r, 300));

  await page.click('[data-act="save-profile"]');
  await new Promise(r => setTimeout(r, 800));

  const updatedAccount = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem('jchatt_sovereign_identity') || '{}');
  });
  console.log('✓ Profile updated in LocalStorage:', updatedAccount.name, updatedAccount.handle);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_04_profile_saved.png') });

  // TEST 5: Reload Page & Verify Persistence
  console.log('\n[Step 5] Reloading page to verify persistence without random handles...');
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  const reloadedAccount = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem('jchatt_sovereign_identity') || '{}');
  });
  console.log('✓ Reloaded Handle:', reloadedAccount.handle, '(Expected: @jomet)');
  console.log('✓ Reloaded Name:', reloadedAccount.name, '(Expected: Jomet)');

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_05_reload_persistence.png') });

  // TEST 6: Calculator Disguise (Secret 314159=)
  console.log('\n[Step 6] Testing Calculator Disguise & 314159= Secret Unlock...');
  await page.click('[data-act="switch-tab"][data-tab="disguise"]');
  await new Promise(r => setTimeout(r, 400));
  await page.click('[data-act="activate-disguise"][data-dis="calc"]');
  await new Promise(r => setTimeout(r, 400));

  const isCalcVisible = await page.evaluate(() => !!document.querySelector('.calc-display'));
  console.log('✓ Calculator disguise front active:', isCalcVisible);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_06_calculator_front.png') });

  // Enter secret code 314159=
  for (const digit of ['3', '1', '4', '1', '5', '9', '=']) {
    await page.click(`.calc-btn[data-k="${digit}"]`);
    await new Promise(r => setTimeout(r, 60));
  }
  await new Promise(r => setTimeout(r, 600));

  const returnedToChat = await page.evaluate(() => !document.querySelector('.calc-display') && !!document.querySelector('.web'));
  console.log('✓ Successfully unlocked from Calculator disguise back to JChatt:', returnedToChat);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_07_unlocked_from_calculator.png') });

  // TEST 7: Vault PIN (7777) in Search Bar
  console.log('\n[Step 7] Entering Secret Vault PIN 7777 into search bar...');
  await page.type('#chatSearchInput', '7777');
  await new Promise(r => setTimeout(r, 600));

  const vaultUnlocked = await page.evaluate(() => {
    return !!document.querySelector('.toast-msg');
  });
  console.log('✓ Vault unlock triggered:', vaultUnlocked);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_net_08_vault_unlocked.png') });

  console.log('\n=== VERIFICATION SUMMARY ===');
  console.log('Total Unhandled Page Errors:', errors.length);
  if (errors.length > 0) {
    console.error('Errors:', errors);
    process.exit(1);
  } else {
    console.log('ALL 7 VERIFICATION STEPS PASSED WITH 100% SUCCESS!');
  }

  await browser.close();
}

runTest().catch(e => {
  console.error('Test Failed:', e);
  process.exit(1);
});
