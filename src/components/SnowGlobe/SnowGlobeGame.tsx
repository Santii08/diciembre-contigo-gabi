import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DAY_22_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface SnowGlobeGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

const GLOBE_FLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  cx: 55 + ((i * 23) % 150),
  cy: 55 + ((i * 31) % 120),
  r: 1.8 + (i % 3),
}))

export function SnowGlobeGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: SnowGlobeGameProps) {
  const [shaken, setShaken] = useState(alreadyCompleted)
  const [shakeTick, setShakeTick] = useState(0)

  const handleShake = () => {
    setShakeTick((t) => t + 1)
    setShaken(true)
    soundEngine.playWinSparkle()
    onComplete()
  }

  return (
    <div className="space-y-6 text-center">
      <motion.div
        key={shakeTick}
        animate={
          shakeTick > 0
            ? { rotate: [0, -7, 7, -5, 4, 0], y: [0, -6, 3, -3, 0] }
            : {}
        }
        transition={{ duration: 0.65 }}
        className="mx-auto flex max-w-xs flex-col items-center"
      >
        <button
          type="button"
          onClick={handleShake}
          aria-label="Agitar globo de nieve navideño"
          className="cursor-pointer rounded-full focus-visible:outline-offset-4"
        >
          <svg viewBox="0 0 260 285" className="h-64 w-64 drop-shadow-xl sm:h-72 sm:w-72" fill="none">
            <defs>
              <clipPath id="globe-clip">
                <circle cx="130" cy="122" r="102" />
              </clipPath>
              <radialGradient id="sky-grad" cx="50%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#6D2841" />
                <stop offset="100%" stopColor="#2C101C" />
              </radialGradient>
            </defs>

            {/* Glass Sphere */}
            <circle cx="130" cy="122" r="104" fill="url(#sky-grad)" stroke="#D6B16D" strokeWidth="3.5" />

            <g clipPath="url(#globe-clip)">
              {/* Snow hill */}
              <ellipse cx="130" cy="212" rx="115" ry="36" fill="#FFFCF8" />

              {/* Stars & twinkling lights */}
              {shaken &&
                [
                  [70, 62],
                  [105, 42],
                  [162, 48],
                  [195, 76],
                  [62, 118],
                  [198, 122],
                ].map(([x, y], i) => (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="2.4"
                    fill="#EBD19E"
                    className="animate-twinkle"
                    style={{ animationDelay: `${i * 0.25}s` }}
                  />
                ))}

              {/* Cozy little house (revealed clearly when shaken) */}
              <motion.g
                initial={false}
                animate={{ opacity: shaken ? 1 : 0.35, scale: shaken ? 1 : 0.94 }}
                transition={{ duration: 0.5 }}
              >
                {/* House body */}
                <rect x="96" y="138" width="68" height="48" rx="4" fill="#FFF8F0" stroke="#762D45" strokeWidth="2" />
                {/* Roof */}
                <path d="M84 142 L130 106 L176 142 Z" fill="#762D45" stroke="#D6B16D" strokeWidth="2" />
                {/* Door */}
                <rect x="122" y="160" width="16" height="26" rx="2" fill="#B18A44" />
                {/* Warm lit windows */}
                <rect x="104" y="150" width="12" height="12" rx="2" fill="#EBD19E" />
                <rect x="144" y="150" width="12" height="12" rx="2" fill="#EBD19E" />
                {/* Heart above the house */}
                {shaken && (
                  <motion.path
                    d="M130 92 C130 92 117 83 117 74 C117 69 121 66 125 66 C127.6 66 129.3 67.4 130 69 C130.7 67.4 132.4 66 135 66 C139 66 143 69 143 74 C143 83 130 92 130 92 Z"
                    fill="#E8B9C4"
                    stroke="#D6B16D"
                    strokeWidth="1.4"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  />
                )}
              </motion.g>

              {/* Swirling Snowflakes */}
              {shaken &&
                GLOBE_FLAKES.map((f) => (
                  <motion.circle
                    key={`${shakeTick}-${f.id}`}
                    cx={f.cx}
                    cy={f.cy}
                    r={f.r}
                    fill="#FFFCF8"
                    initial={{ y: -35, opacity: 0.95 }}
                    animate={{ y: 52, opacity: [0.95, 0.85, 0.2] }}
                    transition={{
                      duration: 2.2 + (f.id % 4) * 0.4,
                      repeat: Infinity,
                      repeatType: 'loop',
                      ease: 'linear',
                    }}
                  />
                ))}
            </g>

            {/* Glass reflection highlight */}
            <path
              d="M64 78 A 82 82 0 0 1 130 34"
              stroke="#FFFCF8"
              strokeOpacity="0.35"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Pedestal Base */}
            <path
              d="M66 218 H194 L208 258 H52 Z"
              fill="#762D45"
              stroke="#D6B16D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="78" y="232" width="104" height="16" rx="4" fill="#D6B16D" fillOpacity="0.25" />
            <text
              x="130"
              y="244"
              textAnchor="middle"
              fill="#FFF8F0"
              fontSize="11"
              fontFamily="Playfair Display, Georgia, serif"
            >
              Gabi ♡ Diciembre
            </text>
          </svg>
        </button>
      </motion.div>

      <button
        type="button"
        onClick={handleShake}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-vino px-6 py-2.5 text-sm font-semibold text-blanco shadow transition-colors hover:bg-vino-dark"
      >
        <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
        <span>{shaken ? 'Agitar otra vez' : 'Agitar globo de nieve'}</span>
      </button>

      {shaken && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="paper-card mx-auto max-w-lg rounded-2xl border-2 border-dorado p-6 shadow-sm">
            <p className="font-letter whitespace-pre-line text-xl leading-relaxed text-vino italic">
              “{DAY_22_CONTENT.message}”
            </p>
          </div>
          <CelebrationBanner day={22} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
