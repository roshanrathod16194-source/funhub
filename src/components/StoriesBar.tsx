import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { Avatar } from './Avatar';
import { StoryViewer } from './StoryViewer';
import { fetchStories } from '../lib/feed';
import type { Story } from '../lib/supabase';
import { useEffect } from 'react';

export function StoriesBar({ stories, onAdd }: { stories: Story[]; onAdd: () => void }) {
  const { profile } = useAuth();
  const [viewing, setViewing] = useState<number | null>(null);

  // group by user
  const byUser = new Map<string, Story[]>();
  for (const s of stories) {
    const arr = byUser.get(s.user_id) ?? [];
    arr.push(s);
    byUser.set(s.user_id, arr);
  }
  const groups = Array.from(byUser.entries());

  return (
    <>
      <div className="border-b border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-950">
        <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 py-3">
          <button
            onClick={onAdd}
            className="group flex shrink-0 flex-col items-center gap-1"
            aria-label="Add your story"
          >
            <div className="relative">
              <Avatar profile={profile} size={64} />
              <div className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-white ring-2 ring-white dark:ring-ink-950">
                <Plus size={14} strokeWidth={3} />
              </div>
            </div>
            <span className="max-w-[64px] truncate text-xs font-medium text-ink-700 dark:text-ink-300">
              Your story
            </span>
          </button>

          {groups.map(([userId, userStories], idx) => {
            const p = userStories[0].profile;
            return (
              <button
                key={userId}
                onClick={() => setViewing(idx)}
                className="flex shrink-0 flex-col items-center gap-1"
              >
                <div className="rounded-full bg-gradient-to-br from-brand-500 via-brand-400 to-amber-400 p-[2px]">
                  <div className="rounded-full bg-white p-[2px] dark:bg-ink-950">
                    <Avatar profile={p} size={60} />
                  </div>
                </div>
                <span className="max-w-[64px] truncate text-xs font-medium text-ink-700 dark:text-ink-300">
                  {p?.username ?? 'user'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {viewing !== null && groups[viewing] && (
        <StoryViewer
          groups={groups.map(([, s]) => s)}
          startIndex={viewing}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}

export function StoriesLoader({ reloadKey }: { reloadKey: number }) {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  useEffect(() => {
    if (!user) return;
    fetchStories(user.id).then(setStories);
  }, [user, reloadKey]);
  return <StoriesBar stories={stories} onAdd={() => {}} />;
}

export { X };
