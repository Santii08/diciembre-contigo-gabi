import { motion } from 'framer-motion'
import { Flower2, Heart, Lock, LockOpen, Moon, RotateCcw, Star, Sun } from 'lucide-react'
import { useState } from 'react'
import { DAY_21_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface HeartKeysGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

const KEYS = [
  { id: 'luna', label: 'Luna', icon: Moon },
  { id: 'estrella', label: 'Estrella', icon: Star },
  { id: 'flor', label: 'Flor', icon: Flower2 },
  { id: 'corazon', label: 'Corazón', icon: Heart },
  { id: 'sol', label: 'Sol', icon: Sun },
] as const

const WINNING_KEY = 'corazon'

export function HeartKeysGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: HeartKeysGameProps) {
  const [triedWrong, setTriedWrong] = useState<string[]>([])
  const [unlocked, setUnlocked] = useState(alreadyCompleted)
  const [hint, setHint] = useState<string | null>(null)

  const handleTryKey = (keyId: string) => {
    if (unlocked) return
    if (keyId === WINNING_KEY) {
      setUnlocked(true)
      setHint(null)
      soundEngine.playWinSparkle()
      onComplete()
    } else {
      if (!triedWrong.includes(keyId)) {
        setTriedWrong((prev) => [...prev, keyId])
      }
      soundEngine.playLockedBump()
      setHint('Esta llave brilla muy bonito, pero no abre este cofre... ¡prueba con otro símbolo! ♡')
    }
  }

  const handleReset = () => {
    setUnlocked(false)
    setTriedWrong([])
    setHint(null)
  }

  return (
    <div className="space-y-6 text-center">
      {!unlocked ? (
        <>
          {/* Locked Chest */}
          <motion.div
            animate={hint ? { x: [-5, 5, -4, 4, 0] } : {}}
            transition={{ duration: 0.35 }}
            className="mx-auto flex max-w-xs flex-col items-center rounded-3xl border-2 border-dorado/60 bg-gradient-to-b from-rosa-suave/50 to-blanco p-7 shadow-md"
          >
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-vino text-dorado-light shadow">
              <Lock className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="font-display text-lg font-semibold text-vino">Cofre del Corazón</p>
            <p className="mt-1 text-xs text-tinta-suave">
              Solo una de las cinco llaves encaja en esta cerradura.
            </p>
          </motion.div>

          {/* Five Keys */}
          <div className="flex flex-wrap justify-center gap-3">
            {KEYS.map((k) => {
              const Icon = k.icon
              const isWrong = triedWrong.includes(k.id)
              return (
                <motion.button
                  key={k.id}
                  type="button"
                  onClick={() => handleTryKey(k.id)}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.96 }}
                  className={`flex min-w-[92px] cursor-pointer flex-col items-center gap-2 rounded-2xl border p-4 transition-all ${
                    isWrong
                      ? 'border-rosa/50 bg-crema/70 opacity-55'
                      : 'border-dorado/60 bg-blanco shadow-xs hover:border-vino hover:bg-rosa-suave/35'
                  }`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-dorado/20 text-vino">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-vino">Llave {k.label}</span>
                </motion.button>
              )
            })}
          </div>

          {hint && <p className="text-xs font-medium text-vino">{hint}</p>}
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rosa-suave px-3 py-1 text-xs font-semibold text-vino">
              <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Cofre abierto con la llave del Corazón
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-vino underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver a cerrar</span>
            </button>
          </div>
          <Letter title={DAY_21_CONTENT.poemTitle} body={DAY_21_CONTENT.poem} isPoem />
          <CelebrationBanner day={21} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
