export interface ArticleAuthorSocials {
  x: string | null;
  youtube: string | null;
  instagram: string | null;
  linkedin: string | null;
  mastodon: string | null;
  bluesky: string | null;
}

export interface ArticleAuthor {
  name: string;
  socials: ArticleAuthorSocials | null;
}

export interface ArticleLaunchRef {
  launch_id: string;
  provider: string;
}

export interface ArticleEventRef {
  event_id: number;
  provider: string;
}

export interface Article {
  id: number;
  title: string;
  authors: ArticleAuthor[];
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at: string;
  featured: boolean;
  launches: ArticleLaunchRef[];
  events: ArticleEventRef[];
}

export interface PaginatedArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
}

export interface ArticleSummary {
  id: number;
  title: string;
  summary: string;
  image_url: string;
  news_site: string;
  published_at: string;
  url: string;
}

export function toArticleSummary(article: Article): ArticleSummary {
  return {
    id: article.id,
    title: article.title,
    summary: article.summary,
    image_url: article.image_url,
    news_site: article.news_site,
    published_at: article.published_at,
    url: article.url,
  };
}
