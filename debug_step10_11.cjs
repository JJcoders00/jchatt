const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');

(async () => {
  const browserA = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    defaultViewport: { width: 1200, height: 820 }
  });
  const pageA = await browserA.newPage();
  pageA.on('console', msg => console.log('[A Console]:', msg.text()));

  const browserB = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    defaultViewport: { width: 1200, height: 820 }
  });
  const pageB = await browserB.newPage();
  pageB.on('console', msg => console.log('[B Console]:', msg.text()));

  await pageA.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle2' });
  await pageB.goto('http://localhost:5173/?user=bob', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Select Bob on Page A
  await pageA.evaluate(() => {
    const bob = Array.from(document.querySelectorAll('.witem')).find(el => el.textContent.includes('Bob'));
    if (bob) bob.click();
  });
  await new Promise(r => setTimeout(r, 400));
  console.log('1. Page A chatId after selecting Bob:', await pageA.evaluate(() => STATE.chatId));

  // Open Avatar Picker
  await pageA.click('[data-act="open-modal"][data-modal="avatar-picker"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('2. Page A modal state:', await pageA.evaluate(() => STATE.modal));

  // Choose 5th avatar
  await pageA.evaluate(() => {
    const avs = document.querySelectorAll('[data-act="choose-avatar"]');
    if (avs.length > 4) avs[4].click();
  });
  await new Promise(r => setTimeout(r, 600));
  console.log('3. Page A modal state after choosing avatar:', await pageA.evaluate(() => ({
    modal: STATE.modal,
    chatId: STATE.chatId,
    activeContact: CHATS.find(c => c.id === STATE.chatId)
  })));

  // Click call button
  console.log('4. Clicking call button on Alice...');
  await pageA.click('[data-act="call-voice"]');
  await new Promise(r => setTimeout(r, 800));

  console.log('5. Page A activeCall:', await pageA.evaluate(() => STATE.activeCall ? STATE.activeCall.status : null));
  console.log('6. Page B incomingCall:', await pageB.evaluate(() => STATE.incomingCall ? STATE.incomingCall.from : null));

  await browserA.close();
  await browserB.close();
})();
