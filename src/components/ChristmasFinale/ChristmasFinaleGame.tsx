import { motion } from 'framer-motion'
import { Flower2, Gift, Heart, Sparkles, Star } from 'lucide-react'
import { useState } from 'react'
import { DAY_24_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { Letter } from '../Letter/Letter'

interface ChristmasFinaleGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

export function ChristmasFinaleGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: ChristmasFinaleGameProps) {
  const [opened, setOpened] = useState(alreadyCompleted)

  const handleOpenFinale = () => {
    setOpened(true)
    soundEngine.playWinSparkle()
    onComplete()
  }

  return (
    <div className="space-y-7 text-center">
      {/* Grand Festive Stage */}
      <div className="relative overflow-clip rounded-3xl border-2 border-dorado bg-gradient-to-b from-[#4C172A] via-[#762D45] to-[#571E31] px-5 py-9 text-blanco shadow-2xl">
        {/* Decorative Golden Stars & Floating Hearts */}
        <div className="pointer-events-none absolute inset-0 overflow-clip" aria-hidden="true">
          {[
            { top: '12%', left: '10%', delay: 0 },
            { top: '18%', left: '84%', delay: 0.4 },
            { top: '72%', left: '14%', delay: 0.7 },
            { top: '68%', left: '86%', delay: 0.2 },
            { top: '38%', left: '8%', delay: 0.9 },
            { top: '42%', left: '90%', delay: 0.5 },
          ].map((p, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -8, 0], opacity: [0.65, 1, 0.65] }}
              transition={{ repeat: Infinity, duration: 3 + i * 0.3, delay: p.delay }}
              style={{ top: p.top, left: p.left }}
              className="absolute"
            >
              {i % 2 === 0 ? (
                <Star className="h-5 w-5 fill-dorado-light text-dorado-light" />
              ) : (
                <Heart className="h-5 w-5 fill-rosa text-rosa" />
              )}
            </motion.div>
          ))}
        </div>

        {/* Blooming Tulips & Mini Gifts flanking the Central Gift */}
        <div className="relative z-10 flex flex-col items-center gap-5">
          <div className="flex items-center justify-center gap-5 sm:gap-8">
            <motion.div
              animate={{ scale: [0.96, 1.05, 0.96] }}
              transition={{ repeat: Infinity, duration: 3.4 }}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-blanco/12 text-rosa-suave"
            >
              <Flower2 className="h-6 w-6" aria-hidden="true" />
            </motion.div>

            {/* Central Gift Box */}
            <motion.div
              animate={opened ? { scale: [1, 1.1, 1] } : { y: [0, -6, 0] }}
              transition={{ repeat: opened ? 0 : Infinity, duration: 3 }}
              className="relative flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-dorado-light bg-gradient-to-br from-rosa-suave via-blanco to-dorado-light shadow-[0_0_40px_rgba(235,209,158,0.45)]"
            >
              <div className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2 bg-vino" />
              <div className="absolute inset-x-0 top-1/2 h-3.5 -translate-y-1/2 bg-vino" />
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-dorado bg-blanco shadow">
                <Gift className="h-6 w-6 text-vino" aria-hidden="true" />
              </div>
            </motion.div>

            <motion.div
              animate={{ scale: [1.05, 0.96, 1.05] }}
              transition={{ repeat: Infinity, duration: 3.4 }}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-blanco/12 text-dorado-light"
            >
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </motion.div>
          </div>

          <p className="font-display text-2xl font-semibold text-crema sm:text-3xl">
            Nochebuena · 24 de diciembre
          </p>

          {!opened && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenFinale}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-dorado px-7 py-3 text-sm font-bold text-tinta shadow-lg transition-colors hover:bg-dorado-light"
            >
              <Gift className="h-4 w-4 text-vino" aria-hidden="true" />
              <span>{DAY_24_CONTENT.buttonLabel}</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Final Christmas Letter */}
      {opened && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6 text-left"
        >
          <Letter title={DAY_24_CONTENT.letterTitle} body={DAY_24_CONTENT.letterBody} />

          <div className="rounded-3xl border-2 border-dorado bg-gradient-to-br from-rosa-suave/65 via-blanco to-dorado/20 p-6 text-center shadow-md">
            <Sparkles className="mx-auto mb-2 h-7 w-7 text-vino" aria-hidden="true" />
            <p className="font-display text-2xl font-semibold text-vino">
              {DAY_24_CONTENT.closingMessage}
            </p>
            <button
              type="button"
              onClick={onReturn}
              className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-vino px-6 py-2 text-sm font-medium text-blanco hover:bg-vino-dark"
            >
              Volver al calendario
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
