import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';
import { checkPermission, getUsageStats } from '../../modules/my-module';
import { KNOWN_SUBSCRIPTION_APPS } from '../services/UsageTracker';
import { theme } from '../utils/theme';
import api from '../api/client';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

export default function TrackingControlScreen() {
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  useEffect(() => {
    verifyPermissions();
  }, []);

  const verifyPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = checkPermission();
        setPermissionsGranted(granted);
      } catch (e) {
        console.warn('Native module error:', e);
      }
    } else {
      setPermissionsGranted(true);
    }
  };

  const openSettings = () => {
    if (Platform.OS === 'android') {
      IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.USAGE_ACCESS_SETTINGS);
    } else {
      Alert.alert('Info', 'Usage settings are managed automatically via iOS ScreenTime.');
    }
  };

  const handleForceSync = async () => {
    if (Platform.OS !== 'android') {
      Alert.alert('Unsupported', 'Native usage tracking is currently only built for Android in this test.');
      return;
    }

    setSyncing(true);
    try {
      // Re-verify permission right before syncing
      if (!checkPermission()) {
        Alert.alert('Permission Denied', 'Please enable Usage Access first.');
        setSyncing(false);
        return;
      }

      // Calculate the last hour timeframe
      const endTime = Date.now();
      const startTime = endTime - (60 * 60 * 1000); // 1 hour ago

      // Call the native Kotlin module
      const rawStats = getUsageStats(startTime, endTime);

      const knownApps = KNOWN_SUBSCRIPTION_APPS || {};
      const sessions = [];

      // Map raw stats to our strict JSON schema
      for (const stat of rawStats) {
        const serviceName = knownApps[stat.packageName];
        if (serviceName) {
          const durationSeconds = Math.round(stat.totalTimeInForeground / 1000);

          if (durationSeconds > 0) {
            sessions.push({
              service_name: serviceName,
              process_name: stat.packageName,
              window_title: `${serviceName} - Active Usage`,
              duration_seconds: durationSeconds,
              start_time: Math.floor(stat.lastTimeUsed / 1000)
            });
          }
        }
      }

      if (sessions.length === 0) {
        Alert.alert('Sync Complete', 'No known subscription usage detected in the last hour.');
        setSyncing(false);
        return;
      }

      const payload = { sessions };
      const response = await api.post('/api/v1/tracking/sync', payload);

      if (response.status === 200 || response.status === 201) {
        Alert.alert('Sync Successful', `Successfully pushed ${sessions.length} real usage sessions to backend!`);
        setLastSync(new Date().toLocaleString());
      } else {
        Alert.alert('Sync Warning', 'Backend returned an unexpected status code.');
      }
    } catch (err) {
      console.error('Force Sync Error:', err.response?.data || err.message);
      Alert.alert('Sync Failed', 'Could not push real usage data to the backend.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tracking Control</Text>

      <GlassCard style={styles.cardSpacing}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Permission Status</Text>
          <View style={[styles.statusBadge, permissionsGranted ? styles.statusGranted : styles.statusMissing]}>
            <Text style={[styles.statusBadgeText, permissionsGranted ? styles.statusGrantedText : styles.statusMissingText]}>
              {permissionsGranted ? '✓ GRANTED' : '✗ MISSING'}
            </Text>
          </View>
        </View>
        <Text style={styles.description}>
          Subly requires "Usage Access" to securely monitor which apps you are actively using in the foreground.
        </Text>
        {!permissionsGranted && (
          <GradientButton
            title="Open Settings"
            variant="secondary"
            onPress={openSettings}
            style={{ marginTop: 8 }}
          />
        )}
      </GlassCard>

      <GlassCard style={styles.cardSpacing}>
        <Text style={styles.sectionTitle}>Real Sync Test</Text>
        <Text style={styles.description}>
          Query native UsageStatsManager for the last 1 hour of active foreground usage, match it against known apps, and POST the real payload.
        </Text>
        {lastSync && (
          <Text style={styles.lastSyncText}>Last synced: {lastSync}</Text>
        )}
        <GradientButton
          title="Fetch & Sync Real Data"
          onPress={handleForceSync}
          loading={syncing}
          disabled={syncing}
          style={{ marginTop: 8 }}
        />
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgBase,
    padding: 16,
  },
  title: { ...theme.typography.h1, marginBottom: 24, marginTop: 48 },

  cardSpacing: { marginBottom: 20 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  statusLabel: { color: theme.colors.text1, fontSize: 16, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusGranted: { backgroundColor: theme.colors.brandMuted },
  statusMissing: { backgroundColor: theme.colors.coralGlow },
  statusBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  statusGrantedText: { color: theme.colors.brand },
  statusMissingText: { color: theme.colors.coral },
  description: { color: theme.colors.text2, fontSize: 14, lineHeight: 20 },
  lastSyncText: { color: theme.colors.text3, fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  sectionTitle: { ...theme.typography.h2, marginBottom: 12 },
});
