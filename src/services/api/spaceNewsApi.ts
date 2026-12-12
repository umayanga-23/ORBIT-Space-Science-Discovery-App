import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_CONFIG } from './baseConfig';
import type { Article, PaginatedArticlesResponse } from '../../types/article';

export interface GetArticlesParams {
  limit?: number;
  offset?: number;
  ordering?: string;
}

export interface SearchArticlesParams {
  search: string;
  limit?: number;
  offset?: number;
}

export const spaceNewsApi = createApi({
  reducerPath: 'spaceNewsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_CONFIG.SPACEFLIGHT_NEWS_BASE_URL,
  }),
  tagTypes: ['Articles', 'Article'],
  endpoints: (builder) => ({
    getArticles: builder.query<PaginatedArticlesResponse, GetArticlesParams | void>({
      query: (params) => ({
        url: 'articles/',
        params: {
          limit: params?.limit ?? API_CONFIG.DEFAULT_PAGE_SIZE,
          offset: params?.offset ?? 0,
          ordering: params?.ordering ?? '-published_at',
        },
      }),
      serializeQueryArgs: ({ endpointName }) => endpointName,
      merge: (currentCache, incoming, { arg }) => {
        const offset = arg?.offset ?? 0;
        if (offset === 0) {
          currentCache.count = incoming.count;
          currentCache.next = incoming.next;
          currentCache.previous = incoming.previous;
          currentCache.results = incoming.results;
          return;
        }

        const existingIds = new Set(currentCache.results.map((item) => item.id));
        const uniqueIncoming = incoming.results.filter((item) => !existingIds.has(item.id));
        currentCache.count = incoming.count;
        currentCache.next = incoming.next;
        currentCache.previous = incoming.previous;
        currentCache.results.push(...uniqueIncoming);
      },
      forceRefetch({ currentArg, previousArg }) {
        return (currentArg?.offset ?? 0) !== (previousArg?.offset ?? 0);
      },
      providesTags: ['Articles'],
    }),
    searchArticles: builder.query<PaginatedArticlesResponse, SearchArticlesParams>({
      query: ({ search, limit = 30, offset = 0 }) => {
        const params: Record<string, string | number> = {
          limit,
          offset,
          ordering: '-published_at',
        };
        const trimmed = search.trim();
        if (trimmed.length > 0) {
          params.search = trimmed;
        }
        return {
          url: 'articles/',
          params,
        };
      },
    }),
    getArticleById: builder.query<Article, number>({
      query: (articleId) => `articles/${articleId}/`,
      providesTags: (_result, _error, articleId) => [{ type: 'Article', id: articleId }],
    }),
  }),
});

export const {
  useGetArticlesQuery,
  useSearchArticlesQuery,
  useGetArticleByIdQuery,
} = spaceNewsApi;
