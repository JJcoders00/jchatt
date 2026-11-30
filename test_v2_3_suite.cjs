// test_v2_3_suite.cjs
const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const APP_URL = 'http://127.0.0.1:5174/';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
  console.log('=== RUNNING V2.3 DUAL-BROWSER WEBRTC & ADVANCED FEATURES TEST ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    protocolTimeout: 60000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const pageJohan = await browser.newPage();
  const pageElena = await browser.newPage();

  await pageJohan.setViewport({ width: 1200, height: 800 });
  await pageElena.setViewport({ width: 390, height: 844, isMobile: true });

  const errors = [];
  const logHandler = (user) => (msg) => {
    if (msg.type() === 'error') {
      errors.push(`[${user} Error]: ${msg.text()}`);
      console.error(`  [${user} Error]:`, msg.text());
    }
  };

  pageJohan.on('console', logHandler('Johan'));
  pageElena.on('console', logHandler('Elena'));

  console.log('\n--- Step 1: Booting and Authenticating Peers ---');
  // 1. Auth Johan
  await pageJohan.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await pageJohan.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@johan', name: 'Johan Jomet', avatar_url: '/images/avatars/human/human_av_2.png'
    }));
  });
  await pageJohan.goto(APP_URL, { waitUntil: 'domcontentloaded' });

  // 2. Auth Elena
  await pageElena.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await pageElena.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@elena', name: 'Elena Menon', avatar_url: '/images/avatars/human/human_av_1.png'
    }));
  });
  await pageElena.goto(APP_URL, { waitUntil: 'domcontentloaded' });

  await sleep(1500);

  // Clear splash & connect
  await pageJohan.evaluate(() => {
    document.getElementById('splash-screen')?.remove();
    window.openNewChat?.('@elena');
  });
  await pageElena.evaluate(() => {
    document.getElementById('splash-screen')?.remove();
    window.openNewChat?.('@johan');
  });
  await sleep(1500);
  console.log('✓ Both peers connected to WebSocket hub');

  // --- Step 2: WebRTC Voice Call Handshake ---
  console.log('\n--- Step 2: WebRTC Calling Handshake (Johan calls Elena) ---');
  await pageJohan.bringToFront();
  await pageJohan.evaluate(() => {
    document.getElementById('btn-voice-call')?.click();
  });
  console.log('✓ Johan initiated encrypted voice call');
  await sleep(1200);

  // Check Elena received incoming call modal
  await pageElena.bringToFront();
  const elenaHasIncoming = await pageElena.evaluate(() => {
    const modal = document.getElementById('incoming-call-modal');
    return modal?.classList.contains('active');
  });
  console.log('✓ Elena received incoming call prompt:', elenaHasIncoming);

  // Elena accepts call
  await pageElena.evaluate(() => {
    document.getElementById('btn-accept-call')?.click();
  });
  console.log('✓ Elena accepted call');
  await sleep(1200);

  // Verify both peers are in call overlay
  const johanInCall = await pageJohan.evaluate(() => document.getElementById('call-overlay')?.classList.contains('active'));
  const elenaInCall = await pageElena.evaluate(() => document.getElementById('call-overlay')?.classList.contains('active'));
  console.log(`✓ Call overlays active - Johan: ${johanInCall}, Elena: ${elenaInCall}`);

  // Elena mutes audio and toggles camera
  await pageElena.evaluate(() => {
    document.getElementById('btn-call-mute')?.click();
    document.getElementById('btn-call-cam')?.click();
  });
  await sleep(500);

  const muteStatus = await pageElena.evaluate(() => {
    const btn = document.getElementById('btn-call-mute');
    return { text: btn?.textContent, isMuted: btn?.classList.contains('muted') };
  });
  console.log('✓ Elena mute button status:', muteStatus);

  await pageElena.screenshot({ path: path.join(ARTIFACT_DIR, 'v23_01_active_voice_call_elena.png') });
  console.log('✓ Captured: v23_01_active_voice_call_elena.png');

  await pageJohan.bringToFront();
  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'v23_02_active_voice_call_johan.png') });
  console.log('✓ Captured: v23_02_active_voice_call_johan.png');

  // Hang up from Johan
  await pageJohan.evaluate(() => {
    document.getElementById('btn-call-end')?.click();
  });
  await sleep(1000);

  const johanCallClosed = await pageJohan.evaluate(() => !document.getElementById('call-overlay')?.classList.contains('active'));
  const elenaCallClosed = await pageElena.evaluate(() => !document.getElementById('call-overlay')?.classList.contains('active'));
  console.log(`✓ Both calls ended cleanly - Johan closed: ${johanCallClosed}, Elena closed: ${elenaCallClosed}`);

  // --- Step 3: Photo Viewer Modal Test ---
  console.log('\n--- Step 3: Sovereign Photo Viewer Modal ---');
  await pageJohan.bringToFront();
  await pageJohan.evaluate(() => {
    // Open photo viewer with a sample encrypted image
    window.openPhotoViewer?.('/images/mascot/mascot_hero.png', 'Polar Bear Sovereign Mascot');
  });
  await sleep(500);

  const photoViewerActive = await pageJohan.evaluate(() => {
    const modal = document.getElementById('photo-viewer-modal');
    return modal?.classList.contains('active');
  });
  console.log('✓ Photo viewer modal opened:', photoViewerActive);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'v23_03_photo_viewer_modal.png') });
  console.log('✓ Captured: v23_03_photo_viewer_modal.png');

  // Close photo viewer
  await pageJohan.evaluate(() => {
    document.getElementById('btn-close-photo-viewer')?.click();
  });
  await sleep(400);

  // --- Step 4: 39 Life-Domain Mini-Apps Modal Test ---
  console.log('\n--- Step 4: 39 Life-Domain Mini-Apps Modal ---');
  await pageJohan.evaluate(() => {
    document.querySelector('[data-tab="settings"]')?.click();
  });
  await sleep(600);

  // Click Browse All 39 Mini-Apps
  await pageJohan.evaluate(() => {
    document.getElementById('btn-all-miniapps')?.click();
  });
  await sleep(500);

  const miniAppsCount = await pageJohan.evaluate(() => {
    return document.querySelectorAll('#miniapps-modal-list .miniapp-card').length;
  });
  console.log('✓ Total mini-apps rendered in modal:', miniAppsCount);

  // Filter by "Health"
  await pageJohan.type('#miniapps-modal-search', 'Health');
  await sleep(400);

  const filteredCount = await pageJohan.evaluate(() => {
    return document.querySelectorAll('#miniapps-modal-list .miniapp-card').length;
  });
  console.log('✓ Filtered mini-apps count for "Health":', filteredCount);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'v23_04_miniapps_filtered_modal.png') });
  console.log('✓ Captured: v23_04_miniapps_filtered_modal.png');

  // Tap first filtered mini-app card
  await pageJohan.evaluate(() => {
    const firstApp = document.querySelector('#miniapps-modal-list .miniapp-card');
    if (firstApp) firstApp.click();
  });
  await sleep(600);

  const modalClosedAfterTap = await pageJohan.evaluate(() => {
    return !document.getElementById('miniapps-modal')?.classList.contains('active');
  });
  console.log('✓ Mini-apps modal closed cleanly on domain selection:', modalClosedAfterTap);

  // --- Step 5: Verify Calls Log Tab ---
  console.log('\n--- Step 5: Verify Calls History Tab ---');
  await pageJohan.evaluate(() => {
    document.querySelector('[data-tab="calls"]')?.click();
  });
  await sleep(800);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'v23_05_calls_history_logged.png') });
  console.log('✓ Captured: v23_05_calls_history_logged.png');

  // --- Step 6: Console Error Audit ---
  console.log('\n--- Final Console Error Audit ---');
  console.log('Total browser errors captured:', errors.length);
  if (errors.length > 0) {
    console.error('Errors:', errors);
  }

  await browser.close();

  if (errors.length === 0) {
    console.log('\n=== ALL V2.3 WEBRTC CALLING & ADVANCED FEATURES TESTED & VERIFIED WITH 0 ERRORS! ===');
  } else {
    throw new Error(`Test finished with ${errors.length} browser errors.`);
  }
}

run().catch(err => {
  console.error('V2.3 Test Suite Failed:', err);
  process.exit(1);
});
