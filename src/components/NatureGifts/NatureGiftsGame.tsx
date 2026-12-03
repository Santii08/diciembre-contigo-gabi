import { motion } from 'framer-motion'
import { Flower2, Heart, RotateCcw, Star } from 'lucide-react'
import { useState } from 'react'
import { DAY_23_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface NatureGiftsGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

const GIFT_ICONS = [Star, Flower2, Heart] as const

export function NatureGiftsGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: NatureGiftsGameProps) {
  const [openedCount, setOpenedCount] = useState(alreadyCompleted ? 3 : 0)
  const [orderWarning, setOrderWarning] = useState<string | null>(null)

  const handleOpenGift = (idx: number) => {
    if (idx < openedCount) return
    if (idx !== openedCount) {
      soundEngine.playLockedBump()
      setOrderWarning(
        `Abre primero el regalo #${openedCount + 1} (${DAY_23_CONTENT.sections[openedCount].giftName}) para seguir el orden. ♡`,
      )
      return
    }

    setOrderWarning(null)
    const next = openedCount + 1
    setOpenedCount(next)
    soundEngine.playHeartPop()

    if (next === 3) {
      soundEngine.playWinSparkle()
      onComplete()
    }
  }

  return (
    <div className="space-y-6">
      {/* Three Sequential Gifts */}
      <div className="grid grid-cols-3 gap-3">
        {DAY_23_CONTENT.sections.map((section, idx) => {
          const Icon = GIFT_ICONS[idx]
          const isOpened = idx < openedCount
          const isNext = idx === openedCount

          return (
            <motion.button
              key={section.giftName}
              type="button"
              onClick={() => handleOpenGift(idx)}
              whileHover={!isOpened ? { y: -3 } : {}}
              whileTap={!isOpened ? { scale: 0.96 } : {}}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-all ${
                isOpened
                  ? 'border-dorado bg-rosa-suave/65 text-vino'
                  : isNext
                    ? 'border-vino bg-blanco text-vino shadow-md ring-2 ring-dorado/50'
                    : 'border-rosa/60 bg-crema/70 text-tinta-suave opacity-70'
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  isOpened ? 'bg-vino text-dorado-light' : 'bg-rosa-suave text-vino'
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className="text-xs font-bold">
                {idx + 1}. {section.giftName}
              </span>
              <span className="text-[11px]">
                {isOpened ? 'Abierto ✓' : isNext ? 'Tocar ahora' : 'Esperando'}
              </span>
            </motion.button>
          )
        })}
      </div>

      {orderWarning && (
        <p className="text-center text-xs font-medium text-vino">{orderWarning}</p>
      )}

      {/* Progressive Letter Sections */}
      {openedCount > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-vino">
              {DAY_23_CONTENT.title}
            </h2>
            {openedCount === 3 && (
              <button
                type="button"
                onClick={() => setOpenedCount(0)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-vino underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a abrir</span>
              </button>
            )}
          </div>

          <Letter
            body={DAY_23_CONTENT.sections
              .slice(0, openedCount)
              .map((s) => s.text)
              .join('\n\n')}
          />

          {openedCount === 3 && <CelebrationBanner day={23} onReturn={onReturn} />}
        </div>
      )}
    </div>
  )
}
