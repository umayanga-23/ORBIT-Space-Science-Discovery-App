import React, { useCallback, useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  ArticleCard,
  EmptyState,
  ErrorState,
  FeaturedArticleCard,
  LoadingState,
  OrbitHeader,
  ScreenContainer,
} from '../../components';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { API_CONFIG } from '../../services/api/baseConfig';
import { useGetArticlesQuery } from '../../services/api/spaceNewsApi';
import { useAppDispatch, useAppSelector } from '../../store';
import { useTheme } from '../../theme';
import { toArticleSummary, type Article } from '../../types/article';
import type { HomeStackParamList, MainTabParamList } from '../../types/navigation';
import { getGreetingPrefix } from '../../utils/formatters';
import { logoutUser } from '../auth/authSlice';
import {
  selectFavouriteItems,
  togglePersistedFavourite,
} from '../favourites/favouritesSlice';

type HomeNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, 'HomeFeed'>,
  BottomTabNavigationProp<MainTabParamList>
>;

interface HomeScreenProps {
  navigation: HomeNavigationProp;
}

function ListSeparator() {
  return <View style={styles.separator} />;
}

export function HomeScreen({ navigation }: HomeScreenProps) {
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector(selectFavouriteItems);

  const [offset, setOffset] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, isFetching, isError, refetch } = useGetArticlesQuery({
    limit: API_CONFIG.DEFAULT_PAGE_SIZE,
    offset,
  });

  const favouriteIdSet = useMemo(
    () => new Set(favouriteItems.map((item) => item.id)),
    [favouriteItems]
  );

  const articles = useMemo(() => data?.results ?? [], [data?.results]);
  const featuredArticle = articles[0] ?? null;
  const latestArticles = useMemo(() => articles.slice(1), [articles]);
  const hasMore = Boolean(data?.next);

  const handleOpenDetails = useCallback(
    (articleId: number) => {
      navigation.navigate('StoryDetails', { articleId });
    },
    [navigation]
  );

  const handleToggleFavourite = useCallback(
    (article: Article) => {
      dispatch(togglePersistedFavourite(toArticleSummary(article)));
    },
    [dispatch]
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (offset !== 0) {
        setOffset(0);
      } else {
        await refetch();
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [offset, refetch]);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || isFetching || isLoading) {
      return;
    }
    setOffset((prev) => prev + API_CONFIG.DEFAULT_PAGE_SIZE);
  }, [hasMore, isFetching, isLoading]);

  const handleLogout = useCallback(() => {
    dispatch(logoutUser());
  }, [dispatch]);

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <OrbitHeader
        rightSlot={
          <Pressable
            testID="header-logout-button"
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            style={({ pressed }) => [
              styles.logoutIconButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Feather name="log-out" size={20} color={theme.colors.textPrimary} />
          </Pressable>
        }
      />

      <View style={styles.greetingSection}>
        <AppText variant="h2">
          {getGreetingPrefix()}, {user?.firstName ?? 'explorer'}
        </AppText>
        <AppText variant="caption" tone="secondary" style={styles.subtitle}>
          A universe of discoveries awaits.
        </AppText>
      </View>

      <Pressable
        testID="home-search-trigger"
        onPress={() => navigation.navigate('SearchTab', { screen: 'SmartSearch' })}
        accessibilityRole="button"
        accessibilityLabel="Open Smart Search"
        style={({ pressed }) => [
          styles.searchTrigger,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <Feather name="search" size={18} color={theme.colors.accentText} />
        <AppText variant="body" tone="secondary">
          Search space stories...
        </AppText>
      </Pressable>

      {featuredArticle ? (
        <View style={styles.section}>
          <AppText
            variant="eyebrow"
            tone="secondary"
            accessibilityRole="header"
            style={styles.sectionHeading}
          >
            FEATURED STORY
          </AppText>
          <FeaturedArticleCard
            article={toArticleSummary(featuredArticle)}
            isFavourite={favouriteIdSet.has(featuredArticle.id)}
            onPress={() => handleOpenDetails(featuredArticle.id)}
            onToggleFavourite={() => handleToggleFavourite(featuredArticle)}
          />
        </View>
      ) : null}

      {latestArticles.length > 0 ? (
        <AppText
          variant="eyebrow"
          tone="secondary"
          accessibilityRole="header"
          style={styles.latestHeading}
        >
          LATEST DISCOVERIES
        </AppText>
      ) : null}
    </View>
  );

  const renderFooter = () => {
    if (!isFetching || isRefreshing || articles.length === 0) {
      return <View style={styles.footerSpacer} />;
    }
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.colors.accentText} />
        <AppText variant="caption" tone="secondary">
          Loading more discoveries...
        </AppText>
      </View>
    );
  };

  if (isLoading && articles.length === 0) {
    return (
      <ScreenContainer>
        <OrbitHeader />
        <View style={styles.centeredState}>
          <LoadingState message="Loading space discoveries..." />
        </View>
      </ScreenContainer>
    );
  }

  if (isError && articles.length === 0) {
    return (
      <ScreenContainer>
        <OrbitHeader />
        <View style={styles.centeredState}>
          <ErrorState
            title="Could not load discoveries"
            description="Unable to reach Spaceflight News right now. Check your connection and try again."
            onRetry={() => refetch()}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padded={false}>
      <FlatList
        testID="home-articles-list"
        data={latestArticles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ArticleCard
            testID={`home-article-${item.id}`}
            article={toArticleSummary(item)}
            isFavourite={favouriteIdSet.has(item.id)}
            onPress={() => handleOpenDetails(item.id)}
            onToggleFavourite={() => handleToggleFavourite(item)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          !featuredArticle ? (
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="compass"
                title="No discoveries available"
                description="Pull down to refresh and fetch the latest space science stories."
                actionLabel="Refresh feed"
                onAction={() => refetch()}
              />
            </View>
          ) : undefined
        }
        ListFooterComponent={renderFooter}
        ItemSeparatorComponent={ListSeparator}
        contentContainerStyle={[styles.listContent, { paddingHorizontal: horizontalPadding }]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.accentText}
            colors={[theme.colors.primary]}
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerBlock: {
    marginBottom: 12,
  },
  logoutIconButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingSection: {
    marginTop: 8,
    marginBottom: 14,
  },
  subtitle: {
    marginTop: 4,
  },
  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  section: {
    marginTop: 20,
  },
  sectionHeading: {
    marginBottom: 10,
  },
  latestHeading: {
    marginTop: 24,
    marginBottom: 4,
  },
  separator: {
    height: 12,
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyWrap: {
    marginTop: 24,
  },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 20,
  },
  footerSpacer: {
    height: 16,
  },
});
