import React from 'react';
import { Feather } from '@expo/vector-icons';
import { AccessibilityInfo, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

interface AnimatedFavoriteButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
  itemTitle?: string;
  variant?: 'inline' | 'overlay' | 'header';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function AnimatedFavoriteButton({
  isFavourite,
  onToggle,
  itemTitle,
  variant = 'inline',
  style,
  testID,
}: AnimatedFavoriteButtonProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (!reduceMotion) {
      scale.set(
        withSequence(
          withSpring(1.26, { damping: 10, stiffness: 320 }),
          withSpring(1, { damping: 12, stiffness: 260 })
        )
      );
    }

    const announcement = isFavourite
      ? 'Removed from favourites'
      : 'Saved to favourites';
    AccessibilityInfo.announceForAccessibility(announcement);
    onToggle();
  };

  const label = itemTitle
    ? isFavourite
      ? `Remove ${itemTitle} from favourites`
      : `Save ${itemTitle} to favourites`
    : isFavourite
      ? 'Remove from favourites'
      : 'Save to favourites';

  const containerColors =
    variant === 'overlay'
      ? {
          backgroundColor: theme.colors.overlay,
          borderColor: isFavourite ? theme.colors.accent : 'transparent',
          borderWidth: isFavourite ? 1 : 0,
        }
      : variant === 'header'
        ? {
            backgroundColor: isFavourite ? theme.colors.accentSoft : theme.colors.surface,
            borderColor: isFavourite ? theme.colors.accent : theme.colors.border,
            borderWidth: 1,
          }
        : {
            backgroundColor: isFavourite ? theme.colors.accentSoft : 'transparent',
            borderColor: isFavourite ? theme.colors.accent : 'transparent',
            borderWidth: isFavourite ? 1 : 0,
          };

  const iconColor =
    variant === 'overlay'
      ? isFavourite
        ? theme.colors.accent
        : '#FFFFFF'
      : isFavourite
        ? theme.colors.accentText
        : variant === 'header'
          ? theme.colors.textPrimary
          : theme.colors.textSecondary;

  return (
    <Pressable
      testID={testID}
      onPress={(e) => {
        e?.stopPropagation?.();
        handlePress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Double tap to toggle favourite status"
      accessibilityState={{ selected: isFavourite }}
      style={({ pressed }) => [
        styles.button,
        variant === 'overlay' ? styles.round : styles.rounded,
        containerColors,
        { opacity: pressed ? 0.78 : 1 },
        style,
      ]}
    >
      <Animated.View style={animatedIconStyle}>
        <Feather name="heart" size={20} color={iconColor} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rounded: {
    borderRadius: 14,
  },
  round: {
    borderRadius: 24,
  },
});
