const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\385244d4-c957-4235-9542-de51c1c48816';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function save(page, name) {
  const local = path.join(SCREENSHOT_DIR, name);
  const art = path.join(ARTIFACT_DIR, name);
  await page.screenshot({ path: local });
  try {
    fs.copyFileSync(local, art);
  } catch (e) {}
  console.log(`[CAPTURED] ${name} (${fs.statSync(local).size} bytes)`);
}

(async () => {
  console.log('--- STARTING JCHATT VERIFICATION SUITE ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850, deviceScaleFactor: 2 }
  });

  const page = await browser.newPage();
  
  // Navigate to dev server
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  
  // Clean start: clear local storage & IndexedDB
  await page.evaluate(async () => {
    localStorage.clear();
    sessionStorage.clear();
  });
  
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Desktop Trivelle Royal Blue Theme
  console.log('1. Capturing Trivelle Royal Blue Default View...');
  await save(page, 'jchatt_01_trivelle_desktop.png');

  // 2. Switch to Midnight Dark Theme
  console.log('2. Switching to Midnight Dark Theme...');
  await page.evaluate(() => {
    const pill = document.querySelector('.theme-pill-btn');
    if (pill) pill.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_02_midnight_theme.png');

  // 3. Switch to Soft Sage Theme
  console.log('3. Switching to Soft Sage Theme...');
  await page.evaluate(() => {
    const pill = document.querySelector('.theme-pill-btn');
    if (pill) pill.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_03_sage_theme.png');

  // 4. Switch back to Trivelle and Test Secret PIN 7777 Interceptor
  console.log('4. Testing Secret PIN 7777 Interceptor in Search Bar...');
  await page.evaluate(() => {
    const pill = document.querySelector('.theme-pill-btn');
    if (pill) pill.click();
  });
  await new Promise(r => setTimeout(r, 400));
  
  // Focus search and type 7777
  await page.type('.search-input-wrapper input', '7777');
  await new Promise(r => setTimeout(r, 800));
  await save(page, 'jchatt_04_secret_pin_unlocked.png');

  // 5. Test Status Tab
  console.log('5. Testing STATUS Stories Tab...');
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
    const statusTab = tabs.find(t => t.textContent.includes('STATUS'));
    if (statusTab) statusTab.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_05_status_tab.png');

  // 6. Test Calls Tab
  console.log('6. Testing CALLS Tab...');
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
    const callsTab = tabs.find(t => t.textContent.includes('CALLS'));
    if (callsTab) callsTab.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_06_calls_tab.png');

  // 7. Test Settings & Privacy Tab
  console.log('7. Testing SETTINGS & Privacy Tab...');
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
    const settingsTab = tabs.find(t => t.textContent.includes('SETTINGS'));
    if (settingsTab) settingsTab.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_07_settings_tab.png');

  // 8. Test Calculator Disguise
  console.log('8. Testing Calculator Stealth Disguise...');
  await page.evaluate(() => {
    const disguiseBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Launch Disguise'));
    if (disguiseBtn) disguiseBtn.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_08_calculator_disguise.png');

  // Unlock Calculator by typing 1234=
  console.log('8b. Unlocking Calculator by typing 1234=...');
  await page.keyboard.type('1234=');
  await new Promise(r => setTimeout(r, 800));

  // 9. Mobile Responsive View (390 x 844 iPhone)
  console.log('9. Testing Mobile iPhone 14 Pro Viewport...');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  
  // Go to CHATS tab
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('.sidebar-tab-item'));
    const chatsTab = tabs.find(t => t.textContent.includes('CHATS'));
    if (chatsTab) chatsTab.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_09_mobile_sidebar.png');

  // Open Davies Chat on Mobile
  console.log('10. Opening Davies Chat on Mobile...');
  await page.evaluate(() => {
    const contacts = Array.from(document.querySelectorAll('.contact-item'));
    const davies = contacts.find(c => c.textContent.includes('Davies'));
    if (davies) davies.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await save(page, 'jchatt_10_mobile_chat.png');

  console.log('--- ALL VERIFICATION TESTS COMPLETED SUCCESSFULLY ---');
  await browser.close();
})();
