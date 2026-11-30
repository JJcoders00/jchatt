const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850 }
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/', {waitUntil: 'networkidle2'});

  console.log('1. Onboarding slide 1');
  await page.screenshot({path: 'step1_welcome.png'});

  // Click continue to slide 2
  await page.click('[data-act="goto-welcome-2"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('2. Onboarding slide 2');
  await page.screenshot({path: 'step2_slide2.png'});

  // Click continue to slide 3
  await page.click('[data-act="goto-welcome-3"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('3. Onboarding slide 3');
  await page.screenshot({path: 'step3_slide3.png'});

  // Click continue to create-id
  await page.click('[data-act="goto-create-id"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('4. Create ID screen');
  await page.screenshot({path: 'step4_create_id.png'});

  // Enter Display Name
  const nameInput = await page.$('input[placeholder*="Alex"]');
  if (nameInput) {
    await nameInput.type('Commander Sovereign');
  }
  // Click Next
  await page.click('[data-act="goto-secure-device"]');
  await new Promise(r => setTimeout(r, 500));
  console.log('5. Secure Device screen');
  await page.screenshot({path: 'step5_secure_device.png'});

  // Click Ceremony on Secure Device
  await page.click('[data-act="run-key-ceremony"]');
  // Wait for ceremony to complete
  await new Promise(r => setTimeout(r, 2500));
  console.log('6. After Ceremony / Main app');
  await page.screenshot({path: 'step6_main_app.png'});

  await browser.close();
  console.log('Done walk-through successfully!');
})();
