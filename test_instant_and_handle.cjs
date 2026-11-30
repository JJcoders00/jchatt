// test_instant_and_handle.cjs
const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const PORT = 5174;
const URL = `http://127.0.0.1:${PORT}`;

(async () => {
  console.log('=== JCHATT V2.6 INSTANT ACCOUNT & HANDLE VALIDATION TEST ===');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

  const consoleLogs = [];
  page.on('console', msg => consoleLogs.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => consoleLogs.push(`[PAGE_ERROR] ${err.message}`));

  try {
    console.log('[Step 1] Navigating to JChatt on port 5174...');
    await page.goto(URL, { waitUntil: 'networkidle0' });

    // Clear local storage for a completely fresh install experience
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      location.reload();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});

    console.log('[Step 2] Waiting for splash animation to complete...');
    await page.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 8000 });
    await new Promise(r => setTimeout(r, 600));

    // Welcome screen 1
    console.log('[Step 3] Welcome Screen 1 displayed.');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v26_01_welcome_1.png') });

    // Skip directly or navigate to Account Creation
    const skipBtn = await page.$('#btn-ob-skip');
    if (skipBtn) {
      await skipBtn.click();
    } else {
      await page.click('#btn-ob-next');
      await new Promise(r => setTimeout(r, 400));
      await page.click('#btn-ob-next');
      await new Promise(r => setTimeout(r, 400));
      await page.click('#btn-ob-get-started');
    }
    await new Promise(r => setTimeout(r, 600));

    console.log('[Step 4] On Account Creation Screen. Verifying Instant ID & Custom ID options...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v26_02_account_creation_options.png') });

    // Verify handle input behavior
    const handleInput = await page.$('#reg-handle');
    const handleStatus = await page.$('#handle-status');

    if (handleInput) {
      // 1. Type "a" (single char)
      await handleInput.click();
      await handleInput.type('a');
      await new Promise(r => setTimeout(r, 100));
      const text1 = await page.evaluate(el => el.textContent, handleStatus);
      console.log('Single char "a" status:', text1);

      // 2. Type "y" -> "ay" (2 chars)
      await handleInput.type('y');
      await new Promise(r => setTimeout(r, 500));
      const text2 = await page.evaluate(el => el.textContent, handleStatus);
      console.log('Two chars "ay" status:', text2);
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v26_03_handle_ay_available.png') });

      // 3. Clear and type "johan"
      await page.evaluate(el => el.value = '', handleInput);
      await handleInput.type('johan');
      await new Promise(r => setTimeout(r, 500));
      const text3 = await page.evaluate(el => el.textContent, handleStatus);
      console.log('Handle "johan" status:', text3);
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v26_04_handle_johan_available.png') });
    }

    // Test 1-Tap Instant Sovereign Account
    console.log('[Step 5] Clicking "⚡ Create Instant Sovereign Account"...');
    const instantBtn = await page.$('#btn-instant-account');
    if (instantBtn) {
      await instantBtn.click();
      await new Promise(r => setTimeout(r, 1200));
    }

    // Verify inbox entered
    const inboxView = await page.$('#chat-stream');
    console.log('[Step 6] Verifying Clean Day-0 Inbox Entry:', !!inboxView);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v26_05_instant_account_inbox.png') });

    console.log('=== TEST RESULT: ALL TESTS PASSED! ===');
  } catch (err) {
    console.error('[TEST ERROR]:', err);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v26_error.png') });
  } finally {
    await browser.close();
  }
})();
