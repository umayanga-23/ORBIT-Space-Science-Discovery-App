export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  backgroundOverlay: string;
  surface: string;
  surfaceElevated: string;
  surfaceThumbnail: string;
  surfaceMuted: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;
  primary: string;
  primaryPressed: string;
  accent: string;
  accentText: string;
  accentSecondary: string;
  accentSoft: string;
  chipActiveBackground: string;
  chipActiveBorder: string;
  chipActiveText: string;
  border: string;
  borderSubtle: string;
  success: string;
  warning: string;
  error: string;
  tabBarBackground: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;
  tabBarIndicator: string;
  starColor: string;
  overlay: string;
}

export interface AppTheme {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  dimensions: typeof dimensions;
  shadows: {
    card: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    featured: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
  };
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  input: 14,
  lg: 16,
  featured: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.4 },
  h1: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.2 },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const, letterSpacing: -0.1 },
  h3: { fontSize: 16, lineHeight: 22, fontWeight: '700' as const },
  body: { fontSize: 14, lineHeight: 21, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, lineHeight: 21, fontWeight: '500' as const },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '400' as const },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  eyebrow: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700' as const,
    letterSpacing: 0.9,
    textTransform: 'uppercase' as const,
  },
} as const;

export const dimensions = {
  minTouchTarget: 48,
  inputHeight: 54,
  buttonHeight: 54,
  searchBarHeight: 48,
  tabBarHeight: 72,
  screenHorizontalPadding: 24,
  iconSizeSm: 16,
  iconSizeMd: 20,
  iconSizeLg: 24,
} as const;
