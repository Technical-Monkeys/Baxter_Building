export default function ShieldEmblem({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="shieldGlow" x1="0" y1="0" x2="64" y2="64">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>

      {/* Dashed outer radar ring */}
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke="url(#shieldGlow)"
        strokeWidth="2.5"
        strokeDasharray="6 3"
        opacity="0.8"
      />

      {/* Shield crest outline */}
      <path
        d="M32 6L54 16V33C54 45.5 44.5 54.8 32 59C19.5 54.8 10 45.5 10 33V16L32 6Z"
        fill="#0B1324"
        stroke="url(#shieldGlow)"
        strokeWidth="2.5"
      />

      {/* Center lightning bolt */}
      <path d="M35 19L22 36H34L31 46L44 29H32L35 19Z" fill="url(#shieldGlow)" />
    </svg>
  );
}