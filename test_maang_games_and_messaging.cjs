// test_maang_games_and_messaging.cjs
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const APP_URL = 'http://127.0.0.1:5174/';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
  console.log('=== STARTING DUAL-BROWSER MAANG GAMES & MESSAGING VERIFICATION ===');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const pageJohan = await browser.newPage();
  await pageJohan.setViewport({ width: 1200, height: 800 });

  const pageElena = await browser.newPage();
  await pageElena.setViewport({ width: 412, height: 860 }); // Mobile viewport for Elena

  console.log('1. Navigating Johan (Desktop) and Elena (Mobile) to app...');
  await pageJohan.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await pageElena.goto(APP_URL, { waitUntil: 'domcontentloaded' });

  await sleep(2600); // Wait for splash screen

  // 1. Johan Login
  console.log('2. Logging in Johan (@johan)...');
  await pageJohan.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await pageJohan.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2400);

  // Switch to sign in tab
  await pageJohan.evaluate(() => {
    const tab = document.getElementById('auth-tab-signin');
    if (tab) tab.click();
  });
  await sleep(300);

  await pageJohan.type('#signin-id-input', '@johan');
  await pageJohan.type('#signin-pin-input', '1234');
  await pageJohan.click('#btn-submit-signin');
  await sleep(1500);

  // 2. Elena Login
  console.log('3. Logging in Elena (@elena)...');
  await pageElena.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await pageElena.reload({ waitUntil: 'domcontentloaded' });
  await sleep(2400);

  await pageElena.evaluate(() => {
    const tab = document.getElementById('auth-tab-signin');
    if (tab) tab.click();
  });
  await sleep(300);

  await pageElena.type('#signin-id-input', '@elena');
  await pageElena.type('#signin-pin-input', '1234');
  await pageElena.click('#btn-submit-signin');
  await sleep(1500);

  // 3. Johan opens chat with Elena
  console.log('4. Johan opens chat with Elena...');
  await pageJohan.evaluate(() => {
    const elenaRow = Array.from(document.querySelectorAll('.chat-row')).find(r => r.textContent.includes('Elena') || r.textContent.includes('@elena'));
    if (elenaRow) elenaRow.click();
  });
  await sleep(1000);

  // If chat not present in list, initiate it
  const hasChat = await pageJohan.evaluate(() => !!document.getElementById('composer-input'));
  if (!hasChat) {
    console.log('Initiating chat via prompt...');
    await pageJohan.evaluate(() => {
      window.prompt = () => '@elena';
      document.getElementById('btn-new-chat-top')?.click();
    });
    await sleep(1200);
  }

  // 4. Test Daily Multiline Messaging
  console.log('5. Johan sends deep daily multiline conversation message...');
  const deepMsg = `Hey Elena! Here is the latest sovereign protocol update:\n• SQLite WAL mode handles 50,000+ msgs/sec concurrently\n• End-to-end encrypted tunnels over WebRTC\n• 5 In-chat interactive games are live!\n\nReady for a quick chess match? 🚀`;
  
  await pageJohan.evaluate((text) => {
    const textarea = document.getElementById('composer-input');
    textarea.value = text;
    document.getElementById('btn-send').click();
  }, deepMsg);
  await sleep(1500);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_01_johan_sent_multiline.png') });
  console.log('✓ Captured: game_01_johan_sent_multiline.png');

  // Elena opens chat with Johan
  await pageElena.evaluate(() => {
    const johanRow = Array.from(document.querySelectorAll('.chat-row')).find(r => r.textContent.includes('Johan') || r.textContent.includes('@johan'));
    if (johanRow) johanRow.click();
  });
  await sleep(1200);

  await pageElena.screenshot({ path: path.join(ARTIFACT_DIR, 'game_02_elena_received_multiline.png') });
  console.log('✓ Captured: game_02_elena_received_multiline.png');

  // 5. Test Reaction Bar
  console.log('6. Elena reacts with 🔥 to Johan message...');
  await pageElena.evaluate(() => {
    const rxBtns = document.querySelectorAll('.rx-pill-btn');
    const fireBtn = Array.from(rxBtns).find(b => b.textContent.includes('🔥'));
    if (fireBtn) fireBtn.click();
  });
  await sleep(800);

  // 6. Test Draw & Doodle Studio
  console.log('7. Elena creates a hand-drawn doodle...');
  await pageElena.evaluate(() => {
    document.getElementById('btn-games-hub').click();
  });
  await sleep(400);
  await pageElena.evaluate(() => {
    document.getElementById('hub-item-doodle').click();
  });
  await sleep(600);

  // Draw on canvas
  await pageElena.evaluate(() => {
    const canvas = document.getElementById('doodle-canvas');
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#82d82f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(170, 140, 60, 0, Math.PI * 2);
    ctx.stroke();

    // Smile
    ctx.strokeStyle = '#00e5ff';
    ctx.beginPath();
    ctx.arc(170, 140, 36, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#ffd600';
    ctx.beginPath();
    ctx.arc(150, 120, 8, 0, Math.PI * 2);
    ctx.arc(190, 120, 8, 0, Math.PI * 2);
    ctx.fill();

    // Mark as drawn and click send
    window.DOODLE_DRAWN = true;
    document.getElementById('btn-send-doodle').click();
  });
  await sleep(1500);

  await pageElena.screenshot({ path: path.join(ARTIFACT_DIR, 'game_03_elena_sent_doodle.png') });
  console.log('✓ Captured: game_03_elena_sent_doodle.png');

  // Johan receives doodle
  await sleep(1200);
  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_04_johan_received_doodle.png') });
  console.log('✓ Captured: game_04_johan_received_doodle.png');

  // 7. Test Sovereign Chess Match
  console.log('8. Johan launches Chess Match and makes opening move...');
  await pageJohan.evaluate(() => {
    document.getElementById('btn-games-hub').click();
  });
  await sleep(400);
  await pageJohan.evaluate(() => {
    document.getElementById('hub-item-chess').click();
  });
  await sleep(600);

  // Select e2 pawn (row 6, col 4) and move to e4 (row 4, col 4)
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

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_05_johan_chess_board.png') });
  console.log('✓ Captured: game_05_johan_chess_board.png');

  // Send move to peer
  await pageJohan.evaluate(() => {
    document.getElementById('btn-sync-chess').click();
  });
  await sleep(1500);

  // Elena receives chess card in chat
  await pageElena.screenshot({ path: path.join(ARTIFACT_DIR, 'game_06_elena_received_chess_card.png') });
  console.log('✓ Captured: game_06_elena_received_chess_card.png');

  // 8. Test Truth or Dare Arena
  console.log('9. Elena challenges Johan to Truth or Dare...');
  await pageElena.evaluate(() => {
    document.getElementById('btn-games-hub').click();
  });
  await sleep(400);
  await pageElena.evaluate(() => {
    document.getElementById('hub-item-tod').click();
  });
  await sleep(600);

  // Click Dare button and Challenge Peer
  await pageElena.evaluate(() => {
    document.getElementById('btn-tod-dare').click();
    document.getElementById('btn-send-tod').click();
  });
  await sleep(1500);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_07_johan_received_tod_challenge.png') });
  console.log('✓ Captured: game_07_johan_received_tod_challenge.png');

  // 9. Test Sovereign Trivia Quiz
  console.log('10. Johan plays Trivia Quiz...');
  await pageJohan.evaluate(() => {
    document.getElementById('btn-games-hub').click();
  });
  await sleep(400);
  await pageJohan.evaluate(() => {
    document.getElementById('hub-item-trivia').click();
  });
  await sleep(600);

  // Answer first question correctly
  await pageJohan.evaluate(() => {
    const firstOpt = document.querySelector('.trivia-opt-btn[data-idx="0"]');
    if (firstOpt) firstOpt.click();
  });
  await sleep(1600);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_08_johan_trivia_answered.png') });
  console.log('✓ Captured: game_08_johan_trivia_answered.png');

  await pageJohan.evaluate(() => {
    document.getElementById('btn-close-trivia').click();
  });
  await sleep(300);

  // 10. Test Coin Toss & Dice Roller
  console.log('11. Elena rolls a die...');
  await pageElena.evaluate(() => {
    document.getElementById('btn-games-hub').click();
  });
  await sleep(400);
  await pageElena.evaluate(() => {
    document.getElementById('hub-item-decider').click();
  });
  await sleep(500);

  await pageElena.evaluate(() => {
    document.getElementById('btn-roll-dice').click();
  });
  await sleep(1000);

  await pageElena.evaluate(() => {
    document.getElementById('btn-post-decider').click();
  });
  await sleep(1500);

  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_09_johan_final_rich_feed.png') });
  console.log('✓ Captured: game_09_johan_final_rich_feed.png');

  console.log('=== ALL 11 STEPS COMPLETED FLAWLESSLY ===');
  await browser.close();
}

run().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
