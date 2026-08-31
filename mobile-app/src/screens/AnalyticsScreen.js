import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/client';
import { theme } from '../utils/theme';
import GlassCard from '../components/GlassCard';
import DonutChart from '../components/DonutChart';
import { getBrandInfo } from '../utils/brandIcons';

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/api/v1/analytics/all-usage');
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.brand} />
      </View>
    );
  }

  const data = analytics || [];
  const zombies = data.filter(d => d.is_zombie_risk);

  // Calculate total monthly cost
  const totalCost = data.reduce((acc, curr) => acc + (curr.monthly_price || 0), 0);

  // Build real category breakdown from data
  const categoryMap = {};
  data.forEach(item => {
    const brand = getBrandInfo(item.name);
    const cat = brand.category || 'Other';
    categoryMap[cat] = (categoryMap[cat] || 0) + (item.monthly_price || 0);
  });
  const categories = Object.entries(categoryMap).map(([name, value], i) => ({
    label: name,
    value,
    color: theme.chartColors[i % theme.chartColors.length],
  }));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.brand} />}
      >
        <Text style={styles.headerTitle}>Analytics</Text>

        {/* Category Donut Chart */}
        <GlassCard style={styles.chartCard}>
          <Text style={styles.cardTitle}>Spending Breakdown</Text>
          <DonutChart
            segments={categories}
            size={170}
            strokeWidth={18}
            centerValue={`₹${totalCost.toFixed(0)}`}
            centerLabel="monthly"
          />
          <View style={styles.legendContainer}>
            {categories.map((cat, idx) => (
              <View key={idx} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                <Text style={styles.legendText}>{cat.label} · ₹{cat.value.toFixed(0)}</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* Value-per-Hour Metrics */}
        <Text style={styles.sectionTitle}>Value per Hour</Text>
        {data.map((item, idx) => {
          const costPerHour = item.total_usage_hours > 0 ? (item.monthly_price / item.total_usage_hours) : item.monthly_price;
          const brand = getBrandInfo(item.name);
          const isGoodValue = costPerHour < 20;

          return (
            <GlassCard key={idx} style={styles.valueCard}>
              <View style={styles.valueRow}>
                <View style={styles.valueNameRow}>
                  <View style={[styles.valueIcon, { backgroundColor: brand.color + '20' }]}>
                    <Text style={{ fontSize: 16 }}>{brand.emoji}</Text>
                  </View>
                  <View>
                    <Text style={styles.valueName}>{item.name}</Text>
                    <Text style={styles.valueSubtitle}>
                      {item.monthly_price ? `₹${item.monthly_price}/mo` : 'Free'} · {item.total_usage_hours}h used
                    </Text>
                  </View>
                </View>
                <Text style={[styles.valueCost, { color: isGoodValue ? theme.colors.brand : theme.colors.coral }]}>
                  ₹{(costPerHour || 0).toFixed(1)}/hr
                </Text>
              </View>
              {/* Cost efficiency bar */}
              <View style={styles.efficiencyBar}>
                <View style={[
                  styles.efficiencyFill,
                  {
                    width: `${Math.min((item.total_usage_hours / 50) * 100, 100)}%`,
                    backgroundColor: isGoodValue ? theme.colors.brand : theme.colors.coral,
                  }
                ]} />
              </View>
            </GlassCard>
          );
        })}

        {/* Zombie Detector */}
        {zombies.length > 0 && (
          <GlassCard variant="zombie" style={styles.zombieSection}>
            <View style={styles.zombieHeader}>
              <Text style={{ fontSize: 24 }}>💀</Text>
              <Text style={styles.zombieTitle}>Zombie Detector</Text>
            </View>
            <Text style={styles.zombieDesc}>
              These subscriptions have high monthly costs but very low usage. Consider cancelling them.
            </Text>
            {zombies.map((z, idx) => (
              <View key={idx} style={styles.zombieItem}>
                <View style={styles.zombieNameRow}>
                  <Text style={{ fontSize: 14, marginRight: 8 }}>{getBrandInfo(z.name).emoji}</Text>
                  <Text style={styles.zombieName}>{z.name}</Text>
                </View>
                <Text style={styles.zombieStats}>{z.total_usage_hours}h usage</Text>
              </View>
            ))}
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  centerContainer: { flex: 1, backgroundColor: theme.colors.bgBase, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16 },
  headerTitle: { ...theme.typography.h1, marginBottom: 24 },

  // Donut chart card
  chartCard: { marginBottom: 24, alignItems: 'center', paddingVertical: 24 },
  cardTitle: { ...theme.typography.h2, marginBottom: 20, alignSelf: 'flex-start' },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 16,
    gap: 12,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { color: theme.colors.text2, fontSize: 12, fontWeight: '500' },

  sectionTitle: { ...theme.typography.h2, marginBottom: 14 },

  // Value cards
  valueCard: { marginBottom: 12 },
  valueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  valueNameRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  valueIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  valueName: { color: theme.colors.text1, fontSize: 15, fontWeight: '700' },
  valueSubtitle: { color: theme.colors.text3, fontSize: 12, marginTop: 2 },
  valueCost: { fontSize: 16, fontWeight: '800' },
  efficiencyBar: {
    height: 6,
    backgroundColor: theme.colors.bgRaised,
    borderRadius: 3,
    overflow: 'hidden',
  },
  efficiencyFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Zombie section
  zombieSection: { marginTop: 10 },
  zombieHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  zombieTitle: { color: theme.colors.coral, fontSize: 18, fontWeight: '800' },
  zombieDesc: { color: theme.colors.text2, fontSize: 14, marginBottom: 16, lineHeight: 20 },
  zombieItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,107,107,0.15)',
  },
  zombieNameRow: { flexDirection: 'row', alignItems: 'center' },
  zombieName: { color: theme.colors.text1, fontWeight: '600' },
  zombieStats: { color: theme.colors.text3, fontSize: 13 },
});
