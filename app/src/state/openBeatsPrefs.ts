import { create } from 'zustand';

export type PlayerIntegrationTier = 'account_import' | 'link_only' | 'preference_only';

export interface KnownAudioPlayer {
  id: string;
  label: string;
  tier: PlayerIntegrationTier;
  tierLabel: string;
  note: string;
}

export interface AccentPreset {
  id: string;
  label: string;
  darkPrimary: string;
  lightPrimary: string;
  darkRgb: string;
  lightRgb: string;
}

export const DISCOVERY_STYLES: readonly string[] = [
  'Pop', 'Hip-hop', 'Indie', 'Electronic', 'Rock',
  'R&B', 'K-pop', 'Jazz', 'Lo-fi', 'Classical', 'Bollywood', 'Punjabi',
];

export const MUSIC_LANGUAGES: readonly string[] = [
  'English', 'Telugu', 'Hindi', 'Tamil', 'Malayalam', 'Kannada',
  'Punjabi', 'Bengali', 'Marathi', 'Gujarati', 'Urdu', 'Bhojpuri',
  'Odia', 'Assamese', 'Spanish', 'French', 'German', 'Portuguese',
  'Italian', 'Korean', 'Japanese', 'Mandarin', 'Arabic', 'Turkish',
  'Russian', 'Indonesian', 'Thai', 'Vietnamese',
];

export const KNOWN_AUDIO_PLAYERS: readonly KnownAudioPlayer[] = [
  {
    id: 'spotify',
    label: 'Spotify',
    tier: 'account_import',
    tierLabel: 'Import & sync supported',
    note: 'Playlist & Liked Songs import via sign-in; playback resolves via OpenBeats sources.',
  },
  {
    id: 'youtube_music',
    label: 'YouTube Music',
    tier: 'account_import',
    tierLabel: 'Import & sync supported',
    note: 'Account library, playlists & streaming via InnerTube.',
  },
  {
    id: 'apple_music',
    label: 'Apple Music',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'No open third-party playback API on desktop.',
  },
  {
    id: 'vlc',
    label: 'VLC',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'Standalone local media player; tracked as a user preference.',
  },
  {
    id: 'poweramp',
    label: 'Poweramp',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'Standalone local audio player; tracked as a user preference.',
  },
  {
    id: 'musicolet',
    label: 'Musicolet',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'Standalone offline player; tracked as a user preference.',
  },
  {
    id: 'tidal',
    label: 'TIDAL',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'Not integrated for direct playback in OpenBeats.',
  },
  {
    id: 'deezer',
    label: 'Deezer',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'Not integrated for direct playback in OpenBeats.',
  },
  {
    id: 'soundcloud',
    label: 'SoundCloud',
    tier: 'preference_only',
    tierLabel: 'Preference only',
    note: 'Not integrated for direct playback in OpenBeats.',
  },
];

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { id: 'default', label: 'Default', darkPrimary: '#fa586a', lightPrimary: '#d60017', darkRgb: '250, 88, 106', lightRgb: '214, 0, 23' },
  { id: 'rose', label: 'Apple Rose', darkPrimary: '#fa2d48', lightPrimary: '#e01e3a', darkRgb: '250, 45, 72', lightRgb: '224, 30, 58' },
  { id: 'lime', label: 'Signal Lime', darkPrimary: '#a8f04a', lightPrimary: '#4a7d00', darkRgb: '168, 240, 74', lightRgb: '74, 125, 0' },
  { id: 'cyan', label: 'Ice Cyan', darkPrimary: '#38d4f5', lightPrimary: '#007ea0', darkRgb: '56, 212, 245', lightRgb: '0, 126, 160' },
  { id: 'coral', label: 'Warm Coral', darkPrimary: '#ff7a59', lightPrimary: '#d14b28', darkRgb: '255, 122, 89', lightRgb: '209, 75, 40' },
  { id: 'violet', label: 'Studio Violet', darkPrimary: '#b388ff', lightPrimary: '#6b3fd1', darkRgb: '179, 136, 255', lightRgb: '107, 63, 209' },
  { id: 'amber', label: 'Sunset Amber', darkPrimary: '#ffb74d', lightPrimary: '#b86b00', darkRgb: '255, 183, 77', lightRgb: '184, 107, 0' },
  { id: 'emerald', label: 'Mint Emerald', darkPrimary: '#34d399', lightPrimary: '#047857', darkRgb: '52, 211, 153', lightRgb: '4, 120, 87' },
  { id: 'cobalt', label: 'Electric Cobalt', darkPrimary: '#60a5fa', lightPrimary: '#1d4ed8', darkRgb: '96, 165, 250', lightRgb: '29, 78, 216' },
  { id: 'magenta', label: 'Neon Magenta', darkPrimary: '#f472b6', lightPrimary: '#be185d', darkRgb: '244, 114, 182', lightRgb: '190, 24, 93' },
  { id: 'teal', label: 'Ocean Teal', darkPrimary: '#2dd4bf', lightPrimary: '#0f766e', darkRgb: '45, 212, 191', lightRgb: '15, 118, 110' },
  { id: 'gold', label: 'Champagne Gold', darkPrimary: '#f3c669', lightPrimary: '#9a6b00', darkRgb: '243, 198, 105', lightRgb: '154, 107, 0' },
  { id: 'indigo', label: 'Midnight Indigo', darkPrimary: '#818cf8', lightPrimary: '#4338ca', darkRgb: '129, 140, 248', lightRgb: '67, 56, 202' },
  { id: 'crimson', label: 'Velvet Crimson', darkPrimary: '#fb7185', lightPrimary: '#be123c', darkRgb: '251, 113, 133', lightRgb: '190, 18, 60' },
];

const REGIONAL_LANGUAGE_KEYWORDS: Record<string, string[]> = {
  Hindi: ['hindi', 'bollywood', 'desi', 'hindustani', 'bhajan', 'ghazal', 'aashiqui'],
  Telugu: ['telugu', 'tollywood', 'hyderabad'],
  Tamil: ['tamil', 'kollywood', 'chennai'],
  Malayalam: ['malayalam', 'mollywood', 'kerala'],
  Kannada: ['kannada', 'sandalwood'],
  Punjabi: ['punjabi', 'bhangra', 'sidhu'],
  Bengali: ['bengali', 'bangla', 'rabindra'],
  Marathi: ['marathi', 'lavani'],
  Gujarati: ['gujarati', 'garba'],
  Bhojpuri: ['bhojpuri'],
  Urdu: ['urdu', 'qawwali'],
  Korean: ['k-pop', 'kpop', 'korean'],
  Japanese: ['j-pop', 'jpop', 'japanese', 'anime'],
  Spanish: ['latin', 'reggaeton', 'spanish', 'espanol', 'español'],
};

const SCRIPT_RANGES: Record<string, [number, number]> = {
  Hindi: [0x0900, 0x097f],
  Telugu: [0x0c00, 0x0c7f],
  Tamil: [0x0b80, 0x0bff],
  Malayalam: [0x0d00, 0x0d7f],
  Kannada: [0x0c80, 0x0cff],
  Punjabi: [0x0a00, 0x0a7f],
  Bengali: [0x0980, 0x09ff],
  Gujarati: [0x0a80, 0x0aff],
  Korean: [0xac00, 0xd7af],
  Japanese: [0x3040, 0x30ff],
  Arabic: [0x0600, 0x06ff],
  Russian: [0x0400, 0x04ff],
};

export function discoveryQueries(languages: string[], genres: string[]): string[] {
  const langs = MUSIC_LANGUAGES.filter((l) => languages.includes(l));
  const styles = DISCOVERY_STYLES.filter((g) => genres.includes(g));
  if (langs.length === 0 && styles.length === 0) return [];
  const out: string[] = [];
  if (langs.length > 0 && styles.length > 0) {
    for (const lang of langs) {
      out.push(`${lang} hits`);
      for (const style of styles.slice(0, 2)) out.push(`${lang} ${style} songs`);
    }
  } else if (langs.length > 0) {
    for (const lang of langs) out.push(`${lang} trending songs`);
  } else {
    for (const style of styles) out.push(`${style} hits`);
  }
  return Array.from(new Set(out)).slice(0, 6);
}

export function formatPrefSummary(items: string[], ordered: readonly string[]): string {
  const selected = ordered.filter((item) => items.includes(item));
  if (selected.length === 0) return 'None selected';
  const head = selected.slice(0, 2).join(', ');
  return selected.length > 2 ? `${head} +${selected.length - 2}` : head;
}

export function matchesHomePreferences(
  text: string,
  selectedLanguages: string[],
  selectedGenres: string[] = [],
): boolean {
  if (selectedLanguages.length === 0) return true;
  const lower = text.toLowerCase();
  const allowed = new Set(selectedLanguages);
  if (selectedGenres.includes('Bollywood')) allowed.add('Hindi');
  if (selectedGenres.includes('Punjabi')) allowed.add('Punjabi');
  if (selectedGenres.includes('K-pop')) allowed.add('Korean');

  for (const [lang, [start, end]] of Object.entries(SCRIPT_RANGES)) {
    if (allowed.has(lang)) continue;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= start && code <= end) return false;
    }
  }

  for (const [lang, words] of Object.entries(REGIONAL_LANGUAGE_KEYWORDS)) {
    if (allowed.has(lang)) continue;
    for (const word of words) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, 'i').test(lower)) return false;
    }
  }
  return true;
}

const STORAGE_KEY = 'openbeats:prefs';

interface PersistedPrefs {
  preferredLanguages: string[];
  preferredGenres: string[];
  preferredPlayers: string[];
  accentPreset: string;
}

const DEFAULT_PREFS: PersistedPrefs = {
  preferredLanguages: [],
  preferredGenres: [],
  preferredPlayers: [],
  accentPreset: 'default',
};

function readPrefs(): PersistedPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
    return {
      preferredLanguages: Array.isArray(parsed.preferredLanguages) ? parsed.preferredLanguages.filter((x): x is string => typeof x === 'string') : [],
      preferredGenres: Array.isArray(parsed.preferredGenres) ? parsed.preferredGenres.filter((x): x is string => typeof x === 'string') : [],
      preferredPlayers: Array.isArray(parsed.preferredPlayers) ? parsed.preferredPlayers.filter((x): x is string => typeof x === 'string') : [],
      accentPreset: typeof parsed.accentPreset === 'string' ? parsed.accentPreset : 'default',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writePrefs(prefs: PersistedPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors.
  }
}

export function applyAccentPreset(presetId: string): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const preset = ACCENT_PRESETS.find((p) => p.id === presetId);
  if (!preset || preset.id === 'default') {
    root.style.removeProperty('--keyColor');
    root.style.removeProperty('--keyColor-rgb');
    root.style.removeProperty('--keyColor-rollover');
    root.style.removeProperty('--keyColor-pressed');
    root.style.removeProperty('--keyColorBG');
    root.style.removeProperty('--selectionColor');
    return;
  }
  const isDark = root.dataset.theme === 'dark';
  const color = isDark ? preset.darkPrimary : preset.lightPrimary;
  const rgb = isDark ? preset.darkRgb : preset.lightRgb;
  root.style.setProperty('--keyColor', color);
  root.style.setProperty('--keyColor-rgb', rgb);
  root.style.setProperty('--keyColor-rollover', color);
  root.style.setProperty('--keyColor-pressed', color);
  root.style.setProperty('--keyColorBG', color);
  root.style.setProperty('--selectionColor', color);
}

interface OpenBeatsPrefsState extends PersistedPrefs {
  toggleLanguage: (lang: string) => void;
  setLanguages: (langs: string[]) => void;
  toggleGenre: (genre: string) => void;
  setGenres: (genres: string[]) => void;
  togglePlayer: (playerId: string) => void;
  setPlayers: (players: string[]) => void;
  setAccentPreset: (presetId: string) => void;
}

const initial = readPrefs();

function toggleItem(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export const useOpenBeatsPrefs = create<OpenBeatsPrefsState>()((set, get) => {
  const persist = (patch: Partial<PersistedPrefs>) => {
    const next: PersistedPrefs = {
      preferredLanguages: patch.preferredLanguages ?? get().preferredLanguages,
      preferredGenres: patch.preferredGenres ?? get().preferredGenres,
      preferredPlayers: patch.preferredPlayers ?? get().preferredPlayers,
      accentPreset: patch.accentPreset ?? get().accentPreset,
    };
    writePrefs(next);
    set(patch);
  };

  return {
    ...initial,
    toggleLanguage: (lang) => persist({ preferredLanguages: toggleItem(get().preferredLanguages, lang) }),
    setLanguages: (preferredLanguages) => persist({ preferredLanguages }),
    toggleGenre: (genre) => persist({ preferredGenres: toggleItem(get().preferredGenres, genre) }),
    setGenres: (preferredGenres) => persist({ preferredGenres }),
    togglePlayer: (playerId) => persist({ preferredPlayers: toggleItem(get().preferredPlayers, playerId) }),
    setPlayers: (preferredPlayers) => persist({ preferredPlayers }),
    setAccentPreset: (accentPreset) => {
      persist({ accentPreset });
      applyAccentPreset(accentPreset);
    },
  };
});

export function initOpenBeatsAccent(): void {
  if (typeof document === 'undefined') return;
  const sync = () => applyAccentPreset(useOpenBeatsPrefs.getState().accentPreset);
  sync();
  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
