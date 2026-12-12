import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';

export type CardVariant = 'default' | 'featured';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export function Card({
  children,
  variant = 'default',
  onPress,
  style,
  accessibilityLabel,
  testID,
}: CardProps) {
  const theme = useTheme();
  const isFeatured = variant === 'featured';

  const surfaceStyle: ViewStyle = {
    backgroundColor: isFeatured ? theme.colors.surfaceElevated : theme.colors.surface,
    borderRadius: isFeatured ? theme.radius.featured : theme.radius.lg,
    borderWidth: 1,
    borderColor: isFeatured && theme.mode === 'dark' ? 'transparent' : theme.colors.border,
    ...(isFeatured ? theme.shadows.featured : theme.shadows.card),
  };

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [
          styles.base,
          surfaceStyle,
          { opacity: pressed ? 0.92 : 1 },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={[styles.base, surfaceStyle, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    padding: 16,
  },
});
