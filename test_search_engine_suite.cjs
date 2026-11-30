const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\e8272c33-bad4-4b73-9c8e-0a8676fa11a5';

function log(step, msg) {
  console.log(`[TEST STEP ${step}] ${msg}`);
}

async function saveScreen(page, filename) {
  const p = path.join(ARTIFACTS_DIR, filename);
  await page.screenshot({ path: p, fullPage: false });
  console.log(`   📸 Saved screenshot: ${filename}`);
}

(async () => {
  log(1, 'Launching Chrome with Puppeteer Core...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-fake-ui-for-media-stream']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  page.on('console', msg => {
    if (msg.type() === 'error') console.log(`   [PAGE ERROR] ${msg.text()}`);
  });

  try {
    log(2, 'Navigating to http://localhost:5173/?user=alice ...');
    await page.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));

    log(3, 'Checking window.SearchEngine presence and API...');
    const seVersion = await page.evaluate(() => window.SearchEngine ? window.SearchEngine.version : null);
    console.log(`   window.SearchEngine version: ${seVersion}`);
    if (!seVersion) throw new Error('window.SearchEngine is not defined!');

    log(4, 'Populating multi-chat test fixtures (messages, URLs, photo attachments, voice memos)...');
    await page.evaluate(() => {
      // Create contacts
      if (!window.CHATS.some(c => c.id === 'peer_bob')) {
        window.CHATS.push({
          id: 'peer_bob',
          n: 'Bob Vance',
          avatarUrl: '/images/avatars/human/avatar_03.png',
          h: '@bob',
          t: '10:30 AM',
          u: 0,
          last: 'Catch you later',
          online: true,
          isPeer: true
        });
      }

      if (!window.CHATS.some(c => c.id === 'peer_charlie')) {
        window.CHATS.push({
          id: 'peer_charlie',
          n: 'Charlie Green',
          avatarUrl: '/images/avatars/human/avatar_04.png',
          h: '@charlie',
          t: 'Yesterday',
          u: 0,
          last: 'The sovereign design is ready',
          online: false,
          isPeer: true
        });
      }

      // Seed Bob's chat with text messages, URLs, media, voice
      window.MSGS['peer_bob'] = [
        ['in', 'Good morning Alice! Have you reviewed the quantum ratchet architecture?', '09:15 AM', 'read', 'msg_bob_1'],
        ['out', 'Yes! Look at our documentation at https://jchatt.org/whitepaper and repo https://github.com/jchatt/ratchet', '09:16 AM', 'read', 'msg_alice_1'],
        ['in', 'Awesome! Here is the latest system benchmark photo', '09:17 AM', 'read', 'msg_bob_2'],
        ['in', 'img_attachment:/images/logo/icon.png', '09:17 AM', 'read', 'msg_bob_img_1'],
        ['in', 'voice_memo:0:15|data:audio/wav;base64,dummy', '09:18 AM', 'read', 'msg_bob_voice_1'],
        ['out', 'polar_bear_sticker:/images/stickers/bear_01.png', '09:19 AM', 'read', 'msg_alice_stick_1'],
        ['in', 'Let us meet tomorrow at 10 AM to finalize the sovereign release.', '09:20 AM', 'read', 'msg_bob_3']
      ];

      // Seed Charlie's chat
      window.MSGS['peer_charlie'] = [
        ['in', 'Alice, check out our new blog post at https://sovereign-mesh.net/updates for security audits', 'Yesterday', 'delivered', 'msg_charlie_1'],
        ['out', 'I verified the cryptographic signature on https://sovereign-mesh.net/keys', 'Yesterday', 'delivered', 'msg_charlie_2']
      ];

      // Re-render
      window.render();
    });

    await new Promise(r => setTimeout(r, 600));

    log(5, 'Testing URL / Link Extraction across all chats...');
    const extractedLinks = await page.evaluate(() => window.SearchEngine.getAllLinks());
    console.log(`   Found ${extractedLinks.length} extracted URLs:`);
    extractedLinks.forEach(l => console.log(`     - [${l.domain}] ${l.url} (from ${l.senderName} in ${l.chatName})`));

    if (extractedLinks.length < 3) {
      throw new Error(`Expected at least 3 extracted URLs, found ${extractedLinks.length}`);
    }

    log(6, 'Testing Deep Full-Text Message Search for keyword "quantum"...');
    const msgResults = await page.evaluate(() => window.SearchEngine.searchMessages('quantum'));
    console.log(`   Found ${msgResults.length} message matches for "quantum":`);
    msgResults.forEach(m => console.log(`     - [${m.senderName} in ${m.chatName} (${m.chatId})]: "${m.rawSnippet}"`));

    if (msgResults.length === 0) {
      throw new Error('Expected deep message search to find "quantum" message!');
    }
    if (!msgResults[0].snippetHtml.includes('<mark class="search-highlight">')) {
      throw new Error('Expected snippet to contain search-highlight mark!');
    }

    log(7, 'Testing UI Search Box Typing and Category Tabs...');
    // Focus search input and type "quantum"
    await page.focus('#chatSearchInput');
    await page.type('#chatSearchInput', 'quantum');
    await new Promise(r => setTimeout(r, 400));

    // Verify filter tabs are rendered in DOM
    const hasFilterBar = await page.$('#seFilterTabs');
    console.log(`   Filter bar rendered: ${!!hasFilterBar}`);
    if (!hasFilterBar) throw new Error('#seFilterTabs not found!');

    // Check rendered results
    const resultsCount = await page.evaluate(() => {
      return document.querySelectorAll('.se-result-item, .wa-chat-item').length;
    });
    console.log(`   Rendered result items count: ${resultsCount}`);
    if (resultsCount === 0) throw new Error('Expected rendered search results in DOM!');

    await saveScreen(page, 'search_01_keyword_quantum.png');

    log(8, 'Testing Tab Switch to [Links] category in UI...');
    await page.click('button[data-se-tab="links"]');
    await new Promise(r => setTimeout(r, 400));

    const linkCardsCount = await page.evaluate(() => document.querySelectorAll('.se-link-card').length);
    console.log(`   Rendered link cards in [Links] tab: ${linkCardsCount}`);

    // Now clear search query in search box to see ALL links
    await page.evaluate(() => window.SearchEngine.setQuery(''));
    await new Promise(r => setTimeout(r, 400));

    const allLinksCount = await page.evaluate(() => document.querySelectorAll('.se-link-card').length);
    console.log(`   Rendered all link cards when query is empty: ${allLinksCount}`);
    if (allLinksCount < 3) throw new Error('Expected multiple link cards in [Links] tab!');

    await saveScreen(page, 'search_02_links_tab.png');

    log(9, 'Testing Tab Switch to [Media / Photos] and [Voice]...');
    await page.click('button[data-se-tab="media"]');
    await new Promise(r => setTimeout(r, 400));
    const mediaCount = await page.evaluate(() => document.querySelectorAll('.se-result-item').length);
    console.log(`   Media items in [Media / Photos] tab: ${mediaCount}`);
    if (mediaCount === 0) throw new Error('Expected media items in [Media] tab!');
    await saveScreen(page, 'search_03_media_tab.png');

    await page.click('button[data-se-tab="voice"]');
    await new Promise(r => setTimeout(r, 400));
    const voiceCount = await page.evaluate(() => document.querySelectorAll('.se-result-item').length);
    console.log(`   Voice items in [Voice] tab: ${voiceCount}`);
    if (voiceCount === 0) throw new Error('Expected voice items in [Voice] tab!');
    await saveScreen(page, 'search_04_voice_tab.png');

    log(10, 'Testing Jump-to-Message Navigation...');
    // Switch to [Messages] tab with query "finalize"
    await page.evaluate(() => {
      window.SearchEngine.setCategory('messages');
      window.SearchEngine.setQuery('finalize');
    });
    await new Promise(r => setTimeout(r, 400));

    // Verify search result item exists
    const jumpItem = await page.$('.se-result-item[data-se-jump="peer_bob"]');
    if (!jumpItem) throw new Error('Expected search result item with data-se-jump="peer_bob"');

    // Currently active chat before jump:
    const activeChatBefore = await page.evaluate(() => window.STATE.chatId);
    console.log(`   Active chat before jump: ${activeChatBefore}`);

    // Click search result to trigger jump!
    log(11, 'Clicking search result to jump to Bob\'s chat and target message...');
    await jumpItem.click();

    // Wait for jump navigation and animation
    await new Promise(r => setTimeout(r, 400));

    const activeChatAfter = await page.evaluate(() => window.STATE.chatId);
    console.log(`   Active chat after jump: ${activeChatAfter}`);
    if (activeChatAfter !== 'peer_bob') {
      throw new Error(`Expected active chat to be 'peer_bob', got '${activeChatAfter}'`);
    }

    // Verify target message bubble is centered and has search-flash-highlight class
    const highlightState = await page.evaluate(() => {
      const highlighted = document.querySelector('.search-flash-highlight');
      if (!highlighted) return { hasHighlight: false };
      return {
        hasHighlight: true,
        text: highlighted.textContent,
        msgId: highlighted.dataset.msgid,
        classes: highlighted.className
      };
    });

    console.log(`   Highlight flash status:`, highlightState);
    if (!highlightState.hasHighlight) {
      throw new Error('Target message bubble did not receive .search-flash-highlight class!');
    }

    await saveScreen(page, 'search_05_jump_to_message_flash.png');

    log(12, 'Testing Clear Search functionality...');
    await page.evaluate(() => window.SearchEngine.clearSearch());
    await new Promise(r => setTimeout(r, 300));

    const restoredChatItems = await page.evaluate(() => document.querySelectorAll('.wa-chat-item').length);
    console.log(`   Restored chat items count after clear: ${restoredChatItems}`);
    if (restoredChatItems === 0) throw new Error('Regular chat items not restored after clearSearch!');

    log(13, 'ALL SEARCH ENGINE CAPABILITIES VERIFIED 100% WITH ZERO ERRORS!');
  } catch (err) {
    console.error('❌ TEST FAILED:', err);
    await saveScreen(page, 'search_error_state.png');
    process.exit(1);
  } finally {
    await browser.close();
    process.exit(0);
  }
})();
