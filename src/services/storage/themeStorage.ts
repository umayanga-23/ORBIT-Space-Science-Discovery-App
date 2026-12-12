import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../../theme/tokens';

const THEME_STORAGE_KEY = '@orbit/theme_mode_v1';

export const themeStorage = {
  async load(): Promise<ThemeMode | null> {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'dark' || value === 'light') {
      return value;
    }
    return null;
  },

  async save(mode: ThemeMode): Promise<void> {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  },
};
