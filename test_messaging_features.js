const assert = require('assert');

// Mock browser global environment for Node.js test
global.window = global;
global.STATE = {
  chatId: 'saved',
  user: { peerId: 'peer_alice', name: 'Alice', handle: '@alice' }
};
global.CHATS = [
  { id: 'saved', n: 'Saved Messages (You)', fav: true, muted: false, u: 0 },
  { id: 'bob', n: 'Bob', fav: false, muted: false, u: 0 },
  { id: 'charlie', n: 'Charlie', fav: false, muted: false, u: 0 }
];
global.MSGS = {
  'saved': [
    ['out', 'Test message', '10:00 AM', 'delivered', 'msg_001']
  ],
  'bob': [
    ['in', 'Hello from Bob! Check out https://github.com/torvalds/linux', '10:05 AM', 'delivered', 'msg_bob_1']
  ]
};
global.saveLocalDatabase = () => {};
global.render = () => {};
global.toast = () => {};
global.ic = (name) => `<svg name="${name}"></svg>`;
global.av = () => `<span>avatar</span>`;

const MessagingFeatures = require('./features_messaging.js');

console.log('--- EXTENDED JCHATT MESSAGING SUITE ---');

// 1. Text Formatting Parser
console.log('1. Testing Text Formatting Parser...');
{
  const text1 = 'Hello *world*!';
  const formatted1 = MessagingFeatures.parseFormatting(text1);
  assert.ok(formatted1.includes('<strong class="wa-fmt-bold">world</strong>'), 'Bold formatting failed: ' + formatted1);

  const text2 = 'This is _italic_ text';
  const formatted2 = MessagingFeatures.parseFormatting(text2);
  assert.ok(formatted2.includes('<em class="wa-fmt-italic">italic</em>'), 'Italic formatting failed: ' + formatted2);

  const text3 = 'This is ~strikethrough~ text';
  const formatted3 = MessagingFeatures.parseFormatting(text3);
  assert.ok(formatted3.includes('<del class="wa-fmt-strike">strikethrough</del>'), 'Strikethrough formatting failed: ' + formatted3);

  const text4 = 'Inline `code_snippet` here';
  const formatted4 = MessagingFeatures.parseFormatting(text4);
  assert.ok(formatted4.includes('<code class="wa-code-inline">code_snippet</code>'), 'Inline code failed: ' + formatted4);

  const text5 = 'Code block:\n```const x = 42;\nconsole.log(x);```';
  const formatted5 = MessagingFeatures.parseFormatting(text5);
  assert.ok(formatted5.includes('<pre class="wa-code-block"><code>const x = 42;\nconsole.log(x);</code></pre>'), 'Code block failed: ' + formatted5);

  // Combination test
  const textComb = 'Here is *bold* and _italic_ and `code` in one sentence!';
  const formattedComb = MessagingFeatures.parseFormatting(textComb);
  assert.ok(formattedComb.includes('<strong class="wa-fmt-bold">bold</strong>'));
  assert.ok(formattedComb.includes('<em class="wa-fmt-italic">italic</em>'));
  assert.ok(formattedComb.includes('<code class="wa-code-inline">code</code>'));

  // Security test: XSS sanitization
  const xss = '<script>alert("xss")</script> *safe*';
  const safeFormatted = MessagingFeatures.parseFormatting(xss);
  assert.ok(!safeFormatted.includes('<script>'), 'XSS script tag was not escaped!');
  assert.ok(safeFormatted.includes('&lt;script&gt;'), 'XSS not properly escaped: ' + safeFormatted);
  assert.ok(safeFormatted.includes('<strong class="wa-fmt-bold">safe</strong>'), 'Bold after escape failed');

  // URL protection test: URL with underscores or asterisks should not be mangled
  const urlText = 'Visit https://github.com/my_repo/test_file.js for *info*';
  const urlFormatted = MessagingFeatures.parseFormatting(urlText);
  assert.ok(urlFormatted.includes('https://github.com/my_repo/test_file.js'), 'URL was mangled: ' + urlFormatted);
  assert.ok(urlFormatted.includes('<strong class="wa-fmt-bold">info</strong>'), 'Bold failed in presence of URL');
  console.log('   ✅ Text formatting tests passed!');
}

// 2. Link Preview Generator
console.log('2. Testing Link Preview Card Generator...');
{
  const testUrl = 'https://github.com/facebook/react';
  const urls = MessagingFeatures.extractUrls('Check out ' + testUrl + ' right now!');
  assert.strictEqual(urls.length, 1);
  assert.strictEqual(urls[0], testUrl);

  const preview = MessagingFeatures.generateLinkPreview(testUrl);
  assert.ok(preview, 'Preview should not be null');
  assert.strictEqual(preview.domain, 'github.com');
  assert.strictEqual(preview.title, 'facebook/react');
  assert.ok(preview.faviconUrl.includes('google.com/s2/favicons?domain=github.com'), 'Favicon URL mismatch');

  const cardHtml = MessagingFeatures.renderLinkPreviewCard(preview);
  assert.ok(cardHtml.includes('wa-link-preview-card'), 'Card HTML missing wrapper class');
  assert.ok(cardHtml.includes('facebook/react'), 'Card HTML missing title');
  assert.ok(cardHtml.includes('github.com'), 'Card HTML missing domain');
  assert.ok(cardHtml.includes('target="_blank"'), 'Card HTML missing target="_blank"');
  console.log('   ✅ Link preview tests passed!');
}

// 3. Message Quote & Reply
console.log('3. Testing Message Quote & Reply...');
{
  const quote = { id: 'msg_123', senderName: 'Alice', text: 'Hey, are you free?' };
  const quoteHtml = MessagingFeatures.renderQuoteSnippet(quote);
  assert.ok(quoteHtml.includes('wa-quote-block'), 'Quote HTML missing wa-quote-block');
  assert.ok(quoteHtml.includes('Alice'), 'Quote HTML missing sender name');
  assert.ok(quoteHtml.includes('Hey, are you free?'), 'Quote HTML missing snippet text');
  assert.ok(quoteHtml.includes('data-targetid="msg_123"'), 'Quote HTML missing target id');

  // Test state target
  MessagingFeatures.setReplyTarget('peer_bob', 'msg_456', 'Bob', 'Sounds great!');
  const target = MessagingFeatures.getReplyTarget();
  assert.strictEqual(target.msgId, 'msg_456');
  assert.strictEqual(target.senderName, 'Bob');
  assert.strictEqual(target.text, 'Sounds great!');

  MessagingFeatures.clearReplyTarget();
  assert.strictEqual(MessagingFeatures.getReplyTarget(), null);
  console.log('   ✅ Message quote & reply tests passed!');
}

// 4. Quick Emoji Reactions
console.log('4. Testing Quick Emoji Reactions...');
{
  const pickerHtml = MessagingFeatures.renderReactionPicker('msg_999');
  assert.ok(pickerHtml.includes('wa-reaction-picker-drawer'), 'Missing reaction picker drawer class');
  for (const emoji of ['👍', '❤️', '😂', '😮', '😢', '🔥']) {
    assert.ok(pickerHtml.includes(emoji), 'Reaction picker missing emoji: ' + emoji);
  }

  // Test toggling reaction on mock message
  MessagingFeatures.toggleReaction('bob', 'msg_bob_1', '👍');
  let reactions = MessagingFeatures.getReactions('bob', 'msg_bob_1');
  assert.ok(reactions['👍'], 'Thumbs up reaction was not attached!');
  assert.strictEqual(reactions['👍'].length, 1);
  assert.strictEqual(reactions['👍'][0], 'peer_alice');

  // Add another emoji
  MessagingFeatures.toggleReaction('bob', 'msg_bob_1', '🔥');
  reactions = MessagingFeatures.getReactions('bob', 'msg_bob_1');
  assert.ok(reactions['🔥'], 'Fire reaction was not attached!');

  // Toggle off thumbs up
  MessagingFeatures.toggleReaction('bob', 'msg_bob_1', '👍');
  reactions = MessagingFeatures.getReactions('bob', 'msg_bob_1');
  assert.strictEqual(reactions['👍'], undefined, 'Thumbs up reaction was not toggled off!');
  assert.ok(reactions['🔥'], 'Fire reaction should still be present');

  // Test reaction badges rendering
  const badgesHtml = MessagingFeatures.renderReactionBadges(reactions, 'msg_bob_1');
  assert.ok(badgesHtml.includes('wa-reaction-pill'), 'Badges HTML missing wa-reaction-pill');
  assert.ok(badgesHtml.includes('🔥'), 'Badges HTML missing 🔥');
  console.log('   ✅ Quick emoji reactions tests passed!');
}

// 5. Chat Organization
console.log('5. Testing Chat Organization...');
{
  // Test pinning Bob
  MessagingFeatures.pinChat('bob', true);
  let bob = CHATS.find(c => c.id === 'bob');
  assert.strictEqual(bob.fav, true, 'Bob should be pinned');
  assert.strictEqual(CHATS[0].id, 'saved', 'Saved should still be pinned');
  assert.strictEqual(CHATS[1].id, 'bob', 'Bob should be sorted to pinned section');

  // Test muting Charlie
  MessagingFeatures.muteChat('charlie', true);
  let charlie = CHATS.find(c => c.id === 'charlie');
  assert.strictEqual(charlie.muted, true, 'Charlie should be muted');

  // Test mark unread
  MessagingFeatures.markUnread('bob', true);
  assert.strictEqual(bob.u, 1, 'Bob should be marked unread');

  MessagingFeatures.markUnread('bob', false);
  assert.strictEqual(bob.u, 0, 'Bob should be marked read');

  console.log('   ✅ Chat organization tests passed!');
}

// 6. Complete Bubble Renderer with All Features
console.log('6. Testing Full Bubble Rendering with Interactions...');
{
  const fullMsg = [
    'in',
    'Look at *this* amazing project: https://github.com/torvalds/linux',
    '10:15 AM',
    'delivered',
    'msg_full_1',
    { id: 'msg_001', senderName: 'Alice', text: 'Original question' }, // Quote
    { '🔥': ['Alice', 'Bob'], '❤️': ['Charlie'] } // Reactions
  ];

  const html = MessagingFeatures.renderBubble(fullMsg, false, 0);
  assert.ok(html.includes('wa-quote-block'), 'Bubble missing quote block');
  assert.ok(html.includes('Original question'), 'Bubble missing quoted text');
  assert.ok(html.includes('<strong class="wa-fmt-bold">this</strong>'), 'Bubble missing formatted text');
  assert.ok(html.includes('wa-link-preview-card'), 'Bubble missing link preview card');
  assert.ok(html.includes('torvalds/linux'), 'Bubble missing link preview title');
  assert.ok(html.includes('wa-reaction-badges-row'), 'Bubble missing reaction badges');
  assert.ok(html.includes('🔥'), 'Bubble missing fire reaction');
  assert.ok(html.includes('❤️'), 'Bubble missing heart reaction');
  assert.ok(html.includes('wa-bubble-actions'), 'Bubble missing hover action buttons');
  assert.ok(html.includes('data-act="quote-reply"'), 'Bubble missing quote reply action trigger');
  assert.ok(html.includes('data-act="open-reactions"'), 'Bubble missing reaction trigger');
  console.log('   ✅ Full bubble renderer test passed!');
}

// 7. Complete Chat Item Renderer with Badges
console.log('7. Testing Chat Item Renderer with Badges & Menu Trigger...');
{
  const mockChat = {
    id: 'test_peer',
    n: 'Test Contact',
    h: '@test',
    t: '11:00 AM',
    last: 'See you soon!',
    fav: true,
    muted: true,
    u: 3,
    online: true
  };

  const itemHtml = MessagingFeatures.renderChatItem(mockChat);
  assert.ok(itemHtml.includes('wa-chat-pin-icon'), 'Chat item missing pin badge');
  assert.ok(itemHtml.includes('📌'), 'Chat item missing 📌');
  assert.ok(itemHtml.includes('wa-chat-mute-icon'), 'Chat item missing mute badge');
  assert.ok(itemHtml.includes('🔕'), 'Chat item missing 🔕');
  assert.ok(itemHtml.includes('wa-item-badge'), 'Chat item missing unread badge');
  assert.ok(itemHtml.includes('3'), 'Chat item missing unread counter');
  assert.ok(itemHtml.includes('wa-chat-options-trigger'), 'Chat item missing options menu button');
  console.log('   ✅ Chat item renderer test passed!');
}

console.log('\n🎉 ALL 7 TEST SUITES PASSED FLAWLESSLY WITH ZERO ERRORS!');
