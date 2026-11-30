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
  console.log('Launching Puppeteer Chrome...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850, deviceScaleFactor: 2 }
  });

  const page = await browser.newPage();
  
  // Clear any IndexedDB and caches before visiting to verify fresh user experience
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    // Clear legacy databases if any
    if (window.indexedDB && window.indexedDB.databases) {
      const dbs = await window.indexedDB.databases();
      for (const db of dbs) {
        if (db.name && !db.name.includes('v12')) {
          window.indexedDB.deleteDatabase(db.name);
        }
      }
    }
  });
  
  // Reload cleanly
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Capture Default Live Screen (Davies with Spider-Man & Waveform)
  console.log('1. Capturing Davies Spider-Man Live View...');
  await save(page, 'verified_01_davies_spiderman_chat.png');

  // 2. Click Mobile Phone Mockup View Toggle
  console.log('2. Switching to Mobile Phone Mockup View...');
  const phoneToggle = await page.evaluateHandle(() => {
    const btns = Array.from(document.querySelectorAll('.view-mode-pill-btn'));
    return btns.find(b => b.textContent.includes('Mobile Phone'));
  });
  if (phoneToggle && phoneToggle.asElement()) {
    await phoneToggle.asElement().click();
    await new Promise(r => setTimeout(r, 800));
    await save(page, 'verified_02_iphone_mockup_frame.png');
    
    // Switch back to desktop
    const desktopToggle = await page.evaluateHandle(() => {
      const btns = Array.from(document.querySelectorAll('.view-mode-pill-btn'));
      return btns.find(b => b.textContent.includes('Desktop Enclave'));
    });
    if (desktopToggle && desktopToggle.asElement()) {
      await desktopToggle.asElement().click();
      await new Promise(r => setTimeout(r, 500));
    }
  }

  // 3. Test Screenshot Blocker Interception (Trigger PrintScreen key)
  console.log('3. Triggering PrintScreen Screenshot Interception...');
  await page.keyboard.press('PrintScreen');
  await new Promise(r => setTimeout(r, 400));
  await save(page, 'verified_03_screenshot_attempt_blocked.png');

  await browser.close();
  console.log('Verification captures completed successfully!');
})().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
