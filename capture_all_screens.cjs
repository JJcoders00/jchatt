const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const http = require('http');
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'jchatt_web_v2', 'dist');

function getMime(file) {
  const ext = path.extname(file).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8';
    case '.css': return 'text/css';
    case '.js': return 'application/javascript';
    case '.png': return 'image/png';
    case '.svg': return 'image/svg+xml';
    case '.json': return 'application/json';
    default: return 'application/octet-stream';
  }
}

const server = http.createServer((req, res) => {
  let reqUrl = req.url.split('?')[0];
  if (reqUrl === '/' || reqUrl === '/web') reqUrl = '/web.html';

  const filePath = path.join(distDir, reqUrl);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': getMime(filePath) });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(path.join(distDir, 'web.html')).pipe(res);
  }
});

const PORT = 8094;
server.listen(PORT, async () => {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true });

    await page.goto(`http://localhost:${PORT}/web`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));

    const screens = [
      'welcome-1', 'welcome-2', 'welcome-3', 
      'create-id', 'secure-device', 'choose-avatar',
      'chats', 'settings', 'lockscreen', 'disguise-calc'
    ];

    for (let i = 0; i < screens.length; i++) {
      const scr = screens[i];
      await page.evaluate((s) => {
        if (typeof window.go === 'function') {
          window.go(s);
        }
      }, scr);
      await new Promise(r => setTimeout(r, 600));

      const screenshotName = `screenshots/screen_${String(i+1).padStart(2, '0')}_${scr}.png`;
      await page.screenshot({ path: screenshotName });
      console.log(`Saved: ${screenshotName}`);
    }

  } catch (err) {
    console.error(err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});
