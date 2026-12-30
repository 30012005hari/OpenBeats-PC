import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { Dialog, DialogButton } from './Dialog';

export interface ChoiceOption {
  id: string;
  label: string;
  detail?: string;
  badge?: string;
}

export function OpenBeatsChoiceDialog({
  title,
  description,
  options,
  selected,
  onToggle,
  onClear,
  onClose,
  searchable = false,
}: {
  title: string;
  description?: string;
  options: readonly ChoiceOption[];
  selected: string[];
  onToggle: (id: string) => void;
  onClear?: () => void;
  onClose: () => void;
  searchable?: boolean;
}) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.detail?.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <Dialog
      title={title}
      description={description}
      onClose={onClose}
      actions={
        <>
          {onClear && selected.length > 0 && (
            <DialogButton tone="secondary" onClick={onClear}>
              Clear all
            </DialogButton>
          )}
          <DialogButton tone="primary" autoFocus onClick={onClose}>
            Done ({selected.length})
          </DialogButton>
        </>
      }
    >
      {searchable && (
        <div className="relative flex items-center">
          <Search size={14} className="pointer-events-none absolute left-2.5 text-secondary" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter…"
            className="h-[34px] w-full rounded-[10px] border border-white/10 bg-quaternary pr-8 pl-7 type-body text-primary placeholder:text-tertiary outline-none focus-visible:ring-2 focus-visible:ring-key/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-2 grid size-4 place-items-center rounded-full bg-tertiary text-page"
            >
              <X size={11} strokeWidth={3} />
            </button>
          )}
        </div>
      )}
      <div className="max-h-[300px] overflow-y-auto overscroll-contain rounded-[12px] border border-white/10 bg-quinary/70 backdrop-blur-md">
        {filtered.length === 0 ? (
          <p className="py-6 text-center type-body text-secondary">No matches</p>
        ) : (
          filtered.map((opt) => {
            const active = selected.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onToggle(opt.id)}
                className="flex w-full items-center justify-between gap-3 border-b border-white/6 px-3.5 py-2.5 text-start transition-[background-color,transform] duration-150 last:border-b-0 hover:bg-white/6 active:scale-[0.99]"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className="type-body-emphasized text-primary">{opt.label}</span>
                    {opt.badge && (
                      <span className="rounded-pill bg-quaternary px-2 py-0.5 text-[10px] font-medium text-secondary">
                        {opt.badge}
                      </span>
                    )}
                  </span>
                  {opt.detail && <span className="type-callout text-secondary">{opt.detail}</span>}
                </span>
                <span
                  aria-hidden="true"
                  className={`grid size-5 flex-none place-items-center rounded-[6px] border transition-colors duration-150 ${
                    active ? 'border-key bg-key text-white' : 'border-white/20 bg-transparent'
                  }`}
                >
                  {active && <Check size={13} strokeWidth={3} />}
                </span>
              </button>
            );
          })
        )}
      </div>
    </Dialog>
  );
}
