import { AnimatePresence, motion } from 'framer-motion'
import { Check, Eye, Heart, Sparkles, Star, X } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { DAY_20_DATA } from '../../data/days17to24'
import type { Day20SkyProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Sky3DScene = lazy(() =>
  import('./Sky3DScene').then((m) => ({ default: m.Sky3DScene })),
)

interface Day20SkyGameProps {
  skyProgress: Day20SkyProgress
  onUpdateSky: (patch: Partial<Day20SkyProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day20SkyGame({
  skyProgress,
  onUpdateSky,
  onComplete,
  onReturn,
}: Day20SkyGameProps) {
  const [inTelescopeView, setInTelescopeView] = useState(false)
  const [activeStarId, setActiveStarId] = useState<number | null>(null)

  const discoveredSet = new Set(skyProgress.discoveredStarIds)
  const allFound = discoveredSet.size >= DAY_20_DATA.stars.length
  const activeStar =
    activeStarId !== null ? DAY_20_DATA.stars.find((s) => s.id === activeStarId) ?? null : null

  const handleSelectStar = (id: number) => {
    soundEngine.playHeartPop()
    setActiveStarId(id)
    const next = discoveredSet.has(id)
      ? skyProgress.discoveredStarIds
      : [...skyProgress.discoveredStarIds, id].sort((a, b) => a - b)
    onUpdateSky({ discoveredStarIds: next })
    if (next.length >= DAY_20_DATA.stars.length && !skyProgress.completed) {
      soundEngine.playWinSparkle()
    }
  }

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#121629] text-sm text-crema sm:h-[420px]">
              Subiendo al mirador bajo las estrellas...
            </div>
          }
        >
          <Sky3DScene
            started={skyProgress.started}
            inTelescopeView={inTelescopeView}
            discoveredStarIds={skyProgress.discoveredStarIds}
            activeStarId={activeStarId}
            allDone={allFound}
            onEnterTelescope={() => {
              soundEngine.playOpenGift()
              setInTelescopeView(true)
            }}
            onSelectStar={handleSelectStar}
          />
        </Suspense>

        {/* Optical brass telescope ocular vignette when looking through lens */}
        {skyProgress.started && inTelescopeView && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              background:
                'radial-gradient(circle at center, rgba(0,0,0,0) 44%, rgba(215,176,104,0.34) 56%, rgba(8,11,22,0.88) 66%)',
            }}
          />
        )}

        {skyProgress.started && (
          <div className="pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco/92 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
              <Star className="h-3.5 w-3.5 fill-dorado text-dorado-dark" aria-hidden="true" />
              <span>
                {skyProgress.discoveredStarIds.length} de {DAY_20_DATA.stars.length} estrellas descubiertas
              </span>
            </span>

            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                setInTelescopeView((v) => !v)
              }}
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dorado/85 bg-[#231426]/92 px-3.5 py-1.5 text-[11px] font-semibold text-dorado-light shadow-md backdrop-blur-xs hover:bg-[#341c38]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{inTelescopeView ? 'Volver al mirador' : 'Mirar por el telescopio'}</span>
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!skyProgress.started ? (
          <motion.section
            key="d20-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_20_DATA.intro}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateSky({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_20_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : (
          <motion.section
            key="d20-stars"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {!inTelescopeView && !allFound ? (
              <div className="paper-card rounded-2xl border border-dorado/65 p-5 text-center shadow-xs">
                <p className="text-sm text-tinta">
                  Desde aquí todavía no se ven todas las estrellas. Toca el <strong>telescopio</strong> o pulsa el botón para acercarte al cielo y descubrir los ocho deseos que guardé para ti.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playOpenGift()
                    setInTelescopeView(true)
                  }}
                  className="btn-artisan-wine mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2 text-xs font-semibold text-blanco shadow-sm"
                >
                  <Eye className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>Mirar por el telescopio ✨</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-center text-sm text-tinta-suave">
                  {inTelescopeView
                    ? 'A través del telescopio las constelaciones cobran luz. Toca cada estrella para leer el deseo que guarda para ti:'
                    : 'Todas tus constelaciones iluminan ahora el cielo sobre el mirador. Toca cualquiera para volver a leerla:'}
                </p>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {DAY_20_DATA.stars.map((st) => {
                    const lit = discoveredSet.has(st.id)
                    const active = activeStarId === st.id
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleSelectStar(st.id)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'border-vino bg-rosa-suave/80 text-vino ring-2 ring-dorado/65'
                            : lit
                              ? 'border-dorado/80 bg-[#FFFDF8] text-vino'
                              : 'border-dorado/55 bg-blanco text-tinta hover:border-vino/45'
                        }`}
                      >
                        <span>
                          {st.id}. {st.title}
                        </span>
                        {lit ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-vino" aria-hidden="true" />
                        ) : (
                          <Star className="h-3.5 w-3.5 shrink-0 text-dorado-dark" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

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
                    aria-label="Cerrar tarjeta de deseo"
                    onClick={() => setActiveStarId(null)}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dorado/40 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    Deseo 0{activeStar.id} · {activeStar.title}
                  </span>
                  <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta sm:text-2xl">
                    {activeStar.wish}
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
                    Constelación iluminada sobre el mirador
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                    Todo lo que deseo para ti ♡
                  </h3>
                </div>
                <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                  {DAY_20_DATA.finalLetter.map((p, i) => (
                    <p key={i} className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]">
                      {p}
                    </p>
                  ))}
                </div>
                {!skyProgress.completed ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        setInTelescopeView(false)
                        onUpdateSky({ completed: true })
                        onComplete()
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>Guardar este cielo ❤️</span>
                    </button>
                  </div>
                ) : (
                  <CelebrationBanner day={20} onReturn={onReturn} />
                )}
              </motion.article>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
