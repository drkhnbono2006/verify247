import type Database from 'better-sqlite3';

export function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sites (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      domain TEXT NOT NULL,
      api_key TEXT UNIQUE NOT NULL,
      name TEXT,
      created_at INTEGER NOT NULL,
      settings TEXT
    );

    CREATE TABLE IF NOT EXISTS verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      site_id TEXT REFERENCES sites(id),
      session_id TEXT NOT NULL,
      ip TEXT,
      allowed INTEGER NOT NULL,
      risk_score REAL NOT NULL,
      signals TEXT NOT NULL,
      reason TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_verifications_site_time ON verifications(site_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_verifications_allowed ON verifications(site_id, allowed);
    CREATE INDEX IF NOT EXISTS idx_sites_api_key ON sites(api_key);
    CREATE INDEX IF NOT EXISTS idx_sites_user ON sites(user_id);
  `);
}
