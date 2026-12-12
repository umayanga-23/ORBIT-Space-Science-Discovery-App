import React from 'react';
import { Feather } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Feather.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const getColors = (pressed: boolean) => {
    if (variant === 'primary') {
      return {
        bg: pressed ? theme.colors.primaryPressed : theme.colors.primary,
        border: 'transparent',
        text: theme.colors.textOnPrimary,
      };
    }
    if (variant === 'secondary') {
      return {
        bg: pressed ? theme.colors.surfaceMuted : theme.colors.surface,
        border: theme.colors.border,
        text: theme.colors.textPrimary,
      };
    }
    return {
      bg: pressed ? theme.colors.accentSoft : 'transparent',
      border: 'transparent',
      text: theme.colors.accentText,
    };
  };

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => {
        const colors = getColors(pressed);
        return [
          styles.base,
          {
            minHeight: theme.dimensions.buttonHeight,
            borderRadius: theme.radius.lg,
            backgroundColor: colors.bg,
            borderColor: colors.border,
            borderWidth: variant === 'secondary' ? 1 : 0,
            opacity: isDisabled ? 0.55 : 1,
            alignSelf: fullWidth ? 'stretch' : 'flex-start',
          },
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const colors = getColors(pressed);
        return loading ? (
          <ActivityIndicator size="small" color={colors.text} />
        ) : (
          <>
            {icon ? (
              <Feather
                name={icon}
                size={theme.dimensions.iconSizeSm}
                color={colors.text}
                style={styles.icon}
              />
            ) : null}
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  icon: {
    marginRight: 8,
  },
  label: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
});
