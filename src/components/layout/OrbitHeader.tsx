import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { ThemeToggleButton } from '../common/ThemeToggleButton';

interface OrbitHeaderProps {
  showThemeToggle?: boolean;
  rightSlot?: React.ReactNode;
}

export function OrbitHeader({ showThemeToggle = true, rightSlot }: OrbitHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.brandRow} accessible accessibilityRole="header">
        <View style={[styles.logoOuter, { backgroundColor: theme.colors.primary }]}>
          <View style={[styles.logoInner, { backgroundColor: theme.colors.accent }]} />
        </View>
        <View style={styles.brandTextWrap}>
          <Text style={[styles.brandTitle, { color: theme.colors.textPrimary }]}>ORBIT</Text>
          <Text style={[styles.brandTagline, { color: theme.colors.textSecondary }]}>
            EXPLORE THE UNIVERSE
          </Text>
        </View>
      </View>
      <View style={styles.actionsRow}>
        {rightSlot}
        {showThemeToggle ? <ThemeToggleButton /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  brandTextWrap: {
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 20,
    lineHeight: 23,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  brandTagline: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '600',
    letterSpacing: 1.1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
