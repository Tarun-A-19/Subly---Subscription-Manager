const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } = require('electron');
const path = require('path');
const url = require('url');

const storage = require('./tracker/storage');
const monitor = require('./tracker/monitor');
const sync = require('./tracker/sync');

/* ── Globals ────────────────────────────────────────────────────────────── */

let tray = null;
let trayWindow = null;

// Enforce single instance to capture protocol deep links in Windows/Linux
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  process.exit(0);
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance (e.g. clicked deep link), focus our window
    if (trayWindow) {
      if (!trayWindow.isVisible()) trayWindow.show();
      if (trayWindow.isMinimized()) trayWindow.restore();
      trayWindow.focus();
    }
    
    // Command line arguments include the deep link URL (e.g. subly://auth?token=...)
    const deepLinkUrl = commandLine.find(arg => arg.startsWith('subly://'));
    if (deepLinkUrl) handleDeepLink(deepLinkUrl);
  });
}

// macOS deep link handling
app.on('open-url', (event, deepLinkUrl) => {
  event.preventDefault();
  handleDeepLink(deepLinkUrl);
});

// Register the custom protocol 'subly://'
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('subly', process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient('subly');
}

function handleDeepLink(link) {
  try {
    const parsedUrl = new url.URL(link);
    if (parsedUrl.hostname === 'auth') {
      const token = parsedUrl.searchParams.get('token');
      if (token) {
        console.log("Deep link received auth token successfully.");
        sync.setAuthToken(token);
        sendStatusToRenderer();
      }
    }
  } catch (err) {
    console.error("Failed to parse deep link:", err);
  }
}

/* ── Tray window (popup) ────────────────────────────────────────────────── */

function createTrayWindow() {
  trayWindow = new BrowserWindow({
    width: 340,
    height: 420,
    show: false,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    transparent: false,
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  trayWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Hide instead of close
  trayWindow.on('blur', () => {
    if (trayWindow && !trayWindow.isDestroyed()) {
      trayWindow.hide();
    }
  });
}

/* ── Tray icon setup ────────────────────────────────────────────────────── */

function createTray() {
  // Create a 16x16 purple tray icon programmatically (no external file needed)
  const iconSize = 16;
  const icon = nativeImage.createEmpty();
  
  // Use a simple colored icon — works cross-platform
  const canvas = Buffer.alloc(iconSize * iconSize * 4);
  for (let i = 0; i < iconSize * iconSize; i++) {
    const x = i % iconSize;
    const y = Math.floor(i / iconSize);
    const dist = Math.sqrt(
      Math.pow(x - iconSize / 2, 2) + Math.pow(y - iconSize / 2, 2)
    );
    if (dist < iconSize / 2 - 1) {
      canvas[i * 4 + 0] = 0x93;     // R — purple (#9333ea)
      canvas[i * 4 + 1] = 0x33;     // G
      canvas[i * 4 + 2] = 0xea;     // B
      canvas[i * 4 + 3] = 0xff;     // A
    } else {
      canvas[i * 4 + 0] = 0;
      canvas[i * 4 + 1] = 0;
      canvas[i * 4 + 2] = 0;
      canvas[i * 4 + 3] = 0;        // transparent
    }
  }

  const trayIcon = nativeImage.createFromBuffer(canvas, {
    width: iconSize,
    height: iconSize,
  });

  tray = new Tray(trayIcon);
  tray.setToolTip('Subly — Subscription Tracker');

  updateTrayMenu();

  // Toggle tray window on click
  tray.on('click', (event, bounds) => {
    if (!trayWindow) return;
    if (trayWindow.isVisible()) {
      trayWindow.hide();
    } else {
      const { x, y } = bounds;
      const { width, height } = trayWindow.getBounds();
      trayWindow.setBounds({
        x: Math.round(x - width / 2),
        y: Math.round(y - height),
        width,
        height,
      });
      trayWindow.show();
      trayWindow.focus();
      sendStatusToRenderer();
    }
  });
}

/* ── Tray context menu ──────────────────────────────────────────────────── */

function updateTrayMenu() {
  const isPaused = monitor.getIsPaused();
  const contextMenu = Menu.buildFromTemplate([
    {
      label: isPaused ? '▶  Resume Tracking' : '⏸  Pause Tracking',
      click: () => {
        if (isPaused) {
          monitor.resumeTracking();
        } else {
          monitor.pauseTracking();
        }
        updateTrayMenu();
        sendStatusToRenderer();
      },
    },
    {
      label: '🔄  Sync Now',
      click: async () => {
        console.log("Sync Now clicked from Tray");
        await sync.syncNow();
        sendStatusToRenderer();
      },
    },
    { type: 'separator' },
    {
      label: '🌐  Open Subly',
      click: () => {
        const { shell } = require('electron');
        shell.openExternal('http://localhost:5173/dashboard');
      },
    },
    { type: 'separator' },
    {
      label: '❌  Quit',
      click: () => {
        monitor.stopMonitoring();
        sync.stopSyncLoop();
        storage.close();
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
}

/* ── IPC handlers ───────────────────────────────────────────────────────── */

function setupIPC() {
  ipcMain.handle('pause-tracking', () => {
    monitor.pauseTracking();
    updateTrayMenu();
    return { paused: true };
  });

  ipcMain.handle('resume-tracking', () => {
    monitor.resumeTracking();
    updateTrayMenu();
    return { paused: false };
  });

  ipcMain.handle('manual-sync', async () => {
    const result = await sync.syncNow();
    return result;
  });

  ipcMain.handle('get-status', () => {
    return {
      isPaused: monitor.getIsPaused(),
      lastSync: sync.getLastSyncTime(),
      stats: storage.getStats(),
      hasToken: !!sync.getAuthToken(),
    };
  });

  ipcMain.handle('set-auth-token', (_event, token) => {
    sync.setAuthToken(token);
    return { saved: true };
  });
}

/* ── Send status to renderer ────────────────────────────────────────────── */

function sendStatusToRenderer() {
  if (trayWindow && !trayWindow.isDestroyed()) {
    const status = {
      isPaused: monitor.getIsPaused(),
      lastSync: sync.getLastSyncTime(),
      stats: storage.getStats(),
      hasToken: !!sync.getAuthToken(),
    };
    trayWindow.webContents.send('status-update', status);
  }
}

/* ── App lifecycle ──────────────────────────────────────────────────────── */

app.whenReady().then(async () => {
  // Initialise local storage (async — sql.js loads WASM)
  await storage.init();

  // Create tray + popup window
  createTray();
  createTrayWindow();

  // Start tracking + sync
  monitor.startMonitoring();
  sync.startSyncLoop();

  // Wire up IPC
  setupIPC();

  // Auto-start on boot
  app.setLoginItemSettings({ openAtLogin: true });

  console.log('[main] Subly Desktop Agent started');
});

// macOS: hide dock icon
if (process.platform === 'darwin') {
  app.dock.hide();
}

app.on('window-all-closed', (e) => {
  // Don't quit — we run as a tray app
  e.preventDefault();
});

app.on('before-quit', () => {
  monitor.stopMonitoring();
  sync.stopSyncLoop();
  storage.close();
});

app.on('activate', () => {
  if (trayWindow && !trayWindow.isDestroyed()) {
    trayWindow.show();
  }
});
