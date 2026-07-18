import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { fetchFeedPosts, ensureSeedContent, fetchStories } from '../lib/feed';
import type { Post, Story } from '../lib/supabase';
import { PostCard } from '../components/PostCard';
import { StoriesBar } from '../components/StoriesBar';
import { Logo } from '../components/Logo';
import { Loader2, Camera } from 'lucide-react';

export function HomeScreen({
  onOpenProfile,
  onOpenCreateStory,
}: {
  onOpenProfile: (id: string) => void;
  onOpenCreateStory: () => void;
}) {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    await ensureSeedContent(profile!);
    const [p, s] = await Promise.all([
      fetchFeedPosts(user.id, profile?.interests ?? null),
      fetchStories(user.id),
    ]);
    setPosts(p);
    setStories(s);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return (
    <div className="mx-auto max-w-2xl pb-6">
      <StoriesBar stories={stories} onAdd={onOpenCreateStory} />

      {loading ? (
        <div className="grid place-items-center py-20 text-ink-400">
          <Loader2 className="animate-spin" size={28} />
        </div>
      ) : posts.length === 0 ? (
          <EmptyFeed onOpenCreateStory={onOpenCreateStory} />
      ) : (
        <div className="space-y-6 px-3 py-4 sm:px-4">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} onOpenProfile={onOpenProfile} />
          ))}
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <Logo size={28} withText={false} />
            <p className="text-sm text-ink-400 dark:text-ink-500">You're all caught up</p>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyFeed({ onOpenCreateStory }: { onOpenCreateStory: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
      <div className="grid h-20 w-20 place-items-center rounded-full bg-funhub-soft dark:bg-ink-800">
        <Camera size={36} className="text-brand-500" />
      </div>
      <div>
        <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">Welcome to FunHub</h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Follow people to see their posts here. Or share your first moment.
        </p>
      </div>
      <button onClick={onOpenCreateStory} className="fh-btn-primary">
        Share a story
      </button>
    </div>
  );
}
