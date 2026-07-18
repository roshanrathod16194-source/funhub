import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import {
  fetchProfileById,
  fetchProfilePosts,
  fetchProfileReels,
  fetchFollowStats,
  isFollowing,
  toggleFollow,
} from '../lib/feed';
import type { Post, Reel } from '../lib/supabase';
import { Avatar } from '../components/Avatar';
import { Logo } from '../components/Logo';
import { cn, formatCount } from '../lib/utils';
import { Grid3x3, Film, Settings, ArrowLeft, UserPlus, Loader2, MessageCircle, Bookmark, Edit3 } from 'lucide-react';
import { EditProfileModal } from '../components/EditProfileModal';
import { ThemeToggle } from '../components/ThemeToggle';
import { supabase } from '../lib/supabase';

export function ProfileScreen({
  userId,
  onBack,
  onOpenMessages,
}: {
  userId: string;
  onBack?: () => void;
  onOpenMessages?: (otherId: string) => void;
}) {
  const { user: me, profile: myProfile, signOut, refreshProfile } = useAuth();
  const [profile, setProfile] = useState(myProfile);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [stats, setStats] = useState({ followers: 0, following: 0 });
  const [following, setFollowing] = useState(false);
  const [tab, setTab] = useState<'posts' | 'reels'>('posts');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const isMe = me?.id === userId;

  useEffect(() => {
    (async () => {
      setLoading(true);
      const p = isMe ? myProfile : await fetchProfileById(userId);
      setProfile(p);
      const [ps, rs, st, f] = await Promise.all([
        fetchProfilePosts(userId),
        fetchProfileReels(userId),
        fetchFollowStats(userId),
        me ? isFollowing(me.id, userId) : Promise.resolve(false),
      ]);
      setPosts(ps);
      setReels(rs);
      setStats(st);
      setFollowing(f);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, me?.id]);

  const onToggleFollow = async () => {
    if (!me) return;
    const next = !following;
    setFollowing(next);
    setStats((s) => ({ ...s, followers: s.followers + (next ? 1 : -1) }));
    await toggleFollow(me.id, userId, following);
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-20 text-ink-400">
        <Loader2 className="animate-spin" size={26} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-6">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-ink-100 bg-white/90 px-4 py-3 backdrop-blur dark:border-ink-800 dark:bg-ink-950/80">
        {onBack && (
          <button onClick={onBack} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100 dark:hover:bg-ink-800">
            <ArrowLeft size={20} />
          </button>
        )}
        <h1 className="flex-1 truncate font-display text-lg font-bold text-ink-900 dark:text-ink-100">
          {profile?.username ?? 'user'}
        </h1>
        {isMe && (
          <>
            <ThemeToggle className="h-9 w-9" />
            <button
              onClick={() => setEditing(true)}
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100 text-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
            >
              <Settings size={20} />
            </button>
          </>
        )}
      </header>

      <div className="px-4 py-6">
        <div className="flex items-center gap-6">
          <div className="rounded-full bg-gradient-to-br from-brand-500 to-amber-400 p-[3px]">
            <div className="rounded-full bg-white p-[2px] dark:bg-ink-950">
              <Avatar profile={profile} size={88} />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold text-ink-900 dark:text-ink-100">{profile?.full_name ?? profile?.username}</h2>
            </div>
            <div className="mt-3 flex items-center gap-6 text-sm">
              <div>
                <span className="font-bold text-ink-900 dark:text-ink-100">{posts.length}</span>{' '}
                <span className="text-ink-500 dark:text-ink-400">posts</span>
              </div>
              <div>
                <span className="font-bold text-ink-900 dark:text-ink-100">{formatCount(stats.followers)}</span>{' '}
                <span className="text-ink-500 dark:text-ink-400">followers</span>
              </div>
              <div>
                <span className="font-bold text-ink-900 dark:text-ink-100">{formatCount(stats.following)}</span>{' '}
                <span className="text-ink-500 dark:text-ink-400">following</span>
              </div>
            </div>
          </div>
        </div>

        {profile?.bio && <p className="mt-4 text-sm text-ink-700 dark:text-ink-300">{profile.bio}</p>}
        {profile?.website && (
          <a
            href={profile.website}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            {profile.website}
          </a>
        )}

        <div className="mt-5 flex gap-2">
          {isMe ? (
            <>
              <button onClick={() => setEditing(true)} className="fh-btn-ghost flex-1">
                <Edit3 size={16} /> Edit profile
              </button>
              <button onClick={signOut} className="fh-btn-ghost">
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onToggleFollow}
                className={cn('flex-1', following ? 'fh-btn-ghost' : 'fh-btn-primary')}
              >
                {following ? 'Following' : 'Follow'}
              </button>
              <button
                onClick={() => onOpenMessages?.(userId)}
                className="fh-btn-ghost"
              >
                <MessageCircle size={16} /> Message
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex border-b border-ink-100 dark:border-ink-800">
        <TabBtn active={tab === 'posts'} onClick={() => setTab('posts')} icon={<Grid3x3 size={20} />} label="Posts" />
        <TabBtn active={tab === 'reels'} onClick={() => setTab('reels')} icon={<Film size={20} />} label="Reels" />
      </div>

      <div className="px-1 pt-1">
        {tab === 'posts' ? (
          posts.length === 0 ? (
            <EmptyState label="No posts yet" />
          ) : (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((p) => (
                <div key={p.id} className="relative aspect-square overflow-hidden rounded bg-ink-100 dark:bg-ink-800">
                  <img src={p.image_url} alt={p.caption ?? ''} className="h-full w-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          )
        ) : reels.length === 0 ? (
          <EmptyState label="No reels yet" />
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {reels.map((r) => (
              <div key={r.id} className="relative aspect-[9/16] overflow-hidden rounded bg-ink-900">
                <video src={r.video_url} muted className="h-full w-full object-cover" />
                <div className="absolute bottom-1 left-1 flex items-center gap-1 text-xs font-semibold text-white">
                  <Film size={12} /> 0
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && profile && (
        <EditProfileModal
          profile={profile}
          onClose={() => setEditing(false)}
          onSaved={async () => {
            await refreshProfile();
            setProfile((await fetchProfileById(profile.id)) ?? profile);
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-1 items-center justify-center gap-2 py-3 text-sm font-semibold transition',
        active
          ? 'border-b-2 border-ink-900 text-ink-900 dark:border-ink-100 dark:text-ink-100'
          : 'text-ink-400 hover:text-ink-700 dark:text-ink-500 dark:hover:text-ink-200',
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-funhub-soft dark:bg-ink-800">
        <Bookmark size={28} className="text-brand-500" />
      </div>
      <p className="text-sm text-ink-500 dark:text-ink-400">{label}</p>
    </div>
  );
}

export { supabase, Logo, UserPlus };
