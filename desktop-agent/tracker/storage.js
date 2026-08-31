const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * Local SQLite storage for tracking sessions.
 * Uses sql.js (pure-JS SQLite) — no native compilation required.
 * Sessions are recorded locally and periodically synced to the Subly backend.
 */
let db = null;
let dbPath = null;

/**
 * Persist the in-memory database to disk.
 */
function saveToDisk() {
  if (!db || !dbPath) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

/**
 * Initialise the SQLite database and ensure the sessions table exists.
 * Called once at startup from main.js.
 */
async function init() {
  const SQL = await initSqlJs();
  dbPath = config.DB_PATH;

  // Load existing database file if present
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    // Ensure parent directory exists
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      service_name    TEXT    NOT NULL,
      process_name    TEXT    NOT NULL,
      window_title    TEXT,
      start_time      INTEGER NOT NULL,
      end_time        INTEGER,
      duration_seconds INTEGER,
      synced          INTEGER DEFAULT 0,
      created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  try {
    db.run("ALTER TABLE sessions ADD COLUMN window_title TEXT");
  } catch (err) {
    // Column already exists
  }

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_sessions_synced ON sessions(synced)
  `);

  saveToDisk();
}

/**
 * Start a new session row. Called when a subscription app gains focus.
 * @param {string} serviceName  Matched subscription service (e.g. "Netflix")
 * @param {string} processName  Raw OS process name (e.g. "Netflix.exe")
 * @param {string} windowTitle  The window title (e.g. tab name in browser)
 * @returns {number} The new row id
 */
function startSession(serviceName, processName, windowTitle) {
  db.run(
    'INSERT INTO sessions (service_name, process_name, window_title, start_time) VALUES (?, ?, ?, ?)',
    [serviceName, processName, windowTitle || null, Date.now()]
  );
  const result = db.exec('SELECT last_insert_rowid() as id');
  const id = result[0].values[0][0];
  saveToDisk();
  return id;
}

/**
 * Finalise an open session with end time and computed duration.
 * @param {number} id              Row id from startSession()
 * @param {number} endTime         Unix-ms timestamp
 * @param {number} durationSeconds Computed duration in whole seconds
 */
function endSession(id, endTime, durationSeconds) {
  db.run(
    'UPDATE sessions SET end_time = ?, duration_seconds = ? WHERE id = ?',
    [endTime, durationSeconds, id]
  );
  saveToDisk();
}

/**
 * Fetch all sessions that have not yet been synced to the backend.
 * @returns {Array<Object>} Rows with synced = 0
 */
function getUnsyncedSessions() {
  const stmt = db.prepare(
    'SELECT * FROM sessions WHERE synced = 0 AND end_time IS NOT NULL ORDER BY id ASC LIMIT ?'
  );
  stmt.bind([config.MAX_UNSYNCED_SESSIONS]);

  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

/**
 * Mark a batch of session rows as successfully synced.
 * @param {number[]} ids  Array of row ids to flag
 */
function markSynced(ids) {
  if (!ids || ids.length === 0) return;

  const placeholders = ids.map(() => '?').join(',');
  db.run(
    `UPDATE sessions SET synced = 1 WHERE id IN (${placeholders})`,
    ids
  );
  saveToDisk();
}

/**
 * Return aggregate stats for the tray popup UI.
 * @returns {{ total: number, unsynced: number, todayCount: number, lastSync: string|null }}
 */
function getStats() {
  const totalResult = db.exec('SELECT COUNT(*) AS c FROM sessions');
  const total = totalResult.length ? totalResult[0].values[0][0] : 0;

  const unsyncedResult = db.exec('SELECT COUNT(*) AS c FROM sessions WHERE synced = 0');
  const unsynced = unsyncedResult.length ? unsyncedResult[0].values[0][0] : 0;

  // Sessions started today (local midnight)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const stmt = db.prepare('SELECT COUNT(*) AS c FROM sessions WHERE start_time >= ?');
  stmt.bind([todayStart.getTime()]);
  let todayCount = 0;
  if (stmt.step()) {
    todayCount = stmt.getAsObject().c;
  }
  stmt.free();

  // Last synced timestamp
  const lastResult = db.exec(
    'SELECT created_at FROM sessions WHERE synced = 1 ORDER BY id DESC LIMIT 1'
  );
  const lastSync = lastResult.length ? lastResult[0].values[0][0] : null;

  return { total, unsynced, todayCount, lastSync };
}

/**
 * Close the database connection and persist final state.
 */
function close() {
  if (db) {
    saveToDisk();
    db.close();
    db = null;
  }
}

module.exports = {
  init,
  startSession,
  endSession,
  getUnsyncedSessions,
  markSynced,
  getStats,
  close,
};
