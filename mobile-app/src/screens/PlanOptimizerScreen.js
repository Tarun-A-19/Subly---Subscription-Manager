import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../utils/theme';
import api from '../api/client';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

export default function PlanOptimizerScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOptimizer();
  }, []);

  const fetchOptimizer = async () => {
    try {
      const res = await api.get('/api/v1/mobile/optimizer');
      setData(res.data);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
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
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Plan Optimizer</Text>
        <Text style={styles.subtitle}>Combine mobile and streaming to save money.</Text>

        {data?.suggestions?.length > 0 ? (
          data.suggestions.map((suggestion, i) => (
            <GlassCard variant="glow" key={i} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardIconCircle}>
                  <Text style={{ fontSize: 24 }}>⚡</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{suggestion.carrier} {suggestion.plan_type}</Text>
                  <Text style={styles.cardText}>Replaces: {suggestion.replaces.join(', ')}</Text>
                </View>
              </View>

              {/* Savings hero */}
              <View style={styles.savingsCard}>
                <Text style={styles.savingsLabel}>MONTHLY SAVINGS</Text>
                <Text style={styles.savingsValue}>₹{suggestion.monthly_savings}</Text>
              </View>

              <GradientButton
                title="Switch Plan"
                onPress={() => navigation.navigate('Recharge', { plan: suggestion })}
              />
            </GlassCard>
          ))
        ) : (
          <GlassCard style={styles.emptyCard}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>✨</Text>
            <Text style={styles.emptyTitle}>Optimized!</Text>
            <Text style={styles.emptyText}>You are already on the best plans.</Text>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  centerContainer: { flex: 1, backgroundColor: theme.colors.bgBase, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  title: { ...theme.typography.h1 },
  subtitle: { color: theme.colors.text2, fontSize: 14, marginTop: 4, marginBottom: 24 },

  card: { marginBottom: 20 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 14,
  },
  cardIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.brandMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text1, marginBottom: 4 },
  cardText: { fontSize: 13, color: theme.colors.text2 },

  savingsCard: {
    backgroundColor: theme.colors.bgRaised,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  savingsLabel: {
    ...theme.typography.statLabel,
    marginBottom: 6,
  },
  savingsValue: {
    fontSize: 36,
    fontWeight: '900',
    color: theme.colors.brand,
    letterSpacing: -1,
  },

  emptyCard: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { color: theme.colors.text1, fontSize: 20, fontWeight: '800', marginBottom: 6 },
  emptyText: { color: theme.colors.text3, fontSize: 14, textAlign: 'center' },
});
