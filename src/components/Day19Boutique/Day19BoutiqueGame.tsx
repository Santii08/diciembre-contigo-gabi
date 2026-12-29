import { AnimatePresence, motion } from 'framer-motion'
import { Check, Gift, Heart, Sparkles, X } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { DAY_19_DATA } from '../../data/days17to24'
import type { Day19BoutiqueProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Boutique3DScene = lazy(() =>
  import('./Boutique3DScene').then((m) => ({ default: m.Boutique3DScene })),
)

interface Day19BoutiqueGameProps {
  boutiqueProgress: Day19BoutiqueProgress
  onUpdateBoutique: (patch: Partial<Day19BoutiqueProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day19BoutiqueGame({
  boutiqueProgress,
  onUpdateBoutique,
  onComplete,
  onReturn,
}: Day19BoutiqueGameProps) {
  const [activeBoxId, setActiveBoxId] = useState<number | null>(null)

  const openedSet = new Set(boutiqueProgress.openedBoxIds)
  const allOpened = openedSet.size >= DAY_19_DATA.boxes.length
  const activeBox =
    activeBoxId !== null ? DAY_19_DATA.boxes.find((b) => b.id === activeBoxId) ?? null : null

  const handleOpenBox = (id: number) => {
    soundEngine.playOpenGift()
    setActiveBoxId(id)
    const next = openedSet.has(id)
      ? boutiqueProgress.openedBoxIds
      : [...boutiqueProgress.openedBoxIds, id].sort((a, b) => a - b)
    onUpdateBoutique({ openedBoxIds: next })
    if (next.length >= DAY_19_DATA.boxes.length && !boutiqueProgress.completed) {
      soundEngine.playWinSparkle()
    }
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#f3e6e5] text-sm text-vino sm:h-[420px]">
              Abriendo la boutique navideña...
            </div>
          }
        >
          <Boutique3DScene
            started={boutiqueProgress.started}
            openedBoxIds={boutiqueProgress.openedBoxIds}
            activeBoxId={activeBoxId}
            allDone={allOpened}
            onOpenBox={handleOpenBox}
          />
        </Suspense>

        {boutiqueProgress.started && (
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco/92 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
              <Gift className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
              <span>
                {boutiqueProgress.openedBoxIds.length} de {DAY_19_DATA.boxes.length} regalos abiertos
              </span>
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!boutiqueProgress.started ? (
          <motion.section
            key="d19-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_19_DATA.intro}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateBoutique({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_19_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : (
          <motion.section
            key="d19-boxes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <p className="text-center text-sm text-tinta-suave">
              Toca cada presentación sobre el mostrador para abrirla y descubrir qué guarda dentro:
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {DAY_19_DATA.boxes.map((b) => {
                const opened = openedSet.has(b.id)
                const active = activeBoxId === b.id
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleOpenBox(b.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-vino bg-rosa-suave/75 text-vino ring-2 ring-dorado/60'
                        : opened
                          ? 'border-dorado/80 bg-[#FFFDF8] text-vino'
                          : 'border-dorado/55 bg-blanco text-tinta hover:border-vino/45'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-bold tracking-[0.16em] text-vino uppercase">
                        Regalo 0{b.id}
                      </span>
                      <div className="font-display text-base font-semibold">{b.title}</div>
                      <div className="text-xs text-tinta-suave">
                        {opened ? b.objectLabel : b.presentation}
                      </div>
                    </div>
                    {opened ? (
                      <Check className="h-4 w-4 shrink-0 text-vino" aria-hidden="true" />
                    ) : (
                      <Gift className="h-4 w-4 shrink-0 text-dorado-dark" aria-hidden="true" />
                    )}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeBox && (
                <motion.div
                  key={activeBox.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="paper-card relative rounded-2xl border border-dorado/80 p-5 text-center shadow-md sm:p-6"
                >
                  <button
                    type="button"
                    aria-label="Cerrar tarjeta de regalo"
                    onClick={() => setActiveBoxId(null)}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dorado/40 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    {activeBox.title} · {activeBox.objectLabel}
                  </span>
                  <p className="mt-1 text-xs text-tinta-suave">{activeBox.presentation}</p>
                  <p className="font-letter mt-3 text-xl leading-relaxed text-tinta sm:text-2xl">
                    {activeBox.message}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {allOpened && (
              <motion.article
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="paper-artisan rounded-2xl border border-dorado/85 px-5 py-6 shadow-md sm:px-9 sm:py-8"
              >
                <div className="border-b border-dorado/40 pb-3 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                    Todos los regalos son tuyos
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                    Lo que quiero darte siempre ♡
                  </h3>
                </div>
                <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                  {DAY_19_DATA.finalLetter.map((p, i) => (
                    <p key={i} className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]">
                      {p}
                    </p>
                  ))}
                </div>
                {!boutiqueProgress.completed ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        onUpdateBoutique({ completed: true })
                        onComplete()
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>Aceptar estos regalos ❤️</span>
                    </button>
                  </div>
                ) : (
                  <CelebrationBanner day={19} onReturn={onReturn} />
                )}
              </motion.article>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
