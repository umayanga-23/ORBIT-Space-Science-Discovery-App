import type { Article } from '../types/article';

export type ArticleCategoryId =
  | 'all'
  | 'launches'
  | 'mars_planets'
  | 'deep_space'
  | 'iss_astronauts'
  | 'space_tech';

export interface ArticleCategory {
  id: ArticleCategoryId;
  label: string;
  patterns: readonly RegExp[];
}

export const ARTICLE_CATEGORIES: readonly ArticleCategory[] = [
  { id: 'all', label: 'All Stories', patterns: [] },
  {
    id: 'launches',
    label: 'Launches',
    patterns: [
      /\blaunch(?:es|ed|ing)?\b/i,
      /\brockets?\b/i,
      /\bfalcon\b/i,
      /\bstarship\b/i,
      /\bariane\d*\b/i,
      /\bvulcan\b/i,
      /\bboosters?\b/i,
      /\bliftoff\b/i,
      /\bpayloads?\b/i,
      /\borbital\b/i,
      /\bspacex\b/i,
      /\bula\b/i,
      /\brocket lab\b/i,
    ],
  },
  {
    id: 'mars_planets',
    label: 'Mars & Planets',
    patterns: [
      /\bmars\b/i,
      /\bmartian\b/i,
      /\bmoon\b/i,
      /\blunar\b/i,
      /\bartemis\b/i,
      /\bjupiter\b/i,
      /\bsaturn\b/i,
      /\bvenus\b/i,
      /\bmercury\b/i,
      /\beuropa\b/i,
      /\btitan\b/i,
      /\bplanets?\b/i,
      /\bplanetary\b/i,
      /\brovers?\b/i,
      /\basteroids?\b/i,
      /\bcomets?\b/i,
    ],
  },
  {
    id: 'deep_space',
    label: 'Deep Space',
    patterns: [
      /\bgalax(?:y|ies)\b/i,
      /\bnebula(?:e|s)?\b/i,
      /\bblack holes?\b/i,
      /\bexoplanets?\b/i,
      /\bjames webb\b/i,
      /\bwebb\b/i,
      /\bjwst\b/i,
      /\bhubble\b/i,
      /\btelescopes?\b/i,
      /\bcosmos\b/i,
      /\buniverse\b/i,
      /\bsupernova(?:e|s)?\b/i,
      /\bstars?\b/i,
      /\bastronomy\b/i,
      /\bdark matter\b/i,
    ],
  },
  {
    id: 'iss_astronauts',
    label: 'ISS & Astronauts',
    patterns: [
      /\biss\b/i,
      /\binternational space station\b/i,
      /\bspace stations?\b/i,
      /\bastronauts?\b/i,
      /\bcosmonauts?\b/i,
      /\bcrew(?:ed)?\b/i,
      /\bspacewalks?\b/i,
      /\btiangong\b/i,
      /\bdragon\b/i,
      /\bstarliner\b/i,
      /\bsoyuz\b/i,
      /\bhuman spaceflight\b/i,
    ],
  },
  {
    id: 'space_tech',
    label: 'Space Technology',
    patterns: [
      /\bsatellites?\b/i,
      /\bpropulsion\b/i,
      /\bsolar\b/i,
      /\bai\b/i,
      /\bartificial intelligence\b/i,
      /\brobotics?\b/i,
      /\bcommunications?\b/i,
      /\bstarlink\b/i,
      /\breusable\b/i,
      /\bengines?\b/i,
      /\bthrusters?\b/i,
      /\bspacecraft\b/i,
      /\btechnolog(?:y|ies)\b/i,
      /\binstruments?\b/i,
    ],
  },
] as const;

/**
 * Transparent client-side category filter.
 * Spaceflight News API v4 does not expose native topic category IDs;
 * this filters fetched articles using launch metadata and whole-word / phrase regexes
 * to prevent substring false positives (e.g. "mission" -> "iss", "said" -> "ai", "Starship" -> "star").
 */
export function matchesArticleCategory(
  article: Pick<Article, 'title' | 'summary' | 'news_site' | 'launches'>,
  categoryId: ArticleCategoryId
): boolean {
  if (categoryId === 'all') {
    return true;
  }

  if (categoryId === 'launches' && article.launches.length > 0) {
    return true;
  }

  const category = ARTICLE_CATEGORIES.find((item) => item.id === categoryId);
  if (!category) {
    return true;
  }

  const haystack = `${article.title} ${article.summary} ${article.news_site}`;
  return category.patterns.some((pattern) => pattern.test(haystack));
}
