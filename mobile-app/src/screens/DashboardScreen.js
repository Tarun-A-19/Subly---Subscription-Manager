import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../api/client';
import { theme } from '../utils/theme';
import GlassCard from '../components/GlassCard';
import StatCard from '../components/StatCard';
import DonutChart from '../components/DonutChart';
import GradientButton from '../components/GradientButton';
import { getBrandInfo } from '../utils/brandIcons';

export default function DashboardScreen({ navigation }) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [subRes, analyticsRes, mobileRes] = await Promise.all([
        api.get('/api/v1/subscriptions'),
        api.get('/api/v1/analytics/all-usage'),
        api.get('/api/v1/mobile/my-plans').catch(() => ({ data: { mobile_plans: [] } }))
      ]);

      const subs = subRes.data || [];
      const plans = mobileRes.data?.mobile_plans || [];
      const allUsage = analyticsRes.data || [];

      const formattedPlans = plans.map(p => ({
        id: `mobile-${p.id}`,
        isMobilePlan: true,
        name: `${p.carrier.toUpperCase()} ${p.plan_type}`,
        price: p.price,
        billing_cycle: 'plan',
        is_active: p.days_remaining > 0,
        days_remaining: p.days_remaining,
        original_plan: { ...p, mobile_sub_id: p.id },
      }));

      const allSubs = [...formattedPlans, ...subs];
      setSubscriptions(allSubs);

      const totalSpend = allSubs.reduce((acc, sub) => acc + (sub.is_active ? sub.price : 0), 0);
      const zombieCount = allUsage.filter(u => u.is_zombie_risk).length;
      const activeCount = allSubs.filter(s => s.is_active).length;

      const savedAmount = allSubs.filter(s => !s.is_active).reduce((acc, sub) => acc + sub.price, 0);

      setAnalytics({
        total_monthly_spend: totalSpend,
        zombie_count: zombieCount,
        active_count: activeCount,
        saved_by_cancelling: savedAmount,
        subscriptions: allUsage
      });
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  const formatCurrency = (amount) => {
    return `₹${(amount || 0).toFixed(0)}`;
  };

  // Build category segments for donut chart
  const getCategorySegments = () => {
    const cats = {};
    subscriptions.filter(s => s.is_active).forEach(sub => {
      const brand = getBrandInfo(sub.name);
      const cat = brand.category || 'Other';
      cats[cat] = (cats[cat] || 0) + (sub.price || 0);
    });
    const colors = [theme.colors.brand, theme.colors.coral, theme.colors.purple, theme.colors.amber, theme.colors.emerald];
    return Object.entries(cats).map(([label, value], i) => ({
      label,
      value,
      color: colors[i % colors.length],
    }));
  };

  const renderHeader = () => {
    if (!analytics) return null;

    const segments = getCategorySegments();

    return (
      <View style={styles.headerContainer}>
        {/* Top Branding Header */}
        <View style={styles.topHeader}>
          <View>
            <View style={styles.logoRow}>
              <LinearGradient
                colors={['#FF6B6B', '#A78BFA', '#14B8A6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.logoMark}
              >
                <Text style={styles.logoLetter}>S</Text>
              </LinearGradient>
              <Text style={styles.logoText}>subly</Text>
            </View>
            <View style={styles.planBadge}>
              <Text style={styles.planBadgeText}>FREE PLAN</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.navigate('Usage')} style={{ marginRight: 14 }}>
              <View style={styles.headerBtn}>
                <Text style={{ fontSize: 18 }}>📱</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('History')} style={{ marginRight: 14 }}>
              <View style={styles.headerBtn}>
                <Text style={{ fontSize: 18 }}>🕒</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>U</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Spend Card */}
        <GlassCard variant="glow" style={styles.heroCard}>
          <Text style={styles.heroLabel}>MONTHLY SPEND</Text>
          <Text style={styles.heroValue}>
            {formatCurrency(analytics.total_monthly_spend)}
          </Text>
          <View style={styles.heroSubRow}>
            <Text style={styles.heroSubText}>
              {analytics.active_count} active · {analytics.zombie_count} zombie{analytics.zombie_count !== 1 ? 's' : ''}
            </Text>
          </View>
        </GlassCard>

        {/* 4-Card Stats Grid */}
        <View style={styles.metricsGrid}>
          <StatCard
            label="ACTIVE"
            value={`${analytics.active_count}`}
            valueColor={theme.colors.brand}
            style={styles.metricCard}
          />
          <StatCard
            label="ZOMBIES"
            value={`${analytics.zombie_count || 0}`}
            valueColor={analytics.zombie_count > 0 ? theme.colors.coral : theme.colors.text3}
            style={styles.metricCard}
          />
          <StatCard
            label="MONTHLY"
            value={formatCurrency(analytics.total_monthly_spend)}
            valueColor={theme.colors.emerald}
            style={styles.metricCard}
          />
          <StatCard
            label="SAVED"
            value={formatCurrency(analytics.saved_by_cancelling)}
            valueColor={theme.colors.amber}
            style={styles.metricCard}
          />
        </View>

        {/* Category Donut */}
        {segments.length > 0 && (
          <GlassCard style={styles.chartCard}>
            <Text style={styles.sectionTitle}>Spending by Category</Text>
            <DonutChart
              segments={segments}
              size={150}
              strokeWidth={16}
              centerValue={formatCurrency(analytics.total_monthly_spend)}
              centerLabel="total"
            />
            <View style={styles.legendContainer}>
              {segments.map((seg, i) => (
                <View key={i} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                  <Text style={styles.legendText}>{seg.label} · ₹{seg.value.toFixed(0)}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        )}

        {/* Add Subscription CTA */}
        <GradientButton
          title="+ Add Subscription"
          onPress={() => navigation.navigate('Manage')}
          style={styles.addButton}
        />

        <Text style={styles.sectionTitle}>Your Subscriptions</Text>
      </View>
    );
  };

  const renderSubscription = ({ item }) => {
    const subStats = analytics?.subscriptions?.find(s => s.subscription_id === item.id);
    const isZombie = subStats?.is_zombie_risk;
    const brand = getBrandInfo(item.name);

    return (
      <GlassCard variant={isZombie ? 'zombie' : 'default'} style={styles.subCard}>
        <View style={styles.subHeader}>
          <View style={styles.subTitleRow}>
            <View style={[styles.subIcon, { backgroundColor: brand.color + '20' }]}>
              <Text style={styles.subIconText}>{brand.emoji}</Text>
            </View>
            <View>
              <Text style={styles.subName}>{item.name}</Text>
              <Text style={styles.subCategory}>{brand.category}</Text>
            </View>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.subPrice}>{formatCurrency(item.price)}</Text>
            <Text style={styles.subCycle}>/{item.billing_cycle === 'yearly' ? 'yr' : 'mo'}</Text>
          </View>
        </View>
        <View style={styles.subFooter}>
          <View style={[styles.statusBadge, isZombie ? styles.statusZombie : (item.is_active ? styles.statusActive : styles.statusInactive)]}>
            <Text style={[styles.statusText, isZombie ? styles.statusZombieText : (item.is_active ? styles.statusActiveText : styles.statusInactiveText)]}>
              {isZombie ? '💀 ZOMBIE' : item.is_active ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
          <Text style={styles.usageText}>
            {subStats ? `${subStats.total_usage_hours}h usage` : 'No usage data'}
          </Text>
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
        data={subscriptions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderSubscription}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.brand} />}
        ListEmptyComponent={
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No subscriptions yet</Text>
            <Text style={styles.emptyText}>Add some from the web dashboard or Manage tab.</Text>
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

  // Top header
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  logoMark: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoLetter: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
  },
  logoText: {
    color: theme.colors.text1,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -1,
  },
  planBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.brandMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  planBadgeText: {
    color: theme.colors.brand,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: theme.colors.bgSurface,
    borderWidth: 1,
    borderColor: theme.colors.bgBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.bgSurface,
    borderWidth: 2,
    borderColor: theme.colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: theme.colors.brand,
    fontWeight: '800',
    fontSize: 15,
  },

  // Hero Card
  heroCard: {
    marginBottom: 20,
    alignItems: 'center',
    paddingVertical: 28,
  },
  heroLabel: {
    ...theme.typography.statLabel,
    marginBottom: 8,
  },
  heroValue: {
    fontSize: 42,
    fontWeight: '900',
    color: theme.colors.text1,
    letterSpacing: -2,
  },
  heroSubRow: {
    marginTop: 8,
  },
  heroSubText: {
    color: theme.colors.text2,
    fontSize: 13,
    fontWeight: '500',
  },

  // Metrics grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricCard: {
    width: '48%',
    marginBottom: 14,
  },

  // Chart card
  chartCard: {
    marginBottom: 20,
    alignItems: 'center',
    paddingVertical: 24,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 16,
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    color: theme.colors.text2,
    fontSize: 12,
    fontWeight: '500',
  },

  // CTA
  addButton: {
    marginBottom: 24,
  },

  // Section title
  sectionTitle: {
    ...theme.typography.h2,
    marginBottom: 16,
  },

  // Subscription cards
  subCard: {
    marginBottom: 14,
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  subTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  subIconText: {
    fontSize: 20,
  },
  subName: {
    color: theme.colors.text1,
    fontSize: 16,
    fontWeight: '700',
  },
  subCategory: {
    color: theme.colors.text3,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  subPrice: {
    color: theme.colors.text1,
    fontSize: 18,
    fontWeight: '800',
  },
  subCycle: {
    color: theme.colors.text3,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 2,
  },
  subFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusActive: { backgroundColor: theme.colors.brandMuted },
  statusInactive: { backgroundColor: 'rgba(100,116,139,0.1)' },
  statusZombie: { backgroundColor: theme.colors.coralGlow },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  statusActiveText: { color: theme.colors.brand },
  statusInactiveText: { color: theme.colors.text3 },
  statusZombieText: { color: theme.colors.coral },
  usageText: {
    color: theme.colors.text3,
    fontSize: 12,
    fontWeight: '500',
  },

  // Empty state
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    color: theme.colors.text1,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyText: {
    color: theme.colors.text3,
    fontSize: 14,
    textAlign: 'center',
  },
});
