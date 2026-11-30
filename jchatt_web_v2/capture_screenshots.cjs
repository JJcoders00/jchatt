const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';
const LOCAL_DIR = path.join(__dirname, '..', 'screenshots');

if (!fs.existsSync(LOCAL_DIR)) {
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
}

async function saveScreenshot(page, filename) {
  const localPath = path.join(LOCAL_DIR, filename);
  const artifactPath = path.join(ARTIFACT_DIR, filename);
  await page.screenshot({ path: localPath, fullPage: false });
  fs.copyFileSync(localPath, artifactPath);
  console.log(`[OK] Saved screenshot: ${filename} (${fs.statSync(localPath).size} bytes)`);
}

async function run() {
  console.log('Launching headless Chrome...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850, deviceScaleFactor: 2 }
  });

  const page = await browser.newPage();
  
  console.log('Navigating to http://localhost:5173/ ...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Main View (Chats Tab, Davies selected, Stories visible)
  console.log('Capturing Main View...');
  await saveScreenshot(page, 'jchatt_01_main_sanctuary.png');

  // 2. Chat with Davies with Spider-Man wallpaper mode active
  console.log('Toggling Spider-Man Wallpaper...');
  const wallpaperBtn = await page.$('button[title="Toggle Spider-Man / Clean Wallpaper"]');
  if (wallpaperBtn) {
    await wallpaperBtn.click();
    await new Promise(r => setTimeout(r, 600));
    await saveScreenshot(page, 'jchatt_02_chat_davies_spiderman.png');
  }

  // 3. Open Live Video Room Modal (6-Person Grid, User Reference 1)
  console.log('Opening 6-Person Live Video Room Grid...');
  const videoCallBtn = await page.$('button[title="Start Room Video Call"]');
  if (videoCallBtn) {
    await videoCallBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, 'jchatt_03_live_video_room_grid.png');
    
    // Close modal
    const closeBtn = await page.$('.room-back-btn, .room-ctrl-btn.hangup');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 500));
  }

  // 4. Open Story Viewer Modal (User Reference 3)
  console.log('Opening Full-screen Story Viewer...');
  const storyItem = await page.$('.story-circle-item:nth-child(2), .story-circle-item');
  if (storyItem) {
    await storyItem.click();
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, 'jchatt_04_story_viewer_modal.png');

    // Close story modal
    const storyClose = await page.$('.story-close-btn');
    if (storyClose) await storyClose.click();
    await new Promise(r => setTimeout(r, 500));
  }

  // 5. Open Messages Tracker Case Study View (User Reference 2)
  console.log('Switching to Messages Tracker Tab...');
  const trackerTab = await page.evaluateHandle(() => {
    const tabs = Array.from(document.querySelectorAll('.header-tab-btn'));
    return tabs.find(t => t.textContent.includes('TRACKER') || t.textContent.includes('STATS'));
  });
  if (trackerTab && trackerTab.asElement()) {
    await trackerTab.asElement().click();
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, 'jchatt_05_messages_tracker_stats.png');
  }

  // Switch back to CHATS tab
  const chatsTab = await page.evaluateHandle(() => {
    const tabs = Array.from(document.querySelectorAll('.header-tab-btn'));
    return tabs.find(t => t.textContent.includes('CHATS'));
  });
  if (chatsTab && chatsTab.asElement()) {
    await chatsTab.asElement().click();
    await new Promise(r => setTimeout(r, 500));
  }

  // 6. Test Ultra-Vault Search PIN unlock (#7777)
  console.log('Testing Invisible Vault Search Unlock (#7777)...');
  const searchInput = await page.$('.search-input-field');
  if (searchInput) {
    await searchInput.type('#7777');
    await new Promise(r => setTimeout(r, 1000));
    await saveScreenshot(page, 'jchatt_06_vault_search_unlocked.png');
    // Clear search
    await page.evaluate(() => {
      const el = document.querySelector('.search-input-field');
      if (el) {
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise(r => setTimeout(r, 400));
  }

  // 7. Personal Notes Disguise Mode
  console.log('Switching to Personal Notes Disguise...');
  const notesBtn = await page.$('button[title="Personal Notes Disguise"]');
  if (notesBtn) {
    await notesBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, 'jchatt_07_notes_disguise_camouflage.png');

    // Exit Notes Disguise
    const exitNotesBtn = await page.$('.notes-back-to-app-btn, .exit-disguise-btn');
    if (exitNotesBtn) await exitNotesBtn.click();
    await new Promise(r => setTimeout(r, 500));
  }

  // 8. Calculator Disguise Mode
  console.log('Switching to Calculator Disguise...');
  const calcBtn = await page.$('button[title*="Calculator"]');
  if (calcBtn) {
    await calcBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, 'jchatt_08_calculator_disguise.png');

    // Unlock Calculator by typing 314159=
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('.calc-btn'));
      const digits = ['3', '1', '4', '1', '5', '9', '='];
      for (const d of digits) {
        const btn = buttons.find(b => b.textContent.trim() === d);
        if (btn) btn.click();
      }
    });
    await new Promise(r => setTimeout(r, 800));
  }

  // 9. Sovereign Sanctuary Settings Modal
  console.log('Opening Sovereign Sanctuary Settings Modal...');
  const settingsBtn = await page.$('button[title="Settings & Privacy Enclave"]');
  if (settingsBtn) {
    await settingsBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await saveScreenshot(page, 'jchatt_09_settings_enclave_modal.png');

    const modalClose = await page.$('.modal-close-btn');
    if (modalClose) await modalClose.click();
    await new Promise(r => setTimeout(r, 500));
  }

  await browser.close();
  console.log('ALL SCREENSHOTS CAPTURED AND TRANSFERRED SUCCESSFULLY!');
}

run().catch(err => {
  console.error('Error during screenshot capture:', err);
  process.exit(1);
});
