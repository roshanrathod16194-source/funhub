import { Camera } from 'lucide-react';

export function Logo({ size = 36, withText = true }: { size?: number; withText?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="relative grid place-items-center rounded-2xl bg-funhub-gradient shadow-pop"
        style={{ width: size, height: size }}
      >
        <Camera size={size * 0.55} className="text-white" strokeWidth={2.5} />
        <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-amber-300 ring-2 ring-white" />
      </div>
      {withText && (
        <span className="font-display text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white">
          Fun<span className="text-brand-500">Hub</span>
        </span>
      )}
    </div>
  );
}
