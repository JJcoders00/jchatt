const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function test() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 800 });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
  console.log('Page loaded');
  await page.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@johan', name: 'Johan Jomet', avatar_url: '/images/avatars/human/human_av_2.png'
    }));
  });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
  console.log('Johan loaded');
  await new Promise(r => setTimeout(r, 1200));
  await page.evaluate(() => {
    document.getElementById('splash-screen')?.remove();
    if (window.openNewChat) window.openNewChat('@elena');
  });
  await new Promise(r => setTimeout(r, 1000));
  console.log('Taking screenshot...');
  const t0 = Date.now();
  await page.screenshot({ path: 'johan_snap.png' });
  console.log('Screenshot took:', Date.now() - t0, 'ms');
  await browser.close();
}

test().catch(console.error);
