import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getUsageData } from '../services/UsageTracker';
import { manualSync, getLastSyncTime } from '../services/SyncService';
import UsageCard from '../components/UsageCard';

/**
 * HomeScreen — Usage dashboard showing today's tracked subscription apps.
 * Displays usage bars sorted by duration, a sync button, and permission warnings.
 */
export default function HomeScreen({ isAuthenticated, permissionsGranted, onRequestPermissions }) {
  const [usageData, setUsageData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const end = new Date();
      const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
      const data = await getUsageData(start, end);
      // Sort by duration descending
      data.sort((a, b) => b.duration_seconds - a.duration_seconds);
      setUsageData(data);

      const syncTime = await getLastSyncTime();
      setLastSync(syncTime);
    } catch (err) {
      console.error('Failed to load usage data:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSync = async () => {
    setSyncing(true);
    await manualSync();
    const syncTime = await getLastSyncTime();
    setLastSync(syncTime);
    setSyncing(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const totalSeconds = usageData.reduce((sum, d) => sum + d.duration_seconds, 0);
  const maxDuration = usageData.length > 0 ? usageData[0].duration_seconds : 1;

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const formatSyncTime = (isoString) => {
    if (!isoString) return 'Never';
    const d = new Date(isoString);
    const now = new Date();
    const diffMin = Math.round((now - d) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin} min ago`;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>SUBLY TRACKER</Text>
          <Text style={styles.subtitle}>TODAY'S APP USAGE</Text>
        </View>
        <View style={styles.totalBadge}>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.totalValue}>{formatTime(totalSeconds)}</Text>
        </View>
      </View>

      {/* Permission Warning */}
      {!permissionsGranted && (
        <TouchableOpacity style={styles.warningBanner} onPress={onRequestPermissions}>
          <Text style={styles.warningText}>⚠️ USAGE ACCESS NOT GRANTED</Text>
          <Text style={styles.warningSubtext}>Tap to grant permission</Text>
        </TouchableOpacity>
      )}

      {/* Auth Warning */}
      {!isAuthenticated && (
        <View style={styles.authBanner}>
          <Text style={styles.authText}>🔑 NOT CONNECTED</Text>
          <Text style={styles.authSubtext}>Go to Settings to connect your Subly account</Text>
        </View>
      )}

      {/* Usage List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#9333ea"
          />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#9333ea" />
            <Text style={styles.loadingText}>LOADING USAGE DATA...</Text>
          </View>
        ) : usageData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>NO USAGE DATA</Text>
            <Text style={styles.emptySubtext}>
              Grant usage access permissions to start tracking
            </Text>
          </View>
        ) : (
          usageData.map((item, index) => (
            <UsageCard
              key={`${item.serviceName}-${index}`}
              serviceName={item.serviceName}
              durationSeconds={item.duration_seconds}
              maxDuration={maxDuration}
              formatTime={formatTime}
            />
          ))
        )}
      </ScrollView>

      {/* Bottom Bar — Sync */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.syncLabel}>LAST SYNC</Text>
          <Text style={styles.syncTime}>{formatSyncTime(lastSync)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
          onPress={handleSync}
          disabled={syncing}
        >
          {syncing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.syncButtonText}>SYNC NOW</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#666',
    letterSpacing: 2,
    marginTop: 2,
  },
  totalBadge: {
    backgroundColor: '#9333ea',
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -0.5,
  },
  warningBanner: {
    backgroundColor: 'rgba(255,74,74,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,74,74,0.3)',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  warningText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#ff4a4a',
    letterSpacing: 1,
  },
  warningSubtext: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,74,74,0.7)',
    marginTop: 2,
  },
  authBanner: {
    backgroundColor: 'rgba(147,51,234,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(147,51,234,0.3)',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  authText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#9333ea',
    letterSpacing: 1,
  },
  authSubtext: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(147,51,234,0.7)',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  loadingText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#666',
    letterSpacing: 2,
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#444',
    letterSpacing: -0.5,
  },
  emptySubtext: {
    fontSize: 11,
    fontWeight: '600',
    color: '#555',
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 2,
    borderTopColor: '#333',
    backgroundColor: '#1a1a1a',
  },
  syncLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#666',
    letterSpacing: 2,
  },
  syncTime: {
    fontSize: 13,
    fontWeight: '700',
    color: '#aaa',
    marginTop: 1,
  },
  syncButton: {
    backgroundColor: '#9333ea',
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
});
