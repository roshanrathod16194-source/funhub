import { useState } from 'react';
import { ImagePlus, Loader2, MapPin, X, Film } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { stockImage, stockReel, cn } from '../lib/utils';
import { CATEGORIES } from '../lib/categories';

export function CreateScreen({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const [tab, setTab] = useState<'post' | 'reel' | 'story'>('post');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('lifestyle');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickStock = () => {
    if (tab === 'reel') {
      setVideoUrl(stockReel(Math.floor(Math.random() * 4)));
    } else {
      setImageUrl(stockImage(Math.floor(Math.random() * 12)));
    }
  };

  const onUpload = async (file: File) => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const ext = file.name.split('.').pop() ?? 'jpg';
      const bucket = tab === 'reel' ? 'reels' : 'posts';
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
      if (upErr) {
        // fallback to stock
        pickStock();
      } else {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        if (tab === 'reel') setVideoUrl(data.publicUrl);
        else setImageUrl(data.publicUrl);
      }
    } catch {
      pickStock();
    }
    setBusy(false);
  };

  const submit = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      if (tab === 'post') {
        if (!imageUrl) {
          setError('Pick or upload an image first.');
          setBusy(false);
          return;
        }
        const { error: e } = await supabase.from('posts').insert({
          user_id: user.id,
          image_url: imageUrl,
          caption: caption.trim() || null,
          location: location.trim() || null,
          category,
        });
        if (e) throw e;
      } else if (tab === 'reel') {
        if (!videoUrl) {
          setError('Pick or upload a video first.');
          setBusy(false);
          return;
        }
        const { error: e } = await supabase.from('reels').insert({
          user_id: user.id,
          video_url: videoUrl,
          caption: caption.trim() || null,
          audio_title: 'Original audio',
          category,
        });
        if (e) throw e;
      } else {
        if (!imageUrl) {
          setError('Pick or upload an image for your story.');
          setBusy(false);
          return;
        }
        const { error: e } = await supabase.from('stories').insert({
          user_id: user.id,
          media_url: imageUrl,
          media_type: 'image',
        });
        if (e) throw e;
      }
      onDone();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-ink-900 dark:text-ink-100">Create</h1>
        <button onClick={onDone} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink-100 dark:hover:bg-ink-800">
          <X size={20} />
        </button>
      </header>

      <div className="mb-4 flex gap-1 rounded-xl bg-ink-100 p-1 dark:bg-ink-800">
        {(['post', 'reel', 'story'] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setImageUrl('');
              setVideoUrl('');
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition ${
              tab === t
                ? 'bg-white text-ink-900 shadow-soft dark:bg-ink-900 dark:text-ink-100'
                : 'text-ink-500 dark:text-ink-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="fh-card overflow-hidden">
        <div className="relative aspect-square bg-ink-100 dark:bg-ink-800">
          {tab === 'reel' ? (
            videoUrl ? (
              <video src={videoUrl} className="h-full w-full object-cover" muted controls />
            ) : (
              <EmptyMedia onPick={pickStock} onUpload={onUpload} icon={<Film size={36} />} label="Pick a reel" />
            )
          ) : imageUrl ? (
            <img src={imageUrl} alt="preview" className="h-full w-full object-cover" />
          ) : (
            <EmptyMedia onPick={pickStock} onUpload={onUpload} icon={<ImagePlus size={36} />} label="Pick a photo" />
          )}
        </div>

        <div className="space-y-3 p-4">
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption…"
            className="fh-input min-h-[88px] resize-none"
          />
          {tab === 'post' && (
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Add location"
                className="fh-input pl-9"
              />
            </div>
          )}

          {tab !== 'story' && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-ink-600 dark:text-ink-300">Category</p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((c) => {
                  const Icon = c.icon;
                  const active = category === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setCategory(c.key)}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                        active
                          ? 'border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/40 dark:text-brand-300'
                          : 'border-ink-200 bg-white text-ink-600 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700',
                      )}
                    >
                      <Icon size={13} />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-100">
              {error}
            </div>
          )}

          <button onClick={submit} disabled={busy} className="fh-btn-primary w-full">
            {busy ? <Loader2 size={16} className="animate-spin" /> : null}
            Share {tab}
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyMedia({
  onPick,
  onUpload,
  icon,
  label,
}: {
  onPick: () => void;
  onUpload: (f: File) => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="flex flex-col items-center gap-3 text-ink-400 dark:text-ink-500">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-white shadow-soft text-brand-500 dark:bg-ink-900 dark:shadow-none">
          {icon}
        </div>
        <p className="text-sm">Upload your media or pick a sample.</p>
        <div className="flex gap-2">
          <button onClick={onPick} className="fh-btn-ghost">
            {label}
          </button>
          <label className="fh-btn-primary cursor-pointer">
            Upload
            <input
              type="file"
              accept={label.includes('reel') ? 'video/*' : 'image/*'}
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
