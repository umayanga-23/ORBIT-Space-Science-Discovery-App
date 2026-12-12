import React from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

const DARK_NEBULA = require('../../../assets/backgrounds/dark-nebula.png');
const LIGHT_NEBULA = require('../../../assets/backgrounds/light-nebula.png');

interface StarDot {
  top: `${number}%`;
  left: `${number}%`;
  size: number;
}

const STAR_FIELD: StarDot[] = [
  { top: '10%', left: '82%', size: 3 },
  { top: '16%', left: '90%', size: 2 },
  { top: '19%', left: '11%', size: 2 },
  { top: '31%', left: '86%', size: 2 },
  { top: '39%', left: '6%', size: 2 },
  { top: '46%', left: '93%', size: 3 },
  { top: '56%', left: '12%', size: 2 },
  { top: '65%', left: '87%', size: 2 },
  { top: '78%', left: '7%', size: 2 },
];

interface NebulaBackgroundProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  showStars?: boolean;
}

export function NebulaBackground({
  children,
  style,
  showStars = true,
}: NebulaBackgroundProps) {
  const theme = useTheme();
  const source = theme.mode === 'dark' ? DARK_NEBULA : LIGHT_NEBULA;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }, style]}>
      <Image
        source={source}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        accessible={false}
      />
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: theme.colors.backgroundOverlay },
        ]}
      />
      {showStars ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {STAR_FIELD.map((star, index) => (
            <View
              key={index}
              style={{
                position: 'absolute',
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
                borderRadius: star.size / 2,
                backgroundColor: theme.colors.starColor,
              }}
            />
          ))}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
