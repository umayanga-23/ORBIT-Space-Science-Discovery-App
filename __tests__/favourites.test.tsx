import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { FavouritesScreen } from '../src/features/favourites/FavouritesScreen';
import {
  addFavourite,
  clearFavourites,
} from '../src/features/favourites/favouritesSlice';
import { store } from '../src/store';
import type { ArticleSummary } from '../src/types/article';

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

const SAVED_ARTICLE: ArticleSummary = {
  id: 701,
  title: 'Artemis Lunar Gateway Module Passes Thermal Testing',
  summary: 'Engineers verified thermal shielding for cislunar orbit.',
  image_url: 'https://nasa.gov/gateway.jpg',
  news_site: 'NASA',
  published_at: '2026-12-11T09:00:00Z',
  url: 'https://nasa.gov/artemis-gateway',
};

describe('ORBIT Phase 7 FavouritesScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    store.dispatch(clearFavourites());
  });

  it('shows empty state and navigates to Home when Explore stories is pressed', () => {
    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof FavouritesScreen>['navigation'];

    const { getByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <FavouritesScreen navigation={mockNavigation} />
        </Provider>
      </SafeAreaProvider>
    );

    expect(getByText('No saved stories yet')).toBeTruthy();
    fireEvent.press(getByText('Explore stories'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('HomeTab', { screen: 'HomeFeed' });
    unmount();
  });

  it('displays saved discoveries, navigates to StoryDetails by ID, and unsaves cleanly', async () => {
    store.dispatch(addFavourite(SAVED_ARTICLE));

    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof FavouritesScreen>['navigation'];

    const { getByTestId, getByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <FavouritesScreen navigation={mockNavigation} />
        </Provider>
      </SafeAreaProvider>
    );

    expect(getByText('1 saved discovery')).toBeTruthy();
    expect(getByText(SAVED_ARTICLE.title)).toBeTruthy();

    fireEvent.press(getByTestId('favourite-article-701'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('StoryDetails', { articleId: 701 });

    fireEvent.press(getByTestId('favourite-article-701-fav'));
    await waitFor(() => {
      expect(store.getState().favourites.items).toHaveLength(0);
      expect(getByText('No saved stories yet')).toBeTruthy();
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@orbit/favourites_v1', '[]');
    });
    unmount();
  });
});
