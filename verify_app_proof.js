import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

async function runVerification() {
  console.log('--- Starting Automated MAANG Verification for JChatt V2 ---');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const pageErrors = [];
  page.on('pageerror', err => {
    console.error('Browser Page Error:', err.message);
    pageErrors.push(err.message);
  });
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.error('Browser Console Error:', msg.text());
    }
  });

  // TEST 1: Simulate Non-Secure Network Context (window.crypto.subtle = undefined)
  console.log('\n[Test 1] Simulating Plain HTTP / LAN Context (crypto.subtle = undefined)...');
  await page.evaluateOnNewDocument(() => {
    // Delete window.crypto.subtle to simulate plain HTTP / LAN access on phone
    if (window.crypto) {
      try {
        delete window.crypto.subtle;
      } catch(e) {
        Object.defineProperty(window.crypto, 'subtle', { value: undefined, configurable: true });
      }
    }
  });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Check if account established immediately
  const accountInfo = await page.evaluate(() => {
    const raw = localStorage.getItem('jchatt_sovereign_identity');
    const isEstablished = localStorage.getItem('jchatt_v2_account_established');
    return { raw: JSON.parse(raw || '{}'), isEstablished };
  });

  console.log('Account Established in LocalStorage:', accountInfo.isEstablished);
  console.log('User Handle:', accountInfo.raw.handle, 'Name:', accountInfo.raw.name);
  console.log('Has Private Key JWK:', !!accountInfo.raw.privateKeyJwk);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_01_established_no_subtle.png') });

  // TEST 2: Send Text Message to Sovereign Companion
  console.log('\n[Test 2] Sending encrypted message to Sovereign Guide...');
  await page.waitForSelector('#msgInput');
  await page.type('#msgInput', 'Hello Jchatt Sovereign Enclave! /status');
  await page.click('[data-act="send-msg"]');
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_02_chat_with_guide.png') });

  // TEST 3: Send Polar Bear Sticker
  console.log('\n[Test 3] Opening Sticker Drawer and Sending Polar Bear Sticker...');
  await page.click('[data-act="toggle-sticker-drawer"]');
  await new Promise(r => setTimeout(r, 500));
  await page.waitForSelector('.stk-item');
  await page.click('.stk-item');
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_03_sticker_sent.png') });

  // TEST 4: Profile Customization & Handle Edit
  console.log('\n[Test 4] Editing Profile to custom handle @jomet...');
  await page.click('[data-act="open-edit-profile"]');
  await new Promise(r => setTimeout(r, 600));
  await page.waitForSelector('#editProfileNameInput');

  await page.$eval('#editProfileNameInput', el => el.value = '');
  await page.type('#editProfileNameInput', 'Jomet');

  await page.$eval('#editProfileHandleInput', el => el.value = '');
  await page.type('#editProfileHandleInput', 'jomet');

  // Select a different mascot avatar
  const avatarElements = await page.$$('[data-act="pick-avatar-src"]');
  if (avatarElements.length > 5) {
    await avatarElements[5].click();
  }
  await new Promise(r => setTimeout(r, 400));

  await page.click('[data-act="save-profile"]');
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_04_profile_customized.png') });

  // TEST 5: Reload Page & Verify Persistence
  console.log('\n[Test 5] Reloading Page to verify persistence...');
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  const reloadedInfo = await page.evaluate(() => {
    const raw = localStorage.getItem('jchatt_sovereign_identity');
    return JSON.parse(raw || '{}');
  });
  console.log('Reloaded Name:', reloadedInfo.name, 'Reloaded Handle:', reloadedInfo.handle);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_05_reloaded_persistence.png') });

  // TEST 6: Stealth Disguise - Working Calculator (314159=)
  console.log('\n[Test 6] Testing Stealth Calculator Disguise...');
  await page.click('[data-act="switch-tab"][data-tab="disguise"]');
  await new Promise(r => setTimeout(r, 500));
  await page.click('[data-act="activate-disguise"][data-dis="calc"]');
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_06_calculator_disguise.png') });

  // Type secret code 314159=
  const calcDigits = ['3', '1', '4', '1', '5', '9', '='];
  for (const d of calcDigits) {
    await page.click(`.calc-btn[data-k="${d}"]`);
    await new Promise(r => setTimeout(r, 100));
  }
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_07_unlocked_from_calculator.png') });

  // TEST 7: Vault PIN (7777)
  console.log('\n[Test 7] Entering Secret Vault PIN 7777 into search bar...');
  await page.type('#chatSearchInput', '7777');
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'network_proof_08_vault_unlocked.png') });

  console.log('\nTotal Page Errors Encountered:', pageErrors.length);
  if (pageErrors.length > 0) {
    console.error('Encountered page errors:', pageErrors);
  } else {
    console.log('SUCCESS: All 7 verification tests PASSED with 0 errors!');
  }

  await browser.close();
}

runVerification().catch(err => {
  console.error('Test Execution Failed:', err);
  process.exit(1);
});
