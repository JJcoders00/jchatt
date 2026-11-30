const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'jchatt.db');
const db = new DatabaseSync(dbPath);
console.log('USERS SCHEMA:', db.prepare("SELECT sql FROM sqlite_master WHERE name='users'").all());
console.log('ALL USERS:', db.prepare("SELECT * FROM users").all());
