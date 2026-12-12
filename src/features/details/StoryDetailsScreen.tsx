import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import {
  AnimatedFavoriteButton,
  AppText,
  ArticleImage,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenContainer,
} from '../../components';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { useGetArticleByIdQuery } from '../../services/api/spaceNewsApi';
import { useAppDispatch, useAppSelector } from '../../store';
import { useTheme } from '../../theme';
import { toArticleSummary } from '../../types/article';
import {
  cleanArticleSummary,
  formatPublishedDate,
  isSafeExternalUrl,
} from '../../utils/formatters';
import {
  selectIsFavourite,
  togglePersistedFavourite,
} from '../favourites/favouritesSlice';

interface StoryDetailsScreenProps {
  route: {
    params: {
      articleId: number;
    };
  };
  navigation: {
    goBack: () => void;
  };
}

export function StoryDetailsScreen({ route, navigation }: StoryDetailsScreenProps) {
  const { articleId } = route.params;
  const theme = useTheme();
  const { detailsHeroHeight } = useResponsiveLayout();
  const reduceMotion = useReducedMotion();
  const dispatch = useAppDispatch();

  const { data: article, isLoading, isError, error, refetch } =
    useGetArticleByIdQuery(articleId);

  const isFavourite = useAppSelector(selectIsFavourite(articleId));

  const isNotFound =
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as { status?: unknown }).status === 404;

  const handleToggleFavourite = () => {
    if (!article) return;
    dispatch(togglePersistedFavourite(toArticleSummary(article)));
  };

  const handleOpenOriginal = async () => {
    if (!article || !isSafeExternalUrl(article.url)) {
      Alert.alert('Unavailable Link', 'This story does not have a valid external link.');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(article.url);
      if (supported) {
        await Linking.openURL(article.url);
      } else {
        Alert.alert('Cannot Open Link', 'Your device cannot open this publisher URL.');
      }
    } catch {
      Alert.alert('Link Error', 'Unable to open the external article right now.');
    }
  };

  const renderTopBar = () => (
    <View style={styles.topBar}>
      <Pressable
        testID="details-back-button"
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.75 : 1 }]}
      >
        <Feather name="chevron-left" size={22} color={theme.colors.accentText} />
        <AppText variant="bodyMedium" tone="accent">
          Back
        </AppText>
      </Pressable>

      {article ? (
        <AnimatedFavoriteButton
          testID="details-header-fav-button"
          isFavourite={isFavourite}
          onToggle={handleToggleFavourite}
          itemTitle={article.title}
          variant="header"
        />
      ) : (
        <View style={styles.topBarSpacer} />
      )}
    </View>
  );

  if (isLoading) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        {renderTopBar()}
        <View style={styles.centeredState}>
          <LoadingState message="Fetching discovery details..." />
        </View>
      </ScreenContainer>
    );
  }

  if (isNotFound) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        {renderTopBar()}
        <View style={styles.centeredState}>
          <EmptyState
            icon="file-minus"
            title="Story not found"
            description="This discovery is no longer available or the article ID could not be found."
            actionLabel="Go back"
            onAction={() => navigation.goBack()}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isError || !article) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        {renderTopBar()}
        <View style={styles.centeredState}>
          <ErrorState
            title="Could not load story"
            description="Unable to retrieve this article right now. Please try again."
            onRetry={() => refetch()}
          />
        </View>
      </ScreenContainer>
    );
  }

  const authorNames = article.authors
    .map((author) => author.name)
    .filter(Boolean)
    .join(', ');

  return (
    <ScreenContainer scrollable edges={['top', 'bottom', 'left', 'right']}>
      {renderTopBar()}

      <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(220)}>
        <ArticleImage
          uri={article.image_url}
          style={[styles.heroImage, { height: detailsHeroHeight }]}
          fallbackSize="lg"
          accessibilityLabel={`Article illustration for ${article.title}`}
        />

        <View style={styles.metaHeader}>
          <AppText variant="eyebrow" tone="accent">
            {article.news_site}
            {article.launches.length > 0 ? `  •  ${article.launches.length} LAUNCH LINKED` : ''}
          </AppText>

          <AppText variant="display" accessibilityRole="header" style={styles.title}>
            {article.title}
          </AppText>

          <AppText variant="caption" tone="secondary">
            {formatPublishedDate(article.published_at)}
            {authorNames ? `  ·  By ${authorNames}` : ''}
          </AppText>
        </View>
      </Animated.View>

      <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

      <Card style={styles.summaryCard}>
        <AppText variant="body" style={styles.summaryText}>
          {cleanArticleSummary(article.summary)}
        </AppText>
      </Card>

      <View style={styles.actions}>
        <Button
          testID="details-save-favourite-button"
          label={isFavourite ? 'Saved to favourites' : 'Save to favourites'}
          icon="heart"
          variant={isFavourite ? 'secondary' : 'primary'}
          onPress={handleToggleFavourite}
        />

        {isSafeExternalUrl(article.url) ? (
          <Button
            testID="details-open-external-button"
            label={`Read full article on ${article.news_site}`}
            icon="external-link"
            variant="secondary"
            onPress={handleOpenOriginal}
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingRight: 12,
    gap: 4,
  },
  topBarSpacer: {
    width: 48,
  },
  heroImage: {
    width: '100%',
    height: 236,
    borderRadius: 20,
    marginTop: 4,
  },
  metaHeader: {
    marginTop: 20,
    gap: 8,
  },
  title: {
    fontSize: 25,
    lineHeight: 32,
  },
  divider: {
    height: 1,
    marginVertical: 18,
  },
  summaryCard: {
    padding: 16,
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 24,
  },
  actions: {
    marginTop: 22,
    gap: 12,
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
  },
});
