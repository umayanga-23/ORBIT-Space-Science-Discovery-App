import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { Button, FilterChip, TextInputField, ThemeToggleButton } from '../src/components';
import { store } from '../src/store';
import { loadPersistedTheme, setThemeMode } from '../src/theme';

function renderWithStore(ui: React.ReactElement) {
  return render(<Provider store={store}>{ui}</Provider>);
}

describe('ORBIT Phase 2 Design System', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    store.dispatch(setThemeMode('dark'));
  });

  it('toggles theme via ThemeToggleButton and persists preference to AsyncStorage', async () => {
    const { getByTestId, unmount } = renderWithStore(<ThemeToggleButton />);
    const toggleButton = getByTestId('theme-toggle-button');

    expect(toggleButton.props.accessibilityLabel).toBe('Switch to light mode');
    fireEvent.press(toggleButton);

    await waitFor(() => {
      expect(store.getState().theme.mode).toBe('light');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@orbit/theme_mode_v1', 'light');
    });

    // Simulate app restart hydration cleanly after unmount
    unmount();
    store.dispatch(setThemeMode('dark'));
    await store.dispatch(loadPersistedTheme());
    expect(store.getState().theme.mode).toBe('light');
  });

  it('invokes Button onPress when enabled and blocks presses when disabled', () => {
    const onPress = jest.fn();
    const { getByText, rerender } = renderWithStore(
      <Button label="Sign in" onPress={onPress} />
    );

    fireEvent.press(getByText('Sign in'));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(
      <Provider store={store}>
        <Button label="Sign in" onPress={onPress} disabled />
      </Provider>
    );
    fireEvent.press(getByText('Sign in'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders TextInputField with label, value updates, and validation error', () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText, getByText } = renderWithStore(
      <TextInputField
        label="Email address"
        placeholder="you@example.com"
        leftIcon="mail"
        value=""
        onChangeText={onChangeText}
        error="Please enter a valid email"
      />
    );

    expect(getByText('Email address')).toBeTruthy();
    expect(getByText('Please enter a valid email')).toBeTruthy();

    fireEvent.changeText(getByPlaceholderText('you@example.com'), 'astro@orbit.space');
    expect(onChangeText).toHaveBeenCalledWith('astro@orbit.space');
  });

  it('exposes selected accessibility state on FilterChip', () => {
    const onPress = jest.fn();
    const { getByRole } = renderWithStore(
      <FilterChip label="NASA" selected onPress={onPress} />
    );

    const chip = getByRole('button', { name: 'Filter by NASA' });
    expect(chip.props.accessibilityState).toEqual({ selected: true });
    fireEvent.press(chip);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
