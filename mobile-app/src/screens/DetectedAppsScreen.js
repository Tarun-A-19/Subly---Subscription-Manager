import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/client';
import { theme } from '../utils/theme';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import { getBrandInfo } from '../utils/brandIcons';

export default function DetectedAppsScreen() {
  const [detectedApps, setDetectedApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDetectedApps = async () => {
    try {
      const res = await api.get('/api/v1/detection/pending');
      setDetectedApps(res.data || []);
    } catch (err) {
      console.error('Failed to fetch detected apps:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDetectedApps();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDetectedApps();
  }, []);

  const handleConfirm = async (id, serviceName) => {
    try {
      await api.post(`/api/v1/detection/confirm/${id}`);
      Alert.alert('Success', `${serviceName} mapped to your subscriptions!`);
      fetchDetectedApps();
    } catch (err) {
      Alert.alert('Error', 'Could not confirm subscription.');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.post(`/api/v1/detection/reject/${id}`);
      fetchDetectedApps();
    } catch (err) {
      Alert.alert('Error', 'Could not reject subscription.');
    }
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.title}>Auto-Detected</Text>
      <Text style={styles.subtitle}>Subscriptions found via real usage tracking & email receipts.</Text>

      {/* Gmail Banner */}
      <GlassCard variant="glow" style={styles.gmailBanner}>
        <View style={styles.gmailHeader}>
          <View style={styles.gmailIconCircle}>
            <Text style={{ fontSize: 22 }}>✉️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.gmailTitle}>Connect Gmail</Text>
            <Text style={styles.gmailSubtitle}>Find more subscriptions automatically</Text>
          </View>
        </View>
        <Text style={styles.gmailDesc}>
          We'll scan 12 months of receipt emails to automatically track what you pay for.
        </Text>
        <View style={styles.gmailBullets}>
          <Text style={styles.bulletItem}>✓ Read-only access</Text>
          <Text style={styles.bulletItem}>✓ No emails stored</Text>
          <Text style={styles.bulletItem}>✓ Disconnect anytime</Text>
        </View>
        <GradientButton
          title="Connect Gmail"
          onPress={() => Alert.alert('Coming Soon', 'OAuth flow will be initiated.')}
        />
      </GlassCard>

      <Text style={styles.sectionTitle}>Pending Detections</Text>
    </View>
  );

  const renderItem = ({ item }) => {
    const brand = getBrandInfo(item.service_name);

    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <View style={[styles.cardIcon, { backgroundColor: brand.color + '20' }]}>
              <Text style={{ fontSize: 20 }}>{brand.emoji}</Text>
            </View>
            <Text style={styles.serviceName}>{item.service_name}</Text>
          </View>
          <View style={styles.sourceTag}>
            <Text style={styles.sourceTagText}>{item.source || 'tracking'}</Text>
          </View>
        </View>

        <Text style={styles.detailText}>
          We noticed you've been using this app, but it's not in your subscription list.
        </Text>

        {item.estimated_cost && (
          <Text style={styles.costText}>Estimated Cost: ₹{item.estimated_cost}/mo</Text>
        )}

        <View style={styles.actionRow}>
          <GradientButton
            title="Dismiss"
            variant="ghost"
            onPress={() => handleReject(item.id)}
            style={{ flex: 1, marginRight: 10 }}
          />
          <GradientButton
            title="Add to Subly"
            onPress={() => handleConfirm(item.id, item.service_name)}
            style={{ flex: 1 }}
          />
        </View>
      </GlassCard>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.brand} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={detectedApps}
        keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.brand} />}
        ListEmptyComponent={
          <GlassCard style={styles.emptyCard}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🔍</Text>
            <Text style={styles.emptyTitle}>No pending detections</Text>
            <Text style={styles.emptySubtext}>The agent is scanning your apps and receipts.</Text>
          </GlassCard>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  centerContainer: { flex: 1, backgroundColor: theme.colors.bgBase, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16 },
  headerContainer: { marginBottom: 16 },
  title: { ...theme.typography.h1, marginBottom: 4 },
  subtitle: { color: theme.colors.text2, fontSize: 14, marginBottom: 24 },

  // Gmail banner
  gmailBanner: { marginBottom: 28 },
  gmailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  gmailIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: theme.colors.brandMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gmailTitle: { color: theme.colors.text1, fontSize: 17, fontWeight: '700' },
  gmailSubtitle: { color: theme.colors.text3, fontSize: 12, fontWeight: '500', marginTop: 2 },
  gmailDesc: { color: theme.colors.text2, fontSize: 14, lineHeight: 20, marginBottom: 14 },
  gmailBullets: { marginBottom: 16 },
  bulletItem: { color: theme.colors.brand, fontSize: 13, marginBottom: 4, fontWeight: '600' },

  sectionTitle: { ...theme.typography.h2, marginBottom: 14 },

  // Detection cards
  card: { marginBottom: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: { color: theme.colors.text1, fontSize: 17, fontWeight: '700' },
  sourceTag: {
    backgroundColor: theme.colors.bgRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sourceTagText: {
    color: theme.colors.text3,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailText: { color: theme.colors.text2, fontSize: 14, marginBottom: 12, lineHeight: 20 },
  costText: { color: theme.colors.amber, fontSize: 14, fontWeight: '600', marginBottom: 16 },
  actionRow: { flexDirection: 'row' },

  // Empty state
  emptyCard: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { color: theme.colors.text1, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  emptySubtext: { color: theme.colors.text3, fontSize: 14, textAlign: 'center' },
});
