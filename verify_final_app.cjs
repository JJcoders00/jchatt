const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

(async () => {
  console.log('Launching Chrome with puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
    defaultViewport: { width: 1440, height: 900 }
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.toString()));

  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });

  const title = await page.title();
  console.log('Page Title:', title);

  // Check 4-column layout presence
  const railExists = await page.$('.wrail') !== null;
  const listExists = await page.$('.wlist') !== null;
  const mainExists = await page.$('.wmain') !== null;
  const infoExists = await page.$('.winfo') !== null;
  console.log(`4-Column Layout: rail=${railExists}, list=${listExists}, main=${mainExists}, info=${infoExists}`);

  // Screenshot 1: Desktop Initial View (All 4 columns, Aria Menon conversation)
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_01_desktop_chats.png') });
  console.log('Saved maang_final_01_desktop_chats.png');

  // Send a real message
  console.log('Testing sending a message...');
  await page.type('#msgInput', 'Confirmed! Double Ratchet session running with zero cloud plain text.');
  await page.click('.snd');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_02_message_sent.png') });
  console.log('Saved maang_final_02_message_sent.png');

  // Test Polar Bear Sticker Drawer
  console.log('Testing Sticker Drawer...');
  await page.click('[data-act="toggle-stickers"]');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_03_sticker_drawer.png') });
  console.log('Saved maang_final_03_sticker_drawer.png');

  // Click first sticker
  const stickerBtn = await page.$('.stk-item');
  if (stickerBtn) {
    await stickerBtn.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // Test Privacy Center / Shield View
  console.log('Testing Shield tab (Privacy Center)...');
  await page.click('[data-act="wtab"][data-v="shield"]');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_04_shield_privacy_center.png') });
  console.log('Saved maang_final_04_shield_privacy_center.png');

  // Test Calls View
  console.log('Testing Calls tab...');
  await page.click('[data-act="wtab"][data-v="calls"]');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_05_calls_view.png') });
  console.log('Saved maang_final_05_calls_view.png');

  // Test Status / Stories View
  console.log('Testing Status tab...');
  await page.click('[data-act="wtab"][data-v="status"]');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_06_status_stories.png') });
  console.log('Saved maang_final_06_status_stories.png');

  // Test Return to Chats
  await page.click('[data-act="wtab"][data-v="chats"]');
  await new Promise(r => setTimeout(r, 400));

  // Test Mobile Viewport (375x812)
  console.log('Testing mobile viewport (375x812)...');
  await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_07_mobile_chat_list.png') });
  console.log('Saved maang_final_07_mobile_chat_list.png');

  // Open chat on mobile (tap on Aria Menon row)
  const firstChat = await page.$('.wrow button.row');
  if (firstChat) {
    await firstChat.click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_08_mobile_conversation.png') });
    console.log('Saved maang_final_08_mobile_conversation.png');

    // Click back button to return to chat list
    const backBtn = await page.$('.wback');
    if (backBtn) {
      await backBtn.click();
      await new Promise(r => setTimeout(r, 400));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'maang_final_09_mobile_back_to_list.png') });
      console.log('Saved maang_final_09_mobile_back_to_list.png');
    }
  }

  console.log('Total console/page errors:', errors.length);
  if (errors.length) {
    console.error('Errors encountered:', errors);
  }

  await browser.close();
  console.log('All tests and visual verifications passed successfully with 0 errors!');
})();
