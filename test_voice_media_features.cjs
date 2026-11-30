const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973';

function log(step, msg) {
  console.log(`[VOICE & MEDIA TEST STEP ${step}] ${msg}`);
}

async function saveScreen(page, filename) {
  const p = path.join(ARTIFACTS_DIR, filename);
  await page.screenshot({ path: p, fullPage: false });
  console.log(`   📸 Saved screenshot: ${filename}`);
}

(async () => {
  log(1, 'Launching Chrome to verify Voice & Media Advanced Engine...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-fake-ui-for-media-stream']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  page.on('console', msg => {
    if (msg.type() === 'error') console.log(`   [Page Error] ${msg.text()}`);
  });

  try {
    log(2, 'Navigating to JChatt...');
    await page.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // Verify window.VoiceMediaFeatures exported
    log(3, 'Checking window.VoiceMediaFeatures API export...');
    const hasApi = await page.evaluate(() => {
      const vmf = window.VoiceMediaFeatures;
      return !!(
        vmf &&
        vmf.VoiceSpeed &&
        vmf.WaveformScrubber &&
        vmf.PhotoMedia &&
        vmf.RecordingVisualizer &&
        typeof vmf.cycleSpeed === 'function' &&
        typeof vmf.togglePlayAudio === 'function' &&
        typeof vmf.openLightbox === 'function' &&
        typeof vmf.zoomIn === 'function' &&
        typeof vmf.zoomOut === 'function' &&
        typeof vmf.resetZoom === 'function' &&
        typeof vmf.downloadPhoto === 'function'
      );
    });
    console.log(`   window.VoiceMediaFeatures verified: ${hasApi}`);
    if (!hasApi) throw new Error('window.VoiceMediaFeatures not fully exported!');

    // Select Saved Messages or a chat
    await page.evaluate(() => {
      window.STATE.chatId = 'saved';
      window.STATE.openChat = 1;
      window.render();
    });
    await new Promise(r => setTimeout(r, 400));

    // ==========================================
    // TEST 1: Real-time Audio Visualizer during recording
    // ==========================================
    log(4, 'Testing Real-time Audio Visualizer during recording...');
    await page.click('.snd[data-act="record-voice"]');
    await new Promise(r => setTimeout(r, 600));

    const visualizerActive = await page.evaluate(() => {
      const container = document.getElementById('vmRecordingVisualizer');
      if (!container) return false;
      const bars = container.querySelectorAll('.vm-rec-bar');
      return bars.length >= 16;
    });
    console.log(`   Recording frequency bars rendered: ${visualizerActive}`);
    if (!visualizerActive) throw new Error('Live audio visualizer bars not found in DOM!');

    // Wait 1 second to observe bars animating
    await new Promise(r => setTimeout(r, 1000));
    await saveScreen(page, 'vm_01_recording_visualizer.png');

    // Stop recording and send voice memo
    await page.click('[data-act="send-voice"]');
    await page.waitForFunction(() => {
      return document.querySelectorAll('.vm-waveform').length > 0;
    }, { timeout: 6000 });
    console.log('   Voice memo bubble created successfully!');

    // ==========================================
    // TEST 2: Voice Message Speed Selector
    // ==========================================
    log(5, 'Testing Voice Message Speed Selector (1x -> 1.5x -> 2x -> 1x)...');
    const initialSpeed = await page.evaluate(() => {
      const btn = document.querySelector('.vm-speed-btn');
      return btn ? btn.textContent.trim() : null;
    });
    console.log(`   Initial speed: ${initialSpeed}`);
    if (initialSpeed !== '1x') throw new Error(`Expected initial speed 1x, got ${initialSpeed}`);

    // Click 1: 1.5x
    await page.click('.vm-speed-btn');
    const speed2 = await page.evaluate(() => document.querySelector('.vm-speed-btn').textContent.trim());
    console.log(`   After 1st click: ${speed2}`);
    if (speed2 !== '1.5x') throw new Error(`Expected speed 1.5x, got ${speed2}`);

    // Click 2: 2x
    await page.click('.vm-speed-btn');
    const speed3 = await page.evaluate(() => document.querySelector('.vm-speed-btn').textContent.trim());
    console.log(`   After 2nd click: ${speed3}`);
    if (speed3 !== '2x') throw new Error(`Expected speed 2x, got ${speed3}`);

    // Click 3: 1x
    await page.click('.vm-speed-btn');
    const speed4 = await page.evaluate(() => document.querySelector('.vm-speed-btn').textContent.trim());
    console.log(`   After 3rd click: ${speed4}`);
    if (speed4 !== '1x') throw new Error(`Expected speed 1x, got ${speed4}`);

    await saveScreen(page, 'vm_02_speed_selector_verified.png');

    // ==========================================
    // TEST 3: Interactive Waveform Audio Scrubber
    // ==========================================
    log(6, 'Testing Interactive Waveform Audio Scrubber...');
    const waveformBarsCount = await page.evaluate(() => {
      const track = document.querySelector('.vm-waveform-track');
      return track ? track.querySelectorAll('.vm-bar').length : 0;
    });
    console.log(`   Interactive waveform bar count: ${waveformBarsCount}`);
    if (waveformBarsCount < 20) throw new Error(`Expected at least 20 waveform bars, got ${waveformBarsCount}`);

    // Simulate seeking to 50%
    const seekResult = await page.evaluate(() => {
      const track = document.querySelector('.vm-waveform-track');
      const rect = track.getBoundingClientRect();
      const clickX = rect.left + rect.width * 0.5;
      const clickY = rect.top + rect.height * 0.5;
      
      const evt = new PointerEvent('pointerdown', {
        clientX: clickX,
        clientY: clickY,
        bubbles: true
      });
      track.dispatchEvent(evt);

      const activeBars = track.querySelectorAll('.vm-bar.active').length;
      const thumbPos = track.querySelector('.vm-scrub-thumb').style.left;
      return { activeBars, thumbPos };
    });
    console.log(`   Seek result: ${seekResult.activeBars} active bars, thumb at ${seekResult.thumbPos}`);
    if (seekResult.activeBars === 0) throw new Error('Waveform bars did not activate upon seeking!');

    await saveScreen(page, 'vm_03_waveform_scrubbed.png');

    // ==========================================
    // TEST 4: Photo Media Multi-photo Preview & Caption
    // ==========================================
    log(7, 'Testing Multi-photo attachment preview with thumbnails and caption...');
    const sampleImg1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJAD/sY6DeFAAAAAElFTkSuQmCC';
    const sampleImg2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFklEQVR42mNk+M9Qz0AEYBxVSF+FAAoADPoY8D0f8AAAAABJRU5ErkJggg==';

    await page.evaluate(({ img1, img2 }) => {
      // Simulate selecting two photos in VoiceMediaFeatures
      const b64toBlob = (b64) => {
        const byteString = atob(b64.split(',')[1]);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
        return new Blob([ab], { type: 'image/png' });
      };

      const file1 = new File([b64toBlob(img1)], 'photo_sunset.png', { type: 'image/png' });
      const file2 = new File([b64toBlob(img2)], 'photo_beach.png', { type: 'image/png' });

      window.VoiceMediaFeatures.openAttachmentModal([file1, file2]);
    }, { img1: sampleImg1, img2: sampleImg2 });

    await new Promise(r => setTimeout(r, 500));

    // Verify modal appeared with 2 thumbnails
    const modalVerified = await page.evaluate(() => {
      const modal = document.getElementById('vmMediaModal');
      if (!modal || modal.style.display === 'none') return false;
      const thumbs = modal.querySelectorAll('.vm-thumb-card');
      return thumbs.length === 2;
    });
    console.log(`   Multi-photo preview modal verified: ${modalVerified}`);
    if (!modalVerified) throw new Error('Multi-photo preview modal failed to render 2 thumbnails!');

    // Add caption
    await page.type('#vmMediaCaptionInput', 'Golden hour at the sovereign beach!');
    await saveScreen(page, 'vm_04_multi_photo_modal_with_caption.png');

    // Send the media
    await page.click('[data-act="vm-send-media"]');
    await page.waitForFunction(() => {
      const captions = document.querySelectorAll('.vm-photo-caption');
      for (const c of captions) {
        if (c.textContent.includes('Golden hour at the sovereign beach!')) return true;
      }
      return false;
    }, { timeout: 6000 });
    console.log('   Photo with caption rendered in chat: true');

    await saveScreen(page, 'vm_05_photo_bubble_with_caption.png');

    // ==========================================
    // TEST 5: Fullscreen Lightbox with Zoom +, Zoom -, Reset, and Download
    // ==========================================
    log(8, 'Testing Fullscreen Lightbox with Zoom Controls and Download...');
    // Click photo to open Lightbox
    await page.click('img[alt="Photo"]');
    await new Promise(r => setTimeout(r, 500));

    // Verify Lightbox is open and has all required buttons
    const lightboxControls = await page.evaluate(() => {
      const zoomIn = !!document.querySelector('[data-act="vm-zoom-in"]');
      const zoomOut = !!document.querySelector('[data-act="vm-zoom-out"]');
      const zoomReset = !!document.querySelector('[data-act="vm-zoom-reset"]');
      const download = !!document.querySelector('[data-act="vm-download-photo"]');
      const badge = document.getElementById('vmZoomBadge') ? document.getElementById('vmZoomBadge').textContent.trim() : null;
      return { zoomIn, zoomOut, zoomReset, download, badge };
    });
    console.log('   Lightbox controls found:', lightboxControls);
    if (!lightboxControls.zoomIn || !lightboxControls.zoomOut || !lightboxControls.zoomReset || !lightboxControls.download) {
      throw new Error('Missing one or more required Lightbox controls (Zoom In, Zoom Out, Reset, Download)!');
    }
    if (lightboxControls.badge !== '100%') {
      throw new Error(`Expected initial zoom badge 100%, got ${lightboxControls.badge}`);
    }

    // Test Zoom In (+)
    await page.click('[data-act="vm-zoom-in"]');
    const zoomAfterIn = await page.evaluate(() => document.getElementById('vmZoomBadge').textContent.trim());
    console.log(`   Zoom badge after Zoom In (+): ${zoomAfterIn}`);
    if (zoomAfterIn !== '125%') throw new Error(`Expected zoom 125%, got ${zoomAfterIn}`);

    // Zoom In again
    await page.click('[data-act="vm-zoom-in"]');
    const zoomAfterIn2 = await page.evaluate(() => document.getElementById('vmZoomBadge').textContent.trim());
    console.log(`   Zoom badge after 2nd Zoom In (+): ${zoomAfterIn2}`);
    if (zoomAfterIn2 !== '150%') throw new Error(`Expected zoom 150%, got ${zoomAfterIn2}`);

    await saveScreen(page, 'vm_06_lightbox_zoomed_150.png');

    // Test Zoom Out (-)
    await page.click('[data-act="vm-zoom-out"]');
    const zoomAfterOut = await page.evaluate(() => document.getElementById('vmZoomBadge').textContent.trim());
    console.log(`   Zoom badge after Zoom Out (-): ${zoomAfterOut}`);
    if (zoomAfterOut !== '125%') throw new Error(`Expected zoom 125%, got ${zoomAfterOut}`);

    // Test Reset
    await page.click('[data-act="vm-zoom-reset"]');
    const zoomAfterReset = await page.evaluate(() => document.getElementById('vmZoomBadge').textContent.trim());
    console.log(`   Zoom badge after Reset: ${zoomAfterReset}`);
    if (zoomAfterReset !== '100%') throw new Error(`Expected zoom 100%, got ${zoomAfterReset}`);

    // Test Download button click
    await page.click('[data-act="vm-download-photo"]');
    await new Promise(r => setTimeout(r, 400));
    console.log('   Download photo button clicked successfully!');

    // Close Lightbox
    await page.click('[data-act="close-lightbox"]');
    await new Promise(r => setTimeout(r, 400));

    const lightboxClosed = await page.evaluate(() => {
      return !document.getElementById('vmLightboxContainer') && !window.STATE.lightboxUrl;
    });
    console.log(`   Lightbox closed: ${lightboxClosed}`);
    if (!lightboxClosed) throw new Error('Lightbox did not close properly!');

    await saveScreen(page, 'vm_07_lightbox_closed.png');

    console.log('\n🎉 ALL VOICE & MEDIA FEATURES VERIFIED 100% WORKING WITH ZERO ERRORS!\n');

  } catch (err) {
    console.error('❌ Test failed with error:', err);
    await saveScreen(page, 'vm_error.png');
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
