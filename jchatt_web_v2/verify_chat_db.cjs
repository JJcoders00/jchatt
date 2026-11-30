/**
 * VERIFICATION SUITE FOR JCHATT PRODUCTION CHAT DATABASE
 * Tests:
 * 1. chatDB.init() works cleanly without crashing.
 * 2. chatDB.getContacts() returns the clean contacts (starting with Saved Messages only, zero dummy slop).
 * 3. chatDB.createContact(), sendMessage(), getMessages(), reactToMessage(), deleteMessage() all work properly.
 * 4. searchChatsAndMessages('7777') unlocks the secret PIN and reveals locked chats.
 * 5. Multi-Tab listeners (onMessageReceived, onChatUpdated, onReactionUpdated) function correctly.
 * 6. seedDemoFriends() creates Davies & Sarah with normal human text.
 */

async function runTests() {
  console.log('====================================================');
  console.log('JCHATT LOCAL DATABASE & ENGINE VERIFICATION SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Dynamic Import of ES Module chatDatabase.js
    console.log('--- Step 1: Loading chatDatabase.js ---');
    const { chatDB, generateInitialsAvatar } = await import('./src/utils/chatDatabase.js');
    assert(chatDB !== undefined, 'chatDB successfully exported as singleton instance');
    assert(typeof chatDB.init === 'function', 'chatDB.init is a function');
    assert(typeof chatDB.createContact === 'function', 'chatDB.createContact is a function');
    assert(typeof chatDB.sendMessage === 'function', 'chatDB.sendMessage is a function');
    assert(typeof chatDB.getMessages === 'function', 'chatDB.getMessages is a function');
    assert(typeof chatDB.reactToMessage === 'function', 'chatDB.reactToMessage is a function');
    assert(typeof chatDB.deleteMessage === 'function', 'chatDB.deleteMessage is a function');
    assert(typeof chatDB.searchChatsAndMessages === 'function', 'chatDB.searchChatsAndMessages is a function');

    // 2. Initialize chatDB
    console.log('\n--- Step 2: Testing chatDB.init() and Default Seed ---');
    const initRes = await chatDB.init();
    assert(initRes && initRes.profile, 'Profile initialized successfully');
    assert(initRes.profile.name === 'You', 'Default user profile name is "You"');

    // 3. Verify Clean Contacts (ONLY Saved Messages, ZERO dummy robot chats)
    console.log('\n--- Step 3: Verifying Zero Slop / Only Saved Messages ---');
    const contacts = await chatDB.getContacts();
    assert(Array.isArray(contacts), 'getContacts() returns an array');
    assert(contacts.length === 1, `Clean initialization has exactly 1 chat (found ${contacts.length})`);
    assert(contacts[0].id === 'saved_messages', 'First chat is "saved_messages"');
    assert(contacts[0].name === 'Saved Messages (You)', 'Chat name is "Saved Messages (You)"');
    assert(contacts[0].isSavedMessages === true, 'isSavedMessages flag is true');

    const initialMsgs = await chatDB.getMessages('saved_messages');
    assert(initialMsgs.length === 1, 'Saved messages has 1 initial welcome message');
    assert(initialMsgs[0].text.includes('Welcome to Jchatt'), 'Initial message has welcome text');

    // 4. Test Event Listeners (onMessageReceived, onChatUpdated, onReactionUpdated)
    console.log('\n--- Step 4: Testing State Listeners ---');
    let messageReceivedEvent = null;
    let chatUpdatedEvent = null;
    let reactionUpdatedEvent = null;

    const unsubMsg = chatDB.onMessageReceived((msg) => { messageReceivedEvent = msg; });
    const unsubChat = chatDB.onChatUpdated((chat) => { chatUpdatedEvent = chat; });
    const unsubReact = chatDB.onReactionUpdated((data) => { reactionUpdatedEvent = data; });

    assert(typeof unsubMsg === 'function', 'onMessageReceived returns unsubscribe function');
    assert(typeof unsubChat === 'function', 'onChatUpdated returns unsubscribe function');
    assert(typeof unsubReact === 'function', 'onReactionUpdated returns unsubscribe function');

    // 5. Test createContact
    console.log('\n--- Step 5: Testing createContact() ---');
    const newContact = await chatDB.createContact('Alice Johnson', 'Coffee & Tech', '', true);
    assert(newContact && newContact.id, 'createContact returned valid contact object');
    assert(newContact.name === 'Alice Johnson', 'Contact name matches');
    assert(newContact.phoneOrBio === 'Coffee & Tech', 'Bio matches');
    assert(newContact.autoReplyEnabled === true, 'autoReplyEnabled matches');
    assert(chatUpdatedEvent && chatUpdatedEvent.id === newContact.id, 'onChatUpdated fired on createContact');

    const updatedContactsList = await chatDB.getContacts();
    assert(updatedContactsList.length === 2, 'Contacts count updated to 2');

    // 6. Test sendMessage & getMessages
    console.log('\n--- Step 6: Testing sendMessage() & getMessages() ---');
    const sentMsg = await chatDB.sendMessage(newContact.id, {
      text: 'Hey Alice! Welcome to Jchatt!',
      type: 'text',
      fromMe: true
    });
    assert(sentMsg && sentMsg.id, 'Message created with valid ID');
    assert(sentMsg.chatId === newContact.id, 'Message associated with correct chatId');
    assert(sentMsg.text === 'Hey Alice! Welcome to Jchatt!', 'Message text matches');
    assert(sentMsg.status === 'sent', 'Initial message status is sent');
    assert(messageReceivedEvent && messageReceivedEvent.id === sentMsg.id, 'onMessageReceived fired');

    const aliceMsgs = await chatDB.getMessages(newContact.id);
    assert(aliceMsgs.length === 1, 'getMessages returns 1 message');
    assert(aliceMsgs[0].id === sentMsg.id, 'Retrieved message ID matches');

    // 7. Test Audio & Media Message helpers
    console.log('\n--- Step 7: Testing Real Voice Note & Media helpers ---');
    const voiceMsg = await chatDB.sendVoiceNote(newContact.id, {
      voiceBlob: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
      duration: '0:18',
      fromMe: true
    });
    assert(voiceMsg.type === 'voice', 'Voice note message type is voice');
    assert(voiceMsg.duration === '0:18', 'Voice note duration is 0:18');

    const mediaMsg = await chatDB.sendMediaMessage(newContact.id, {
      dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      caption: 'Look at this photo',
      fromMe: true
    });
    assert(mediaMsg.type === 'image', 'Media message type is image');
    assert(mediaMsg.text === 'Look at this photo', 'Media caption matches');

    const totalAliceMsgs = await chatDB.getMessages(newContact.id);
    assert(totalAliceMsgs.length === 3, 'Total messages in Alice chat is 3');

    // 8. Test reactToMessage
    console.log('\n--- Step 8: Testing reactToMessage() ---');
    const reactions = await chatDB.reactToMessage(sentMsg.id, newContact.id, '❤️');
    assert(reactions && reactions['❤️'] === 1, 'Reaction ❤️ set to 1');
    assert(reactionUpdatedEvent && reactionUpdatedEvent.emoji === '❤️', 'onReactionUpdated event fired');

    // Toggle reaction
    const toggledReactions = await chatDB.reactToMessage(sentMsg.id, newContact.id, '❤️');
    assert(!toggledReactions['❤️'], 'Reaction ❤️ toggled off');

    // 9. Test deleteMessage
    console.log('\n--- Step 9: Testing deleteMessage() ---');
    const deleteRes = await chatDB.deleteMessage(voiceMsg.id, newContact.id);
    assert(deleteRes === true, 'deleteMessage returned true');
    const remainingMsgs = await chatDB.getMessages(newContact.id);
    assert(remainingMsgs.length === 2, 'Message count decreased to 2 after deletion');
    assert(!remainingMsgs.some(m => m.id === voiceMsg.id), 'Deleted voice message not in list');

    // 10. Test lockChat, unlockChat, and searchChatsAndMessages('7777')
    console.log('\n--- Step 10: Testing lockChat() and secretPin 7777 interception ---');
    // Create a confidential chat
    const secretChat = await chatDB.createContact('Secret Vault Contact', 'Top Secret', '', false);
    await chatDB.lockChat(secretChat.id, '7777');

    const updatedSecretChat = await chatDB.getChat(secretChat.id);
    assert(updatedSecretChat.isLocked === true, 'Chat marked as isLocked: true');
    assert(updatedSecretChat.pin === '7777', 'Chat pin set to 7777');

    // Regular search should NOT reveal the locked chat
    const normalSearch = await chatDB.searchChatsAndMessages('Secret Vault');
    assert(normalSearch.isSecretUnlocked === false, 'Normal search returns isSecretUnlocked: false');
    assert(!normalSearch.chats.some(c => c.id === secretChat.id), 'Locked chat hidden from normal search');

    // Secret PIN search with '7777'
    const secretSearch = await chatDB.searchChatsAndMessages('7777');
    assert(secretSearch.isSecretUnlocked === true, 'Search for 7777 returns isSecretUnlocked: true');
    assert(secretSearch.lockedChats.some(c => c.id === secretChat.id), 'Secret search reveals locked chat');

    // Secret PIN search with '#7777'
    const hashPinSearch = await chatDB.searchChatsAndMessages('#7777');
    assert(hashPinSearch.isSecretUnlocked === true, 'Search for #7777 also unlocks secret');

    // Unlock chat
    await chatDB.unlockChat(secretChat.id);
    const unlockedChat = await chatDB.getChat(secretChat.id);
    assert(unlockedChat.isLocked === false, 'Chat successfully unlocked');

    // 11. Test deleteContact
    console.log('\n--- Step 11: Testing deleteContact() ---');
    await chatDB.deleteContact(secretChat.id);
    const postDeleteContacts = await chatDB.getContacts();
    assert(!postDeleteContacts.some(c => c.id === secretChat.id), 'Deleted contact no longer in contacts');

    // 12. Test seedDemoFriends()
    console.log('\n--- Step 12: Testing seedDemoFriends() ---');
    const demoFriends = await chatDB.seedDemoFriends();
    assert(demoFriends.length === 2, 'seedDemoFriends returns Davies and Sarah');

    const daviesChat = demoFriends.find(c => c.id === 'chat_davies');
    const sarahChat = demoFriends.find(c => c.id === 'chat_sarah');
    assert(daviesChat && daviesChat.name === 'Davies', 'Davies contact present');
    assert(daviesChat.lastMessage === 'Hey! Are we still meeting for lunch?', 'Davies text is natural human text');
    assert(sarahChat && sarahChat.name === 'Sarah', 'Sarah contact present');
    assert(sarahChat.lastMessage.includes('Check out this design!'), 'Sarah text is natural human text');

    // Clean up listeners
    unsubMsg();
    unsubChat();
    unsubReact();

    console.log('\n====================================================');
    console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');

    if (failed === 0) {
      console.log('>>> ALL PRODUCTION CRITERIA VERIFIED 100% SUCCESSFUL <<<');
      process.exit(0);
    } else {
      console.error('>>> SOME TESTS FAILED <<<');
      process.exit(1);
    }
  } catch (error) {
    console.error('FATAL TEST ERROR:', error);
    process.exit(1);
  }
}

runTests();
