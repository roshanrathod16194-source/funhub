type Props = { size?: number; className?: string };

// A friendly animated person SVG used as the avatar fallback when no
// profile picture has been uploaded. Subtle floating + blink animation.
export function AnimatedPerson({ size = 40, className = '' }: Props) {
  return (
    <div
      className={`relative grid place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand-100 to-amber-100 dark:from-ink-800 dark:to-ink-700 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="fh-person-float"
      >
        <defs>
          <linearGradient id="fh-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
          <linearGradient id="fh-head" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        {/* shoulders / body */}
        <path
          d="M20 100 C20 72 35 60 50 60 C65 60 80 72 80 100 Z"
          fill="url(#fh-body)"
        />
        {/* neck */}
        <rect x="44" y="50" width="12" height="14" rx="6" fill="#fbbf24" />
        {/* head */}
        <circle cx="50" cy="36" r="18" fill="url(#fh-head)" />
        {/* hair */}
        <path
          d="M32 32 C32 22 42 16 50 16 C58 16 68 22 68 32 C68 30 62 26 50 26 C38 26 32 30 32 32 Z"
          fill="#7c2d12"
        />
        {/* eyes (blink) */}
        <g className="fh-person-blink">
          <circle cx="43" cy="36" r="2.2" fill="#1e293b" />
          <circle cx="57" cy="36" r="2.2" fill="#1e293b" />
        </g>
        {/* cheeks */}
        <circle cx="40" cy="42" r="2" fill="#fb7185" opacity="0.6" />
        <circle cx="60" cy="42" r="2" fill="#fb7185" opacity="0.6" />
        {/* smile */}
        <path
          d="M44 42 Q50 47 56 42"
          stroke="#9f1239"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}
