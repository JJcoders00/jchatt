const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  // iPhone 14 Pro viewport
  await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'mobile_ux_01_initial.png') });
  console.log('Saved mobile_ux_01_initial.png');

  // Check if onboarding modal is open
  const isModalOpen = await page.evaluate(() => !!document.querySelector('.wa-modal-overlay'));
  console.log('Is modal open:', isModalOpen);

  if (isModalOpen) {
    // Fill onboarding
    await page.type('#onboardingNameInput', 'Phone User');
    await page.type('#onboardingHandleInput', '@phone');
    await page.click('[data-act="complete-onboarding"]');
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'mobile_ux_02_after_onboarding.png') });
    console.log('Saved mobile_ux_02_after_onboarding.png');
  }

  // Open first chat
  await page.click('.wa-chat-item');
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'mobile_ux_03_conversation_view.png') });
  console.log('Saved mobile_ux_03_conversation_view.png');

  // Type a message
  await page.type('#msgInput', 'Testing from mobile phone!');
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'mobile_ux_04_typing_message.png') });
  console.log('Saved mobile_ux_04_typing_message.png');

  await browser.close();
})();
