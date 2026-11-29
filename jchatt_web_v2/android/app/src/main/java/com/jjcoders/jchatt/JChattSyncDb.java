package com.jjcoders.jchatt;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Thread-safe, crash-resilient SQLite (WAL) store shared across MainActivity,
 * JChattSyncService, JChattSyncJobService, BootReceiver, and NotificationActionReceiver.
 * Prevents offline loss when app is closed, restarted, or woken in background.
 */
public class JChattSyncDb extends SQLiteOpenHelper {
    private static final String DB_NAME = "jchatt_native_sync.db";
    private static final int DB_VERSION = 1;
    private static JChattSyncDb instance;

    public static synchronized JChattSyncDb get(Context ctx) {
        if (instance == null) {
            instance = new JChattSyncDb(ctx.getApplicationContext());
        }
        return instance;
    }

    private JChattSyncDb(Context context) {
        super(context, DB_NAME, null, DB_VERSION);
    }

    @Override
    public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        try {
            db.enableWriteAheadLogging();
        } catch (Exception ignored) {}
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE IF NOT EXISTS seen_msgs (msg_id TEXT PRIMARY KEY, seen_at INTEGER)");
        db.execSQL("CREATE TABLE IF NOT EXISTS cached_chats (chat_id TEXT PRIMARY KEY, last_msg_id TEXT, last_ts INTEGER, json TEXT)");
        db.execSQL("CREATE TABLE IF NOT EXISTS cached_msgs (chat_id TEXT NOT NULL, msg_id TEXT NOT NULL, ts INTEGER, json TEXT, pending_bridge INTEGER DEFAULT 1, PRIMARY KEY (chat_id, msg_id))");
        db.execSQL("CREATE TABLE IF NOT EXISTS outbox (msg_id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, payload_json TEXT NOT NULL, created_at INTEGER, attempts INTEGER DEFAULT 0)");
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        onCreate(db);
    }

    public synchronized boolean hasSeenMessage(String msgId) {
        if (msgId == null || msgId.isEmpty()) return false;
        try (Cursor c = getReadableDatabase().rawQuery("SELECT 1 FROM seen_msgs WHERE msg_id=? LIMIT 1", new String[]{msgId})) {
            return c.moveToFirst();
        } catch (Exception e) {
            return false;
        }
    }

    public synchronized void markMessageSeen(String msgId) {
        if (msgId == null || msgId.isEmpty()) return;
        try {
            ContentValues cv = new ContentValues();
            cv.put("msg_id", msgId);
            cv.put("seen_at", System.currentTimeMillis());
            getWritableDatabase().insertWithOnConflict("seen_msgs", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
            // Keep table bounded to recent 1500 message IDs
            getWritableDatabase().execSQL("DELETE FROM seen_msgs WHERE msg_id NOT IN (SELECT msg_id FROM seen_msgs ORDER BY seen_at DESC LIMIT 1500)");
        } catch (Exception ignored) {}
    }

    public synchronized String getLastMsgIdForChat(String chatId) {
        if (chatId == null) return "";
        try (Cursor c = getReadableDatabase().rawQuery("SELECT last_msg_id FROM cached_chats WHERE chat_id=? LIMIT 1", new String[]{chatId})) {
            if (c.moveToFirst()) {
                String v = c.getString(0);
                return v != null ? v : "";
            }
        } catch (Exception ignored) {}
        return "";
    }

    public synchronized void upsertChat(String chatId, String lastMsgId, long lastTs, String jsonStr) {
        if (chatId == null || jsonStr == null) return;
        try {
            ContentValues cv = new ContentValues();
            cv.put("chat_id", chatId);
            cv.put("last_msg_id", lastMsgId != null ? lastMsgId : "");
            cv.put("last_ts", lastTs);
            cv.put("json", jsonStr);
            getWritableDatabase().insertWithOnConflict("cached_chats", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
        } catch (Exception ignored) {}
    }

    public synchronized String getChatJson(String chatId) {
        if (chatId == null) return null;
        try (Cursor c = getReadableDatabase().rawQuery("SELECT json FROM cached_chats WHERE chat_id=? LIMIT 1", new String[]{chatId})) {
            if (c.moveToFirst()) return c.getString(0);
        } catch (Exception ignored) {}
        return null;
    }

    public synchronized void upsertMessage(String chatId, String msgId, long ts, String jsonStr, boolean pendingBridge) {
        if (chatId == null || msgId == null || jsonStr == null) return;
        try {
            ContentValues cv = new ContentValues();
            cv.put("chat_id", chatId);
            cv.put("msg_id", msgId);
            cv.put("ts", ts);
            cv.put("json", jsonStr);
            cv.put("pending_bridge", pendingBridge ? 1 : 0);
            getWritableDatabase().insertWithOnConflict("cached_msgs", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
        } catch (Exception ignored) {}
    }

    public synchronized String drainPendingForWebView() {
        JSONObject out = new JSONObject();
        JSONObject chatsObj = new JSONObject();
        JSONObject msgsObj = new JSONObject();
        try {
            SQLiteDatabase db = getWritableDatabase();
            try (Cursor cc = db.rawQuery("SELECT chat_id, json FROM cached_chats", null)) {
                while (cc.moveToNext()) {
                    try {
                        chatsObj.put(cc.getString(0), new JSONObject(cc.getString(1)));
                    } catch (Exception ignored) {}
                }
            }
            try (Cursor cm = db.rawQuery("SELECT chat_id, msg_id, json FROM cached_msgs WHERE pending_bridge=1 ORDER BY ts ASC LIMIT 300", null)) {
                while (cm.moveToNext()) {
                    String cid = cm.getString(0);
                    String mid = cm.getString(1);
                    try {
                        JSONObject mBox = msgsObj.optJSONObject(cid);
                        if (mBox == null) {
                            mBox = new JSONObject();
                            msgsObj.put(cid, mBox);
                        }
                        mBox.put(mid, new JSONObject(cm.getString(2)));
                    } catch (Exception ignored) {}
                }
            }
            db.execSQL("UPDATE cached_msgs SET pending_bridge=0 WHERE pending_bridge=1");
            out.put("chats", chatsObj);
            out.put("messages", msgsObj);
        } catch (Exception ignored) {}
        return out.toString();
    }

    public synchronized void enqueueOutbox(String msgId, String chatId, String payloadJson) {
        if (msgId == null || chatId == null || payloadJson == null) return;
        try {
            ContentValues cv = new ContentValues();
            cv.put("msg_id", msgId);
            cv.put("chat_id", chatId);
            cv.put("payload_json", payloadJson);
            cv.put("created_at", System.currentTimeMillis());
            cv.put("attempts", 0);
            getWritableDatabase().insertWithOnConflict("outbox", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
        } catch (Exception ignored) {}
    }

    public synchronized List<JSONObject> listOutbox() {
        List<JSONObject> items = new ArrayList<>();
        try (Cursor c = getReadableDatabase().rawQuery("SELECT msg_id, chat_id, payload_json, attempts FROM outbox ORDER BY created_at ASC LIMIT 50", null)) {
            while (c.moveToNext()) {
                JSONObject row = new JSONObject();
                row.put("msgId", c.getString(0));
                row.put("chatId", c.getString(1));
                row.put("payload", c.getString(2));
                row.put("attempts", c.getInt(3));
                items.add(row);
            }
        } catch (Exception ignored) {}
        return items;
    }

    public synchronized void removeOutbox(String msgId) {
        try {
            getWritableDatabase().delete("outbox", "msg_id=?", new String[]{msgId});
        } catch (Exception ignored) {}
    }

    public synchronized int getOutboxCount() {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT COUNT(*) FROM outbox", null)) {
            if (c.moveToFirst()) return c.getInt(0);
        } catch (Exception ignored) {}
        return 0;
    }

    public synchronized void clearAll() {
        try {
            SQLiteDatabase db = getWritableDatabase();
            db.execSQL("DELETE FROM seen_msgs");
            db.execSQL("DELETE FROM cached_chats");
            db.execSQL("DELETE FROM cached_msgs");
            db.execSQL("DELETE FROM outbox");
        } catch (Exception ignored) {}
    }
}
