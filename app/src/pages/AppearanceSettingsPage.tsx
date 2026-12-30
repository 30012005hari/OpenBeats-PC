import { lazy, Suspense, useEffect, useState } from 'react';
import { AudioLines, ChevronRight, Clock, Droplets, EyeOff, Gauge, Layers, Link2, Palette, PenTool, Quote, ShieldCheck, Sparkles, Type } from 'lucide-react';
import { config } from '@/config';
import { PageHeader } from '@/components/PageHeader';
import { useAppleSettings, type MotionQuality } from '@/data/apple/motionArt';
import {
  checkSignatureHealth,
  isValidSignatureApiUrl,
  normalizeSignatureApiUrl,
  useArtistSignatureSettings,
} from '@/data/artistSignature';
import { useExtension } from '@/extension/useExtension';
import { queryClient } from '@/lib/queryClient';
import { useLyricsSettings } from '@/lyrics/settings';
import { AppleMusicToggles, LyricSourcesAccess, Toggle } from './IntegrationSettings';
import { settingsUi } from './settingsStyles';
import { useUi, type FullScreenTheme, type ThemePreference } from '@/state/ui';
import { ACCENT_PRESETS, APP_FONT_OPTIONS, useOpenBeatsPrefs, type AppFontChoice } from '@/state/openBeatsPrefs';

const LyricsSettings = lazy(() => import('@/shell/LyricsSettings').then((m) => ({ default: m.LyricsSettings })));

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
];

const FULLSCREEN_THEME_OPTIONS: { value: FullScreenTheme; label: string }[] = [
  { value: 'simple', label: 'Simple' },
  { value: 'glassy', label: 'Glassy' },
];

const MOTION_QUALITY_OPTIONS: { value: MotionQuality; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'high', label: 'High' },
  { value: 'low', label: 'Low' },
];

function SegmentedPills<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="openbeats-glass-track inline-flex flex-none items-center gap-0.5 rounded-pill p-[3px]"
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={`rounded-pill px-3 py-1 type-callout-emphasized transition-[background-color,color,box-shadow,transform] duration-150 active:scale-95 ${
              active
                ? 'openbeats-glass-thumb text-primary'
                : 'text-secondary hover:text-primary'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Artist Signatures toggle + inline API URL editor mirroring Android's SignatureApiEditor. */
function ArtistSignatureSettings() {
  const { enabled, apiUrl, setEnabled, setApiUrl } = useArtistSignatureSettings();
  const [draft, setDraft] = useState(apiUrl);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    setDraft(apiUrl);
  }, [apiUrl]);

  const verify = async (saveOnSuccess: boolean) => {
    const normalized = normalizeSignatureApiUrl(draft);
    if (!isValidSignatureApiUrl(normalized)) {
      setStatus({ text: 'Enter a valid http:// or https:// URL.', ok: false });
      return;
    }
    setBusy(true);
    setStatus(null);
    const ok = await checkSignatureHealth(normalized);
    setBusy(false);
    setStatus({
      text: ok ? 'Connected' : 'Could not reach the API at that URL',
      ok,
    });
    if (ok && saveOnSuccess) {
      setApiUrl(normalized);
      void queryClient.invalidateQueries({ queryKey: ['artist-signature'] });
    }
  };

  const removeUrl = () => {
    setApiUrl('');
    setDraft('');
    setStatus(null);
    void queryClient.invalidateQueries({ queryKey: ['artist-signature'] });
  };

  return (
    <>
      <Toggle
        label="Artist Signatures"
        detail="Shows a handwritten signature when Apple Music has no title logo."
        icon={<PenTool size={18} />}
        checked={enabled}
        onChange={setEnabled}
      />
      {enabled && (
        <div className="relative flex flex-col items-stretch gap-2 px-4 py-[11px] hairline-[16px]">
          <div className="flex items-center gap-2">
            <span className={settingsUi.rowIcon} aria-hidden="true"><Link2 size={18} /></span>
            <input
              type="url"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setStatus(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !busy && draft.trim()) void verify(true);
              }}
              placeholder="https://signatures.example.com"
              aria-label="Signature API URL"
              className={settingsUi.inputWide}
            />
            <div className="flex flex-none items-center gap-2">
              <button
                type="button"
                disabled={busy || !draft.trim()}
                onClick={() => void verify(false)}
                className={settingsUi.secondaryButton}
              >
                {busy ? 'Testing…' : 'Test'}
              </button>
              <button
                type="button"
                disabled={busy || !draft.trim()}
                onClick={() => void verify(true)}
                className={settingsUi.primaryButton}
              >
                Save
              </button>
              {apiUrl && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={removeUrl}
                  className={`${settingsUi.secondaryButton} text-destructive!`}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
          {status && (
            <p className={`pl-8 type-callout ${status.ok ? 'text-green' : 'text-destructive'}`}>
              {status.text}
            </p>
          )}
        </div>
      )}
    </>
  );
}

/** Appearance: theme, artwork and lyric sources. */
export default function AppearanceSettingsPage() {
  const extension = useExtension();
  const present = extension.state === 'present';
  const [lyrics, setLyrics] = useState(false);
  const theme = useUi((s) => s.theme);
  const setTheme = useUi((s) => s.setTheme);
  const fullScreenTheme = useUi((s) => s.fullScreenTheme);
  const setFullScreenTheme = useUi((s) => s.setFullScreenTheme);
  const motion = useAppleSettings((s) => s.motion);
  const motionQuality = useAppleSettings((s) => s.motionQuality);
  const setMotionQuality = useAppleSettings((s) => s.setMotionQuality);
  const { preferSyllables, setPreferSyllables } = useLyricsSettings();
  const accentPreset = useOpenBeatsPrefs((s) => s.accentPreset);
  const setAccentPreset = useOpenBeatsPrefs((s) => s.setAccentPreset);
  const appFont = useOpenBeatsPrefs((s) => s.appFont);
  const reduceAnimation = useOpenBeatsPrefs((s) => s.reduceAnimation);
  const reduceDynamicBlur = useOpenBeatsPrefs((s) => s.reduceDynamicBlur);
  const disableBlendEffects = useOpenBeatsPrefs((s) => s.disableBlendEffects);
  const liquidGlass = useOpenBeatsPrefs((s) => s.liquidGlass);
  const glassPerformance = useOpenBeatsPrefs((s) => s.glassPerformance);
  const progressiveBlur = useOpenBeatsPrefs((s) => s.progressiveBlur);
  const showTotalDuration = useOpenBeatsPrefs((s) => s.showTotalDuration);
  const setPref = useOpenBeatsPrefs((s) => s.setPref);
  const activePreset = ACCENT_PRESETS.find((p) => p.id === accentPreset) ?? ACCENT_PRESETS[0];

  return (
    <div className={settingsUi.centered}>
      <PageHeader title="Appearance" back fallback="/settings" />
      <div className={settingsUi.body}>
        <section className={settingsUi.group}>
          <div className={`${settingsUi.row} gap-4`}>
            <span className={settingsUi.rowIcon} aria-hidden="true"><Palette size={18} /></span>
            <span className={settingsUi.rowLabel}>Theme</span>
            <SegmentedPills label="Theme" value={theme} options={THEME_OPTIONS} onChange={setTheme} />
          </div>
          <div className="relative flex flex-col gap-3 px-4 py-[14px] hairline-[16px]">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-3">
                <span className={settingsUi.rowIcon} aria-hidden="true">
                  <span
                    className="size-4 rounded-full ring-1 ring-white/25"
                    style={{ backgroundColor: activePreset ? (theme === 'light' ? activePreset.lightPrimary : activePreset.darkPrimary) : undefined }}
                  />
                </span>
                <span className={settingsUi.rowLabel}>Accent Palette</span>
              </span>
              <span className="type-body-reduced text-secondary">{activePreset?.label ?? 'Rose'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-9" role="radiogroup" aria-label="Accent Palette">
              {ACCENT_PRESETS.map((preset) => {
                const selected = preset.id === accentPreset;
                const swatch = theme === 'light' ? preset.lightPrimary : preset.darkPrimary;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    title={preset.label}
                    aria-label={preset.label}
                    onClick={() => setAccentPreset(preset.id)}
                    className={`size-6 rounded-full transition-[transform,box-shadow] duration-150 hover:scale-110 active:scale-95 motion-reduce:transform-none ${
                      selected ? 'ring-2 ring-white ring-offset-2 ring-offset-page' : 'ring-1 ring-white/20'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </div>
          </div>
          <div className={`${settingsUi.row} gap-4`}>
            <span className={settingsUi.rowIcon} aria-hidden="true"><Type size={18} /></span>
            <span className={settingsUi.rowLabel}>Font</span>
            <SegmentedPills<AppFontChoice>
              label="Font"
              value={appFont}
              options={APP_FONT_OPTIONS.map((f) => ({ value: f.value, label: f.label }))}
              onChange={(v) => setPref('appFont', v)}
            />
          </div>
        </section>

        <section className={`${settingsUi.group} mt-3`}>
          <Toggle
            label="Liquid Glass"
            detail="Translucent glass blur, specular highlights, and layered chrome."
            icon={<Sparkles size={18} />}
            checked={liquidGlass}
            onChange={(v) => setPref('liquidGlass', v)}
          />
          {liquidGlass && !reduceDynamicBlur && (
            <>
              <div className="pl-6">
                <Toggle
                  label="Glass Performance"
                  detail="Lighter frosted blur for lower GPU usage."
                  icon={<Gauge size={16} />}
                  checked={glassPerformance}
                  onChange={(v) => setPref('glassPerformance', v)}
                />
              </div>
              <div className="pl-6">
                <Toggle
                  label="Progressive Blur"
                  detail="Smooth top-edge scroll blur beneath headers."
                  icon={<Droplets size={16} />}
                  checked={progressiveBlur}
                  onChange={(v) => setPref('progressiveBlur', v)}
                />
              </div>
            </>
          )}
          <Toggle
            label="Reduce Animation"
            detail="Minimize spring bounce and motion transitions."
            icon={<EyeOff size={18} />}
            checked={reduceAnimation}
            onChange={(v) => setPref('reduceAnimation', v)}
          />
          <Toggle
            label="Reduce Dynamic Blur"
            detail="Disable live backdrop blur layers for maximum performance."
            icon={<EyeOff size={18} />}
            checked={reduceDynamicBlur}
            onChange={(v) => setPref('reduceDynamicBlur', v)}
          />
          <Toggle
            label="Disable Blend Effects"
            detail="Keep backgrounds neutral without colour-blending washes."
            icon={<Droplets size={18} />}
            checked={disableBlendEffects}
            onChange={(v) => setPref('disableBlendEffects', v)}
          />
          <Toggle
            label="Show Total Duration"
            detail="Show total track length instead of remaining time."
            icon={<Clock size={18} />}
            checked={showTotalDuration}
            onChange={(v) => setPref('showTotalDuration', v)}
          />
        </section>

        <section className={`${settingsUi.group} mt-3`}>
          <AppleMusicToggles />
          {motion && (
            <div className={`${settingsUi.row} gap-4`}>
              <span className={settingsUi.rowIcon} aria-hidden="true"><Gauge size={18} /></span>
              <span className={settingsUi.rowText}>
                <span>Animated Artwork Quality</span>
                <span className={settingsUi.rowDetail}>Auto adjusts to your connection speed; High uses max quality with fallback.</span>
              </span>
              <SegmentedPills
                label="Animated Artwork Quality"
                value={motionQuality}
                options={MOTION_QUALITY_OPTIONS}
                onChange={setMotionQuality}
              />
            </div>
          )}
          <div className={`${settingsUi.row} gap-4`}>
            <span className={settingsUi.rowIcon} aria-hidden="true"><Layers size={18} /></span>
            <span className={settingsUi.rowLabel}>Full Screen Theme</span>
            <SegmentedPills
              label="Full Screen Theme"
              value={fullScreenTheme}
              options={FULLSCREEN_THEME_OPTIONS}
              onChange={setFullScreenTheme}
            />
          </div>
        </section>

        {!config.desktop && (
          <section className={`${settingsUi.group} mt-3`}>
            <div className={settingsUi.integration}>
              <span className={settingsUi.rowIcon} aria-hidden="true"><ShieldCheck size={18} /></span>
              <span className={settingsUi.integrationName}>Lyric Sources Access</span>
              {present ? <LyricSourcesAccess /> : <span className={settingsUi.value}>Needs the extension</span>}
            </div>
          </section>
        )}

        <section className={`${settingsUi.group} mt-3`}>
          <ArtistSignatureSettings />
          <button
            type="button"
            className={`${settingsUi.controlRow} w-full text-start`}
            onClick={() => setLyrics(true)}
          >
            <span className={settingsUi.rowIcon} aria-hidden="true"><Quote size={18} /></span>
            <span className={settingsUi.rowText}>
              <span>Lyric Sources</span>
              <span className={settingsUi.rowDetail}>Order and enabled providers</span>
            </span>
            <ChevronRight size={16} className={settingsUi.chevron} />
          </button>
        </section>

        <section className={`${settingsUi.group} mt-3`}>
          <Toggle
            label="Prefer syllable timing"
            detail="Keep looking past a line-timed answer for a word-timed one."
            icon={<AudioLines size={18} />}
            checked={preferSyllables}
            onChange={setPreferSyllables}
          />
        </section>
      </div>
      {lyrics && (
        <Suspense fallback={null}>
          <LyricsSettings onClose={() => setLyrics(false)} />
        </Suspense>
      )}
    </div>
  );
}
