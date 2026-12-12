import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { ThemeToggleButton } from '../common/ThemeToggleButton';

const ORBIT_LOGO = require('../../../assets/orbit-logo.jpg');

interface OrbitHeaderProps {
  showThemeToggle?: boolean;
  rightSlot?: React.ReactNode;
}

export function OrbitHeader({ showThemeToggle = true, rightSlot }: OrbitHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.brandRow} accessible accessibilityRole="header">
        <View
          style={[
            styles.logoFrame,
            {
              borderColor:
                theme.mode === 'dark' ? 'rgba(64, 214, 242, 0.55)' : theme.colors.border,
              backgroundColor: '#050816',
            },
          ]}
        >
          <Image
            source={ORBIT_LOGO}
            style={styles.logoImage}
            resizeMode="cover"
            accessible={false}
          />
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
  logoFrame: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1.25,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 40,
    height: 40,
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
