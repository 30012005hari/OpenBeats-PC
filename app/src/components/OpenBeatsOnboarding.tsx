import { useState } from 'react';
import { Check } from 'lucide-react';
import { LogoMark } from '@/components/icons/LogoMark';
import { DISCOVERY_STYLES, MUSIC_LANGUAGES, useOpenBeatsPrefs } from '@/state/openBeatsPrefs';
import { Dialog, DialogButton } from './Dialog';

/** Blended 3-step welcome setup matching OpenBeats Android's OnboardingScreen. */
export function OpenBeatsOnboarding() {
  const onboardingComplete = useOpenBeatsPrefs((s) => s.onboardingComplete);
  const userName = useOpenBeatsPrefs((s) => s.userName);
  const preferredLanguages = useOpenBeatsPrefs((s) => s.preferredLanguages);
  const preferredGenres = useOpenBeatsPrefs((s) => s.preferredGenres);
  const setUserName = useOpenBeatsPrefs((s) => s.setUserName);
  const toggleLanguage = useOpenBeatsPrefs((s) => s.toggleLanguage);
  const toggleGenre = useOpenBeatsPrefs((s) => s.toggleGenre);
  const completeOnboarding = useOpenBeatsPrefs((s) => s.completeOnboarding);

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [nameDraft, setNameDraft] = useState(userName);

  if (onboardingComplete) return null;

  const finish = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) setUserName(trimmed);
    completeOnboarding();
  };

  return (
    <Dialog
      title={step === 0 ? 'Welcome to OpenBeats' : step === 1 ? 'Pick Your Languages & Genres' : 'You’re All Set'}
      description={
        step === 0
          ? 'Your music player with Liquid Glass, synced lyrics, and live Listen Together.'
          : step === 1
            ? 'Home recommendations prioritise your picks. Search always stays unrestricted.'
            : `${nameDraft.trim() ? `Ready, ${nameDraft.trim()}. ` : ''}You can update any of these anytime in Settings → Content Preference.`
      }
      onClose={finish}
      actions={
        <>
          {step > 0 && (
            <DialogButton tone="secondary" onClick={() => setStep((s) => (s - 1) as 0 | 1 | 2)}>
              Back
            </DialogButton>
          )}
          {step < 2 ? (
            <DialogButton
              tone="primary"
              onClick={() => {
                if (step === 0 && nameDraft.trim()) setUserName(nameDraft.trim());
                setStep((s) => (s + 1) as 0 | 1 | 2);
              }}
            >
              Continue
            </DialogButton>
          ) : (
            <DialogButton tone="primary" autoFocus onClick={finish}>
              Start Listening
            </DialogButton>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-4 py-1">
        {step === 0 && (
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="grid size-14 place-items-center rounded-[16px] bg-black text-white shadow-lg ring-1 ring-white/15">
              <LogoMark size={36} />
            </div>
            <label className="flex w-full flex-col gap-1.5">
              <span className="type-callout-emphasized text-secondary">Display name (optional)</span>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Hari"
                className="h-10 w-full rounded-[10px] border border-white/10 bg-quaternary px-3 type-body text-primary placeholder:text-tertiary outline-none focus-visible:ring-2 focus-visible:ring-key/60"
              />
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="flex max-h-[300px] flex-col gap-4 overflow-y-auto pr-1">
            <div>
              <p className="mb-2 type-callout-emphasized text-secondary">Languages ({preferredLanguages.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {MUSIC_LANGUAGES.map((lang) => {
                  const active = preferredLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`inline-flex items-center gap-1 rounded-pill px-3 py-1 type-callout transition-[background-color,color,transform] duration-150 active:scale-95 ${
                        active ? 'bg-key text-white' : 'bg-quaternary text-primary hover:bg-tertiary/30'
                      }`}
                    >
                      {active && <Check size={12} strokeWidth={3} />}
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="mb-2 type-callout-emphasized text-secondary">Genres ({preferredGenres.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {DISCOVERY_STYLES.map((style) => {
                  const active = preferredGenres.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleGenre(style)}
                      className={`inline-flex items-center gap-1 rounded-pill px-3 py-1 type-callout transition-[background-color,color,transform] duration-150 active:scale-95 ${
                        active ? 'bg-key text-white' : 'bg-quaternary text-primary hover:bg-tertiary/30'
                      }`}
                    >
                      {active && <Check size={12} strokeWidth={3} />}
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="rounded-[12px] border border-white/10 bg-quinary p-3.5 type-body text-secondary">
            <p><strong className="text-primary">Languages:</strong> {preferredLanguages.length ? preferredLanguages.join(', ') : 'Any'}</p>
            <p className="mt-1"><strong className="text-primary">Genres:</strong> {preferredGenres.length ? preferredGenres.join(', ') : 'Any'}</p>
          </div>
        )}

        <div className="flex justify-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-200 ${step === i ? 'w-5 bg-key' : 'w-1.5 bg-white/20'}`}
            />
          ))}
        </div>
      </div>
    </Dialog>
  );
}
