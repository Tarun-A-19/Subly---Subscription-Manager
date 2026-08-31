const axios = require('axios');
const Store = require('electron-store');
const storage = require('./storage');
const config = require('../config');
const { getInstalledApps, getBrowserHistory } = require('./app_detector');

/**
 * Sync service — periodically pushes unsynced local sessions to the
 * Subly backend at POST /api/v1/tracking/sync.
 */

const store = new Store({ name: 'subly-auth' });
let syncTimer = null;

/* ── Sync loop ──────────────────────────────────────────────────────────── */

/**
 * Start the background sync timer. Runs every SYNC_INTERVAL_MS.
 */
function startSyncLoop() {
  console.log(
    '[sync] Starting — interval',
    config.SYNC_INTERVAL_MS / 1000,
    's'
  );
  syncTimer = setInterval(syncNow, config.SYNC_INTERVAL_MS);

  // Run app detection on startup, then every 24 hours
  syncAppsPresence();
  setInterval(syncAppsPresence, 24 * 60 * 60 * 1000);
}

/**
 * Stop the sync timer.
 */
function stopSyncLoop() {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
}

/* ── Core sync logic ────────────────────────────────────────────────────── */

/**
 * Push all unsynced sessions to the backend in a single POST.
 * On success, marks them as synced in local SQLite.
 * @returns {Object|null} Backend response data, or null on skip/failure
 */
async function syncNow() {
  const token = store.get('auth_token');
  if (!token) {
    if (config.IS_DEBUG) {
      console.log('[sync] No auth token stored — please connect via frontend.');
    }
    return null;
  }

  const sessions = storage.getUnsyncedSessions();
  if (sessions.length === 0) {
    console.log("Sync aborted: No tracking data available in memory.");
    return null;
  }

  console.log(`[sync] Syncing ${sessions.length} session(s)…`);

  try {
    const payload = {
      sessions: sessions.map((s) => ({
        service_name: s.service_name,
        process_name: s.process_name,
        window_title: s.window_title ? s.window_title.substring(0, 500) : s.window_title,
        start_time: s.start_time,
        end_time: s.end_time,
        duration_seconds: s.duration_seconds,
        source: 'desktop',
      })),
    };
    
    console.log("Attempting to send data to:", `${config.BACKEND_URL}/api/v1/tracking/sync`, "Payload:", JSON.stringify(payload));

    const response = await axios.post(
      `${config.BACKEND_URL}/api/v1/tracking/sync`,
      payload,
      {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 30000,
      }
    );

    // Mark all sent sessions as synced
    storage.markSynced(sessions.map((s) => s.id));
    store.set('lastSync', new Date().toISOString());

    console.log('[sync] Success:', response.data);
    return response.data;
  } catch (err) {
    if (err.response?.status === 401) {
      // Token expired or revoked — clear it so the user knows to re-auth
      store.delete('auth_token');
      console.warn('[sync] Auth token rejected (401) — cleared');
    } else {
      console.error(`[sync] Failed:`, {
        message: err.message,
        code: err.code,
        data: err.response?.data
      });
    }
    return null;
  }
}

/**
 * Scan installed apps and browser history, send to backend for matching.
 * Runs once on startup and every 24 hours.
 */
async function syncAppsPresence() {
  const token = store.get('auth_token');
  if (!token) {
    console.log('[sync] No auth token — skipping app detection sync');
    return;
  }

  try {
    console.log('[sync] Scanning installed apps and browser history...');
    const installedApps = getInstalledApps();
    const browserDomains = getBrowserHistory();

    console.log(`[sync] Found ${installedApps.length} apps, ${browserDomains.length} domains`);

    if (installedApps.length === 0 && browserDomains.length === 0) {
      console.log('[sync] No apps or browser history found to sync');
      return;
    }

    const response = await axios.post(
      `${config.BACKEND_URL}/api/v1/detection/apps-present`,
      {
        installed_apps: installedApps,
        browser_domains: browserDomains,
        source: 'desktop'
      },
      {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000
      }
    );

    console.log('[sync] Apps presence synced:', response.data);
  } catch (err) {
    console.error('[sync] Apps presence sync failed:', err.message);
  }
}

/* ── Auth token management ──────────────────────────────────────────────── */

/**
 * Store the JWT so future syncs include it.
 * Called after the user logs in to Subly from the renderer UI.
 * @param {string} token JWT access token
 */
function setAuthToken(token) {
  store.set('auth_token', token);
  console.log('[sync] Auth token saved');
}

/**
 * @returns {string|null} The stored JWT, or null
 */
function getAuthToken() {
  return store.get('auth_token') || null;
}

/**
 * @returns {string|null} ISO timestamp of last successful sync, or null
 */
function getLastSyncTime() {
  return store.get('lastSync') || null;
}

module.exports = {
  startSyncLoop,
  stopSyncLoop,
  syncNow,
  syncAppsPresence,
  setAuthToken,
  getAuthToken,
  getLastSyncTime,
};
