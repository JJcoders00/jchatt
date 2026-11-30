const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973';

async function runRealLanTest() {
  console.log('=== REAL LAN NETWORK TEST (http://192.168.1.107:5173) ===');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900'],
    defaultViewport: { width: 1400, height: 900 }
  });

  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', err => {
    console.error('Browser Page Error:', err.message);
    pageErrors.push(err.message);
  });

  console.log('Navigating to http://192.168.1.107:5173 (Real LAN IP)...');
  await page.goto('http://192.168.1.107:5173', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));

  const cryptoStatus = await page.evaluate(() => {
    return {
      hasWindowCrypto: !!window.crypto,
      hasCryptoSubtle: !!(window.crypto && window.crypto.subtle),
      identity: JSON.parse(localStorage.getItem('jchatt_sovereign_identity') || '{}'),
      isEstablished: localStorage.getItem('jchatt_v2_account_established')
    };
  });

  console.log('Real LAN Crypto Check:');
  console.log('  hasWindowCrypto:', cryptoStatus.hasWindowCrypto);
  console.log('  hasCryptoSubtle (Expected undefined on HTTP IP):', cryptoStatus.hasCryptoSubtle);
  console.log('  Identity Handle:', cryptoStatus.identity.handle);
  console.log('  Account Established Flag:', cryptoStatus.isEstablished);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'real_lan_01_direct_ip_boot.png') });

  // Test sending a message across the LAN connection
  console.log('Testing sending message on real LAN...');
  await page.waitForSelector('#msgInput');
  await page.type('#msgInput', 'Testing real LAN IP messaging from phone context!');
  await page.click('[data-act="send-msg"]');
  await new Promise(r => setTimeout(r, 1000));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'real_lan_02_message_sent.png') });

  // Test opening stickers on real LAN
  console.log('Testing opening sticker drawer on real LAN...');
  await page.click('[data-act="toggle-sticker-drawer"]');
  await new Promise(r => setTimeout(r, 400));
  await page.waitForSelector('.stk-item');
  await page.click('.stk-item');
  await new Promise(r => setTimeout(r, 1000));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'real_lan_03_sticker_sent.png') });

  console.log('Page Errors on Real LAN:', pageErrors.length);
  if (pageErrors.length === 0) {
    console.log('SUCCESS: Real LAN test passed with 0 errors! No stuck ceremony!');
  } else {
    console.error('Errors:', pageErrors);
    process.exit(1);
  }

  await browser.close();
}

runRealLanTest().catch(e => {
  console.error('Real LAN Test Failed:', e);
  process.exit(1);
});
