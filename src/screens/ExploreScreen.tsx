import { useEffect, useState } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { fetchExplorePosts, searchProfiles } from '../lib/feed';
import type { Post, Profile } from '../lib/supabase';
import { Avatar } from '../components/Avatar';
import { formatCount } from '../lib/utils';

export function ExploreScreen({ onOpenProfile }: { onOpenProfile: (id: string) => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Profile[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchExplorePosts().then((p) => {
      setPosts(p);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const id = setTimeout(() => {
      searchProfiles(q).then((r) => {
        setResults(r);
        setSearching(false);
      });
    }, 250);
    return () => clearTimeout(id);
  }, [query]);

  return (
    <div className="mx-auto max-w-3xl px-3 py-4">
      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people on FunHub"
          className="fh-input pl-10 pr-10"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {query.trim() ? (
        <div className="space-y-2">
          {searching ? (
            <div className="grid place-items-center py-10 text-ink-400">
              <Loader2 className="animate-spin" size={22} />
            </div>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-400 dark:text-ink-500">No people found for "{query}"</p>
          ) : (
            results.map((p) => (
              <button
                key={p.id}
                onClick={() => onOpenProfile(p.id)}
                className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-soft transition hover:bg-ink-50 dark:bg-ink-900 dark:hover:bg-ink-800"
              >
                <Avatar profile={p} size={48} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900 dark:text-ink-100">{p.username}</p>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{p.full_name ?? ''}</p>
                </div>
              </button>
            ))
          )}
        </div>
      ) : loading ? (
        <div className="grid place-items-center py-20 text-ink-400">
          <Loader2 className="animate-spin" size={26} />
        </div>
      ) : posts.length === 0 ? (
        <p className="py-20 text-center text-sm text-ink-400 dark:text-ink-500">No posts to explore yet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
          {posts.map((p, i) => (
            <button
              key={p.id}
              onClick={() => onOpenProfile(p.user_id)}
              className="group relative aspect-square overflow-hidden rounded-md bg-ink-100 dark:bg-ink-800"
            >
              <img
                src={p.image_url}
                alt={p.caption ?? ''}
                className="h-full w-full object-cover transition group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/30" />
              {i % 5 === 0 && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {formatCount((i + 1) * 17)} likes
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
