interface HeartBalloonSvgProps {
  variant: 'special' | 'deco-rose' | 'deco-champagne' | 'deco-wine' | 'deco-ivory'
  size?: number
  specialIndex?: number
}

const PALETTES = {
  special: {
    c1: '#F9D6DC',
    c2: '#C85374',
    c3: '#792D47',
    stroke: '#EED5A8',
    string: '#EED5A8',
  },
  'deco-rose': {
    c1: '#FADFE4',
    c2: '#E3A4B2',
    c3: '#BD7486',
    stroke: 'rgba(255,248,240,0.45)',
    string: 'rgba(239,207,212,0.55)',
  },
  'deco-champagne': {
    c1: '#FFF5E4',
    c2: '#E8C99B',
    c3: '#C59E63',
    stroke: 'rgba(255,248,240,0.45)',
    string: 'rgba(217,183,126,0.55)',
  },
  'deco-wine': {
    c1: '#B85472',
    c2: '#792D47',
    c3: '#521A2D',
    stroke: 'rgba(239,207,212,0.4)',
    string: 'rgba(239,207,212,0.48)',
  },
  'deco-ivory': {
    c1: '#FFFCF8',
    c2: '#F2DCE0',
    c3: '#D9B2BA',
    stroke: 'rgba(217,183,126,0.45)',
    string: 'rgba(255,248,240,0.45)',
  },
}

export function HeartBalloonSvg({ variant, size = 56, specialIndex }: HeartBalloonSvgProps) {
  const pal = PALETTES[variant]
  const gradId = `balloon-grad-${variant}-${specialIndex ?? 'd'}`
  const isSpecial = variant === 'special'

  return (
    <svg
      width={size}
      height={Math.round(size * 1.28)}
      viewBox="0 0 64 82"
      fill="none"
      className="overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor={pal.c1} />
          <stop offset="52%" stopColor={pal.c2} />
          <stop offset="100%" stopColor={pal.c3} />
        </radialGradient>
      </defs>

      {/* Subtle golden halo behind the 5 special heart balloons */}
      {isSpecial && (
        <circle
          cx="32"
          cy="28"
          r="27"
          fill="#EED5A8"
          fillOpacity="0.24"
          className="animate-twinkle"
        />
      )}

      {/* Gently curved helium string */}
      <path
        d="M32 53 C30 62, 36 69, 31 80"
        stroke={pal.string}
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Balloon knot */}
      <path d="M29 51 L35 51 L32 55 Z" fill={pal.c3} />

      {/* Volumetric Heart Balloon Body */}
      <path
        d="M32 51 C32 51 6 35.5 6 19.8 C6 10.6 13.4 4.5 21.8 4.5 C26.6 4.5 30 6.9 32 10.2 C34 6.9 37.4 4.5 42.2 4.5 C50.6 4.5 58 10.6 58 19.8 C58 35.5 32 51 32 51 Z"
        fill={`url(#${gradId})`}
        stroke={pal.stroke}
        strokeWidth={isSpecial ? '1.6' : '1'}
      />

      {/* Glossy studio highlight */}
      <path
        d="M14 21 C14 14.5 19 10.5 24 10.5"
        stroke="#FFFCF8"
        strokeOpacity={isSpecial ? '0.68' : '0.48'}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Tiny 4-point star glint on special hearts */}
      {isSpecial && (
        <path
          d="M47 9 L48.4 12.6 L52 14 L48.4 15.4 L47 19 L45.6 15.4 L42 14 L45.6 12.6 Z"
          fill="#FFF8F0"
          className="animate-star-glint"
        />
      )}
    </svg>
  )
}
