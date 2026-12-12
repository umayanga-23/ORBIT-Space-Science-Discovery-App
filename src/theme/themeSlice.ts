import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { themeStorage } from '../services/storage/themeStorage';
import type { ThemeMode } from './tokens';

export interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'dark',
  hydrated: false,
};

export const loadPersistedTheme = createAsyncThunk<ThemeMode, void>(
  'theme/loadPersistedTheme',
  async () => {
    const saved = await themeStorage.load();
    return saved ?? 'dark';
  }
);

export const setPersistedThemeMode = createAsyncThunk<ThemeMode, ThemeMode>(
  'theme/setPersistedThemeMode',
  async (mode) => {
    await themeStorage.save(mode);
    return mode;
  }
);

export const togglePersistedThemeMode = createAsyncThunk<
  ThemeMode,
  void,
  { state: { theme: ThemeState } }
>('theme/togglePersistedThemeMode', async (_arg, { getState }) => {
  const nextMode: ThemeMode = getState().theme.mode === 'dark' ? 'light' : 'dark';
  await themeStorage.save(nextMode);
  return nextMode;
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    hydrateTheme(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      state.hydrated = true;
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPersistedTheme.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(loadPersistedTheme.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(setPersistedThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
      })
      .addCase(togglePersistedThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
      });
  },
});

export const { hydrateTheme, setThemeMode, toggleThemeMode } = themeSlice.actions;
export const themeReducer = themeSlice.reducer;
