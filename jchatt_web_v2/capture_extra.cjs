const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850, deviceScaleFactor: 2 }
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));
  
  // Click Settings Button
  const settingsBtn = await page.$('button[title="Settings & Privacy Enclave"]');
  if (settingsBtn) {
    await settingsBtn.click();
    await new Promise(r => setTimeout(r, 800));
    const localFile = path.join(__dirname, '..', 'screenshots', 'jchatt_09_settings_enclave_modal.png');
    const artFile = path.join(ARTIFACT_DIR, 'jchatt_09_settings_enclave_modal.png');
    await page.screenshot({ path: localFile });
    fs.copyFileSync(localFile, artFile);
    console.log('Saved settings modal screenshot!');
  }
  await browser.close();
})();
