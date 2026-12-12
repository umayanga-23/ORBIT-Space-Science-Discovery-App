import { useAppSelector } from '../store/hooks';
import { darkTheme } from './darkTheme';
import { lightTheme } from './lightTheme';
import type { AppTheme } from './tokens';

export function useTheme(): AppTheme {
  const mode = useAppSelector((state) => state.theme.mode);
  return mode === 'dark' ? darkTheme : lightTheme;
}
