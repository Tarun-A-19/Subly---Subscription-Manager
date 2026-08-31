import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { theme } from '../utils/theme';

/**
 * DonutChart — Multi-color ring chart with rounded end-caps
 *
 * @param {object} props
 * @param {Array<{value: number, color: string, label: string}>} props.segments
 * @param {number} props.size - Outer diameter (default 160)
 * @param {number} props.strokeWidth - Ring thickness (default 14)
 * @param {string} props.centerValue - Large text in center
 * @param {string} props.centerLabel - Small label below center value
 */
export default function DonutChart({
  segments = [],
  size = 160,
  strokeWidth = 14,
  centerValue,
  centerLabel,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Calculate total and normalize
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={theme.colors.bgBorder}
            strokeWidth={strokeWidth}
            fill="none"
          />
        </Svg>
        {centerValue && (
          <View style={styles.centerContainer}>
            <Text style={styles.centerValue}>{centerValue}</Text>
            {centerLabel && <Text style={styles.centerLabel}>{centerLabel}</Text>}
          </View>
        )}
      </View>
    );
  }

  let cumulativePercent = 0;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background ring */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={theme.colors.bgBorder}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Segments */}
        {segments.map((segment, index) => {
          const percent = segment.value / total;
          const dashLength = circumference * percent;
          const dashOffset = circumference * (1 - cumulativePercent) + circumference * 0.25;
          cumulativePercent += percent;

          return (
            <Circle
              key={index}
              cx={center}
              cy={center}
              r={radius}
              stroke={segment.color || theme.chartColors[index % theme.chartColors.length]}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dashLength} ${circumference - dashLength}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              fill="none"
              rotation={-90}
              originX={center}
              originY={center}
            />
          );
        })}
      </Svg>
      {centerValue && (
        <View style={styles.centerContainer}>
          <Text style={styles.centerValue}>{centerValue}</Text>
          {centerLabel && <Text style={styles.centerLabel}>{centerLabel}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  centerContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.text1,
    letterSpacing: -0.5,
  },
  centerLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.text3,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2,
  },
});
