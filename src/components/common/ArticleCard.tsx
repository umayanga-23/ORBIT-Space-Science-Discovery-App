import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { ArticleSummary } from '../../types/article';
import { cleanArticleSummary, formatPublishedDate } from '../../utils/formatters';
import { AnimatedFavoriteButton } from './AnimatedFavoriteButton';
import { AppText } from './AppText';
import { ArticleImage } from './ArticleImage';
import { Card } from './Card';

interface ArticleCardProps {
  article: ArticleSummary;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  testID?: string;
}

function ArticleCardComponent({
  article,
  isFavourite,
  onPress,
  onToggleFavourite,
  testID,
}: ArticleCardProps) {
  return (
    <Card
      testID={testID}
      onPress={onPress}
      accessibilityLabel={`Read story: ${article.title}`}
      style={styles.card}
    >
      <View style={styles.row}>
        <ArticleImage
          uri={article.image_url}
          style={styles.thumbnail}
          fallbackSize="sm"
        />

        <View style={styles.content}>
          <View style={styles.metaRow}>
            <AppText
              variant="eyebrow"
              tone="accent"
              numberOfLines={1}
              style={styles.source}
            >
              {article.news_site}
            </AppText>
            <AppText variant="caption" tone="muted" style={styles.date}>
              {formatPublishedDate(article.published_at)}
            </AppText>
          </View>

          <AppText variant="h3" numberOfLines={2} style={styles.title}>
            {article.title}
          </AppText>

          <AppText variant="caption" tone="secondary" numberOfLines={2}>
            {cleanArticleSummary(article.summary)}
          </AppText>
        </View>

        <AnimatedFavoriteButton
          testID={testID ? `${testID}-fav` : undefined}
          isFavourite={isFavourite}
          onToggle={onToggleFavourite}
          itemTitle={article.title}
          variant="inline"
          style={styles.favButtonOffset}
        />
      </View>
    </Card>
  );
}

export const ArticleCard = React.memo(ArticleCardComponent);

const styles = StyleSheet.create({
  card: {
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  thumbnail: {
    width: 84,
    height: 84,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  source: {
    flexShrink: 1,
  },
  date: {
    fontSize: 11,
  },
  title: {
    fontSize: 14,
    lineHeight: 19,
  },
  favButtonOffset: {
    marginTop: -6,
    marginRight: -6,
  },
});
