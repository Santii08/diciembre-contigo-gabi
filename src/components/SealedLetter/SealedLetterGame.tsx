import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { DAY_5_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface SealedLetterGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

export function SealedLetterGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: SealedLetterGameProps) {
  const [opened, setOpened] = useState(alreadyCompleted)

  const handleOpen = () => {
    setOpened(true)
    soundEngine.playOpenGift()
    onComplete()
  }

  return (
    <div className="space-y-6">
      {!opened ? (
        <div className="flex flex-col items-center py-6 text-center">
          <motion.button
            type="button"
            onClick={handleOpen}
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.98 }}
            aria-label="Romper sello de cera y abrir la carta secreta"
            className="group relative cursor-pointer focus-visible:outline-offset-8"
          >
            {/* Envelope SVG */}
            <svg viewBox="0 0 320 210" className="h-52 w-80 drop-shadow-xl sm:h-60 sm:w-96" fill="none">
              <rect
                x="10"
                y="18"
                width="300"
                height="180"
                rx="14"
                fill="#FFF8F0"
                stroke="#D6B16D"
                strokeWidth="2.5"
              />
              {/* Bottom fold lines */}
              <path
                d="M12 194 L160 105 L308 194"
                fill="#F5DCE2"
                fillOpacity="0.55"
                stroke="#E8B9C4"
                strokeWidth="1.5"
              />
              {/* Top flap */}
              <path
                d="M12 22 L160 124 L308 22 Z"
                fill="#F5DCE2"
                stroke="#D6B16D"
                strokeWidth="2"
              />
              {/* Wax seal */}
              <circle cx="160" cy="120" r="26" fill="#762D45" stroke="#D6B16D" strokeWidth="2.5" />
              <circle cx="160" cy="120" r="20" fill="none" stroke="#EBD19E" strokeWidth="1" strokeDasharray="3 2" />
              <text
                x="160"
                y="125"
                textAnchor="middle"
                fill="#FFFCF8"
                fontSize="13"
                fontFamily="Playfair Display, Georgia, serif"
                fontWeight="600"
              >
                D ♡ G
              </text>
            </svg>
            <span className="mt-4 inline-block rounded-full bg-vino px-5 py-2 text-sm font-medium text-blanco shadow transition-colors group-hover:bg-vino-dark">
              Tocar el sello de cera para abrir
            </span>
          </motion.button>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setOpened(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-vino underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a cerrar el sobre</span>
              </button>
            </div>
            <Letter title={DAY_5_CONTENT.title} body={DAY_5_CONTENT.body} />
            <CelebrationBanner day={5} onReturn={onReturn} />
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}
