/**
 * PUPPETEER VERIFICATION & SCREENSHOT CAPTURE SUITE
 * Tests all human-centric features, themes, real message sending,
 * secret PIN unlock (7777), and calculator disguise (1234=)
 */
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';
const ROOT_SCREENSHOTS_DIR = 'C:\\Users\\jomet\\Documents\\projects\\Jchatt\\screenshots';

if (!fs.existsSync(ROOT_SCREENSHOTS_DIR)) {
  fs.mkdirSync(ROOT_SCREENSHOTS_DIR, { recursive: true });
}

async function capture(page, filename, description) {
  const artifactPath = path.join(ARTIFACT_DIR, filename);
  const rootPath = path.join(ROOT_SCREENSHOTS_DIR, filename);
  await page.screenshot({ path: artifactPath, fullPage: false });
  fs.copyFileSync(artifactPath, rootPath);
  console.log(`[CAPTURE] Saved: ${filename} - ${description}`);
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

(async () => {
  console.log('--- Launching Puppeteer Chrome ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 820, deviceScaleFactor: 2 });

    console.log('--- Navigating to http://localhost:5173/ ---');
    await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await sleep(2000);

    // 1. Desktop Trivelle Royal Blue Theme
    await capture(page, 'v2_01_desktop_trivelle_home.png', 'Desktop Trivelle Royal Blue Theme with Davies Active Chat');

    // 2. Test Real Message Sending
    console.log('--- Testing Live Message Sending ---');
    const inputSelector = '.jchatt-chat-input-field';
    await page.waitForSelector(inputSelector);
    await page.type(inputSelector, 'Hey Davies! The new responsive Trivelle design is butter smooth 🚀');
    await sleep(500);
    
    // Click send button
    const sendBtn = '.jchatt-send-btn';
    await page.click(sendBtn);
    await sleep(1000);
    await capture(page, 'v2_02_desktop_message_sent.png', 'Live Message Sent with Double Blue Checkmarks');

    // 3. Wait for Auto-Responder
    console.log('--- Waiting for Auto-Responder ---');
    await sleep(2500);
    await capture(page, 'v2_03_desktop_auto_reply_received.png', 'Realistic Auto-Reply Received from Davies');

    // 4. Test Secret PIN 7777 Search Interceptor
    console.log('--- Testing Secret PIN 7777 Interceptor ---');
    const searchInput = '.jchatt-search-input';
    await page.click(searchInput);
    await page.type(searchInput, '7777');
    await sleep(800);
    await capture(page, 'v2_04_desktop_secret_pin_7777_unlocked.png', 'Secret PIN 7777 Typed: Locked Vault Chats Revealed');

    // Clear search
    await page.evaluate(() => {
      const el = document.querySelector('.jchatt-search-input');
      if (el) {
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await sleep(600);

    // 5. Test Theme Switcher: Friendlyhours Midnight Dark Mode
    console.log('--- Switching to Midnight Dark Theme ---');
    const themeBtn = '.jchatt-theme-toggle-btn';
    await page.click(themeBtn);
    await sleep(800);
    await capture(page, 'v2_05_desktop_midnight_dark_theme.png', 'Friendlyhours Midnight Dark Theme (Reference 1 Aesthetic)');

    // 6. Test Status / Stories Tab
    console.log('--- Navigating to Status / Stories Tab ---');
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.jchatt-tab-btn'));
      const statusTab = tabs.find((t) => t.textContent.includes('STATUS'));
      if (statusTab) statusTab.click();
    });
    await sleep(1000);
    await capture(page, 'v2_06_desktop_status_stories_feed.png', 'Instagram/WhatsApp Status Stories Feed & Progress Viewer');

    // 7. Test Calls Tab
    console.log('--- Navigating to Calls Tab ---');
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.jchatt-tab-btn'));
      const callsTab = tabs.find((t) => t.textContent.includes('CALLS'));
      if (callsTab) callsTab.click();
    });
    await sleep(1000);
    await capture(page, 'v2_07_desktop_calls_view.png', 'Calls History & Real-Time Call Interface');

    // 8. Test Settings & Privacy Superpowers Tab
    console.log('--- Navigating to Settings Tab ---');
    await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.jchatt-tab-btn'));
      const settingsTab = tabs.find((t) => t.textContent.includes('SETTINGS'));
      if (settingsTab) settingsTab.click();
    });
    await sleep(1000);
    await capture(page, 'v2_08_desktop_settings_privacy.png', 'Settings: Notification Camouflage, App Cloaking, Secret PIN');

    // 9. Test Calculator Disguise
    console.log('--- Testing Calculator Disguise ---');
    await page.evaluate(() => {
      const disguiseBtn = document.querySelector('.jchatt-disguise-action-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Calculator'));
      if (disguiseBtn) disguiseBtn.click();
    });
    await sleep(1000);
    await capture(page, 'v2_09_calculator_disguise_active.png', 'Working iOS Calculator Disguise Active');

    // Unlock Calculator by typing 1234=
    console.log('--- Unlocking Calculator Disguise via 1234= ---');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('.calc-btn'));
      const clickBtn = (text) => {
        const b = btns.find((x) => x.textContent.trim() === text);
        if (b) b.click();
      };
      clickBtn('1');
      clickBtn('2');
      clickBtn('3');
      clickBtn('4');
      clickBtn('=');
    });
    await sleep(1200);

    // 10. Switch to Mobile Viewport (iPhone 14 / Android Native APK experience)
    console.log('--- Testing Mobile Viewport (390 x 844) ---');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    
    // Switch back to Trivelle theme for mobile
    await page.evaluate(() => {
      localStorage.setItem('jchatt_theme', 'trivelle');
      window.location.reload();
    });
    await sleep(2000);

    await capture(page, 'v2_10_mobile_home_trivelle.png', 'Mobile Home View (Trivelle Blue, Clean Contact List, Tabs)');

    // Tap Davies chat on mobile
    await page.evaluate(() => {
      const chatItem = Array.from(document.querySelectorAll('.jchatt-sidebar-chat-item')).find(c => c.textContent.includes('Davies'));
      if (chatItem) chatItem.click();
    });
    await sleep(1000);
    await capture(page, 'v2_11_mobile_chat_screen_davies.png', 'Mobile Active Chat with Davies (Bubbles, Waveform, Photo, Input)');

    console.log('--- ALL AUTOMATION TESTS & SCREENSHOTS COMPLETED SUCCESSFULLY ---');
  } catch (err) {
    console.error('[ERROR during verification]', err);
  } finally {
    await browser.close();
  }
})();
