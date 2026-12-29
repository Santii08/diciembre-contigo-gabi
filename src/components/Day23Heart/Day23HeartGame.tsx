import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, Sparkles, X } from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { DAY_23_DATA } from '../../data/days17to24'
import type { Day23HeartProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Heart3DScene = lazy(() => import('./Heart3DScene').then((m) => ({ default: m.Heart3DScene })))

interface Day23HeartGameProps {
  heartProgress: Day23HeartProgress
  onUpdateHeart: (patch: Partial<Day23HeartProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day23HeartGame({
  heartProgress,
  onUpdateHeart,
  onComplete,
  onReturn,
}: Day23HeartGameProps) {
  const [activeId, setActiveId] = useState<number | null>(null)
  const [pulseNonce, setPulseNonce] = useState(0)
  const [beatCaption, setBeatCaption] = useState<string | null>(null)
  const [finalBeatsActive, setFinalBeatsActive] = useState(false)
  const [finalBeatDone, setFinalBeatDone] = useState(() => heartProgress.completed)

  const litSet = new Set(heartProgress.litIds)
  const allLit = litSet.size >= DAY_23_DATA.lights.length
  const activeLight =
    activeId !== null ? DAY_23_DATA.lights.find((l) => l.id === activeId) ?? null : null

  useEffect(() => {
    if (!allLit || activeId !== null || finalBeatDone) return
    setFinalBeatsActive(true)
    setBeatCaption(DAY_23_DATA.finalBeatsPhrase)
    const timer = window.setTimeout(() => {
      setFinalBeatsActive(false)
      setFinalBeatDone(true)
      soundEngine.playWinSparkle()
    }, 3600)
    return () => window.clearTimeout(timer)
  }, [allLit, activeId, finalBeatDone])

  const handleLight = (id: number) => {
    soundEngine.playHeartPop()
    setActiveId(id)
    const next = litSet.has(id)
      ? heartProgress.litIds
      : [...heartProgress.litIds, id].sort((a, b) => a - b)
    onUpdateHeart({ litIds: next })
  }

  const handleCloseCard = () => {
    if (activeLight) {
      soundEngine.playHeartPop()
      setPulseNonce((n) => n + 1)
      setBeatCaption(activeLight.beatPhrase)
    }
    setActiveId(null)
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#1b0e16] text-sm text-dorado-light sm:h-[420px]">
              Iluminando el corazón de cristal rosa...
            </div>
          }
        >
          <Heart3DScene
            started={heartProgress.started}
            litIds={heartProgress.litIds}
            activeId={activeId}
            pulseNonce={pulseNonce}
            finalBeatsActive={finalBeatsActive}
            allDone={allLit}
            onToggleLight={handleLight}
          />
        </Suspense>

        {heartProgress.started && (
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-[#23121b]/90 px-3 py-1 text-[11px] font-semibold text-crema shadow-xs backdrop-blur-xs">
              <Heart className="h-3.5 w-3.5 fill-[#f19db6] text-[#f19db6]" aria-hidden="true" />
              <span>
                {heartProgress.litIds.length} de {DAY_23_DATA.lights.length} latidos encendidos
              </span>
            </span>
          </div>
        )}

        {/* Luminous heartbeat phrase overlay when closing a card or during the 6 final beats */}
        <AnimatePresence>
          {heartProgress.started && beatCaption && activeId === null && (
            <motion.div
              key={`${beatCaption}-${pulseNonce}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute right-4 bottom-4 left-4 flex justify-center"
            >
              <div className="rounded-full border border-dorado/80 bg-[#2a141f]/90 px-5 py-2 text-center shadow-lg backdrop-blur-xs">
                <span className="font-letter text-lg text-[#ffe7ef] sm:text-xl">
                  {beatCaption}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {!heartProgress.started ? (
          <motion.section
            key="d23-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_23_DATA.intro}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateHeart({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_23_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : (
          <motion.section
            key="d23-lights"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <p className="text-center text-sm text-tinta-suave">
              Toca cada una de las seis emociones alrededor del corazón de cristal para encenderlo y sentir su latido:
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {DAY_23_DATA.lights.map((l) => {
                const lit = litSet.has(l.id)
                const active = activeId === l.id
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => handleLight(l.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition-all ${
                      active
                        ? 'border-vino bg-rosa-suave/80 text-vino ring-2 ring-dorado/65'
                        : lit
                          ? 'border-dorado/80 bg-[#FFFDF8] text-vino'
                          : 'border-dorado/55 bg-blanco text-tinta hover:border-vino/45'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-dorado/70"
                        style={{ backgroundColor: l.color }}
                      />
                      <span>{l.emotion}</span>
                    </span>
                    {lit ? (
                      <Check className="h-4 w-4 shrink-0 text-vino" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-dorado-dark" aria-hidden="true" />
                    )}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeLight && (
                <motion.div
                  key={activeLight.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="paper-card relative rounded-2xl border border-dorado/80 p-5 text-center shadow-md sm:p-6"
                >
                  <button
                    type="button"
                    aria-label="Cerrar mensaje del corazón"
                    onClick={handleCloseCard}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dorado/40 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    Latido 0{activeLight.id} · {activeLight.emotion}
                  </span>
                  <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta sm:text-2xl">
                    {activeLight.message}
                  </p>
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={handleCloseCard}
                      className="btn-artisan-wine inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 px-5 py-1.5 text-xs font-semibold text-blanco shadow-sm"
                    >
                      <Heart className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                      <span>Sentir este latido ♡</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {allLit && finalBeatDone && (
              <motion.article
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="paper-artisan rounded-2xl border border-dorado/85 px-5 py-6 shadow-md sm:px-9 sm:py-8"
              >
                <div className="border-b border-dorado/40 pb-3 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                    {DAY_23_DATA.finalBeatsPhrase}
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                    Todo lo que despiertas en mí ♡
                  </h3>
                </div>
                <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                  {DAY_23_DATA.finalLetter.map((p, i) => (
                    <p key={i} className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]">
                      {p}
                    </p>
                  ))}
                </div>
                {!heartProgress.completed ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        onUpdateHeart({ completed: true })
                        onComplete()
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>Guardar este corazón ❤️</span>
                    </button>
                  </div>
                ) : (
                  <CelebrationBanner day={23} onReturn={onReturn} />
                )}
              </motion.article>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
