import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, Sparkles, Star, X } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { DAY_17_DATA } from '../../data/days17to24'
import type { Day17MirrorProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Mirror3DScene = lazy(() =>
  import('./Mirror3DScene').then((m) => ({ default: m.Mirror3DScene })),
)

interface Day17MirrorGameProps {
  mirrorProgress: Day17MirrorProgress
  onUpdateMirror: (patch: Partial<Day17MirrorProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day17MirrorGame({
  mirrorProgress,
  onUpdateMirror,
  onComplete,
  onReturn,
}: Day17MirrorGameProps) {
  const [activeStarId, setActiveStarId] = useState<number | null>(null)

  const discoveredSet = new Set(mirrorProgress.discoveredStarIds)
  const allFound = discoveredSet.size >= DAY_17_DATA.stars.length
  const activeStar =
    activeStarId !== null ? DAY_17_DATA.stars.find((s) => s.id === activeStarId) ?? null : null

  const handleSelectStar = (id: number) => {
    soundEngine.playHeartPop()
    setActiveStarId(id)
    const nextIds = discoveredSet.has(id)
      ? mirrorProgress.discoveredStarIds
      : [...mirrorProgress.discoveredStarIds, id].sort((a, b) => a - b)
    onUpdateMirror({ discoveredStarIds: nextIds })
    if (nextIds.length >= DAY_17_DATA.stars.length && !mirrorProgress.completed) {
      soundEngine.playWinSparkle()
    }
  }

  const handleFinish = () => {
    soundEngine.playWinSparkle()
    onUpdateMirror({ completed: true })
    onComplete()
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#f3e4e4] text-sm text-vino sm:h-[420px]">
              Preparando el tocador navideño...
            </div>
          }
        >
          <Mirror3DScene
            started={mirrorProgress.started}
            discoveredStarIds={mirrorProgress.discoveredStarIds}
            activeStarId={activeStarId}
            allDone={allFound}
            onSelectStar={handleSelectStar}
          />
        </Suspense>

        {mirrorProgress.started && (
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco/92 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
              <Star className="h-3.5 w-3.5 fill-dorado text-dorado-dark" aria-hidden="true" />
              <span>
                {mirrorProgress.discoveredStarIds.length} de {DAY_17_DATA.stars.length} estrellas
              </span>
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!mirrorProgress.started ? (
          <motion.section
            key="d17-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_17_DATA.intro}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateMirror({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_17_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : (
          <motion.section
            key="d17-stars"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <p className="text-center text-sm text-tinta-suave">
              Toca cada una de las seis estrellas luminosas alrededor del espejo para descubrir lo que veo en ti:
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {DAY_17_DATA.stars.map((st) => {
                const lit = discoveredSet.has(st.id)
                const active = activeStarId === st.id
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSelectStar(st.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition-all ${
                      active
                        ? 'border-vino bg-rosa-suave/80 text-vino ring-2 ring-dorado/65'
                        : lit
                          ? 'border-dorado/80 bg-[#FFFDF8] text-vino'
                          : 'border-dorado/50 bg-blanco text-tinta hover:border-vino/45'
                    }`}
                  >
                    <span>
                      {st.id}. {st.title}
                    </span>
                    {lit ? (
                      <Check className="h-4 w-4 shrink-0 text-vino" aria-hidden="true" />
                    ) : (
                      <Star className="h-3.5 w-3.5 shrink-0 text-dorado-dark" aria-hidden="true" />
                    )}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeStar && (
                <motion.div
                  key={activeStar.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="paper-card relative rounded-2xl border border-dorado/80 p-5 text-center shadow-md sm:p-6"
                >
                  <button
                    type="button"
                    aria-label="Cerrar tarjeta de estrella"
                    onClick={() => setActiveStarId(null)}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dorado/40 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    Estrella {activeStar.id} · {activeStar.title}
                  </span>
                  <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta sm:text-2xl">
                    {activeStar.message}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {allFound && (
              <motion.article
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="paper-artisan rounded-2xl border border-dorado/85 px-5 py-6 shadow-md sm:px-9 sm:py-8"
              >
                <div className="border-b border-dorado/40 pb-3 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                    El espejo completamente iluminado
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                    Lo que mis ojos ven cada día ♡
                  </h3>
                </div>
                <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                  {DAY_17_DATA.finalLetter.map((p, idx) => (
                    <p key={idx} className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]">
                      {p}
                    </p>
                  ))}
                </div>
                {!mirrorProgress.completed ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={handleFinish}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>Guardar este espejo ❤️</span>
                    </button>
                  </div>
                ) : (
                  <CelebrationBanner day={17} onReturn={onReturn} />
                )}
              </motion.article>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
