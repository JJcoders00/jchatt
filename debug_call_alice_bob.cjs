const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');

(async () => {
  const browserA = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    defaultViewport: { width: 1200, height: 820 }
  });
  const pageA = await browserA.newPage();

  const browserB = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    defaultViewport: { width: 1200, height: 820 }
  });
  const pageB = await browserB.newPage();

  pageA.on('console', msg => console.log('[A]:', msg.text()));
  pageB.on('console', msg => console.log('[B]:', msg.text()));

  await pageA.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle2' });
  await pageB.goto('http://localhost:5173/?user=bob', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  // Select Bob on Page A
  await pageA.evaluate(() => {
    const bob = Array.from(document.querySelectorAll('.witem')).find(el => el.textContent.includes('Bob'));
    if (bob) bob.click();
  });
  await new Promise(r => setTimeout(r, 500));

  console.log('Alice chatId:', await pageA.evaluate(() => STATE.chatId));
  console.log('Bob peerId:', await pageB.evaluate(() => STATE.user.peerId));

  // Click call button
  console.log('Clicking call button on Alice...');
  await pageA.click('[data-act="call-voice"]');
  await new Promise(r => setTimeout(r, 800));

  console.log('Alice activeCall:', await pageA.evaluate(() => STATE.activeCall ? STATE.activeCall.status : null));
  console.log('Bob incomingCall:', await pageB.evaluate(() => STATE.incomingCall ? STATE.incomingCall.from : null));

  await browserA.close();
  await browserB.close();
})();
