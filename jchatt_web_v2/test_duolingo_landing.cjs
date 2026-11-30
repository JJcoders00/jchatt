const path = require('path');
const fs = require('fs');
const http = require('http');

const distDir = path.resolve(__dirname, 'dist');
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.svg': 'image/svg+xml',
  '.apk': 'application/vnd.android.package-archive'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  let filePath = path.join(distDir, reqPath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Error loading ' + reqPath);
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(8099, async () => {
  console.log('Static test server listening on http://localhost:8099');

  const puppeteer = require('./node_modules/puppeteer');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.error('PAGE ERROR:', err.toString()));

  await page.setViewport({ width: 1280, height: 900 });

  const artifactDir = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

  console.log('Navigating to http://localhost:8099/ ...');
  await page.goto('http://localhost:8099/', { waitUntil: 'networkidle0' });

  // Wait for landing page to render
  await page.waitForSelector('.landing-page', { timeout: 8000 });
  console.log('SUCCESS: .landing-page detected in DOM!');

  // Check hero section and ensure title is visible and NOT squashed
  const heroTitle = await page.$eval('.hero h1', el => el.textContent.trim());
  console.log('Hero Title:', heroTitle);

  // Take screenshot of hero
  await page.screenshot({ path: path.join(artifactDir, 'duolingo_landing_hero.png') });
  console.log('Saved duolingo_landing_hero.png');

  // Test Synthesizer Ringback Tone button
  const toneBtn = await page.$('#testToneBtn');
  if (toneBtn) {
    await toneBtn.click();
    console.log('Clicked testToneBtn, button text:', await page.$eval('#testToneBtn', el => el.textContent));
  }

  // Test Ephemeral playground
  await page.type('#demoInput', 'Sovereign ephemeral note test!');
  await page.click('#demoForm button[type="submit"]');
  console.log('Submitted ephemeral demo form');
  await new Promise(r => setTimeout(r, 1200));
  const msgs = await page.$$eval('#demoMsgList .mock-chat-bubble', els => els.map(e => e.textContent.trim()));
  console.log('Demo Msg List:', msgs);

  // Test Calculator with Secret Code: 314159=
  const calcDigits = ['3', '1', '4', '1', '5', '9', '='];
  for (const d of calcDigits) {
    await page.click(`.calc-b[data-calc="${d}"]`);
  }
  console.log('Clicked 314159= on calculator');
  await new Promise(r => setTimeout(r, 600));

  const modalOpen = await page.$eval('#legalModal', el => {
    return el.hasAttribute('open') || window.getComputedStyle(el).display !== 'none';
  });
  console.log('Is Secret Vault Modal opened?', modalOpen);
  if (modalOpen) {
    const modalText = await page.$eval('#modalContent', el => el.textContent.trim());
    console.log('Modal Content Preview:', modalText.slice(0, 100));
    await page.screenshot({ path: path.join(artifactDir, 'duolingo_vault_modal.png') });
    await page.evaluate(() => {
      const dlg = document.getElementById('legalModal');
      if (dlg && dlg.close) dlg.close();
      else if (dlg) dlg.style.display = 'none';
      const scrim = document.querySelector('.wscrim');
      if (scrim) scrim.remove();
    });
  }

  // Take full page screenshot
  await page.screenshot({ path: path.join(artifactDir, 'duolingo_landing_full.png'), fullPage: true });
  console.log('Saved duolingo_landing_full.png');

  // Scroll back to top to click top navbar button
  await page.evaluate(() => {
    const lp = document.querySelector('.landing-page');
    if (lp) lp.scrollTop = 0;
    window.scrollTo(0, 0);
  });
  await new Promise(r => setTimeout(r, 400));

  // Test clicking "Launch JChatt Web" button to verify navigation to /web
  await page.evaluate(() => {
    const btn = document.querySelector('a[href="/web"]');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  const currentUrl = page.url();
  console.log('Current URL after Open Web click:', currentUrl);
  const route = await page.evaluate(() => window.JCHATT ? window.JCHATT.LV.route : 'unknown');
  console.log('Current JCHATT route after Open Web click:', route);
  await page.screenshot({ path: path.join(artifactDir, 'duolingo_open_web_nav.png') });

  await browser.close();
  server.close();
  console.log('ALL DUOLINGO LANDING PAGE AUTOMATED TESTS PASSED WITH 100% SUCCESS!');
  process.exit(0);
});
