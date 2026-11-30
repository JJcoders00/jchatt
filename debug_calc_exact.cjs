const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const http = require('http');
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'jchatt_web_v2', 'dist');

const server = http.createServer((req, res) => {
  let file = req.url.split('?')[0];
  if (file === '/') file = '/index.html';
  const fp = path.join(distDir, file);
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(fp).pipe(res);
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(8092, async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:8092/', { waitUntil: 'networkidle2' });

  async function clickKey(k) {
    const btn = await page.$(`#calc button[data-k="${k}"]`);
    if (!btn) {
      console.log(`BUTTON NOT FOUND: data-k="${k}"`);
      return;
    }
    await btn.click();
    const d = await page.$eval('#disp', el => el.textContent);
    console.log(`Clicked "${k}" -> disp = "${d}"`);
  }

  await clickKey('7');
  await clickKey('×');
  await clickKey('8');
  await clickKey('=');

  // Now test stealth unlock
  console.log('Testing 314159= click button...');
  const btnType = await page.$('button[data-type="314159="]');
  if (btnType) {
    await btnType.click();
    console.log('Clicked Try 314159=, waiting for typing...');
    for (let sec = 1; sec <= 5; sec++) {
      await new Promise(r => setTimeout(r, 600));
      const dispNow = await page.$eval('#disp', el => el.textContent);
      const isOpen = await page.$eval('#vReal', el => el.classList.contains('on'));
      console.log(`  at ${sec*600}ms: disp="${dispNow}", vReal.on=${isOpen}`);
      if (isOpen) break;
    }
  }

  await browser.close();
  server.close();
});
