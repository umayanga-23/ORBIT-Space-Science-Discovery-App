import { store } from '../src/store';
import { setAuthenticatedUser, logoutUser } from '../src/features/auth/authSlice';
import { toggleFavourite } from '../src/features/favourites/favouritesSlice';
import { toggleThemeMode } from '../src/theme';
import * as SecureStore from 'expo-secure-store';

describe('ORBIT Phase 1 Foundation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('toggles theme mode between dark and light', () => {
    expect(store.getState().theme.mode).toBe('dark');
    store.dispatch(toggleThemeMode());
    expect(store.getState().theme.mode).toBe('light');
    store.dispatch(toggleThemeMode());
    expect(store.getState().theme.mode).toBe('dark');
  });

  it('adds and removes favourite articles cleanly', () => {
    const sampleArticle = {
      id: 101,
      title: 'James Webb Captures Deep Field',
      summary: 'New infrared observations reveal distant galaxies.',
      image_url: 'https://example.com/jwst.jpg',
      news_site: 'NASA',
      published_at: '2026-01-01T00:00:00Z',
      url: 'https://example.com/article/101',
    };

    store.dispatch(toggleFavourite(sampleArticle));
    expect(store.getState().favourites.items).toHaveLength(1);
    expect(store.getState().favourites.items[0].id).toBe(101);

    store.dispatch(toggleFavourite(sampleArticle));
    expect(store.getState().favourites.items).toHaveLength(0);
  });

  it('clears SecureStore tokens and auth state on logout', async () => {
    store.dispatch(
      setAuthenticatedUser({
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      })
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);

    await store.dispatch(logoutUser());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
  });
});
