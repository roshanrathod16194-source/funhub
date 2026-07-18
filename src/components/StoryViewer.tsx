import { useEffect, useState, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Story } from '../lib/supabase';
import { Avatar } from './Avatar';
import { timeAgo } from '../lib/utils';

export function StoryViewer({
  groups,
  startIndex,
  onClose,
}: {
  groups: Story[][];
  startIndex: number;
  onClose: () => void;
}) {
  const [groupIdx, setGroupIdx] = useState(startIndex);
  const [storyIdx, setStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const current = groups[groupIdx]?.[storyIdx];

  const next = useCallback(() => {
    const g = groups[groupIdx];
    if (!g) return;
    if (storyIdx < g.length - 1) {
      setStoryIdx((i) => i + 1);
      setProgress(0);
    } else if (groupIdx < groups.length - 1) {
      setGroupIdx((i) => i + 1);
      setStoryIdx(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [groups, groupIdx, storyIdx, onClose]);

  const prev = useCallback(() => {
    if (storyIdx > 0) {
      setStoryIdx((i) => i - 1);
      setProgress(0);
    } else if (groupIdx > 0) {
      const g = groups[groupIdx - 1];
      setGroupIdx((i) => i - 1);
      setStoryIdx(g.length - 1);
      setProgress(0);
    }
  }, [groups, groupIdx, storyIdx]);

  useEffect(() => {
    setStoryIdx(0);
    setProgress(0);
  }, [groupIdx]);

  useEffect(() => {
    setProgress(0);
  }, [storyIdx]);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          next();
          return 0;
        }
        return p + 100 / (5000 / 50);
      });
    }, 50);
    return () => clearInterval(id);
  }, [next, current?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, onClose]);

  if (!current) {
    onClose();
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in">
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
      >
        <X size={20} />
      </button>

      {groupIdx > 0 && (
        <button
          onClick={prev}
          className="absolute left-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <ChevronLeft size={20} />
        </button>
      )}
      {groupIdx < groups.length - 1 && (
        <button
          onClick={next}
          className="absolute right-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <ChevronRight size={20} />
        </button>
      )}

      <div className="relative w-full max-w-md">
        <div className="absolute left-4 right-4 top-4 z-10 flex gap-1">
          {groups[groupIdx].map((_, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-white transition-[width] duration-75"
                style={{ width: i < storyIdx ? '100%' : i === storyIdx ? `${progress}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        <div className="absolute left-4 right-4 top-8 z-10 flex items-center gap-2">
          <Avatar profile={current.profile} size={36} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">{current.profile?.username}</p>
            <p className="text-xs text-white/70">{timeAgo(current.created_at)} ago</p>
          </div>
        </div>

        <div
          className="aspect-[9/16] max-h-[85vh] w-full overflow-hidden rounded-2xl bg-ink-900"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            if (x < rect.width / 2) prev();
            else next();
          }}
        >
          {current.media_type === 'video' ? (
            <video src={current.media_url} autoPlay muted playsInline className="h-full w-full object-cover" />
          ) : (
            <img src={current.media_url} alt="story" className="h-full w-full object-cover" />
          )}
        </div>
      </div>
    </div>
  );
}
