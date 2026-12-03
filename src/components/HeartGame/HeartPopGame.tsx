import { AnimatePresence, motion } from 'framer-motion'
import { Heart, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { DAY_4_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface HeartPopGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

const HEART_POSITIONS = [
  { top: '12%', left: '16%', delay: 0 },
  { top: '18%', left: '66%', delay: 0.4 },
  { top: '46%', left: '42%', delay: 0.8 },
  { top: '64%', left: '18%', delay: 0.2 },
  { top: '66%', left: '70%', delay: 0.6 },
]

export function HeartPopGame({ alreadyCompleted, onComplete, onReturn }: HeartPopGameProps) {
  const [popped, setPopped] = useState<number[]>(() => (alreadyCompleted ? [0, 1, 2, 3, 4] : []))
  const [lastRevealed, setLastRevealed] = useState<number | null>(alreadyCompleted ? 4 : null)

  const allPopped = popped.length === 5

  const handlePop = (idx: number) => {
    if (popped.includes(idx)) return
    const next = [...popped, idx]
    setPopped(next)
    setLastRevealed(idx)
    soundEngine.playHeartPop()

    if (next.length === 5) {
      soundEngine.playWinSparkle()
      onComplete()
    }
  }

  const handleReplay = () => {
    setPopped([])
    setLastRevealed(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-tinta-suave">
          Corazones explotados: <strong className="text-vino">{popped.length} / 5</strong>
        </p>
        {allPopped && (
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-vino underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a explotar</span>
          </button>
        )}
      </div>

      {/* Floating Hearts Arena */}
      {!allPopped && (
        <div className="relative h-72 w-full overflow-clip rounded-2xl border border-rosa bg-gradient-to-b from-rosa-suave/50 via-crema to-blanco shadow-inner sm:h-80">
          {HEART_POSITIONS.map((pos, idx) => {
            const isPopped = popped.includes(idx)
            if (isPopped) return null
            return (
              <motion.button
                key={idx}
                type="button"
                aria-label={`Explotar corazón ${idx + 1}`}
                onClick={() => handlePop(idx)}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  y: [0, -10, 0],
                }}
                transition={{
                  y: { repeat: Infinity, duration: 2.8 + idx * 0.35, ease: 'easeInOut', delay: pos.delay },
                  scale: { duration: 0.3 },
                }}
                whileHover={{ scale: 1.16 }}
                whileTap={{ scale: 1.35, opacity: 0 }}
                style={{ top: pos.top, left: pos.left }}
                className="absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-blanco/70 shadow-md backdrop-blur-xs"
              >
                <Heart
                  className="h-10 w-10 fill-vino text-vino drop-shadow-sm"
                  aria-hidden="true"
                />
                <span className="absolute text-xs font-bold text-blanco">{idx + 1}</span>
              </motion.button>
            )
          })}
        </div>
      )}

      {/* Revealed Messages List */}
      <AnimatePresence>
        {popped.length > 0 && (
          <div className="space-y-2.5">
            {popped.map((idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                  lastRevealed === idx
                    ? 'border-dorado bg-rosa-suave/55 text-tinta shadow-xs'
                    : 'border-rosa/60 bg-blanco text-tinta-suave'
                }`}
              >
                <span className="mr-2 font-semibold text-vino">♡ {idx + 1}.</span>
                <span className="font-letter text-lg italic">“{DAY_4_CONTENT.messages[idx]}”</span>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Final Letter once all 5 hearts are popped */}
      {allPopped && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Letter title={DAY_4_CONTENT.letterTitle} body={DAY_4_CONTENT.letterBody} />
          <CelebrationBanner day={4} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
