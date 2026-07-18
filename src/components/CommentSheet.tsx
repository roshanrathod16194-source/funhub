import { useEffect, useState } from 'react';
import { X, Send } from 'lucide-react';
import type { Post, Comment } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Avatar } from './Avatar';
import { timeAgo } from '../lib/utils';

export function CommentSheet({
  post,
  onClose,
  onAddComment,
  fetchComments,
}: {
  post: Post;
  onClose: () => void;
  onAddComment: (text: string) => Promise<void>;
  fetchComments: () => Promise<Comment[]>;
}) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchComments().then((c) => {
      setComments(c);
      setLoading(false);
    });
  }, [fetchComments]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    setBusy(true);
    const t = text.trim();
    setText('');
    await onAddComment(t);
    const fresh = await fetchComments();
    setComments(fresh);
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div
        className="flex h-[80vh] w-full max-w-md flex-col rounded-t-3xl bg-white animate-slide-up dark:bg-ink-900"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-ink-100">Comments</h3>
          <button onClick={onClose} className="text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-200">
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {post.caption && (
            <div className="mb-4 flex gap-3">
              <Avatar profile={post.profile} size={36} />
              <div className="flex-1">
                <p className="text-sm text-ink-800 dark:text-ink-200">
                  <span className="mr-2 font-semibold text-ink-900 dark:text-ink-100">{post.profile?.username}</span>
                  {post.caption}
                </p>
                <p className="mt-0.5 text-xs text-ink-400 dark:text-ink-500">{timeAgo(post.created_at)} ago</p>
              </div>
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center text-sm text-ink-400 dark:text-ink-500">Loading comments…</p>
          ) : comments.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400 dark:text-ink-500">No comments yet. Start the conversation.</p>
          ) : (
            <div className="space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-3">
                  <Avatar profile={c.profile} size={36} />
                  <div className="flex-1">
                    <p className="text-sm text-ink-800 dark:text-ink-200">
                      <span className="mr-2 font-semibold text-ink-900 dark:text-ink-100">{c.profile?.username}</span>
                      {c.text}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-400 dark:text-ink-500">{timeAgo(c.created_at)} ago</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 border-t border-ink-100 px-4 py-3 dark:border-ink-800">
          <Avatar profile={profile} size={32} />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment…"
            className="flex-1 rounded-full bg-ink-100 px-4 py-2.5 text-sm outline-none focus:bg-ink-50 focus:ring-2 focus:ring-brand-100 dark:bg-ink-800 dark:text-ink-100 dark:placeholder:text-ink-500 dark:focus:bg-ink-700 dark:focus:ring-brand-900/40"
          />
          <button
            type="submit"
            disabled={!text.trim() || busy}
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-500 text-white disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
