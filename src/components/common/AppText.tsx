import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useTheme, type typography } from '../../theme';

export type TextVariant = keyof typeof typography;
export type TextColorTone = 'primary' | 'secondary' | 'muted' | 'accent' | 'error' | 'onPrimary';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextColorTone;
}

export function AppText({
  variant = 'body',
  tone = 'primary',
  style,
  children,
  ...rest
}: AppTextProps) {
  const theme = useTheme();

  const colorMap: Record<TextColorTone, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    accent: theme.colors.accentText,
    error: theme.colors.error,
    onPrimary: theme.colors.textOnPrimary,
  };

  return (
    <Text style={[theme.typography[variant], { color: colorMap[tone] }, style]} {...rest}>
      {children}
    </Text>
  );
}
