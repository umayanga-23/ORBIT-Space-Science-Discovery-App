import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ArticleSummary } from '../../types/article';

const FAVOURITES_STORAGE_KEY = '@orbit/favourites_v1';

// Serialized write queue prevents out-of-order AsyncStorage overwrites during rapid toggles.
let writeQueue: Promise<void> = Promise.resolve();

export const favouritesStorage = {
  async load(): Promise<ArticleSummary[]> {
    await writeQueue;
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed as ArticleSummary[];
  },

  save(items: ArticleSummary[]): Promise<void> {
    const snapshot = [...items];
    writeQueue = writeQueue
      .catch(() => undefined)
      .then(() => AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(snapshot)));
    return writeQueue;
  },

  clear(): Promise<void> {
    writeQueue = writeQueue
      .catch(() => undefined)
      .then(() => AsyncStorage.removeItem(FAVOURITES_STORAGE_KEY));
    return writeQueue;
  },
};
