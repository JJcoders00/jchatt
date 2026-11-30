const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // 1. Click theme pill to switch to Trivelle
  await page.click('.theme-pill-btn');
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\theme_trivelle.png' });

  // 2. Click theme pill to switch to Midnight Dark (Peak Seekers)
  await page.click('.theme-pill-btn');
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\theme_midnight.png' });

  // 3. Click theme pill to switch to Soft Sage (Messages Tracker)
  await page.click('.theme-pill-btn');
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\theme_sage.png' });

  console.log('Theme screenshots captured successfully!');
  await browser.close();
})();
