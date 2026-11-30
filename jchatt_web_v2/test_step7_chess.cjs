// jchatt_web_v2/test_step7_chess.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973');

async function testChess() {
  console.log('Testing Chess Engine & Screenshot...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 800 });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 1000));
  await page.evaluate(() => document.getElementById('splash-screen')?.remove());

  // Login Johan
  console.log('Logging in...');
  await page.evaluate(() => {
    localStorage.setItem('jchatt_user', JSON.stringify({
      id: '@johan',
      name: 'Johan Jomet',
      avatar_url: '/images/avatars/human/human_av_2.png'
    }));
    location.reload();
  });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => document.getElementById('splash-screen')?.remove());

  // Open chat with Elena
  console.log('Opening chat...');
  await page.evaluate(() => window.openNewChat?.('@elena'));
  await new Promise(r => setTimeout(r, 1000));

  // Open chess modal
  console.log('Opening chess modal...');
  await page.evaluate(() => {
    document.getElementById('chess-modal')?.classList.add('active');
    renderChessBoard();
  });
  await new Promise(r => setTimeout(r, 500));

  console.log('Clicking e2 pawn...');
  await page.evaluate(() => {
    const sqE2 = document.querySelector('.chess-sq[data-r="6"][data-c="4"]');
    if (sqE2) sqE2.click();
  });
  await new Promise(r => setTimeout(r, 300));

  console.log('Clicking e4 square...');
  await page.evaluate(() => {
    const sqE4 = document.querySelector('.chess-sq[data-r="4"][data-c="4"]');
    if (sqE4) sqE4.click();
  });
  await new Promise(r => setTimeout(r, 400));

  console.log('Taking screenshot of chess board...');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'game_05_johan_chess_board.png') });
  console.log('✓ Chess screenshot saved!');

  await browser.close();
}

testChess().catch(err => {
  console.error('Chess test failed:', err);
  process.exit(1);
});
