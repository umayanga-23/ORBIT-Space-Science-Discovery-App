import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { favouritesStorage } from '../../services/storage/favouritesStorage';
import type { ArticleSummary } from '../../types/article';

export interface FavouritesState {
  items: ArticleSummary[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const loadPersistedFavourites = createAsyncThunk<ArticleSummary[], void>(
  'favourites/loadPersistedFavourites',
  async () => {
    return favouritesStorage.load();
  }
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    hydrateFavourites(state, action: PayloadAction<ArticleSummary[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
    addFavourite(state, action: PayloadAction<ArticleSummary>) {
      const exists = state.items.some((item) => item.id === action.payload.id);
      if (!exists) {
        state.items.unshift(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    toggleFavourite(state, action: PayloadAction<ArticleSummary>) {
      const index = state.items.findIndex((item) => item.id === action.payload.id);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift(action.payload);
      }
    },
    clearFavourites(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPersistedFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(loadPersistedFavourites.rejected, (state) => {
        state.hydrated = true;
      });
  },
});

export const {
  hydrateFavourites,
  addFavourite,
  removeFavourite,
  toggleFavourite,
  clearFavourites,
} = favouritesSlice.actions;

/**
 * Race-condition-safe toggle:
 * 1. Synchronously mutates Redux state first.
 * 2. Reads the latest canonical state slice immediately after mutation.
 * 3. Enqueues sequential AsyncStorage persistence via favouritesStorage.save().
 */
export const togglePersistedFavourite = createAsyncThunk<
  void,
  ArticleSummary,
  { state: { favourites: FavouritesState } }
>('favourites/togglePersistedFavourite', async (article, { dispatch, getState }) => {
  dispatch(toggleFavourite(article));
  const latestItems = getState().favourites.items;
  await favouritesStorage.save(latestItems);
});

export const selectFavouriteItems = (state: { favourites: FavouritesState }) =>
  state.favourites.items;

export const selectIsFavourite =
  (articleId: number) => (state: { favourites: FavouritesState }) =>
    state.favourites.items.some((item) => item.id === articleId);

export const favouritesReducer = favouritesSlice.reducer;
