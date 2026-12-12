import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { useAppDispatch } from '../../store';
import { togglePersistedThemeMode, useTheme } from '../../theme';

interface ThemeToggleButtonProps {
  testID?: string;
}

export function ThemeToggleButton({ testID = 'theme-toggle-button' }: ThemeToggleButtonProps) {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isDark = theme.mode === 'dark';

  const handleToggle = () => {
    dispatch(togglePersistedThemeMode());
  };

  return (
    <Pressable
      testID={testID}
      onPress={handleToggle}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      accessibilityHint="Changes the application color theme and saves your preference"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Feather
        name={isDark ? 'sun' : 'moon'}
        size={theme.dimensions.iconSizeMd}
        color={theme.colors.accentText}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
