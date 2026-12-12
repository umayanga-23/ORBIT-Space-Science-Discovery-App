import { useWindowDimensions } from 'react-native';

export interface ResponsiveLayout {
  width: number;
  isCompactPhone: boolean;
  isTablet: boolean;
  horizontalPadding: number;
  maxContentWidth: number | undefined;
  featuredHeroHeight: number;
  detailsHeroHeight: number;
}

export function useResponsiveLayout(): ResponsiveLayout {
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 360;
  const isTablet = width >= 768;

  return {
    width,
    isCompactPhone,
    isTablet,
    horizontalPadding: isCompactPhone ? 16 : 24,
    maxContentWidth: isTablet ? 680 : undefined,
    featuredHeroHeight: isTablet ? 240 : 176,
    detailsHeroHeight: isTablet ? 300 : 236,
  };
}
