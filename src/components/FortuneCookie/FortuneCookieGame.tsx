import { motion } from 'framer-motion'
import { RotateCcw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DAY_17_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface FortuneCookieGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

export function FortuneCookieGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: FortuneCookieGameProps) {
  const [cracked, setCracked] = useState(alreadyCompleted)

  const handleCrack = () => {
    if (cracked) return
    setCracked(true)
    soundEngine.playWinSparkle()
    onComplete()
  }

  return (
    <div className="space-y-6 text-center">
      <div className="relative mx-auto flex min-h-[210px] max-w-md items-center justify-center rounded-3xl border border-dorado/40 bg-gradient-to-b from-crema to-rosa-suave/35 p-6">
        {!cracked ? (
          <motion.button
            type="button"
            onClick={handleCrack}
            whileHover={{ scale: 1.06, rotate: [-1, 1, -1, 0] }}
            whileTap={{ scale: 0.94 }}
            aria-label="Romper galleta de la fortuna"
            className="flex cursor-pointer flex-col items-center gap-3"
          >
            <svg viewBox="0 0 180 120" className="h-32 w-48 drop-shadow-lg" fill="none">
              <path
                d="M28 84 C20 42, 66 16, 90 20 C114 16, 160 42, 152 84 C140 98, 114 96, 90 74 C66 96, 40 98, 28 84 Z"
                fill="#E3B265"
                stroke="#9E7030"
                strokeWidth="2.5"
              />
              <path
                d="M42 74 C45 48, 72 34, 90 42 C108 34, 135 48, 138 74"
                stroke="#F5D7A1"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            <span className="rounded-full bg-vino px-5 py-2 text-sm font-semibold text-blanco shadow">
              Tocar para romper la galleta
            </span>
          </motion.button>
        ) : (
          <div className="flex w-full flex-col items-center gap-4">
            {/* Two halves separated */}
            <div className="flex items-center justify-center gap-12">
              <motion.svg
                initial={{ x: 20, rotate: 0 }}
                animate={{ x: -12, rotate: -18 }}
                viewBox="0 0 90 90"
                className="h-20 w-20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M15 65 C10 30, 48 12, 74 22 L62 68 C44 78, 24 76, 15 65 Z"
                  fill="#E3B265"
                  stroke="#9E7030"
                  strokeWidth="2.5"
                />
              </motion.svg>
              <motion.svg
                initial={{ x: -20, rotate: 0 }}
                animate={{ x: 12, rotate: 18 }}
                viewBox="0 0 90 90"
                className="h-20 w-20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M75 65 C80 30, 42 12, 16 22 L28 68 C46 78, 66 76, 75 65 Z"
                  fill="#E3B265"
                  stroke="#9E7030"
                  strokeWidth="2.5"
                />
              </motion.svg>
            </div>

            {/* Paper Fortune Strip */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="paper-card w-full rounded-xl border-2 border-dorado/60 p-5 shadow-md"
            >
              <Sparkles className="mx-auto mb-2 h-5 w-5 text-dorado-dark" aria-hidden="true" />
              <p className="font-letter whitespace-pre-line text-xl leading-relaxed text-vino">
                {DAY_17_CONTENT.fortune}
              </p>
            </motion.div>
          </div>
        )}
      </div>

      {cracked && (
        <>
          <button
            type="button"
            onClick={() => setCracked(false)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-tinta-suave underline hover:text-vino"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a armar la galleta</span>
          </button>
          <CelebrationBanner day={17} onReturn={onReturn} />
        </>
      )}
    </div>
  )
}
