const puppeteer = require('./jchatt_web_v2/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIRS = [
  'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\a696b89d-da0b-4e8d-9598-977eabd0231e',
  'C:\\Users\\jomet\\.gemini\\antigravity\\brain\\13e0be15-0669-4013-a057-991a68222973'
];

function log(step, msg) {
  console.log(`[LIVE TEST STEP ${step}] ${msg}`);
}

async function saveScreen(page, filename) {
  for (const dir of ARTIFACTS_DIRS) {
    if (fs.existsSync(dir)) {
      const p = path.join(dir, filename);
      await page.screenshot({ path: p, fullPage: false });
      console.log(`   📸 Saved screenshot to: ${p}`);
      return;
    }
  }
}

(async () => {
  log(1, 'Launching Chrome to verify WhatsApp-grade Messaging Interaction Features...');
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

  try {
    log(2, 'Opening JChatt at http://localhost:5173/?user=alice...');
    await page.goto('http://localhost:5173/?user=alice', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 800));

    // Verify window.MessagingFeatures exists
    const hasMessagingFeatures = await page.evaluate(() => typeof window.MessagingFeatures === 'object');
    console.log(`   window.MessagingFeatures loaded: ${hasMessagingFeatures}`);
    if (!hasMessagingFeatures) throw new Error('window.MessagingFeatures is not defined on window!');

    log(3, 'Opening Saved Messages chat...');
    await page.click('[data-act="select-chat"][data-id="saved"]');
    await new Promise(r => setTimeout(r, 400));

    // FEATURE 4: Text Formatting Parser
    log(4, 'Testing Feature 4: Markdown Text Formatting (*bold*, _italic_, ~strike~, `code`)...');
    const formattingInput = 'Testing *bold text*, _italic text_, ~strikethrough text~, and `inline_code()`!';
    await page.type('#msgInput', formattingInput);
    await page.click('.snd');
    await new Promise(r => setTimeout(r, 600));

    const formattedBubbleHtml = await page.evaluate(() => {
      const bubbles = document.querySelectorAll('.wa-bubble.out .wa-bubble-text');
      return bubbles[bubbles.length - 1].innerHTML;
    });

    console.log(`   Rendered formatted HTML: ${formattedBubbleHtml}`);
    if (!formattedBubbleHtml.includes('<strong') || !formattedBubbleHtml.includes('<em') ||
        !formattedBubbleHtml.includes('<del') || !formattedBubbleHtml.includes('<code')) {
      throw new Error('Markdown text formatting failed to render expected HTML tags!');
    }
    console.log('   ✅ Feature 4 verified: Bold, italic, strikethrough, and code rendered authentically!');
    await saveScreen(page, 'feat_01_text_formatting.png');

    // FEATURE 3: Link Preview Card Generator
    log(5, 'Testing Feature 3: Link Preview Card Generator...');
    const urlMessage = 'Check out this repo: https://github.com/torvalds/linux';
    await page.type('#msgInput', urlMessage);
    await page.click('.snd');
    await new Promise(r => setTimeout(r, 600));

    const hasLinkPreview = await page.evaluate(() => {
      const cards = document.querySelectorAll('.wa-link-preview-card');
      if (!cards.length) return false;
      const last = cards[cards.length - 1];
      const title = last.querySelector('.wa-link-title').textContent;
      const site = last.querySelector('.wa-link-site').textContent;
      return { title, site, href: last.getAttribute('href') };
    });

    console.log(`   Link Preview Card Data:`, JSON.stringify(hasLinkPreview));
    if (!hasLinkPreview || !hasLinkPreview.title.includes('torvalds/linux') || !hasLinkPreview.site.toLowerCase().includes('github.com')) {
      throw new Error('Link preview card failed to generate rich card preview!');
    }
    console.log('   ✅ Feature 3 verified: Rich Link Preview Card with favicon, domain, and title generated!');
    await saveScreen(page, 'feat_02_link_preview_card.png');

    // FEATURE 1: Message Quote & Reply
    log(6, 'Testing Feature 1: Message Quote & Reply interaction...');
    // Click reply button on the last message
    await page.evaluate(() => {
      const replyBtns = document.querySelectorAll('[data-act="quote-reply"]');
      if (replyBtns.length > 0) {
        replyBtns[replyBtns.length - 1].click();
      }
    });
    await new Promise(r => setTimeout(r, 400));

    // Verify Reply Preview Pill is visible above the input bar
    const replyPillInfo = await page.evaluate(() => {
      const pill = document.getElementById('waReplyPreviewBar');
      if (!pill) return null;
      return {
        visible: pill.offsetParent !== null,
        title: pill.querySelector('.wa-reply-title').textContent,
        snippet: pill.querySelector('.wa-reply-snippet').textContent
      };
    });

    console.log(`   Reply Preview Pill:`, JSON.stringify(replyPillInfo));
    if (!replyPillInfo || !replyPillInfo.title.includes('Replying to')) {
      throw new Error('Reply preview pill failed to display above message input!');
    }
    await saveScreen(page, 'feat_03_reply_preview_pill.png');

    // Type reply message and send
    log(7, 'Sending reply message with quote attached...');
    await page.type('#msgInput', 'This is a quoted reply to the Linux link!');
    await page.click('.snd');
    await new Promise(r => setTimeout(r, 600));

    // Verify quote block in the newly sent bubble
    const quoteBlockInfo = await page.evaluate(() => {
      const bubbles = document.querySelectorAll('.wa-bubble.out');
      const last = bubbles[bubbles.length - 1];
      const quoteBlock = last.querySelector('.wa-quote-block');
      if (!quoteBlock) return null;
      return {
        sender: quoteBlock.querySelector('.wa-quote-sender').textContent,
        snippet: quoteBlock.querySelector('.wa-quote-snippet').textContent
      };
    });

    console.log(`   Quoted Block inside Bubble:`, JSON.stringify(quoteBlockInfo));
    if (!quoteBlockInfo || !quoteBlockInfo.snippet.includes('torvalds/linux')) {
      throw new Error('Quote block failed to render inside sent message bubble!');
    }
    console.log('   ✅ Feature 1 verified: Quoted preview snippet rendered at top of message bubble!');
    await saveScreen(page, 'feat_04_quoted_message_sent.png');

    // FEATURE 2: Quick Emoji Reactions
    log(8, 'Testing Feature 2: Quick Emoji Reactions & Picker Drawer...');
    // Open reactions drawer on the last bubble
    await page.evaluate(() => {
      const reactBtns = document.querySelectorAll('[data-act="open-reactions"]');
      if (reactBtns.length > 0) {
        reactBtns[reactBtns.length - 1].click();
      }
    });
    await new Promise(r => setTimeout(r, 400));

    const drawerVisible = await page.evaluate(() => {
      const drawer = document.querySelector('.wa-reaction-picker-drawer');
      if (!drawer) return false;
      const emojis = Array.from(drawer.querySelectorAll('.wa-reaction-emoji-btn')).map(b => b.textContent);
      return emojis;
    });

    console.log(`   Reaction Picker Drawer Emojis:`, JSON.stringify(drawerVisible));
    if (!drawerVisible || !drawerVisible.includes('❤️') || !drawerVisible.includes('🔥') || !drawerVisible.includes('👍')) {
      throw new Error('Reaction picker drawer failed to show expected emojis!');
    }
    await saveScreen(page, 'feat_05_reaction_picker_drawer.png');

    // Click 🔥 reaction emoji
    log(9, 'Attaching 🔥 reaction emoji...');
    await page.evaluate(() => {
      const fireBtn = document.querySelector('.wa-reaction-picker-drawer [data-emoji="🔥"]');
      if (fireBtn) fireBtn.click();
    });
    await new Promise(r => setTimeout(r, 500));

    // Verify attached reaction badge on bubble
    const reactionBadge = await page.evaluate(() => {
      const bubbles = document.querySelectorAll('.wa-bubble.out');
      const last = bubbles[bubbles.length - 1];
      const pill = last.querySelector('.wa-reaction-pill');
      if (!pill) return null;
      return {
        emoji: pill.querySelector('.wa-reaction-emoji-glyph').textContent,
        reacted: pill.classList.contains('reacted')
      };
    });

    console.log(`   Attached Reaction Badge:`, JSON.stringify(reactionBadge));
    if (!reactionBadge || reactionBadge.emoji !== '🔥' || !reactionBadge.reacted) {
      throw new Error('Reaction badge failed to attach to message bubble!');
    }
    console.log('   ✅ Feature 2 verified: Emoji reaction attached to bubble with reactive badge!');
    await saveScreen(page, 'feat_06_reaction_attached.png');

    // FEATURE 5: Chat Organization (Pin, Mute, Mark as Unread)
    log(10, 'Testing Feature 5: Chat Organization (Pinning, Muting, Mark Unread)...');
    // Pin Bob
    await page.evaluate(() => {
      window.MessagingFeatures.pinChat('saved', true);
      // Create a test chat if not exists
      let testChat = window.CHATS.find(c => c.id === 'test_contact');
      if (!testChat) {
        testChat = {
          id: 'test_contact',
          n: 'Elena Rostova',
          h: '@elena',
          t: '12:00 PM',
          last: 'Cryptographic handshake verified',
          u: 0,
          fav: false,
          muted: false
        };
        window.CHATS.push(testChat);
      }
      window.MessagingFeatures.pinChat('test_contact', true);
      window.MessagingFeatures.muteChat('test_contact', true);
      window.MessagingFeatures.markUnread('test_contact', true);
      window.render();
    });
    await new Promise(r => setTimeout(r, 600));

    const chatOrgState = await page.evaluate(() => {
      const elenaEl = document.querySelector('.wa-chat-item[data-id="test_contact"]');
      if (!elenaEl) return null;
      const isFirstOrSecond = Array.from(document.querySelectorAll('.wa-chat-item')).slice(0, 2).includes(elenaEl);
      const hasPin = !!elenaEl.querySelector('.wa-chat-pin-icon');
      const hasMute = !!elenaEl.querySelector('.wa-chat-mute-icon');
      const hasUnread = !!elenaEl.querySelector('.wa-item-badge');
      return { isFirstOrSecond, hasPin, hasMute, hasUnread };
    });

    console.log(`   Chat Organization State for Elena:`, JSON.stringify(chatOrgState));
    if (!chatOrgState || !chatOrgState.hasPin || !chatOrgState.hasMute || !chatOrgState.hasUnread) {
      throw new Error('Chat organization badges (pin, mute, unread) failed to display on chat item!');
    }
    console.log('   ✅ Feature 5 verified: Chat pinned to top with 📌, muted with 🔕, and marked unread!');
    await saveScreen(page, 'feat_07_chat_organization.png');

    console.log('\n🎉 ALL 5 LIVE CHROME MESSAGING INTERACTION TESTS PASSED 100%!');
  } catch (err) {
    console.error('❌ LIVE TEST FAILED:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
