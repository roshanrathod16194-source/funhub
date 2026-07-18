import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, MapPin } from 'lucide-react';
import type { Post } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Avatar } from './Avatar';
import { cn, timeAgo, formatCount } from '../lib/utils';
import { toggleLike, addComment, fetchComments } from '../lib/feed';
import { CommentSheet } from './CommentSheet';
import { categoryIcon, categoryLabel } from '../lib/categories';

export function PostCard({ post, onOpenProfile }: { post: Post; onOpenProfile?: (id: string) => void }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.liked_by_me ?? false);
  const [likeCount, setLikeCount] = useState(post.like_count ?? 0);
  const [showHeart, setShowHeart] = useState(false);
  const [commentCount, setCommentCount] = useState(post.comment_count ?? 0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const onLike = async () => {
    if (!user) return;
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c) => c + (newLiked ? 1 : -1));
    await toggleLike(post.id, user.id, liked, post.user_id);
  };

  const onDoubleTap = () => {
    if (!liked) {
      setLiked(true);
      setLikeCount((c) => c + 1);
      if (user) toggleLike(post.id, user.id, false, post.user_id);
    }
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 700);
  };

  const onCommentAdded = async (text: string) => {
    if (!user) return;
    const c = await addComment(post.id, user.id, text, post.user_id);
    if (c) setCommentCount((n) => n + 1);
  };

  return (
    <article className="fh-card overflow-hidden">
      <header className="flex items-center gap-3 px-4 py-3">
        <button onClick={() => onOpenProfile?.(post.user_id)} className="rounded-full bg-gradient-to-br from-brand-500 to-amber-400 p-[2px]">
          <div className="rounded-full bg-white p-[2px] dark:bg-ink-900">
            <Avatar profile={post.profile} size={36} />
          </div>
        </button>
        <div className="flex-1 min-w-0">
          <button
            onClick={() => onOpenProfile?.(post.user_id)}
            className="block max-w-full truncate text-sm font-semibold text-ink-900 hover:underline dark:text-ink-100"
          >
            {post.profile?.username ?? 'user'}
          </button>
          {post.location && (
            <div className="flex items-center gap-1 text-xs text-ink-500 dark:text-ink-400">
              <MapPin size={11} />
              <span className="truncate">{post.location}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          {post.category && (() => {
            const Icon = categoryIcon(post.category);
            return (
              <span className="inline-flex items-center gap-1 rounded-full bg-funhub-soft px-2 py-1 text-[11px] font-semibold text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                <Icon size={11} />
                {categoryLabel(post.category)}
              </span>
            );
          })()}
        </div>
        <button className="text-ink-400 hover:text-ink-700 dark:text-ink-500 dark:hover:text-ink-200">
          <MoreHorizontal size={20} />
        </button>
      </header>

      <div className="relative bg-ink-100 dark:bg-ink-800" onDoubleClick={onDoubleTap}>
        <img src={post.image_url} alt={post.caption ?? 'post'} className="aspect-square w-full object-cover" loading="lazy" />
        {showHeart && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <Heart size={120} className="text-white/90 animate-heart" fill="currentColor" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 px-4 py-3">
        <button onClick={onLike} className="transition-transform active:scale-90">
          <Heart
            size={26}
            className={cn(liked ? 'text-brand-500' : 'text-ink-700 dark:text-ink-200', 'transition')}
            fill={liked ? 'currentColor' : 'none'}
          />
        </button>
        <button onClick={() => setSheetOpen(true)} className="transition-transform active:scale-90 text-ink-700 dark:text-ink-200">
          <MessageCircle size={26} />
        </button>
        <button className="transition-transform active:scale-90 text-ink-700 dark:text-ink-200">
          <Send size={26} />
        </button>
        <button
          onClick={() => setSaved((s) => !s)}
          className="ml-auto transition-transform active:scale-90 text-ink-700 dark:text-ink-200"
        >
          <Bookmark size={24} fill={saved ? 'currentColor' : 'none'} className={saved ? 'text-ink-900 dark:text-white' : ''} />
        </button>
      </div>

      <div className="px-4 pb-4">
        {likeCount > 0 && (
          <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">{formatCount(likeCount)} likes</p>
        )}
        {post.caption && (
          <p className="mt-1 text-sm text-ink-800 dark:text-ink-200">
            <button
              onClick={() => onOpenProfile?.(post.user_id)}
              className="mr-2 font-semibold text-ink-900 hover:underline dark:text-ink-100"
            >
              {post.profile?.username}
            </button>
            {post.caption}
          </p>
        )}
        {commentCount > 0 && (
          <button
            onClick={() => setSheetOpen(true)}
            className="mt-1 text-sm text-ink-500 hover:text-ink-700 dark:text-ink-400 dark:hover:text-ink-200"
          >
            View all {commentCount} comments
          </button>
        )}
        <p className="mt-1 text-xs text-ink-400 dark:text-ink-500">{timeAgo(post.created_at)} ago</p>
      </div>

      {sheetOpen && (
        <CommentSheet
          post={post}
          onClose={() => setSheetOpen(false)}
          onAddComment={onCommentAdded}
          fetchComments={() => fetchComments(post.id)}
        />
      )}
    </article>
  );
}
