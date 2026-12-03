import { motion } from 'framer-motion'
import { Heart, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DAY_2_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface WelcomeLetterDay2Props {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

export function WelcomeLetterDay2({
  alreadyCompleted,
  onComplete,
  onReturn,
}: WelcomeLetterDay2Props) {
  const [opened, setOpened] = useState(alreadyCompleted)

  useEffect(() => {
    if (opened && !alreadyCompleted) {
      onComplete()
    }
  }, [opened, alreadyCompleted, onComplete])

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
            className="group flex cursor-pointer flex-col items-center gap-4"
          >
            <svg viewBox="0 0 320 205" className="h-52 w-80 drop-shadow-xl sm:h-56 sm:w-96" fill="none">
              <rect
                x="10"
                y="18"
                width="300"
                height="176"
                rx="14"
                fill="#FFF8F0"
                stroke="#D9B77E"
                strokeWidth="2.4"
              />
              <path
                d="M12 190 L160 102 L308 190"
                fill="#F7E4E7"
                fillOpacity="0.6"
                stroke="#EFCFD4"
                strokeWidth="1.5"
              />
              <path
                d="M12 22 L160 120 L308 22 Z"
                fill="#F7E4E7"
                stroke="#D9B77E"
                strokeWidth="2"
              />
              <circle cx="160" cy="116" r="25" fill="#792D47" stroke="#D9B77E" strokeWidth="2.5" />
              <text
                x="160"
                y="121"
                textAnchor="middle"
                fill="#FFFCF8"
                fontSize="12"
                fontFamily="Playfair Display, Georgia, serif"
                fontWeight="600"
              >
                2 DIC ♡
              </text>
            </svg>
            <span className="btn-artisan-wine inline-flex items-center gap-2 rounded-full border border-dorado/60 px-6 py-2.5 text-sm font-medium text-blanco">
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>Abrir carta de bienvenida</span>
            </span>
          </motion.button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-wider text-vino uppercase">
            <Heart className="h-3.5 w-3.5 fill-rosa text-vino" aria-hidden="true" />
            <span>Prólogo especial · 2 de diciembre</span>
          </div>
          <Letter title={DAY_2_CONTENT.title} body={DAY_2_CONTENT.body} />
          <CelebrationBanner
            day={2}
            message="Mañana a medianoche (hora Colombia) se abre tu primer regalito del 3 de diciembre. ♡"
            onReturn={onReturn}
          />
        </motion.div>
      )}
    </div>
  )
}
