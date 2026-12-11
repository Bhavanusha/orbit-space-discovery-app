export type DiscoveryKind = 'news' | 'apod';

export type DiscoveryItem = {
  id: string;
  kind: DiscoveryKind;
  title: string;
  summary: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
  externalUrl?: string;
};

export type NewsArticleDto = {
  id: number;
  title: string;
  summary: string;
  image_url: string;
  news_site: string;
  published_at: string;
  url: string;
};

export type NewsListDto = { results: NewsArticleDto[]; next: string | null };

export type ApodDto = {
  date: string;
  title: string;
  explanation: string;
  media_type: 'image' | 'video';
  url: string;
  hdurl?: string;
  copyright?: string;
  permalink?: string;
};

export function mapNewsArticle(article: NewsArticleDto): DiscoveryItem {
  return {
    id: String(article.id),
    kind: 'news',
    title: article.title,
    summary: article.summary,
    imageUrl: article.image_url || undefined,
    publishedAt: article.published_at,
    source: article.news_site,
    externalUrl: article.url,
  };
}

export function mapApod(apod: ApodDto): DiscoveryItem {
  return {
    id: apod.date,
    kind: 'apod',
    title: apod.title,
    summary: apod.explanation,
    imageUrl: apod.media_type === 'image' ? apod.hdurl || apod.url : undefined,
    publishedAt: apod.date,
    source: apod.copyright ? `NASA APOD · ${apod.copyright}` : 'NASA Astronomy Picture of the Day',
    externalUrl: apod.permalink || apod.url,
  };
}
