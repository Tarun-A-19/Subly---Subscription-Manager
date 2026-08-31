import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ActivityIndicator, AppState, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as IntentLauncher from 'expo-intent-launcher';
import { checkPermission, getUsageStats } from '../../modules/my-module';
import { KNOWN_SUBSCRIPTION_APPS } from '../services/UsageTracker';
import { theme } from '../utils/theme';
import api from '../api/client';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import UsageCard from '../components/UsageCard';

export default function UsageScreen() {
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [sessionsData, setSessionsData] = useState([]);

  useEffect(() => {
    verifyPermissions();
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        verifyPermissions();
      }
    });
    return () => subscription.remove();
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

  const openSettings = async () => {
    if (Platform.OS === 'android') {
      try {
        await IntentLauncher.startActivityAsync('android.settings.USAGE_ACCESS_SETTINGS');
      } catch (error) {
        Alert.alert('Error Opening Settings', error.message);
      }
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
      if (!checkPermission()) {
        Alert.alert('Permission Denied', 'Please enable Usage Access first.');
        setSyncing(false);
        return;
      }

      const endTime = Date.now();
      const startTime = endTime - (7 * 24 * 60 * 60 * 1000); // 7 days ago for better display

      const rawStats = getUsageStats(startTime, endTime);
      const knownApps = KNOWN_SUBSCRIPTION_APPS[Platform.OS] || {};
      const sessions = [];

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

      setSessionsData(sessions);

      if (sessions.length === 0) {
        Alert.alert('Sync Complete', 'No known subscription usage detected in the last 7 days.');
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

  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const maxDuration = sessionsData.length > 0
    ? Math.max(...sessionsData.map(s => s.duration_seconds))
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.headerTitle}>Device Usage</Text>
        <Text style={styles.headerSubtitle}>Sync foreground app time directly to your Subly account.</Text>

        {/* Permission Card */}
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

        {/* Sync Card */}
        <GlassCard style={styles.cardSpacing}>
          <Text style={styles.sectionTitle}>Sync Usage Stats</Text>
          <Text style={styles.description}>
            Query native UsageStatsManager for active foreground usage and sync with the backend.
          </Text>
          {lastSync && (
            <Text style={styles.lastSyncText}>Last synced: {lastSync}</Text>
          )}
          <GradientButton
            title="Sync Device Usage"
            onPress={handleForceSync}
            loading={syncing}
            disabled={syncing}
            style={{ marginTop: 8 }}
          />
        </GlassCard>

        {/* Usage Data */}
        {sessionsData.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>App Usage (Local Data)</Text>
            {sessionsData.map((s, i) => (
              <UsageCard
                key={i}
                serviceName={s.service_name}
                durationSeconds={s.duration_seconds}
                maxDuration={maxDuration}
                formatTime={formatDuration}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  scrollContent: { padding: 16 },
  headerTitle: { ...theme.typography.h1, marginBottom: 4 },
  headerSubtitle: { color: theme.colors.text2, fontSize: 14, marginBottom: 24 },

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
  sectionTitle: { ...theme.typography.h2, marginBottom: 14 },
});
