import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';
import { playList } from '@/components/music/play';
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
  const artistNames = item.artists.map((a) => a.name).join(' ');
  return `${item.title} ${item.subtitle} ${artistNames} ${item.album?.name ?? ''}`;
}

function musicItemToTrack(item: MusicItem): Track {
  return {
    videoId: item.id,
    title: item.title,
    artists: item.artists,
    album: item.album,
    durationSec: item.durationSec,
    explicit: item.explicit,
    thumbnail: item.thumbnail,
    index: null,
    plays: null,
  };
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
            if (item.kind !== 'song' || !item.id || seen.has(item.id)) continue;
            if (!matchesHomePreferences(itemSearchText(item), preferredLanguages, preferredGenres)) continue;
            seen.add(item.id);
            out.push(musicItemToTrack(item));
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
  const homeSpeedDial = useOpenBeatsPrefs((s) => s.homeSpeedDial);
  const hideRecents = useOpenBeatsPrefs((s) => s.hideRecents);
  const hideHomeVideos = useOpenBeatsPrefs((s) => s.hideHomeVideos);
  const hideTopPicks = useOpenBeatsPrefs((s) => s.hideTopPicks);
  const hideHomeMoods = useOpenBeatsPrefs((s) => s.hideHomeMoods);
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

  // Filter Home shelves/items away from unselected regional languages & user hide toggles (Search stays unrestricted).
  const rawShelves = home.data.pages
    .flatMap((page) => page.data)
    .filter((shelf) => {
      const t = shelf.title.trim().toLowerCase();
      if (recent.length > 0 && t === RECENT_TITLE.toLowerCase()) return false;
      if (hideRecents && (t.includes('recent') || t.includes('listen again'))) return false;
      if (hideTopPicks && t.includes('top pick')) return false;
      if (hideHomeMoods && (t.includes('mood') || t.includes('vibe'))) return false;
      if (hideHomeVideos && (shelf.layout === 'video' || t.includes('video'))) return false;
      return true;
    });

  const shelves: Shelf[] = rawShelves
    .filter((shelf) => preferredLanguages.length === 0 || matchesHomePreferences(shelf.title, preferredLanguages, preferredGenres))
    .map((shelf) => ({
      ...shelf,
      items: shelf.items.filter((item) => {
        if (hideHomeVideos && (item.kind === 'video' || item.wide)) return false;
        if (preferredLanguages.length > 0 && !matchesHomePreferences(itemSearchText(item), preferredLanguages, preferredGenres)) return false;
        return true;
      }),
    }))
    .filter((shelf) => shelf.items.length > 0);

  return (
    <>
      <PageHeader title="Home" />
      {homeSpeedDial && recent.length > 0 && (
        <section className="mx-(--body-gutter) mt-5">
          <h2 className="mb-3 type-title-2-emphasized">Speed Dial</h2>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
            {recent.slice(0, 8).map((track, i) => (
              <button
                key={track.videoId}
                type="button"
                onClick={() => playList(recent, i, { source: RECENT_SOURCE })}
                className="flex items-center gap-2.5 rounded-[10px] bg-quinary p-1.5 text-start transition-[background-color,transform] duration-150 hover:bg-quaternary active:scale-[0.98]"
              >
                {track.thumbnail && (
                  <img src={track.thumbnail} alt="" className="size-11 flex-none rounded-[6px] object-cover" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate type-body-emphasized text-primary">{track.title}</span>
                  <span className="block truncate type-callout text-secondary">
                    {track.artists.map((a) => a.name).join(', ')}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      {forYou.tracks.length > 0 && (
        <TrackShelf title={forYou.title} tracks={forYou.tracks} source={{ title: forYou.title, type: 'home' }} />
      )}
      {!hideRecents && recent.length > 0 && <TrackShelf title={RECENT_TITLE} to="/library/recent" tracks={recent} source={RECENT_SOURCE} />}
      <Shelves shelves={shelves} />
      <div ref={sentinel} />
      {home.isFetchingNextPage && <ShelfSkeleton kind="square" />}
      {home.isFetchNextPageError && <LoadMoreError onRetry={() => void home.fetchNextPage()} />}
    </>
  );
}
