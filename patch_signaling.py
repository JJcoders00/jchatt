import re

file_path = 'jchatt_web_v2/signaling_server.cjs'
with open(file_path, 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add schema migrations for messages and chats tables
migration_anchor = """  if (!userCols.includes('recovery_hash')) {
    db.exec("ALTER TABLE users ADD COLUMN recovery_hash TEXT");
  }"""

new_migrations = """  if (!userCols.includes('recovery_hash')) {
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
  if (!chatCols.includes('active_mask')) db.exec("ALTER TABLE chats ADD COLUMN active_mask TEXT");"""

if migration_anchor in code:
    code = code.replace(migration_anchor, new_migrations)
    print("Added DB migrations for vault, view_once, expires_at, sender_mask")

# 2. Add periodic cleanup for expired ephemeral messages
cleanup_anchor = "setInterval(processSyncOutbox, 3000);"
new_cleanup = """setInterval(processSyncOutbox, 3000);

// Auto-purge expired ephemeral messages
setInterval(() => {
  try {
    const now = Date.now();
    const purged = db.prepare("DELETE FROM messages WHERE expires_at > 0 AND expires_at <= ?").run(now);
    if (purged.changes > 0) {
      console.log(`[Ephemeral Purge] Erased ${purged.changes} expired messages.`);
    }
  } catch (e) {}
}, 5000);"""

if cleanup_anchor in code:
    code = code.replace(cleanup_anchor, new_cleanup)
    print("Added periodic ephemeral cleanup")

# 3. Add Google Apps Script template endpoint
template_endpoint = """  // Google Apps Script Template code endpoint
  if (pathname === '/api/sheets/template' && req.method === 'GET') {
    let template = '';
    const templatePath = path.join(__dirname, '..', 'google_sheets_db.js');
    if (fs.existsSync(templatePath)) {
      template = fs.readFileSync(templatePath, 'utf8');
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ code: template }));
    return;
  }"""

sheet_endpoint_anchor = "if (pathname === '/api/config/google-sheets' && req.method === 'GET') {"
if sheet_endpoint_anchor in code:
    code = code.replace(sheet_endpoint_anchor, template_endpoint + "\n\n  " + sheet_endpoint_anchor)
    print("Added /api/sheets/template endpoint")

# 4. In /api/messages/send, preserve is_vault, view_once, expires_at, sender_mask
old_msg_insert = """      // Insert message into database (idempotent: ignore if already inserted via WebSocket)
      db.prepare(`
        INSERT OR IGNORE INTO messages (id, chat_id, from_user, to_user, type, text, media_data, reply_to, status, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(msgId, chatId, fromUser, toUser, type, text, mediaData, packet.replyTo || null, status, now);"""

new_msg_insert = """      // Insert message into database with privacy & killer feature tags
      const isVault = packet.is_vault || packet.isVault ? 1 : 0;
      const viewOnce = packet.view_once || packet.viewOnce ? 1 : 0;
      const expiresAt = packet.expires_at || packet.expiresAt || 0;
      const senderMask = packet.sender_mask || packet.senderMask || null;

      db.prepare(`
        INSERT OR IGNORE INTO messages (id, chat_id, from_user, to_user, type, text, media_data, reply_to, status, timestamp, is_vault, view_once, expires_at, sender_mask)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(msgId, chatId, fromUser, toUser, type, text, mediaData, packet.replyTo || null, status, now, isVault, viewOnce, expiresAt, senderMask);"""

if old_msg_insert in code:
    code = code.replace(old_msg_insert, new_msg_insert)
    print("Updated message insertion with privacy tags")

# 5. In /api/chats mapping, return is_vault and active_mask
old_chat_map = """      return {
        id: c.id,
        peer: {"""

new_chat_map = """      return {
        id: c.id,
        is_vault: !!c.is_vault,
        active_mask: c.active_mask || null,
        peer: {"""

if old_chat_map in code:
    code = code.replace(old_chat_map, new_chat_map)
    print("Updated chats mapping with is_vault and active_mask")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(code)

print("signaling_server.cjs updated successfully!")
