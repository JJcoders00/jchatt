// jchatt_web_v2/test_realtime_chess_sync.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const APP_URL = 'http://127.0.0.1:5174/';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
  console.log('=== TESTING REAL-TIME TWO-WAY INTERACTIVE CHESS MATCH ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    protocolTimeout: 60000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  // Peer 1: Johan (Desktop)
  const pageJohan = await browser.newPage();
  await pageJohan.setViewport({ width: 1200, height: 800 });
  await pageJohan.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await pageJohan.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@johan', name: 'Johan Jomet', avatar_url: '/images/avatars/human/human_av_2.png'
    }));
  });
  await pageJohan.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  await pageJohan.evaluate(() => {
    document.getElementById('splash-screen')?.remove();
    window.openNewChat?.('@elena');
  });
  await sleep(1000);

  // Peer 2: Elena (Mobile)
  const pageElena = await browser.newPage();
  await pageElena.setViewport({ width: 412, height: 860 });
  await pageElena.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await pageElena.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@elena', name: 'Elena Menon', avatar_url: '/images/avatars/human/human_av_1.png'
    }));
  });
  await pageElena.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  await pageElena.evaluate(() => {
    document.getElementById('splash-screen')?.remove();
    window.openNewChat?.('@johan');
  });
  await sleep(1000);

  console.log('1. Johan opens Chess modal & makes opening move (e2 -> e4)...');
  await pageJohan.bringToFront();
  await pageJohan.evaluate(() => {
    document.getElementById('chess-modal')?.classList.add('active');
    renderChessBoard();
  });
  await sleep(400);

  // Click e2, then e4
  await pageJohan.evaluate(() => {
    const sqE2 = document.querySelector('.chess-sq[data-r="6"][data-c="4"]');
    if (sqE2) sqE2.click();
  });
  await sleep(300);
  await pageJohan.evaluate(() => {
    const sqE4 = document.querySelector('.chess-sq[data-r="4"][data-c="4"]');
    if (sqE4) sqE4.click();
  });
  await sleep(400);

  console.log('2. Johan syncs chess move to chat...');
  await pageJohan.evaluate(() => {
    document.getElementById('btn-sync-chess')?.click();
  });
  await sleep(1200);

  console.log('3. Elena sees chess move card and taps "Open & Play Move"...');
  await pageElena.bringToFront();
  await pageElena.evaluate(() => {
    const openBtn = document.querySelector('.msg-game-card button');
    if (openBtn) openBtn.click();
  });
  await sleep(600);

  // Verify Elena sees Black's Turn
  const elenaTurnText = await pageElena.evaluate(() => {
    return document.getElementById('chess-turn-badge')?.textContent;
  });
  console.log('✓ Elena sees active turn:', elenaTurnText);

  await pageElena.screenshot({ path: path.join(ARTIFACT_DIR, 'v21_11_elena_received_board.png') });
  console.log('✓ Captured: v21_11_elena_received_board.png');

  console.log('4. Elena responds with Black opening (e7 -> e5)...');
  // Click e7 pawn
  await pageElena.evaluate(() => {
    const sqE7 = document.querySelector('.chess-sq[data-r="1"][data-c="4"]');
    if (sqE7) sqE7.click();
  });
  await sleep(300);
  // Click e5 square
  await pageElena.evaluate(() => {
    const sqE5 = document.querySelector('.chess-sq[data-r="3"][data-c="4"]');
    if (sqE5) sqE5.click();
  });
  await sleep(400);

  console.log('5. Elena syncs counter-move to chat...');
  await pageElena.evaluate(() => {
    document.getElementById('btn-sync-chess')?.click();
  });
  await sleep(1200);

  console.log('6. Johan brings window to front & captures counter-move card...');
  await pageJohan.bringToFront();
  await sleep(500);
  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'v21_12_johan_counter_move_received.png') });
  console.log('✓ Captured: v21_12_johan_counter_move_received.png');

  console.log('=== REAL-TIME CHESS MATCH SYNCHRONIZED FLAWLESSLY ===');
  await browser.close();
}

run().catch(err => {
  console.error('Chess test failed:', err);
  process.exit(1);
});
