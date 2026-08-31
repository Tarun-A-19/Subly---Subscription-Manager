import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import * as SecureStore from 'expo-secure-store';
import api from '../api/client';
import { getUsageData } from './UsageTracker';

/**
 * Background Sync Service
 *
 * Registers a background fetch task that syncs app usage data
 * to the Subly backend every 60 minutes.
 */

const TASK_NAME = 'SUBLY_BACKGROUND_SYNC';

/* ── Background task definition ─────────────────────────────────────────── */

TaskManager.defineTask(TASK_NAME, async () => {
  try {
    const result = await syncUsageData();
    if (result) {
      return BackgroundFetch.BackgroundFetchResult.NewData;
    }
    return BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (err) {
    console.error('[SyncService] Background task error:', err.message);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

/* ── Registration ───────────────────────────────────────────────────────── */

/**
 * Register the background sync task with the OS.
 * Must be called after app initialization.
 */
export async function registerBackgroundSync() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_NAME);
  if (isRegistered) {
    console.log('[SyncService] Background task already registered');
    return;
  }

  await BackgroundFetch.registerTaskAsync(TASK_NAME, {
    minimumInterval: 60 * 60, // 60 minutes
    stopOnTerminate: false,
    startOnBoot: true,
  });

  console.log('[SyncService] Background sync registered');
}

/**
 * Unregister the background task.
 */
export async function unregisterBackgroundSync() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_NAME);
  if (isRegistered) {
    await TaskManager.unregisterTaskAsync(TASK_NAME);
    console.log('[SyncService] Background sync unregistered');
  }
}

/* ── Core sync logic ────────────────────────────────────────────────────── */

/**
 * Sync usage data to the Subly backend.
 * Reads the last 24 hours of usage, filters to known subscription apps,
 * and POSTs them to /api/v1/tracking/sync.
 *
 * @returns {Object|null} Backend response data, or null
 */
export async function syncUsageData() {
  const token = await SecureStore.getItemAsync('subly_token');
  if (!token) {
    console.log('[SyncService] No auth token — skipping sync');
    return null;
  }

  const end = new Date();
  const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);

  const usage = await getUsageData(start, end);
  if (!usage || usage.length === 0) {
    console.log('[SyncService] No usage data to sync');
    return null;
  }

  try {
    const response = await api.post(
      `/api/v1/tracking/sync`,
      {
        sessions: usage.map((u) => ({
          service_name: u.serviceName,
          process_name: null,
          start_time: new Date(u.date).getTime(),
          end_time: new Date(u.date).getTime() + u.duration_seconds * 1000,
          duration_seconds: u.duration_seconds,
          source: 'mobile',
        })),
      }
    );

    // Store last sync timestamp
    await SecureStore.setItemAsync(
      'subly_last_sync',
      new Date().toISOString()
    );

    console.log('[SyncService] Sync success:', response.data);
    return response.data;
  } catch (err) {
    if (err.response?.status === 401) {
      // Token expired — clear it
      await SecureStore.deleteItemAsync('subly_token');
      console.warn('[SyncService] Auth token expired — cleared');
    } else {
      console.error('[SyncService] Sync failed:', err.message);
    }
    return null;
  }
}

/**
 * Manual sync — call directly from the UI "Sync Now" button.
 */
export async function manualSync() {
  return await syncUsageData();
}

/**
 * Get the last sync timestamp.
 * @returns {string|null} ISO timestamp
 */
export async function getLastSyncTime() {
  return await SecureStore.getItemAsync('subly_last_sync');
}
