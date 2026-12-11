import { reducers, toggleFavourite } from '../src/store/slices';
import { mapApod, mapNewsArticle } from '../src/features/discovery/types';
import type { DiscoveryItem } from '../src/features/discovery/types';

const sampleNews = {
  id: 42,
  title: 'A lunar mission update',
  summary: 'A spacecraft is heading toward the Moon.',
  image_url: 'https://example.com/moon.jpg',
  news_site: 'Orbit Desk',
  published_at: '2026-12-10T09:00:00Z',
  url: 'https://example.com/story',
};

const sampleApod = {
  date: '2026-12-10',
  title: 'A quiet night sky',
  explanation: 'Stars above the horizon.',
  media_type: 'image' as const,
  url: 'https://example.com/apod.jpg',
  hdurl: 'https://example.com/apod-hd.jpg',
  copyright: 'Sky Observer',
};

describe('discovery item mapping', () => {
  test('maps a news API record to the app item shape', () => {
    expect(mapNewsArticle(sampleNews)).toEqual<DiscoveryItem>({
      id: '42', kind: 'news', title: 'A lunar mission update', summary: 'A spacecraft is heading toward the Moon.',
      imageUrl: 'https://example.com/moon.jpg', publishedAt: '2026-12-10T09:00:00Z', source: 'Orbit Desk', externalUrl: 'https://example.com/story',
    });
  });

  test('does not treat an APOD video link as an image', () => {
    const video = mapApod({ ...sampleApod, media_type: 'video', url: 'https://example.com/video' });
    expect(video.kind).toBe('apod');
    expect(video.imageUrl).toBeUndefined();
    expect(video.id).toBe('2026-12-10');
  });
});

describe('favourites state', () => {
  const reducer = reducers.favourites;
  const item = mapNewsArticle(sampleNews);

  test('adds an item and removes it when toggled again', () => {
    const added = reducer(undefined, toggleFavourite(item));
    expect(added.items).toEqual([item]);
    const removed = reducer(added, toggleFavourite(item));
    expect(removed.items).toEqual([]);
  });
});
