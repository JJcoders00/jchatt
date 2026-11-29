package com.jjcoders.jchatt;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;

public class JChattSyncService extends Service {
    public static final int SYNC_NOTIF_ID = JChattSyncEngine.SYNC_NOTIF_ID;
    public static final int SYNC_CALL_NOTIF_ID = JChattSyncEngine.SYNC_CALL_NOTIF_ID;

    private PowerManager.WakeLock wakeLock;
    private volatile boolean isRunning = false;
    private Thread syncThread;
    private Thread callMonitorThread;
    private ConnectivityManager.NetworkCallback networkCallback;
    private volatile String activeRingingCallId = null;

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        JChattSyncEngine.ensureNotificationChannels(this);
        startOngoingForeground();

        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "JChatt::NativeSyncLock");
                wakeLock.setReferenceCounted(false);
                wakeLock.acquire(10 * 60 * 1000L);
            }
        } catch (Exception ignored) {}

        registerNetworkMonitor();
    }

    private void registerNetworkMonitor() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm != null) {
                NetworkRequest request = new NetworkRequest.Builder()
                    .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    .build();
                networkCallback = new ConnectivityManager.NetworkCallback() {
                    @Override
                    public void onAvailable(Network network) {
                        if (syncThread != null && syncThread.isAlive()) {
                            syncThread.interrupt();
                        }
                    }
                };
                cm.registerNetworkCallback(request, networkCallback);
            }
        } catch (Exception ignored) {}
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        boolean forceSyncNow = false;
        if (intent != null) {
            String uid = intent.getStringExtra("sync_uid");
            String token = intent.getStringExtra("sync_token");
            forceSyncNow = intent.getBooleanExtra("force_sync", false);
            if (uid != null && !uid.trim().isEmpty()) {
                SharedPreferences prefs = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                SharedPreferences.Editor ed = prefs.edit().putString("sync_uid", uid.trim());
                if (token != null && !token.trim().isEmpty()) {
                    ed.putString("sync_token", token.trim());
                    ed.putLong("sync_token_ts", System.currentTimeMillis());
                }
                ed.apply();
            }
        }

        JChattSyncEngine.schedulePeriodicSyncJob(this);

        if (!isRunning) {
            isRunning = true;
            startSyncWorkerThread();
            startCallMonitorThread();
            scheduleNextKeepAliveAlarm();
        } else if (forceSyncNow) {
            new Thread(() -> JChattSyncEngine.runDeltaSyncPass(getApplicationContext()), "JChatt-ForceSync").start();
        }

        return START_STICKY;
    }

    private void startOngoingForeground() {
        Intent launchIntent = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (launchIntent == null) launchIntent = new Intent(this, MainActivity.class);
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

        PendingIntent pi = PendingIntent.getActivity(
            this, 0, launchIntent,
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? (PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE) : PendingIntent.FLAG_UPDATE_CURRENT
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, JChattSyncEngine.CHANNEL_SYNC_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setColor(JChattSyncEngine.COLOR_BRAND)
            .setContentTitle("JChatt")
            .setContentText("Private connection active")
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setOngoing(true)
            .setContentIntent(pi);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            int types = ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                types |= ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL;
            }
            if (Build.VERSION.SDK_INT >= 34) {
                types |= ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING;
            }
            startForeground(SYNC_NOTIF_ID, builder.build(), types);
        } else {
            startForeground(SYNC_NOTIF_ID, builder.build());
        }
    }

    private void startSyncWorkerThread() {
        syncThread = new Thread(() -> {
            while (isRunning) {
                try {
                    SharedPreferences prefs = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                    String uid = prefs.getString("sync_uid", null);
                    if (uid == null || uid.isEmpty()) {
                        Thread.sleep(3000);
                        continue;
                    }
                    // 1. Always catch up missed messages & flush offline replies on every reconnect
                    JChattSyncEngine.runDeltaSyncPass(getApplicationContext());
                    // 2. Maintain real-time SSE listener
                    runFirebaseSseStream(uid);
                } catch (InterruptedException ie) {
                    // Woken immediately by network restore
                } catch (Exception e) {
                    try { Thread.sleep(3500); } catch (Exception ignored) {}
                }
            }
        }, "JChatt-Firebase-SSE-Worker");
        syncThread.start();
    }

    private void startCallMonitorThread() {
        callMonitorThread = new Thread(() -> {
            while (isRunning) {
                try {
                    SharedPreferences prefs = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                    String uid = prefs.getString("sync_uid", null);
                    if (uid == null || uid.isEmpty()) {
                        Thread.sleep(3000);
                        continue;
                    }
                    checkIncomingCalls(uid);
                    Thread.sleep(2800);
                } catch (InterruptedException ie) {
                    break;
                } catch (Exception e) {
                    try { Thread.sleep(3000); } catch (Exception ignored) {}
                }
            }
        }, "JChatt-Call-Monitor");
        callMonitorThread.start();
    }

    private void checkIncomingCalls(String uid) {
        try {
            String token = JChattSyncEngine.getValidToken(this, false);
            String urlStr = JChattSyncEngine.FIREBASE_DB_URL + "/v2/calls/" + uid + ".json" + JChattSyncEngine.authQuery(token);
            JChattSyncEngine.HttpResult res = JChattSyncEngine.httpGet(urlStr);
            if (res.code == 401 || res.code == 403) {
                token = JChattSyncEngine.getValidToken(this, true);
                res = JChattSyncEngine.httpGet(JChattSyncEngine.FIREBASE_DB_URL + "/v2/calls/" + uid + ".json" + JChattSyncEngine.authQuery(token));
            }
            if (res.code != 200 || res.body == null) return;

            String json = res.body.trim();
            if (json.equals("null") || json.isEmpty()) {
                if (activeRingingCallId != null) dismissActiveCallNotification();
                return;
            }

            JSONObject callsObj = new JSONObject(json);
            Iterator<String> keys = callsObj.keys();
            long now = System.currentTimeMillis();
            boolean foundRinging = false;

            while (keys.hasNext()) {
                String cId = keys.next();
                JSONObject c = callsObj.optJSONObject(cId);
                if (c == null) continue;
                String status = c.optString("status", "");
                long ts = c.optLong("ts", 0L);

                if ("ringing".equals(status) && (ts == 0L || ts >= (now - 55000L))) {
                    foundRinging = true;
                    if (!cId.equals(activeRingingCallId)) {
                        activeRingingCallId = cId;
                        triggerIncomingCallAlert(cId, c);
                    }
                    break;
                }
            }
            if (!foundRinging && activeRingingCallId != null) {
                dismissActiveCallNotification();
            }
        } catch (Exception ignored) {}
    }

    private void triggerIncomingCallAlert(String callId, JSONObject callObj) {
        try {
            JSONObject caller = callObj.optJSONObject("caller");
            String callerName = callObj.optString("fromName", caller != null ? caller.optString("name", "Contact") : "Contact");
            String callerHandle = callObj.optString("fromHandle", caller != null ? caller.optString("handle", "") : "");
            String callerUid = callObj.optString("from", caller != null ? caller.optString("uid", "") : "");
            boolean isVideo = callObj.optBoolean("video", false);

            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                PowerManager.WakeLock callWake = pm.newWakeLock(
                    PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP | PowerManager.ON_AFTER_RELEASE,
                    "JChatt::CallWakeScreen"
                );
                callWake.acquire(45000);
            }

            Intent fullScreenIntent = new Intent(this, IncomingCallActivity.class);
            fullScreenIntent.putExtra("callId", callId);
            fullScreenIntent.putExtra("callerUid", callerUid);
            fullScreenIntent.putExtra("callerName", callerName);
            fullScreenIntent.putExtra("callerHandle", callerHandle);
            fullScreenIntent.putExtra("video", isVideo);
            fullScreenIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

            PendingIntent fullScreenPendingIntent = PendingIntent.getActivity(
                this, 8881, fullScreenIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );

            Intent declineIntent = new Intent(this, NotificationActionReceiver.class);
            declineIntent.setAction(NotificationActionReceiver.ACTION_DECLINE_CALL);
            declineIntent.putExtra("callId", callId);
            declineIntent.putExtra("notifId", SYNC_CALL_NOTIF_ID);
            PendingIntent declinePendingIntent = PendingIntent.getBroadcast(
                this, 8882, declineIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );

            Intent answerIntent = new Intent(this, MainActivity.class);
            answerIntent.setAction("ACTION_ANSWER_CALL");
            answerIntent.putExtra("callId", callId);
            answerIntent.putExtra("callerUid", callerUid);
            answerIntent.putExtra("video", isVideo);
            answerIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent answerPendingIntent = PendingIntent.getActivity(
                this, 8883, answerIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );

            NotificationCompat.Builder b = new NotificationCompat.Builder(this, JChattSyncEngine.CHANNEL_CALLS_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(callerName)
                .setContentText(isVideo ? "Incoming Encrypted Video Call..." : "Incoming Encrypted Voice Call...")
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setOngoing(true)
                .setAutoCancel(false)
                .setColor(JChattSyncEngine.COLOR_BRAND)
                .setContentIntent(fullScreenPendingIntent)
                .setFullScreenIntent(fullScreenPendingIntent, true)
                .addAction(R.drawable.ic_call_end, "Decline", declinePendingIntent)
                .addAction(R.drawable.ic_call_answer, "Answer", answerPendingIntent);

            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(SYNC_CALL_NOTIF_ID, b.build());
            startActivity(fullScreenIntent);
        } catch (Exception ignored) {}
    }

    private void dismissActiveCallNotification() {
        activeRingingCallId = null;
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(SYNC_CALL_NOTIF_ID);
        } catch (Exception ignored) {}
    }

    private void scheduleNextKeepAliveAlarm() {
        try {
            Intent restartBroadcast = new Intent(this, BootReceiver.class);
            restartBroadcast.setAction("com.jjcoders.jchatt.RESTART_SYNC");
            PendingIntent pi = PendingIntent.getBroadcast(
                this, 1005, restartBroadcast,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am != null) {
                long triggerAt = System.currentTimeMillis() + (12 * 60 * 1000L);
                scheduleSafeWakeAlarm(am, triggerAt, pi);
            }
        } catch (Exception ignored) {}
    }

    private void scheduleSafeWakeAlarm(AlarmManager am, long triggerAt, PendingIntent pi) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (am.canScheduleExactAlarms()) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            } else {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            }
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        } else {
            am.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        }
    }

    private void runFirebaseSseStream(String uid) {
        HttpURLConnection conn = null;
        BufferedReader reader = null;
        try {
            String token = JChattSyncEngine.getValidToken(this, false);
            String urlStr = JChattSyncEngine.FIREBASE_DB_URL + "/v2/userChats/" + uid + ".json" + JChattSyncEngine.authQuery(token);
            conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setRequestProperty("Accept", "text/event-stream");
            conn.setRequestProperty("User-Agent", "JChattNativeSync/2.1");
            conn.setConnectTimeout(25000);
            conn.setReadTimeout(75000);
            conn.connect();

            int code = conn.getResponseCode();
            if (code == 401 || code == 403) {
                conn.disconnect();
                token = JChattSyncEngine.getValidToken(this, true);
                urlStr = JChattSyncEngine.FIREBASE_DB_URL + "/v2/userChats/" + uid + ".json" + JChattSyncEngine.authQuery(token);
                conn = (HttpURLConnection) new URL(urlStr).openConnection();
                conn.setRequestProperty("Accept", "text/event-stream");
                conn.setRequestProperty("User-Agent", "JChattNativeSync/2.1");
                conn.setConnectTimeout(25000);
                conn.setReadTimeout(75000);
                conn.connect();
                code = conn.getResponseCode();
            }

            if (code != 200) {
                Thread.sleep(4000);
                return;
            }

            reader = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
            String line;
            String currentEvent = "message";
            while (isRunning && (line = reader.readLine()) != null) {
                line = line.trim();
                if (line.startsWith("event:")) {
                    currentEvent = line.substring(6).trim();
                } else if (line.startsWith("data:")) {
                    String dataJson = line.substring(5).trim();
                    if (!dataJson.isEmpty() && !dataJson.equals("null")) {
                        handleSseData(uid, currentEvent, dataJson);
                    }
                }
            }
        } catch (Exception ignored) {
        } finally {
            try { if (reader != null) reader.close(); } catch (Exception ignored) {}
            try { if (conn != null) conn.disconnect(); } catch (Exception ignored) {}
        }
    }

    private void handleSseData(String uid, String event, String jsonStr) {
        try {
            if ("auth_revoked".equals(event) || "cancel".equals(event)) {
                JChattSyncEngine.getValidToken(this, true);
                return;
            }
            JSONObject root = new JSONObject(jsonStr);
            String path = root.optString("path", "");
            Object dataObj = root.opt("data");

            if ("/".equals(path) && dataObj instanceof JSONObject) {
                JChattSyncEngine.processUserChatsObject(this, uid, (JSONObject) dataObj, true);
            } else if (dataObj instanceof JSONObject) {
                JSONObject data = (JSONObject) dataObj;
                if (data.has("lastMsgId")) {
                    String chatId = path.replace("/", "").trim();
                    JChattSyncEngine.processSingleChat(this, uid, chatId, data, true);
                } else {
                    Iterator<String> keys = data.keys();
                    while (keys.hasNext()) {
                        String key = keys.next();
                        Object inner = data.opt(key);
                        if (inner instanceof JSONObject && ((JSONObject) inner).has("lastMsgId")) {
                            JChattSyncEngine.processSingleChat(this, uid, key, (JSONObject) inner, true);
                        }
                    }
                }
            } else if (path.contains("/") && dataObj != null) {
                String[] parts = path.split("/");
                if (parts.length >= 2 && !parts[1].isEmpty()) {
                    final String chatId = parts[1];
                    new Thread(() -> JChattSyncEngine.syncSingleChatAndMessages(getApplicationContext(), uid, chatId, true)).start();
                }
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // Schedule Android 12-16 guaranteed persisted JobScheduler wake AND backup alarm
        JChattSyncEngine.schedulePeriodicSyncJob(this);
        JChattSyncEngine.scheduleCatchupSyncJob(this, 1200L);
        try {
            Intent restartBroadcast = new Intent(this, BootReceiver.class);
            restartBroadcast.setAction("com.jjcoders.jchatt.RESTART_SYNC");
            PendingIntent pi = PendingIntent.getBroadcast(
                this, 1001, restartBroadcast,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
            );
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am != null) scheduleSafeWakeAlarm(am, System.currentTimeMillis() + 1000L, pi);
        } catch (Exception ignored) {}
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        isRunning = false;
        try {
            if (networkCallback != null) {
                ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
                if (cm != null) cm.unregisterNetworkCallback(networkCallback);
            }
        } catch (Exception ignored) {}

        try {
            SharedPreferences prefs = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
            String uid = prefs.getString("sync_uid", null);
            if (uid != null && !uid.trim().isEmpty()) {
                JChattSyncEngine.scheduleCatchupSyncJob(this, 1500L);
                Intent restartBroadcast = new Intent(this, BootReceiver.class);
                restartBroadcast.setAction("com.jjcoders.jchatt.RESTART_SYNC");
                PendingIntent pi = PendingIntent.getBroadcast(
                    this, 1002, restartBroadcast,
                    PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0)
                );
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                if (am != null) scheduleSafeWakeAlarm(am, System.currentTimeMillis() + 1200L, pi);
            }
        } catch (Exception ignored) {}

        if (wakeLock != null && wakeLock.isHeld()) {
            try { wakeLock.release(); } catch (Exception ignored) {}
        }
        super.onDestroy();
    }
}
