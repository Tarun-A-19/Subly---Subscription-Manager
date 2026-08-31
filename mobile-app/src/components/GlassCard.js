import React from 'react';
import { View, StyleSheet } from 'react-native';
import { theme } from '../utils/theme';

/**
 * GlassCard — Premium glassmorphic card component
 *
 * @param {object} props
 * @param {'default'|'glow'|'zombie'} props.variant - Card style variant
 * @param {object} props.style - Additional styles
 * @param {React.ReactNode} props.children
 */
export default function GlassCard({ variant = 'default', style, children }) {
  const cardStyle = variant === 'glow'
    ? theme.components.glassCardGlow
    : variant === 'zombie'
      ? theme.components.zombieCard
      : theme.components.glassCard;

  return (
    <View style={[styles.base, cardStyle, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
