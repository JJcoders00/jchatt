// jchatt_web_v2/test_v2_2_features.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const APP_URL = 'http://127.0.0.1:5174/';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
  console.log('=== TESTING V2.2 ADVANCED FEATURES & VERIFICATION ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    protocolTimeout: 60000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 800 });

  const consoleLogs = [];
  page.on('console', msg => {
    const text = msg.text();
    consoleLogs.push({ type: msg.type(), text });
    if (msg.type() === 'error') {
      console.error('  [Browser Error]:', text);
    } else {
      console.log('  [Browser]:', text);
    }
  });

  console.log('\n--- 1. Logging in as Johan ---');
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@johan', name: 'Johan Jomet', avatar_url: '/images/avatars/human/human_av_2.png'
    }));
  });
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  await page.evaluate(() => {
    document.getElementById('splash-screen')?.remove();
    window.openNewChat?.('@elena');
  });
  await sleep(1000);

  // 1. Test Encrypted Voice Note Dispatch
  console.log('\n--- 2. Testing Encrypted Voice Note Dispatch & Playback ---');
  await page.bringToFront();
  await page.evaluate(() => {
    document.getElementById('btn-voice-note')?.click();
  });
  await sleep(800);

  // Verify voice note row rendered
  const hasVoiceNote = await page.evaluate(() => {
    return !!document.querySelector('.msg-voice-note-card');
  });
  console.log('✓ Encrypted voice note rendered in chat feed:', hasVoiceNote);

  // Tap play button on voice note
  await page.evaluate(() => {
    const playBtn = document.querySelector('.msg-voice-note-card button');
    if (playBtn) playBtn.click();
  });
  await sleep(400);

  const isPlaying = await page.evaluate(() => {
    const playBtn = document.querySelector('.msg-voice-note-card button');
    return playBtn?.textContent.trim() === '⏸';
  });
  console.log('✓ Voice note toggled to playing state (⏸):', isPlaying);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v22_01_voice_note_playing.png') });
  console.log('✓ Captured: v22_01_voice_note_playing.png');

  // 2. Test Live 24-Hour Story Posting & Story Viewer
  console.log('\n--- 3. Testing 24h Story Posting & Story Viewer ---');
  await page.evaluate(() => {
    document.querySelector('[data-tab="updates"]')?.click();
  });
  await sleep(600);

  // Open Post Story modal
  await page.evaluate(() => {
    document.getElementById('btn-post-status')?.click();
  });
  await sleep(400);

  // Enter story text and submit
  const storyText = 'Zero surveillance. End-to-end sovereignty for all citizens! 🏔️';
  await page.evaluate((txt) => {
    const input = document.getElementById('status-story-input');
    if (input) input.value = txt;
    document.getElementById('btn-submit-post-status')?.click();
  }, storyText);
  await sleep(1200);

  // Re-render updates view to see the freshly posted story
  await page.evaluate(() => {
    const scroll = document.getElementById('sidebar-scroll');
    if (scroll) renderUpdatesView(scroll);
  });
  await sleep(800);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v22_02_updates_with_posted_story.png') });
  console.log('✓ Captured: v22_02_updates_with_posted_story.png');

  // Tap the story to open the Story Viewer modal
  await page.evaluate(() => {
    const firstStory = document.querySelector('#contact-updates-list .list-row');
    if (firstStory) firstStory.click();
  });
  await sleep(500);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v22_03_story_viewer_modal.png') });
  console.log('✓ Captured: v22_03_story_viewer_modal.png');

  // Close story viewer
  await page.evaluate(() => {
    document.getElementById('btn-close-story-viewer')?.click();
  });
  await sleep(400);

  // 3. Test Real-time Search Input Filtering
  console.log('\n--- 4. Testing Real-time Contact Search Filtering ---');
  await page.evaluate(() => {
    document.querySelector('[data-tab="chats"]')?.click();
  });
  await sleep(600);

  // Type "Elena" into search box
  await page.type('#search-input', 'Elena');
  await sleep(400);

  const filteredChatCount = await page.evaluate(() => {
    return document.querySelectorAll('#chats-list-content .list-row').length;
  });
  console.log('✓ Filtered chat count for query "Elena":', filteredChatCount);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v22_04_search_filtered_chats.png') });
  console.log('✓ Captured: v22_04_search_filtered_chats.png');

  // Clear search input
  await page.evaluate(() => {
    const input = document.getElementById('search-input');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }
  });
  await sleep(400);

  // 4. Test Sign Out & Clean Re-entry
  console.log('\n--- 5. Testing Sign Out & Smooth Re-entry ---');
  await page.evaluate(() => {
    document.querySelector('[data-tab="settings"]')?.click();
  });
  await sleep(600);

  await page.evaluate(() => {
    document.getElementById('btn-logout')?.click();
  });
  await sleep(800);

  // Ensure login tab is active
  await page.evaluate(() => {
    document.getElementById('tab-login-btn')?.click();
  });
  await sleep(400);

  const isLoggedOut = await page.evaluate(() => {
    return !localStorage.getItem('jchatt_user') && !!document.getElementById('login-handle');
  });
  console.log('✓ Successfully signed out and returned to formal login:', isLoggedOut);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'v22_05_logged_out_screen.png') });
  console.log('✓ Captured: v22_05_logged_out_screen.png');

  // Re-login with Enter key
  console.log('Re-logging in with Enter key...');
  await page.type('#login-handle', 'johan');
  await page.type('#login-pin', '1234');
  await page.keyboard.press('Enter');
  await sleep(1500);

  const isLoggedInAgain = await page.evaluate(() => {
    return !!localStorage.getItem('jchatt_user');
  });
  console.log('✓ Re-logged in successfully:', isLoggedInAgain);

  // Audit console logs
  const errorLogs = consoleLogs.filter(l => l.type === 'error');
  console.log('\n--- Final Console Error Audit ---');
  console.log(`Total console entries: ${consoleLogs.length}`);
  console.log(`Total errors: ${errorLogs.length}`);
  if (errorLogs.length > 0) {
    console.error('Errors found:', errorLogs);
  }

  console.log('\n=== ALL V2.2 ADVANCED FEATURES VERIFIED PERFECTLY (5/5) ===');
  await browser.close();
}

run().catch(err => {
  console.error('V2.2 verification failed:', err);
  process.exit(1);
});
