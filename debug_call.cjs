const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    defaultViewport: { width: 1200, height: 820 }
  });
  const page = await browser.newPage();
  page.on('pageerror', err => console.log('PageError:', err));
  page.on('console', msg => console.log('Console:', msg.text()));

  await page.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle2' });
  
  // Add a peer manually or wait for presence
  await page.evaluate(() => {
    CHATS.unshift({
      id: 'peer_bob_test',
      n: 'Bob Test',
      f: 3,
      h: '@bob',
      t: 'Online',
      u: 0,
      last: 'Connected',
      mask: 'Main',
      online: true,
      isPeer: true
    });
    STATE.chatId = 'peer_bob_test';
    render();
  });

  const stateBefore = await page.evaluate(() => ({
    chatId: STATE.chatId,
    activeContact: CHATS.find(c => c.id === STATE.chatId)
  }));
  console.log('State before click:', stateBefore);

  const callBtn = await page.$('[data-act="call-voice"]');
  console.log('Call button element:', !!callBtn);
  if (callBtn) {
    await callBtn.click();
    await new Promise(r => setTimeout(r, 600));

    const stateAfter = await page.evaluate(() => ({
      activeCall: STATE.activeCall ? {
        peerId: STATE.activeCall.peer.id,
        status: STATE.activeCall.status
      } : null,
      hasOverlay: !!document.querySelector('.call-overlay'),
      appHtmlEnd: document.getElementById('app').innerHTML.slice(-400)
    }));
    console.log('State after click:', stateAfter);
  }

  await browser.close();
})();
