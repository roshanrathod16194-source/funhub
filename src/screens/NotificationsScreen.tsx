import { useEffect, useState } from 'react';
import { ArrowLeft, Heart, MessageCircle, UserPlus, Send, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { fetchNotifications } from '../lib/feed';
import type { Notification } from '../lib/supabase';
import { Avatar } from '../components/Avatar';
import { timeAgo } from '../lib/utils';
import { supabase } from '../lib/supabase';

export function NotificationsScreen({
  onBack,
  onOpenProfile,
}: {
  onBack: () => void;
  onOpenProfile: (id: string) => void;
}) {
  const { user } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchNotifications(user.id).then((n) => {
      setItems(n);
      setLoading(false);
    });
    // mark read
    supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', user.id).is('read_at', null).then();
  }, [user?.id]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-4">
      <header className="mb-4 flex items-center gap-3">
        <button onClick={onBack} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100 dark:hover:bg-ink-800">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-display text-xl font-bold text-ink-900 dark:text-ink-100">Notifications</h1>
      </header>

      {loading ? (
        <div className="grid place-items-center py-16 text-ink-400 dark:text-ink-500">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-funhub-soft dark:bg-ink-800">
            <Heart size={26} className="text-brand-500" />
          </div>
          <p className="text-sm text-ink-500 dark:text-ink-400">Activity on your posts will show up here.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => n.actor_id && onOpenProfile(n.actor_id)}
              className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-ink-50 dark:hover:bg-ink-900"
            >
              <div className="grid h-9 w-9 place-items-center rounded-full bg-funhub-soft text-brand-500 dark:bg-ink-800 dark:text-brand-400">
                {n.type === 'like' && <Heart size={18} />}
                {n.type === 'comment' && <MessageCircle size={18} />}
                {n.type === 'follow' && <UserPlus size={18} />}
                {n.type === 'message' && <Send size={18} />}
              </div>
              <Avatar profile={n.actor} size={40} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink-800 dark:text-ink-200">
                  <span className="font-semibold text-ink-900 dark:text-ink-100">{n.actor?.username ?? 'someone'}</span>{' '}
                  {n.text ?? n.type}
                </p>
                <p className="text-xs text-ink-400 dark:text-ink-500">{timeAgo(n.created_at)} ago</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
