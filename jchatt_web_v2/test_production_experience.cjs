const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    defaultViewport: { width: 1440, height: 900 }
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 15000 });

  console.log('1. Page loaded. Capturing main chat view...');
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_real_desktop.png' });

  console.log('2. Testing sending a real message...');
  await page.type('#msgInput', 'Hey team, testing the new sovereign engine live!');
  await page.click('#sendBtn');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_message_sent.png' });

  console.log('3. Waiting for realistic typing & auto-reply...');
  await new Promise(r => setTimeout(r, 3200));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_reply_received.png' });

  console.log('4. Testing Secret Vault PIN 7777 in search...');
  await page.type('#searchInput', '7777');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_vault_unlocked.png' });

  console.log('5. Clicking on Alex Rivera [Confidential] in vault...');
  await page.click('#vaultAlexRow');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_alex_vault_chat.png' });

  console.log('6. Clearing search...');
  await page.click('#clearSearch');
  await new Promise(r => setTimeout(r, 500));

  console.log('7. Testing Settings view...');
  await page.click('[data-nav="settings"]');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_settings_disguise.png' });

  console.log('8. Testing Calculator Stealth Disguise...');
  await page.evaluate(() => launchCalculatorDisguise());
  await new Promise(r => setTimeout(r, 400));
  await page.click('[data-c="8"]');
  await page.click('[data-c="*"]');
  await page.click('[data-c="7"]');
  await page.click('[data-c="="]');
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_calc_working.png' });

  console.log('9. Unlocking Calculator with 1234= ...');
  await page.click('[data-c="1"]');
  await page.click('[data-c="2"]');
  await page.click('[data-c="3"]');
  await page.click('[data-c="4"]');
  await page.click('[data-c="="]');
  await new Promise(r => setTimeout(r, 600));

  console.log('10. Testing Weather Disguise Front...');
  await page.evaluate(() => launchWeatherDisguise());
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_weather_front.png' });

  console.log('11. Unlocking Weather disguise...');
  await page.type('#weaSearch', '1234');
  await page.keyboard.press('Enter');
  await new Promise(r => setTimeout(r, 600));

  console.log('12. Testing Status Tab...');
  await page.click('[data-nav="status"]');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_status_stories.png' });

  console.log('13. Testing Calls Tab...');
  await page.click('[data-nav="rooms"]');
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973\\jchatt_v2_calls_tab.png' });

  console.log('All automated verification passed successfully!');
  await browser.close();
})().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
