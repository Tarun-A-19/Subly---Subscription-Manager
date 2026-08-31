import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, Pressable, Linking, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/client';
import { theme } from '../utils/theme';
import * as Haptics from 'expo-haptics';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import { getBrandInfo } from '../utils/brandIcons';

export default function ManageScreen({ navigation }) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSubscriptions = async () => {
    try {
      const [subsRes, mobileRes] = await Promise.all([
        api.get('/api/v1/subscriptions'),
        api.get('/api/v1/mobile/my-plans').catch(() => ({ data: { mobile_plans: [] } }))
      ]);
      const subs = subsRes.data || [];
      const plans = mobileRes.data?.mobile_plans || [];

      const formattedPlans = plans.map(p => ({
        id: `mobile-${p.id}`,
        isMobilePlan: true,
        name: `${p.carrier} ${p.plan_type}`,
        price: p.price,
        billing_cycle: 'plan',
        is_active: p.days_remaining > 0,
        days_remaining: p.days_remaining,
        original_plan: { ...p, mobile_sub_id: p.id },
      }));

      setSubscriptions([...formattedPlans, ...subs]);
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSubscriptions();
  }, []);

  const getCancelLink = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('netflix')) return 'https://www.netflix.com/cancelplan';
    if (lower.includes('spotify')) return 'https://www.spotify.com/account';
    if (lower.includes('amazon') || lower.includes('prime')) return 'https://www.amazon.in/mc/manage';
    if (lower.includes('disney')) return 'https://www.hotstar.com/in/my-account';
    return `https://www.google.com/search?q=how+to+cancel+${encodeURIComponent(name)}+subscription`;
  };

  const handleCancel = async (name) => {
    const url = getCancelLink(name);
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open browser for cancellation.');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to open cancellation link.');
    }
  };

  const handlePay = async (item) => {
    if (item.isMobilePlan) {
      navigation.navigate('Recharge', { plan: item.original_plan });
      return;
    }

    // Big platforms (Netflix, Spotify, etc.) are track-only
    const trackOnlyPlatforms = ['netflix', 'spotify', 'amazon prime', 'disney', 'hotstar', 'youtube premium'];
    const isTrackOnly = trackOnlyPlatforms.some(p => item.name?.toLowerCase().includes(p));

    if (isTrackOnly) {
      Alert.alert(
        'Manage on Platform',
        `${item.name} payments are managed directly on their platform. Would you like to open their website?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Website', onPress: () => Linking.openURL(getCancelLink(item.name)) }
        ]
      );
      return;
    }

    if (Platform.OS !== 'android') {
      Alert.alert('Android Only', 'UPI Payments via app deep-link are only supported on Android.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const merchantVpa = item.merchant_upi_vpa || null;

    if (!merchantVpa) {
      Alert.alert(
        'No UPI Address',
        `${item.name} does not have a UPI address saved. You can add one in the web dashboard under this subscription's settings.`
      );
      return;
    }

    const upiUrl = `upi://pay?pa=${encodeURIComponent(merchantVpa)}&pn=${encodeURIComponent(item.name)}&am=${item.price}&cu=INR&tn=${encodeURIComponent('Renewal for ' + item.name)}`;
    try {
      const supported = await Linking.canOpenURL(upiUrl);
      if (supported) {
        await Linking.openURL(upiUrl);
      } else {
        Alert.alert('No UPI App Found', 'Please install GPay, PhonePe, or Paytm to proceed.');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to launch UPI payment.');
    }
  };

  const renderItem = ({ item }) => {
    const brand = getBrandInfo(item.name);

    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <View style={[styles.iconCircle, { backgroundColor: brand.color + '20' }]}>
              <Text style={styles.iconText}>{brand.emoji}</Text>
            </View>
            <View style={styles.titleInfo}>
              <Text style={styles.serviceName}>{item.name}</Text>
              <Text style={styles.serviceCategory}>{brand.category}</Text>
            </View>
          </View>
          <View style={styles.priceCol}>
            <Text style={styles.servicePrice}>₹{(item.price || 0).toFixed(0)}</Text>
            <Text style={styles.priceCycle}>/{item.billing_cycle === 'yearly' ? 'yr' : item.billing_cycle === 'plan' ? 'plan' : 'mo'}</Text>
          </View>
        </View>

        {/* Status + days remaining */}
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, item.is_active ? styles.statusActive : styles.statusInactive]}>
            <Text style={[styles.statusText, item.is_active ? styles.statusActiveText : styles.statusInactiveText]}>
              {item.is_active ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
          {item.isMobilePlan && item.days_remaining != null && (
            <Text style={[styles.daysText, item.days_remaining < 7 && { color: theme.colors.coral }]}>
              {item.days_remaining === 0 ? 'Expires today' : `${item.days_remaining}d left`}
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          {!item.isMobilePlan && (
            <Pressable
              style={({ pressed }) => [styles.ghostBtn, { opacity: pressed ? 0.7 : 1 }]}
              onPress={() => handleCancel(item.name)}
            >
              <Text style={styles.ghostBtnText}>Cancel</Text>
            </Pressable>
          )}
          <GradientButton
            title={item.isMobilePlan ? '⚡ Recharge' : (item.merchant_upi_vpa ? 'Pay via Subly' : 'Manage')}
            onPress={() => handlePay(item)}
            style={{ flex: 1, marginLeft: item.isMobilePlan ? 0 : 10 }}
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manage</Text>
        <Text style={styles.headerSubtitle}>Renew or cancel your active plans</Text>
      </View>

      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.brand} />}
        ListEmptyComponent={
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No subscriptions to manage</Text>
            <Text style={styles.emptyText}>Add some from the Dashboard.</Text>
          </GlassCard>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  centerContainer: { flex: 1, backgroundColor: theme.colors.bgBase, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingBottom: 0 },
  headerTitle: { ...theme.typography.h1 },
  headerSubtitle: { color: theme.colors.text2, fontSize: 14, marginTop: 4 },
  listContent: { padding: 16 },

  card: { marginBottom: 14 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconText: { fontSize: 22 },
  titleInfo: { flex: 1 },
  serviceName: { color: theme.colors.text1, fontSize: 17, fontWeight: '700' },
  serviceCategory: { color: theme.colors.text3, fontSize: 12, fontWeight: '500', marginTop: 2 },
  priceCol: { flexDirection: 'row', alignItems: 'baseline' },
  servicePrice: { color: theme.colors.text1, fontSize: 20, fontWeight: '800' },
  priceCycle: { color: theme.colors.text3, fontSize: 12, fontWeight: '500', marginLeft: 2 },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusActive: { backgroundColor: theme.colors.brandMuted },
  statusInactive: { backgroundColor: 'rgba(100,116,139,0.1)' },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  statusActiveText: { color: theme.colors.brand },
  statusInactiveText: { color: theme.colors.text3 },
  daysText: { color: theme.colors.text2, fontSize: 12, fontWeight: '600' },

  actionRow: { flexDirection: 'row', alignItems: 'center' },
  ghostBtn: {
    ...theme.components.btnGhost,
    flex: 1,
  },
  ghostBtnText: { color: theme.colors.text2, fontWeight: '600', fontSize: 14 },

  emptyCard: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { color: theme.colors.text1, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  emptyText: { color: theme.colors.text3, fontSize: 14, textAlign: 'center' },
});
