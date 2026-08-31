const { contextBridge, ipcRenderer } = require('electron');

/**
 * Preload script — exposes a safe IPC bridge to the renderer process
 * via window.api. No Node.js globals leak into the renderer.
 */
contextBridge.exposeInMainWorld('api', {
  /**
   * Pause active-window tracking.
   * @returns {Promise<{ paused: boolean }>}
   */
  pauseTracking: () => ipcRenderer.invoke('pause-tracking'),

  /**
   * Resume active-window tracking.
   * @returns {Promise<{ paused: boolean }>}
   */
  resumeTracking: () => ipcRenderer.invoke('resume-tracking'),

  /**
   * Trigger an immediate sync of unsynced sessions to the backend.
   * @returns {Promise<Object|null>}
   */
  manualSync: () => ipcRenderer.invoke('manual-sync'),

  /**
   * Get current agent status (paused, stats, lastSync, hasToken).
   * @returns {Promise<Object>}
   */
  getStatus: () => ipcRenderer.invoke('get-status'),

  /**
   * Store the user's JWT for authenticated syncs.
   * @param {string} token
   * @returns {Promise<{ saved: boolean }>}
   */
  setAuthToken: (token) => ipcRenderer.invoke('set-auth-token', token),

  /**
   * Subscribe to status updates pushed from main process.
   * @param {function} callback
   */
  onStatusUpdate: (callback) => {
    ipcRenderer.on('status-update', (_event, data) => callback(data));
  },
});
