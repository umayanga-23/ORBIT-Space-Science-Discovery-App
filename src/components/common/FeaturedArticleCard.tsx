import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { useTheme } from '../../theme';
import type { ArticleSummary } from '../../types/article';
import { formatPublishedDate } from '../../utils/formatters';
import { AnimatedFavoriteButton } from './AnimatedFavoriteButton';
import { AppText } from './AppText';
import { ArticleImage } from './ArticleImage';
import { Card } from './Card';

interface FeaturedArticleCardProps {
  article: ArticleSummary;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
}

function FeaturedArticleCardComponent({
  article,
  isFavourite,
  onPress,
  onToggleFavourite,
}: FeaturedArticleCardProps) {
  const theme = useTheme();
  const { featuredHeroHeight } = useResponsiveLayout();
  const reduceMotion = useReducedMotion();

  return (
    <Animated.View entering={reduceMotion ? undefined : FadeInDown.duration(260)}>
      <Card
        testID="featured-article-card"
        variant="featured"
        onPress={onPress}
        accessibilityLabel={`Read featured story: ${article.title}`}
        style={styles.card}
      >
        <View style={[styles.heroWrap, { height: featuredHeroHeight }]}>
          <ArticleImage
            uri={article.image_url}
            style={styles.heroImage}
            fallbackSize="lg"
          />
          <AnimatedFavoriteButton
            testID="featured-article-fav"
            isFavourite={isFavourite}
            onToggle={onToggleFavourite}
            itemTitle={article.title}
            variant="overlay"
            style={styles.favBadge}
          />
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <AppText variant="eyebrow" tone="accent" numberOfLines={1} style={styles.site}>
              {article.news_site}
            </AppText>
            <AppText variant="caption" tone="secondary">
              {formatPublishedDate(article.published_at)}
            </AppText>
          </View>

          <AppText variant="h1" numberOfLines={3} style={styles.title}>
            {article.title}
          </AppText>

          <View style={styles.ctaRow}>
            <AppText variant="eyebrow" tone="accent">
              READ THE STORY
            </AppText>
            <Feather name="arrow-right" size={14} color={theme.colors.accentText} />
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

export const FeaturedArticleCard = React.memo(FeaturedArticleCardComponent);

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  heroWrap: {
    position: 'relative',
    width: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  favBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  body: {
    padding: 16,
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  site: {
    flexShrink: 1,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
});
