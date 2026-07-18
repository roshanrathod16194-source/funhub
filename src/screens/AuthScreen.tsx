import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { Logo } from '../components/Logo';
import { Loader2, Eye, EyeOff, AtSign, Mail, User, Lock } from 'lucide-react';

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res =
      mode === 'signin'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, username, fullName);
    setBusy(false);
    if (res.error) setError(res.error);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-funhub-soft dark:bg-ink-950">
      <div className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand-200/60 blur-3xl dark:bg-brand-900/30" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-amber-200/60 blur-3xl dark:bg-amber-900/30" />

      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
        <div className="mb-8 flex justify-center animate-fade-in">
          <Logo size={56} />
        </div>

        <div className="fh-card p-7 animate-slide-up">
          <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">
            {mode === 'signin' ? 'Welcome back' : 'Join FunHub'}
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            {mode === 'signin'
              ? 'Sign in to see photos and videos from your friends.'
              : 'Create your account and start sharing your moments.'}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-3">
            {mode === 'signup' && (
              <>
                <Field icon={<AtSign size={16} />} label="Username">
                  <input
                    className="fh-input pl-10"
                    placeholder="funhub_user"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoCapitalize="none"
                    required
                  />
                </Field>
                <Field icon={<User size={16} />} label="Full name">
                  <input
                    className="fh-input pl-10"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </Field>
              </>
            )}
            <Field icon={<Mail size={16} />} label="Email">
              <input
                type="email"
                className="fh-input pl-10"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoCapitalize="none"
                required
              />
            </Field>
            <Field icon={<Lock size={16} />} label="Password">
              <input
                type={showPwd ? 'text' : 'password'}
                className="fh-input pl-10 pr-10"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </Field>

            {error && (
              <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-100">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="fh-btn-primary w-full">
              {busy ? <Loader2 size={16} className="animate-spin" /> : null}
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-ink-200 dark:bg-ink-700" />
            <span className="text-xs font-medium text-ink-400 dark:text-ink-500">OR</span>
            <div className="h-px flex-1 bg-ink-200 dark:bg-ink-700" />
          </div>

          <p className="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">
            {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setError(null);
              }}
              className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              {mode === 'signin' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-ink-400 dark:text-ink-500">
          By continuing, you agree to FunHub's Terms & Privacy Policy.
        </p>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300">{label}</span>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-ink-500">{icon}</span>
        {children}
      </div>
    </label>
  );
}
