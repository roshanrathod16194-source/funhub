import { Heart, Send } from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import type { View } from './BottomNav';

export function TopBar({
  view,
  onOpenNotifications,
  onOpenMessages,
  unread = 0,
}: {
  view: View;
  onOpenNotifications: () => void;
  onOpenMessages: () => void;
  unread?: number;
}) {
  if (view !== 'home') return null;
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/80">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        <Logo size={32} />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            onClick={onOpenNotifications}
            className="grid h-10 w-10 place-items-center rounded-full text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
            aria-label="Notifications"
          >
            <Heart size={22} />
          </button>
          <button
            onClick={onOpenMessages}
            className="relative grid h-10 w-10 place-items-center rounded-full text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
            aria-label="Messages"
          >
            <Send size={22} />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
