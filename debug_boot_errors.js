const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log(`[BROWSER LOG ${msg.type()}]:`, msg.text());
  });

  page.on('pageerror', err => {
    console.error('[BROWSER UNCAUGHT ERROR]:', err);
  });

  const fileUrl = 'file://' + path.resolve('index.html');
  console.log('Navigating to:', fileUrl);

  try {
    await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 10000 });
  } catch (e) {
    console.log('Navigation timeout or error:', e.message);
  }

  // Wait 2 seconds to see if boot finishes
  await new Promise(r => setTimeout(r, 2000));

  const appHtml = await page.evaluate(() => {
    return {
      route: window.LV ? window.LV.route : 'NO_LV',
      appHtml: document.getElementById('app') ? document.getElementById('app').innerHTML.substring(0, 300) : 'NO_APP',
      hasLoadClass: !!document.querySelector('.load')
    };
  });

  console.log('Final State:', appHtml);

  await browser.close();
})();
