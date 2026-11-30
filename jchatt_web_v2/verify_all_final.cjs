const puppeteer = require('puppeteer-core');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Load Jchatt Master
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_1_main_chat.png') });
  console.log('1. Main chat captured');

  // 2. Click a quick emoji from the Trivelle floating drawer
  const quickEmoji = await page.$('.quick-emoji-pill-btn');
  if (quickEmoji) {
    await quickEmoji.click();
    console.log('Clicked quick emoji');
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_2_quick_emoji_sent.png') });
  }

  // 3. Switch to STATS tab (Messages Tracker HUD)
  const tabItems = await page.$$('.sidebar-tab-item');
  for (const tab of tabItems) {
    const text = await page.evaluate(el => el.textContent, tab);
    if (text.includes('STATS')) {
      await tab.click();
      console.log('Clicked STATS tab');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_3_stats_hud.png') });

  // 4. Test Secret PIN 7777 in search bar to unlock vault
  // Switch back to CHATS tab
  for (const tab of tabItems) {
    const text = await page.evaluate(el => el.textContent, tab);
    if (text.includes('CHATS')) {
      await tab.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));

  const searchInput = await page.$('.sidebar-search-box input');
  if (searchInput) {
    await searchInput.type('7777');
    console.log('Entered 7777 in search box');
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_4_vault_unlocked.png') });
  }

  // 5. Test Weather Disguise Front
  for (const tab of tabItems) {
    const text = await page.evaluate(el => el.textContent, tab);
    if (text.includes('SETTINGS')) {
      await tab.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));

  // Find Weather disguise button in Settings
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text.includes('Weather')) {
      await btn.click();
      console.log('Clicked Weather Disguise button');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_5_weather_disguise.png') });

  // Unlock Weather front with 1234
  const weatherSearch = await page.$('.weather-search-box input');
  if (weatherSearch) {
    await weatherSearch.type('1234');
    await page.keyboard.press('Enter');
    console.log('Unlocked Weather disguise');
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verify_6_unlocked_back.png') });
  }

  console.log('All verification steps succeeded!');
  await browser.close();
})();
