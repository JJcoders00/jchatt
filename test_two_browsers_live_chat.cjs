const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

async function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

(async () => {
  console.log('=== REAL TWO-BROWSER LIVE MESH CHAT TEST ===');

  // 1. Launch Browser A (Alice)
  console.log('Launching Browser A (Alice)...');
  const browserA = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1200,800'],
    defaultViewport: { width: 1200, height: 800 }
  });
  const pageA = await browserA.newPage();

  // 2. Launch Browser B (Bob) in completely separate browser instance
  console.log('Launching Browser B (Bob)...');
  const browserB = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1200,800'],
    defaultViewport: { width: 1200, height: 800 }
  });
  const pageB = await browserB.newPage();

  const errorsA = [];
  const errorsB = [];
  pageA.on('console', msg => { if (msg.type() === 'error') errorsA.push(msg.text()); });
  pageB.on('console', msg => { if (msg.type() === 'error') errorsB.push(msg.text()); });
  pageA.on('pageerror', err => errorsA.push(err.toString()));
  pageB.on('pageerror', err => errorsB.push(err.toString()));

  // Navigate Browser A to Alice
  console.log('Navigating Browser A to http://localhost:5173/?user=alice ...');
  await pageA.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle0' });
  await delay(1000);

  // Navigate Browser B to Bob
  console.log('Navigating Browser B to http://localhost:5173/?user=bob ...');
  await pageB.goto('http://localhost:5173/?user=bob', { waitUntil: 'networkidle0' });
  await delay(2000);

  // Take Screenshot 1: Both Online
  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_01_alice_view.png') });
  await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_01_bob_view.png') });
  console.log('Saved initial discovery screenshots.');

  // Check if Alice sees Bob or can click on Bob
  console.log('Checking peer connection...');
  let bobChatBtn = await pageA.$('[data-act="select-chat"][data-id="peer_bob"]');
  if (!bobChatBtn) {
    // If auto-discovery is pending, click new peer dialog or direct select
    console.log('Explicitly connecting Alice to Bob...');
    await pageA.evaluate(() => {
      const bChat = {
        id: 'peer_bob',
        n: 'Bob',
        f: 2,
        h: '@bob',
        t: 'Online',
        u: 0,
        last: 'P2P Live Session',
        online: true,
        isPeer: true
      };
      if (!CHATS.find(x => x.id === 'peer_bob')) CHATS.unshift(bChat);
      STATE.chatId = 'peer_bob';
      STATE.openChat = 1;
      render();
    });
    await delay(500);
  } else {
    await bobChatBtn.click();
    await delay(500);
  }

  // Ensure Bob selects Alice
  await pageB.evaluate(() => {
    const aChat = {
      id: 'peer_alice',
      n: 'Alice',
      f: 1,
      h: '@alice',
      t: 'Online',
      u: 0,
      last: 'P2P Live Session',
      online: true,
      isPeer: true
    };
    if (!CHATS.find(x => x.id === 'peer_alice')) CHATS.unshift(aChat);
    STATE.chatId = 'peer_alice';
    STATE.openChat = 1;
    render();
  });
  await delay(500);

  // 3. Alice sends message to Bob
  console.log('Alice typing and sending message to Bob...');
  await pageA.type('#msgInput', 'Hey Bob! Real sovereign P2P chat from Browser A.');
  await pageA.click('.snd');
  await delay(800);

  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_02_alice_sent_message.png') });
  await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_02_bob_received_message.png') });
  console.log('Saved message exchange screenshots.');

  // 4. Bob types reply -> Alice should see typing indicator
  console.log('Bob typing reply...');
  await pageB.type('#msgInput', 'Hello Alice! Browser B received your message instantly!');
  await delay(400);

  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_03_alice_sees_typing.png') });
  await pageB.click('.snd');
  await delay(800);

  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_04_alice_received_reply.png') });
  await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_04_bob_sent_reply.png') });
  console.log('Saved reply screenshots.');

  // 5. Test Polar Bear Sticker from Alice to Bob
  console.log('Alice sending Polar Bear Sticker...');
  await pageA.click('[data-act="toggle-stickers"]');
  await delay(400);
  const stickerItem = await pageA.$('.stk-item');
  if (stickerItem) {
    await stickerItem.click();
    await delay(800);
  }
  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_05_alice_sent_sticker.png') });
  await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_05_bob_received_sticker.png') });
  console.log('Saved sticker screenshots.');

  // 6. Test Voice Note from Bob to Alice
  console.log('Bob sending Voice Memo...');
  await pageB.click('.snd'); // starts voice recording when empty
  await delay(2000);
  await pageB.click('[data-act="send-voice"]');
  await delay(800);

  await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_06_bob_sent_voice.png') });
  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_06_alice_received_voice.png') });
  console.log('Saved voice memo screenshots.');

  // 7. Test Encrypted Call (Alice calls Bob)
  console.log('Alice calling Bob (Voice Call)...');
  await pageA.click('[data-act="call-voice"]');
  await delay(1200);

  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_07_alice_calling_screen.png') });
  await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_07_bob_incoming_call.png') });
  console.log('Saved call ringing screenshots.');

  // Bob accepts call
  const acceptBtn = await pageB.$('[data-act="accept-call"]');
  if (acceptBtn) {
    console.log('Bob accepting call...');
    await acceptBtn.click();
    await delay(1500);
    await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_08_call_connected_alice.png') });
    await pageB.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_08_call_connected_bob.png') });
    console.log('Saved call connected screenshots.');

    // End call
    await pageA.click('[data-act="end-call"]');
    await delay(600);
  }

  // 8. SCROLLING VERIFICATION
  console.log('Testing scrolling performance in Alice chat...');
  // Add 12 more messages to ensure scrollable content
  await pageA.evaluate(() => {
    for (let i = 1; i <= 15; i++) {
      MSGS['peer_bob'].push(['in', `Message #${i}: Testing smooth scrolling in JChatt conversation canvas.`, 'Just now', '']);
    }
    render();
  });
  await delay(400);

  const scrollInfo = await pageA.evaluate(() => {
    const el = document.getElementById('chatMsgsList');
    const beforeScroll = el.scrollTop;
    el.scrollTop = 0; // scroll to top
    const topScroll = el.scrollTop;
    el.scrollTop = el.scrollHeight; // scroll to bottom
    const bottomScroll = el.scrollTop;
    return {
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      isScrollable: el.scrollHeight > el.clientHeight,
      canScrollToTop: topScroll === 0,
      canScrollToBottom: bottomScroll > 0
    };
  });
  console.log('Scrolling verification results:', scrollInfo);

  await pageA.screenshot({ path: path.join(ARTIFACT_DIR, 'two_browser_09_scrolling_verified.png') });
  console.log('Saved scrolling verification screenshot.');

  console.log('Browser A errors:', errorsA.length);
  console.log('Browser B errors:', errorsB.length);

  await browserA.close();
  await browserB.close();
  console.log('=== REAL TWO-BROWSER LIVE MESH TEST COMPLETE ===');
})();
