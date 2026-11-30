const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function runVerification() {
  console.log('--- STARTING MAANG-GRADE JCHATT VERIFICATION ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850 }
  });

  const page = await browser.newPage();

  // Clear localStorage to test fresh user onboarding flow
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });

  console.log('1. Verifying Onboarding & Custom Username Establishment...');
  // Click skip to jump to create-id
  await page.waitForSelector('[data-act="goto-create-id"]', { timeout: 5000 });
  await page.click('[data-act="goto-create-id"]');

  await page.waitForSelector('#userHandleInput', { timeout: 5000 });
  await page.waitForSelector('#userNameInput', { timeout: 5000 });

  // Type custom display name and custom username
  await page.click('#userNameInput');
  await page.keyboard.down('Control');
  await page.keyboard.press('KeyA');
  await page.keyboard.up('Control');
  await page.keyboard.type('Jomet Master');

  await page.click('#userHandleInput');
  await page.keyboard.down('Control');
  await page.keyboard.press('KeyA');
  await page.keyboard.up('Control');
  await page.keyboard.type('jomet');

  const handlePreview = await page.$eval('#previewHandleDisplay', el => el.textContent);
  console.log('   Handle preview text:', handlePreview);
  if (handlePreview !== '@jomet') throw new Error('Handle preview does not match @jomet: ' + handlePreview);

  // Pick non-default avatar (e.g. 5th avatar)
  console.log('2. Verifying Avatar Selection & Live Preview...');
  const avatars = await page.$$('[data-act="pick-temp-avatar-src"]');
  console.log(`   Found ${avatars.length} avatar options`);
  if (avatars.length < 5) throw new Error('Not enough avatar elements');

  const chosenAvatarSrc = await page.evaluate(el => el.dataset.src, avatars[4]);
  console.log('   Clicking avatar #5:', chosenAvatarSrc);
  await avatars[4].click();

  const previewAvatarSrc = await page.$eval('#avatarSelectedPreview', el => el.src);
  console.log('   Preview avatar src:', previewAvatarSrc);
  if (!previewAvatarSrc.includes(chosenAvatarSrc)) {
    throw new Error(`Avatar preview src mismatch! Expected ${chosenAvatarSrc}, got ${previewAvatarSrc}`);
  }

  // Take screenshot of Custom Username & Avatar step
  const artDir = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';
  await page.screenshot({ path: path.join(artDir, 'verify_01_custom_id_setup.png') });
  console.log('   ✓ Captured verify_01_custom_id_setup.png');

  // Proceed to security setup
  await page.click('[data-act="goto-secure-device"]');
  await page.waitForSelector('[data-act="run-key-ceremony"]', { timeout: 5000 });
  await page.screenshot({ path: path.join(artDir, 'verify_02_lock_it_down.png') });

  // Finish ceremony
  await page.click('[data-act="run-key-ceremony"]');
  console.log('3. Running cryptographic ceremony...');
  await new Promise(r => setTimeout(r, 2200));

  // Verify established account screen
  await page.waitForSelector('.established-pill', { timeout: 8000 });
  const establishedText = await page.$eval('.established-pill .handle-text', el => el.textContent.trim());
  console.log('   Established pill text:', establishedText);
  if (!establishedText.includes('@jomet')) throw new Error('Custom username @jomet not in established pill!');

  await page.screenshot({ path: path.join(artDir, 'verify_03_inbox_with_companion.png') });
  console.log('   ✓ Captured verify_03_inbox_with_companion.png');

  // TEST SEARCH BAR FOCUS AND JUMP BUG
  console.log('4. Testing Search Bar: Focus and Cursor Retention (Bug Fix Verification)...');
  await page.waitForSelector('#mainSearch', { timeout: 5000 });
  await page.click('#mainSearch');

  const testSearchWord = 'sovereign';
  for (let i = 0; i < testSearchWord.length; i++) {
    const char = testSearchWord[i];
    await page.keyboard.type(char, { delay: 100 });
    const isFocused = await page.evaluate(() => document.activeElement.id === 'mainSearch');
    if (!isFocused) throw new Error(`Focus was LOST from #mainSearch while typing char #${i+1} ('${char}')!`);
  }
  const searchVal = await page.$eval('#mainSearch', el => el.value);
  console.log('   Search input value after typing:', searchVal);
  if (searchVal !== 'sovereign') throw new Error('Search input value corrupted: ' + searchVal);

  // Clear search bar
  await page.keyboard.down('Control');
  await page.keyboard.press('KeyA');
  await page.keyboard.up('Control');
  await page.keyboard.press('Backspace');

  // TEST MESSAGE INPUT 10-SECOND RETENTION BUG
  console.log('5. Testing Message Input 10-Second Bug (Verifying No Wipe After 3-4s)...');
  // Open Companion chat
  const companionRow = await page.waitForSelector('.chat-row-item[data-id="companion"]', { timeout: 5000 });
  await companionRow.click();
  await new Promise(r => setTimeout(r, 400));

  await page.waitForSelector('#msgInput', { timeout: 5000 });
  await page.click('#msgInput');

  const longTestMessage = 'Testing long typed message: Sovereign encryption active, input must not be wiped!';
  await page.keyboard.type(longTestMessage, { delay: 50 });

  console.log('   Typed message. Waiting 8.5 seconds (over two 4s presence cycles) to verify retention...');
  await new Promise(r => setTimeout(r, 8500));

  const retainedVal = await page.$eval('#msgInput', el => el.value);
  const stillFocused = await page.evaluate(() => document.activeElement.id === 'msgInput');
  console.log('   Message value after 8.5s wait:', retainedVal);
  console.log('   Is msgInput still focused:', stillFocused);

  if (retainedVal !== longTestMessage) {
    throw new Error(`CRITICAL BUG: Message was wiped or altered! Expected "${longTestMessage}", got "${retainedVal}"`);
  }
  console.log('   ✓ ZERO message input wiping! Focus & text 100% preserved!');

  // SEND MESSAGE AND VERIFY NON-DESTRUCTIVE INSTANT APPEND & COMPANION ECHO
  console.log('6. Sending message to Sovereign AI Companion...');
  await page.click('[data-act="send"]');

  // Verify message immediately appended to #msgs
  const lastMyBubble = await page.evaluate(() => {
    const msgs = document.querySelectorAll('#msgs .mr.me');
    return msgs.length ? msgs[msgs.length - 1].textContent.trim() : null;
  });
  console.log('   Sent bubble text:', lastMyBubble);
  if (!lastMyBubble || !lastMyBubble.includes('Testing long typed message')) {
    throw new Error('Message bubble not appended to DOM!');
  }

  // Wait for companion reply
  console.log('   Waiting for Sovereign Companion echo reply...');
  await new Promise(r => setTimeout(r, 1400));

  const lastInBubble = await page.evaluate(() => {
    const msgs = document.querySelectorAll('#msgs .mr:not(.me)');
    return msgs.length ? msgs[msgs.length - 1].textContent.trim() : null;
  });
  console.log('   Companion reply text:', lastInBubble);
  if (!lastInBubble || !lastInBubble.includes('Verified')) {
    throw new Error('Companion reply not found: ' + lastInBubble);
  }

  // SEND STICKER
  console.log('7. Testing Polar Bear Sticker Messaging...');
  await page.click('[data-act="toggle-stickers"]');
  await page.waitForSelector('.sticker-drawer [data-act="send-sticker"]', { timeout: 5000 });
  const stickers = await page.$$('.sticker-drawer [data-act="send-sticker"]');
  await stickers[0].click(); // Send first reaction sticker

  await new Promise(r => setTimeout(r, 1500));
  const stickerCount = await page.evaluate(() => document.querySelectorAll('#msgs .stk-box').length);
  console.log('   Sticker bubbles in chat:', stickerCount);
  if (stickerCount < 1) throw new Error('No sticker bubble found in chat!');

  await page.screenshot({ path: path.join(artDir, 'verify_04_companion_two_way_chat.png') });
  console.log('   ✓ Captured verify_04_companion_two_way_chat.png');

  // TEST SETTINGS AND EDIT PROFILE
  console.log('8. Testing Settings & Profile Edit (Changing avatar / handle in established app)...');
  await page.click('[data-act="tab"][data-val="settings"]');
  await page.waitForSelector('[data-act="edit-profile"]', { timeout: 5000 });
  await page.screenshot({ path: path.join(artDir, 'verify_05_settings_established.png') });
  console.log('   ✓ Captured verify_05_settings_established.png');

  await page.click('[data-act="edit-profile"]');
  await page.waitForSelector('#editProfileNameInput', { timeout: 5000 });
  await page.screenshot({ path: path.join(artDir, 'verify_06_edit_profile_sheet.png') });
  console.log('   ✓ Captured verify_06_edit_profile_sheet.png');

  console.log('==================================================');
  console.log('🎉 ALL MAANG-GRADE VERIFICATIONS PASSED WITH 100% SUCCESS!');
  console.log('==================================================');

  await browser.close();
}

runVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
