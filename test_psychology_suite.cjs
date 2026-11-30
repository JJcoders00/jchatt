const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\5530dee4-19ae-4b1b-97bc-28a5ab46208f';

function log(step, msg) {
  console.log(`[TEST STEP ${step}] ${msg}`);
}

async function saveScreen(page, filename) {
  const p = path.join(ARTIFACTS_DIR, filename);
  await page.screenshot({ path: p, fullPage: false });
  console.log(`   📸 Saved screenshot: ${filename}`);
}

(async () => {
  console.log('=== JCHATT BEHAVIORAL PSYCHOLOGY & DAILY RETENTION TEST SUITE ===\n');

  // 1. First test pure Node.js loading and unit mechanics
  log(1, 'Testing unit module export and Streak/Mascot logic in Node environment...');
  const RetentionModule = require('./features_psychology_retention.js');
  if (!RetentionModule) throw new Error('Failed to require features_psychology_retention.js');
  if (RetentionModule.version !== '2.0.0') throw new Error('Incorrect module version');

  // Test streak
  RetentionModule.Streak.resetForTesting(2);
  let streakData = RetentionModule.Streak.getData();
  console.log(`   Initial Test Streak: ${streakData.currentStreak} days`);
  if (streakData.currentStreak !== 2) throw new Error('Streak reset failed');

  // Test Mascot Moods
  const currentMood = RetentionModule.Mascot.getCurrentMood();
  console.log(`   Default Mascot Mood: ${currentMood.emoji} ${currentMood.label}`);
  if (!currentMood || !currentMood.label) throw new Error('Failed to get mascot mood');

  RetentionModule.Mascot.setMood('quantum_ready');
  const updatedMood = RetentionModule.Mascot.getCurrentMood();
  console.log(`   Updated Mascot Mood: ${updatedMood.emoji} ${updatedMood.label}`);
  if (updatedMood.id !== 'quantum_ready') throw new Error('Failed to update mood');

  // Test Wisdom Quotes
  const wisdom = RetentionModule.Mascot.getTodayWisdom();
  console.log(`   Daily Wisdom: "${wisdom.text}" — ${wisdom.author}`);
  if (!wisdom.text) throw new Error('Missing wisdom quote');

  // Test Privacy Health Score
  const score = RetentionModule.PrivacyScore.getScore();
  const pillars = RetentionModule.PrivacyScore.getPillars();
  console.log(`   Privacy Health Score: ${score}% (${pillars.length} pillars)`);
  if (score !== 100 || pillars.length !== 4) throw new Error('Privacy score mismatch');

  console.log('   ✅ Unit logic test passed!\n');

  // 2. Headless Chrome End-to-End Browser Tests
  log(2, 'Launching Headless Chrome to test browser micro-interactions and UI...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  page.on('console', msg => {
    if (msg.type() === 'error') console.log(`   [Browser ERR] ${msg.text()}`);
  });

  try {
    log(3, 'Opening JChatt in browser and injecting retention module...');
    await page.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // Inject features_psychology_retention.js directly into page
    const retentionScriptContent = fs.readFileSync(path.join(__dirname, 'features_psychology_retention.js'), 'utf-8');
    await page.evaluate((code) => {
      const s = document.createElement('script');
      s.textContent = code;
      document.body.appendChild(s);
    }, retentionScriptContent);

    // Verify window.PsychologyRetentionFeatures exists
    const hasModule = await page.evaluate(() => !!window.PsychologyRetentionFeatures);
    console.log(`   window.PsychologyRetentionFeatures loaded: ${hasModule}`);
    if (!hasModule) throw new Error('PsychologyRetentionFeatures not on window');

    await saveScreen(page, 'psychology_01_app_loaded.png');

    // Test 4: Verify Sovereign Streak & Mount Header Pill
    log(4, 'Testing UI Mounting and Streak Pill...');
    await page.evaluate(() => {
      window.PsychologyRetentionFeatures.Streak.resetForTesting(3);
      window.PsychologyRetentionFeatures.UI.mountAll();
    });
    await new Promise(r => setTimeout(r, 400));

    const streakPillExists = await page.evaluate(() => !!document.getElementById('sovStreakHeaderContainer'));
    console.log(`   Streak Pill mounted in sidebar header: ${streakPillExists}`);
    if (!streakPillExists) throw new Error('Streak header pill failed to mount');

    await saveScreen(page, 'psychology_02_streak_pill_mounted.png');

    // Test 5: Open Retention Hub Modal
    log(5, 'Opening Sovereign Retention Hub Modal...');
    await page.evaluate(() => {
      window.PsychologyRetentionFeatures.UI.openRetentionHubModal();
    });
    await new Promise(r => setTimeout(r, 500));

    const hasRetentionModal = await page.evaluate(() => !!document.getElementById('sovRetentionHubModal'));
    console.log(`   Retention Hub modal open: ${hasRetentionModal}`);
    if (!hasRetentionModal) throw new Error('Retention Hub modal failed to open');

    await saveScreen(page, 'psychology_03_retention_hub_modal.png');

    // Test 6: Cycle Mood in Modal
    log(6, 'Testing Mood Selector in Modal...');
    await page.evaluate(() => {
      const chip = document.querySelector('[data-mood="cozy_coder"]');
      if (chip) chip.click();
    });
    await new Promise(r => setTimeout(r, 400));

    const activeMood = await page.evaluate(() => window.PsychologyRetentionFeatures.Mascot.getCurrentMood().id);
    console.log(`   Active mood changed to: ${activeMood}`);
    if (activeMood !== 'cozy_coder') throw new Error('Mood did not update to cozy_coder');

    await saveScreen(page, 'psychology_04_mood_selected.png');

    // Test 7: Open Privacy Health Audit Modal
    log(7, 'Opening Privacy Health Audit Modal from Hub...');
    await page.evaluate(() => {
      window.PsychologyRetentionFeatures.UI.openPrivacyAuditModal();
    });
    await new Promise(r => setTimeout(r, 400));

    const hasAuditModal = await page.evaluate(() => !!document.getElementById('sovPrivacyAuditModal'));
    console.log(`   Privacy Audit modal open: ${hasAuditModal}`);
    if (!hasAuditModal) throw new Error('Privacy Audit modal failed to open');

    await saveScreen(page, 'psychology_05_privacy_audit_modal.png');

    // Close Modal
    await page.evaluate(() => window.PsychologyRetentionFeatures.UI.closeModal());
    await new Promise(r => setTimeout(r, 300));

    // Test 8: Quick Daily Sovereign Ping ("Send Wave 🐾")
    log(8, 'Testing Quick Daily Sovereign Ping (1-tap Send Wave)...');
    const waveResult = await page.evaluate(() => {
      return window.PsychologyRetentionFeatures.QuickPing.sendWave('saved');
    });
    console.log(`   Wave sent result:`, JSON.stringify(waveResult));
    if (!waveResult.success) throw new Error('Wave send failed');

    await new Promise(r => setTimeout(r, 500));
    await saveScreen(page, 'psychology_06_wave_sent_in_chat.png');

    // Test 9: Confetti Celebration Trigger
    log(9, 'Testing Milestone Confetti & Fanfare Celebration...');
    await page.evaluate(() => {
      const milestone = window.PsychologyRetentionFeatures.Streak.MILESTONES[1]; // 3-Day Bronze Sentinel
      window.PsychologyRetentionFeatures.Streak.triggerCelebration(milestone);
    });
    await new Promise(r => setTimeout(r, 500));

    const hasMilestoneModal = await page.evaluate(() => !!document.getElementById('sovMilestoneModal'));
    const hasConfetti = await page.evaluate(() => !!document.querySelector('.sov-confetti-canvas'));
    console.log(`   Milestone Modal open: ${hasMilestoneModal}, Confetti canvas active: ${hasConfetti}`);
    if (!hasMilestoneModal) throw new Error('Milestone celebration modal did not open');

    await saveScreen(page, 'psychology_07_milestone_confetti.png');

    // Test 10: Audio-Haptic Synthesizer validation (Verify all sound methods synthesize without throwing)
    log(10, 'Validating Web Audio synthesizers (sent, delivered, reaction, keypress, wave, celebration)...');
    const audioMethodsSuccess = await page.evaluate(() => {
      const ah = window.PsychologyRetentionFeatures.AudioHaptics;
      try {
        ah.playSent();
        ah.playDelivered();
        ah.playReaction();
        ah.playKeypress();
        ah.playWave();
        ah.playCelebration();
        ah.vibrate('success');
        return true;
      } catch (err) {
        return false;
      }
    });
    console.log(`   Audio-haptic synth methods executed cleanly: ${audioMethodsSuccess}`);
    if (!audioMethodsSuccess) throw new Error('Audio synthesizer threw error');

    console.log('\n🎉 ALL PSYCHOLOGY & DAILY RETENTION RETENTION TESTS PASSED PERFECTLY!\n');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
    await saveScreen(page, 'psychology_error.png');
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
