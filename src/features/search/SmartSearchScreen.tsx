import React, { useMemo, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  ArticleCard,
  EmptyState,
  ErrorState,
  FilterChip,
  LoadingState,
  OrbitHeader,
  ScreenContainer,
  TextInputField,
} from '../../components';
import { useDebounce } from '../../hooks/useDebounce';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { useSearchArticlesQuery } from '../../services/api/spaceNewsApi';
import { useAppDispatch, useAppSelector } from '../../store';
import { toArticleSummary } from '../../types/article';
import type { SearchStackParamList } from '../../types/navigation';
import {
  ARTICLE_CATEGORIES,
  matchesArticleCategory,
  type ArticleCategoryId,
} from '../../utils/categories';
import {
  selectFavouriteItems,
  togglePersistedFavourite,
} from '../favourites/favouritesSlice';

type Props = NativeStackScreenProps<SearchStackParamList, 'SmartSearch'>;

function ListSeparator() {
  return <View style={styles.separator} />;
}

export function SmartSearchScreen({ navigation }: Props) {
  const { horizontalPadding } = useResponsiveLayout();
  const dispatch = useAppDispatch();
  const favouriteItems = useAppSelector(selectFavouriteItems);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategoryId>('all');

  const debouncedQuery = useDebounce(query.trim(), 400);

  // Use currentData (not data) so stale results from a previous query are never shown as current.
  const { currentData, isLoading, isFetching, isError, refetch } = useSearchArticlesQuery({
    search: debouncedQuery,
    limit: 30,
  });

  const isTypingOrFetching = query.trim() !== debouncedQuery || isFetching || isLoading;

  const favouriteIdSet = useMemo(
    () => new Set(favouriteItems.map((item) => item.id)),
    [favouriteItems]
  );

  const fetchedResults = useMemo(() => currentData?.results ?? [], [currentData]);

  const filteredResults = useMemo(
    () => fetchedResults.filter((article) => matchesArticleCategory(article, selectedCategory)),
    [fetchedResults, selectedCategory]
  );

  const selectedCategoryLabel =
    ARTICLE_CATEGORIES.find((cat) => cat.id === selectedCategory)?.label ?? 'All Stories';

  const totalServerCount = currentData?.count ?? 0;

  const resultsCountLabel = useMemo(() => {
    if (selectedCategory === 'all') {
      if (filteredResults.length > 0 && totalServerCount > filteredResults.length) {
        return `Showing ${filteredResults.length.toLocaleString('en-US')} of ${totalServerCount.toLocaleString('en-US')} stories`;
      }
      return `${filteredResults.length.toLocaleString('en-US')} ${
        filteredResults.length === 1 ? 'story' : 'stories'
      } found`;
    }

    return `${filteredResults.length.toLocaleString('en-US')} ${
      filteredResults.length === 1 ? 'story' : 'stories'
    } · Filtered locally by ${selectedCategoryLabel} (from ${fetchedResults.length.toLocaleString('en-US')} loaded)`;
  }, [fetchedResults.length, filteredResults.length, selectedCategory, selectedCategoryLabel, totalServerCount]);

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
  };

  return (
    <ScreenContainer padded={false}>
      <View style={[styles.topSection, { paddingHorizontal: horizontalPadding }]}>
        <OrbitHeader />

        <AppText variant="h1" accessibilityRole="header" style={styles.title}>
          Smart Search
        </AppText>
        <AppText variant="caption" tone="secondary" style={styles.subtitle}>
          Search spaceflight &amp; science discoveries across Spaceflight News.
        </AppText>

        <TextInputField
          testID="smart-search-input"
          leftIcon="search"
          placeholder="Search Mars, Webb, Starship, Artemis..."
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          autoCorrect={false}
          rightIcon={query.length > 0 ? 'x' : undefined}
          onRightIconPress={() => setQuery('')}
          rightIconLabel="Clear search"
          containerStyle={styles.searchInput}
        />

        <AppText variant="eyebrow" tone="secondary" style={styles.filterHeading}>
          CATEGORIES
        </AppText>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {ARTICLE_CATEGORIES.map((category) => (
            <FilterChip
              key={category.id}
              testID={`category-chip-${category.id}`}
              label={category.label}
              selected={selectedCategory === category.id}
              onPress={() => setSelectedCategory(category.id)}
            />
          ))}
        </ScrollView>

        {!isTypingOrFetching && !isError ? (
          <View style={styles.resultsMeta}>
            <AppText
              variant="caption"
              tone="secondary"
              accessibilityLiveRegion="polite"
              testID="search-results-count"
            >
              {resultsCountLabel}
            </AppText>
          </View>
        ) : null}
      </View>

      {isTypingOrFetching ? (
        <View style={styles.stateWrap}>
          <LoadingState
            message={
              query.trim().length > 0
                ? `Searching for "${query.trim()}"...`
                : 'Loading latest discoveries...'
            }
          />
        </View>
      ) : isError ? (
        <View style={styles.stateWrap}>
          <ErrorState
            title="Search unavailable"
            description="Could not query Spaceflight News right now. Check your connection and retry."
            onRetry={() => refetch()}
          />
        </View>
      ) : (
        <FlatList
          testID="smart-search-results-list"
          data={filteredResults}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ArticleCard
              testID={`search-article-${item.id}`}
              article={toArticleSummary(item)}
              isFavourite={favouriteIdSet.has(item.id)}
              onPress={() => navigation.navigate('StoryDetails', { articleId: item.id })}
              onToggleFavourite={() =>
                dispatch(togglePersistedFavourite(toArticleSummary(item)))
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <EmptyState
                icon="search"
                title="No matching stories"
                description={
                  selectedCategory !== 'all'
                    ? `No stories matched "${debouncedQuery || 'latest news'}" in ${selectedCategoryLabel}. Try another keyword or switch to All Stories.`
                    : `No stories found for "${debouncedQuery}". Try a broader space or science keyword.`
                }
                actionLabel="Clear search & filters"
                onAction={handleResetFilters}
              />
            </View>
          }
          ItemSeparatorComponent={ListSeparator}
          contentContainerStyle={[styles.listContent, { paddingHorizontal: horizontalPadding }]}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topSection: {
    paddingHorizontal: 24,
  },
  title: {
    marginTop: 8,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 14,
  },
  searchInput: {
    marginBottom: 14,
  },
  filterHeading: {
    marginBottom: 8,
  },
  chipScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  resultsMeta: {
    marginTop: 12,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    flexGrow: 1,
  },
  separator: {
    height: 12,
  },
  stateWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyWrap: {
    marginTop: 16,
  },
});
