import { useState } from 'react';
import { Loader2, Check } from 'lucide-react';
import { CATEGORIES } from '../lib/categories';
import { cn } from '../lib/utils';
import { Logo } from '../components/Logo';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const { user, refreshProfile } = useAuth();
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (key: string) => {
    setPicked((p) =>
      p.includes(key) ? p.filter((k) => k !== key) : p.length >= 6 ? p : [...p, key],
    );
  };

  const finish = async () => {
    if (!user) return;
    if (picked.length === 0) {
      setError('Pick at least one category.');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: e } = await supabase
      .from('profiles')
      .update({ interests: picked })
      .eq('id', user.id);
    setBusy(false);
    if (e) {
      setError(e.message);
      return;
    }
    await refreshProfile();
    onDone();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-funhub-soft dark:bg-ink-950">
      <div className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand-200/60 blur-3xl dark:bg-brand-900/30" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-amber-200/60 blur-3xl dark:bg-amber-900/30" />

      <div className="relative mx-auto flex min-h-screen max-w-2xl flex-col px-5 py-8">
        <div className="mb-6 flex justify-center animate-fade-in">
          <Logo size={44} />
        </div>

        <div className="mb-6 text-center animate-slide-up">
          <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">
            What do you love?
          </h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            Pick a few categories and we'll personalize your feed. You can choose up to 6.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((c, i) => {
            const active = picked.includes(c.key);
            const Icon = c.icon;
            return (
              <button
                key={c.key}
                onClick={() => toggle(c.key)}
                className={cn(
                  'group relative flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition animate-slide-up',
                  active
                    ? 'border-brand-400 bg-white shadow-pop dark:bg-ink-900'
                    : 'border-ink-100 bg-white/80 shadow-soft hover:bg-white dark:border-ink-800 dark:bg-ink-900/80 dark:hover:bg-ink-900',
                )}
                style={{ animationDelay: `${i * 30}ms` }}
              >
                <div
                  className={cn(
                    'grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-soft transition-transform group-hover:scale-105',
                    c.color,
                  )}
                >
                  <Icon size={26} />
                </div>
                <span className="text-sm font-semibold text-ink-800 dark:text-ink-100">{c.label}</span>
                {active && (
                  <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-white animate-pop">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2 text-center text-xs text-ink-400 dark:text-ink-500">
          {picked.length}/6 selected
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-center text-xs font-medium text-rose-700 border border-rose-100">
            {error}
          </div>
        )}

        <div className="sticky bottom-0 mt-6 flex gap-3 bg-gradient-to-t from-funhub-soft via-funhub-soft/90 to-transparent pt-4">
          <button onClick={finish} disabled={busy} className="fh-btn-primary flex-1">
            {busy ? <Loader2 size={16} className="animate-spin" /> : null}
            {picked.length === 0 ? 'Skip for now' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
