import { AnimatePresence, motion } from 'framer-motion'
import { Check, Droplets, Flower2, Heart, Sparkles, Sprout, X } from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { DAY_18_DATA } from '../../data/days17to24'
import type { Day18GardenProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Garden3DScene = lazy(() =>
  import('./Garden3DScene').then((m) => ({ default: m.Garden3DScene })),
)

interface Day18GardenGameProps {
  gardenProgress: Day18GardenProgress
  onUpdateGarden: (patch: Partial<Day18GardenProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day18GardenGame({
  gardenProgress,
  onUpdateGarden,
  onComplete,
  onReturn,
}: Day18GardenGameProps) {
  const [selectedSeedId, setSelectedSeedId] = useState<number | null>(null)
  const [wateringId, setWateringId] = useState<number | null>(null)

  const plantedSet = new Set(gardenProgress.plantedIds)
  const wateredSet = new Set(gardenProgress.wateredIds)
  const allBloomed = wateredSet.size >= DAY_18_DATA.seeds.length

  const activeSeed =
    selectedSeedId !== null ? DAY_18_DATA.seeds.find((s) => s.id === selectedSeedId) ?? null : null

  useEffect(() => {
    if (wateringId === null) return
    const timer = window.setTimeout(() => {
      const nextWatered = wateredSet.has(wateringId)
        ? gardenProgress.wateredIds
        : [...gardenProgress.wateredIds, wateringId].sort((a, b) => a - b)
      soundEngine.playWinSparkle()
      onUpdateGarden({ wateredIds: nextWatered })
      setWateringId(null)
    }, 1250)
    return () => window.clearTimeout(timer)
  }, [wateringId])

  const handlePlant = (id: number) => {
    soundEngine.playHeartPop()
    setSelectedSeedId(id)
    if (!plantedSet.has(id)) {
      onUpdateGarden({
        plantedIds: [...gardenProgress.plantedIds, id].sort((a, b) => a - b),
      })
    }
  }

  const handleWater = (id: number) => {
    if (wateringId !== null || !plantedSet.has(id) || wateredSet.has(id)) return
    soundEngine.playOpenGift()
    setSelectedSeedId(id)
    setWateringId(id)
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#efe4db] text-sm text-vino sm:h-[420px]">
              Preparando nuestro jardín botánico...
            </div>
          }
        >
          <Garden3DScene
            started={gardenProgress.started}
            plantedIds={gardenProgress.plantedIds}
            wateredIds={gardenProgress.wateredIds}
            wateringId={wateringId}
            activeSeedId={selectedSeedId}
            allDone={allBloomed}
            onPlantSeed3D={handlePlant}
            onSelectPlot={(id) => {
              if (!wateredSet.has(id)) handleWater(id)
              else setSelectedSeedId(id)
            }}
          />
        </Suspense>

        {gardenProgress.started && (
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco/92 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
              <Flower2 className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
              <span>
                {gardenProgress.wateredIds.length} de {DAY_18_DATA.seeds.length} flores abiertas
              </span>
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!gardenProgress.started ? (
          <motion.section
            key="d18-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_18_DATA.intro}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateGarden({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_18_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : (
          <motion.section
            key="d18-garden"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <p className="text-center text-sm text-tinta-suave">
              Planta cada semilla en su macizo y riégala para ver cómo florece en nuestro jardín:
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DAY_18_DATA.seeds.map((seed) => {
                const planted = plantedSet.has(seed.id)
                const watered = wateredSet.has(seed.id)
                const isWateringThis = wateringId === seed.id
                return (
                  <div
                    key={seed.id}
                    className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-4 transition-all ${
                      watered
                        ? 'border-pino/40 bg-[#F9FBF7]'
                        : planted
                          ? 'border-dorado bg-[#FFFDF8]'
                          : 'border-dorado/55 bg-blanco'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold tracking-[0.15em] text-vino uppercase">
                          Semilla 0{seed.id}
                        </span>
                        <h4 className="font-display text-base font-semibold text-tinta">
                          {seed.virtue}
                        </h4>
                        <p className="text-xs text-tinta-suave">{seed.flowerLabel}</p>
                      </div>
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-dorado/70"
                        style={{ backgroundColor: seed.petalColor }}
                      />
                    </div>

                    {!planted ? (
                      <button
                        type="button"
                        onClick={() => handlePlant(seed.id)}
                        className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-dorado/75 bg-crema px-4 py-1.5 text-xs font-semibold text-vino hover:bg-rosa-suave/60"
                      >
                        <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Plantar en la tierra</span>
                      </button>
                    ) : !watered ? (
                      <button
                        type="button"
                        disabled={wateringId !== null}
                        onClick={() => handleWater(seed.id)}
                        className="btn-artisan-wine inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-blanco disabled:opacity-60"
                      >
                        <Droplets className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                        <span>{isWateringThis ? 'Regando y floreciendo...' : 'Regar para florecer'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedSeedId(seed.id)}
                        className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-pino/40 bg-pino/10 px-4 py-1.5 text-xs font-semibold text-pino"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Floreció · Leer mensaje</span>
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeSeed && wateredSet.has(activeSeed.id) && (
                <motion.div
                  key={activeSeed.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="paper-card relative rounded-2xl border border-dorado/80 p-5 text-center shadow-md sm:p-6"
                >
                  <button
                    type="button"
                    aria-label="Cerrar tarjeta de flor"
                    onClick={() => setSelectedSeedId(null)}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dorado/40 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    {activeSeed.virtue} · {activeSeed.flowerLabel}
                  </span>
                  <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta sm:text-2xl">
                    {activeSeed.message}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {allBloomed && (
              <motion.article
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="paper-artisan rounded-2xl border border-dorado/85 px-5 py-6 shadow-md sm:px-9 sm:py-8"
              >
                <div className="border-b border-dorado/40 pb-3 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                    Nuestro jardín en plena flor
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                    Todo lo bonito que florece en ti ♡
                  </h3>
                </div>
                <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                  {DAY_18_DATA.finalLetter.map((p, i) => (
                    <p key={i} className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]">
                      {p}
                    </p>
                  ))}
                </div>
                {!gardenProgress.completed ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        onUpdateGarden({ completed: true })
                        onComplete()
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                    >
                      <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>Guardar nuestro jardín ❤️</span>
                    </button>
                  </div>
                ) : (
                  <CelebrationBanner day={18} onReturn={onReturn} />
                )}
              </motion.article>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
