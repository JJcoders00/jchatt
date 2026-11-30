const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'jchatt.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  DELETE FROM users;
  DELETE FROM messages;
  DELETE FROM chats;
  DELETE FROM calls;
  DELETE FROM statuses;
  DELETE FROM sync_outbox;
`);

console.log('CLEAN SLATE VERIFIED:');
console.log('USERS COUNT:', db.prepare('SELECT count(*) as count FROM users').get().count);
console.log('MESSAGES COUNT:', db.prepare('SELECT count(*) as count FROM messages').get().count);
