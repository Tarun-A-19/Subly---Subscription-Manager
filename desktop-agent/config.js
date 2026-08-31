const path = require('path');
const { app } = require('electron');

/**
 * Desktop Agent Configuration
 * All runtime constants for the Subly time tracker.
 */
const IS_DEBUG = process.env.DEBUG_SUBLY === 'true';

module.exports = {
  /** Backend base URL for API calls */
  BACKEND_URL: process.env.SUBLY_BACKEND_URL || 'http://127.0.0.1:8000',

  /** Sync interval: push unsynced sessions to backend every 15 minutes */
  SYNC_INTERVAL_MS: IS_DEBUG ? 15000 : 15 * 60 * 1000,

  /** Active-window polling interval: check foreground app every 5 seconds */
  POLL_INTERVAL_MS: IS_DEBUG ? 1000 : 5000,

  /** Safety cap: never accumulate more than 500 unsynced rows locally */
  MAX_UNSYNCED_SESSIONS: 500,

  /** SQLite database path inside Electron user-data directory */
  DB_PATH: path.join(app.getPath('userData'), 'subly_sessions.db'),

  /** Minimum session duration in seconds — ignore anything shorter */
  MIN_SESSION_SECONDS: 10,
};
