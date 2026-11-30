/**
 * JCHATT MAANG-GRADE SOVEREIGN SIGNALING & DATABASE SERVER (v3.1)
 * - Built-in SQLite database persistence (users, chats, messages)
 * - Real user account creation with custom avatars & mascot assets
 * - Zero dummy data: Clean slate
 * - Dual-layer REST API & WebSocket router
 * - Direct APK streaming with application/vnd.android.package-archive
 */

const { WebSocketServer } = require('ws');
const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

// Global crash-proof process guards
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION GUARD]:', err.stack || err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('[UNHANDLED REJECTION GUARD]:', reason);
});


const PORT = 5174;
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize SQLite database
const DB_FILE = path.join(DATA_DIR, 'jchatt.db');
const db = new DatabaseSync(DB_FILE);

// High-concurrency performance tuning for 1000+ concurrent users
try {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA cache_size = -64000;
    PRAGMA temp_store = MEMORY;
    PRAGMA busy_timeout = 5000;
    PRAGMA mmap_size = 268435456;
    PRAGMA wal_autocheckpoint = 1000;
  `);
  // Periodic passive WAL checkpointing
  setInterval(() => {
    try { db.exec('PRAGMA wal_checkpoint(PASSIVE);'); } catch (_) {}
  }, 60000);
} catch (e) {
  console.warn('[SQLite Pragma Warning]:', e.message);
}

function hashPin(pin) {
  if (!pin) return '';
  return crypto.createHash('sha256').update(String(pin)).digest('hex');
}

// Set up database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar_url TEXT DEFAULT '/images/mascot/mascot_hero.png',
    status TEXT DEFAULT 'Available',
    pin_hash TEXT,
    duress_pin_hash TEXT,
    recovery_hash TEXT,
    created_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY,
    user1 TEXT NOT NULL,
    user2 TEXT NOT NULL,
    last_message TEXT DEFAULT '',
    last_message_time INTEGER DEFAULT 0,
    unread_user1 INTEGER DEFAULT 0,
    unread_user2 INTEGER DEFAULT 0,
    updated_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    from_user TEXT NOT NULL,
    to_user TEXT NOT NULL,
    type TEXT DEFAULT 'text',
    text TEXT,
    media_data TEXT,
    reply_to TEXT,
    status TEXT DEFAULT 'sent',
    timestamp INTEGER
  );

  CREATE TABLE IF NOT EXISTS calls (
    id TEXT PRIMARY KEY,
    caller TEXT NOT NULL,
    callee TEXT NOT NULL,
    type TEXT DEFAULT 'voice',
    status TEXT DEFAULT 'completed',
    duration INTEGER DEFAULT 0,
    timestamp INTEGER
  );

  CREATE TABLE IF NOT EXISTS statuses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    text TEXT,
    media_url TEXT,
    bg_color TEXT DEFAULT '#0a2230',
    created_at INTEGER,
    expires_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_messages_chat_timestamp ON messages(chat_id, timestamp);
  CREATE INDEX IF NOT EXISTS idx_messages_to_user_status ON messages(to_user, status);
  CREATE INDEX IF NOT EXISTS idx_chats_user1 ON chats(user1);
  CREATE INDEX IF NOT EXISTS idx_chats_user2 ON chats(user2);
  CREATE INDEX IF NOT EXISTS idx_chats_updated_at ON chats(updated_at);
  CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);
  CREATE INDEX IF NOT EXISTS idx_messages_expires_at ON messages(expires_at) WHERE expires_at > 0;
  CREATE INDEX IF NOT EXISTS idx_calls_users ON calls(caller, callee, timestamp);
  CREATE INDEX IF NOT EXISTS idx_statuses_expires ON statuses(expires_at);
  CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id);

  CREATE TABLE IF NOT EXISTS sync_outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    payload TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    attempts INTEGER DEFAULT 0,
    created_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_sync_outbox_status ON sync_outbox(status);
`);

// Schema migrations
try {
  const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!userCols.includes('avatar_url')) {
    db.exec("ALTER TABLE users ADD COLUMN avatar_url TEXT DEFAULT '/images/mascot/mascot_hero.png'");
  }
  if (!userCols.includes('pin_hash')) {
    db.exec("ALTER TABLE users ADD COLUMN pin_hash TEXT");
  }
  if (!userCols.includes('duress_pin_hash')) {
    db.exec("ALTER TABLE users ADD COLUMN duress_pin_hash TEXT");
  }
  if (!userCols.includes('recovery_hash')) {
    db.exec("ALTER TABLE users ADD COLUMN recovery_hash TEXT");
  }

  // Schema migrations for messages table
  const msgCols = db.prepare('PRAGMA table_info(messages)').all().map(c => c.name);
  if (!msgCols.includes('is_vault')) db.exec("ALTER TABLE messages ADD COLUMN is_vault INTEGER DEFAULT 0");
  if (!msgCols.includes('view_once')) db.exec("ALTER TABLE messages ADD COLUMN view_once INTEGER DEFAULT 0");
  if (!msgCols.includes('viewed_at')) db.exec("ALTER TABLE messages ADD COLUMN viewed_at INTEGER DEFAULT 0");
  if (!msgCols.includes('expires_at')) db.exec("ALTER TABLE messages ADD COLUMN expires_at INTEGER DEFAULT 0");
  if (!msgCols.includes('sender_mask')) db.exec("ALTER TABLE messages ADD COLUMN sender_mask TEXT");

  // Schema migrations for chats table
  const chatCols = db.prepare('PRAGMA table_info(chats)').all().map(c => c.name);
  if (!chatCols.includes('is_vault')) db.exec("ALTER TABLE chats ADD COLUMN is_vault INTEGER DEFAULT 0");
  if (!chatCols.includes('active_mask')) db.exec("ALTER TABLE chats ADD COLUMN active_mask TEXT");
} catch (e) {
  console.warn('[Database Migration Warning]:', e);
}

console.log('[Database] SQLite initialized at:', DB_FILE);

// ===== HIGH-THROUGHPUT PREPARED STATEMENTS REGISTRY (Zero per-packet compilation) =====
const STMTS = {
  getUser: db.prepare('SELECT * FROM users WHERE id = ?'),
  getUserSafe: db.prepare('SELECT id, name, avatar_url, status, created_at FROM users WHERE id = ?'),
  getUserId: db.prepare('SELECT id FROM users WHERE id = ?'),
  insertUserFull: db.prepare(`
    INSERT INTO users (id, name, avatar_url, status, pin_hash, duress_pin_hash, recovery_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),
  insertUserBasic: db.prepare('INSERT OR IGNORE INTO users (id, name, avatar_url, created_at) VALUES (?, ?, ?, ?)'),
  
  getChat: db.prepare('SELECT * FROM chats WHERE id = ?'),
  getUserChats: db.prepare('SELECT * FROM chats WHERE user1 = ? OR user2 = ? ORDER BY updated_at DESC'),
  insertChat: db.prepare(`
    INSERT INTO chats (id, user1, user2, last_message, last_message_time, unread_user1, unread_user2, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),
  updateChatUser1: db.prepare(`
    UPDATE chats SET last_message = ?, last_message_time = ?, unread_user1 = unread_user1 + ?, updated_at = ?
    WHERE id = ?
  `),
  updateChatUser2: db.prepare(`
    UPDATE chats SET last_message = ?, last_message_time = ?, unread_user2 = unread_user2 + ?, updated_at = ?
    WHERE id = ?
  `),
  resetUnreadUser1: db.prepare('UPDATE chats SET unread_user1 = 0 WHERE id = ?'),
  resetUnreadUser2: db.prepare('UPDATE chats SET unread_user2 = 0 WHERE id = ?'),
  
  insertMessage: db.prepare(`
    INSERT OR IGNORE INTO messages (id, chat_id, from_user, to_user, type, text, media_data, reply_to, status, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  insertMessageFull: db.prepare(`
    INSERT OR IGNORE INTO messages (id, chat_id, from_user, to_user, type, text, media_data, reply_to, status, timestamp, is_vault, view_once, expires_at, sender_mask)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  purgeExpiredMessages: db.prepare("DELETE FROM messages WHERE expires_at > 0 AND expires_at <= ?"),
  getAllUsers: db.prepare("SELECT * FROM users"),
  getRecentMessages: db.prepare("SELECT * FROM messages ORDER BY timestamp DESC LIMIT 100"),
  getChatMessages: db.prepare('SELECT * FROM messages WHERE chat_id = ? ORDER BY timestamp ASC LIMIT 200'),
  getPendingMessages: db.prepare("SELECT * FROM messages WHERE to_user = ? AND status = 'sent' ORDER BY timestamp ASC LIMIT 200"),
  markDelivered: db.prepare("UPDATE messages SET status = 'delivered' WHERE id = ?"),
  markChatMessagesRead: db.prepare("UPDATE messages SET status = 'read' WHERE chat_id = ? AND to_user = ?"),
  
  insertCall: db.prepare(`
    INSERT INTO calls (id, caller, callee, type, status, duration, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  getUserCalls: db.prepare('SELECT * FROM calls WHERE caller = ? OR callee = ? ORDER BY timestamp DESC LIMIT 50'),
  
  getActiveStatuses: db.prepare(`
    SELECT s.*, u.name as user_name, u.avatar_url as user_avatar
    FROM statuses s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.expires_at > ?
    ORDER BY s.created_at DESC
    LIMIT 30
  `),
  insertStatus: db.prepare(`
    INSERT INTO statuses (id, user_id, text, media_url, bg_color, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  
  searchUsersWithQuery: db.prepare(`
    SELECT id, name, avatar_url, status, created_at
    FROM users
    WHERE (LOWER(id) LIKE ? OR LOWER(name) LIKE ?) AND id != ?
    ORDER BY created_at DESC
    LIMIT 50
  `),
  listUsersExclude: db.prepare(`
    SELECT id, name, avatar_url, status, created_at
    FROM users
    WHERE id != ?
    ORDER BY created_at DESC
    LIMIT 50
  `),
  
  countUsers: db.prepare('SELECT count(*) as count FROM users'),
  countMessages: db.prepare('SELECT count(*) as count FROM messages'),
  countPendingSync: db.prepare("SELECT count(*) as count FROM sync_outbox WHERE status = 'pending'"),
  insertSync: db.prepare(`
    INSERT INTO sync_outbox (action, payload, status, attempts, created_at)
    VALUES (?, ?, 'pending', 0, ?)
  `),
  getPendingSyncItems: db.prepare(`
    SELECT * FROM sync_outbox
    WHERE status = 'pending' OR (status = 'failed' AND attempts < 5)
    ORDER BY id ASC LIMIT 10
  `),
  setSyncStatus: db.prepare("UPDATE sync_outbox SET status = 'syncing' WHERE id = ?"),
  deleteSyncItem: db.prepare('DELETE FROM sync_outbox WHERE id = ?'),
  failSyncItem: db.prepare("UPDATE sync_outbox SET status = 'failed', attempts = attempts + 1 WHERE id = ?")
};


// High-concurrency atomic transaction helper for message ingestion & chat upsert
function saveMessageAndUpsertChat(m) {
  db.exec('BEGIN IMMEDIATE');
  try {
    // 1. Ensure users exist
    STMTS.insertUserBasic.run(m.fromUser, m.fromUser.replace('@', ''), '/images/mascot/mascot_hero.png', m.now);
    STMTS.insertUserBasic.run(m.toUser, m.toUser.replace('@', ''), '/images/mascot/mascot_hero.png', m.now);

    // 2. Insert message
    STMTS.insertMessageFull.run(
      m.msgId, m.chatId, m.fromUser, m.toUser,
      m.type, m.text, m.mediaData, m.replyTo || null,
      m.status, m.now, m.isVault || 0, m.viewOnce || 0,
      m.expiresAt || 0, m.senderMask || null
    );

    // 3. Upsert chat atomically
    const lastSnippet = formatSnippet(m.type, m.text);
    const existingChat = STMTS.getChat.get(m.chatId);
    if (existingChat) {
      if (existingChat.user1 === m.toUser) {
        STMTS.updateChatUser1.run(lastSnippet, m.now, 1, m.now, m.chatId);
      } else {
        STMTS.updateChatUser2.run(lastSnippet, m.now, 1, m.now, m.chatId);
      }
    } else {
      STMTS.insertChat.run(m.chatId, m.fromUser, m.toUser, lastSnippet, m.now, 0, 1, m.now);
    }

    db.exec('COMMIT');
    return true;
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (_) {}
    throw err;
  }
}

function formatSnippet(type, text) {
  if (type === 'image') return '📷 Photo';
  if (type === 'doodle') return '🎨 Hand-drawn Doodle';
  if (type === 'chess') return '♟️ Chess move';
  if (type === 'truth_or_dare') return '🎲 Truth or Dare';
  if (type === 'trivia') return '🧠 Trivia Challenge';
  if (type === 'dice_coin') return '🪙 Quick Decision';
  if (type === 'voice') return '🎤 Voice note';
  if (type === 'sticker') return '🎨 Sticker';
  return text || 'Encrypted message';
}

// ===== GOOGLE SHEETS UNLIMITED WORLDWIDE DB SYNC ENGINE =====
const SHEETS_CONFIG_FILE = path.join(DATA_DIR, 'sheets_config.json');
let sheetsConfig = { url: process.env.GOOGLE_SHEETS_WEBAPP_URL || '', enabled: true };
try {
  if (fs.existsSync(SHEETS_CONFIG_FILE)) {
    sheetsConfig = JSON.parse(fs.readFileSync(SHEETS_CONFIG_FILE, 'utf8'));
  }
} catch (e) {
  console.warn('[Sheets Config Load Warning]:', e.message);
}

function saveSheetsConfig(newConfig) {
  sheetsConfig = { ...sheetsConfig, ...newConfig };
  fs.writeFileSync(SHEETS_CONFIG_FILE, JSON.stringify(sheetsConfig, null, 2), 'utf8');
}

function enqueueSync(action, payload) {
  if (!sheetsConfig.url || !sheetsConfig.enabled) return;
  try {
    STMTS.insertSync.run(action, JSON.stringify(payload), Date.now());
  } catch (err) {
    console.error('[Sync Queue Error]:', err.message);
  }
}

let isSyncing = false;
async function processSyncOutbox() {
  if (isSyncing || !sheetsConfig.url || !sheetsConfig.enabled) return;
  
  let pendingItems;
  try {
    pendingItems = db.prepare(`
      SELECT * FROM sync_outbox 
      WHERE status = 'pending' OR (status = 'failed' AND attempts < 5)
      ORDER BY id ASC LIMIT 10
    `).all();
  } catch (e) {
    return;
  }

  if (!pendingItems || pendingItems.length === 0) return;
  isSyncing = true;

  for (const item of pendingItems) {
    try {
      db.prepare("UPDATE sync_outbox SET status = 'syncing' WHERE id = ?").run(item.id);
      const parsed = JSON.parse(item.payload);
      const postBody = { action: item.action, ...parsed };

      const response = await fetch(sheetsConfig.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postBody)
      });

      if (response.ok) {
        db.prepare('DELETE FROM sync_outbox WHERE id = ?').run(item.id);
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (e) {
      db.prepare(`
        UPDATE sync_outbox 
        SET status = 'failed', attempts = attempts + 1 
        WHERE id = ?
      `).run(item.id);
      console.warn(`[Sync Warning] Failed item ${item.id}: ${e.message}`);
      break;
    }
  }
  isSyncing = false;
}
setInterval(processSyncOutbox, 3000);

// Auto-purge expired ephemeral messages
setInterval(() => {
  try {
    const now = Date.now();
    const purged = STMTS.purgeExpiredMessages.run(now);
    if (purged.changes > 0) {
      console.log(`[Ephemeral Purge] Erased ${purged.changes} expired messages.`);
    }
  } catch (e) {}
}, 5000);

async function hydrateFromGoogleSheetsIfEmpty() {
  if (!sheetsConfig.url || !sheetsConfig.enabled) return;
  try {
    const userCount = db.prepare('SELECT count(*) as count FROM users').get().count;
    if (userCount === 0) {
      console.log('[Cloud Hydration] Checking Google Sheets for existing cloud users...');
      const res = await fetch(`${sheetsConfig.url}?action=get_users`);
      if (res.ok) {
        const data = await res.json();
        if (data.users && Array.isArray(data.users)) {
          const stmt = db.prepare('INSERT OR IGNORE INTO users (id, name, avatar_url, status, created_at) VALUES (?, ?, ?, ?, ?)');
          for (const u of data.users) {
            stmt.run(u.id, u.display_name || u.name || u.id.replace('@', ''), u.avatar_url || '/images/mascot/mascot_hero.png', u.status_text || 'Privacy is better than WhatsApp.', Date.now());
          }
          console.log(`[Cloud Hydration] Restored ${data.users.length} users from Google Sheets.`);
        }
      }
    }
  } catch (e) {
    console.log('[Cloud Hydration Notice]:', e.message);
  }
}
setTimeout(hydrateFromGoogleSheetsIfEmpty, 2000);


// In-memory active connections: Map<peerId, { ws, profile, lastSeen }>
const peers = new Map();

// High-concurrency safe send with backpressure buffer guard
function safeWsSend(recipientWs, payload) {
  if (recipientWs && recipientWs.readyState === 1 /* OPEN */) {
    if (recipientWs.bufferedAmount > 256 * 1024) {
      console.warn('[Relay Warning] Backpressure high on socket (>256KB), dropping non-critical frame');
      return false;
    }
    try {
      recipientWs.send(typeof payload === 'string' ? payload : JSON.stringify(payload));
      return true;
    } catch (e) {
      console.error('[Relay Send Error]:', e.message);
    }
  }
  return false;
}


// Helper to normalize user IDs (e.g. "johan" -> "@johan")
function normId(id) {
  if (!id) return '';
  id = String(id).trim().toLowerCase().replace(/\s+/g, '');
  if (!id || id === '@') return '';
  return id.startsWith('@') ? id : '@' + id;
}

// Helper to get or create a chat ID between two users deterministically
function getChatId(u1, u2) {
  const [a, b] = [normId(u1), normId(u2)].sort();
  return `chat_${a.replace(/[^a-z0-9]/g, '')}_${b.replace(/[^a-z0-9]/g, '')}`;
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Static assets helper
  const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.apk': 'application/vnd.android.package-archive',
    '.json': 'application/json'
  };

  // Serve APK download
  if (pathname === '/jchatt.apk' || pathname === '/api/jchatt.apk') {
    const apkPath = path.join(__dirname, 'public', 'jchatt.apk');
    if (fs.existsSync(apkPath)) {
      const stat = fs.statSync(apkPath);
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': stat.size,
        'Content-Disposition': 'attachment; filename="jchatt.apk"'
      });
      fs.createReadStream(apkPath).pipe(res);
      return;
    }
  }

  // Serve static images and public assets (including doodle patterns, icons, and manifest)
  const publicPath = path.join(__dirname, 'public', pathname.replace(/^\//, ''));
  if (pathname !== '/' && pathname !== '/app' && fs.existsSync(publicPath) && fs.statSync(publicPath).isFile()) {
    const ext = path.extname(publicPath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=3600' });
    fs.createReadStream(publicPath).pipe(res);
    return;
  }

  // Serve web application index.html at root
  if (pathname === '/' || pathname === '/index.html' || pathname === '/app') {
    const htmlPath = path.join(__dirname, 'index.html');
    if (fs.existsSync(htmlPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(htmlPath).pipe(res);
      return;
    }
  }

  // Helper to parse JSON body
  function readJson(callback) {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        callback(null, data);
      } catch (err) {
        callback(err, null);
      }
    });
  }

  // Health / status endpoint
  if (pathname === '/api/status') {
    const userCount = db.prepare('SELECT count(*) as count FROM users').get().count;
    const msgCount = db.prepare('SELECT count(*) as count FROM messages').get().count;
    let pendingCount = 0;
    try {
      pendingCount = db.prepare('SELECT count(*) as count FROM sync_outbox WHERE status = "pending"').get().count;
    } catch (e) {}

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'JChatt Sovereign Private Relay & DB',
      version: '3.1.0',
      database: 'SQLite',
      totalRegisteredUsers: userCount,
      totalMessages: msgCount,
      onlinePeers: Array.from(peers.keys()),
      googleSheets: {
        configured: !!sheetsConfig.url,
        url: sheetsConfig.url ? sheetsConfig.url.slice(0, 30) + '...' : '',
        pendingSyncCount: pendingCount
      },
      time: new Date().toISOString()
    }));
    return;
  }

  // Google Sheets DB Config endpoints
    // Google Apps Script Template code endpoint
  if (pathname === '/api/sheets/template' && req.method === 'GET') {
    let template = '';
    const templatePath = path.join(__dirname, '..', 'google_sheets_db.js');
    if (fs.existsSync(templatePath)) {
      template = fs.readFileSync(templatePath, 'utf8');
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ code: template }));
    return;
  }

  if (pathname === '/api/config/google-sheets' && req.method === 'GET') {
    let pendingCount = 0;
    try {
      pendingCount = db.prepare('SELECT count(*) as count FROM sync_outbox WHERE status = "pending"').get().count;
    } catch (e) {}
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      configured: !!sheetsConfig.url,
      url: sheetsConfig.url,
      enabled: sheetsConfig.enabled,
      pendingCount: pendingCount
    }));
    return;
  }

  if (pathname === '/api/config/google-sheets' && req.method === 'POST') {
    readJson((err, body) => {
      if (err || !body) { res.writeHead(400); res.end(JSON.stringify({ error: 'Invalid JSON' })); return; }
      const newUrl = (body.url || '').trim();
      const enabled = body.enabled !== false;
      saveSheetsConfig({ url: newUrl, enabled });
      console.log('[Google Sheets Config Updated]:', newUrl ? 'URL Set' : 'URL Cleared');
      if (newUrl) {
        // Enqueue existing data if any
        setTimeout(processSyncOutbox, 500);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, url: newUrl, enabled }));
    });
    return;
  }

  if (pathname === '/api/sync/google-sheets' && req.method === 'POST') {
    // Manual sync trigger
    if (!sheetsConfig.url) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Google Sheets URL not configured' }));
      return;
    }
    // Enqueue all users and recent messages for full sync
    try {
      const users = db.prepare('SELECT * FROM users').all();
      users.forEach(u => {
        enqueueSync('save_user', { user: { id: u.id, handle: u.id, display_name: u.name, status_text: u.status } });
      });
      const recentMsgs = db.prepare('SELECT * FROM messages ORDER BY timestamp DESC LIMIT 100').all();
      recentMsgs.forEach(m => {
        enqueueSync('save_message', { message: { id: m.id, chat_id: m.chat_id, sender_handle: m.from_user, recipient_handle: m.to_user, ciphertext: m.text, type: m.type } });
      });
      setTimeout(processSyncOutbox, 200);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, enqueuedUsers: users.length, enqueuedMessages: recentMsgs.length }));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  // 1a. GET /api/auth/check-handle?handle=...
  if (pathname === '/api/auth/check-handle' && req.method === 'GET') {
    const raw = parsedUrl.query.handle || parsedUrl.query.username || parsedUrl.query.id || '';
    const clean = String(raw).trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_-]/g, '');
    if (!clean || clean.length < 2) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ available: false, short: true, error: 'Handle must be at least 2 characters', handle: '@' + clean }));
      return;
    }
    const id = '@' + clean;
    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ available: !existing, handle: id, taken: !!existing }));
    return;
  }

  // 1b. POST /api/auth/register (MAANG-grade formal sign-up with conflict prevention)
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    readJson((err, body) => {
      if (err || !body) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
        return;
      }

      const raw = body.username || body.id || '';
      const clean = String(raw).trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_-]/g, '');
      if (!clean || clean.length < 2) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Valid sovereign handle required (at least 2 characters)' }));
        return;
      }
      const id = '@' + clean;

      // Check if handle already exists -> 409 Conflict
      const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
      if (existing) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: `Sovereign handle ${id} is already taken on JChatt. Choose a different unique handle or sign in with your PIN.`,
          code: 'HANDLE_CONFLICT'
        }));
        return;
      }

      const name = (body.name || id.replace('@', '')).trim();
      const avatarUrl = body.avatarUrl || body.avatar_url || '/images/mascot/mascot_hero.png';
      const statusText = body.status || 'Private by default';
      const pinHash = hashPin(body.pin || body.password || '');
      const duressHash = hashPin(body.duressPin || '');
      const recoveryHash = hashPin(body.recoveryPhrase || '');
      const now = Date.now();

      db.prepare(`
        INSERT INTO users (id, name, avatar_url, status, pin_hash, duress_pin_hash, recovery_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name, avatarUrl, statusText, pinHash, duressHash, recoveryHash, now);

      const user = db.prepare('SELECT id, name, avatar_url, status, created_at FROM users WHERE id = ?').get(id);
      enqueueSync('save_user', {
        user: {
          id: user.id,
          handle: user.id,
          display_name: user.name,
          avatar_index: 0,
          status_text: user.status,
          created_at: new Date(now).toISOString()
        }
      });
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, user }));
    });
    return;
  }

  // 1c. POST /api/auth/login (Formal account authentication)
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    readJson((err, body) => {
      if (err || !body) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
        return;
      }

      const raw = body.username || body.id || '';
      const id = normId(raw);
      if (!id) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Handle required for sign in' }));
        return;
      }

      let user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
      if (!user) {
        if (body.autoCreate) {
          const rawHandle = id.replace(/^@/, '');
          const defaultName = rawHandle.charAt(0).toUpperCase() + rawHandle.slice(1);
          const avatarUrl = body.avatarUrl || '/images/mascot/mascot_hero.png';
          const pinHash = hashPin(body.pin || '0000');
          const duressPinHash = hashPin('9999');
          const now = new Date().toISOString();

          try {
            db.prepare("INSERT INTO users (id, name, avatar_url, pin_hash, duress_pin_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(id, defaultName, avatarUrl, pinHash, duressPinHash, now);

            user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
            const safeUser = { id: user.id, name: user.name, avatar_url: user.avatar_url, status: user.status, created_at: user.created_at, autoCreated: true };
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, user: safeUser, autoCreated: true }));
            return;
          } catch (createErr) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to auto-create account: ' + createErr.message }));
            return;
          }
        }
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Account ${id} not found. Please create your Sovereign ID first.`, code: "USER_NOT_FOUND", handle: id }));
        return;
      }

      // If user has a pin_hash and PIN is provided
      if (user.pin_hash && body.pin) {
        const inputHash = hashPin(body.pin);
        if (inputHash === user.duress_pin_hash) {
          // Duress PIN entered! Flag user as in decoy mode
          const safeUser = { id: user.id, name: user.name, avatar_url: user.avatar_url, status: user.status, isDuress: true };
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, user: safeUser, decoy: true }));
          return;
        }
        if (inputHash !== user.pin_hash) {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Incorrect 4-digit PIN.', code: 'INVALID_PIN' }));
          return;
        }
      }

      const safeUser = { id: user.id, name: user.name, avatar_url: user.avatar_url, status: user.status, created_at: user.created_at };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, user: safeUser }));
    });
    return;
  }

  // 1d. GET /api/calls/list & POST /api/calls/log
  if (pathname === '/api/calls/list' && req.method === 'GET') {
    const user = normId(parsedUrl.query.user || '');
    const calls = db.prepare(`
      SELECT * FROM calls
      WHERE caller = ? OR callee = ?
      ORDER BY timestamp DESC
      LIMIT 50
    `).all(user, user);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ calls }));
    return;
  }

  if (pathname === '/api/calls/log' && req.method === 'POST') {
    readJson((err, body) => {
      if (err || !body) { res.writeHead(400); res.end(); return; }
      const id = 'call_' + Date.now();
      const caller = normId(body.caller);
      const callee = normId(body.callee);
      const type = body.type || 'voice';
      const status = body.status || 'completed';
      const duration = parseInt(body.duration || 0, 10);
      const now = Date.now();

      db.prepare(`
        INSERT INTO calls (id, caller, callee, type, status, duration, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, caller, callee, type, status, duration, now);

      enqueueSync('save_call', {
        call: { id, caller, callee, call_type: type, duration_sec: duration, status, started_at: new Date(now).toISOString() }
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, callId: id }));
    });
    return;
  }

  // 1e. GET /api/statuses/list & POST /api/statuses/post
  if (pathname === '/api/statuses/list' && req.method === 'GET') {
    const now = Date.now();
    const statuses = db.prepare(`
      SELECT s.*, u.name as user_name, u.avatar_url as user_avatar
      FROM statuses s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.expires_at > ?
      ORDER BY s.created_at DESC
      LIMIT 30
    `).all(now);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ statuses }));
    return;
  }

  if (pathname === '/api/statuses/post' && req.method === 'POST') {
    readJson((err, body) => {
      if (err || !body) { res.writeHead(400); res.end(); return; }
      const id = 'status_' + Date.now();
      const userId = normId(body.userId || body.user_id);
      const text = body.text || '';
      const mediaUrl = body.mediaUrl || body.media_url || null;
      const bgColor = body.bgColor || '#0a2230';
      const now = Date.now();
      const expires = now + (24 * 60 * 60 * 1000); // 24 hours

      db.prepare(`
        INSERT INTO statuses (id, user_id, text, media_url, bg_color, created_at, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, userId, text, mediaUrl, bgColor, now, expires);

      enqueueSync('save_status', {
        status: { id, user_handle: userId, text, media_url: mediaUrl, expires_at: new Date(expires).toISOString() }
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, statusId: id }));
    });
    return;
  }

  // 2. GET /api/users/list or GET /api/users/search
  if ((pathname === '/api/users/list' || pathname === '/api/users/search') && req.method === 'GET') {
    const q = (parsedUrl.query.q || '').trim().toLowerCase();
    const exclude = normId(parsedUrl.query.exclude || '');

    let stmt;
    if (q) {
      stmt = db.prepare(`
        SELECT id, name, avatar_url, status, created_at
        FROM users
        WHERE (LOWER(id) LIKE ? OR LOWER(name) LIKE ?) AND id != ?
        ORDER BY created_at DESC
        LIMIT 50
      `).all(`%${q}%`, `%${q}%`, exclude);
    } else {
      stmt = db.prepare(`
        SELECT id, name, avatar_url, status, created_at
        FROM users
        WHERE id != ?
        ORDER BY created_at DESC
        LIMIT 50
      `).all(exclude);
    }

    // Attach online status
    const usersWithOnline = stmt.map(u => ({
      ...u,
      online: peers.has(u.id)
    }));

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ users: usersWithOnline }));
    return;
  }

  // 3. GET /api/chats?user=@alice
  if (pathname === '/api/chats' && req.method === 'GET') {
    const user = normId(parsedUrl.query.user || '');
    if (!user) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ chats: [] }));
      return;
    }

    const chats = db.prepare(`
      SELECT * FROM chats
      WHERE user1 = ? OR user2 = ?
      ORDER BY updated_at DESC
    `).all(user, user);

    const result = chats.map(c => {
      const peerId = (c.user1 === user) ? c.user2 : c.user1;
      const peerProfile = db.prepare('SELECT * FROM users WHERE id = ?').get(peerId) || {
        id: peerId,
        name: peerId.replace('@', ''),
        avatar_url: '/images/mascot/mascot_hero.png',
        status: ''
      };

      const unread = (c.user1 === user) ? c.unread_user1 : c.unread_user2;

      return {
        id: c.id,
        is_vault: !!c.is_vault,
        active_mask: c.active_mask || null,
        peer: {
          ...peerProfile,
          online: peers.has(peerId)
        },
        lastMessage: c.last_message,
        last_message: c.last_message,
        lastMessageTime: c.last_message_time,
        last_message_time: c.last_message_time,
        unread: unread,
        unread_count: unread,
        updatedAt: c.updated_at,
        updated_at: c.updated_at
      };
    });

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ chats: result }));
    return;
  }

  // 4. GET /api/messages?chatId=...&user=@alice
  if (pathname === '/api/messages' && req.method === 'GET') {
    const chatId = parsedUrl.query.chatId;
    const user = normId(parsedUrl.query.user || '');

    if (!chatId) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ messages: [] }));
      return;
    }

    const messages = db.prepare(`
      SELECT * FROM messages
      WHERE chat_id = ?
      ORDER BY timestamp ASC
      LIMIT 200
    `).all(chatId);

    // Reset unread count for requesting user
    const chat = db.prepare('SELECT * FROM chats WHERE id = ?').get(chatId);
    if (chat && user) {
      if (chat.user1 === user) {
        db.prepare('UPDATE chats SET unread_user1 = 0 WHERE id = ?').run(chatId);
      } else if (chat.user2 === user) {
        db.prepare('UPDATE chats SET unread_user2 = 0 WHERE id = ?').run(chatId);
      }
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ messages }));
    return;
  }

  // 5. POST /api/messages/send
  if (pathname === '/api/messages/send' && req.method === 'POST') {
    readJson((err, packet) => {
      console.log('[/api/messages/send received packet]:', JSON.stringify(packet), 'err:', err);
      if (err || !packet) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Valid JSON required' }));
        return;
      }

      const rawFrom = packet.from || packet.from_user || packet.fromUser;
      const rawTo = packet.to || packet.to_user || packet.toUser;
      const fromUser = normId(rawFrom);
      const toUser = normId(rawTo);

      if (!fromUser || !toUser) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'from and to required' }));
        return;
      }

      const text = packet.text || '';
      const type = packet.type || 'text';
      const mediaDataRaw = packet.mediaData || packet.media_data || null;
      const mediaData = (mediaDataRaw && typeof mediaDataRaw === 'object') ? JSON.stringify(mediaDataRaw) : mediaDataRaw;
      const msgId = packet.id || ('msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6));
      const now = Date.now();
      const chatId = packet.chat_id || packet.chatId || getChatId(fromUser, toUser);

      // Save sender user if not existing
      if (!db.prepare('SELECT id FROM users WHERE id = ?').get(fromUser)) {
        db.prepare('INSERT INTO users (id, name, avatar_url, created_at) VALUES (?, ?, ?, ?)').run(
          fromUser, fromUser.replace('@', ''), '/images/mascot/mascot_hero.png', now
        );
      }
      // Save recipient user if not existing
      if (!db.prepare('SELECT id FROM users WHERE id = ?').get(toUser)) {
        db.prepare('INSERT INTO users (id, name, avatar_url, created_at) VALUES (?, ?, ?, ?)').run(
          toUser, toUser.replace('@', ''), '/images/mascot/mascot_hero.png', now
        );
      }

      // Check if recipient is online right now
      const isOnline = peers.has(toUser);
      const status = isOnline ? 'delivered' : 'sent';

      // Insert message into database with privacy & killer feature tags
      const isVault = packet.is_vault || packet.isVault ? 1 : 0;
      const viewOnce = packet.view_once || packet.viewOnce ? 1 : 0;
      const expiresAt = packet.expires_at || packet.expiresAt || 0;
      const senderMask = packet.sender_mask || packet.senderMask || null;

      db.prepare(`
        INSERT OR IGNORE INTO messages (id, chat_id, from_user, to_user, type, text, media_data, reply_to, status, timestamp, is_vault, view_once, expires_at, sender_mask)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(msgId, chatId, fromUser, toUser, type, text, mediaData, packet.replyTo || null, status, now, isVault, viewOnce, expiresAt, senderMask);

      // Upsert chat record
      const existingChat = db.prepare('SELECT * FROM chats WHERE id = ?').get(chatId);
      const lastSnippet = formatSnippet(type, text);

      if (existingChat) {
        if (existingChat.user1 === toUser) {
          db.prepare(`
            UPDATE chats SET last_message = ?, last_message_time = ?, unread_user1 = unread_user1 + 1, updated_at = ?
            WHERE id = ?
          `).run(lastSnippet, now, now, chatId);
        } else {
          db.prepare(`
            UPDATE chats SET last_message = ?, last_message_time = ?, unread_user2 = unread_user2 + 1, updated_at = ?
            WHERE id = ?
          `).run(lastSnippet, now, now, chatId);
        }
      } else {
        db.prepare(`
          INSERT INTO chats (id, user1, user2, last_message, last_message_time, unread_user1, unread_user2, updated_at)
          VALUES (?, ?, ?, ?, ?, 0, 1, ?)
        `).run(chatId, fromUser, toUser, lastSnippet, now, now);
      }

      enqueueSync('save_message', {
        message: {
          id: msgId,
          chat_id: chatId,
          sender_handle: fromUser,
          recipient_handle: toUser,
          ciphertext: text,
          type: type,
          timestamp: new Date(now).toISOString()
        }
      });

      // Deliver via WebSocket if recipient is connected
      const packetToSend = {
        type: 'chat_message',
        message: {
          id: msgId,
          chat_id: chatId,
          chatId: chatId,
          from_user: fromUser,
          to_user: toUser,
          from: fromUser,
          to: toUser,
          type: type,
          text: text,
          media_data: mediaData,
          mediaData: mediaData,
          timestamp: now,
          status: status
        }
      };

      const recipient = peers.get(toUser);
      if (recipient && recipient.ws && recipient.ws.readyState === 1 /* OPEN */) {
        try {
          recipient.ws.send(JSON.stringify(packetToSend));
        } catch (e) {
          console.error('[Relay Send Error]:', e);
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        messageId: msgId,
        chatId: chatId,
        status: status,
        delivered: isOnline
      }));
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

// WebSocket Server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  let myPeerId = null;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(raw);

      // 0. Keepalive Heartbeat Pong
      if (data.type === 'ping') {
        ws.isAlive = true;
        safeWsSend(ws, { type: 'pong', timestamp: Date.now() });
        return;
      }

      // 1. Registration with race condition prevention
      if (data.type === 'register') {
        myPeerId = normId(data.peerId);
        if (!myPeerId) return;

        ws.peerId = myPeerId;
        ws.profile = data.profile || {};

        // Terminate existing stale socket for this peer if any
        const existingPeer = peers.get(myPeerId);
        if (existingPeer && existingPeer.ws !== ws) {
          try { existingPeer.ws.terminate(); } catch (_) {}
        }

        peers.set(myPeerId, { ws, profile: ws.profile, lastSeen: Date.now() });
        console.log(`[WebSocket] Connected: ${myPeerId} (Active Peers: ${peers.size})`);

        // Ensure user exists in SQLite (cached statement)
        const existing = STMTS.getUserId.get(myPeerId);
        if (!existing) {
          STMTS.insertUserBasic.run(myPeerId, ws.profile.name || myPeerId.replace('@', ''), ws.profile.avatarUrl || '/images/mascot/mascot_hero.png', Date.now());
        }

        safeWsSend(ws, {
          type: 'registered',
          peerId: myPeerId,
          timestamp: Date.now()
        });

        // Flush any unread / pending messages in a single SQLite transaction!
        const pending = STMTS.getPendingMessages.all(myPeerId);

        if (pending && pending.length > 0) {
          console.log(`[WebSocket] Delivering ${pending.length} offline messages to ${myPeerId} (Transactional)`);
          db.exec('BEGIN TRANSACTION');
          try {
            for (const m of pending) {
              safeWsSend(ws, {
                type: 'message',
                id: m.id,
                chatId: m.chat_id,
                from: m.from_user,
                to: m.to_user,
                msgType: m.type,
                text: m.text,
                mediaData: m.media_data,
                timestamp: m.timestamp,
                status: 'delivered'
              });
              STMTS.markDelivered.run(m.id);
            }
            db.exec('COMMIT');
          } catch (e) {
            db.exec('ROLLBACK');
          }
        }
        return;
      }

      // 2. Real-time Message Sending via WebSocket
      if (data.type === 'message' || data.type === 'chat_message') {
        const payload = data.message || data;
        const fromUser = normId(myPeerId || payload.from_user || payload.from);
        const toUser = normId(payload.to_user || payload.to);
        if (!toUser) return;

        const text = payload.text || '';
        const msgType = payload.type || payload.msgType || 'text';
        const mediaDataRaw = payload.media_data || payload.mediaData || null;
        const mediaData = (mediaDataRaw && typeof mediaDataRaw === 'object') ? JSON.stringify(mediaDataRaw) : mediaDataRaw;
        const msgId = payload.id || ('msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6));
        const chatId = payload.chat_id || payload.chatId || getChatId(fromUser, toUser);
        const now = Date.now();

        const isOnline = peers.has(toUser);
        const status = isOnline ? 'delivered' : 'sent';

        // Persist to SQLite (idempotent: ignore if already inserted via HTTP)
        db.prepare(`
          INSERT OR IGNORE INTO messages (id, chat_id, from_user, to_user, type, text, media_data, reply_to, status, timestamp)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(msgId, chatId, fromUser, toUser, msgType, text, mediaData, payload.replyTo || null, status, now);

        // Update chat
        const lastSnippet = formatSnippet(msgType, text);
        const existingChat = db.prepare('SELECT * FROM chats WHERE id = ?').get(chatId);
        if (existingChat) {
          const isUser1 = existingChat.user1 === toUser;
          db.prepare(`
            UPDATE chats
            SET last_message = ?, last_message_time = ?,
                unread_user1 = unread_user1 + ?, unread_user2 = unread_user2 + ?,
                updated_at = ?
            WHERE id = ?
          `).run(lastSnippet, now, isUser1 ? 1 : 0, isUser1 ? 0 : 1, now, chatId);
        } else {
          db.prepare(`
            INSERT INTO chats (id, user1, user2, last_message, last_message_time, unread_user1, unread_user2, updated_at)
            VALUES (?, ?, ?, ?, ?, 0, 1, ?)
          `).run(chatId, fromUser, toUser, lastSnippet, now, now);
        }

        enqueueSync('save_message', {
          message: {
            id: msgId,
            chat_id: chatId,
            sender_handle: fromUser,
            recipient_handle: toUser,
            ciphertext: text,
            type: msgType,
            timestamp: new Date(now).toISOString()
          }
        });

        // ACK to sender
        safeWsSend(ws, {
          type: 'ack',
          id: msgId,
          chatId: chatId,
          status: status,
          timestamp: now
        });

        // Send to recipient if online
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
        }
        return;
      }

      // 3. Typing indicator relay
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
      }

      // 4. Read receipt relay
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
      }

      // 5. WebRTC call signaling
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
      }

    } catch (e) {
      console.error('[WebSocket Error]:', e);
    }
  });

  ws.on('close', () => {
    if (myPeerId && peers.get(myPeerId)?.ws === ws) {
      peers.delete(myPeerId);
      console.log(`[WebSocket] Disconnected: ${myPeerId} (Remaining: ${peers.size})`);
    }
  });

  ws.on('error', (err) => {
    console.warn(`[WebSocket Socket Error]: ${err.message}`);
  });
});

const interval = setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.isAlive) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on('close', () => clearInterval(interval));

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[JChatt Database & Signaling Hub v3.1] Listening on 0.0.0.0:${PORT}`);
});

// Also listen on port 5173 for convenience
try {
  const secondary = http.createServer((req, res) => {
    server.emit('request', req, res);
  });
  secondary.on('upgrade', (req, socket, head) => {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });
  secondary.listen(5173, '0.0.0.0', () => {
    console.log(`[JChatt Database & Signaling Hub v3.1] Also listening on 0.0.0.0:5173`);
  }).on('error', (err) => {
    console.log('[Notice] Port 5173 in use or unavailable:', err.message);
  });
} catch (e) {}
