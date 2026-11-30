const Database = require('better-sqlite3');
const db = new Database('./jchatt_v2.db');
console.log('TABLES:', db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all());
try {
  console.log('USERS:', db.prepare('SELECT id, name, pin, is_seed FROM users').all());
} catch(e) {
  console.error(e.message);
}
