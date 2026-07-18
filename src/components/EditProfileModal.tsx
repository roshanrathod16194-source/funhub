import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import type { Profile } from '../lib/supabase';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Avatar } from './Avatar';
import { fallbackAvatar } from '../lib/utils';

export function EditProfileModal({
  profile,
  onClose,
  onSaved,
}: {
  profile: Profile;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user } = useAuth();
  const [username, setUsername] = useState(profile.username);
  const [fullName, setFullName] = useState(profile.full_name ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [website, setWebsite] = useState(profile.website ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onUpload = async (file: File) => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const ext = file.name.split('.').pop() ?? 'jpg';
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });
      if (upErr) {
        // Fallback: use a Pexels avatar
        setAvatarUrl(fallbackAvatar(user.id));
      } else {
        const { data } = supabase.storage.from('avatars').getPublicUrl(path);
        setAvatarUrl(data.publicUrl);
      }
    } catch {
      setAvatarUrl(fallbackAvatar(user.id));
    }
    setBusy(false);
  };

  const save = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '');
    if (!cleanUsername) {
      setError('Username required');
      setBusy(false);
      return;
    }
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', cleanUsername)
      .neq('id', user.id)
      .maybeSingle();
    if (existing) {
      setError('Username already taken');
      setBusy(false);
      return;
    }
    const { error: e } = await supabase
      .from('profiles')
      .update({
        username: cleanUsername,
        full_name: fullName.trim() || null,
        bio: bio.trim() || null,
        website: website.trim() || null,
        avatar_url: avatarUrl || null,
      })
      .eq('id', user.id);
    setBusy(false);
    if (e) setError(e.message);
    else onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div
        className="flex w-full max-w-md flex-col rounded-t-3xl bg-white animate-slide-up dark:bg-ink-900"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-ink-100">Edit profile</h3>
          <button onClick={onClose} className="text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-200">
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div className="flex justify-center">
            <label className="relative cursor-pointer">
              <Avatar profile={{ ...profile, avatar_url: avatarUrl }} size={84} />
              <span className="absolute -bottom-1 -right-1 rounded-full bg-brand-500 px-2 py-1 text-[10px] font-bold text-white ring-2 ring-white">
                Change
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
              />
            </label>
          </div>

          <Labeled label="Username">
            <input className="fh-input" value={username} onChange={(e) => setUsername(e.target.value)} />
          </Labeled>
          <Labeled label="Full name">
            <input className="fh-input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Labeled>
          <Labeled label="Bio">
            <textarea
              className="fh-input min-h-[80px] resize-none"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
            />
          </Labeled>
          <Labeled label="Website">
            <input className="fh-input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
          </Labeled>

          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-100">
              {error}
            </div>
          )}
        </div>

        <div className="flex gap-2 border-t border-ink-100 px-4 py-3 dark:border-ink-800">
          <button onClick={onClose} className="fh-btn-ghost flex-1">
            Cancel
          </button>
          <button onClick={save} disabled={busy} className="fh-btn-primary flex-1">
            {busy ? <Loader2 size={16} className="animate-spin" /> : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300">{label}</span>
      {children}
    </label>
  );
}
