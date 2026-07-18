import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, Search, X, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import {
  fetchConversations,
  fetchMessages,
  sendMessage,
  searchProfiles,
} from '../lib/feed';
import { supabase } from '../lib/supabase';
import type { Message, Profile } from '../lib/supabase';
import { Avatar } from '../components/Avatar';
import { cn, timeAgo } from '../lib/utils';

export function MessagesScreen({
  initialOtherId,
  onBack,
  onOpenProfile,
}: {
  initialOtherId?: string | null;
  onBack: () => void;
  onOpenProfile: (id: string) => void;
}) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Array<{ profile?: Profile; last: Message }>>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    fetchConversations(user.id).then((c) => {
      setConversations(c);
      setLoading(false);
    });
  }, [user?.id]);

  useEffect(() => {
    if (initialOtherId) {
      (async () => {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', initialOtherId)
          .maybeSingle();
        if (data) setActive(data as Profile);
      })();
    }
  }, [initialOtherId]);

  useEffect(() => {
    if (!user || !active) return;
    fetchMessages(user.id, active.id).then(setMessages);
  }, [user?.id, active?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const q = search.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const id = setTimeout(() => searchProfiles(q).then(setSearchResults), 250);
    return () => clearTimeout(id);
  }, [search]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !active || !text.trim()) return;
    setBusy(true);
    const t = text.trim();
    setText('');
    const m = await sendMessage(user.id, active.id, t);
    if (m) setMessages((prev) => [...prev, m]);
    setBusy(false);
  };

  if (active) {
    return (
      <div className="flex h-[calc(100vh-64px)] flex-col">
        <header className="flex items-center gap-3 border-b border-ink-100 bg-white px-4 py-3 dark:border-ink-800 dark:bg-ink-950">
          <button onClick={() => setActive(null)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100 dark:hover:bg-ink-800">
            <ArrowLeft size={20} />
          </button>
          <button onClick={() => onOpenProfile(active.id)} className="flex items-center gap-2">
            <Avatar profile={active} size={36} />
            <div className="text-left">
              <p className="text-sm font-semibold text-ink-900 dark:text-ink-100">{active.username}</p>
              <p className="text-xs text-ink-500 dark:text-ink-400">{active.full_name ?? ''}</p>
            </div>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto bg-ink-50 px-4 py-4 dark:bg-ink-950">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            {messages.length === 0 ? (
              <p className="mt-10 text-center text-sm text-ink-400 dark:text-ink-500">Say hi to {active.username} 👋</p>
            ) : (
              messages.map((m) => {
                const mine = m.sender_id === user?.id;
                return (
                  <div key={m.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                    <div
                      className={cn(
                        'max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow-soft',
                        mine ? 'bg-brand-500 text-white' : 'bg-white text-ink-900 dark:bg-ink-800 dark:text-ink-100',
                      )}
                    >
                      {m.text}
                      <div className={cn('mt-0.5 text-[10px]', mine ? 'text-white/70' : 'text-ink-400 dark:text-ink-500')}>
                        {timeAgo(m.created_at)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>
        </div>

        <form onSubmit={send} className="flex items-center gap-2 border-t border-ink-100 bg-white px-4 py-3 dark:border-ink-800 dark:bg-ink-950">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message…"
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
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-4">
      <header className="mb-4 flex items-center gap-3">
        <button onClick={onBack} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100 dark:hover:bg-ink-800">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-display text-xl font-bold text-ink-900 dark:text-ink-100">Messages</h1>
      </header>

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Start a new chat"
          className="fh-input pl-10 pr-10"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {search.trim() ? (
        <div className="space-y-2">
          {searchResults.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400 dark:text-ink-500">No people found.</p>
          ) : (
            searchResults.map((p) => (
              <button
                key={p.id}
                onClick={() => setActive(p)}
                className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-soft hover:bg-ink-50 dark:bg-ink-900 dark:hover:bg-ink-800"
              >
                <Avatar profile={p} size={44} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900 dark:text-ink-100">{p.username}</p>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{p.full_name ?? ''}</p>
                </div>
              </button>
            ))
          )}
        </div>
      ) : loading ? (
        <div className="grid place-items-center py-16 text-ink-400 dark:text-ink-500">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-funhub-soft dark:bg-ink-800">
            <Send size={26} className="text-brand-500" />
          </div>
          <p className="text-sm text-ink-500 dark:text-ink-400">No conversations yet. Search to start chatting.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {conversations.map(({ profile: p, last }) =>
            p ? (
              <button
                key={p.id}
                onClick={() => setActive(p)}
                className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-ink-50 dark:hover:bg-ink-900"
              >
                <Avatar profile={p} size={48} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900 dark:text-ink-100">{p.username}</p>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{last.text}</p>
                </div>
                <span className="text-xs text-ink-400 dark:text-ink-500">{timeAgo(last.created_at)}</span>
              </button>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
