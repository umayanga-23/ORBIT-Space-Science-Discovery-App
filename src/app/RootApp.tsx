import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { restoreAuthSession } from '../features/auth/authSlice';
import { loadPersistedFavourites } from '../features/favourites/favouritesSlice';
import { RootNavigator } from '../navigation';
import { store, useAppDispatch } from '../store';
import { loadPersistedTheme, useTheme } from '../theme';

function AppShell() {
  const dispatch = useAppDispatch();
  const theme = useTheme();

  useEffect(() => {
    dispatch(loadPersistedTheme());
    dispatch(loadPersistedFavourites());
    dispatch(restoreAuthSession());
  }, [dispatch]);

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
}

export function RootApp() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <AppShell />
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
