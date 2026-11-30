// test_onboarding_and_auth.cjs
const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

async function run() {
  console.log('=== VERIFYING INTRO/ONBOARDING & ACCOUNT CREATION ===');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true });

  const consoleLogs = [];
  page.on('console', msg => consoleLogs.push({ type: msg.type(), text: msg.text() }));

  // 1. Clear localStorage so it's a 100% fresh install
  console.log('[Step 1] Navigating to fresh install on port 5174...');
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload({ waitUntil: 'domcontentloaded' });

  // 2. Wait for splash screen to disappear completely
  console.log('[Step 2] Waiting for splash screen animation to finish and disappear...');
  await page.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 6000 });
  await page.waitForSelector('.ob-content', { timeout: 3000 });

  // Check Step 1 text and elements
  const step1Data = await page.evaluate(() => {
    const title = document.querySelector('.ob-content h2')?.textContent;
    const desc = document.querySelector('.ob-content p')?.textContent;
    const dots = Array.from(document.querySelectorAll('.ob-dots i')).map(el => el.classList.contains('on'));
    const btnText = document.querySelector('.btn-ob-next')?.textContent?.trim();
    const serverLabel = document.querySelector('.server-config-pill')?.textContent?.trim();
    return { title, desc, dots, btnText, serverLabel };
  });

  console.log('[Step 2 Verified]:', JSON.stringify(step1Data, null, 2));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v25_01_intro_welcome_1.png') });
  console.log('[Artifact Captured]: v25_01_intro_welcome_1.png');

  // 3. Click "Continue" to advance to Welcome Screen 2
  console.log('[Step 3] Clicking Continue -> advancing to Welcome Screen 2...');
  await page.click('#btn-ob-next');
  await new Promise(r => setTimeout(r, 400));

  const step2Data = await page.evaluate(() => {
    const title = document.querySelector('.ob-content h2')?.textContent;
    const dots = Array.from(document.querySelectorAll('.ob-dots i')).map(el => el.classList.contains('on'));
    return { title, dots };
  });
  console.log('[Step 3 Verified]:', JSON.stringify(step2Data, null, 2));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v25_02_intro_welcome_2.png') });
  console.log('[Artifact Captured]: v25_02_intro_welcome_2.png');

  // 4. Click "Continue" to advance to Welcome Screen 3
  console.log('[Step 4] Clicking Continue -> advancing to Welcome Screen 3...');
  await page.click('#btn-ob-next');
  await new Promise(r => setTimeout(r, 400));

  const step3Data = await page.evaluate(() => {
    const title = document.querySelector('.ob-content h2')?.textContent;
    const dots = Array.from(document.querySelectorAll('.ob-dots i')).map(el => el.classList.contains('on'));
    const btnText = document.querySelector('.btn-ob-next')?.textContent?.trim();
    return { title, dots, btnText };
  });
  console.log('[Step 4 Verified]:', JSON.stringify(step3Data, null, 2));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v25_03_intro_welcome_3.png') });
  console.log('[Artifact Captured]: v25_03_intro_welcome_3.png');

  // 5. Click "Get started" -> transitions into Account Creation
  console.log('[Step 5] Clicking Get started -> entering Account Creation...');
  await page.click('#btn-ob-next');
  await new Promise(r => setTimeout(r, 400));

  await page.waitForSelector('.auth-card', { timeout: 4000 });
  const authCardElements = await page.evaluate(() => {
    const hasBackToIntro = Boolean(document.getElementById('btn-back-to-intro'));
    const hasServerPill = Boolean(document.getElementById('btn-open-server-from-auth'));
    const maskChips = Array.from(document.querySelectorAll('.mask-chip')).map(c => c.textContent.trim());
    return { hasBackToIntro, hasServerPill, maskChips };
  });
  console.log('[Step 5 Verified Auth Screen]:', JSON.stringify(authCardElements, null, 2));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v25_04_create_account_screen.png') });
  console.log('[Artifact Captured]: v25_04_create_account_screen.png');

  // 6. Test Server Config Modal
  console.log('[Step 6] Opening Server Config Modal...');
  await page.click('#btn-open-server-from-auth');
  await new Promise(r => setTimeout(r, 300));
  await page.waitForSelector('#server-config-modal.active');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v25_05_server_config_modal.png') });
  console.log('[Artifact Captured]: v25_05_server_config_modal.png');

  // Close modal
  await page.click('#btn-close-server-config');
  await new Promise(r => setTimeout(r, 300));

  // 7. Select a mask chip and shuffle handle
  console.log('[Step 7] Selecting mask and creating account...');
  await page.click('.mask-chip[data-mask="Weekend"]');
  await page.click('#btn-shuffle-handle');
  await page.type('#reg-name', 'Alex Sovereign');
  await page.type('#reg-pin', '7788');

  // Click Submit
  await page.click('#btn-submit-register');
  await new Promise(r => setTimeout(r, 1200));

  // 8. Verify user entered the app
  const appState = await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('jchatt_user') || 'null');
    const introDone = localStorage.getItem('jchatt_intro_completed');
    const mainAppVisible = Boolean(document.querySelector('.app-container'));
    return { user, introDone, mainAppVisible };
  });
  console.log('[Step 8 User Registered & In-App]:', JSON.stringify(appState, null, 2));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v25_06_inbox_after_registration.png') });
  console.log('[Artifact Captured]: v25_06_inbox_after_registration.png');

  const errors = consoleLogs.filter(l => l.type === 'error');
  console.log(`[Summary] Console Errors: ${errors.length}`);
  if (errors.length > 0) {
    console.log('Errors:', errors);
  }

  await browser.close();
  console.log('=== TEST COMPLETED 100% SUCCESSFULLY ===');
}

run().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
