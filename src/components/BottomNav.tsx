import { Home, Search, PlusSquare, Film, User as UserIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { Avatar } from './Avatar';
import { useAuth } from '../lib/auth';

export type View = 'home' | 'explore' | 'create' | 'reels' | 'profile' | 'messages' | 'notifications';

export function BottomNav({
  view,
  setView,
}: {
  view: View;
  setView: (v: View) => void;
}) {
  const { profile } = useAuth();
  const items: { id: View; icon: React.ReactNode; label: string }[] = [
    { id: 'home', icon: <Home size={22} />, label: 'Home' },
    { id: 'explore', icon: <Search size={22} />, label: 'Explore' },
    { id: 'create', icon: <PlusSquare size={26} />, label: 'Create' },
    { id: 'reels', icon: <Film size={22} />, label: 'Reels' },
    {
      id: 'profile',
      icon: profile ? <Avatar profile={profile} size={26} /> : <UserIcon size={22} />,
      label: 'Profile',
    },
  ];
  return (
    <nav className="sticky bottom-0 z-30 border-t border-ink-100 bg-white/90 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/85">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-2 py-2">
        {items.map((it) => {
          const active = view === it.id;
          return (
            <button
              key={it.id}
              onClick={() => setView(it.id)}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-ink-500 transition dark:text-ink-400',
                active && 'text-brand-600 dark:text-brand-400',
              )}
              aria-label={it.label}
            >
              <span className={cn('transition-transform', active && 'scale-110')}>{it.icon}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
