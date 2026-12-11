import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { ApodDto, DiscoveryItem, NewsArticleDto, NewsListDto } from './types';
import { mapApod, mapNewsArticle } from './types';

const APOD_URL = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic/';

async function requestJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export const discoveryApi = createApi({
  reducerPath: 'discoveryApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://api.spaceflightnewsapi.net/v4/' }),
  tagTypes: ['News', 'Article', 'Apod'],
  endpoints: (builder) => ({
    getNews: builder.query<DiscoveryItem[], void>({
      query: () => 'articles/?limit=20',
      transformResponse: (response: NewsListDto) => response.results.map(mapNewsArticle),
      providesTags: ['News'],
    }),
    getArticle: builder.query<DiscoveryItem, string>({
      query: (id) => `articles/${encodeURIComponent(id)}/`,
      transformResponse: (response: NewsArticleDto) => mapNewsArticle(response),
      providesTags: (_result, _error, id) => [{ type: 'Article', id }],
    }),
    getApod: builder.query<DiscoveryItem, string>({
      async queryFn(date) {
        try {
          const params = new URLSearchParams({ date });
          const result = await requestJson<ApodDto>(`${APOD_URL}?${params.toString()}`);
          if (result.media_type !== 'image' && result.media_type !== 'video') {
            throw new Error('NASA returned an unsupported media type.');
          }
          return { data: mapApod(result) };
        } catch (error) {
          return { error: { status: 'CUSTOM_ERROR', error: error instanceof Error ? error.message : 'NASA APOD request failed.' } };
        }
      },
      providesTags: (_result, _error, date) => [{ type: 'Apod', id: date }],
    }),
  }),
});

export const { useGetNewsQuery, useGetArticleQuery, useGetApodQuery } = discoveryApi;
