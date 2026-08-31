/**
 * Renderer process script for the tray popup window.
 * Communicates with the main process via window.api (preload bridge).
 */

/* ── DOM references ─────────────────────────────────────────────────────── */

const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const statToday = document.getElementById('stat-today');
const statUnsynced = document.getElementById('stat-unsynced');
const statLastSync = document.getElementById('stat-last-sync');
const authWarning = document.getElementById('auth-warning');
const authOk = document.getElementById('auth-ok');
const tokenInput = document.getElementById('token-input');
const btnSaveToken = document.getElementById('btn-save-token');
const btnToggle = document.getElementById('btn-toggle');
const btnSync = document.getElementById('btn-sync');
const btnOpen = document.getElementById('btn-open');
const syncIcon = document.getElementById('sync-icon');

let isPaused = false;
let isSyncing = false;

/* ── UI update ──────────────────────────────────────────────────────────── */

function updateUI(status) {
  if (!status) return;

  isPaused = status.isPaused;

  // Status badge
  if (isPaused) {
    statusDot.className = 'w-2 h-2 rounded-full bg-yellow-400';
    statusText.textContent = 'Paused';
    btnToggle.innerHTML = '▶ Resume Tracking';
    btnToggle.style.background = '#9333ea';
  } else {
    statusDot.className = 'w-2 h-2 rounded-full bg-[#1DB954] pulse-dot';
    statusText.textContent = 'Active';
    btnToggle.innerHTML = '⏸ Pause Tracking';
    btnToggle.style.background = '#1DB954';
  }

  // Stats
  if (status.stats) {
    statToday.textContent = status.stats.todayCount || 0;
    statUnsynced.textContent = status.stats.unsynced || 0;
  }

  // Last sync
  if (status.lastSync) {
    const d = new Date(status.lastSync);
    const now = new Date();
    const diffMin = Math.round((now - d) / 60000);
    if (diffMin < 1) {
      statLastSync.textContent = 'Just now';
    } else if (diffMin < 60) {
      statLastSync.textContent = `${diffMin} min ago`;
    } else {
      statLastSync.textContent = d.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } else {
    statLastSync.textContent = 'Never';
  }

  // Auth status
  if (status.hasToken) {
    authWarning.classList.add('hidden');
    authOk.classList.remove('hidden');
  } else {
    authWarning.classList.remove('hidden');
    authOk.classList.add('hidden');
  }
}

/* ── Button handlers ────────────────────────────────────────────────────── */

btnToggle.addEventListener('click', async () => {
  if (isPaused) {
    await window.api.resumeTracking();
  } else {
    await window.api.pauseTracking();
  }
  const status = await window.api.getStatus();
  updateUI(status);
});

btnSync.addEventListener('click', async () => {
  if (isSyncing) return;
  isSyncing = true;
  syncIcon.innerHTML = '<span class="inline-block spin">⟳</span>';
  btnSync.classList.add('opacity-60');

  await window.api.manualSync();
  const status = await window.api.getStatus();
  updateUI(status);

  isSyncing = false;
  syncIcon.textContent = '🔄';
  btnSync.classList.remove('opacity-60');
});

btnOpen.addEventListener('click', () => {
  // Opens default browser to Subly dashboard
  window.open('http://localhost:5173/dashboard');
});

btnSaveToken.addEventListener('click', async () => {
  const token = tokenInput.value.trim();
  if (!token) return;
  await window.api.setAuthToken(token);
  tokenInput.value = '';
  const status = await window.api.getStatus();
  updateUI(status);
});

/* ── Listen for push updates from main process ──────────────────────────── */

window.api.onStatusUpdate((status) => {
  updateUI(status);
});

/* ── Initial load ───────────────────────────────────────────────────────── */

(async () => {
  const status = await window.api.getStatus();
  updateUI(status);
})();
