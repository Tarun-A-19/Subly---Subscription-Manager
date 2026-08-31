const activeWin = require('active-win');
const storage = require('./storage');
const config = require('../config');

/**
 * Active-window monitor.
 * Polls the foreground window every POLL_INTERVAL_MS, matches it against
 * known subscription services, and records sessions locally in SQLite.
 */

/* ── Current tracking state ─────────────────────────────────────────────── */

let currentSession = null; // { serviceName, processName, startTime, id }
let pollTimer = null;
let isPaused = false;

/* ── Known subscription services ────────────────────────────────────────── */

const KNOWN_SUBSCRIPTIONS = {
  /**
   * Map of OS process names (case-insensitive) → canonical service name.
   * Covers macOS (.app) and Windows (.exe) variants.
   */
  processNames: {
    // Entertainment
    'netflix':            'Netflix',
    'netflix.app':        'Netflix',
    'netflix.exe':        'Netflix',
    'spotify':            'Spotify',
    'spotify.app':        'Spotify',
    'spotify.exe':        'Spotify',
    'discord':            'Discord',
    'discord.app':        'Discord',
    'discord.exe':        'Discord',
    'vlc':                'VLC',
    'vlc.app':            'VLC',

    // Productivity
    'notion':             'Notion',
    'notion.app':         'Notion',
    'notion.exe':         'Notion',
    'slack':              'Slack',
    'slack.app':          'Slack',
    'slack.exe':          'Slack',
    'zoom':               'Zoom',
    'zoom.us':            'Zoom',
    'zoom.exe':           'Zoom',
    'linear':             'Linear',
    'linear.app':         'Linear',

    // Creative
    'figma':              'Figma',
    'figma.app':          'Figma',
    'figma.exe':          'Figma',
    'figma_agent':        'Figma',
    'figma_agent.app':    'Figma',
    'adobe photoshop':    'Adobe',
    'photoshop':          'Adobe',
    'photoshop.exe':      'Adobe',
    'illustrator':        'Adobe',
    'illustrator.exe':    'Adobe',
    'premiere pro':       'Adobe',
    'premiere':           'Adobe',
    'after effects':      'Adobe',
    'lightroom':          'Adobe',
    'adobe':              'Adobe',
    'canva':              'Canva',
    'canva.app':          'Canva',
    'canva.exe':          'Canva',

    // Developer
    'code':               'GitHub Copilot',
    'code.exe':           'GitHub Copilot',
    'code.app':           'GitHub Copilot',
    'visual studio code': 'GitHub Copilot',

    // Browsers
    'chrome.exe':         'Browser',
    'google chrome':      'Browser',
    'msedge.exe':         'Browser',
    'microsoft edge':     'Browser',
    'brave.exe':          'Browser',
    'brave browser':      'Browser',
    'firefox.exe':        'Browser',
    'mozilla firefox':    'Browser',
    'safari':             'Browser',
    'opera.exe':          'Browser',

    // Cloud Storage
    'dropbox':            'Dropbox',
    'dropbox.app':        'Dropbox',
    'dropbox.exe':        'Dropbox',
    'onedrive':           'Microsoft 365',
    'onedrive.exe':       'Microsoft 365',

    // Communication
    'microsoft teams':    'Microsoft 365',
    'teams':              'Microsoft 365',
    'teams.exe':          'Microsoft 365',
  },

  /**
   * Window-title substring matching (case-insensitive).
   * Used as a fallback when process name doesn't match.
   */
  titleKeywords: {
    'youtube':       'YouTube Premium',
    'netflix':       'Netflix',
    'spotify':       'Spotify',
    'disney+':       'Disney+',
    'disneyplus':    'Disney+',
    'hulu':          'Hulu',
    'apple music':   'Apple Music',
    'prime video':   'Amazon Prime',
    'amazon prime':  'Amazon Prime',
    'twitch':        'Twitch',
    'crunchyroll':   'Crunchyroll',
    'hbo max':       'HBO Max',
    'paramount+':    'Paramount+',
    'peacock':       'Peacock',
    'figma':         'Figma',
    'notion':        'Notion',
    'canva':         'Canva',
    'grammarly':     'Grammarly',
    'chatgpt':       'ChatGPT Plus',
    'midjourney':    'Midjourney',
    'duolingo':      'Duolingo',
    'coursera':      'Coursera',
    'udemy':         'Udemy',
    'skillshare':    'Skillshare',
  },
};

/* ── Service matching ───────────────────────────────────────────────────── */

/**
 * Attempt to match a foreground window to a known subscription service.
 * @param {string} processName  OS-reported process name
 * @param {string} windowTitle  The window's title bar text
 * @returns {string|null}       Canonical service name or null
 */
function matchService(processName, windowTitle) {
  const procLower = (processName || '').toLowerCase();
  const titleLower = (windowTitle || '').toLowerCase();

  // 1. Direct process-name match
  for (const [key, service] of Object.entries(KNOWN_SUBSCRIPTIONS.processNames)) {
    if (procLower === key || procLower.includes(key)) {
      return service;
    }
  }

  // 2. Window-title keyword match
  for (const [keyword, service] of Object.entries(KNOWN_SUBSCRIPTIONS.titleKeywords)) {
    if (titleLower.includes(keyword)) {
      return service;
    }
  }

  return null;
}

/* ── Session lifecycle ──────────────────────────────────────────────────── */

/**
 * Finalise the current open session and persist it to SQLite.
 * Ignores sessions shorter than MIN_SESSION_SECONDS.
 */
function finalizeSession() {
  if (!currentSession) return;

  const endTime = Date.now();
  const durationSeconds = Math.round((endTime - currentSession.startTime) / 1000);

  if (durationSeconds < config.MIN_SESSION_SECONDS) {
    // Too short — discard
    currentSession = null;
    return;
  }

  storage.endSession(currentSession.id, endTime, durationSeconds);
  
  if (config.IS_DEBUG) {
    console.log(`[debug-monitor] Finalizing session for ${currentSession.serviceName}: ${durationSeconds}s`);
  } else {
    console.log(`[monitor] Session ended: ${currentSession.serviceName} — ${durationSeconds}s`);
  }
  
  currentSession = null;
}

/* ── Polling loop ───────────────────────────────────────────────────────── */

/**
 * Called every POLL_INTERVAL_MS. Reads the active window and manages
 * session start/end transitions.
 */
async function pollActiveWindow() {
  try {
    if (isPaused) return;

    const win = await activeWin();
    
    if (config.IS_DEBUG && win) {
      console.log(`[debug-monitor] Active window: ${win.owner.name} - "${win.title}"`);
    }

    if (!win) {
      // No active window (locked screen, etc.) — close any open session
      if (currentSession) finalizeSession();
      return;
    }

    const serviceName = matchService(win.owner.name, win.title);

    if (!serviceName) {
      // Active window is not a known subscription app
      if (currentSession) finalizeSession();
      return;
    }

    // Same app/tab still in foreground — do nothing
    if (currentSession && currentSession.serviceName === serviceName && currentSession.windowTitle === win.title) {
      return;
    }

    // Different app or tab → close previous, open new
    if (currentSession) finalizeSession();

    const id = storage.startSession(serviceName, win.owner.name, win.title);
    currentSession = {
      serviceName,
      processName: win.owner.name,
      windowTitle: win.title,
      startTime: Date.now(),
      id,
    };
    console.log(`[monitor] Session started: ${serviceName} (${win.owner.name} - ${win.title})`);
  } catch (err) {
    console.error('[monitor] Poll error:', err.message);
  }
}

/* ── Public API ─────────────────────────────────────────────────────────── */

/**
 * Begin polling the active window at the configured interval.
 */
function startMonitoring() {
  console.log('[monitor] Starting — polling every', config.POLL_INTERVAL_MS, 'ms');
  pollTimer = setInterval(pollActiveWindow, config.POLL_INTERVAL_MS);
  // Also poll immediately on start
  pollActiveWindow();
}

/**
 * Stop the polling loop and finalise any open session.
 */
function stopMonitoring() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  finalizeSession();
  console.log('[monitor] Stopped');
}

/**
 * Pause tracking without clearing the timer.
 * Any open session is finalised.
 */
function pauseTracking() {
  isPaused = true;
  finalizeSession();
  console.log('[monitor] Paused');
}

/**
 * Resume tracking after a pause.
 */
function resumeTracking() {
  isPaused = false;
  console.log('[monitor] Resumed');
}

/**
 * @returns {boolean} Whether tracking is currently paused
 */
function getIsPaused() {
  return isPaused;
}

module.exports = {
  startMonitoring,
  stopMonitoring,
  pauseTracking,
  resumeTracking,
  getIsPaused,
  matchService,
  KNOWN_SUBSCRIPTIONS,
};
