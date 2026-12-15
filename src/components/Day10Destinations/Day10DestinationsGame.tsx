import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Compass, Heart, Luggage, Sparkles, Sun } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import {
  DAY_10_TEXT,
  DESTINATIONS_DATA,
  GLAMPING_CONSTELLATIONS,
  MEDELLIN_PACK_ITEMS,
} from '../../data/day10Destinations'
import type { Day10DestinationsProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { DestinationViewMode } from './Destinations3DScene'

const Destinations3DScene = lazy(() =>
  import('./Destinations3DScene').then((mod) => ({ default: mod.Destinations3DScene })),
)

interface Day10DestinationsGameProps {
  destProgress: Day10DestinationsProgress
  onUpdateDest: (patch: Partial<Day10DestinationsProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day10DestinationsGame({
  destProgress,
  onUpdateDest,
  onComplete,
  onReturn,
}: Day10DestinationsGameProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const didMountRef = useRef(false)
  const [stage, setStage] = useState<'intro' | 'overview' | 'detail' | 'finale'>(() => {
    if (!destProgress.started) return 'intro'
    if (destProgress.finaleOpened) return 'finale'
    return 'overview'
  })
  const [activeId, setActiveId] = useState<number>(1)
  const [chestHint, setChestHint] = useState<string | null>(null)

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const scrollContainer = rootRef.current?.closest('.dialog-scroll-body')
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  }, [stage, activeId, prefersReduced])

  const exploredSet = new Set(destProgress.exploredIds)
  const allExplored = exploredSet.size >= DESTINATIONS_DATA.length
  const activeDest = DESTINATIONS_DATA.find((d) => d.id === activeId) ?? DESTINATIONS_DATA[0]

  const mode: DestinationViewMode =
    stage === 'intro'
      ? 'intro'
      : stage === 'finale'
        ? 'finale'
        : stage === 'overview'
          ? 'overview'
          : (`dest${activeId}` as DestinationViewMode)

  const markExplored = (id: number) => {
    if (!exploredSet.has(id)) {
      onUpdateDest({ exploredIds: [...destProgress.exploredIds, id].sort((a, b) => a - b) })
    }
  }

  const handleSelectDest = (id: number) => {
    soundEngine.playSoftTap()
    setActiveId(id)
    setStage('detail')
    // Destinos 3 & 4 mark explored cleanly on entry, 1 after packing 3, 2 after stars/lights, 5 after wedding dream
    if (id === 3 || id === 4) markExplored(id)
  }

  const handleToggleMedellinItem = (itemId: string) => {
    soundEngine.playHeartPop()
    const exists = destProgress.medellinItems.includes(itemId)
    let next = exists
      ? destProgress.medellinItems.filter((x) => x !== itemId)
      : [...destProgress.medellinItems, itemId]
    if (next.length > 3) next = next.slice(0, 3)
    onUpdateDest({ medellinItems: next })
    if (next.length === 3) markExplored(1)
  }

  const handleOpenFinale = () => {
    soundEngine.playWinSparkle()
    setStage('finale')
    onUpdateDest({ finaleOpened: true })
    onComplete()
  }

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-[#17182B] text-[#FFF8F0] shadow-xl"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#121324] px-3 py-2 sm:px-5 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <Compass className="h-4 w-4 shrink-0 text-dorado" aria-hidden="true" />
          <span className="truncate text-xs font-semibold tracking-wider text-[#F7DC91]">
            <span className="sm:hidden">Universo de destinos</span>
            <span className="hidden sm:inline">{DAY_10_TEXT.title}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="rounded-full border border-dorado/45 bg-[#22243D] px-2.5 py-1 text-[11px] font-medium text-[#FFE6B8] sm:px-3">
            <span className="sm:hidden">
              {exploredSet.size}/{DESTINATIONS_DATA.length} explorados
            </span>
            <span className="hidden sm:inline">
              {exploredSet.size} de {DESTINATIONS_DATA.length} destinos explorados
            </span>
          </span>
          {(stage === 'detail' || stage === 'finale') && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSoftTap()
                setStage('overview')
              }}
              className="min-h-8 cursor-pointer rounded-full border border-dorado/55 bg-[#2A2D49] px-3 py-1 text-[11px] font-medium text-[#FFF8F0] hover:bg-[#373B60]"
            >
              Ver mapa central
            </button>
          )}
        </div>
      </div>

      {/* 3D World Viewport */}
      <div
        className={`relative w-full overflow-hidden ${
          stage === 'intro' ? 'h-[355px] sm:h-[420px]' : 'h-[325px] sm:h-[420px]'
        }`}
      >
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#090C1E] text-[#FFF8F0]">
              <p className="font-letter text-lg italic">Preparando nuestro universo de sueños...</p>
            </div>
          }
        >
          <Destinations3DScene
            mode={mode}
            progress={destProgress}
            onSelectDestination={(id) => {
              setChestHint(null)
              handleSelectDest(id)
            }}
            onSelectChest={() => {
              soundEngine.playSoftTap()
              if (allExplored) {
                handleOpenFinale()
              } else {
                setChestHint(
                  `Este cofre guarda la carta final de nuestro viaje: descubre primero los ${DESTINATIONS_DATA.length - exploredSet.size} lugares que faltan, mi cielo. ♡`,
                )
              }
            }}
          />
        </Suspense>

        {/* Intro Screen */}
        {stage === 'intro' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[#090C1E]/72 p-2.5 backdrop-blur-[2px] sm:p-4">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="my-auto max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-4 py-3.5 text-center text-tinta shadow-2xl sm:px-6 sm:py-6"
            >
              <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase sm:text-[11px]">
                10 de diciembre · Universo de sueños
              </p>
              <h2 className="font-display mt-1 text-lg leading-snug font-semibold text-vino sm:mt-1.5 sm:text-3xl">
                {DAY_10_TEXT.title}
              </h2>
              <p className="font-letter mt-1 text-[0.94rem] leading-snug text-vino-dark italic sm:mt-2 sm:text-lg sm:leading-relaxed">
                “{DAY_10_TEXT.subtitle}”
              </p>
              <p className="mt-1.5 text-[12px] leading-snug text-tinta-suave sm:mt-3 sm:text-sm sm:leading-relaxed">
                {DAY_10_TEXT.introNarrative}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  onUpdateDest({ started: true })
                  setStage('overview')
                }}
                className="btn-artisan-wine mt-3 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-5 py-2 text-xs font-semibold text-blanco shadow-lg transition-transform hover:-translate-y-0.5 sm:mt-5 sm:min-h-11 sm:px-7 sm:py-2.5 sm:text-sm"
              >
                <Luggage className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_10_TEXT.enterButton}</span>
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Overview Hub Navigation */}
      {stage === 'overview' && (
        <div className="border-t border-dorado/25 bg-[#111328] px-4 py-4 sm:px-6">
          <p className="mb-3 text-center text-xs text-[#E7D8BE]">
            Toca cualquiera de los mundos alrededor de nuestro cofre o escoge un destino abajo:
          </p>
          {chestHint && (
            <p className="mb-3 text-center font-letter text-sm text-[#FFE2A6] italic">
              {chestHint}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {DESTINATIONS_DATA.map((dest) => {
              const done = exploredSet.has(dest.id)
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => handleSelectDest(dest.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                    done
                      ? 'border-[#6FA87C]/65 bg-[#20342A] text-[#DCF5E2]'
                      : 'border-dorado/45 bg-[#22253E] text-[#F5E3C2] hover:border-dorado'
                  }`}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#8DD19D]" aria-hidden="true" />}
                  <span>
                    {dest.id}. {dest.title.split(':')[0]}
                  </span>
                </button>
              )
            })}
          </div>

          {allExplored && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={handleOpenFinale}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-sm font-semibold text-[#2A0E17] shadow-lg"
              >
                <Sparkles className="h-4 w-4 text-vino" aria-hidden="true" />
                <span>Abrir la carta de nuestros destinos ♡</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Individual Interactive Destination View */}
      {stage === 'detail' && (
        <div className="border-t border-dorado/25 bg-[#16182C] px-4 py-5 sm:px-6">
          <div className="mx-auto max-w-4xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-left text-tinta shadow-xl sm:p-7">
            <div
              className={
                activeDest.imageUrl
                  ? 'grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_240px] md:items-start'
                  : ''
              }
            >
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase">
                  {activeDest.subtitle}
                </p>
                <h3 className="font-display mt-1 text-xl font-semibold text-vino sm:text-2xl">
                  {activeDest.title}
                </h3>

                {/* Interactive Controls specific to each Destination */}
            {activeId === 1 && (
              <div className="mt-4 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                <p className="text-xs font-semibold text-vino">
                  Elige 3 objetos para nuestra maleta ({destProgress.medellinItems.length}/3):
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {MEDELLIN_PACK_ITEMS.map((item) => {
                    const selected = destProgress.medellinItems.includes(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleToggleMedellinItem(item.id)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-vino bg-vino text-blanco'
                            : 'border-dorado/60 bg-blanco text-tinta hover:bg-rosa-suave/30'
                        }`}
                      >
                        {item.label} {selected ? '✓' : ''}
                      </button>
                    )
                  })}
                </div>
                {destProgress.medellinItems.length >= 3 && (
                  <p className="mt-3 text-xs font-semibold text-pino">
                    Maleta lista · Ya tenemos nuestro boleto para escaparnos juntos a Medellín ♡
                  </p>
                )}
              </div>
            )}

            {activeId === 2 && (
              <div className="mt-4 space-y-3 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSoftTap()
                      const next = !destProgress.glampingLightsOn
                      onUpdateDest({ glampingLightsOn: next })
                      if (next && destProgress.glampingConstellation) markExplored(2)
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold ${
                      destProgress.glampingLightsOn
                        ? 'border-dorado bg-dorado/25 text-vino'
                        : 'btn-artisan-wine border-dorado text-blanco'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {destProgress.glampingLightsOn
                        ? 'Luces del domo encendidas ✓'
                        : 'Encender las luces del domo'}
                    </span>
                  </button>
                </div>
                <div>
                  <p className="text-xs font-semibold text-vino">Elige una constelación en el cielo:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {GLAMPING_CONSTELLATIONS.map((c) => {
                      const active = destProgress.glampingConstellation === c.id
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playHeartPop()
                            onUpdateDest({ glampingConstellation: c.id })
                            markExplored(2)
                          }}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                            active
                              ? 'border-vino bg-vino text-blanco'
                              : 'border-dorado/60 bg-blanco text-tinta hover:bg-rosa-suave/30'
                          }`}
                        >
                          {c.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeId === 3 && (
              <div className="mt-4 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                <p className="text-xs font-semibold text-vino">Elige el ambiente de la terraza:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'sunset', label: 'Atardecer' },
                      { id: 'night', label: 'Noche' },
                      { id: 'stars', label: 'Cielo estrellado' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSoftTap()
                        onUpdateDest({ jacuzziMood: m.id })
                      }}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium ${
                        destProgress.jacuzziMood === m.id
                          ? 'border-vino bg-vino text-blanco'
                          : 'border-dorado/60 bg-blanco text-tinta'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeId === 4 && (
              <div className="mt-4 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                <p className="text-xs font-semibold text-vino">Momento en la playa:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'morning', label: 'Mañana' },
                      { id: 'sunset', label: 'Atardecer' },
                      { id: 'night', label: 'Noche' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSoftTap()
                        onUpdateDest({ beachTime: t.id })
                      }}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium ${
                        destProgress.beachTime === t.id
                          ? 'border-vino bg-vino text-blanco'
                          : 'border-dorado/60 bg-blanco text-tinta'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeId === 5 && (
              <div className="mt-4 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-vino">
                    {!destProgress.churchWeddingStage
                      ? 'Escena 1: De la mano de Dios'
                      : 'Escena 2: Un sueño frente al mar'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playOpenGift()
                      const next = !destProgress.churchWeddingStage
                      onUpdateDest({ churchWeddingStage: next })
                      if (next) markExplored(5)
                    }}
                    className="btn-artisan-wine cursor-pointer rounded-full border border-dorado px-4 py-1.5 text-xs font-semibold text-blanco"
                  >
                    {!destProgress.churchWeddingStage
                      ? 'Mirar hacia nuestro futuro sueño ♡'
                      : 'Volver a la escena en la iglesia'}
                  </button>
                </div>
              </div>
            )}

            {/* Dedication Text */}
            <div className="font-letter mt-5 space-y-3.5 text-[1.12rem] leading-[1.82] text-tinta sm:text-[1.18rem]">
              {(activeId === 5 && destProgress.churchWeddingStage && activeDest.dedicationPart2
                ? activeDest.dedicationPart2
                : activeDest.dedication
              )
                .split('\n\n')
                .map((para, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
            </div>
              </div>

              {activeDest.imageUrl && (
                <figure className="overflow-hidden rounded-xl border-2 border-dorado/70 bg-gradient-to-b from-[#FFFDF9] to-[#EFE2CC] p-2.5 shadow-md">
                  <img
                    src={activeDest.imageUrl}
                    alt={activeDest.title}
                    className="max-h-60 w-full rounded-lg object-cover shadow-xs"
                  />
                  {activeDest.imageCaption && (
                    <figcaption className="mt-2 text-center font-letter text-sm leading-snug text-tinta-suave italic">
                      {activeDest.imageCaption}
                    </figcaption>
                  )}
                </figure>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E3CFAF] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeId > 1 && (
                  <button
                    type="button"
                    onClick={() => handleSelectDest(activeId - 1)}
                    className="min-h-10 cursor-pointer rounded-full border border-dorado/55 bg-blanco px-3.5 py-2 text-xs font-medium text-vino"
                  >
                    ← Anterior
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStage('overview')}
                  className="min-h-10 cursor-pointer rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-vino"
                >
                  Volver al mapa central
                </button>
                {activeId < DESTINATIONS_DATA.length && (
                  <button
                    type="button"
                    onClick={() => handleSelectDest(activeId + 1)}
                    className="min-h-10 cursor-pointer rounded-full border border-dorado/55 bg-blanco px-3.5 py-2 text-xs font-medium text-vino"
                  >
                    Siguiente →
                  </button>
                )}
              </div>

              {allExplored && (
                <button
                  type="button"
                  onClick={handleOpenFinale}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-5 py-2 text-xs font-semibold text-[#2A0E17] shadow-md"
                >
                  <Heart className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
                  <span>Leer la carta final ♡</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Final Destinations Letter */}
      {stage === 'finale' && (
        <div className="border-t border-dorado/30 bg-[#141628] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-left text-tinta shadow-2xl sm:p-9"
          >
            <div className="border-b border-[#E3CFAF] pb-4 text-center">
              <p className="text-[10px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                Los cinco destinos iluminados
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino">
                {DAY_10_TEXT.finalTag}
              </h3>
            </div>

            <div className="font-letter mt-5 space-y-4 text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_10_TEXT.finalLetter.split('\n\n').map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </motion.article>

          <div className="mx-auto mt-6 max-w-3xl">
            <CelebrationBanner day={10} onReturn={onReturn} />
          </div>
        </div>
      )}
    </div>
  )
}
