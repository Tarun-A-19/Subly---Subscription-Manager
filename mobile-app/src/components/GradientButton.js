import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../utils/theme';

/**
 * GradientButton — Primary CTA with coral→warm gradient pill
 *
 * @param {object} props
 * @param {string} props.title - Button label
 * @param {function} props.onPress
 * @param {boolean} props.loading
 * @param {boolean} props.disabled
 * @param {'primary'|'secondary'|'ghost'} props.variant
 * @param {object} props.style - Additional wrapper styles
 * @param {object} props.textStyle - Additional text styles
 * @param {React.ReactNode} props.children - Optional children (replaces title)
 */
export default function GradientButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  textStyle,
  children,
}) {
  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.7}
        style={[styles.secondary, disabled && styles.disabled, style]}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.text2} size="small" />
        ) : children ? (
          children
        ) : (
          <Text style={[styles.secondaryText, textStyle]}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'ghost') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.7}
        style={[styles.ghost, disabled && styles.disabled, style]}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.text3} size="small" />
        ) : children ? (
          children
        ) : (
          <Text style={[styles.ghostText, textStyle]}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }

  // Primary gradient
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[disabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={theme.gradients.ctaPrimary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : children ? (
          children
        ) : (
          <Text style={[styles.primaryText, textStyle]}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: 50,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  secondary: {
    ...theme.components.btnSecondary,
  },
  secondaryText: {
    color: theme.colors.text2,
    fontWeight: '600',
    fontSize: 15,
  },
  ghost: {
    ...theme.components.btnGhost,
  },
  ghostText: {
    color: theme.colors.text3,
    fontWeight: '500',
    fontSize: 14,
  },
  disabled: {
    opacity: 0.5,
  },
});
