const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';
const LOCAL_DIR = path.join(__dirname, '..', 'screenshots');

async function save(page, name) {
  const local = path.join(LOCAL_DIR, name);
  const art = path.join(ARTIFACT_DIR, name);
  await page.screenshot({ path: local });
  fs.copyFileSync(local, art);
  console.log(`[CAPTURED] ${name} (${fs.statSync(local).size} bytes)`);
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,900'],
    defaultViewport: { width: 1280, height: 900, deviceScaleFactor: 2 }
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Capture Story Viewer
  console.log('Capturing Story Viewer...');
  const stories = await page.$$('.jchatt-story-item');
  console.log(`Found ${stories.length} story items`);
  if (stories.length >= 2) {
    await stories[1].click(); // Alex Rivera story
    await new Promise(r => setTimeout(r, 1000));
    await save(page, 'mobile_06_story_viewer_screen.png');

    const closeBtn = await page.$('.jchatt-story-close-btn');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 600));
  }

  // 2. Capture Calculator Disguise
  console.log('Capturing Calculator Disguise...');
  const optionsBtn = await page.$('.jchatt-icon-btn[aria-label="Options"]');
  if (optionsBtn) {
    await optionsBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const items = await page.$$('.jchatt-dropdown-item');
    console.log(`Found ${items.length} dropdown items`);
    for (const item of items) {
      const text = await (await item.getProperty('innerText')).jsonValue();
      if (text.includes('Calculator')) {
        await item.click();
        console.log('Clicked Calculator Disguise');
        break;
      }
    }
    await new Promise(r => setTimeout(r, 1000));
    await save(page, 'mobile_07_calculator_disguise.png');
  }

  await browser.close();
  console.log('Done capturing remaining screens!');
})().catch(err => {
  console.error('Error in capture_remaining:', err);
  process.exit(1);
});
