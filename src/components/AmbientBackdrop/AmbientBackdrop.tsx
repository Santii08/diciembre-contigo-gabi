import { useMemo } from 'react'

interface AmbientBackdropProps {
  paused: boolean
}

export function AmbientBackdrop({ paused }: AmbientBackdropProps) {
  const snowflakes = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${(i * 4.7 + (i % 3) * 2.1) % 98}%`,
        size: 4 + (i % 4) * 2,
        duration: 11 + (i % 6) * 2.4,
        delay: -((i * 1.9) % 14),
        isGold: i % 5 === 0,
      })),
    [],
  )

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-clip ${
        paused ? 'paused-animations' : ''
      }`}
    >
      {/* Subtle botanical corner accents */}
      <svg
        className="absolute -top-10 -left-10 h-64 w-64 text-rosa/40 opacity-50"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M30 160 C55 110, 70 70, 95 30"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M95 30 C82 52, 72 60, 60 56 C70 42, 82 32, 95 30 Z"
          fill="#E8B9C4"
          fillOpacity="0.45"
        />
        <path
          d="M95 30 C106 50, 118 58, 130 52 C122 38, 108 31, 95 30 Z"
          fill="#762D45"
          fillOpacity="0.2"
        />
        <circle cx="140" cy="44" r="2.5" fill="#D6B16D" />
        <circle cx="48" cy="84" r="2" fill="#D6B16D" />
      </svg>

      <svg
        className="absolute -bottom-8 -right-8 h-72 w-72 text-dorado/30 opacity-60"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M170 40 C145 88, 128 130, 105 170"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M105 170 C90 144, 96 122, 115 114 C122 135, 118 156, 105 170 Z"
          fill="#E8B9C4"
          fillOpacity="0.38"
        />
        <circle cx="62" cy="148" r="2.5" fill="#D6B16D" />
      </svg>

      {/* Snowflakes & Golden Sparks */}
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className="animate-snow absolute top-0 rounded-full"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            backgroundColor: flake.isGold ? '#D6B16D' : '#FFFCF8',
            boxShadow: flake.isGold
              ? '0 0 8px rgba(214, 177, 109, 0.75)'
              : '0 0 6px rgba(232, 185, 196, 0.85)',
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
