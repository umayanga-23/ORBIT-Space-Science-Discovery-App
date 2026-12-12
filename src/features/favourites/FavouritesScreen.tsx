import React from 'react';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  AppText,
  ArticleCard,
  EmptyState,
  OrbitHeader,
  ScreenContainer,
} from '../../components';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { useAppDispatch, useAppSelector } from '../../store';
import type { FavouritesStackParamList, MainTabParamList } from '../../types/navigation';
import {
  selectFavouriteItems,
  togglePersistedFavourite,
} from './favouritesSlice';

type FavouritesNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<FavouritesStackParamList, 'FavouritesList'>,
  BottomTabNavigationProp<MainTabParamList>
>;

interface FavouritesScreenProps {
  navigation: FavouritesNavigationProp;
}

function ListSeparator() {
  return <View style={styles.separator} />;
}

export function FavouritesScreen({ navigation }: FavouritesScreenProps) {
  const { horizontalPadding } = useResponsiveLayout();
  const dispatch = useAppDispatch();
  const favouriteItems = useAppSelector(selectFavouriteItems);

  const countLabel =
    favouriteItems.length === 1
      ? '1 saved discovery'
      : `${favouriteItems.length} saved discoveries`;

  return (
    <ScreenContainer padded={false}>
      <FlatList
        testID="favourites-list"
        data={favouriteItems}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ArticleCard
            testID={`favourite-article-${item.id}`}
            article={item}
            isFavourite
            onPress={() => navigation.navigate('StoryDetails', { articleId: item.id })}
            onToggleFavourite={() => dispatch(togglePersistedFavourite(item))}
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <OrbitHeader />
            <AppText variant="h1" accessibilityRole="header" style={styles.title}>
              Favourites
            </AppText>
            <AppText variant="caption" tone="secondary">
              {countLabel}
            </AppText>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              icon="heart"
              title="No saved stories yet"
              description="Tap the heart icon on any discovery in Home or Search to save it here for quick reading."
              actionLabel="Explore stories"
              onAction={() => navigation.navigate('HomeTab', { screen: 'HomeFeed' })}
            />
          </View>
        }
        ItemSeparatorComponent={ListSeparator}
        contentContainerStyle={[styles.listContent, { paddingHorizontal: horizontalPadding }]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    flexGrow: 1,
  },
  header: {
    marginBottom: 18,
  },
  title: {
    marginTop: 8,
    marginBottom: 4,
  },
  separator: {
    height: 12,
  },
  emptyWrap: {
    marginTop: 28,
  },
});
