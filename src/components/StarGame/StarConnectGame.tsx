import { motion } from 'framer-motion'
import { RotateCcw, Sparkles, Star } from 'lucide-react'
import { useState } from 'react'
import { DAY_16_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface StarConnectGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

// 5 stars forming a heart silhouette inside a 320x260 viewBox
const HEART_STARS = [
  { id: 1, x: 160, y: 84, label: '1' },   // top center dip
  { id: 2, x: 242, y: 58, label: '2' },   // right lobe
  { id: 3, x: 256, y: 138, label: '3' },  // right curve
  { id: 4, x: 160, y: 222, label: '4' },  // bottom tip
  { id: 5, x: 64, y: 138, label: '5' },   // left curve
]

// Extra decorative curve for complete heart path once all 5 stars are connected
const FULL_HEART_PATH =
  'M 160 84 C 190 40, 272 48, 256 138 C 242 184, 196 206, 160 222 C 124 206, 78 184, 64 138 C 48 48, 130 40, 160 84 Z'

export function StarConnectGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: StarConnectGameProps) {
  const [connected, setConnected] = useState<number[]>(() =>
    alreadyCompleted ? [1, 2, 3, 4, 5] : [],
  )
  const [hint, setHint] = useState<string | null>(null)
  const completed = connected.length === 5

  const handleStarClick = (id: number) => {
    if (completed) return
    const expectedNext = connected.length + 1
    if (id === expectedNext) {
      const next = [...connected, id]
      setConnected(next)
      setHint(null)
      soundEngine.playHeartPop()
      if (next.length === 5) {
        soundEngine.playWinSparkle()
        onComplete()
      }
    } else if (!connected.includes(id)) {
      soundEngine.playLockedBump()
      setHint(`Sigue el orden indicado: ahora toca la estrella #${expectedNext}. ♡`)
    }
  }

  const handleReset = () => {
    setConnected([])
    setHint(null)
  }

  return (
    <div className="space-y-5 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-tinta-suave">
        <span>
          Estrellas unidas: <strong className="text-vino">{connected.length} / 5</strong>
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1 text-vino underline"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reiniciar cielo</span>
        </button>
      </div>

      {/* Night Sky Canvas */}
      <div className="relative mx-auto max-w-md overflow-clip rounded-3xl border-2 border-dorado/60 bg-gradient-to-b from-[#2A101B] via-[#461B2C] to-[#762D45] p-3 shadow-xl">
        <svg viewBox="0 0 320 260" className="w-full" role="img" aria-label="Cielo nocturno con cinco estrellas">
          {/* Background tiny stars */}
          {[
            [35, 36],
            [92, 28],
            [132, 44],
            [205, 30],
            [284, 48],
            [40, 198],
            [98, 224],
            [225, 220],
            [292, 186],
          ].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={by} r="1.5" fill="#EBD19E" opacity="0.65" />
          ))}

          {/* Connected straight lines between stars */}
          {connected.length > 1 &&
            connected.slice(0, -1).map((starId, idx) => {
              const a = HEART_STARS.find((s) => s.id === starId)!
              const b = HEART_STARS.find((s) => s.id === connected[idx + 1])!
              return (
                <motion.line
                  key={`${a.id}-${b.id}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#D6B16D"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )
            })}

          {/* Glowing completed heart */}
          {completed && (
            <motion.path
              d={FULL_HEART_PATH}
              fill="#E8B9C4"
              fillOpacity="0.22"
              stroke="#EBD19E"
              strokeWidth="3.5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.2 }}
            />
          )}

          {/* 5 Interactive Stars */}
          {HEART_STARS.map((star) => {
            const isConnected = connected.includes(star.id)
            const isNext = connected.length + 1 === star.id
            return (
              <g
                key={star.id}
                onClick={() => handleStarClick(star.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={isNext ? 22 : 18}
                  fill={isConnected ? 'rgba(214, 177, 109, 0.32)' : 'rgba(255, 252, 248, 0.1)'}
                />
                <path
                  d={`M ${star.x} ${star.y - 12} L ${star.x + 3.5} ${star.y - 4} L ${star.x + 12} ${star.y - 3} L ${star.x + 5.5} ${star.y + 3} L ${star.x + 7.5} ${star.y + 11} L ${star.x} ${star.y + 7} L ${star.x - 7.5} ${star.y + 11} L ${star.x - 5.5} ${star.y + 3} L ${star.x - 12} ${star.y - 3} L ${star.x - 3.5} ${star.y - 4} Z`}
                  fill={isConnected ? '#EBD19E' : isNext ? '#F5DCE2' : '#FFFCF8'}
                  stroke="#D6B16D"
                  strokeWidth="1.2"
                />
                <text
                  x={star.x}
                  y={star.y + 27}
                  textAnchor="middle"
                  fill="#FFF8F0"
                  fontSize="12"
                  fontWeight="700"
                >
                  {star.label}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Accessible keyboard buttons */}
        {!completed && (
          <div className="mt-2 flex justify-center gap-2 border-t border-blanco/15 pt-2">
            {HEART_STARS.map((star) => (
              <button
                key={star.id}
                type="button"
                onClick={() => handleStarClick(star.id)}
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  connected.includes(star.id)
                    ? 'bg-dorado text-tinta'
                    : 'bg-blanco/15 text-blanco hover:bg-blanco/30'
                }`}
                aria-label={`Conectar estrella ${star.id}`}
              >
                <Star className="mr-0.5 h-3 w-3" aria-hidden="true" />
                {star.id}
              </button>
            ))}
          </div>
        )}
      </div>

      {hint && <p className="text-xs font-medium text-vino">{hint}</p>}

      {completed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="paper-card rounded-2xl border-2 border-dorado p-5">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
            <p className="font-letter whitespace-pre-line text-xl leading-relaxed text-vino italic">
              “{DAY_16_CONTENT.completionMessage}”
            </p>
          </div>
          <CelebrationBanner day={16} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
