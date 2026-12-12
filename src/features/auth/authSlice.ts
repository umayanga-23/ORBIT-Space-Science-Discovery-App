import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../services/api/authApi';
import { spaceNewsApi } from '../../services/api/spaceNewsApi';
import { secureTokenStorage } from '../../services/storage/secureTokenStorage';
import type { AuthUser } from '../../types/auth';

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRestoringSession: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isRestoringSession: true,
};

function pickAuthUser(raw: AuthUser): AuthUser {
  return {
    id: raw.id,
    username: raw.username,
    email: raw.email,
    firstName: raw.firstName,
    lastName: raw.lastName,
    gender: raw.gender,
    image: raw.image,
  };
}

export const restoreAuthSession = createAsyncThunk<AuthUser | null, void>(
  'auth/restoreAuthSession',
  async (_arg, { dispatch }) => {
    const tokens = await secureTokenStorage.getTokens();
    if (!tokens) {
      return null;
    }

    const meResult = await dispatch(
      authApi.endpoints.getCurrentUser.initiate(tokens.accessToken, { forceRefetch: true })
    );

    if ('data' in meResult && meResult.data) {
      return pickAuthUser(meResult.data);
    }

    // Attempt silent token refresh if access token expired
    const refreshResult = await dispatch(
      authApi.endpoints.refreshSession.initiate({
        refreshToken: tokens.refreshToken,
        expiresInMins: 60,
      })
    );

    if ('data' in refreshResult && refreshResult.data) {
      await secureTokenStorage.saveTokens({
        accessToken: refreshResult.data.accessToken,
        refreshToken: refreshResult.data.refreshToken,
      });

      const retryMe = await dispatch(
        authApi.endpoints.getCurrentUser.initiate(refreshResult.data.accessToken, {
          forceRefetch: true,
        })
      );

      if ('data' in retryMe && retryMe.data) {
        return pickAuthUser(retryMe.data);
      }
    }

    await secureTokenStorage.clearTokens();
    return null;
  }
);

export const logoutUser = createAsyncThunk<void, void>(
  'auth/logoutUser',
  async (_arg, { dispatch }) => {
    await secureTokenStorage.clearTokens();
    dispatch(authApi.util.resetApiState());
    dispatch(spaceNewsApi.util.resetApiState());
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticatedUser(state, action: PayloadAction<AuthUser>) {
      state.user = pickAuthUser(action.payload);
      state.isAuthenticated = true;
      state.isRestoringSession = false;
    },
    setSessionRestoredEmpty(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isRestoringSession = false;
    },
    setRestoringSession(state, action: PayloadAction<boolean>) {
      state.isRestoringSession = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreAuthSession.pending, (state) => {
        state.isRestoringSession = true;
      })
      .addCase(restoreAuthSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
        state.isRestoringSession = false;
      })
      .addCase(restoreAuthSession.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isRestoringSession = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isRestoringSession = false;
      });
  },
});

export const {
  setAuthenticatedUser,
  setSessionRestoredEmpty,
  setRestoringSession,
} = authSlice.actions;

export const authReducer = authSlice.reducer;
