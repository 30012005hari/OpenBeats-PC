import { useState } from 'react';
import { ChevronRight, EyeOff, Globe, Headphones, LayoutGrid, ListMusic, Music, Sparkles, Square } from 'lucide-react';
import { OpenBeatsChoiceDialog } from '@/components/OpenBeatsChoiceDialog';
import { PageHeader } from '@/components/PageHeader';
import {
  DISCOVERY_STYLES,
  formatPrefSummary,
  KNOWN_AUDIO_PLAYERS,
  MUSIC_LANGUAGES,
  useOpenBeatsPrefs,
} from '@/state/openBeatsPrefs';
import { usePlayer } from '@/state/player';
import { Toggle } from './IntegrationSettings';
import { settingsUi } from './settingsStyles';

type OpenDialog = 'languages' | 'genres' | 'players' | null;

/** Content & listening preferences: full OpenBeats APK parity. */
export default function ContentSettingsPage() {
  const preferMusicOnly = usePlayer((s) => s.preferMusicOnly);
  const setPreferMusicOnly = usePlayer.getState().setPreferMusicOnly;

  const preferredLanguages = useOpenBeatsPrefs((s) => s.preferredLanguages);
  const preferredGenres = useOpenBeatsPrefs((s) => s.preferredGenres);
  const preferredPlayers = useOpenBeatsPrefs((s) => s.preferredPlayers);
  const homeSpeedDial = useOpenBeatsPrefs((s) => s.homeSpeedDial);
  const hideRecents = useOpenBeatsPrefs((s) => s.hideRecents);
  const hideHomeVideos = useOpenBeatsPrefs((s) => s.hideHomeVideos);
  const hideTopPicks = useOpenBeatsPrefs((s) => s.hideTopPicks);
  const hideHomeMoods = useOpenBeatsPrefs((s) => s.hideHomeMoods);
  const squareVideoThumbnails = useOpenBeatsPrefs((s) => s.squareVideoThumbnails);
  const toggleLanguage = useOpenBeatsPrefs((s) => s.toggleLanguage);
  const setLanguages = useOpenBeatsPrefs((s) => s.setLanguages);
  const toggleGenre = useOpenBeatsPrefs((s) => s.toggleGenre);
  const setGenres = useOpenBeatsPrefs((s) => s.setGenres);
  const togglePlayer = useOpenBeatsPrefs((s) => s.togglePlayer);
  const setPlayers = useOpenBeatsPrefs((s) => s.setPlayers);
  const setPref = useOpenBeatsPrefs((s) => s.setPref);
  const resetOnboarding = useOpenBeatsPrefs((s) => s.resetOnboarding);

  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  const languageSummary = formatPrefSummary(preferredLanguages, MUSIC_LANGUAGES);
  const genreSummary = formatPrefSummary(preferredGenres, DISCOVERY_STYLES);
  const displayPlayerSummary =
    preferredPlayers.length === 0
      ? 'None selected'
      : (() => {
          const labels = KNOWN_AUDIO_PLAYERS.filter((p) => preferredPlayers.includes(p.id)).map((p) => p.label);
          return labels.length > 2 ? `${labels.slice(0, 2).join(', ')} +${labels.length - 2}` : labels.join(', ');
        })();

  return (
    <div className={settingsUi.centered}>
      <PageHeader title="Content Preference" back fallback="/settings" />
      <div className={settingsUi.body}>
        <section className={settingsUi.group}>
          <Toggle
            label="Home Speed Dial"
            detail="Show a compact quick-access grid of your recent songs at the top of Home."
            icon={<LayoutGrid size={18} />}
            checked={homeSpeedDial}
            onChange={(v) => setPref('homeSpeedDial', v)}
          />
          <Toggle
            label="Prefer Music Only"
            detail="Music videos play their catalogue song, without the picture. Off in Listen Together, where everyone hears the same cut."
            icon={<Music size={18} />}
            checked={preferMusicOnly}
            onChange={setPreferMusicOnly}
          />
          <Toggle
            label="Hide Recents"
            detail="Hide the Recently Played shelf from Home."
            icon={<EyeOff size={18} />}
            checked={hideRecents}
            onChange={(v) => setPref('hideRecents', v)}
          />
          <Toggle
            label="Hide Home Videos"
            detail="Hide music videos and remix video cards from Home shelves."
            icon={<EyeOff size={18} />}
            checked={hideHomeVideos}
            onChange={(v) => setPref('hideHomeVideos', v)}
          />
          <Toggle
            label="Hide Top Picks"
            detail="Hide Top Picks recommendation shelves from Home."
            icon={<Sparkles size={18} />}
            checked={hideTopPicks}
            onChange={(v) => setPref('hideTopPicks', v)}
          />
          <Toggle
            label="Hide Home Moods"
            detail="Hide mood and vibe discovery shelves from Home."
            icon={<EyeOff size={18} />}
            checked={hideHomeMoods}
            onChange={(v) => setPref('hideHomeMoods', v)}
          />
          <Toggle
            label="Square Video Thumbnails"
            detail="Display video covers cropped as clean square sleeves."
            icon={<Square size={18} />}
            checked={squareVideoThumbnails}
            onChange={(v) => setPref('squareVideoThumbnails', v)}
          />
        </section>

        <h2 className={settingsUi.sectionHeader}>Listening Preferences</h2>
        <section className={settingsUi.group}>
          <button
            type="button"
            className={`${settingsUi.controlRow} w-full text-start`}
            onClick={() => setOpenDialog('languages')}
          >
            <span className={settingsUi.rowIcon} aria-hidden="true"><Globe size={18} /></span>
            <span className={settingsUi.rowText}>
              <span>Preferred Languages</span>
              <span className={settingsUi.rowDetail}>Prioritised on Home; Search always stays unrestricted.</span>
            </span>
            <span className={settingsUi.value}>
              {languageSummary}
              <ChevronRight size={16} className={settingsUi.chevron} />
            </span>
          </button>

          <button
            type="button"
            className={`${settingsUi.controlRow} w-full text-start`}
            onClick={() => setOpenDialog('genres')}
          >
            <span className={settingsUi.rowIcon} aria-hidden="true"><ListMusic size={18} /></span>
            <span className={settingsUi.rowText}>
              <span>Preferred Genres</span>
              <span className={settingsUi.rowDetail}>Combined with your languages for Home recommendations.</span>
            </span>
            <span className={settingsUi.value}>
              {genreSummary}
              <ChevronRight size={16} className={settingsUi.chevron} />
            </span>
          </button>

          <button
            type="button"
            className={`${settingsUi.controlRow} w-full text-start`}
            onClick={() => setOpenDialog('players')}
          >
            <span className={settingsUi.rowIcon} aria-hidden="true"><Headphones size={18} /></span>
            <span className={settingsUi.rowText}>
              <span>Players You Use</span>
              <span className={settingsUi.rowDetail}>Track which music apps you use alongside OpenBeats.</span>
            </span>
            <span className={settingsUi.value}>
              {displayPlayerSummary}
              <ChevronRight size={16} className={settingsUi.chevron} />
            </span>
          </button>

          <button
            type="button"
            className={`${settingsUi.controlRow} w-full text-start`}
            onClick={resetOnboarding}
          >
            <span className={settingsUi.rowIcon} aria-hidden="true"><Sparkles size={18} /></span>
            <span className={settingsUi.rowText}>
              <span>Re-run welcome setup</span>
              <span className={settingsUi.rowDetail}>Pick your name, languages, and content genres again.</span>
            </span>
            <ChevronRight size={16} className={settingsUi.chevron} />
          </button>
        </section>
      </div>

      {openDialog === 'languages' && (
        <OpenBeatsChoiceDialog
          title="Preferred Languages"
          description="Select as many languages as you like. Home will prioritise them while Search still finds music in any language."
          options={MUSIC_LANGUAGES.map((lang) => ({ id: lang, label: lang }))}
          selected={preferredLanguages}
          onToggle={toggleLanguage}
          onClear={() => setLanguages([])}
          onClose={() => setOpenDialog(null)}
          searchable
        />
      )}

      {openDialog === 'genres' && (
        <OpenBeatsChoiceDialog
          title="Preferred Genres"
          description="Select one or more genres to guide your Home recommendations."
          options={DISCOVERY_STYLES.map((style) => ({ id: style, label: style }))}
          selected={preferredGenres}
          onToggle={toggleGenre}
          onClear={() => setGenres([])}
          onClose={() => setOpenDialog(null)}
        />
      )}

      {openDialog === 'players' && (
        <OpenBeatsChoiceDialog
          title="Players You Use"
          description="Helps OpenBeats distinguish supported account imports from standalone player preferences."
          options={KNOWN_AUDIO_PLAYERS.map((p) => ({
            id: p.id,
            label: p.label,
            detail: p.note,
            badge: p.tierLabel,
          }))}
          selected={preferredPlayers}
          onToggle={togglePlayer}
          onClear={() => setPlayers([])}
          onClose={() => setOpenDialog(null)}
        />
      )}
    </div>
  );
}
