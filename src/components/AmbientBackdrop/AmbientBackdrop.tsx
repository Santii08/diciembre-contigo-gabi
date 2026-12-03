import { useMemo } from 'react'

interface AmbientBackdropProps {
  paused: boolean
}

const ORGANIC_STARS = [
  { top: '9%', left: '19%', size: 12, delay: '0s', duration: '6.2s' },
  { top: '16%', left: '78%', size: 14, delay: '1.8s', duration: '5.4s' },
  { top: '28%', left: '8%', size: 9, delay: '3.1s', duration: '6.8s' },
  { top: '42%', left: '91%', size: 11, delay: '0.9s', duration: '5.9s' },
  { top: '63%', left: '6%', size: 13, delay: '2.4s', duration: '6.4s' },
  { top: '76%', left: '84%', size: 10, delay: '4.0s', duration: '5.6s' },
  { top: '87%', left: '22%', size: 12, delay: '1.3s', duration: '6.1s' },
]

export function AmbientBackdrop({ paused }: AmbientBackdropProps) {
  const snowflakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const depth = i % 3 // 0 = far, 1 = mid, 2 = near
        return {
          id: i,
          left: `${(i * 5.7 + (i % 4) * 3.1) % 97}%`,
          size: depth === 0 ? 3 : depth === 1 ? 5 : 6.5,
          duration: depth === 0 ? 18 + (i % 4) * 2.5 : depth === 1 ? 14 + (i % 4) * 2 : 11 + (i % 3) * 1.8,
          delay: -((i * 2.3) % 16),
          driftAlt: i % 2 === 1,
          isGold: i % 6 === 0,
          opacity: depth === 0 ? 0.42 : depth === 1 ? 0.62 : 0.78,
        }
      }),
    [],
  )

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-clip ${
        paused ? 'paused-animations' : ''
      }`}
    >
      {/* Subtle handmade paper grain SVG overlay */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.032]" xmlns="http://www.w3.org/2000/svg">
        <filter id="artisan-paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#artisan-paper-grain)" />
      </svg>

      {/* Top-left: Pine sprig, winter berries & delicate tulip */}
      <svg
        className="absolute -top-4 -left-4 h-56 w-56 opacity-75 sm:h-72 sm:w-72"
        viewBox="0 0 240 240"
        fill="none"
      >
        {/* Pine branch */}
        <path
          d="M12 18 C52 46, 86 68, 128 92"
          stroke="#456556"
          strokeOpacity="0.48"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {[
          'M34 32 L22 52',
          'M46 40 L60 24',
          'M62 50 L48 74',
          'M78 60 L96 42',
          'M96 72 L82 96',
          'M112 82 L130 68',
        ].map((d, idx) => (
          <path
            key={idx}
            d={d}
            stroke="#2E473B"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ))}
        {/* Soft tulip stem & petals */}
        <path
          d="M28 164 C36 126, 48 98, 66 72"
          stroke="#792D47"
          strokeOpacity="0.28"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M66 72 C53 76, 47 64, 52 52 C59 57, 63 62, 66 72 Z"
          fill="#EFCFD4"
          fillOpacity="0.6"
        />
        <path
          d="M66 72 C79 74, 86 62, 81 50 C74 56, 70 62, 66 72 Z"
          fill="#792D47"
          fillOpacity="0.22"
        />
        {/* Winter berries */}
        <circle cx="88" cy="64" r="4" fill="#792D47" fillOpacity="0.45" />
        <circle cx="96" cy="71" r="3.2" fill="#792D47" fillOpacity="0.35" />
        <circle cx="144" cy="46" r="2.2" fill="#D9B77E" fillOpacity="0.8" />
      </svg>

      {/* Top-right: Crescent moon & delicate cedar tip */}
      <svg
        className="absolute -top-2 -right-2 h-48 w-48 opacity-75 sm:h-64 sm:w-64"
        viewBox="0 0 220 220"
        fill="none"
      >
        <path
          d="M148 34 A 24 24 0 1 0 176 66 A 19 19 0 1 1 148 34 Z"
          fill="#D9B77E"
          fillOpacity="0.45"
          stroke="#AE874A"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <path
          d="M210 18 C178 44, 152 68, 126 98"
          stroke="#456556"
          strokeOpacity="0.35"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="116" cy="48" r="1.8" fill="#D9B77E" />
        <circle cx="182" cy="108" r="2" fill="#792D47" fillOpacity="0.32" />
      </svg>

      {/* Bottom-right: Botanical lily & tulip silhouette */}
      <svg
        className="absolute -right-6 -bottom-6 h-60 w-60 opacity-70 sm:h-76 sm:w-76"
        viewBox="0 0 240 240"
        fill="none"
      >
        <path
          d="M204 228 C184 176, 162 138, 134 104"
          stroke="#792D47"
          strokeOpacity="0.22"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M134 104 C118 118, 114 140, 128 156 C140 142, 142 122, 134 104 Z"
          fill="#EFCFD4"
          fillOpacity="0.55"
        />
        <path
          d="M134 104 C152 108, 166 122, 160 142 C146 134, 138 120, 134 104 Z"
          fill="#D9B77E"
          fillOpacity="0.28"
        />
        <path
          d="M180 218 C172 186, 178 164, 192 146"
          stroke="#456556"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-left: Holly leaves & gold berries */}
      <svg
        className="absolute -bottom-4 -left-4 h-48 w-48 opacity-65 sm:h-60 sm:w-60"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M14 186 C42 156, 70 138, 102 126"
          stroke="#456556"
          strokeOpacity="0.36"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M48 156 C44 138, 56 126, 72 130 C66 144, 58 152, 48 156 Z"
          fill="#2E473B"
          fillOpacity="0.2"
        />
        <circle cx="76" cy="142" r="3.5" fill="#792D47" fillOpacity="0.36" />
        <circle cx="85" cy="148" r="2.8" fill="#D9B77E" fillOpacity="0.65" />
      </svg>

      {/* Organic twinkling 4-point brass stars */}
      {ORGANIC_STARS.map((star, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          className="animate-star-glint absolute"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        >
          <path
            d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
            fill="#D9B77E"
          />
        </svg>
      ))}

      {/* Delicate multi-depth falling snow */}
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className={`${flake.driftAlt ? 'animate-snow-drift' : 'animate-snow'} absolute top-0 rounded-full`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            backgroundColor: flake.isGold ? '#D9B77E' : '#FFFCF8',
            boxShadow: flake.isGold
              ? '0 0 8px rgba(217, 183, 126, 0.7)'
              : '0 0 5px rgba(239, 207, 212, 0.8)',
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
