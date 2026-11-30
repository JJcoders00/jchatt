const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850 }
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/', {waitUntil: 'networkidle2'});
  await page.screenshot({path: 'current_localhost_view.png'});
  console.log('Title:', await page.title());
  await browser.close();
  console.log('Done screenshot to current_localhost_view.png');
})();
