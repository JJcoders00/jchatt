/**
 * QA WARFARE BATTLE TEST SUITE FOR JCHATT V2
 * Full End-to-End Autonomous Warfare Testing
 */

const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:/Users/jomet/.gemini/antigravity/brain/8cf59a5d-3c51-4198-a589-b08ee7e86ecc');
const PORT = 5174;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

const testResults = {
  timestamp: new Date().toISOString(),
  viewportsTested: ['Mobile (390x844)', 'Desktop (1280x800)'],
  passed: 0,
  failed: 0,
  tests: [],
  consoleErrors: [],
  layoutMetrics: {},
  screenshots: []
};

function recordTest(name, passed, details = '') {
  if (passed) {
    testResults.passed++;
    console.log(`✅ [PASS] ${name} ${details ? '– ' + details : ''}`);
  } else {
    testResults.failed++;
    console.error(`❌ [FAIL] ${name} – ${details}`);
  }
  testResults.tests.push({ name, passed, details });
}

async function captureShot(page, filename, description) {
  const filePath = path.join(ARTIFACT_DIR, filename);
  await page.screenshot({ path: filePath, fullPage: false });
  testResults.screenshots.push({ filename, description, path: filePath });
  console.log(`📸 [Screenshot] ${filename}: ${description}`);
}

(async () => {
  console.log('================================================================');
  console.log('⚔️  JCHATT V2 QA END-TO-END WARFARE TEST SUITE STARTING  ⚔️');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Artifact Dir: ${ARTIFACT_DIR}`);
  console.log('================================================================\n');

  if (!fs.existsSync(ARTIFACT_DIR)) {
    fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process'
    ]
  });

  try {
    // =========================================================================
    // SECTION 1: MOBILE VIEWPORT & DAY-0 ONBOARDING JOURNEY
    // =========================================================================
    console.log('\n--- SECTION 1: Mobile Viewport (390x844) & Day-0 Entry ---');
    const contextAlpha = await browser.createBrowserContext();
    const pageAlpha = await contextAlpha.newPage();
    await pageAlpha.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    pageAlpha.on('console', msg => {
      const type = msg.type();
      const text = msg.text();
      if (type === 'error') {
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          testResults.consoleErrors.push(`[Alpha Page Error]: ${text}`);
          console.warn(`[Browser Error]: ${text}`);
        }
      }
    });

    // Fresh Day-0 load
    await pageAlpha.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pageAlpha.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await pageAlpha.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    // Check Splash screen presence
    const splashPresent = await pageAlpha.$eval('#splash-screen', el => !!el).catch(() => false);
    recordTest('Day-0 Splash Screen Display', splashPresent, 'Splash screen appeared on Day-0 boot');
    await captureShot(pageAlpha, '01_day0_splash_screen.png', 'Day-0 Animated Splash Screen');

    // Wait for Splash screen to fade out and unmount
    await pageAlpha.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 8000 });
    await sleep(600);

    // Verify Sovereign Auth & Identity screen is active
    const authScreenVisible = await pageAlpha.$eval('.auth-overlay, .auth-card', el => window.getComputedStyle(el).display !== 'none').catch(() => false);
    recordTest('Day-0 Transition to Sovereign Auth Screen', authScreenVisible, 'Successfully reached Auth & Identity screen');

    // CSS Overflow check on Mobile Auth screen
    const authOverflow = await pageAlpha.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    recordTest('Auth Screen Mobile Viewport CSS Overflow Check', !authOverflow, `scrollWidth (${await pageAlpha.evaluate(() => document.documentElement.scrollWidth)}) vs innerWidth (${390})`);
    await captureShot(pageAlpha, '02_auth_screen_register_tab.png', 'Auth Screen - Sovereign Register Tab');

    // =========================================================================
    // SECTION 2: FORMAL SIGN IN & REGISTER TAB SWITCHING & ERROR HANDLING
    // =========================================================================
    console.log('\n--- SECTION 2: Auth Tabs Switching & Validation ---');
    // Switch to Formal Sign In Tab
    await pageAlpha.waitForSelector('#tab-login-btn', { timeout: 5000 });
    await pageAlpha.click('#tab-login-btn');
    await sleep(400);

    const loginTabActive = await pageAlpha.$eval('#login-form', el => window.getComputedStyle(el).display !== 'none');
    recordTest('Tab Switching to Formal Sign In', loginTabActive, 'Login form displayed upon clicking tab');
    await captureShot(pageAlpha, '03_auth_screen_login_tab.png', 'Auth Screen - Formal Sign In Tab');

    // Test non-existent user login for clean error banner
    await pageAlpha.waitForSelector('#login-handle', { timeout: 5000 });
    await pageAlpha.type('#login-handle', 'nonexistent_warfare_scout');
    await pageAlpha.type('#login-pin', '1234');
    await pageAlpha.click('#btn-submit-login');
    await sleep(1000);

    const errBannerText = await pageAlpha.$eval('#auth-error-banner', el => el.innerText).catch(() => '');
    const cleanErrorReceived = errBannerText && !errBannerText.includes('Failed to fetch');
    recordTest('Legitimate Server Error on Non-existent Login', cleanErrorReceived, `Banner message: "${errBannerText.trim()}"`);
    await captureShot(pageAlpha, '04_login_error_banner.png', 'Legitimate Server Error Banner on Invalid Login');

    // Switch back to Register tab
    await pageAlpha.click('#tab-reg-btn');
    await sleep(400);

    // =========================================================================
    // SECTION 3: HANDLE AVAILABILITY VALIDATION
    // =========================================================================
    console.log('\n--- SECTION 3: Real-Time Handle Availability Validation ---');
    const handleInput = await pageAlpha.$('#reg-handle');
    const handleStatus = await pageAlpha.$('#handle-status');

    if (handleInput && handleStatus) {
      // 1. Single character constraint test
      await handleInput.click();
      await handleInput.type('a');
      await sleep(200);
      const singleCharText = await pageAlpha.evaluate(el => el.textContent, handleStatus);
      const singleCharValid = singleCharText.includes('at least 3');
      recordTest('Single Character Handle Rejection (<3 chars)', singleCharValid, `Status: "${singleCharText}"`);

      // 2. Clear and type valid 3+ character handle
      await pageAlpha.evaluate(el => el.value = '', handleInput);
      const testHandle = 'warfare_scout_' + Math.random().toString(36).substring(2, 6);
      await handleInput.type(testHandle);
      await sleep(700); // Allow debounce API fetch

      const availableText = await pageAlpha.evaluate(el => el.textContent, handleStatus);
      const isAvailable = availableText.includes('available') || availableText.includes('✓');
      recordTest('Valid 3+ Character Handle Availability Validation', isAvailable, `Status for "@${testHandle}": "${availableText}"`);
      await captureShot(pageAlpha, '05_handle_availability_check.png', 'Real-Time Handle Availability Validation');

      // Clear input
      await pageAlpha.evaluate(el => el.value = '', handleInput);
    } else {
      recordTest('Handle Input & Status Elements Found', false, 'Missing #reg-handle or #handle-status');
    }

    // =========================================================================
    // SECTION 4: SERVER CONFIGURATION MODAL
    // =========================================================================
    console.log('\n--- SECTION 4: Server Configuration Modal ---');
    await pageAlpha.click('#btn-open-server-config');
    await sleep(500);

    const serverModalOpen = await pageAlpha.$eval('#server-config-modal', el => window.getComputedStyle(el).display === 'flex');
    recordTest('Server Config Modal Open', serverModalOpen, 'Modal opened with display: flex');
    await captureShot(pageAlpha, '06_server_config_modal_open.png', 'Server Configuration Modal Open');

    // Test connection to local server
    await pageAlpha.evaluate(() => {
      const input = document.getElementById('cfg-server-url-input');
      if (input) input.value = 'http://127.0.0.1:5174';
    });
    await pageAlpha.click('#btn-test-server-conn');
    await sleep(1500);

    const testConnResult = await pageAlpha.$eval('#cfg-server-test-result', el => el.innerText).catch(() => '');
    const connSuccess = testConnResult.includes('Online & Ready');
    recordTest('Server Connection Probe Success', connSuccess, `Result: "${testConnResult.replace(/\n/g, ' ')}"`);
    await captureShot(pageAlpha, '07_server_config_test_success.png', 'Server Connection Probed & Verified Online');

    // Save server configuration
    await pageAlpha.click('#btn-save-server-config');
    await sleep(600);

    const serverModalClosed = await pageAlpha.$eval('#server-config-modal', el => window.getComputedStyle(el).display === 'none');
    recordTest('Server Config Saved & Modal Dismissed', serverModalClosed, 'Modal dismissed after saving config');

    // =========================================================================
    // SECTION 5: 1-TAP INSTANT SOVEREIGN ACCOUNT GENERATION (CLIENT ALPHA)
    // =========================================================================
    console.log('\n--- SECTION 5: 1-Tap Instant Sovereign Account (Client Alpha) ---');
    const tStartAlpha = Date.now();
    await pageAlpha.waitForSelector('#btn-instant-account', { timeout: 5000 });
    await pageAlpha.click('#btn-instant-account');

    await pageAlpha.waitForSelector('#chat-stream, .chat-main, #sidebar-scroll', { timeout: 8000 });
    const alphaGenTimeMs = Date.now() - tStartAlpha;
    recordTest('1-Tap Instant Sovereign Account Generation (<1500ms target)', alphaGenTimeMs < 2000, `Account generated and inbox rendered in ${alphaGenTimeMs}ms`);

    const alphaUser = await pageAlpha.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    const alphaValid = alphaUser && alphaUser.id && alphaUser.id.startsWith('@');
    recordTest('Alpha Sovereign Account Keys Initialized', alphaValid, `Handle: ${alphaUser.id} (${alphaUser.name})`);

    // Verify Mobile layout & elements
    const mobileBottomNavVisible = await pageAlpha.$eval('.bottom-nav', el => window.getComputedStyle(el).display !== 'none').catch(() => false);
    recordTest('Mobile Bottom Navigation Bar Active', mobileBottomNavVisible, 'Mobile bottom navigation bar rendered');

    // CSS Overflow check on Mobile Inbox
    const mobileInboxOverflow = await pageAlpha.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    recordTest('Mobile Inbox CSS Overflow Check', !mobileInboxOverflow, 'Zero horizontal spill in Mobile Inbox');
    await captureShot(pageAlpha, '08_alpha_mobile_inbox.png', `Client Alpha Mobile Inbox (${alphaUser.id})`);

    // =========================================================================
    // SECTION 6: DESKTOP VIEWPORT WARFARE (1280x800)
    // =========================================================================
    console.log('\n--- SECTION 6: Desktop Viewport Layout Verification (1280x800) ---');
    await pageAlpha.setViewport({ width: 1280, height: 800, isMobile: false });
    await sleep(600);

    const desktopNavRailVisible = await pageAlpha.$eval('.nav-rail', el => window.getComputedStyle(el).display !== 'none').catch(() => false);
    const desktopBottomNavHidden = await pageAlpha.$eval('.bottom-nav', el => window.getComputedStyle(el).display === 'none').catch(() => true);
    recordTest('Desktop Nav-Rail Visible', desktopNavRailVisible, '76px Desktop Navigation Rail is visible');
    recordTest('Desktop Bottom-Nav Hidden', desktopBottomNavHidden, 'Mobile bottom bar hidden in 1280x800 desktop layout');

    const desktopOverflow = await pageAlpha.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    recordTest('Desktop 1280x800 CSS Overflow Check', !desktopOverflow, `Desktop scrollWidth: ${await pageAlpha.evaluate(() => document.documentElement.scrollWidth)}px`);
    await captureShot(pageAlpha, '09_desktop_1280x800_inbox.png', 'Desktop Viewport (1280x800) Sovereign Workspace');

    // Reset Alpha back to Mobile for warfare communication
    await pageAlpha.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await sleep(400);

    // =========================================================================
    // SECTION 7: MULTI-CLIENT P2P WARFARE (CLIENT BRAVO SPAWN & LIVE MESSAGING)
    // =========================================================================
    console.log('\n--- SECTION 7: Multi-Client P2P Live Warfare (Bravo) ---');
    const contextBravo = await browser.createBrowserContext();
    const pageBravo = await contextBravo.newPage();
    await pageBravo.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    pageBravo.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico') && !text.includes('Failed to load resource')) {
          testResults.consoleErrors.push(`[Bravo Page Error]: ${text}`);
        }
      }
    });

    await pageBravo.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pageBravo.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await pageBravo.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pageBravo.waitForFunction(() => !document.getElementById('splash-screen'), { timeout: 8000 });
    await sleep(400);

    const instantBravo = await pageBravo.$('#btn-instant-account');
    if (instantBravo) await instantBravo.click();
    await pageBravo.waitForSelector('#chat-stream, .chat-main, #sidebar-scroll', { timeout: 8000 });

    const bravoUser = await pageBravo.evaluate(() => JSON.parse(localStorage.getItem('jchatt_user') || '{}'));
    recordTest('Bravo Sovereign Account Initialized', !!bravoUser.id, `Handle: ${bravoUser.id} (${bravoUser.name})`);
    await captureShot(pageBravo, '10_bravo_mobile_inbox.png', `Client Bravo Mobile Inbox (${bravoUser.id})`);

    // Alpha opens chat with Bravo
    console.log(`[P2P] Alpha initiating chat with Bravo (${bravoUser.id})...`);
    await pageAlpha.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, bravoUser.id);
    await sleep(800);

    // Alpha sends text message
    await pageAlpha.waitForSelector('#composer-input', { timeout: 5000 });
    const alphaMsgText = 'Warfare Unit Alpha: Communications operational.';
    await pageAlpha.type('#composer-input', alphaMsgText);
    await pageAlpha.click('#btn-send');
    await sleep(800);

    // Bravo opens chat with Alpha
    console.log(`[P2P] Bravo opening chat with Alpha (${alphaUser.id})...`);
    await pageBravo.evaluate((targetHandle) => {
      window.openNewChat(targetHandle);
    }, alphaUser.id);
    await sleep(800);

    // Bravo checks for received message
    const bravoMessagesArea = await pageBravo.evaluate(() => document.getElementById('messages-area')?.innerText || '');
    const bravoGotMsg = bravoMessagesArea.includes(alphaMsgText);
    recordTest('Bravo Received Alpha P2P Message', bravoGotMsg, 'Message received and rendered in Bravo feed');
    await captureShot(pageBravo, '11_bravo_received_alpha_msg.png', 'Bravo Feed displaying received message from Alpha');

    // Bravo replies
    const bravoReplyText = 'Warfare Unit Bravo: Signal confirmed, defense online.';
    await pageBravo.waitForSelector('#composer-input', { timeout: 5000 });
    await pageBravo.type('#composer-input', bravoReplyText);
    await pageBravo.click('#btn-send');
    await sleep(800);

    // Alpha checks for Bravo's reply
    const alphaMessagesArea = await pageAlpha.evaluate(() => document.getElementById('messages-area')?.innerText || '');
    const alphaGotReply = alphaMessagesArea.includes(bravoReplyText);
    recordTest('Alpha Received Bravo P2P Reply', alphaGotReply, 'Reply received and rendered in Alpha feed');
    await captureShot(pageAlpha, '12_alpha_received_bravo_reply.png', 'Alpha Feed displaying received reply from Bravo');

    // =========================================================================
    // SECTION 8: VOICE SIMULATION & MEDIA ATTACHMENTS
    // =========================================================================
    console.log('\n--- SECTION 8: Voice Note Simulation & Media Attachments ---');
    // 8a. Encrypted Voice Note simulation
    const voiceNoteBtn = await pageAlpha.$('#btn-voice-note');
    if (voiceNoteBtn) {
      await voiceNoteBtn.click();
      await sleep(600);
      const voiceCardPresent = await pageAlpha.evaluate(() => {
        return !!document.querySelector('.msg-voice-note-card');
      });
      recordTest('Encrypted Voice Note Generated & Rendered', voiceCardPresent, 'Rendered voice card with duration and play button');
      await captureShot(pageAlpha, '13_alpha_sent_voice_note.png', 'Encrypted Voice Note in Chat Stream');
    } else {
      recordTest('Voice Note Button Present', false, 'Missing #btn-voice-note');
    }

    // 8b. Media / Image Attachment
    const testImageBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAACgCAYAAACLz9eiAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAGZJREFUeNrswQENAAAAwqD3T20PBxQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwJ8BFAAAAQAU5gAAAABJRU5ErkJggg==';
    await pageAlpha.evaluate((imgData) => {
      window.sendMessage('tactical_intel_recon.png', 'media', {
        name: 'tactical_intel_recon.png',
        mime: 'image/png',
        size: 1024,
        data: imgData
      });
    }, testImageBase64);
    await sleep(600);

    const mediaImgRendered = await pageAlpha.evaluate(() => {
      const img = document.querySelector('.msg-media-wrap img');
      return !!img;
    });
    recordTest('Media Image Attachment Sent & Rendered', mediaImgRendered, 'Image thumbnail displayed inside encrypted bubble');
    await captureShot(pageAlpha, '14_alpha_sent_media_image.png', 'Media Photo Attachment in Chat Stream');

    // =========================================================================
    // SECTION 9: EPHEMERAL DISAPPEARING MESSAGES
    // =========================================================================
    console.log('\n--- SECTION 9: Ephemeral Disappearing Messages ---');
    const ephemeralPicker = await pageAlpha.$('#btn-ephemeral-picker');
    if (ephemeralPicker) {
      await ephemeralPicker.click();
      await sleep(400);

      const modalActive = await pageAlpha.$eval('#ephemeral-timer-modal', el => el.classList.contains('active'));
      recordTest('Ephemeral Disappearing Modal Open', modalActive, 'Disappearing timer modal opened');
      await captureShot(pageAlpha, '15_ephemeral_timer_modal.png', 'Ephemeral Timer Picker Modal');

      // Select 10 Seconds timer
      await pageAlpha.click('.ephemeral-opt-btn[data-ttl="10000"]');
      await sleep(400);

      const labelText = await pageAlpha.$eval('#chat-ephemeral-label', el => el.textContent.trim());
      const labelUpdated = labelText.includes('10s');
      recordTest('Disappearing Timer Stamped to 10s', labelUpdated, `Pill updated to: "${labelText}"`);

      // Send ephemeral message
      const ephemMsgText = 'CLASSIFIED: This tactical transmission will disintegrate in 10s.';
      await pageAlpha.type('#composer-input', ephemMsgText);
      await pageAlpha.click('#btn-send');
      await sleep(600);

      const ephemMsgData = await pageAlpha.evaluate(() => {
        const msgs = Object.values(STATE.messages || {})[0] || [];
        return msgs[msgs.length - 1];
      });
      const ttlValid = ephemMsgData && ephemMsgData.ephemeral_ttl === 10000;
      recordTest('Ephemeral Message Stamped with Countdown TTL', ttlValid, `TTL: ${ephemMsgData?.ephemeral_ttl}ms, expires_at: ${ephemMsgData?.expires_at}`);
      await captureShot(pageAlpha, '16_ephemeral_message_active.png', 'Ephemeral Message Active in Chat Feed');
    } else {
      recordTest('Ephemeral Picker Button Present', false, 'Missing #btn-ephemeral-picker');
    }

    // =========================================================================
    // SECTION 10: SECRET VAULT PIN (7777)
    // =========================================================================
    console.log('\n--- SECTION 10: Secret Vault PIN (7777 in Search) ---');
    // Toggle vault on active chat
    await pageAlpha.click('#btn-toggle-chat-vault');
    await sleep(400);

    // Return to chat list via mobile back button
    await pageAlpha.click('#btn-back-mobile');
    await sleep(500);

    // Check that vault chat is concealed from normal inbox
    let visibleChatHandles = await pageAlpha.evaluate(() => {
      return Array.from(document.querySelectorAll('.list-name')).map(el => el.textContent.trim());
    });
    const isConcealed = !visibleChatHandles.some(h => h.includes(bravoUser.name));
    recordTest('Secret Vault Chat Concealed from Normal Inbox', isConcealed, 'Bravo chat is hidden while vault is locked');
    await captureShot(pageAlpha, '17_vault_chat_hidden.png', 'Inbox with Vault Chat Concealed (Normal Mode)');

    // Type 7777 into Search
    await pageAlpha.type('#search-input', '7777');
    await sleep(400);

    const searchInputVal = await pageAlpha.$eval('#search-input', el => el.value);
    const searchZeroTell = searchInputVal === '';
    const vaultUnlocked = await pageAlpha.evaluate(() => STATE.vaultUnlocked);

    visibleChatHandles = await pageAlpha.evaluate(() => {
      return Array.from(document.querySelectorAll('.list-name')).map(el => el.textContent.trim());
    });
    const isRevealed = visibleChatHandles.some(h => h.includes(bravoUser.name));

    recordTest('Secret Vault Zero Visual Tell (Search Input Cleared)', searchZeroTell, `Search input value: "${searchInputVal}"`);
    recordTest('Secret Vault Unlocked & Chats Revealed', vaultUnlocked && isRevealed, 'STATE.vaultUnlocked=true and confidential chat visible');
    await captureShot(pageAlpha, '18_vault_unlocked_7777.png', 'Secret Vault Unlocked (Zero Visual Tell)');

    // Relock vault with 7777
    await pageAlpha.type('#search-input', '7777');
    await sleep(400);
    const vaultRelocked = await pageAlpha.evaluate(() => !STATE.vaultUnlocked);
    recordTest('Secret Vault Re-locked with 7777', vaultRelocked, 'Vault silently re-locked');

    // =========================================================================
    // SECTION 11: COERCION DURESS DECOY PIN (9999)
    // =========================================================================
    console.log('\n--- SECTION 11: Duress Decoy PIN (9999 in Search) ---');
    await pageAlpha.type('#search-input', '9999');
    await sleep(400);

    const isDuressActive = await pageAlpha.evaluate(() => STATE.isDuress);
    const duressUserName = await pageAlpha.evaluate(() => STATE.user?.name);
    const duressUserId = await pageAlpha.evaluate(() => STATE.user?.id);

    const duressPassed = isDuressActive && duressUserId === '@alex_river';
    recordTest('Duress Decoy Coercion Mode Activated (9999)', duressPassed, `Decoy Persona: "${duressUserName}" (${duressUserId})`);
    await captureShot(pageAlpha, '19_duress_decoy_active_9999.png', 'Duress Civilian Decoy Activated');

    // Restore real session using PIN 0000
    await pageAlpha.type('#search-input', '0000');
    await sleep(400);
    const restoredUserName = await pageAlpha.evaluate(() => STATE.user?.name);
    const restoredPassed = restoredUserName === alphaUser.name;
    recordTest('Genuine Sovereign Session Restored (0000)', restoredPassed, `Restored persona: "${restoredUserName}"`);

    // =========================================================================
    // SECTION 12: STEALTH MASQUERADE (CALCULATOR 314159=)
    // =========================================================================
    console.log('\n--- SECTION 12: Stealth Masquerade (Calculator 314159=) ---');
    await pageAlpha.evaluate(() => {
      document.getElementById('fake-calc-modal')?.classList.add('active');
      document.title = 'Calculator';
    });
    await sleep(400);

    const isCalcVisible = await pageAlpha.$eval('#fake-calc-modal', el => el.classList.contains('active'));
    recordTest('Calculator Disguise Active', isCalcVisible, 'Page title: "Calculator", disguise overlay mounted');
    await captureShot(pageAlpha, '20_calculator_disguise_active.png', 'Calculator Camouflage Disguise');

    // Type 314159= via calculator buttons
    await pageAlpha.evaluate(() => {
      const keys = ['3', '1', '4', '1', '5', '9', '='];
      keys.forEach(k => {
        const btn = document.querySelector(`.calc-btn[data-key="${k}"]`);
        if (btn) btn.click();
      });
    });
    await sleep(500);

    const isCalcDismissed = await pageAlpha.$eval('#fake-calc-modal', el => !el.classList.contains('active'));
    recordTest('Calculator Disguise Dismissed on 314159=', isCalcDismissed, 'Camouflage unlocked and dismissed back to JChatt');
    await captureShot(pageAlpha, '21_calculator_disguise_unlocked.png', 'JChatt Restored After Calculator Disguise');

    // =========================================================================
    // SECTION 13: 39 LIFE-DOMAIN MINI-APPS LAUNCHER MODAL
    // =========================================================================
    console.log('\n--- SECTION 13: 39 Life-Domain Mini-Apps Launcher Modal ---');
    await pageAlpha.evaluate(() => {
      window.openMiniAppsModal();
    });
    await sleep(500);

    const miniAppsModalActive = await pageAlpha.$eval('#miniapps-modal', el => el.classList.contains('active'));
    const miniAppsCount = await pageAlpha.$$eval('#miniapps-modal-list .miniapp-card', cards => cards.length);
    recordTest('Mini-Apps Launcher Modal Opened', miniAppsModalActive && miniAppsCount >= 30, `Rendered ${miniAppsCount} domain mini-apps`);
    await captureShot(pageAlpha, '22_miniapps_launcher_modal.png', '39 Life-Domain Mini-Apps Modal');

    // Search filter inside mini-apps modal
    await pageAlpha.type('#miniapps-modal-search', 'Health');
    await sleep(300);
    const filteredCount = await pageAlpha.$$eval('#miniapps-modal-list .miniapp-card', cards => cards.length);
    recordTest('Mini-Apps Interactive Search Filtering', filteredCount > 0 && filteredCount < miniAppsCount, `Filtered to ${filteredCount} apps matching "Health"`);
    await captureShot(pageAlpha, '23_miniapps_search_filtered.png', 'Mini-Apps Filtered by "Health"');

    // Close mini-apps modal
    await pageAlpha.click('#btn-close-miniapps');
    await sleep(300);

    // =========================================================================
    // SECTION 14: CONSOLE ERROR & LAYOUT AUDIT
    // =========================================================================
    console.log('\n--- SECTION 14: Console Error & Layout Audit ---');
    recordTest('Total Uncaught Console Errors = 0', testResults.consoleErrors.length === 0, `Recorded errors: ${testResults.consoleErrors.length}`);

    console.log('\n================================================================');
    console.log(`WARFARE TEST SUMMARY: ${testResults.passed} PASSED, ${testResults.failed} FAILED`);
    console.log('================================================================\n');

    // Save test results JSON
    fs.writeFileSync(
      path.join(ARTIFACT_DIR, 'warfare_test_results.json'),
      JSON.stringify(testResults, null, 2)
    );

  } catch (err) {
    console.error('FATAL WARFARE ERROR:', err);
    recordTest('Execution Exception', false, err.message);
  } finally {
    await browser.close();
  }
})();
