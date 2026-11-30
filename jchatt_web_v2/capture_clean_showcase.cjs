const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';
const ROOT_SCREENSHOTS_DIR = 'C:\\Users\\jomet\\Documents\\projects\\Jchatt\\screenshots';

async function save(page, name) {
  const artPath = path.join(ARTIFACT_DIR, name);
  const rootPath = path.join(ROOT_SCREENSHOTS_DIR, name);
  await page.screenshot({ path: artPath });
  try { fs.copyFileSync(artPath, rootPath); } catch (e) {}
  console.log(`[CAPTURED] ${name}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  console.log('--- Launching Chrome Puppeteer ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 820, deviceScaleFactor: 2 });

    console.log('--- Loading http://localhost:5173/ ---');
    await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(2000);

    // 1. Desktop Trivelle Royal Blue Theme
    await save(page, 'jchatt_v2_01_trivelle_desktop.png');

    // 2. Type a message in the active chat
    console.log('--- Typing message ---');
    await page.type('.chat-text-input', 'Hey Davies! The new responsive Trivelle design is butter smooth 🚀');
    await sleep(500);

    // Click send button
    await page.click('.chat-send-btn');
    await sleep(800);
    await save(page, 'jchatt_v2_02_message_sent.png');

    // Wait for Davies auto-response
    await sleep(2500);
    await save(page, 'jchatt_v2_03_auto_reply_received.png');

    // 3. Test Secret PIN 7777 Search Interceptor
    console.log('--- Testing Secret PIN 7777 ---');
    await page.type('.search-input-wrapper input', '7777');
    await sleep(800);
    await save(page, 'jchatt_v2_04_secret_pin_unlocked.png');

    // Clear search
    await page.evaluate(() => {
      const search = document.querySelector('.search-input-wrapper input');
      if (search) {
        search.value = '';
        search.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await sleep(500);

    // 4. Theme Switcher: Friendlyhours Midnight Dark Mode
    console.log('--- Switching to Midnight Dark Theme ---');
    await page.click('.theme-pill-btn');
    await sleep(800);
    await save(page, 'jchatt_v2_05_midnight_dark_theme.png');

    // 5. Theme Switcher: Soft Sage Mint Theme
    console.log('--- Switching to Soft Sage Mint Theme ---');
    await page.click('.theme-pill-btn');
    await sleep(800);
    await save(page, 'jchatt_v2_06_sage_mint_theme.png');

    // Switch back to Trivelle Blue
    await page.click('.theme-pill-btn');
    await sleep(500);

    // 6. Status Stories Tab
    console.log('--- Navigating to Status Stories Tab ---');
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
      const status = tabs.find(t => t.textContent.includes('STATUS'));
      if (status) status.click();
    });
    await sleep(1000);
    await save(page, 'jchatt_v2_07_status_stories.png');

    // 7. Calls Tab
    console.log('--- Navigating to Calls Tab ---');
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
      const calls = tabs.find(t => t.textContent.includes('CALLS'));
      if (calls) calls.click();
    });
    await sleep(1000);
    await save(page, 'jchatt_v2_08_calls_view.png');

    // 8. Settings & Privacy Superpowers Tab
    console.log('--- Navigating to Settings Tab ---');
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
      const settings = tabs.find(t => t.textContent.includes('SETTINGS'));
      if (settings) settings.click();
    });
    await sleep(1000);
    await save(page, 'jchatt_v2_09_settings_privacy.png');

    // 9. Calculator Disguise
    console.log('--- Testing Calculator Disguise ---');
    await page.evaluate(() => {
      const disguise = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Launch Calculator'));
      if (disguise) disguise.click();
    });
    await sleep(1000);
    await save(page, 'jchatt_v2_10_calculator_disguise.png');

    // Unlock Calculator via 1234=
    console.log('--- Unlocking Calculator via 1234= ---');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('.calc-btn'));
      const click = (char) => {
        const b = btns.find(x => x.textContent.trim() === char);
        if (b) b.click();
      };
      click('1'); click('2'); click('3'); click('4'); click('=');
    });
    await sleep(1200);

    // 10. Mobile Viewport (390 x 844)
    console.log('--- Testing Mobile Viewport (390 x 844) ---');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    
    // Switch to CHATS tab
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
      const chatsTab = tabs.find(t => t.textContent.includes('CHATS'));
      if (chatsTab) chatsTab.click();
    });
    await sleep(1000);
    await save(page, 'jchatt_v2_11_mobile_home.png');

    // Open Davies Chat on Mobile
    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('.contact-item'));
      const davies = items.find(i => i.textContent.includes('Davies'));
      if (davies) davies.click();
    });
    await sleep(1000);
    await save(page, 'jchatt_v2_12_mobile_chat.png');

    console.log('--- ALL 12 SCREENSHOTS SAVED SUCCESSFULLY ---');
  } catch (e) {
    console.error('Error during capture:', e);
  } finally {
    await browser.close();
  }
})();
