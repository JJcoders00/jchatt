// test_signin_and_server_config.cjs
const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const fs = require('fs');

(async () => {
  const tunnelUrl = fs.readFileSync('jchatt_active_tunnel.txt', 'utf8').trim();
  console.log('[Test] Active Tunnel:', tunnelUrl);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true });

  const errors = [];
  page.on('pageerror', err => {
    console.error('[Browser PageError]:', err.message);
    errors.push(err.message);
  });

  console.log('[Test] Navigating to local endpoint http://127.0.0.1:5174...');
  await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle2' });

  // Wait for splash screen to fade out
  await new Promise(r => setTimeout(r, 2500));

  // 1. Verify Auth screen is visible
  const title = await page.title();
  console.log('[Test] Page Title:', title);

  // 2. Click "Formal Sign In"
  console.log('[Test] Clicking Formal Sign In tab...');
  await page.waitForSelector('#tab-login-btn', { timeout: 5000 });
  await page.click('#tab-login-btn');
  await new Promise(r => setTimeout(r, 500));

  // 3. Test entering an unregistered handle to verify clean server error (NOT failed to fetch)
  console.log('[Test] Testing non-existent user sign in...');
  await page.waitForSelector('#login-handle', { timeout: 5000 });
  await page.type('#login-handle', 'nonexistent_test_user');
  await page.type('#login-pin', '1234');
  await page.click('#btn-submit-login');
  await new Promise(r => setTimeout(r, 1200));

  const errBannerText = await page.$eval('#auth-error-banner', el => el.innerText);
  console.log('[Test] Error Banner Output for invalid user:', errBannerText);

  if (errBannerText.includes('Failed to fetch')) {
    console.error('[FAIL] Still getting Failed to fetch!');
  } else {
    console.log('[PASS] Received legitimate server message, NOT "Failed to fetch":', errBannerText);
  }

  await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/signin_test_01_invalid_user.png' });

  // 4. Test Server Config Modal
  console.log('[Test] Testing Server Config Modal...');
  await page.click('#btn-open-server-config');
  await new Promise(r => setTimeout(r, 600));

  const modalDisplay = await page.$eval('#server-config-modal', el => window.getComputedStyle(el).display);
  console.log('[Test] Server Config Modal Display:', modalDisplay);

  // Click "Test" button inside modal
  console.log('[Test] Clicking Test Connection in Modal...');
  await page.click('#btn-test-server-conn');
  await new Promise(r => setTimeout(r, 1500));

  const testResultText = await page.$eval('#cfg-server-test-result', el => el.innerText);
  console.log('[Test] Test Connection Result:', testResultText);

  await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/signin_test_02_server_modal.png' });

  // Close modal
  await page.click('#btn-close-server-config');
  await new Promise(r => setTimeout(r, 500));

  // 5. Test Registering and Signing In with a real account
  console.log('[Test] Testing Create Sovereign ID and instant login...');
  await page.click('#tab-reg-btn');
  await new Promise(r => setTimeout(r, 500));

  // 1-Tap account
  await page.click('#btn-instant-account');
  await new Promise(r => setTimeout(r, 1500));

  const mainScreenVisible = await page.$eval('#app-container', el => !!el).catch(() => false);
  console.log('[Test] Instant Account Main Screen Visible:', mainScreenVisible);

  await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/signin_test_03_inbox.png' });

  // 6. Test Logout and Formal Sign In with the created user
  console.log('[Test] Logging out to test Formal Sign In with created handle...');
  await page.waitForSelector('#btn-logout', { timeout: 5000 });
  await page.click('#btn-logout');
  await new Promise(r => setTimeout(r, 1000));

  // Switch to Formal Sign In
  await page.click('#tab-login-btn');
  await new Promise(r => setTimeout(r, 500));

  // The instant account has PIN '0000'
  const savedUser = JSON.parse(await page.evaluate(() => localStorage.getItem('jchatt_user') || '{}'));
  console.log('[Test] Previously created handle:', savedUser.id);

  if (savedUser.id) {
    await page.type('#login-handle', savedUser.id.replace('@', ''));
    await page.type('#login-pin', '0000');
    await page.click('#btn-submit-login');
    await new Promise(r => setTimeout(r, 1500));

    const reLoggedIn = await page.$eval('#app-container', el => !!el).catch(() => false);
    console.log('[Test] Formal Sign In Re-login Success:', reLoggedIn);
    await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/signin_test_04_formal_login_success.png' });
  }

  console.log('[Test] All tests completed! Browser errors count:', errors.length);
  await browser.close();
})();
