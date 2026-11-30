with open('jchatt_web_v2/signaling_server.cjs', 'r', encoding='utf-8') as f:
    content = f.read()

guard_code = """// Global crash-proof process guards
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION GUARD]:', err.stack || err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('[UNHANDLED REJECTION GUARD]:', reason);
});
"""

if 'UNCAUGHT EXCEPTION GUARD' not in content:
    target = "const { DatabaseSync } = require('node:sqlite');"
    replacement = target + "\n\n" + guard_code
    content = content.replace(target, replacement, 1)

# Now replace raw recipient.ws.send with safeWsSend
old_ack = """        // ACK to sender
        ws.send(JSON.stringify({
          type: 'ack',
          id: msgId,
          chatId: chatId,
          status: status,
          timestamp: now
        }));"""

new_ack = """        // ACK to sender
        safeWsSend(ws, {
          type: 'ack',
          id: msgId,
          chatId: chatId,
          status: status,
          timestamp: now
        });"""

old_recipient = """        // Send to recipient if online
        const recipient = peers.get(toUser);
        if (recipient && recipient.ws && recipient.ws.readyState === ws.OPEN) {
          recipient.ws.send(JSON.stringify({
            type: 'chat_message',
            message: {
              id: msgId,
              chat_id: chatId,
              chatId: chatId,
              from_user: fromUser,
              to_user: toUser,
              from: fromUser,
              to: toUser,
              type: msgType,
              msgType: msgType,
              text: text,
              media_data: mediaData,
              mediaData: mediaData,
              timestamp: now,
              status: 'delivered'
            }
          }));
        }"""

new_recipient = """        // Send to recipient if online
        const recipient = peers.get(toUser);
        if (recipient && recipient.ws) {
          safeWsSend(recipient.ws, {
            type: 'chat_message',
            message: {
              id: msgId,
              chat_id: chatId,
              chatId: chatId,
              from_user: fromUser,
              to_user: toUser,
              from: fromUser,
              to: toUser,
              type: msgType,
              msgType: msgType,
              text: text,
              media_data: mediaData,
              mediaData: mediaData,
              timestamp: now,
              status: 'delivered'
            }
          });
        }"""

old_typing = """      // 3. Typing indicator relay
      if (data.type === 'typing') {
        const toUser = normId(data.to);
        const recipient = peers.get(toUser);
        if (recipient && recipient.ws && recipient.ws.readyState === ws.OPEN) {
          recipient.ws.send(JSON.stringify({
            type: 'typing',
            from: myPeerId,
            chatId: data.chatId,
            isTyping: !!data.isTyping
          }));
        }
        return;
      }"""

new_typing = """      // 3. Typing indicator relay
      if (data.type === 'typing') {
        const toUser = normId(data.to);
        const recipient = peers.get(toUser);
        if (recipient && recipient.ws) {
          safeWsSend(recipient.ws, {
            type: 'typing',
            from: myPeerId,
            chatId: data.chatId,
            isTyping: !!data.isTyping
          });
        }
        return;
      }"""

old_read = """      // 4. Read receipt relay
      if (data.type === 'read') {
        const chatId = data.chatId;
        const fromUser = normId(data.from);
        if (chatId) {
          db.prepare("UPDATE messages SET status = 'read' WHERE chat_id = ? AND to_user = ?").run(chatId, myPeerId);
        }
        const recipient = peers.get(fromUser);
        if (recipient && recipient.ws && recipient.ws.readyState === ws.OPEN) {
          recipient.ws.send(JSON.stringify({
            type: 'read_receipt',
            chatId: chatId,
            by: myPeerId,
            timestamp: Date.now()
          }));
        }
        return;
      }"""

new_read = """      // 4. Read receipt relay
      if (data.type === 'read') {
        const chatId = data.chatId;
        const fromUser = normId(data.from);
        if (chatId) {
          db.prepare("UPDATE messages SET status = 'read' WHERE chat_id = ? AND to_user = ?").run(chatId, myPeerId);
        }
        const recipient = peers.get(fromUser);
        if (recipient && recipient.ws) {
          safeWsSend(recipient.ws, {
            type: 'read_receipt',
            chatId: chatId,
            by: myPeerId,
            timestamp: Date.now()
          });
        }
        return;
      }"""

old_call = """      // 5. WebRTC call signaling
      if (['call-offer', 'call-accept', 'call-decline', 'call-answer', 'ice-candidate', 'call-end'].includes(data.type)) {
        const toUser = normId(data.to);
        const recipient = peers.get(toUser);
        if (recipient && recipient.ws && recipient.ws.readyState === ws.OPEN) {
          recipient.ws.send(JSON.stringify({
            ...data,
            from: myPeerId
          }));
        }
        return;
      }"""

new_call = """      // 5. WebRTC call signaling
      if (['call-offer', 'call-accept', 'call-decline', 'call-answer', 'ice-candidate', 'call-end'].includes(data.type)) {
        const toUser = normId(data.to);
        const recipient = peers.get(toUser);
        if (recipient && recipient.ws) {
          safeWsSend(recipient.ws, {
            ...data,
            from: myPeerId
          });
        }
        return;
      }"""

content = content.replace(old_ack, new_ack)
content = content.replace(old_recipient, new_recipient)
content = content.replace(old_typing, new_typing)
content = content.replace(old_read, new_read)
content = content.replace(old_call, new_call)

with open('jchatt_web_v2/signaling_server.cjs', 'w', encoding='utf-8') as f:
    f.write(content)
print('signaling_server.cjs fortified successfully!')
