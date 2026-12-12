import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '../features/auth/authSlice';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
import { authApi } from '../services/api/authApi';
import { spaceNewsApi } from '../services/api/spaceNewsApi';
import { themeReducer } from '../theme/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [spaceNewsApi.reducerPath]: spaceNewsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware, spaceNewsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
