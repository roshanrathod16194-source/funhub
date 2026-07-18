import { cn, fallbackAvatar } from '../lib/utils';
import type { Profile } from '../lib/supabase';
import { AnimatedPerson } from './AnimatedPerson';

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
      className={cn('relative overflow-hidden rounded-full bg-ink-200 dark:bg-ink-700', ring && 'fh-avatar', className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={name || 'avatar'} className="h-full w-full object-cover" />
      ) : (
        <AnimatedPerson size={size} />
      )}
    </div>
  );
}
