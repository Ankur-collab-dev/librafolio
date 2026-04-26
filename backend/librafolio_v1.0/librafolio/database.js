const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join(__dirname, 'librafolio.db');
const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for better performance
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

// Add mock transaction
db.transaction = (fn) => {
  return (...args) => {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn(...args);
      db.exec('COMMIT');
      return result;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  };
};

// ─── CREATE TABLES ──────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    title     TEXT NOT NULL,
    author    TEXT NOT NULL,
    isbn      TEXT,
    genre     TEXT DEFAULT 'General',
    copies    INTEGER DEFAULT 1,
    available INTEGER DEFAULT 1,
    year      INTEGER,
    cover_url TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS members (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    email        TEXT UNIQUE NOT NULL,
    phone        TEXT,
    type         TEXT DEFAULT 'Student',
    joined       TEXT DEFAULT (date('now')),
    role         TEXT DEFAULT 'user',
    active_loans INTEGER DEFAULT 0,
    total_fines  REAL DEFAULT 0,
    created_at   TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id          TEXT PRIMARY KEY,
    member_id   TEXT NOT NULL REFERENCES members(id),
    book_id     INTEGER NOT NULL REFERENCES books(id),
    borrow_date TEXT NOT NULL,
    due_date    TEXT NOT NULL,
    return_date TEXT,
    status      TEXT DEFAULT 'Borrowed',
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT,
    phone         TEXT,
    name          TEXT NOT NULL,
    password_hash TEXT,
    firebase_uid  TEXT,
    role          TEXT NOT NULL DEFAULT 'user',
    member_id     TEXT REFERENCES members(id),
    created_at    TEXT DEFAULT (datetime('now')),
    UNIQUE(email),
    UNIQUE(phone),
    UNIQUE(firebase_uid)
  );

  CREATE TABLE IF NOT EXISTS otp_codes (
    id         TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    code       TEXT NOT NULL,
    role       TEXT NOT NULL DEFAULT 'user',
    expires_at TEXT NOT NULL,
    verified   INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL REFERENCES users(id),
    expires_at TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// ─── SEED DATA (only if tables are empty) ──────────────
const memberCount = db.prepare('SELECT COUNT(*) AS c FROM members').get().c;
if (memberCount === 0) {
  const insertMember = db.prepare(
    'INSERT INTO members (id, name, email, phone, type, joined) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const seedMembers = db.transaction(() => {
    insertMember.run('M001', 'Priya Sharma', 'priya.sharma@email.com', '+91 98765 43210', 'Student', '2024-01-10');
    insertMember.run('M002', 'Arjun Mehta', 'arjun.mehta@email.com', '+91 87654 32109', 'Faculty', '2024-02-05');
    insertMember.run('M003', 'Sunita Patel', 'sunita.patel@email.com', '+91 76543 21098', 'Student', '2024-03-12');
    insertMember.run('M004', 'Rahul Gupta', 'rahul.gupta@email.com', '+91 65432 10987', 'Public', '2024-01-22');
    insertMember.run('M005', 'Anjali Singh', 'anjali.singh@email.com', '+91 54321 09876', 'Staff', '2024-04-01');
  });
  seedMembers();

  console.log('✅ Base members seeded.');
}

// ─── MIGRATION: add password_hash if missing ────────────
try {
  db.prepare('SELECT password_hash FROM users LIMIT 1').get();
} catch {
  db.exec('ALTER TABLE users ADD COLUMN password_hash TEXT');
  console.log('✅ Migration: added password_hash column to users.');
}

// ─── MIGRATION: add firebase_uid if missing ─────────────
try {
  db.prepare('SELECT firebase_uid FROM users LIMIT 1').get();
} catch {
  db.exec('ALTER TABLE users ADD COLUMN firebase_uid TEXT');
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid)');
  console.log('✅ Migration: added firebase_uid column to users.');
}

// ─── MIGRATION: add missing member columns ────────────────
try {
  db.prepare('SELECT role FROM members LIMIT 1').get();
} catch {
  db.exec('ALTER TABLE members ADD COLUMN role TEXT DEFAULT "user"');
  db.exec('ALTER TABLE members ADD COLUMN active_loans INTEGER DEFAULT 0');
  db.exec('ALTER TABLE members ADD COLUMN total_fines REAL DEFAULT 0');
  console.log('✅ Migration: added role, active_loans, total_fines to members.');
}

// ─── MIGRATION: add ebook columns to books ────────────────
try {
  db.prepare('SELECT format FROM books LIMIT 1').get();
} catch {
  db.exec('ALTER TABLE books ADD COLUMN format TEXT DEFAULT "physical"');
  db.exec('ALTER TABLE books ADD COLUMN ebook_filename TEXT');
  db.exec('ALTER TABLE books ADD COLUMN ebook_format TEXT');
  db.exec('ALTER TABLE books ADD COLUMN ebook_size INTEGER DEFAULT 0');
  console.log('✅ Migration: added ebook columns to books.');
}

// ─── CREATE ebook_borrows table ───────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS ebook_borrows (
    id          TEXT PRIMARY KEY,
    member_id   TEXT NOT NULL REFERENCES members(id),
    book_id     INTEGER NOT NULL REFERENCES books(id),
    borrow_date TEXT NOT NULL,
    expiry_date TEXT NOT NULL,
    status      TEXT DEFAULT 'Active',
    created_at  TEXT DEFAULT (datetime('now'))
  );
`);

// ─── CREATE reading_progress table ────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS reading_progress (
    id          TEXT PRIMARY KEY,
    member_id   TEXT NOT NULL,
    book_id     INTEGER NOT NULL,
    progress    REAL DEFAULT 0,
    current_page TEXT,
    updated_at  TEXT DEFAULT (datetime('now')),
    UNIQUE(member_id, book_id)
  );
`);

// ─── SEED ADMIN USER ────────────────────────────────────
// Default admin password: "admin123" (hashed with scrypt)
const adminExists = db.prepare('SELECT id FROM users WHERE role = ? LIMIT 1').get('admin');
if (!adminExists) {
  const adminId = crypto.randomUUID();
  // Hash "admin123" with scrypt
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync('admin123', salt, 64).toString('hex');
  const passwordHash = salt + ':' + hash;

  db.prepare(
    'INSERT INTO users (id, email, phone, name, password_hash, role, member_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(adminId, 'admin@librafolio.com', '+919999900000', 'Library Admin', passwordHash, 'admin', null);

  console.log('✅ Admin user seeded: admin@librafolio.com / password: admin123');
}

module.exports = db;
