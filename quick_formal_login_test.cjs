const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2200));

  await page.click('#tab-login-btn');
  await new Promise(r => setTimeout(r, 300));

  const users = await page.evaluate(async () => {
    const r = await fetch('/api/users');
    return r.json();
  });
  console.log('[Test] Total Users in DB:', users.length);
  if (users.length > 0) {
    const testUser = users[0];
    console.log('[Test] Testing Sign In with handle:', testUser.id);
    await page.type('#login-handle', testUser.id.replace('@', ''));
    await page.type('#login-pin', '0000');
    await page.click('#btn-submit-login');
    await new Promise(r => setTimeout(r, 1500));

    const inApp = await page.$eval('#app-container', el => !!el).catch(() => false);
    console.log('[Test] Logged into App Container:', inApp);
    await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/signin_test_04_formal_login_success.png' });
  }
  await browser.close();
})();
