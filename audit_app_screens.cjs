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

const PORT = 8093;
server.listen(PORT, async () => {
  console.log(`Auditing JChatt App Screens at http://localhost:${PORT}/web`);
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    // Simulate standard Android phone viewport (Google Pixel 7 / Fire Tablet: 412x915)
    await page.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true });

    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(`http://localhost:${PORT}/web`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1200));

    // Clear any existing localStorage so we test from a fresh first-time install perspective
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      location.reload();
    });
    await new Promise(r => setTimeout(r, 1200));

    // 1. Initial Screen
    await page.screenshot({ path: 'screenshots/amazon_audit_01_init.png' });
    console.log('Captured: amazon_audit_01_init.png');

    // Check what route is currently active
    const activeRoute = await page.evaluate(() => {
      return (window.JCS && window.JCS.LV) ? window.JCS.LV.route : 'unknown';
    });
    console.log('Active route on fresh boot:', activeRoute);

    // Let's inspect all available routes in the app engine
    const availableScreens = await page.evaluate(() => {
      if (window.JCS && window.JCS.SCREENS) {
        return Object.keys(window.JCS.SCREENS);
      }
      return [];
    });
    console.log('Registered Screens count:', availableScreens.length);
    console.log('Registered Screens:', availableScreens.slice(0, 20));

    // Render key screens directly to capture pixel-perfect screenshots and audit layout
    const screensToAudit = [
      'welcome-1', 'welcome-2', 'welcome-3', 
      'create-id', 'secure-device', 'choose-avatar',
      'chats', 'settings', 'lockscreen', 'disguise-calc'
    ];

    for (let i = 0; i < screensToAudit.length; i++) {
      const scr = screensToAudit[i];
      await page.evaluate((s) => {
        if (window.JCS && window.JCS.LV && typeof window.JCS.go === 'function') {
          window.JCS.go(s);
        }
      }, scr);
      await new Promise(r => setTimeout(r, 400));

      const screenshotName = `screenshots/amazon_audit_${String(i+2).padStart(2, '0')}_${scr}.png`;
      await page.screenshot({ path: screenshotName });
      console.log(`Captured: ${screenshotName}`);
    }

    // Inspect layout issues: check for any element overflowing the viewport width (causes horizontal wobble)
    const overflowElements = await page.evaluate(() => {
      const docWidth = document.documentElement.clientWidth;
      const overflowing = [];
      document.querySelectorAll('*').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.right > docWidth + 2 && rect.width > 0) {
          overflowing.push({
            tag: el.tagName,
            id: el.id,
            className: el.className,
            rectRight: Math.round(rect.right),
            docWidth
          });
        }
      });
      return overflowing.slice(0, 10);
    });

    console.log('\nOverflow Elements (Horizontal scroll bugs):', overflowElements.length);
    if (overflowElements.length > 0) {
      console.log(overflowElements);
    }

    console.log('\nConsole/Page Errors:', errors);

  } catch (err) {
    console.error('Audit failed:', err);
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(0);
  }
});
