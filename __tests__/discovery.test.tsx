import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { ArticleImage } from '../src/components';
import { StoryDetailsScreen } from '../src/features/details/StoryDetailsScreen';
import {
  clearFavourites,
  loadPersistedFavourites,
  togglePersistedFavourite,
} from '../src/features/favourites/favouritesSlice';
import { HomeScreen } from '../src/features/home/HomeScreen';
import { spaceNewsApi } from '../src/services/api/spaceNewsApi';
import { store } from '../src/store';
import { toArticleSummary, type Article } from '../src/types/article';
import { matchesArticleCategory } from '../src/utils/categories';

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

const SAMPLE_ARTICLES: Article[] = [
  {
    id: 41418,
    title: 'ESA Confirms First Themis Flight Test Timeline',
    authors: [{ name: 'European Spaceflight', socials: null }],
    url: 'https://europeanspaceflight.com/themis-update',
    image_url: 'https://europeanspaceflight.com/themis.webp',
    news_site: 'European Spaceflight',
    summary: 'Reusable rocket demonstrator preparations continue ahead of test flights.',
    published_at: '2026-12-12T06:00:24Z',
    updated_at: '2026-12-12T06:10:13Z',
    featured: false,
    launches: [{ launch_id: 'launch-1', provider: 'Launch Library 2' }],
    events: [],
  },
  {
    id: 41419,
    title: 'Perseverance Rover Discovers Ancient Lakebed Minerals on Mars',
    authors: [{ name: 'NASA JPL', socials: null }],
    url: 'https://mars.nasa.gov/perseverance-update',
    image_url: 'https://mars.nasa.gov/rover.jpg',
    news_site: 'NASA',
    summary: 'New core samples on Mars reveal sedimentary clues.',
    published_at: '2026-12-11T15:00:00Z',
    updated_at: '2026-12-11T15:05:00Z',
    featured: false,
    launches: [],
    events: [],
  },
];

function mockJsonFetch(payload: unknown, status = 200) {
  return jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    text: async () => JSON.stringify(payload),
    clone() {
      return this;
    },
  }) as unknown as typeof fetch;
}

describe('ORBIT Phase 4 Discovery, Details, Search & Favourites', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    store.dispatch(clearFavourites());
    store.dispatch(spaceNewsApi.util.resetApiState());
  });

  afterEach(() => {
    store.dispatch(spaceNewsApi.util.resetApiState());
    globalThis.fetch = originalFetch;
  });

  it('persists rapid favourite toggles in strict order without race conditions', async () => {
    const a1 = toArticleSummary(SAMPLE_ARTICLES[0]);
    const a2 = toArticleSummary(SAMPLE_ARTICLES[1]);

    // Rapid back-to-back toggles: add a1, add a2, remove a1 -> final state must be [a2]
    await Promise.all([
      store.dispatch(togglePersistedFavourite(a1)),
      store.dispatch(togglePersistedFavourite(a2)),
      store.dispatch(togglePersistedFavourite(a1)),
    ]);

    expect(store.getState().favourites.items.map((i) => i.id)).toEqual([41419]);

    // Simulate app restart hydration
    store.dispatch(clearFavourites());
    await store.dispatch(loadPersistedFavourites());
    expect(store.getState().favourites.items.map((i) => i.id)).toEqual([41419]);
  });

  it('renders ORBIT planet fallback when article image URL is invalid or empty', () => {
    const { getByTestId } = render(
      <Provider store={store}>
        <ArticleImage uri="" />
      </Provider>
    );

    expect(getByTestId('article-image-fallback')).toBeTruthy();
  });

  it('filters articles accurately by Smart Search categories', () => {
    expect(matchesArticleCategory(SAMPLE_ARTICLES[0], 'all')).toBe(true);
    expect(matchesArticleCategory(SAMPLE_ARTICLES[0], 'launches')).toBe(true);
    expect(matchesArticleCategory(SAMPLE_ARTICLES[0], 'mars_planets')).toBe(false);
    expect(matchesArticleCategory(SAMPLE_ARTICLES[1], 'mars_planets')).toBe(true);
  });

  it('loads HomeScreen articles and navigates to StoryDetails with articleId only', async () => {
    globalThis.fetch = mockJsonFetch({
      count: 2,
      next: null,
      previous: null,
      results: SAMPLE_ARTICLES,
    });

    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof HomeScreen>['navigation'];

    const { getByText, getByTestId, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <HomeScreen navigation={mockNavigation} />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText('ESA Confirms First Themis Flight Test Timeline')).toBeTruthy();
      expect(
        getByText('Perseverance Rover Discovers Ancient Lakebed Minerals on Mars')
      ).toBeTruthy();
    });

    fireEvent.press(getByTestId('home-article-41419'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('StoryDetails', { articleId: 41419 });
    unmount();
  });

  it('fetches StoryDetails independently by articleId and handles 404 gracefully', async () => {
    globalThis.fetch = mockJsonFetch({ detail: 'No Article matches the given query.' }, 404);

    const mockNavigation = { goBack: jest.fn() };
    const { getByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <StoryDetailsScreen
            route={{ params: { articleId: 999999999 } }}
            navigation={mockNavigation}
          />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText('Story not found')).toBeTruthy();
    });
    unmount();
  });

  it('renders HomeScreen error state and recovers when Try again is pressed', async () => {
    globalThis.fetch = mockJsonFetch({ detail: 'Server unavailable' }, 500);
    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof HomeScreen>['navigation'];

    const { getByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <HomeScreen navigation={mockNavigation} />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText('Could not load discoveries')).toBeTruthy();
    });

    globalThis.fetch = mockJsonFetch({
      count: 2,
      next: null,
      previous: null,
      results: SAMPLE_ARTICLES,
    });

    fireEvent.press(getByText('Try again'));
    await waitFor(() => {
      expect(getByText('ESA Confirms First Themis Flight Test Timeline')).toBeTruthy();
    });
    unmount();
  });

  it('renders full StoryDetails metadata and toggles favourite state cleanly', async () => {
    globalThis.fetch = mockJsonFetch(SAMPLE_ARTICLES[0], 200);
    const mockNavigation = { goBack: jest.fn() };

    const { getByTestId, getByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <StoryDetailsScreen
            route={{ params: { articleId: 41418 } }}
            navigation={mockNavigation}
          />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText('ESA Confirms First Themis Flight Test Timeline')).toBeTruthy();
      expect(getByText(/By European Spaceflight/)).toBeTruthy();
      expect(getByTestId('details-open-external-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('details-save-favourite-button'));
    await waitFor(() => {
      expect(getByText('Saved to favourites')).toBeTruthy();
      expect(store.getState().favourites.items.map((i) => i.id)).toEqual([41418]);
    });
    unmount();
  });
});
