import { requireNativeModule } from 'expo-modules-core';

// It loads the native module object from the JSI or falls back to
// the bridge module (from NativeModulesProxy) if the remote debugger is on.
const ExpoUsageStats = requireNativeModule('ExpoUsageStats');

export function checkPermission(): boolean {
  return ExpoUsageStats.checkPermission();
}

export function getUsageStats(startTime: number, endTime: number): Array<{ packageName: string, totalTimeInForeground: number, lastTimeUsed: number }> {
  return ExpoUsageStats.getUsageStats(startTime, endTime);
}
