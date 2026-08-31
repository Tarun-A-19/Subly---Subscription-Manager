import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';

/**
 * StatCard — Hero stat display with large numeral + small label
 *
 * @param {object} props
 * @param {string} props.label - Uppercase label above value
 * @param {string} props.value - Large hero value
 * @param {string} props.valueColor - Color for the value text
 * @param {string} props.icon - Optional emoji icon
 * @param {object} props.style - Additional styles
 */
export default function StatCard({ label, value, valueColor, icon, style }) {
  return (
    <View style={[styles.card, style]}>
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, valueColor && { color: valueColor }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.bgSurface,
    borderColor: theme.colors.bgBorder,
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
  },
  icon: {
    fontSize: 20,
    marginBottom: 8,
  },
  label: {
    ...theme.typography.statLabel,
    marginBottom: 6,
  },
  value: {
    fontSize: 26,
    fontWeight: '900',
    color: theme.colors.text1,
    letterSpacing: -0.5,
  },
});
