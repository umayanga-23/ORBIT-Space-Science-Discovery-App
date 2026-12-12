import { AppTheme, dimensions, radius, spacing, typography } from './tokens';

/**
 * Light Mode tokens aligned with the ORBIT Figma Light screens
 * and refined for WCAG AA contrast on white/lavender surfaces.
 */
export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: '#F5F7FF',
    backgroundOverlay: 'rgba(245, 247, 255, 0.18)',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceThumbnail: '#EDF1FC',
    surfaceMuted: '#EEF2FC',
    textPrimary: '#141F3B',
    textSecondary: '#4F6185',
    textMuted: '#667699',
    textOnPrimary: '#FFFFFF',
    primary: '#406EF2',
    primaryPressed: '#2F5BD9',
    accent: '#40D6F2',
    accentText: '#0E7490',
    accentSecondary: '#7C4DFF',
    accentSoft: 'rgba(14, 116, 144, 0.10)',
    chipActiveBackground: '#1F4778',
    chipActiveBorder: '#40D6F2',
    chipActiveText: '#E6FAFF',
    border: '#D1D9ED',
    borderSubtle: 'rgba(209, 217, 237, 0.75)',
    success: '#059669',
    warning: '#D97706',
    error: '#DC2626',
    tabBarBackground: '#FFFFFF',
    tabBarBorder: '#D1D9ED',
    tabBarActive: '#0E7490',
    tabBarInactive: '#4F6185',
    tabBarIndicator: '#0E7490',
    starColor: 'rgba(64, 110, 242, 0.35)',
    overlay: 'rgba(20, 31, 59, 0.45)',
  },
  spacing,
  radius,
  typography,
  dimensions,
  shadows: {
    card: {
      shadowColor: '#141F3B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
      elevation: 3,
    },
    featured: {
      shadowColor: '#141F3B',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.10,
      shadowRadius: 18,
      elevation: 5,
    },
  },
};
