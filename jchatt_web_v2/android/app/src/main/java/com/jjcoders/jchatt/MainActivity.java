package com.jjcoders.jchatt;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.fragment.app.FragmentActivity;

import org.json.JSONArray;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.concurrent.Executor;

public class MainActivity extends BridgeActivity {
    private static final int PERMISSION_REQ_NOTIFICATIONS = 1001;
    private PowerManager.WakeLock wakeLock;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BiometricAuthPlugin.class);
        super.onCreate(savedInstanceState);

        // 1. WhatsApp Luxury Native Status & Nav Bar Theming
        try {
            Window window = getWindow();
            window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            window.setStatusBarColor(Color.parseColor("#0b141a"));
            window.setNavigationBarColor(Color.parseColor("#0b141a"));
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                View decor = window.getDecorView();
                decor.setSystemUiVisibility(decor.getSystemUiVisibility() & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
            }
        } catch (Exception ignored) {}

        // 2. Persistent Wake Lock for CPU Background Keepalive
        try {
            PowerManager powerManager = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (powerManager != null) {
                wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "JChatt::BackgroundSync");
                wakeLock.setReferenceCounted(false);
            }
        } catch (Exception ignored) {}

        // 3. Android 13+ (API 33+) Runtime POST_NOTIFICATIONS Permission (WhatsApp & Telegram Standard)
        requestNotificationPermissionIfNeeded();

        // 3b. Request Battery Optimization Exemption for Telegram-style 100% background delivery
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null && !pm.isIgnoringBatteryOptimizations(getPackageName())) {
                    Intent bIntent = new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                    bIntent.setData(Uri.parse("package:" + getPackageName()));
                    startActivity(bIntent);
                }
            }
        } catch (Exception ignored) {}

        // 4. Native Hardware Back Button Handler (WhatsApp Standard Behavior)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                handleNativeBackAction();
            }
        });

        // 5. Direct JavaScript Interface for reliable sync UID handshake, disguise switching & account persistence
        try {
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().addJavascriptInterface(new Object() {
                    @android.webkit.JavascriptInterface
                    public void setSyncUser(String uid) {
                        setSyncUserWithToken(uid, "");
                    }

                    @android.webkit.JavascriptInterface
                    public void setSyncUser(String uid, String token) {
                        setSyncUserWithToken(uid, token);
                    }

                    private void setSyncUserWithToken(String uid, String token) {
                        if (uid != null && !uid.trim().isEmpty()) {
                            SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                            SharedPreferences.Editor ed = p.edit().putString("sync_uid", uid.trim());
                            if (token != null && !token.trim().isEmpty()) {
                                ed.putString("sync_token", token.trim());
                                ed.putLong("sync_token_ts", System.currentTimeMillis());
                            }
                            ed.commit();
                            JChattSyncEngine.schedulePeriodicSyncJob(MainActivity.this);
                            startSyncService();
                        }
                    }

                    @android.webkit.JavascriptInterface
                    public void clearSyncUser() {
                        SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                        p.edit().remove("sync_uid").remove("sync_token").remove("sync_token_ts").commit();
                        JChattSyncDb.get(MainActivity.this).clearAll();
                    }

                    @android.webkit.JavascriptInterface
                    public String drainNativeSyncCache() {
                        return JChattSyncDb.get(MainActivity.this).drainPendingForWebView();
                    }

                    @android.webkit.JavascriptInterface
                    public void enqueueOutbox(String msgId, String chatId, String patchJson) {
                        JChattSyncDb.get(MainActivity.this).enqueueOutbox(msgId, chatId, patchJson);
                        JChattSyncEngine.scheduleCatchupSyncJob(MainActivity.this, 1200L);
                    }

                    @android.webkit.JavascriptInterface
                    public void removeOutbox(String msgId) {
                        JChattSyncDb.get(MainActivity.this).removeOutbox(msgId);
                    }

                    @android.webkit.JavascriptInterface
                    public int getNativeOutboxCount() {
                        return JChattSyncDb.get(MainActivity.this).getOutboxCount();
                    }

                    @android.webkit.JavascriptInterface
                    public void triggerNativeSyncNow() {
                        JChattSyncEngine.schedulePeriodicSyncJob(MainActivity.this);
                        new Thread(() -> JChattSyncEngine.runDeltaSyncPass(getApplicationContext()), "JChatt-BridgeSync").start();
                    }

                    @android.webkit.JavascriptInterface
                    public void setSavedAccount(String json) {
                        if (json != null && !json.trim().isEmpty()) {
                            SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                            p.edit().putString("saved_account_json", json.trim()).commit();
                        }
                    }

                    @android.webkit.JavascriptInterface
                    public String getSavedAccount() {
                        SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                        return p.getString("saved_account_json", null);
                    }

                    @android.webkit.JavascriptInterface
                    public void clearSavedAccount() {
                        SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                        p.edit().remove("saved_account_json").commit();
                        JChattSyncDb.get(MainActivity.this).clearAll();
                    }

                    @android.webkit.JavascriptInterface
                    public void setDisguiseSettings(String disguise, String notifPreset) {
                        setDisguiseSettings(disguise, notifPreset, false);
                    }

                    @android.webkit.JavascriptInterface
                    public void setDisguiseSettings(String disguise, String notifPreset, boolean hidePreview) {
                        try {
                            SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                            p.edit()
                             .putString("disguise_mode", disguise != null ? disguise : "default")
                             .putString("notif_preset", notifPreset != null ? notifPreset : "neutral")
                             .putBoolean("notif_hide_preview", hidePreview)
                             .commit();
                        } catch (Exception ignored) {}
                    }

                    @android.webkit.JavascriptInterface
                    public void setLauncherDisguise(String disguise) {
                        runOnUiThread(() -> {
                            try {
                                PackageManager pm = getPackageManager();
                                String pkg = getPackageName();

                                ComponentName mainComp = new ComponentName(pkg, pkg + ".MainActivity");
                                ComponentName defAliasComp = new ComponentName(pkg, pkg + ".MainActivityDefault");
                                ComponentName calcComp = new ComponentName(pkg, pkg + ".MainActivityAliasCalc");
                                ComponentName clockComp = new ComponentName(pkg, pkg + ".MainActivityAliasClock");
                                ComponentName notesComp = new ComponentName(pkg, pkg + ".MainActivityAliasNotes");

                                // MainActivity itself must always remain enabled
                                pm.setComponentEnabledSetting(mainComp, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);

                                int defState = PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
                                int calcState = PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
                                int clockState = PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
                                int notesState = PackageManager.COMPONENT_ENABLED_STATE_DISABLED;

                                if ("calc".equalsIgnoreCase(disguise) || "calculator".equalsIgnoreCase(disguise)) {
                                    calcState = PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
                                } else if ("clock".equalsIgnoreCase(disguise)) {
                                    clockState = PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
                                } else if ("notes".equalsIgnoreCase(disguise)) {
                                    notesState = PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
                                } else {
                                    defState = PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
                                }

                                pm.setComponentEnabledSetting(calcComp, calcState, PackageManager.DONT_KILL_APP);
                                pm.setComponentEnabledSetting(clockComp, clockState, PackageManager.DONT_KILL_APP);
                                pm.setComponentEnabledSetting(notesComp, notesState, PackageManager.DONT_KILL_APP);
                                pm.setComponentEnabledSetting(defAliasComp, defState, PackageManager.DONT_KILL_APP);

                                SharedPreferences p = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                                p.edit().putString("disguise_mode", disguise != null ? disguise : "default").commit();
                            } catch (Exception ignored) {}
                        });
                    }

                    @android.webkit.JavascriptInterface
                    @SuppressWarnings("deprecation")
                    public void vibrateWaveform(String timingsJson, String amplitudesJson) {
                        try {
                            if (timingsJson == null || amplitudesJson == null) {
                                return;
                            }
                            JSONArray tArr = new JSONArray(timingsJson);
                            JSONArray aArr = new JSONArray(amplitudesJson);
                            int len = tArr.length();
                            if (len == 0 || len != aArr.length()) {
                                return;
                            }

                            long[] timings = new long[len];
                            int[] amplitudes = new int[len];
                            long totalDuration = 0L;
                            for (int i = 0; i < len; i++) {
                                long t = Math.max(0L, Math.round(tArr.getDouble(i)));
                                int a = Math.max(0, Math.min(255, (int) Math.round(aArr.getDouble(i))));
                                timings[i] = t;
                                amplitudes[i] = a;
                                totalDuration += t;
                            }
                            if (totalDuration <= 0L) {
                                return;
                            }

                            Vibrator vibrator = null;
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                                VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                                if (vm != null) {
                                    vibrator = vm.getDefaultVibrator();
                                }
                            } else {
                                vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                            }

                            if (vibrator == null || !vibrator.hasVibrator()) {
                                return;
                            }

                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                if (vibrator.hasAmplitudeControl()) {
                                    vibrator.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1));
                                } else {
                                    vibrator.vibrate(VibrationEffect.createWaveform(timings, -1));
                                }
                            } else {
                                vibrator.vibrate(timings, -1);
                            }
                        } catch (Exception ignored) {}
                    }

                    @android.webkit.JavascriptInterface
                    public void setSystemBarTheme(boolean isDark) {
                        runOnUiThread(() -> {
                            try {
                                Window window = getWindow();
                                if (window == null) return;
                                window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
                                window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                                int barColor = Color.parseColor(isDark ? "#131f24" : "#ffffff");
                                window.setStatusBarColor(barColor);
                                window.setNavigationBarColor(barColor);
                                WindowInsetsControllerCompat controller =
                                    new WindowInsetsControllerCompat(window, window.getDecorView());
                                controller.setAppearanceLightStatusBars(!isDark);
                                controller.setAppearanceLightNavigationBars(!isDark);
                            } catch (Exception ignored) {}
                        });
                    }
                }, "AndroidSync");
            }
        } catch (Exception ignored) {}

        // 6. Start Native Background Sync Service if user is authenticated
        SharedPreferences prefs = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
        String savedUid = prefs.getString("sync_uid", null);
        if (savedUid != null && !savedUid.trim().isEmpty()) {
            startSyncService();
        }
    }

    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= 33) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    this,
                    new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    PERMISSION_REQ_NOTIFICATIONS
                );
            }
        }
    }

    private void handleNativeBackAction() {
        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().evaluateJavascript(
                "(function() { try { if (window.handleNativeBack) { return window.handleNativeBack() ? 'true' : 'false'; } } catch(e){} return 'false'; })()",
                value -> {
                    if (value == null || "false".equals(value) || "\"false\"".equals(value)) {
                        moveTaskToBack(true);
                    }
                }
            );
        } else {
            moveTaskToBack(true);
        }
    }

    @Override
    public void onBackPressed() {
        handleNativeBackAction();
    }

    public void startSyncService() {
        try {
            SharedPreferences prefs = getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
            String uid = prefs.getString("sync_uid", null);
            String token = prefs.getString("sync_token", null);
            if (uid == null || uid.trim().isEmpty()) {
                return; // Do not start foreground sync without an authenticated user
            }
            Intent serviceIntent = new Intent(this, JChattSyncService.class);
            serviceIntent.putExtra("sync_uid", uid.trim());
            if (token != null) serviceIntent.putExtra("sync_token", token.trim());
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(this, serviceIntent);
            } else {
                startService(serviceIntent);
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onPause() {
        super.onPause();
        try {
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().resumeTimers();
            }
            if (wakeLock != null && !wakeLock.isHeld()) {
                wakeLock.acquire(30 * 60 * 1000L);
            }
        } catch (Exception ignored) {}
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        processIncomingIntent(intent);
    }

    private void processIncomingIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        String chatId = intent.getStringExtra("chatId");
        String callId = intent.getStringExtra("callId");
        String callerUid = intent.getStringExtra("callerUid");
        boolean isVideo = intent.getBooleanExtra("video", false);

        if ("ACTION_ANSWER_CALL".equals(action) && callId != null) {
            if (bridge != null && bridge.getWebView() != null) {
                String js = "setTimeout(function() { " +
                    "if (window.JFE && window.JFE.answerCall) { " +
                    "  window.JFE.answerCall({ callId: '" + callId + "', caller: { uid: '" + (callerUid != null ? callerUid : "") + "' }, video: " + isVideo + " }); " +
                    "} }, 500);";
                bridge.getWebView().evaluateJavascript(js, null);
            }
        } else if (chatId != null && !chatId.isEmpty()) {
            if (bridge != null && bridge.getWebView() != null) {
                String js = "setTimeout(function() { " +
                    "if (window.JCS && window.JCS.openChat) { " +
                    "  window.JCS.openChat('" + chatId + "'); " +
                    "} }, 500);";
                bridge.getWebView().evaluateJavascript(js, null);
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
            processIncomingIntent(getIntent());
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().evaluateJavascript(
                    "(function(){try{if(window.JFE&&window.JFE.onAppResume)window.JFE.onAppResume();}catch(e){}})()",
                    null
                );
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onDestroy() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {}
        super.onDestroy();
    }

    @CapacitorPlugin(name = "BiometricAuth")
    public static class BiometricAuthPlugin extends Plugin {

        @PluginMethod
        public void setSyncUser(PluginCall call) {
            String uid = call.getString("uid");
            String token = call.getString("token", "");
            if (uid != null && !uid.trim().isEmpty()) {
                Context ctx = getContext();
                SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
                SharedPreferences.Editor ed = prefs.edit().putString("sync_uid", uid.trim());
                if (token != null && !token.trim().isEmpty()) {
                    ed.putString("sync_token", token.trim());
                }
                ed.apply();

                Intent serviceIntent = new Intent(ctx, JChattSyncService.class);
                serviceIntent.putExtra("sync_uid", uid.trim());
                if (token != null && !token.trim().isEmpty()) serviceIntent.putExtra("sync_token", token.trim());
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    ContextCompat.startForegroundService(ctx, serviceIntent);
                } else {
                    ctx.startService(serviceIntent);
                }
            }
            call.resolve();
        }

        @PluginMethod
        public void clearSyncUser(PluginCall call) {
            Context ctx = getContext();
            SharedPreferences prefs = ctx.getSharedPreferences("jchatt_prefs", Context.MODE_PRIVATE);
            prefs.edit().remove("sync_uid").remove("sync_token").apply();
            call.resolve();
        }

        @PluginMethod
        public void checkAvailability(PluginCall call) {
            JSObject ret = new JSObject();
            BiometricManager biometricManager = BiometricManager.from(getContext());
            int canAuthenticate = biometricManager.canAuthenticate(
                BiometricManager.Authenticators.BIOMETRIC_STRONG |
                BiometricManager.Authenticators.DEVICE_CREDENTIAL
            );

            if (canAuthenticate == BiometricManager.BIOMETRIC_SUCCESS) {
                ret.put("available", true);
                ret.put("biometryType", "biometrics");
            } else {
                ret.put("available", false);
                ret.put("biometryType", "none");
            }
            call.resolve(ret);
        }

        @PluginMethod
        public void authenticate(PluginCall call) {
            String title = call.getString("reason", "Unlock JChatt Secure Vault");
            getActivity().runOnUiThread(() -> {
                Executor executor = ContextCompat.getMainExecutor(getContext());
                BiometricPrompt biometricPrompt = new BiometricPrompt(
                    (FragmentActivity) getActivity(),
                    executor,
                    new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                            super.onAuthenticationError(errorCode, errString);
                            JSObject ret = new JSObject();
                            ret.put("success", false);
                            ret.put("error", errString.toString());
                            call.resolve(ret);
                        }

                        @Override
                        public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                            super.onAuthenticationSucceeded(result);
                            JSObject ret = new JSObject();
                            ret.put("success", true);
                            call.resolve(ret);
                        }

                        @Override
                        public void onAuthenticationFailed() {
                            super.onAuthenticationFailed();
                        }
                    }
                );

                BiometricPrompt.PromptInfo promptInfo = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle(title)
                    .setSubtitle("Confirm fingerprint or device PIN")
                    .setAllowedAuthenticators(
                        BiometricManager.Authenticators.BIOMETRIC_STRONG |
                        BiometricManager.Authenticators.DEVICE_CREDENTIAL
                    )
                    .build();

                biometricPrompt.authenticate(promptInfo);
            });
        }
    }
}
