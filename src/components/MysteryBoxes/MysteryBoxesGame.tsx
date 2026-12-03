import { motion } from 'framer-motion'
import { Gift, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DAY_12_MYSTERY_BOXES } from '../../data/gifts'
import { DAY_12_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface MysteryBoxesGameProps {
  savedBoxId: string | null
  onSelectBox: (boxId: string, title: string, description: string) => void
  onReturn: () => void
}

export function MysteryBoxesGame({
  savedBoxId,
  onSelectBox,
  onReturn,
}: MysteryBoxesGameProps) {
  const [openedId, setOpenedId] = useState<string | null>(savedBoxId)

  const handleOpen = (box: (typeof DAY_12_MYSTERY_BOXES)[number]) => {
    setOpenedId(box.id)
    soundEngine.playWinSparkle()
    onSelectBox(box.id, box.prizeTitle, box.prizeText)
  }

  const activeBox = DAY_12_MYSTERY_BOXES.find((b) => b.id === openedId)
  const officialBox = DAY_12_MYSTERY_BOXES.find((b) => b.id === savedBoxId)

  return (
    <div className="space-y-6 text-center">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {DAY_12_MYSTERY_BOXES.map((box) => {
          const isSelected = openedId === box.id
          return (
            <motion.button
              key={box.id}
              type="button"
              onClick={() => handleOpen(box)}
              whileHover={{ y: -5, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`relative flex cursor-pointer flex-col items-center rounded-2xl border-2 p-6 transition-all ${
                isSelected
                  ? 'border-dorado bg-blanco shadow-lg ring-2 ring-dorado/40'
                  : 'border-rosa/60 bg-blanco/80 shadow-xs hover:border-vino/40'
              }`}
            >
              {/* Box Illustration */}
              <motion.div
                animate={isSelected ? { y: [-2, -8, -4], scale: 1.06 } : {}}
                className="relative mb-3 flex h-24 w-24 items-center justify-center rounded-2xl shadow-md"
                style={{ backgroundColor: box.color }}
              >
                <div
                  className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2"
                  style={{ backgroundColor: box.ribbonColor }}
                />
                <div
                  className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2"
                  style={{ backgroundColor: box.ribbonColor }}
                />
                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-blanco shadow">
                  <Gift className="h-5 w-5 text-vino" aria-hidden="true" />
                </div>
              </motion.div>
              <span className="font-display text-base font-semibold text-vino">{box.label}</span>
              <span className="mt-1 text-xs text-tinta-suave">
                {isSelected ? '¡Caja abierta! ♡' : 'Tocar para abrir'}
              </span>
            </motion.button>
          )
        })}
      </div>

      {activeBox && (
        <motion.div
          key={activeBox.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="mx-auto max-w-lg rounded-2xl border-2 border-dorado bg-gradient-to-br from-rosa-suave/45 via-blanco to-dorado/15 p-6 shadow-sm">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
            <p className="text-xs font-semibold tracking-wider text-dorado-dark uppercase">
              {activeBox.label}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-vino">
              {activeBox.prizeText}
            </h2>
            {officialBox && officialBox.id !== activeBox.id && (
              <p className="mt-2 text-xs text-tinta-suave">
                Tu elección original guardada fue: <strong>{officialBox.prizeText}</strong>
              </p>
            )}
            <p className="font-letter mt-4 text-xl leading-relaxed text-tinta italic">
              “{DAY_12_CONTENT.finalMessage}”
            </p>
          </div>
          <CelebrationBanner day={12} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
