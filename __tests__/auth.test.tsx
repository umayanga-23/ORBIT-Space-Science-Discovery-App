import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { LoginScreen } from '../src/features/auth/LoginScreen';
import { logoutUser, restoreAuthSession, setSessionRestoredEmpty } from '../src/features/auth/authSlice';
import { store } from '../src/store';
import { validateLoginForm, validateRegisterForm } from '../src/utils/validation';

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('ORBIT Phase 3 Authentication', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    store.dispatch(setSessionRestoredEmpty());
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('validates login form inputs accurately', () => {
    const emptyErrors = validateLoginForm({ username: '  ', password: '' });
    expect(emptyErrors.username).toBeTruthy();
    expect(emptyErrors.password).toBeTruthy();

    const shortErrors = validateLoginForm({ username: 'ab', password: '123' });
    expect(shortErrors.username).toContain('3 characters');
    expect(shortErrors.password).toContain('6 characters');

    const validErrors = validateLoginForm({ username: 'emilys', password: 'emilyspass' });
    expect(Object.keys(validErrors)).toHaveLength(0);
  });

  it('validates registration form inputs including password confirmation', () => {
    const invalid = validateRegisterForm({
      fullName: 'A',
      email: 'not-an-email',
      password: '123',
      confirmPassword: '456',
    });
    expect(invalid.fullName).toBeTruthy();
    expect(invalid.email).toBeTruthy();
    expect(invalid.password).toBeTruthy();
    expect(invalid.confirmPassword).toBe('Passwords do not match.');

    const valid = validateRegisterForm({
      fullName: 'Nova Explorer',
      email: 'nova@orbit.space',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(Object.keys(valid)).toHaveLength(0);
  });

  it('displays inline validation errors on LoginScreen and fills demo credentials', () => {
    const mockNavigation = {
      navigate: jest.fn(),
    } as unknown as React.ComponentProps<typeof LoginScreen>['navigation'];
    const mockRoute = {
      key: 'Login-1',
      name: 'Login' as const,
      params: undefined,
    };

    const { getByTestId, getByText } = render(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <Provider store={store}>
          <LoginScreen navigation={mockNavigation} route={mockRoute} />
        </Provider>
      </SafeAreaProvider>
    );

    fireEvent.press(getByTestId('login-submit-button'));
    expect(getByText('Please enter your username.')).toBeTruthy();
    expect(getByText('Please enter your password.')).toBeTruthy();

    fireEvent.press(getByTestId('demo-credentials-button'));
    expect(getByTestId('login-username-input').props.value).toBe('emilys');
  });

  it('restores unauthenticated state when SecureStore has no tokens', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

    await store.dispatch(restoreAuthSession());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.isRestoringSession).toBe(false);
    expect(store.getState().auth.user).toBeNull();
  });

  it('restores authenticated user when SecureStore tokens are valid', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockImplementation((key: string) => {
      if (key === 'orbit_auth_access_token') return Promise.resolve('valid-access-token');
      if (key === 'orbit_auth_refresh_token') return Promise.resolve('valid-refresh-token');
      return Promise.resolve(null);
    });

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () =>
        JSON.stringify({
          id: 1,
          username: 'emilys',
          email: 'emily.johnson@x.dummyjson.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        }),
      clone() {
        return this;
      },
    }) as unknown as typeof fetch;

    await store.dispatch(restoreAuthSession());

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user?.username).toBe('emilys');

    await store.dispatch(logoutUser());
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
  });
});
