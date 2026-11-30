const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  console.log('[TEST] Launching Chrome to verify Polar Bear brand suite...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--window-size=1280,850'],
    defaultViewport: { width: 1280, height: 850 }
  });
  const page = await browser.newPage();
  
  // Clear local storage first so we see the fresh onboarding
  await page.goto('http://localhost:5173/', {waitUntil: 'networkidle2'});
  await page.evaluate(() => localStorage.clear());
  await page.reload({waitUntil: 'networkidle2'});

  console.log('1. Onboarding Slide 1 with Polar Bear Hero');
  await page.screenshot({path: 'polar_step1_hero.png'});

  // Slide 2
  await page.click('[data-act="goto-welcome-2"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('2. Onboarding Slide 2 with Shhh Secret Sticker');
  await page.screenshot({path: 'polar_step2_secret.png'});

  // Slide 3
  await page.click('[data-act="goto-welcome-3"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('3. Onboarding Slide 3 with Personas Logo');
  await page.screenshot({path: 'polar_step3_personas.png'});

  // Create ID
  await page.click('[data-act="goto-create-id"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('4. Create ID with Polar Bear Logo & Avatar Picker');
  await page.screenshot({path: 'polar_step4_create_id.png'});

  // Switch Avatar Tab to 3D Humans
  await page.click('[data-act="switch-av-tab"][data-tab="human"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('5. Avatar Picker switched to 3D Humans');
  await page.screenshot({path: 'polar_step5_human_avatars.png'});

  // Pick human avatar #3
  const avTiles = await page.$$('[data-act="pick-temp-avatar-src"]');
  if (avTiles.length > 2) {
    await avTiles[2].click();
  }

  // Type Name
  const nameInput = await page.$('#userNameInput');
  if (nameInput) {
    await nameInput.click({clickCount: 3});
    await nameInput.type('Sovereign Polar Bear');
  }

  // Proceed to Secure Device
  await page.click('[data-act="goto-secure-device"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('6. Secure Device screen');
  await page.screenshot({path: 'polar_step6_secure_device.png'});

  // Run key ceremony
  await page.click('[data-act="run-key-ceremony"]');
  await new Promise(r => setTimeout(r, 2200));

  console.log('7. Main Sovereign Inbox with Polar Bear Logo & Enclave');
  await page.screenshot({path: 'polar_step7_main_inbox.png'});

  // Open Saved Messages chat
  await page.click('[data-act="open-chat"][data-id="self"]');
  await new Promise(r => setTimeout(r, 400));

  // Open Sticker Drawer
  await page.click('[data-act="toggle-stickers"]');
  await new Promise(r => setTimeout(r, 400));
  console.log('8. Sticker Drawer Open');
  await page.screenshot({path: 'polar_step8_sticker_drawer.png'});

  // Send a sticker (e.g. celebrate)
  await page.click('[data-act="send-sticker"][data-url*="celebrate"]');
  await new Promise(r => setTimeout(r, 600));
  console.log('9. Chat with Sticker Sent');
  await page.screenshot({path: 'polar_step9_sticker_sent.png'});

  await browser.close();
  console.log('ALL POLAR BEAR SUITE TESTS COMPLETED SUCCESSFULLY!');
})();
