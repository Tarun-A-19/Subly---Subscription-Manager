import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';
import { getBrandInfo } from '../utils/brandIcons';

/**
 * UsageCard — Premium card showing a single subscription's usage time
 * with a progress bar and optional zombie warning.
 */
export default function UsageCard({ serviceName, durationSeconds, maxDuration, formatTime }) {
  const brand = getBrandInfo(serviceName);
  const progress = maxDuration > 0 ? (durationSeconds / maxDuration) * 100 : 0;
  const isZombie = durationSeconds < 300;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.nameRow}>
          <View style={[styles.iconCircle, { backgroundColor: brand.color + '20' }]}>
            <Text style={styles.emoji}>{brand.emoji}</Text>
          </View>
          <View>
            <Text style={styles.name}>{serviceName}</Text>
            <Text style={styles.category}>{brand.category}</Text>
          </View>
        </View>
        <View style={styles.timeContainer}>
          <Text style={styles.time}>{formatTime(durationSeconds)}</Text>
          {isZombie && (
            <View style={styles.zombieBadge}>
              <Text style={styles.zombieText}>💀 ZOMBIE</Text>
            </View>
          )}
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.barContainer}>
        <View
          style={[
            styles.barFill,
            {
              width: `${Math.max(progress, 2)}%`,
              backgroundColor: isZombie ? theme.colors.coral : brand.color,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.bgSurface,
    borderWidth: 1,
    borderColor: theme.colors.bgBorder,
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 18,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text1,
  },
  category: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.text3,
    marginTop: 2,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  time: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.text1,
    letterSpacing: -0.3,
  },
  zombieBadge: {
    backgroundColor: theme.colors.coralGlow,
    borderWidth: 1,
    borderColor: 'rgba(255,107,107,0.3)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  zombieText: {
    fontSize: 9,
    fontWeight: '800',
    color: theme.colors.coral,
    letterSpacing: 0.5,
  },
  barContainer: {
    height: 8,
    backgroundColor: theme.colors.bgRaised,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
