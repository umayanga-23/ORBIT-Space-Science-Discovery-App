import React from 'react';
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationLightTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { LoadingState, OrbitHeader, ScreenContainer } from '../components';
import { useAppSelector } from '../store';
import { useTheme } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export function RootNavigator() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isRestoringSession = useAppSelector((state) => state.auth.isRestoringSession);
  const theme = useTheme();

  const navigationTheme: NavigationTheme = {
    ...(theme.mode === 'dark' ? NavigationDarkTheme : NavigationLightTheme),
    colors: {
      ...(theme.mode === 'dark' ? NavigationDarkTheme.colors : NavigationLightTheme.colors),
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.borderSubtle,
      notification: theme.colors.accentSecondary,
    },
  };

  if (isRestoringSession) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <OrbitHeader showThemeToggle={false} />
        <View style={styles.bootstrapCenter}>
          <LoadingState message="Restoring your ORBIT session..." />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  bootstrapCenter: {
    flex: 1,
    justifyContent: 'center',
  },
});
