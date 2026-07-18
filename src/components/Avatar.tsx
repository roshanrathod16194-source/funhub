import { cn, fallbackAvatar, initials } from '../lib/utils';
import type { Profile } from '../lib/supabase';

export function Avatar({
  profile,
  size = 40,
  ring = false,
  className,
}: {
  profile: Pick<Profile, 'id' | 'username' | 'avatar_url' | 'full_name'> | null | undefined;
  size?: number;
  ring?: boolean;
  className?: string;
}) {
  const src = profile?.avatar_url || (profile ? fallbackAvatar(profile.id) : '');
  const name = profile?.full_name || profile?.username || '';
  return (
    <div
      className={cn('relative overflow-hidden rounded-full bg-ink-200', ring && 'fh-avatar', className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={name || 'avatar'} className="h-full w-full object-cover" />
      ) : (
        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-brand-400 to-amber-400 text-white font-semibold" style={{ fontSize: size * 0.4 }}>
          {initials(name)}
        </div>
      )}
    </div>
  );
}
