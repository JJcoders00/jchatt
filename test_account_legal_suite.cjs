const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\f7e1f2c5-b10a-4ed3-a053-98e0626120c7';

if (!fs.existsSync(ARTIFACTS_DIR)) {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
}

function log(step, msg) {
  console.log(`[TEST STEP ${step}] ${msg}`);
}

async function saveScreen(page, filename) {
  const p = path.join(ARTIFACTS_DIR, filename);
  await page.screenshot({ path: p, fullPage: false });
  console.log(`   📸 Saved screenshot: ${filename}`);
}

(async () => {
  log(1, 'Launching Chrome Puppeteer test harness...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-fake-ui-for-media-stream']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  page.on('console', msg => {
    if (msg.type() === 'error') console.log(`   [Browser ERR] ${msg.text()}`);
  });

  page.on('pageerror', err => {
    console.log(`   [Page Unhandled ERR] ${err.toString()}`);
  });

  try {
    log(2, 'Navigating to JChatt on port 5173...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // Handle initial onboarding if prompted
    const hasOnboarding = await page.evaluate(() => window.STATE && window.STATE.modal === 'onboarding');
    if (hasOnboarding) {
      log(2.1, 'Completing initial onboarding...');
      await page.type('#onboardingNameInput', 'Alice Sovereign');
      await page.type('#onboardingHandleInput', '@alicesov');
      await page.click('[data-act="complete-onboarding"]');
      await new Promise(r => setTimeout(r, 600));
    }

    log(3, 'Verifying AccountLegalFeatures is loaded in global window...');
    const hasFeatures = await page.evaluate(() => typeof window.AccountLegalFeatures === 'object');
    console.log(`   AccountLegalFeatures exists: ${hasFeatures}`);
    if (!hasFeatures) throw new Error('AccountLegalFeatures missing from window!');

    log(4, 'Opening Sovereign Account Profile & Enclave Modal...');
    await page.evaluate(() => {
      window.AccountLegalFeatures.openProfileModal('profile');
    });
    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'sov_01_profile_modal.png');

    log(5, 'Testing Account Profile & Status editing...');
    // Clear and fill name
    await page.evaluate(() => {
      const nameInput = document.getElementById('editNameInput');
      nameInput.value = 'Alice Crypto';
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));

      const handleInput = document.getElementById('editHandleInput');
      handleInput.value = '@alice_sovereign';
      handleInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    // Test clicking a status preset
    await page.click('button[data-act="sov-apply-status-preset"][data-text*="Zero-knowledge sovereign mode"]');
    await new Promise(r => setTimeout(r, 300));

    // Switch avatar drawer to Human avatars
    await page.click('button[data-act="sov-switch-avatar-drawer"][data-drawer="human"]');
    await new Promise(r => setTimeout(r, 300));
    await saveScreen(page, 'sov_02_avatar_switcher.png');

    // Select a human avatar
    const firstHumanAvatar = await page.$('.sov-avatar-thumb');
    if (firstHumanAvatar) {
      await firstHumanAvatar.click();
      await new Promise(r => setTimeout(r, 300));
    }

    // Save profile
    await page.click('button[data-act="sov-save-profile"]');
    await new Promise(r => setTimeout(r, 600));

    const updatedUser = await page.evaluate(() => window.STATE.user);
    console.log(`   Updated User: Name="${updatedUser.name}", Handle="${updatedUser.handle}", Status="${updatedUser.status}"`);
    if (updatedUser.name !== 'Alice Crypto' || updatedUser.handle !== '@alice_sovereign') {
      throw new Error('Profile update failed to save into window.STATE.user');
    }

    log(6, 'Testing Sovereign Key Management & Export...');
    const exportResult = await page.evaluate(() => {
      return window.AccountLegalFeatures.exportSovereignKey(false);
    });
    console.log('   Exported Payload Schema:', exportResult.schema);
    console.log('   Exported Peer ID:', exportResult.identity.peerId);
    console.log('   Exported Public Key Hex:', exportResult.identity.rawPublicKeyHex.slice(0, 24) + '...');
    console.log('   Safety Fingerprint:', exportResult.cryptography.safetyFingerprint);
    console.log('   Checksum:', exportResult.checksum);

    if (exportResult.schema !== 'jchatt-sovereign-identity-v1') {
      throw new Error('Export payload schema mismatch!');
    }
    if (!exportResult.identity.peerId || !exportResult.identity.rawPublicKeyHex) {
      throw new Error('Export payload missing peerId or rawPublicKeyHex!');
    }
    if (exportResult.cryptography.safetyFingerprint.split(' ').length !== 12) {
      throw new Error('Safety fingerprint must contain 12 5-digit blocks (60 digits total)!');
    }

    log(7, 'Testing Sovereign Key Import & Zero-Cloud Restoration...');
    // Create a modified mock identity to import
    const modifiedBackup = JSON.parse(JSON.stringify(exportResult));
    modifiedBackup.identity.name = 'Alice Restored';
    modifiedBackup.identity.handle = '@alice_restored';
    modifiedBackup.identity.bio = 'Restored cold-storage identity';

    const importResult = await page.evaluate((backupJson) => {
      return window.AccountLegalFeatures.importSovereignKey(backupJson);
    }, JSON.stringify(modifiedBackup));

    console.log(`   Import Result: success=${importResult.success}`);
    if (!importResult.success) throw new Error(`Import failed: ${importResult.error}`);

    const restoredUser = await page.evaluate(() => window.STATE.user);
    console.log(`   Restored User: Name="${restoredUser.name}", Handle="${restoredUser.handle}"`);
    if (restoredUser.name !== 'Alice Restored' || restoredUser.handle !== '@alice_restored') {
      throw new Error('Import failed to restore identity!');
    }

    log(8, 'Testing Keys & Backup Tab in UI...');
    await page.evaluate(() => {
      window.AccountLegalFeatures.openProfileModal('keys');
    });
    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'sov_03_keys_tab.png');

    log(9, 'Testing Identity Verification & 60-digit Safety Code Modal...');
    await page.evaluate(() => {
      window.AccountLegalFeatures.openIdentityVerifyModal();
    });
    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'sov_04_safety_code_modal.png');

    // Test typing digits into comparator
    const sampleDigits = exportResult.cryptography.safetyFingerprint.split(' ')[0];
    await page.type('#sovCompareInput', sampleDigits);
    await new Promise(r => setTimeout(r, 400));
    const matchCount = await page.evaluate(() => document.querySelectorAll('#sovFingerprintGrid .sov-digit-block.match').length);
    console.log(`   Safety code match blocks: ${matchCount}`);
    if (matchCount < 1) throw new Error('Comparator failed to highlight matching block!');
    await saveScreen(page, 'sov_05_safety_code_matched.png');

    log(10, 'Testing Terms of Service Modal...');
    await page.evaluate(() => {
      window.AccountLegalFeatures.openTermsModal();
    });
    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'sov_06_terms_of_service.png');

    log(11, 'Testing Privacy Policy Modal...');
    await page.evaluate(() => {
      window.AccountLegalFeatures.openPrivacyModal();
    });
    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'sov_07_privacy_policy.png');

    log(12, 'Testing Cryptographic Whitepaper Modal...');
    await page.evaluate(() => {
      window.AccountLegalFeatures.openWhitepaperModal();
    });
    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'sov_08_cryptographic_whitepaper.png');

    log(13, 'Closing modal and verifying clean UI state...');
    await page.evaluate(() => {
      window.STATE.modal = null;
      window.render();
    });
    await new Promise(r => setTimeout(r, 400));
    await saveScreen(page, 'sov_09_final_home.png');

    console.log('\n======================================================');
    console.log('✅ ALL ACCOUNT, SOVEREIGN KEYS & LEGAL TESTS PASSED WITH 100% SUCCESS!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
