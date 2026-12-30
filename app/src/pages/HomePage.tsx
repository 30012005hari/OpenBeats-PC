import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Shelves, TrackShelf } from '@/components/music/ShelfView';
import { LoadError, LoadMoreError, NeedsExtension } from '@/components/music/States';
import { fetchSearch } from '@/data/music/api';
import { useHome, useLibrary, useYouTubeReady } from '@/data/music/queries';
import type { MusicItem, Shelf, Track } from '@/data/music/types';
import { HomeSkeleton } from '@/skeletons/PageSkeletons';
import { ShelfSkeleton } from '@/skeletons/ShelfSkeleton';
import { discoveryQueries, matchesHomePreferences, MUSIC_LANGUAGES, useOpenBeatsPrefs } from '@/state/openBeatsPrefs';

const RECENT_TITLE = 'Recently Played';
const RECENT_LIMIT = 20;
const RECENT_SOURCE = { title: RECENT_TITLE, type: 'home' as const };

function itemSearchText(item: MusicItem): string {
  switch (item.kind) {
    case 'track':
      return `${item.title} ${item.artist} ${item.album ?? ''}`;
    case 'album':
      return `${item.title} ${item.artist}`;
    case 'playlist':
      return `${item.title} ${item.author}`;
    case 'artist':
      return item.name;
  }
}

/**
 * The account's listening history, newest first, one row per song
 * (YtMusicRepository.recentlyPlayed): the first 20, signed in only.
 */
function useRecentlyPlayed(): Track[] {
  const history = useLibrary('recent');
  const first = history.data?.pages[0]?.data.tracks ?? [];
  const seen = new Set<string>();
  return first.filter((t) => !seen.has(t.videoId) && seen.add(t.videoId)).slice(0, RECENT_LIMIT);
}

/** Personalized Home shelf based on OpenBeats preferred languages & genres. */
function useForYouShelf(enabled: boolean): { title: string; tracks: Track[] } {
  const preferredLanguages = useOpenBeatsPrefs((s) => s.preferredLanguages);
  const preferredGenres = useOpenBeatsPrefs((s) => s.preferredGenres);
  const queries = useMemo(() => discoveryQueries(preferredLanguages, preferredGenres), [preferredLanguages, preferredGenres]);
  const orderedLangs = useMemo(
    () => MUSIC_LANGUAGES.filter((l) => preferredLanguages.includes(l)),
    [preferredLanguages],
  );
  const title = orderedLangs.length > 0 ? `For You · ${orderedLangs.slice(0, 2).join(', ')}` : 'Picked for your taste';

  const result = useQuery({
    queryKey: ['openbeats', 'for-you', preferredLanguages.join('|'), preferredGenres.join('|')],
    enabled: enabled && queries.length > 0,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const seen = new Set<string>();
      const out: Track[] = [];
      for (const q of queries.slice(0, 3)) {
        try {
          const res = await fetchSearch(q);
          for (const item of res.songs) {
            if (item.kind !== 'track' || seen.has(item.videoId)) continue;
            if (!matchesHomePreferences(itemSearchText(item), preferredLanguages, preferredGenres)) continue;
            seen.add(item.videoId);
            out.push(item);
            if (out.length >= 20) return out;
          }
        } catch {
          // Skip a single failing query without blanking the shelf.
        }
      }
      return out;
    },
  });

  return { title, tracks: result.data ?? [] };
}

/** YouTube Music's home feed, as Apple's Home: shelf after shelf, more as you scroll. */
export default function HomePage() {
  const { missing } = useYouTubeReady();
  const home = useHome();
  const recent = useRecentlyPlayed();
  const preferredLanguages = useOpenBeatsPrefs((s) => s.preferredLanguages);
  const preferredGenres = useOpenBeatsPrefs((s) => s.preferredGenres);
  const forYou = useForYouShelf(!missing && (preferredLanguages.length > 0 || preferredGenres.length > 0));
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !home.hasNextPage || home.isFetchNextPageError) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !home.isFetchingNextPage) void home.fetchNextPage();
      },
      { root: document.getElementById('scrollable-page'), rootMargin: '600px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [home.hasNextPage, home.isFetchingNextPage, home.isFetchNextPageError, home.fetchNextPage]);

  if (missing) {
    return (
      <>
        <PageHeader title="Home" />
        <NeedsExtension />
      </>
    );
  }
  if (home.isError && !home.data) {
    return (
      <>
        <PageHeader title="Home" />
        <LoadError error={home.error} onRetry={() => void home.refetch()} />
      </>
    );
  }
  if (!home.data) return <HomeSkeleton />;

  // Filter Home shelves/items away from unselected regional languages (Search stays unrestricted).
  const rawShelves = home.data.pages
    .flatMap((page) => page.data)
    .filter((shelf) => !(recent.length > 0 && shelf.title.trim().toLowerCase() === RECENT_TITLE.toLowerCase()));

  const shelves: Shelf[] =
    preferredLanguages.length === 0
      ? rawShelves
      : rawShelves
          .filter((shelf) => matchesHomePreferences(shelf.title, preferredLanguages, preferredGenres))
          .map((shelf) => ({
            ...shelf,
            items: shelf.items.filter((item) => matchesHomePreferences(itemSearchText(item), preferredLanguages, preferredGenres)),
          }))
          .filter((shelf) => shelf.items.length > 0);

  return (
    <>
      <PageHeader title="Home" />
      {forYou.tracks.length > 0 && (
        <TrackShelf title={forYou.title} tracks={forYou.tracks} source={{ title: forYou.title, type: 'home' }} />
      )}
      {recent.length > 0 && <TrackShelf title={RECENT_TITLE} to="/library/recent" tracks={recent} source={RECENT_SOURCE} />}
      <Shelves shelves={shelves} />
      <div ref={sentinel} />
      {home.isFetchingNextPage && <ShelfSkeleton kind="square" />}
      {home.isFetchNextPageError && <LoadMoreError onRetry={() => void home.fetchNextPage()} />}
    </>
  );
}
