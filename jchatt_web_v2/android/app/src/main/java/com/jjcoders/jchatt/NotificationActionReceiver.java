package com.jjcoders.jchatt;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.TextUtils;
import androidx.core.app.RemoteInput;

import org.json.JSONObject;

import java.util.Iterator;

public class NotificationActionReceiver extends BroadcastReceiver {
    public static final String ACTION_REPLY = "com.jjcoders.jchatt.ACTION_REPLY";
    public static final String ACTION_MARK_READ = "com.jjcoders.jchatt.ACTION_MARK_READ";
    public static final String ACTION_DECLINE_CALL = "com.jjcoders.jchatt.ACTION_DECLINE_CALL";
    public static final String ACTION_ANSWER_CALL = "com.jjcoders.jchatt.ACTION_ANSWER_CALL";
    public static final String EXTRA_VOICE_REPLY = "extra_voice_reply";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        String chatId = intent.getStringExtra("chatId");
        int notifId = intent.getIntExtra("notifId", -1);

        if (notifId != -1) {
            NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(notifId);
        }

        SharedPreferences prefs = context.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
        String uid = prefs.getString("sync_uid", null);

        if (ACTION_DECLINE_CALL.equals(action)) {
            String callId = intent.getStringExtra("callId");
            if (uid != null && callId != null) {
                declineCallAsync(context.getApplicationContext(), uid, callId);
            }
        } else if (ACTION_ANSWER_CALL.equals(action)) {
            String callId = intent.getStringExtra("callId");
            String callerUid = intent.getStringExtra("callerUid");
            boolean isVideo = intent.getBooleanExtra("video", false);

            Intent mainIntent = new Intent(context, MainActivity.class);
            mainIntent.setAction("ACTION_ANSWER_CALL");
            mainIntent.putExtra("callId", callId);
            mainIntent.putExtra("callerUid", callerUid);
            mainIntent.putExtra("video", isVideo);
            mainIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            context.startActivity(mainIntent);
        } else if (ACTION_MARK_READ.equals(action)) {
            if (chatId != null && uid != null) {
                markChatReadAsync(context.getApplicationContext(), chatId, uid);
            }
        } else if (ACTION_REPLY.equals(action)) {
            Bundle remoteInput = RemoteInput.getResultsFromIntent(intent);
            if (remoteInput != null) {
                CharSequence replyText = remoteInput.getCharSequence(EXTRA_VOICE_REPLY);
                if (!TextUtils.isEmpty(replyText) && chatId != null && uid != null) {
                    sendDirectReplyAsync(context.getApplicationContext(), chatId, uid, replyText.toString(), prefs);
                }
            }
        }
    }

    private void declineCallAsync(Context ctx, String uid, String callId) {
        new Thread(() -> {
            String token = JChattSyncEngine.getValidToken(ctx, false);
            String url = JChattSyncEngine.FIREBASE_DB_URL + "/v2/calls/" + uid + "/" + callId + "/status.json";
            int code = JChattSyncEngine.httpRequest("PUT", url + JChattSyncEngine.authQuery(token), "\"declined\"");
            if (code == 401 || code == 403) {
                token = JChattSyncEngine.getValidToken(ctx, true);
                JChattSyncEngine.httpRequest("PUT", url + JChattSyncEngine.authQuery(token), "\"declined\"");
            }
        }).start();
    }

    private void markChatReadAsync(Context ctx, String chatId, String uid) {
        new Thread(() -> {
            String token = JChattSyncEngine.getValidToken(ctx, false);
            String url = JChattSyncEngine.FIREBASE_DB_URL + "/v2/userChats/" + uid + "/" + chatId + "/unread.json";
            int code = JChattSyncEngine.httpRequest("PUT", url + JChattSyncEngine.authQuery(token), "0");
            if (code == 401 || code == 403) {
                token = JChattSyncEngine.getValidToken(ctx, true);
                JChattSyncEngine.httpRequest("PUT", url + JChattSyncEngine.authQuery(token), "0");
            }
        }).start();
    }

    private void sendDirectReplyAsync(Context ctx, String chatId, String uid, String text, SharedPreferences prefs) {
        new Thread(() -> {
            try {
                long now = System.currentTimeMillis();
                String msgId = "m_" + (now % 10000000L) + "_" + (int) (Math.random() * 10000);
                String savedJson = prefs.getString("saved_account_json", null);
                String myName = "User";
                String myHandle = "";
                String myAvatar = "";
                if (savedJson != null) {
                    try {
                        JSONObject acc = new JSONObject(savedJson);
                        myName = acc.optString("name", acc.optString("handle", "User"));
                        myHandle = acc.optString("handle", "");
                        myAvatar = acc.optString("avatar", "");
                    } catch (Exception ignored) {}
                }

                JChattSyncDb db = JChattSyncDb.get(ctx);
                String chatStr = db.getChatJson(chatId);
                JSONObject chatObj = chatStr != null ? new JSONObject(chatStr) : new JSONObject();
                String peerUid = chatObj.optString("peerUid", "");
                String chatKey = JChattCrypto.deriveChatKey(uid, chatId, peerUid);
                String cipher = JChattCrypto.encryptTextMessage(text, chatKey);

                JSONObject svTs = new JSONObject();
                svTs.put(".sv", "timestamp");
                JSONObject svInc = new JSONObject();
                svInc.put("increment", 1);
                JSONObject svUnreadInc = new JSONObject();
                svUnreadInc.put(".sv", svInc);

                JSONObject seenBy = new JSONObject();
                seenBy.put(uid, true);

                JSONObject msg = new JSONObject();
                msg.put("id", msgId);
                msg.put("from", uid);
                msg.put("fromName", myName);
                msg.put("kind", "text");
                msg.put("text", cipher != null ? "\uD83D\uDD12 Encrypted Message" : text);
                if (cipher != null) msg.put("cipher", cipher);
                msg.put("ts", svTs);
                msg.put("timerMode", chatObj.optString("timer", "off"));
                msg.put("expAt", 0);
                msg.put("seenBy", seenBy);

                // Also store readable decrypted copy into local SQLite bridge so WebView shows it at 0ms when reopened
                JSONObject localMsg = new JSONObject(msg.toString());
                localMsg.put("text", text);
                localMsg.put("ts", now);
                db.upsertMessage(chatId, msgId, now, localMsg.toString(), true);

                JSONObject patch = new JSONObject();
                patch.put("messages/" + chatId + "/" + msgId, msg);
                patch.put("userChats/" + uid + "/" + chatId + "/lastText", text);
                patch.put("userChats/" + uid + "/" + chatId + "/lastCipher", cipher != null ? cipher : "");
                patch.put("userChats/" + uid + "/" + chatId + "/lastTs", svTs);
                patch.put("userChats/" + uid + "/" + chatId + "/lastFrom", uid);
                patch.put("userChats/" + uid + "/" + chatId + "/lastMsgId", msgId);
                patch.put("userChats/" + uid + "/" + chatId + "/unread", 0);

                String kind = chatObj.optString("kind", "dm");
                if ("group".equals(kind) && chatObj.has("members")) {
                    JSONObject members = chatObj.getJSONObject("members");
                    Iterator<String> mk = members.keys();
                    while (mk.hasNext()) {
                        String mUid = mk.next();
                        if (uid.equals(mUid)) continue;
                        putPeerMeta(patch, mUid, chatId, uid, myName, myHandle, myAvatar, text, cipher, msgId, svTs, svUnreadInc);
                    }
                } else if (!peerUid.isEmpty()) {
                    putPeerMeta(patch, peerUid, chatId, uid, myName, myHandle, myAvatar, text, cipher, msgId, svTs, svUnreadInc);
                }

                db.enqueueOutbox(msgId, chatId, patch.toString());
                if (!JChattSyncEngine.flushNativeOutbox(ctx)) {
                    JChattSyncEngine.scheduleCatchupSyncJob(ctx, 2000L);
                }
            } catch (Exception ignored) {}
        }).start();
    }

    private void putPeerMeta(JSONObject patch, String peerUid, String chatId, String myUid,
                             String myName, String myHandle, String myAvatar,
                             String preview, String cipher, String msgId,
                             JSONObject svTs, JSONObject svUnreadInc) throws Exception {
        String p = "userChats/" + peerUid + "/" + chatId + "/";
        patch.put(p + "lastText", cipher != null ? "\uD83D\uDD12 Encrypted Message" : preview);
        patch.put(p + "lastCipher", cipher != null ? cipher : "");
        patch.put(p + "lastTs", svTs);
        patch.put(p + "lastFrom", myUid);
        patch.put(p + "lastMsgId", msgId);
        patch.put(p + "unread", svUnreadInc);
        patch.put(p + "name", myName);
        if (!myHandle.isEmpty()) patch.put(p + "handle", myHandle);
        if (!myAvatar.isEmpty()) patch.put(p + "avatar", myAvatar);
    }
}
