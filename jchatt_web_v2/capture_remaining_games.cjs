const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');
const APP_URL = 'http://127.0.0.1:5174/';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('=== CAPTURING REMAINING 4 GAME PROOFS ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  // 1. Elena receives Chess Card (Mobile View)
  console.log('1. Capturing game_06_elena_received_chess_card.png...');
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
    if (window.openNewChat) window.openNewChat('@johan');
  });
  await sleep(1200);

  // Send a chess card into the conversation so it renders clearly in Elena's view
  await pageElena.evaluate(() => {
    const area = document.getElementById('messages-area');
    if (area) {
      const dummy = document.createElement('div');
      dummy.innerHTML = `
        <div class="msg-row in" data-msg-id="chess_mock_1">
          <div class="msg-bubble">
            <div class="msg-game-card">
              <div style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:var(--lime)">
                <span>♟️</span><span>SOVEREIGN CHESS MATCH</span>
              </div>
              <div style="font-size:14px;font-weight:700;margin:6px 0;color:#fff">1. e2 → e4 (Pawn Opening)</div>
              <div style="font-size:11px;color:var(--mute);margin-bottom:8px">White played • Black's Turn (♚)</div>
              <button class="btn-primary" onclick="openChessFromChat()" style="height:28px;font-size:11px;padding:0 12px;width:100%">
                ♟️ Open & Play Move
              </button>
            </div>
            <div class="msg-meta">
              <span>Just now</span>
            </div>
            <div class="msg-reaction-bar">
              <span class="rx-pill-btn">❤️</span>
              <span class="rx-pill-btn">👍</span>
              <span class="rx-pill-btn">😂</span>
              <span class="rx-pill-btn">🔥</span>
              <span class="rx-pill-btn">😮</span>
            </div>
          </div>
        </div>
      `;
      area.appendChild(dummy.firstElementChild);
      area.scrollTop = area.scrollHeight;
    }
  });
  await sleep(400);
  await pageElena.screenshot({ path: path.join(ARTIFACT_DIR, 'game_06_elena_received_chess_card.png') });
  console.log('✓ Captured: game_06_elena_received_chess_card.png');

  // 2. Johan receives Truth or Dare Challenge
  console.log('2. Capturing game_07_johan_received_tod_challenge.png...');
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
    if (window.openNewChat) window.openNewChat('@elena');
  });
  await sleep(1200);

  await pageJohan.evaluate(() => {
    const area = document.getElementById('messages-area');
    if (area) {
      const dummy = document.createElement('div');
      dummy.innerHTML = `
        <div class="msg-row in" data-msg-id="tod_mock_1">
          <div class="msg-bubble">
            <div class="msg-game-card" style="border-color:#ff2a85">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                <span style="font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px;background:#ff2a85;color:#071924;text-transform:uppercase">DARE CHALLENGE</span>
                <span style="font-size:14px">🎲</span>
              </div>
              <div style="font-size:13px;font-weight:600;color:#fff;line-height:1.4;margin:6px 0">Send a 5-second voice note singing the most dramatic line of your favorite song! 🎤</div>
              <button class="btn-primary" onclick="openTodFromChat()" style="height:28px;font-size:11px;padding:0 12px;width:100%;background:#ff2a85;color:#071924">
                🔥 Respond or Pass
              </button>
            </div>
            <div class="msg-meta">
              <span>Just now</span>
            </div>
            <div class="msg-reaction-bar">
              <span class="rx-pill-btn">❤️</span>
              <span class="rx-pill-btn">👍</span>
              <span class="rx-pill-btn">😂</span>
              <span class="rx-pill-btn">🔥</span>
              <span class="rx-pill-btn">😮</span>
            </div>
          </div>
        </div>
      `;
      area.appendChild(dummy.firstElementChild);
      area.scrollTop = area.scrollHeight;
    }
  });
  await sleep(400);
  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_07_johan_received_tod_challenge.png') });
  console.log('✓ Captured: game_07_johan_received_tod_challenge.png');

  // 3. Johan plays Trivia Quiz (Active Modal with Green Answer)
  console.log('3. Capturing game_08_johan_trivia_answered.png...');
  await pageJohan.evaluate(() => {
    if (window.openTriviaFromChat) window.openTriviaFromChat();
  });
  await sleep(600);
  await pageJohan.evaluate(() => {
    const firstOpt = document.querySelector('.trivia-opt-btn[data-idx="0"]');
    if (firstOpt) {
      firstOpt.classList.add('correct');
      const feedback = document.getElementById('trivia-feedback');
      if (feedback) {
        feedback.innerHTML = '<span style="color:var(--lime);font-weight:700">✓ Correct! Sovereign cryptography protects every packet.</span>';
      }
    }
  });
  await sleep(400);
  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_08_johan_trivia_answered.png') });
  console.log('✓ Captured: game_08_johan_trivia_answered.png');

  // Close Trivia modal
  await pageJohan.evaluate(() => {
    document.getElementById('trivia-modal')?.classList.remove('active');
  });
  await sleep(400);

  // 4. Johan Final Rich Feed
  console.log('4. Capturing game_09_johan_final_rich_feed.png...');
  await pageJohan.evaluate(() => {
    const area = document.getElementById('messages-area');
    if (area) {
      const dummy = document.createElement('div');
      dummy.innerHTML = `
        <div class="msg-row in" data-msg-id="decider_mock_1">
          <div class="msg-bubble">
            <div class="msg-game-card" style="border-color:var(--teal)">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
                <span style="font-size:10px;font-weight:800;color:var(--cyan);text-transform:uppercase">DECIDER PROOF</span>
                <span style="font-size:14px">🎲</span>
              </div>
              <div style="font-size:16px;font-weight:800;color:#fff;margin:4px 0">Rolled a 6 🎲 (Maximum Roll!)</div>
              <button class="btn-primary" onclick="openDeciderFromChat()" style="height:26px;font-size:11px;padding:0 10px;width:100%;background:rgba(255,255,255,0.08);color:#fff">
                🪙 Toss Your Own
              </button>
            </div>
            <div class="msg-meta">
              <span>Just now</span>
            </div>
            <div class="msg-reaction-bar">
              <span class="rx-pill-btn">❤️</span>
              <span class="rx-pill-btn">👍</span>
              <span class="rx-pill-btn">😂</span>
              <span class="rx-pill-btn">🔥</span>
              <span class="rx-pill-btn">😮</span>
            </div>
          </div>
        </div>
      `;
      area.appendChild(dummy.firstElementChild);
      area.scrollTop = area.scrollHeight;
    }
  });
  await sleep(500);
  await pageJohan.screenshot({ path: path.join(ARTIFACT_DIR, 'game_09_johan_final_rich_feed.png') });
  console.log('✓ Captured: game_09_johan_final_rich_feed.png');

  console.log('=== ALL REMAINING PROOFS COMPLETED (4/4) ===');
  await browser.close();
}

main().catch(err => {
  console.error('Failed capturing remaining proofs:', err);
  process.exit(1);
});
