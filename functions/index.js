const { onValueCreated } = require('firebase-functions/v2/database');
const admin = require('firebase-admin');

admin.initializeApp();

/**
 * Triggers whenever a new encrypted message is written under /v2/messages/{chatId}/{msgId}
 * and sends a high-priority FCM push notification to every recipient's registered Android token
 * so notifications & wakeups arrive even when JChatt is completely closed.
 */
exports.notifyNewMessage = onValueCreated('/v2/messages/{chatId}/{msgId}', async (event) => {
  const msg = event.data.val();
  const chatId = event.params.chatId;
  if (!msg || !msg.from) return null;

  const db = admin.database();
  const senderUid = String(msg.from);
  const senderName = String(msg.fromName || 'JChatt');

  // Resolve chat recipients: DM chatIds are sorted uid1_uid2, groups store members under /v2/userChats
  let recipientUids = [];
  if (chatId.includes('_') && !chatId.startsWith('grp_')) {
    recipientUids = chatId.split('_').filter((u) => u && u !== senderUid);
  } else {
    const ucSnap = await db.ref(`v2/userChats/${senderUid}/${chatId}/members`).once('value');
    const members = ucSnap.val() || {};
    recipientUids = Object.keys(members).filter((u) => u && u !== senderUid);
  }
  if (!recipientUids.length) return null;

  const tokens = [];
  await Promise.all(
    recipientUids.map(async (uid) => {
      const snap = await db.ref(`v2/fcmTokens/${uid}`).once('value');
      const map = snap.val() || {};
      Object.values(map).forEach((entry) => {
        if (entry && entry.token) tokens.push(String(entry.token));
      });
    })
  );
  if (!tokens.length) return null;

  const response = await admin.messaging().sendEachForMulticast({
    tokens,
    android: {
      priority: 'high',
      notification: {
        channelId: 'jchatt_messages',
        sound: 'default',
        title: senderName,
        body: 'New encrypted message'
      }
    },
    data: {
      chatId: String(chatId),
      msgId: String(event.params.msgId || '')
    }
  });

  // Prune invalid/expired tokens cleanly
  await Promise.all(
    response.responses.map(async (r, idx) => {
      if (!r.success && r.error && (r.error.code === 'messaging/registration-token-not-registered' || r.error.code === 'messaging/invalid-registration-token')) {
        const badToken = tokens[idx];
        await Promise.all(
          recipientUids.map((uid) =>
            db.ref(`v2/fcmTokens/${uid}`).orderByChild('token').equalTo(badToken).once('value').then((s) => {
              const ups = {};
              s.forEach((ch) => { ups[ch.key] = null; });
              return Object.keys(ups).length ? db.ref(`v2/fcmTokens/${uid}`).update(ups) : null;
            })
          )
        );
      }
    })
  );
  return null;
});
