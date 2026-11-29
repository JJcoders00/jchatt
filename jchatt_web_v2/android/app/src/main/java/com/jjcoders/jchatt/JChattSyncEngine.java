package com.jjcoders.jchatt;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.RemoteInput;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;

/**
 * Shared Firebase REST, Delta Sync, E2EE Notification Preview, and JobScheduler helper.
 * Safely executes across Foreground Service, JobService, BroadcastReceiver, and Activity
 * in the unified app process so offline/closed state never desyncs.
 */
public final class JChattSyncEngine {
    public static final String FIREBASE_DB_URL = "https://jjcodersjchatt-default-rtdb.firebaseio.com";
    public static final String FIREBASE_API_KEY = "AIzaSyDkISiLKl_1XuY66Y52rLoryKL8m9J7BK8";

    public static final String CHANNEL_SYNC_ID = "jchatt_sync_v8";
    public static final String CHANNEL_MESSAGES_ID = "jchatt_messages_v8";
    public static final String CHANNEL_CALLS_ID = "jchatt_calls_v8";
    public static final int SYNC_NOTIF_ID = 7771;
    public static final int SYNC_CALL_NOTIF_ID = 8882;
    public static final int COLOR_BRAND = Color.parseColor("#00a884");

    public static final int JOB_ID_PERIODIC = 4001;
    public static final int JOB_ID_CATCHUP = 4002;

    private JChattSyncEngine() {}

    public static void ensureNotificationChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        NotificationChannel syncChannel = new NotificationChannel(
            CHANNEL_SYNC_ID, "JChatt Background Service", NotificationManager.IMPORTANCE_LOW);
        syncChannel.setDescription("Keeps secure background connection open for incoming messages and calls");
        syncChannel.setShowBadge(false);
        syncChannel.enableLights(false);
        syncChannel.enableVibration(false);
        syncChannel.setLockscreenVisibility(Notification.VISIBILITY_SECRET);
        nm.createNotificationChannel(syncChannel);

        NotificationChannel msgChannel = new NotificationChannel(
            CHANNEL_MESSAGES_ID, "Encrypted Messages", NotificationManager.IMPORTANCE_HIGH);
        msgChannel.setDescription("Real-time notifications for incoming encrypted messages");
        msgChannel.enableLights(true);
        msgChannel.setLightColor(COLOR_BRAND);
        msgChannel.enableVibration(true);
        msgChannel.setVibrationPattern(new long[]{0, 220, 180, 220});
        AudioAttributes msgAttrs = new AudioAttributes.Builder()
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .setUsage(AudioAttributes.USAGE_NOTIFICATION_COMMUNICATION_INSTANT)
            .build();
        msgChannel.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION), msgAttrs);
        msgChannel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        nm.createNotificationChannel(msgChannel);

        NotificationChannel callChannel = new NotificationChannel(
            CHANNEL_CALLS_ID, "Encrypted Voice & Video Calls", NotificationManager.IMPORTANCE_HIGH);
        callChannel.setDescription("Incoming call ringing alerts");
        callChannel.enableLights(true);
        callChannel.setLightColor(COLOR_BRAND);
        callChannel.enableVibration(true);
        callChannel.setVibrationPattern(new long[]{0, 1000, 1000, 1000, 1000});
        AudioAttributes callAttrs = new AudioAttributes.Builder()
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
            .build();
        callChannel.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), callAttrs);
        callChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(callChannel);
    }

    public static void schedulePeriodicSyncJob(Context ctx) {
        try {
            JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            for (JobInfo existing : js.getAllPendingJobs()) {
                if (existing.getId() == JOB_ID_PERIODIC) return;
            }
            JobInfo job = new JobInfo.Builder(JOB_ID_PERIODIC, new ComponentName(ctx, JChattSyncJobService.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(15 * 60 * 1000L)
                .setPersisted(true)
                .build();
            js.schedule(job);
        } catch (Exception ignored) {}
    }

    public static void scheduleCatchupSyncJob(Context ctx, long delayMs) {
        try {
            JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            JobInfo.Builder b = new JobInfo.Builder(JOB_ID_CATCHUP, new ComponentName(ctx, JChattSyncJobService.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setMinimumLatency(Math.max(500L, delayMs))
                .setOverrideDeadline(Math.max(30000L, delayMs + 25000L))
                .setPersisted(true);
            js.schedule(b.build());
        } catch (Exception ignored) {}
    }

    public static String getValidToken(Context ctx, boolean forceRefresh) {
        SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
        String tok = prefs.getString("sync_token", "");
        long tokTs = prefs.getLong("sync_token_ts", 0L);
        long ageMs = System.currentTimeMillis() - tokTs;
        if (forceRefresh || tok.isEmpty() || tokTs == 0L || ageMs > (45 * 60 * 1000L)) {
            String refreshed = refreshTokenFromSavedCredentials(ctx);
            if (refreshed != null && !refreshed.isEmpty()) return refreshed;
        }
        return tok;
    }

    public static String refreshTokenFromSavedCredentials(Context ctx) {
        try {
            SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
            String savedJson = prefs.getString("saved_account_json", null);
            if (savedJson == null || savedJson.isEmpty()) return null;
            JSONObject acc = new JSONObject(savedJson);
            String email = acc.optString("email", "");
            String password = acc.optString("password", "");
            if (email.isEmpty() || password.isEmpty()) return null;

            URL url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + FIREBASE_API_KEY);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(10000);

            JSONObject req = new JSONObject();
            req.put("email", email);
            req.put("password", password);
            req.put("returnSecureToken", true);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(req.toString().getBytes(StandardCharsets.UTF_8));
            }
            if (conn.getResponseCode() == 200) {
                String body = readStream(conn);
                conn.disconnect();
                JSONObject res = new JSONObject(body);
                String idToken = res.optString("idToken", "");
                if (!idToken.isEmpty()) {
                    prefs.edit()
                        .putString("sync_token", idToken)
                        .putLong("sync_token_ts", System.currentTimeMillis())
                        .apply();
                    return idToken;
                }
            } else {
                conn.disconnect();
            }
        } catch (Exception ignored) {}
        return null;
    }

    public static boolean flushNativeOutbox(Context ctx) {
        JChattSyncDb db = JChattSyncDb.get(ctx);
        List<JSONObject> items = db.listOutbox();
        if (items.isEmpty()) return true;
        String token = getValidToken(ctx, false);
        boolean allOk = true;
        for (JSONObject item : items) {
            String msgId = item.optString("msgId", "");
            String patchJson = item.optString("payload", "");
            if (patchJson.isEmpty()) {
                db.removeOutbox(msgId);
                continue;
            }
            int code = httpRequest("PATCH", FIREBASE_DB_URL + "/v2.json" + authQuery(token), patchJson);
            if (code == 401 || code == 403) {
                token = getValidToken(ctx, true);
                code = httpRequest("PATCH", FIREBASE_DB_URL + "/v2.json" + authQuery(token), patchJson);
            }
            if (code >= 200 && code < 300) {
                db.removeOutbox(msgId);
            } else {
                allOk = false;
                break;
            }
        }
        return allOk;
    }

    public static void runDeltaSyncPass(Context ctx) {
        SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
        String uid = prefs.getString("sync_uid", null);
        if (uid == null || uid.trim().isEmpty()) return;
        uid = uid.trim();

        flushNativeOutbox(ctx);

        String token = getValidToken(ctx, false);
        String urlStr = FIREBASE_DB_URL + "/v2/userChats/" + uid + ".json" + authQuery(token);
        HttpResult res = httpGet(urlStr);
        if (res.code == 401 || res.code == 403) {
            token = getValidToken(ctx, true);
            res = httpGet(FIREBASE_DB_URL + "/v2/userChats/" + uid + ".json" + authQuery(token));
        }
        if (res.code != 200 || res.body == null || res.body.equals("null") || res.body.isEmpty()) return;

        try {
            JSONObject allChats = new JSONObject(res.body);
            processUserChatsObject(ctx, uid, allChats, true);
        } catch (Exception ignored) {}
    }

    public static void syncSingleChatAndMessages(Context ctx, String uid, String chatId, boolean notifyIfNew) {
        if (uid == null || chatId == null || chatId.isEmpty()) return;
        String token = getValidToken(ctx, false);
        HttpResult res = httpGet(FIREBASE_DB_URL + "/v2/userChats/" + uid + "/" + chatId + ".json" + authQuery(token));
        if (res.code == 401 || res.code == 403) {
            token = getValidToken(ctx, true);
            res = httpGet(FIREBASE_DB_URL + "/v2/userChats/" + uid + "/" + chatId + ".json" + authQuery(token));
        }
        if (res.code == 200 && res.body != null && !res.body.equals("null")) {
            try {
                JSONObject chat = new JSONObject(res.body);
                processSingleChat(ctx, uid, chatId, chat, notifyIfNew);
            } catch (Exception ignored) {}
        }
    }

    public static void processUserChatsObject(Context ctx, String uid, JSONObject allChats, boolean notifyUnseen) {
        if (allChats == null) return;
        Iterator<String> it = allChats.keys();
        while (it.hasNext()) {
            String chatId = it.next();
            JSONObject chat = allChats.optJSONObject(chatId);
            if (chat != null) {
                processSingleChat(ctx, uid, chatId, chat, notifyUnseen);
            }
        }
    }

    public static void processSingleChat(Context ctx, String uid, String chatId, JSONObject chat, boolean notifyIfNew) {
        if (chat == null || chatId == null || chatId.isEmpty()) return;
        try {
            JChattSyncDb db = JChattSyncDb.get(ctx);
            String lastMsgId = chat.optString("lastMsgId", "");
            String lastFrom = chat.optString("lastFrom", "");
            String lastCipher = chat.optString("lastCipher", "");
            String rawLastText = chat.optString("lastText", "New message");
            String senderName = chat.optString("name", chat.optString("handle", "JChatt Contact"));
            String peerUid = chat.optString("peerUid", "");
            long lastTs = chat.optLong("lastTs", 0L);

            String chatKey = JChattCrypto.deriveChatKey(uid, chatId, peerUid);
            String previewText = rawLastText;
            if (lastCipher != null && !lastCipher.isEmpty()) {
                JSONObject dec = JChattCrypto.decryptEnvelope(lastCipher, chatKey);
                if (dec != null) {
                    previewText = JChattCrypto.previewFromPayload(dec);
                    chat.put("lastText", previewText);
                }
            }

            String prevCachedMsgId = db.getLastMsgIdForChat(chatId);
            boolean chatChanged = !lastMsgId.isEmpty() && !lastMsgId.equals(prevCachedMsgId);
            db.upsertChat(chatId, lastMsgId, lastTs, chat.toString());

            // Pull recent messages from /v2/messages/{chatId} whenever chat has a new lastMsgId so offline/closed history catches up
            if (chatChanged) {
                pullAndCacheMessagesForChat(ctx, uid, chatId, chatKey);
            }

            if (!lastMsgId.isEmpty() && !lastFrom.isEmpty() && !lastFrom.equals(uid)) {
                markDeliveredInFirebase(ctx, chatId, lastMsgId, uid);

                boolean muted = chat.optBoolean("muted", false);
                boolean alreadySeen = db.hasSeenMessage(lastMsgId);
                db.markMessageSeen(lastMsgId);

                SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                long lastNotifiedTs = prefs.getLong("last_notified_ts", 0L);
                if (lastNotifiedTs == 0L) {
                    // On very first boot, avoid spamming ancient message history older than 10 minutes
                    lastNotifiedTs = System.currentTimeMillis() - 600_000L;
                    prefs.edit().putLong("last_notified_ts", lastNotifiedTs).apply();
                }

                if (notifyIfNew && !muted && !alreadySeen && (lastTs == 0L || lastTs >= lastNotifiedTs || chatChanged)) {
                    if (lastTs > lastNotifiedTs) {
                        prefs.edit().putLong("last_notified_ts", lastTs).apply();
                    }
                    showNativeMessageNotification(ctx, chatId, senderName, previewText);
                }
            }
        } catch (Exception ignored) {}
    }

    private static void pullAndCacheMessagesForChat(Context ctx, String uid, String chatId, String chatKey) {
        try {
            String token = getValidToken(ctx, false);
            String urlStr = FIREBASE_DB_URL + "/v2/messages/" + chatId + ".json?orderBy=%22ts%22&limitToLast=25"
                + (token != null && !token.isEmpty() ? "&auth=" + token : "");
            HttpResult res = httpGet(urlStr);
            if (res.code == 401 || res.code == 403) {
                token = getValidToken(ctx, true);
                urlStr = FIREBASE_DB_URL + "/v2/messages/" + chatId + ".json?orderBy=%22ts%22&limitToLast=25"
                    + (token != null && !token.isEmpty() ? "&auth=" + token : "");
                res = httpGet(urlStr);
            }
            if (res.code != 200 || res.body == null || res.body.equals("null")) return;
            JSONObject box = new JSONObject(res.body);
            JChattSyncDb db = JChattSyncDb.get(ctx);
            Iterator<String> keys = box.keys();
            while (keys.hasNext()) {
                String mid = keys.next();
                JSONObject m = box.optJSONObject(mid);
                if (m == null) continue;
                String ciph = m.optString("cipher", "");
                if (!ciph.isEmpty()) {
                    JSONObject dec = JChattCrypto.decryptEnvelope(ciph, chatKey);
                    if (dec != null) {
                        Iterator<String> dk = dec.keys();
                        while (dk.hasNext()) {
                            String k = dk.next();
                            m.put(k, dec.get(k));
                        }
                    }
                }
                db.upsertMessage(chatId, mid, m.optLong("ts", 0L), m.toString(), true);
            }
        } catch (Exception ignored) {}
    }

    public static void markDeliveredInFirebase(Context ctx, String chatId, String msgId, String uid) {
        new Thread(() -> {
            String token = getValidToken(ctx, false);
            String path = FIREBASE_DB_URL + "/v2/messages/" + chatId + "/" + msgId + "/deliveredTo/" + uid + ".json";
            int code = httpRequest("PUT", path + authQuery(token), "true");
            if (code == 401 || code == 403) {
                token = getValidToken(ctx, true);
                httpRequest("PUT", path + authQuery(token), "true");
            }
        }).start();
    }

    public static void showNativeMessageNotification(Context ctx, String chatId, String sender, String text) {
        try {
            ensureNotificationChannels(ctx);
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
            String notifPreset = prefs.getString("notif_preset", "neutral");
            String disguiseMode = prefs.getString("disguise_mode", "default");
            boolean hidePreview = prefs.getBoolean("notif_hide_preview", false);
            int notifId = Math.abs(chatId.hashCode());

            Intent intent = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
            if (intent == null) intent = new Intent(ctx, MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            intent.putExtra("chatId", chatId);

            PendingIntent pi = PendingIntent.getActivity(
                ctx, notifId, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );

            String notifTitle = sender;
            String notifBody = text;
            boolean isDisguised = false;

            if ("clock".equalsIgnoreCase(notifPreset) || "clock".equalsIgnoreCase(disguiseMode)) {
                isDisguised = true;
                notifTitle = "World Clock";
                notifBody = "Alarm Sync · " + new SimpleDateFormat("HH:mm", Locale.getDefault()).format(new Date());
            } else if ("fitness".equalsIgnoreCase(notifPreset) || "fit".equalsIgnoreCase(disguiseMode)) {
                isDisguised = true;
                notifTitle = "StrideFit Tracker";
                notifBody = "Daily goal progress synced";
            } else if ("calc".equalsIgnoreCase(notifPreset) || "calc".equalsIgnoreCase(disguiseMode)) {
                isDisguised = true;
                notifTitle = "Calculator Memory";
                notifBody = "Calculation history backed up";
            } else if ("notes".equalsIgnoreCase(notifPreset) || "notes".equalsIgnoreCase(disguiseMode)) {
                isDisguised = true;
                notifTitle = "Quick Notes";
                notifBody = "Note draft saved locally";
            } else if ("weather".equalsIgnoreCase(notifPreset) || "weather".equalsIgnoreCase(disguiseMode)) {
                isDisguised = true;
                notifTitle = "SkyCast Weather";
                notifBody = "Forecast updated";
            } else if ("ai".equalsIgnoreCase(notifPreset) || "ai".equalsIgnoreCase(disguiseMode)) {
                isDisguised = true;
                notifTitle = "Neural Assistant";
                notifBody = "Your background summary is ready";
            } else if ("discrete".equalsIgnoreCase(notifPreset)) {
                isDisguised = true;
                notifTitle = "JChatt";
                notifBody = "New notification";
            } else if (hidePreview) {
                isDisguised = true;
                notifTitle = sender;
                notifBody = "New encrypted message";
            }

            if (isDisguised) {
                NotificationCompat.Builder db = new NotificationCompat.Builder(ctx, CHANNEL_MESSAGES_ID)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setColor(COLOR_BRAND)
                    .setContentTitle(notifTitle)
                    .setContentText(notifBody)
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                    .setAutoCancel(true)
                    .setContentIntent(pi);
                nm.notify(notifId, db.build());
                return;
            }

            RemoteInput remoteInput = new RemoteInput.Builder(NotificationActionReceiver.EXTRA_VOICE_REPLY)
                .setLabel("Reply privately...")
                .build();

            Intent replyIntent = new Intent(ctx, NotificationActionReceiver.class);
            replyIntent.setAction(NotificationActionReceiver.ACTION_REPLY);
            replyIntent.putExtra("chatId", chatId);
            replyIntent.putExtra("notifId", notifId);

            PendingIntent replyPi = PendingIntent.getBroadcast(
                ctx, notifId + 1, replyIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_MUTABLE : 0)
            );

            NotificationCompat.Action replyAction = new NotificationCompat.Action.Builder(
                R.drawable.ic_call_answer, "Reply", replyPi
            ).addRemoteInput(remoteInput).build();

            Intent readIntent = new Intent(ctx, NotificationActionReceiver.class);
            readIntent.setAction(NotificationActionReceiver.ACTION_MARK_READ);
            readIntent.putExtra("chatId", chatId);
            readIntent.putExtra("notifId", notifId);

            PendingIntent readPi = PendingIntent.getBroadcast(
                ctx, notifId + 2, readIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );

            NotificationCompat.Action readAction = new NotificationCompat.Action.Builder(
                R.drawable.ic_call_end, "Mark read", readPi
            ).build();

            NotificationCompat.Builder builder = new NotificationCompat.Builder(ctx, CHANNEL_MESSAGES_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setColor(COLOR_BRAND)
                .setContentTitle(notifTitle)
                .setContentText(notifBody)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(notifBody))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                .setAutoCancel(true)
                .setContentIntent(pi)
                .addAction(replyAction)
                .addAction(readAction)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE);

            nm.notify(notifId, builder.build());
        } catch (Exception ignored) {}
    }

    public static String authQuery(String token) {
        if (token != null && !token.trim().isEmpty()) {
            return "?auth=" + token.trim();
        }
        return "";
    }

    public static class HttpResult {
        public final int code;
        public final String body;
        public HttpResult(int code, String body) {
            this.code = code;
            this.body = body;
        }
    }

    public static HttpResult httpGet(String urlStr) {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            int code = conn.getResponseCode();
            String body = (code >= 200 && code < 300) ? readStream(conn) : null;
            return new HttpResult(code, body);
        } catch (Exception e) {
            return new HttpResult(-1, null);
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    public static int httpRequest(String method, String urlStr, String jsonBody) {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setRequestMethod(method);
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(jsonBody.getBytes(StandardCharsets.UTF_8));
            }
            return conn.getResponseCode();
        } catch (Exception e) {
            return -1;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static String readStream(HttpURLConnection conn) throws Exception {
        try (BufferedReader r = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
            return sb.toString();
        }
    }
}
