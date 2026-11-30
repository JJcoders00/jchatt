// jchatt_web_v2/test_screenshot_doodle.cjs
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
  await page.setContent('<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==">');
  console.log('Taking screenshot...');
  const start = Date.now();
  await page.screenshot({ path: 'test_snap.png' });
  console.log('Done in', Date.now() - start, 'ms');
  await browser.close();
}

test().catch(console.error);
