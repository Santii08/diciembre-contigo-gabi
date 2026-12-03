import { motion } from 'framer-motion'
import { Check, Compass, HelpCircle, KeyRound, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DAY_11_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { Letter } from '../Letter/Letter'

interface TreasureHuntGameProps {
  alreadyCompleted: boolean
  onSaveTreasureCoupon: () => void
  onComplete: () => void
  onReturn: () => void
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function TreasureHuntGame({
  alreadyCompleted,
  onSaveTreasureCoupon,
  onComplete,
  onReturn,
}: TreasureHuntGameProps) {
  const [step, setStep] = useState(alreadyCompleted ? 4 : 0)
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [chestOpened, setChestOpened] = useState(alreadyCompleted)

  const currentClue = DAY_11_CONTENT.clues[step]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentClue) return

    if (normalizeAnswer(input) === currentClue.answer) {
      soundEngine.playHeartPop()
      setError(null)
      setShowHint(false)
      setInput('')
      const nextStep = step + 1
      setStep(nextStep)
      if (nextStep === DAY_11_CONTENT.clues.length) {
        soundEngine.playWinSparkle()
      }
    } else {
      soundEngine.playLockedBump()
      setError('Esa no es la respuesta correcta, exploradora. ¡Intenta otra vez!')
    }
  }

  const handleOpenChest = () => {
    setChestOpened(true)
    soundEngine.playWinSparkle()
    onSaveTreasureCoupon()
    onComplete()
  }

  return (
    <div className="space-y-6">
      <p className="font-letter text-center text-xl leading-relaxed text-tinta italic">
        “{DAY_11_CONTENT.intro}”
      </p>

      {/* Progress steps */}
      <div className="flex items-center justify-center gap-2">
        {DAY_11_CONTENT.clues.map((c, idx) => {
          const done = idx < step
          const active = idx === step
          return (
            <div
              key={c.number}
              className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                done
                  ? 'border-dorado bg-vino text-blanco'
                  : active
                    ? 'border-vino bg-rosa-suave text-vino ring-2 ring-dorado/60'
                    : 'border-rosa bg-blanco text-tinta-suave'
              }`}
            >
              {done ? <Check className="h-4 w-4" aria-hidden="true" /> : c.number}
            </div>
          )
        })}
      </div>

      {/* Clue card */}
      {step < DAY_11_CONTENT.clues.length && currentClue && (
        <motion.form
          key={currentClue.number}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handleSubmit}
          className="mx-auto max-w-lg space-y-4 rounded-2xl border border-dorado/50 bg-blanco p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-vino uppercase">
              <Compass className="h-4 w-4 text-dorado-dark" aria-hidden="true" />
              Pista {currentClue.number} de 4
            </span>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-tinta-suave underline hover:text-vino"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showHint ? 'Ocultar ayuda' : 'Necesito una pista'}</span>
            </button>
          </div>

          <p className="font-letter text-xl leading-relaxed text-tinta">
            “{currentClue.question}”
          </p>

          {showHint && (
            <p className="rounded-xl bg-rosa-suave/50 px-3.5 py-2 text-xs text-vino">
              Pista suave: {currentClue.hint}
            </p>
          )}

          <div className="space-y-2">
            <label htmlFor="treasure-answer" className="block text-xs font-medium text-tinta-suave">
              Tu respuesta (una sola palabra):
            </label>
            <div className="flex gap-2">
              <input
                id="treasure-answer"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe aquí..."
                autoComplete="off"
                className="min-h-11 flex-1 rounded-xl border border-rosa bg-crema px-4 text-sm font-medium text-tinta focus:border-vino"
              />
              <button
                type="submit"
                className="min-h-11 cursor-pointer rounded-xl bg-vino px-5 text-sm font-semibold text-blanco transition-colors hover:bg-vino-dark"
              >
                Comprobar
              </button>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-vino">{error}</p>}
        </motion.form>
      )}

      {/* Treasure Chest Stage */}
      {step === DAY_11_CONTENT.clues.length && (
        <div className="space-y-5 text-center">
          {!chestOpened ? (
            <motion.button
              type="button"
              onClick={handleOpenChest}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="mx-auto flex cursor-pointer flex-col items-center gap-4 rounded-3xl border-2 border-dorado bg-gradient-to-b from-rosa-suave/50 to-blanco p-8 shadow-lg"
            >
              {/* Animated 3D-styled Treasure Chest SVG */}
              <svg viewBox="0 0 180 140" className="h-32 w-44 drop-shadow-md" fill="none" aria-hidden="true">
                <rect x="24" y="54" width="132" height="68" rx="10" fill="#762D45" stroke="#D6B16D" strokeWidth="3" />
                <path d="M24 56 C24 30, 156 30, 156 56 Z" fill="#96415D" stroke="#D6B16D" strokeWidth="3" />
                <rect x="80" y="48" width="20" height="28" rx="4" fill="#D6B16D" />
                <circle cx="90" cy="62" r="4" fill="#381823" />
                <path d="M46 54 V122 M134 54 V122" stroke="#D6B16D" strokeWidth="4" />
              </svg>
              <span className="inline-flex items-center gap-2 rounded-full bg-vino px-6 py-2.5 text-sm font-semibold text-blanco shadow">
                <KeyRound className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>¡Abrir el cofre del tesoro!</span>
              </span>
            </motion.button>
          ) : (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-dorado/25 text-vino">
                <Sparkles className="h-7 w-7 text-dorado-dark" aria-hidden="true" />
              </div>
              <Letter body={DAY_11_CONTENT.chestContent} />
              <CelebrationBanner
                day={11}
                message="Tu invitación a cita sorpresa quedó guardada en «Mis premios y recuerdos»."
                onReturn={onReturn}
              />
            </motion.div>
          )}
        </div>
      )}
    </div>
  )
}
