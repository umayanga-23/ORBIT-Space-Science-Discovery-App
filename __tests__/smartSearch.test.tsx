import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { clearFavourites } from '../src/features/favourites/favouritesSlice';
import { SmartSearchScreen } from '../src/features/search/SmartSearchScreen';
import { spaceNewsApi } from '../src/services/api/spaceNewsApi';
import { store } from '../src/store';
import type { Article } from '../src/types/article';
import { matchesArticleCategory } from '../src/utils/categories';

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

const SEARCH_ARTICLES: Article[] = [
  {
    id: 501,
    title: 'Starship Completes Orbital Flight Test',
    authors: [{ name: 'SpaceNews', socials: null }],
    url: 'https://spacenews.com/starship-test',
    image_url: 'https://spacenews.com/starship.jpg',
    news_site: 'SpaceNews',
    summary: 'Heavy booster liftoff succeeded from Starbase.',
    published_at: '2026-12-10T10:00:00Z',
    updated_at: '2026-12-10T10:05:00Z',
    featured: false,
    launches: [{ launch_id: 'l-501', provider: 'Launch Library 2' }],
    events: [],
  },
  {
    id: 502,
    title: 'James Webb Observes Distant Spiral Galaxy',
    authors: [{ name: 'NASA', socials: null }],
    url: 'https://nasa.gov/webb-galaxy',
    image_url: 'https://nasa.gov/webb.jpg',
    news_site: 'NASA',
    summary: 'Deep space infrared imaging reveals early star formation.',
    published_at: '2026-12-09T12:00:00Z',
    updated_at: '2026-12-09T12:05:00Z',
    featured: false,
    launches: [],
    events: [],
  },
];

function createFetchMock(results: Article[], totalCount = results.length) {
  return jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    headers: new Headers({ 'content-type': 'application/json' }),
    text: async () =>
      JSON.stringify({
        count: totalCount,
        next: totalCount > results.length ? 'https://api.spaceflightnewsapi.net/v4/articles/?offset=30' : null,
        previous: null,
        results,
      }),
    clone() {
      return this;
    },
  }) as unknown as typeof fetch;
}

describe('ORBIT Smart Search Category Matching Regression Tests', () => {
  it('prevents substring false positives for mission/ISS, said/AI, and Starship/star', () => {
    const missionOnlyArticle = {
      title: 'Agency officials said the mission budget was reviewed',
      summary: 'Budget details remain under discussion for next year.',
      news_site: 'SpaceNews',
      launches: [],
    };
    expect(matchesArticleCategory(missionOnlyArticle, 'iss_astronauts')).toBe(false);
    expect(matchesArticleCategory(missionOnlyArticle, 'space_tech')).toBe(false);

    const starshipArticle = {
      title: 'Starship and Starlink deployment update',
      summary: 'Teams prepare the Starship vehicle for its next flight.',
      news_site: 'Spaceflight Now',
      launches: [],
    };
    expect(matchesArticleCategory(starshipArticle, 'deep_space')).toBe(false);
    expect(matchesArticleCategory(starshipArticle, 'launches')).toBe(true);
    expect(matchesArticleCategory(starshipArticle, 'space_tech')).toBe(true);
  });

  it('preserves legitimate matches for ISS, astronomy, and space technology phrases', () => {
    const issArticle = {
      title: 'International Space Station crew completes experiment',
      summary: 'Expedition members aboard the ISS tested new hardware.',
      news_site: 'NASA',
      launches: [],
    };
    expect(matchesArticleCategory(issArticle, 'iss_astronauts')).toBe(true);

    const astronomyArticle = {
      title: 'Close Black Hole Pair Confirmed by James Webb',
      summary: 'Astronomers observed distant stars orbiting a supermassive black hole.',
      news_site: 'NASA',
      launches: [],
    };
    expect(matchesArticleCategory(astronomyArticle, 'deep_space')).toBe(true);

    const aiTechArticle = {
      title: 'Onboard AI Guides Autonomous Satellite Navigation',
      summary: 'New propulsion and AI software improve orbital operations.',
      news_site: 'ESA',
      launches: [],
    };
    expect(matchesArticleCategory(aiTechArticle, 'space_tech')).toBe(true);
  });
});

describe('ORBIT SmartSearchScreen', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    store.dispatch(clearFavourites());
    store.dispatch(spaceNewsApi.util.resetApiState());
  });

  afterEach(() => {
    store.dispatch(spaceNewsApi.util.resetApiState());
    globalThis.fetch = originalFetch;
  });

  it('shows dynamic Showing X of Y stories when server total exceeds loaded page, and updates on local category filter', async () => {
    globalThis.fetch = createFetchMock(SEARCH_ARTICLES, 14313);
    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof SmartSearchScreen>['navigation'];
    const mockRoute = {
      key: 'SmartSearch-1',
      name: 'SmartSearch' as const,
      params: undefined,
    };

    const { getByTestId, getByText, queryByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <SmartSearchScreen navigation={mockNavigation} route={mockRoute} />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText('Starship Completes Orbital Flight Test')).toBeTruthy();
      expect(getByText('James Webb Observes Distant Spiral Galaxy')).toBeTruthy();
    });

    expect(getByTestId('search-results-count').props.children).toBe(
      'Showing 2 of 14,313 stories'
    );

    // Filter locally by Launches -> only Starship remains
    fireEvent.press(getByTestId('category-chip-launches'));
    expect(getByText('Starship Completes Orbital Flight Test')).toBeTruthy();
    expect(queryByText('James Webb Observes Distant Spiral Galaxy')).toBeNull();
    expect(getByTestId('search-results-count').props.children).toContain(
      '1 story · Filtered locally by Launches (from 2 loaded)'
    );

    // Filter locally by ISS & Astronauts -> empty state appears with recovery CTA
    fireEvent.press(getByTestId('category-chip-iss_astronauts'));
    expect(getByText('No matching stories')).toBeTruthy();

    fireEvent.press(getByText('Clear search & filters'));
    expect(getByText('James Webb Observes Distant Spiral Galaxy')).toBeTruthy();
    unmount();
  });

  it('hides stale results while typing a new query and clears input via Clear button', async () => {
    globalThis.fetch = createFetchMock(SEARCH_ARTICLES);
    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof SmartSearchScreen>['navigation'];
    const mockRoute = {
      key: 'SmartSearch-2',
      name: 'SmartSearch' as const,
      params: undefined,
    };

    const { getByTestId, getByText, getByLabelText, queryByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <SmartSearchScreen navigation={mockNavigation} route={mockRoute} />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByText('Starship Completes Orbital Flight Test')).toBeTruthy();
    });

    // Typing a new query immediately hides stale list and shows active search loader
    fireEvent.changeText(getByTestId('smart-search-input'), 'Mars');
    expect(queryByText('Starship Completes Orbital Flight Test')).toBeNull();
    expect(getByText('Searching for "Mars"...')).toBeTruthy();

    // Clear search button resets input value immediately
    fireEvent.press(getByLabelText('Clear search'));
    expect(getByTestId('smart-search-input').props.value).toBe('');
    unmount();
  });

  it('handles zero server results cleanly with 0 stories found and empty state', async () => {
    globalThis.fetch = createFetchMock([], 0);
    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof SmartSearchScreen>['navigation'];
    const mockRoute = {
      key: 'SmartSearch-3',
      name: 'SmartSearch' as const,
      params: undefined,
    };

    const { getByTestId, getByText, unmount } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <SmartSearchScreen navigation={mockNavigation} route={mockRoute} />
        </Provider>
      </SafeAreaProvider>
    );

    await waitFor(() => {
      expect(getByTestId('search-results-count').props.children).toBe('0 stories found');
      expect(getByText('No matching stories')).toBeTruthy();
    });
    unmount();
  });
});
