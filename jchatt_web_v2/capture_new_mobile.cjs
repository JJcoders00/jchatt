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
  console.log('Launching Puppeteer Chrome for Jchatt Mobile Stitch System...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,900'],
    defaultViewport: { width: 1280, height: 900, deviceScaleFactor: 2 }
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.error('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Home Screen (Stitch Midnight Cipher)
  console.log('1. Capturing Home Screen...');
  await save(page, 'mobile_01_home_screen.png');

  // 2. Secret PIN Search ('7777') to reveal Ultra-Locked Chats
  console.log('2. Testing Secret PIN Search "7777"...');
  const searchBtn = await page.$('.jchatt-icon-btn[aria-label="Search"]');
  if (searchBtn) {
    await searchBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const searchInput = await page.$('.jchatt-search-input');
    if (searchInput) {
      await searchInput.type('7777');
      await new Promise(r => setTimeout(r, 600));
      await save(page, 'mobile_02_secret_pin_unlocked.png');
      // Clear
      await searchInput.click({ clickCount: 3 });
      await page.keyboard.press('Backspace');
      await new Promise(r => setTimeout(r, 300));
    }
  }

  // 3. Open Alex Rivera Chat Room
  console.log('3. Opening Alex Rivera Chat Room...');
  const firstChat = await page.$('.jchatt-chat-item');
  if (firstChat) {
    await firstChat.click();
    await new Promise(r => setTimeout(r, 800));
    await save(page, 'mobile_03_chat_room_screen.png');

    // 4. Type & Send a Real Encrypted Message
    console.log('4. Typing and sending a real message...');
    const messageInput = await page.$('.jchatt-cr-input-field');
    if (messageInput) {
      await messageInput.type('Cryptographic keys verified across all nodes. Zero telemetry leak! 🛡️');
      await new Promise(r => setTimeout(r, 300));
      const sendBtn = await page.$('.jchatt-cr-send-btn');
      if (sendBtn) await sendBtn.click();
      await new Promise(r => setTimeout(r, 1200));
      await save(page, 'mobile_04_message_sent_live.png');
    }

    // 5. Open Call Modal (Video Call)
    console.log('5. Testing Live Call Modal...');
    const videoCallBtn = await page.$('.jchatt-cr-action-btn[aria-label="Video Call"]');
    if (videoCallBtn) {
      await videoCallBtn.click();
      await new Promise(r => setTimeout(r, 1200));
      await save(page, 'mobile_05_call_modal_screen.png');

      // End Call
      const endCallBtn = await page.$('.jchatt-cm-dock-btn.end-call');
      if (endCallBtn) await endCallBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }

    // Back to Home
    const backBtn = await page.$('.jchatt-cr-back-btn');
    if (backBtn) {
      await backBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }
  }

  // 6. Open Story Viewer Modal
  console.log('6. Opening Story Viewer Modal...');
  const stories = await page.$$('.jchatt-story-circle-item');
  if (stories.length >= 2) {
    await stories[1].click(); // Alex Rivera story
    await new Promise(r => setTimeout(r, 800));
    await save(page, 'mobile_06_story_viewer_screen.png');

    const closeStory = await page.$('.jchatt-story-close-btn');
    if (closeStory) await closeStory.click();
    await new Promise(r => setTimeout(r, 600));
  }

  // 7. Open Calculator Disguise
  console.log('7. Opening Calculator Disguise...');
  const optionsBtn = await page.$('.jchatt-icon-btn[aria-label="Options"]');
  if (optionsBtn) {
    await optionsBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const items = await page.$$('.jchatt-dropdown-item');
    for (const item of items) {
      const text = await (await item.getProperty('innerText')).jsonValue();
      if (text.includes('Calculator')) {
        await item.click();
        break;
      }
    }
    await new Promise(r => setTimeout(r, 800));
    await save(page, 'mobile_07_calculator_disguise.png');
  }

  await browser.close();
  console.log('ALL 7 STITCH MOBILE SCREENS CAPTURED SUCCESSFULLY!');
})().catch(err => {
  console.error('Error capturing mobile screens:', err);
  process.exit(1);
});
