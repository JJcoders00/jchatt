const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';
const LOCAL_DIR = path.join(__dirname, '..', 'screenshots');

if (!fs.existsSync(LOCAL_DIR)) {
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
}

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
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Signature Palette (Default) Home View
  console.log('1. Capturing Signature Palette Home View...');
  await save(page, 'design_01_signature_palette_home.png');

  // 2. Midnight Palette Switch
  console.log('2. Switching to Midnight Palette...');
  const midnightBtn = await page.$('.palette-chip-btn[title*="Midnight"]');
  if (midnightBtn) {
    await midnightBtn.click();
    await new Promise(r => setTimeout(r, 600));
    await save(page, 'design_02_midnight_palette.png');
  }

  // 3. Daylight Palette Switch
  console.log('3. Switching to Daylight Palette...');
  const daylightBtn = await page.$('.palette-chip-btn[title*="Daylight"]');
  if (daylightBtn) {
    await daylightBtn.click();
    await new Promise(r => setTimeout(r, 600));
    await save(page, 'design_03_daylight_palette.png');
  }

  // Switch back to Signature for core screens
  const signatureBtn = await page.$('.palette-chip-btn[title*="Signature"]');
  if (signatureBtn) {
    await signatureBtn.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 4. Tab 2: Stories Feed (Screen 5)
  console.log('4. Navigating to Stories Feed Tab...');
  const storiesTab = await page.$('.bottom-tab-btn[title="Stories"], .bottom-tab-btn:nth-child(2)');
  if (storiesTab) {
    await storiesTab.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_04_stories_feed_screen.png');
  }

  // 5. Tab 3: Calls & Audio Room (Screen 6)
  console.log('5. Navigating to Calls View...');
  const callsTab = await page.$('.bottom-tab-btn[title="Calls"], .bottom-tab-btn:nth-child(3)');
  if (callsTab) {
    await callsTab.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_05_calls_audio_room_screen.png');
  }

  // 6. Tab 4: Communities (Screens 9 & 10)
  console.log('6. Navigating to Communities View...');
  const commTab = await page.$('.bottom-tab-btn[title="Communities"], .bottom-tab-btn:nth-child(4)');
  if (commTab) {
    await commTab.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_06_communities_discord_screen.png');
  }

  // 7. Tab 5: Me Profile & Settings (Screens 11 & 12)
  console.log('7. Navigating to Me Profile View...');
  const meTab = await page.$('.bottom-tab-btn[title="Me"], .bottom-tab-btn:nth-child(5)');
  if (meTab) {
    await meTab.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_07_me_profile_settings_screen.png');
  }

  // 8. Sovereign Wallet (Screen 13)
  console.log('8. Opening Sovereign Wallet...');
  const walletBtn = await page.$('button[title*="Wallet"]');
  if (walletBtn) {
    await walletBtn.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_08_wallet_sovereign_screen.png');
  }

  // 9. JJ AI Assistant Modal (Screen 14)
  console.log('9. Opening JJ AI Assistant...');
  const aiBtn = await page.$('button[title*="JJ AI"]');
  if (aiBtn) {
    await aiBtn.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_09_jj_ai_assistant_modal.png');
    // Close modal
    const closeAi = await page.$('.ai-close-btn');
    if (closeAi) await closeAi.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 10. Magic Features Hub (Screen 19)
  console.log('10. Opening Magic Features Hub...');
  const magicBtn = await page.$('button[title*="Magic"]');
  if (magicBtn) {
    await magicBtn.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_10_magic_features_garden.png');
    const closeMagic = await page.$('.magic-close-btn');
    if (closeMagic) await closeMagic.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 11. Return to Chats and switch to iPhone Frame Mockup
  console.log('11. Capturing iPhone Mobile Mockup Mode...');
  const chatsTab = await page.$('.bottom-tab-btn[title="Chats"], .bottom-tab-btn:nth-child(1)');
  if (chatsTab) {
    await chatsTab.click();
    await new Promise(r => setTimeout(r, 500));
  }
  const phoneBtn = await page.$('button[title*="Phone Mockup"]');
  if (phoneBtn) {
    await phoneBtn.click();
    await new Promise(r => setTimeout(r, 700));
    await save(page, 'design_11_iphone_mockup_mode.png');
  }

  await browser.close();
  console.log('All legendary design system screenshots captured successfully!');
})().catch(err => {
  console.error('Error in design capture:', err);
  process.exit(1);
});
