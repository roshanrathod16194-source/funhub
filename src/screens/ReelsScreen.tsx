import { useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, Music2, MoreHorizontal, Volume2, VolumeX } from 'lucide-react';
import { fetchReels, toggleReelLike } from '../lib/feed';
import type { Reel } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Avatar } from '../components/Avatar';
import { cn, formatCount, stockReel } from '../lib/utils';
import { Loader2 } from 'lucide-react';

export function ReelsScreen({ onOpenProfile }: { onOpenProfile: (id: string) => void }) {
  const { user } = useAuth();
  const [reels, setReels] = useState<Reel[]>([]);
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    fetchReels().then((r) => {
      if (r.length === 0) {
        // fallback demo reels so screen isn't empty
        setReels([
          {
            id: 'demo1',
            user_id: user?.id ?? 'demo',
            video_url: stockReel(0),
            caption: 'Slow mornings ☕',
            audio_title: 'Original audio',
            category: 'lifestyle',
            created_at: new Date().toISOString(),
          },
          {
            id: 'demo2',
            user_id: user?.id ?? 'demo',
            video_url: stockReel(1),
            caption: 'Skatepark sundown',
            audio_title: 'Original audio',
            category: 'sports',
            created_at: new Date().toISOString(),
          },
        ]);
      } else {
        setReels(r);
      }
      setLoading(false);
    });
  }, [user?.id]);

  if (loading) {
    return (
      <div className="grid h-[70vh] place-items-center text-ink-400">
        <Loader2 className="animate-spin" size={28} />
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-64px)] overflow-y-auto bg-black snap-y snap-mandatory no-scrollbar">
      <button
        onClick={() => setMuted((m) => !m)}
        className="fixed right-4 top-20 z-30 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20"
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      {reels.map((r) => (
        <ReelItem key={r.id} reel={r} muted={muted} onOpenProfile={onOpenProfile} />
      ))}
    </div>
  );
}

function ReelItem({ reel, muted, onOpenProfile }: { reel: Reel; muted: boolean; onOpenProfile: (id: string) => void }) {
  const { user, profile } = useAuth();
  const ref = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(reel.like_count ?? 0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const v = ref.current;
    const c = containerRef.current;
    if (!v || !c) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { threshold: 0.6 },
    );
    obs.observe(c);
    return () => obs.disconnect();
  }, []);

  const onLike = async () => {
    if (!user) return;
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => c + (next ? 1 : -1));
    await toggleReelLike(reel.id, user.id, liked, reel.user_id);
  };

  return (
    <div ref={containerRef} className="relative h-[calc(100vh-64px)] w-full snap-start snap-always overflow-hidden bg-black">
      <video
        ref={ref}
        src={reel.video_url}
        loop
        muted={muted}
        playsInline
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

      <div className="absolute bottom-6 left-4 right-20 text-white">
        <div className="mb-3 flex items-center gap-3">
          <button onClick={() => onOpenProfile(reel.user_id)} className="rounded-full bg-white/20 p-[2px]">
            <Avatar profile={reel.profile ?? profile} size={36} />
          </button>
          <button
            onClick={() => onOpenProfile(reel.user_id)}
            className="text-sm font-semibold drop-shadow hover:underline"
          >
            {reel.profile?.username ?? profile?.username ?? 'funhub'}
          </button>
        </div>
        {reel.caption && <p className="text-sm leading-relaxed drop-shadow">{reel.caption}</p>}
        {reel.audio_title && (
          <div className="mt-2 flex items-center gap-2 text-xs text-white/80">
            <Music2 size={12} />
            <span className="truncate">{reel.audio_title}</span>
          </div>
        )}
      </div>

      <div className="absolute bottom-6 right-4 flex flex-col items-center gap-5 text-white">
        <button onClick={onLike} className="flex flex-col items-center gap-1 transition active:scale-90">
          <Heart size={30} fill={liked ? 'currentColor' : 'none'} className={cn(liked && 'text-brand-500')} />
          <span className="text-xs font-semibold">{formatCount(likeCount)}</span>
        </button>
        <button className="flex flex-col items-center gap-1 transition active:scale-90">
          <MessageCircle size={30} />
          <span className="text-xs font-semibold">0</span>
        </button>
        <button className="transition active:scale-90">
          <Send size={28} />
        </button>
        <button onClick={() => setSaved((s) => !s)} className="transition active:scale-90">
          <Bookmark size={26} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className="transition active:scale-90">
          <MoreHorizontal size={26} />
        </button>
      </div>
    </div>
  );
}
