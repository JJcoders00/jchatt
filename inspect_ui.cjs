const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');

(async () => {
  const browser = await puppeteer.launch({ 
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:5174', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2600));
  
  const skip = await page.$('#btn-ob-skip');
  console.log('Skip btn exists?', !!skip);
  if (skip) {
    await skip.click();
    await new Promise(r => setTimeout(r, 800));
  }
  
  const instant = await page.$('#btn-instant-account');
  console.log('Instant btn exists?', !!instant);

  const bodySnippet = await page.evaluate(() => {
    const el = document.getElementById('app');
    return el ? el.innerHTML.slice(0, 800) : document.body.innerHTML.slice(0, 800);
  });
  console.log('App HTML snippet:', bodySnippet);

  await browser.close();
})();
