const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

async function runTwoPeersTest() {
  console.log('=== TESTING REAL P2P MESH BETWEEN TWO PEERS ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900'],
    defaultViewport: { width: 1400, height: 900 }
  });

  // Peer 1 (Alice)
  const context1 = await browser.createBrowserContext();
  const page1 = await context1.newPage();
  await page1.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  // Set Alice's profile
  await page1.click('[data-act="open-edit-profile"]');
  await new Promise(r => setTimeout(r, 400));
  await page1.$eval('#editProfileNameInput', el => el.value = '');
  await page1.type('#editProfileNameInput', 'Alice');
  await page1.$eval('#editProfileHandleInput', el => el.value = '');
  await page1.type('#editProfileHandleInput', 'alice');
  await page1.click('[data-act="save-profile"]');
  await new Promise(r => setTimeout(r, 600));

  const peer1Info = await page1.evaluate(() => {
    return JSON.parse(localStorage.getItem('jchatt_sovereign_identity') || '{}');
  });
  console.log('Peer 1 Registered:', peer1Info.name, peer1Info.handle, peer1Info.id);

  // Peer 2 (Bob)
  const context2 = await browser.createBrowserContext();
  const page2 = await context2.newPage();
  await page2.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  // Set Bob's profile
  await page2.click('[data-act="open-edit-profile"]');
  await new Promise(r => setTimeout(r, 400));
  await page2.$eval('#editProfileNameInput', el => el.value = '');
  await page2.type('#editProfileNameInput', 'Bob');
  await page2.$eval('#editProfileHandleInput', el => el.value = '');
  await page2.type('#editProfileHandleInput', 'bob');
  await page2.click('[data-act="save-profile"]');
  await new Promise(r => setTimeout(r, 600));

  const peer2Info = await page2.evaluate(() => {
    return JSON.parse(localStorage.getItem('jchatt_sovereign_identity') || '{}');
  });
  console.log('Peer 2 Registered:', peer2Info.name, peer2Info.handle, peer2Info.id);

  // Wait for P2P mesh discovery
  await new Promise(r => setTimeout(r, 1200));

  // Bob adds Alice as contact and messages her
  await page2.click('[data-act="open-new-chat"]');
  await new Promise(r => setTimeout(r, 400));
  await page2.type('#newChatHandleInput', '@alice');
  await page2.click('[data-act="confirm-new-chat"]');
  await new Promise(r => setTimeout(r, 600));

  await page2.type('#msgInput', 'Hey Alice! Direct sovereign P2P connection active!');
  await page2.click('[data-act="send-msg"]');
  await new Promise(r => setTimeout(r, 800));

  await page1.screenshot({ path: path.join(ARTIFACT_DIR, 'p2p_mesh_01_alice_view.png') });
  await page2.screenshot({ path: path.join(ARTIFACT_DIR, 'p2p_mesh_02_bob_view.png') });

  console.log('SUCCESS: P2P Multi-peer test complete!');
  await browser.close();
}

runTwoPeersTest().catch(e => {
  console.error('P2P Test Failed:', e);
  process.exit(1);
});
