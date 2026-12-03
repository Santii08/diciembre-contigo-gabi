import { motion } from 'framer-motion'
import { Droplets, Flower2, RotateCcw, Sparkles, Sun } from 'lucide-react'
import { useState } from 'react'
import { DAY_15_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface FlowerGardenGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

const TULIP_COLORS = ['#E8B9C4', '#762D45', '#D6B16D']

export function FlowerGardenGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: FlowerGardenGameProps) {
  // Stage: 0 = soil, 1 = watered (sprouts), 2 = sunlit (tall stems & leaves), 3 = bloomed!
  const [stage, setStage] = useState(alreadyCompleted ? 3 : 0)
  const [openedTulips, setOpenedTulips] = useState<number[]>(() =>
    alreadyCompleted ? [0, 1, 2] : [],
  )

  const allRead = stage === 3 && openedTulips.length === 3

  const handleAction = (targetStage: number) => {
    if (stage !== targetStage - 1) return
    setStage(targetStage)
    soundEngine.playHeartPop()
  }

  const handleTapTulip = (idx: number) => {
    if (stage < 3) return
    if (!openedTulips.includes(idx)) {
      const next = [...openedTulips, idx]
      setOpenedTulips(next)
      soundEngine.playHeartPop()
      if (next.length === 3) {
        soundEngine.playWinSparkle()
        onComplete()
      }
    }
  }

  const handleReset = () => {
    setStage(0)
    setOpenedTulips([])
  }

  return (
    <div className="space-y-6 text-center">
      {/* Control Buttons: 1. Regar, 2. Dar luz, 3. Hacer florecer */}
      <div className="flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={() => handleAction(1)}
          disabled={stage !== 0}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
            stage >= 1
              ? 'bg-rosa-suave text-vino'
              : 'bg-vino text-blanco shadow hover:bg-vino-dark'
          }`}
        >
          <Droplets className="h-4 w-4" aria-hidden="true" />
          <span>1. Regar {stage >= 1 ? '✓' : ''}</span>
        </button>

        <button
          type="button"
          onClick={() => handleAction(2)}
          disabled={stage !== 1}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
            stage >= 2
              ? 'bg-rosa-suave text-vino'
              : stage === 1
                ? 'bg-vino text-blanco shadow hover:bg-vino-dark'
                : 'border border-rosa bg-blanco text-tinta-suave opacity-60'
          }`}
        >
          <Sun className="h-4 w-4" aria-hidden="true" />
          <span>2. Dar luz {stage >= 2 ? '✓' : ''}</span>
        </button>

        <button
          type="button"
          onClick={() => handleAction(3)}
          disabled={stage !== 2}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
            stage >= 3
              ? 'bg-rosa-suave text-vino'
              : stage === 2
                ? 'bg-vino text-blanco shadow hover:bg-vino-dark'
                : 'border border-rosa bg-blanco text-tinta-suave opacity-60'
          }`}
        >
          <Flower2 className="h-4 w-4" aria-hidden="true" />
          <span>3. Hacer florecer {stage >= 3 ? '✓' : ''}</span>
        </button>
      </div>

      {/* Interactive Garden Canvas */}
      <div className="relative mx-auto max-w-lg overflow-clip rounded-3xl border border-dorado/45 bg-gradient-to-b from-crema via-blanco to-rosa-suave/40 px-4 pt-8 pb-4 shadow-inner">
        {/* Sunbeams in stage >= 2 */}
        {stage >= 2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-dorado/25 text-dorado-dark"
          >
            <Sun className="h-7 w-7" aria-hidden="true" />
          </motion.div>
        )}

        {/* Three Tulips */}
        <div className="grid grid-cols-3 items-end gap-3 pt-4">
          {DAY_15_CONTENT.tulips.map((tulip, idx) => {
            const read = openedTulips.includes(idx)
            return (
              <div key={tulip.label} className="flex flex-col items-center">
                <button
                  type="button"
                  disabled={stage < 3}
                  onClick={() => handleTapTulip(idx)}
                  className={`group flex flex-col items-center ${
                    stage === 3 ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  aria-label={
                    stage === 3
                      ? `Tocar tulipán ${tulip.label}`
                      : `Tulipán ${idx + 1} creciendo`
                  }
                >
                  <svg viewBox="0 0 100 160" className="h-36 w-24 sm:h-44 sm:w-28" fill="none">
                    {/* Soil mound */}
                    <ellipse cx="50" cy="148" rx="34" ry="8" fill="#8C6249" fillOpacity="0.35" />

                    {/* Stem */}
                    {stage >= 1 && (
                      <motion.path
                        d={stage === 1 ? 'M50 148 Q49 130 50 118' : 'M50 148 Q46 105 50 56'}
                        stroke="#4C7A57"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.7 }}
                      />
                    )}

                    {/* Leaves */}
                    {stage >= 2 && (
                      <>
                        <motion.path
                          d="M50 128 C30 116, 24 95, 32 84 C42 94, 46 112, 50 128 Z"
                          fill="#63966F"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.5 }}
                        />
                        <motion.path
                          d="M50 116 C68 106, 76 86, 68 74 C58 84, 54 102, 50 116 Z"
                          fill="#4C7A57"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.5, delay: 0.1 }}
                        />
                      </>
                    )}

                    {/* Tulip Flower */}
                    {stage === 3 && (
                      <motion.g
                        initial={{ scale: 0.2, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 14, delay: idx * 0.12 }}
                      >
                        <path
                          d="M50 62 C30 62, 24 40, 30 22 C38 28, 43 32, 45 36 C47 24, 50 14, 50 14 C50 14, 53 24, 55 36 C57 32, 62 28, 70 22 C76 40, 70 62, 50 62 Z"
                          fill={TULIP_COLORS[idx]}
                          stroke="#762D45"
                          strokeWidth="1.8"
                        />
                      </motion.g>
                    )}
                  </svg>

                  {stage === 3 && (
                    <span
                      className={`mt-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase transition-colors ${
                        read
                          ? 'bg-vino text-blanco'
                          : 'border border-dorado bg-blanco text-vino shadow-xs group-hover:bg-rosa-suave'
                      }`}
                    >
                      {tulip.label}
                    </span>
                  )}
                </button>
              </div>
            )
          })}
        </div>

        {stage === 3 && !allRead && (
          <p className="mt-3 text-xs font-medium text-vino">
            ¡Ya florecieron! Toca cada tulipán ({openedTulips.length} / 3) para leer su mensaje. ♡
          </p>
        )}
      </div>

      {/* Opened Tulip Messages */}
      {openedTulips.length > 0 && (
        <div className="space-y-2.5 text-left">
          {openedTulips.map((idx) => {
            const t = DAY_15_CONTENT.tulips[idx]
            return (
              <motion.div
                key={t.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-dorado/45 bg-blanco p-4 shadow-xs"
              >
                <p className="text-xs font-bold tracking-wider text-vino uppercase">{t.label}</p>
                <p className="font-letter mt-1 text-xl leading-relaxed text-tinta italic">
                  “{t.message}”
                </p>
              </motion.div>
            )
          })}
        </div>
      )}

      {allRead && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="paper-card rounded-2xl border-2 border-dorado p-5">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
            <p className="font-letter whitespace-pre-line text-xl leading-relaxed text-vino italic">
              “{DAY_15_CONTENT.finalMessage}”
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-tinta-suave underline hover:text-vino"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver a cultivar los tulipanes</span>
          </button>
          <CelebrationBanner day={15} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
