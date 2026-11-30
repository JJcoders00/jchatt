const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';
const LOCAL_DIR = path.join(__dirname, '..', 'screenshots');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850, deviceScaleFactor: 2 }
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.error('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));

  console.log('Navigating to Me tab...');
  // Click on the 5th bottom tab
  const tabs = await page.$$('.bottom-tab-btn');
  console.log(`Found ${tabs.length} bottom tabs`);
  if (tabs.length >= 5) {
    await tabs[4].click();
    await new Promise(r => setTimeout(r, 1000));
    const mePath = path.join(LOCAL_DIR, 'design_07_me_profile_settings_screen.png');
    await page.screenshot({ path: mePath });
    fs.copyFileSync(mePath, path.join(ARTIFACT_DIR, 'design_07_me_profile_settings_screen.png'));
    console.log(`Saved Me screen: ${fs.statSync(mePath).size} bytes`);
  }

  // Test Wallet
  console.log('Testing Wallet click...');
  const walletBtn = await page.$('button[title*="Wallet"]');
  if (walletBtn) {
    console.log('Wallet button found!');
    await walletBtn.click();
    await new Promise(r => setTimeout(r, 1000));
    const walPath = path.join(LOCAL_DIR, 'design_08_wallet_sovereign_screen.png');
    await page.screenshot({ path: walPath });
    fs.copyFileSync(walPath, path.join(ARTIFACT_DIR, 'design_08_wallet_sovereign_screen.png'));
    console.log(`Saved Wallet screen: ${fs.statSync(walPath).size} bytes`);
  } else {
    console.log('Wallet button NOT found');
  }

  // Test AI Assistant
  console.log('Testing JJ AI click...');
  const aiBtn = await page.$('button[title*="JJ AI"]');
  if (aiBtn) {
    console.log('AI button found!');
    await aiBtn.click();
    await new Promise(r => setTimeout(r, 1000));
    const aiPath = path.join(LOCAL_DIR, 'design_09_jj_ai_assistant_modal.png');
    await page.screenshot({ path: aiPath });
    fs.copyFileSync(aiPath, path.join(ARTIFACT_DIR, 'design_09_jj_ai_assistant_modal.png'));
    console.log(`Saved AI screen: ${fs.statSync(aiPath).size} bytes`);
    
    // Close AI modal
    const closeBtn = await page.$('.ai-close-btn');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 500));
  } else {
    console.log('AI button NOT found');
  }

  // Test Magic Modal
  console.log('Testing Magic click...');
  const magicBtn = await page.$('button[title*="Magic"]');
  if (magicBtn) {
    console.log('Magic button found!');
    await magicBtn.click();
    await new Promise(r => setTimeout(r, 1000));
    const magPath = path.join(LOCAL_DIR, 'design_10_magic_features_garden.png');
    await page.screenshot({ path: magPath });
    fs.copyFileSync(magPath, path.join(ARTIFACT_DIR, 'design_10_magic_features_garden.png'));
    console.log(`Saved Magic screen: ${fs.statSync(magPath).size} bytes`);

    const closeMag = await page.$('.magic-close-btn');
    if (closeMag) await closeMag.click();
    await new Promise(r => setTimeout(r, 500));
  } else {
    console.log('Magic button NOT found');
  }

  // Test iPhone Mockup Mode
  console.log('Testing iPhone mockup mode...');
  // Navigate back to Chats first
  const tabsAfter = await page.$$('.bottom-tab-btn');
  if (tabsAfter.length >= 1) {
    await tabsAfter[0].click();
    await new Promise(r => setTimeout(r, 600));
  }
  const phoneBtn = await page.$('button[title*="Phone Mockup"]');
  if (phoneBtn) {
    console.log('Phone button found!');
    await phoneBtn.click();
    await new Promise(r => setTimeout(r, 1000));
    const phonePath = path.join(LOCAL_DIR, 'design_11_iphone_mockup_mode.png');
    await page.screenshot({ path: phonePath });
    fs.copyFileSync(phonePath, path.join(ARTIFACT_DIR, 'design_11_iphone_mockup_mode.png'));
    console.log(`Saved iPhone Mockup screen: ${fs.statSync(phonePath).size} bytes`);
  } else {
    console.log('Phone button NOT found');
  }

  await browser.close();
  console.log('Done test capture!');
})().catch(err => {
  console.error('Fatal error in test capture:', err);
  process.exit(1);
});
