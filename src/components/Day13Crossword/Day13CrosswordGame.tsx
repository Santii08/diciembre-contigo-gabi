import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Grid3x3, Heart, Sparkles } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import {
  CROSSWORD_CLUES,
  DAY_13_TEXT,
  normalizeCrosswordAnswer,
} from '../../data/day13Crossword'
import type { Day13CrosswordProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Crossword3DScene = lazy(() =>
  import('./Crossword3DScene').then((mod) => ({ default: mod.Crossword3DScene })),
)

interface Day13CrosswordGameProps {
  crosswordProgress: Day13CrosswordProgress
  onUpdateCrossword: (patch: Partial<Day13CrosswordProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day13CrosswordGame({
  crosswordProgress,
  onUpdateCrossword,
  onComplete,
  onReturn,
}: Day13CrosswordGameProps) {
  const prefersReduced = useReducedMotion()
  const [activeClueId, setActiveClueId] = useState<number>(1)
  const [inputValue, setInputValue] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const solvedSet = new Set(crosswordProgress.solvedClueIds)
  const allSolved = solvedSet.size >= CROSSWORD_CLUES.length
  const activeClue = CROSSWORD_CLUES.find((c) => c.id === activeClueId) ?? CROSSWORD_CLUES[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeClue) return
    const normalized = normalizeCrosswordAnswer(inputValue)
    if (!normalized) return

    if (normalized === activeClue.answer) {
      soundEngine.playHeartPop()
      const nextSolved = solvedSet.has(activeClue.id)
        ? crosswordProgress.solvedClueIds
        : [...crosswordProgress.solvedClueIds, activeClue.id].sort((a, b) => a - b)

      onUpdateCrossword({ solvedClueIds: nextSolved })
      setInputValue('')
      setFeedback(`¡Correcto! "${activeClue.answer}" encajó en el tablero. ♡`)

      if (nextSolved.length >= CROSSWORD_CLUES.length) {
        soundEngine.playWinSparkle()
        onComplete()
      } else {
        const nextUnsolved = CROSSWORD_CLUES.find((c) => !nextSolved.includes(c.id))
        if (nextUnsolved) setActiveClueId(nextUnsolved.id)
      }
    } else {
      soundEngine.playSoftTap()
      setFeedback('Mmm, esa todavía no encaja aquí… tómate tu tiempo e inténtalo de nuevo, mi amor. ♡')
    }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-[#221319] text-[#FFF8F0] shadow-xl">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#1B0E14] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Grid3x3 className="h-4 w-4 text-dorado" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider text-[#F7DC91]">
            {DAY_13_TEXT.title}
          </span>
        </div>
        <span className="rounded-full border border-dorado/45 bg-[#361B24] px-3 py-1 text-[11px] font-medium text-[#FFE6B8]">
          {solvedSet.size} de {CROSSWORD_CLUES.length} palabras descubiertas
        </span>
      </div>

      {/* 3D Crossword Study Viewport */}
      <div className="relative h-[320px] w-full overflow-hidden sm:h-[385px]">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#221319] text-[#FFF8F0]">
              <p className="font-letter text-lg italic">Preparando nuestro tablero 3D...</p>
            </div>
          }
        >
          <Crossword3DScene
            solvedClueIds={crosswordProgress.solvedClueIds}
            activeClueId={crosswordProgress.finaleOpened ? null : activeClueId}
            allSolved={allSolved}
            onSelectClue={(id) => {
              soundEngine.playSoftTap()
              setActiveClueId(id)
              setFeedback(null)
            }}
          />
        </Suspense>

        {/* Intro Screen */}
        {!crosswordProgress.started && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#180C11]/75 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-6 py-6 text-center text-tinta shadow-2xl"
            >
              <p className="text-[11px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                13 de diciembre · Acertijos sobre ti
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold text-vino sm:text-3xl">
                {DAY_13_TEXT.title}
              </h2>
              <p className="font-letter mt-3 whitespace-pre-line text-lg leading-relaxed text-vino-dark italic">
                {DAY_13_TEXT.intro}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  onUpdateCrossword({ started: true })
                }}
                className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-lg"
              >
                <Sparkles className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_13_TEXT.enterButton}</span>
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Clue Selector & Input Controls */}
      {crosswordProgress.started && !crosswordProgress.finaleOpened && (
        <div className="border-t border-dorado/25 bg-[#241319] px-4 py-4 sm:px-6">
          {/* Clue pills */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {CROSSWORD_CLUES.map((clue) => {
              const solved = solvedSet.has(clue.id)
              const active = activeClueId === clue.id
              return (
                <button
                  key={clue.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setActiveClueId(clue.id)
                    setFeedback(null)
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    active
                      ? 'border-[#FFE0A3] bg-[#5E2235] text-[#FFF8F0]'
                      : solved
                        ? 'border-[#6FA87C]/65 bg-[#223528] text-[#DCF5E2]'
                        : 'border-dorado/35 bg-[#321A22] text-[#F2DFBE]'
                  }`}
                >
                  {solved && <CheckCircle2 className="h-3 w-3 text-[#8DD19D]" aria-hidden="true" />}
                  <span>
                    Pista {clue.id} ({clue.dir === 'H' ? 'Horiz.' : 'Vert.'})
                  </span>
                </button>
              )
            })}
          </div>

          {/* Active Clue Answer Box */}
          <div className="mx-auto mt-4 max-w-2xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-left text-tinta shadow-xl sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase">
                Pista {activeClue.id} · {activeClue.dir === 'H' ? 'Horizontal' : 'Vertical'} (
                {activeClue.answer.length} letras)
              </span>
              {solvedSet.has(activeClue.id) && (
                <span className="text-xs font-semibold text-pino">Completada ✓</span>
              )}
            </div>

            <p className="font-letter mt-2 text-[1.18rem] leading-relaxed text-vino">
              {activeClue.prompt}
            </p>

            {solvedSet.has(activeClue.id) ? (
              <p className="mt-3 rounded-lg border border-pino/35 bg-[#EEF7F0] px-4 py-2 text-sm font-semibold tracking-widest text-pino">
                {activeClue.answer}
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value)
                    setFeedback(null)
                  }}
                  placeholder="Escribe la palabra aquí (con o sin espacios)..."
                  aria-label={`Respuesta para pista ${activeClue.id}`}
                  className="flex-1 rounded-xl border border-dorado/75 bg-blanco px-4 py-2.5 text-sm text-tinta focus:border-vino focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-artisan-wine cursor-pointer rounded-xl border border-dorado px-5 py-2.5 text-xs font-semibold text-blanco"
                >
                  Comprobar
                </button>
              </form>
            )}

            {feedback && <p className="mt-2.5 text-xs font-medium text-vino">{feedback}</p>}

            {allSolved && (
              <div className="mt-5 border-t border-[#E3CFAF] pt-4 text-center">
                <p className="font-letter mb-3 whitespace-pre-line text-base text-tinta">
                  {DAY_13_TEXT.completionDedication}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWinSparkle()
                    onUpdateCrossword({ finaleOpened: true })
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-sm font-semibold text-[#2A0E17] shadow-lg"
                >
                  <Heart className="h-4 w-4 text-vino" aria-hidden="true" />
                  <span>Abrir carta final ❤️</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Final Letter */}
      {crosswordProgress.finaleOpened && (
        <div className="border-t border-dorado/30 bg-[#1B0E14] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-left text-tinta shadow-2xl sm:p-9"
          >
            <div className="border-b border-[#E3CFAF] pb-4 text-center">
              <p className="text-[10px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                13 de diciembre · Para ti
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino">
                {DAY_13_TEXT.title}
              </h3>
            </div>

            <div className="font-letter mt-4 space-y-3 border-b border-[#E3CFAF] pb-4 text-[1.12rem] leading-[1.78] text-vino-dark italic">
              {DAY_13_TEXT.completionDedication.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="font-letter mt-5 space-y-4 text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_13_TEXT.finalLetter.split('\n\n').map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </motion.article>

          <div className="mx-auto mt-6 max-w-3xl">
            <CelebrationBanner day={13} onReturn={onReturn} />
          </div>
        </div>
      )}
    </div>
  )
}
