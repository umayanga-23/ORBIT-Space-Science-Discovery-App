import React from 'react';
import { Feather } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

const TAB_ICON_MAP: Record<string, keyof typeof Feather.glyphMap> = {
  HomeTab: 'home',
  FavouritesTab: 'heart',
  SearchTab: 'search',
};

const TAB_LABEL_MAP: Record<string, string> = {
  HomeTab: 'Home',
  FavouritesTab: 'Saved',
  SearchTab: 'Search',
};

export function OrbitTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.tabBarBackground,
          borderTopColor: theme.colors.tabBarBorder,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const { options } = descriptors[route.key];
        const label =
          TAB_LABEL_MAP[route.name] ??
          (typeof options.title === 'string' ? options.title : route.name);
        const iconName = TAB_ICON_MAP[route.name] ?? 'circle';
        const color = isFocused ? theme.colors.tabBarActive : theme.colors.tabBarInactive;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            style={styles.tabItem}
          >
            <View
              style={[
                styles.indicator,
                {
                  backgroundColor: isFocused ? theme.colors.tabBarIndicator : 'transparent',
                },
              ]}
            />
            <Feather name={iconName} size={22} color={color} />
            <Text style={[styles.label, { color }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    minHeight: 72,
    paddingTop: 4,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  indicator: {
    width: 36,
    height: 3,
    borderRadius: 2,
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
});
