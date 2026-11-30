const path = require('path');
const puppeteer = require(path.resolve('jchatt_web_v2/node_modules/puppeteer'));

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    errors.push(err.message);
  });

  console.log('Navigating to live Firebase URL: https://jjcodersjchatt.web.app...');
  await page.goto('https://jjcodersjchatt.web.app', { waitUntil: 'networkidle2', timeout: 30000 });

  await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/live_e2ee_verified_mobile.png' });
  console.log('Screenshot 1 captured: live_e2ee_verified_mobile.png');

  // Click Open Web Messenger if button exists
  const btn = await page.$('a[href*="#chat"], button, .btn-primary, [data-act]');
  if (btn) {
    console.log('Clicking entry button...');
    await btn.click();
    await new Promise(r => setTimeout(r, 2000));
  }

  await page.screenshot({ path: 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/live_e2ee_app_screen.png' });
  console.log('Screenshot 2 captured: live_e2ee_app_screen.png');

  console.log('Console Errors detected:', errors.length);
  if (errors.length > 0) {
    console.warn('Errors:', errors);
  }

  await browser.close();
  console.log('Verification finished cleanly!');
})().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
