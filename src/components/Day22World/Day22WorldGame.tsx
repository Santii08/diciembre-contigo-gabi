import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Check,
  Compass,
  Eye,
  Globe2,
  Heart,
  MapPin,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import {
  DAY_22_ATLAS_DATA,
  type Day22DestId,
  type Day22DestinationSpec,
} from '../../data/day22Destinations'
import type { Day22WorldProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { DestinationVisualStage } from './DestinationVisualStage'

const World3DScene = lazy(() =>
  import('./World3DScene').then((m) => ({ default: m.World3DScene })),
)

interface Day22WorldGameProps {
  worldProgress: Day22WorldProgress
  onUpdateWorld: (patch: Partial<Day22WorldProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

type AtlasTab = 'atlas' | 'passport' | 'itinerary'

export function Day22WorldGame({
  worldProgress,
  onUpdateWorld,
  onComplete,
  onReturn,
}: Day22WorldGameProps) {
  const prefersReduced = useReducedMotion()
  const [tab, setTab] = useState<AtlasTab>('atlas')
  const [activeDestId, setActiveDestId] = useState<Day22DestId | null>(null)
  const [imaginingIdx, setImaginingIdx] = useState<number | null>(null)
  const [visibleLetterParas, setVisibleLetterParas] = useState(
    worldProgress.completed ? DAY_22_ATLAS_DATA.finalLetter.length : 1,
  )

  const visitedSet = new Set(worldProgress.visitedDestIds)
  const favoriteSet = new Set(worldProgress.favoriteDestIds)
  const activitySet = new Set(worldProgress.completedActivities)
  const allVisited = visitedSet.size >= DAY_22_ATLAS_DATA.destinations.length

  const activeDest: Day22DestinationSpec | null =
    activeDestId !== null
      ? DAY_22_ATLAS_DATA.destinations.find((d) => d.id === activeDestId) ?? null
      : null

  useEffect(() => {
    if (!worldProgress.letterOpened || worldProgress.completed) return
    if (prefersReduced) {
      setVisibleLetterParas(DAY_22_ATLAS_DATA.finalLetter.length)
      return
    }
    setVisibleLetterParas(1)
    let count = 1
    const timer = window.setInterval(() => {
      count += 1
      setVisibleLetterParas(count)
      if (count >= DAY_22_ATLAS_DATA.finalLetter.length) {
        window.clearInterval(timer)
      }
    }, 620)
    return () => window.clearInterval(timer)
  }, [worldProgress.letterOpened, worldProgress.completed, prefersReduced])

  const openDestination = (id: Day22DestId) => {
    soundEngine.playHeartPop()
    setImaginingIdx(null)
    setActiveDestId(id)
    const nextVisited = visitedSet.has(id)
      ? worldProgress.visitedDestIds
      : [...worldProgress.visitedDestIds, id]
    onUpdateWorld({ visitedDestIds: nextVisited })
  }

  const toggleFavorite = (id: Day22DestId) => {
    soundEngine.playHeartPop()
    const nextFavs = favoriteSet.has(id)
      ? worldProgress.favoriteDestIds.filter((f) => f !== id)
      : [...worldProgress.favoriteDestIds, id]
    onUpdateWorld({ favoriteDestIds: nextFavs })
  }

  const handleImagineActivity = (destId: Day22DestId, idx: number) => {
    soundEngine.playOpenGift()
    setImaginingIdx(idx)
    const key = `${destId}:${idx}`
    if (!activitySet.has(key)) {
      onUpdateWorld({
        completedActivities: [...worldProgress.completedActivities, key],
      })
    }
  }

  const handleOpenFinalLetter = () => {
    soundEngine.playWinSparkle()
    setActiveDestId(null)
    setImaginingIdx(null)
    onUpdateWorld({ letterOpened: true })
  }

  const handleFinishWorld = () => {
    soundEngine.playWinSparkle()
    onUpdateWorld({ completed: true })
    onComplete()
  }

  const sceneMode = !worldProgress.started
    ? 'intro'
    : worldProgress.letterOpened
      ? 'letter'
      : 'atlas'

  return (
    <div className="space-y-5">
      {/* Top Subtitle & Persistent WebGL Atlas Stage */}
      <div className="text-center">
        <p className="font-letter text-lg text-tinta-suave italic sm:text-xl">
          {DAY_22_ATLAS_DATA.subtitle}
        </p>
      </div>

      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#0b1020] text-sm text-crema sm:h-[420px]">
              Preparando nuestro atlas por el mundo...
            </div>
          }
        >
          <World3DScene
            mode={sceneMode}
            visitedDestIds={worldProgress.visitedDestIds}
            favoriteDestIds={worldProgress.favoriteDestIds}
            focusedDestId={activeDestId}
            onSelectDestPin={openDestination}
          />
        </Suspense>

        {worldProgress.started && !worldProgress.letterOpened && (
          <div className="pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco/92 px-3 py-1 text-[11px] font-semibold text-vino shadow-xs backdrop-blur-xs">
              <Globe2 className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
              <span>
                {visitedSet.size} de {DAY_22_ATLAS_DATA.destinations.length} destinos recorridos
              </span>
            </span>

            {favoriteSet.size > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-dorado/75 bg-[#6e1e36]/90 px-3 py-1 text-[11px] font-semibold text-blanco shadow-xs">
                <Heart className="h-3 w-3 fill-[#f7a8be] text-[#f7a8be]" aria-hidden="true" />
                <span>{favoriteSet.size} favoritos</span>
              </span>
            )}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* 1. INTRO CINEMATOGRÁFICA */}
        {!worldProgress.started ? (
          <motion.section
            key="d22-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_22_ATLAS_DATA.introTitle}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateWorld({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Compass className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_22_ATLAS_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : worldProgress.letterOpened ? (
          /* 4. CARTA FINAL */
          <motion.article
            key="d22-final-letter"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="paper-artisan space-y-5 rounded-2xl border border-dorado/85 bg-gradient-to-b from-[#FFFDF9] via-[#FDF5EE] to-[#F9EAEF] px-5 py-6 shadow-lg sm:px-9 sm:py-8"
          >
            <div className="border-b border-dorado/40 pb-4 text-center">
              <span className="text-[11px] font-bold tracking-[0.18em] text-vino uppercase">
                Nuestro diario de viajes · Diez destinos unidos
              </span>
              <h3 className="font-display mt-1 text-2xl font-semibold text-vino sm:text-[26px]">
                Los lugares que sueño descubrir contigo ♡
              </h3>
            </div>

            {visibleLetterParas < DAY_22_ATLAS_DATA.finalLetter.length && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setVisibleLetterParas(DAY_22_ATLAS_DATA.finalLetter.length)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dorado/60 bg-blanco px-3 py-1 text-xs font-medium text-vino hover:bg-rosa-suave/50"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mostrar carta completa</span>
                </button>
              </div>
            )}

            <div className="mx-auto max-w-2xl space-y-3.5">
              {DAY_22_ATLAS_DATA.finalLetter.map((para, i) => {
                const shown = i < visibleLetterParas
                return (
                  <motion.p
                    key={i}
                    initial={false}
                    animate={{ opacity: shown ? 1 : 0.16, y: shown ? 0 : 4 }}
                    transition={{ duration: 0.45 }}
                    className={`font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px] ${
                      i === DAY_22_ATLAS_DATA.finalLetter.length - 1
                        ? 'font-semibold text-vino'
                        : ''
                    }`}
                  >
                    {para}
                  </motion.p>
                )
              })}
            </div>

            <div className="border-t border-dorado/40 pt-5 text-center">
              <p className="font-display text-lg font-semibold text-vino sm:text-xl">
                {DAY_22_ATLAS_DATA.closingQuote}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    onUpdateWorld({ letterOpened: false })
                    setTab('atlas')
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco px-5 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave/50"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{DAY_22_ATLAS_DATA.closingButton}</span>
                </button>

                {!worldProgress.completed && (
                  <button
                    type="button"
                    onClick={handleFinishWorld}
                    className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2 text-xs font-semibold text-blanco shadow-md"
                  >
                    <Heart className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                    <span>Guardar este regalo ❤️</span>
                  </button>
                )}
              </div>
            </div>

            {worldProgress.completed && (
              <CelebrationBanner
                day={22}
                message="Diez destinos, diez sellos y toda una vida por descubrir juntos."
                onReturn={onReturn}
              />
            )}
          </motion.article>
        ) : activeDest ? (
          /* 3. EXPERIENCIA INDEPENDIENTE POR DESTINO */
          <motion.section
            key={`dest-${activeDest.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan space-y-5 rounded-2xl border border-dorado/80 p-5 shadow-md sm:p-7"
          >
            {/* Header Bar: Back to Map + Favorite Heart */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSoftTap()
                  setImaginingIdx(null)
                  setActiveDestId(null)
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-3.5 py-1.5 text-xs font-semibold text-vino hover:bg-rosa-suave/50"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver al mapa</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-dorado/65 bg-[#FFF9EE] px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-vino uppercase">
                  <Stamp className="h-3 w-3" aria-hidden="true" />
                  <span>{activeDest.stampCode}</span>
                </span>

                <button
                  type="button"
                  onClick={() => toggleFavorite(activeDest.id)}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    favoriteSet.has(activeDest.id)
                      ? 'border-vino bg-vino text-blanco'
                      : 'border-dorado/65 bg-blanco text-vino hover:bg-rosa-suave/60'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favoriteSet.has(activeDest.id) ? 'fill-dorado-light text-dorado-light' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {favoriteSet.has(activeDest.id) ? 'Guardado en favoritos' : 'Guardar favorito'}
                  </span>
                </button>
              </div>
            </div>

            {/* Destination Visual Artwork Banner */}
            <div className="relative overflow-hidden rounded-2xl border border-dorado/70">
              <DestinationVisualStage
                destId={activeDest.id}
                activityVariant={-1}
                ariaLabel={`Paisaje romántico de ${activeDest.city}, ${activeDest.country}`}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1018]/85 via-[#1f1018]/45 to-transparent p-4 sm:p-5">
                <span className="text-[10px] font-bold tracking-[0.18em] text-dorado-light uppercase">
                  Destino {String(activeDest.order).padStart(2, '0')} · {activeDest.country}
                </span>
                <h3 className="font-display text-2xl font-bold text-blanco sm:text-3xl">
                  {activeDest.city}
                </h3>
                <p className="font-letter mt-0.5 text-base text-[#f7e7eb] italic sm:text-lg">
                  {activeDest.introQuote}
                </p>
              </div>
            </div>

            {/* Full Romantic Multi-Paragraph Narration */}
            <div className="space-y-3.5 rounded-xl border border-dorado/45 bg-[#FFFDF9]/90 p-4 sm:p-6">
              <span className="block text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                Cómo imagino que lo viviremos
              </span>
              {activeDest.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="font-letter text-[19px] leading-[1.68] text-tinta sm:text-[21px]"
                >
                  {p}
                </p>
              ))}
            </div>

            {/* Nuestras Tres Experiencias ("Imaginar este momento") */}
            <div className="space-y-3">
              <h4 className="font-display text-lg font-semibold text-vino">
                Nuestras tres experiencias en {activeDest.city}
              </h4>
              <div className="grid gap-3 sm:grid-cols-3">
                {activeDest.activities.map((act, idx) => {
                  const key = `${activeDest.id}:${idx}`
                  const explored = activitySet.has(key)
                  const isOpen = imaginingIdx === idx
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all ${
                        isOpen
                          ? 'border-vino bg-rosa-suave/65 ring-2 ring-dorado/60'
                          : explored
                            ? 'border-dorado/80 bg-[#FFFDF7]'
                            : 'border-dorado/55 bg-blanco'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold tracking-[0.14em] text-vino uppercase">
                            Experiencia 0{idx + 1}
                          </span>
                          {explored && (
                            <Check className="h-3.5 w-3.5 text-pino" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-sm leading-snug text-tinta">{act.title}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleImagineActivity(activeDest.id, idx)}
                        className="btn-artisan-wine inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-dorado/75 px-3.5 py-1.5 text-xs font-semibold text-blanco"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                        <span>Imaginar este momento</span>
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Immersive Visual Activity Scene Modal Card */}
            <AnimatePresence mode="wait">
              {imaginingIdx !== null && activeDest.activities[imaginingIdx] && (
                <motion.div
                  key={`${activeDest.id}-act-${imaginingIdx}`}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="paper-card relative overflow-hidden rounded-2xl border-2 border-dorado/85 shadow-lg"
                >
                  <button
                    type="button"
                    aria-label="Cerrar escena imaginada"
                    onClick={() => setImaginingIdx(null)}
                    className="absolute top-3 right-3 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blanco/90 text-vino shadow-sm hover:bg-blanco"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <DestinationVisualStage
                    destId={activeDest.id}
                    activityVariant={imaginingIdx}
                    className="h-48 sm:h-60"
                    ariaLabel={activeDest.activities[imaginingIdx].momentTitle}
                  />

                  <div className="p-5 text-center sm:p-6">
                    <span className="text-[10px] font-bold tracking-[0.16em] text-vino uppercase">
                      Imaginando este momento juntos · {activeDest.city}
                    </span>
                    <h5 className="font-display mt-1 text-xl font-semibold text-vino">
                      {activeDest.activities[imaginingIdx].momentTitle}
                    </h5>
                    <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta sm:text-[21px]">
                      {activeDest.activities[imaginingIdx].momentText}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Closing Quote & Prev/Next Navigation */}
            <div className="rounded-xl border border-dorado/55 bg-rosa-suave/30 p-4 text-center">
              <p className="font-letter text-xl font-medium text-vino italic sm:text-2xl">
                {activeDest.finalPhrase}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dorado/40 pt-3">
              <button
                type="button"
                onClick={() => {
                  const idx = DAY_22_ATLAS_DATA.destinations.findIndex((d) => d.id === activeDest.id)
                  const prev =
                    DAY_22_ATLAS_DATA.destinations[
                      (idx - 1 + DAY_22_ATLAS_DATA.destinations.length) %
                        DAY_22_ATLAS_DATA.destinations.length
                    ]
                  openDestination(prev.id)
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-1.5 text-xs font-semibold text-vino hover:bg-rosa-suave/50"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Destino anterior</span>
              </button>

              {allVisited && (
                <button
                  type="button"
                  onClick={handleOpenFinalLetter}
                  className="btn-artisan-wine inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 px-5 py-1.5 text-xs font-semibold text-blanco shadow-sm"
                >
                  <Sparkles className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                  <span>Leer carta final ❤️</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const idx = DAY_22_ATLAS_DATA.destinations.findIndex((d) => d.id === activeDest.id)
                  const next =
                    DAY_22_ATLAS_DATA.destinations[(idx + 1) % DAY_22_ATLAS_DATA.destinations.length]
                  openDestination(next.id)
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-1.5 text-xs font-semibold text-vino hover:bg-rosa-suave/50"
              >
                <span>Siguiente destino</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.section>
        ) : (
          /* 2. ATLAS INTERACTIVO + PASAPORTE + ITINERARIO */
          <motion.section
            key="d22-hub"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Mode Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setTab('atlas')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  tab === 'atlas'
                    ? 'border-vino bg-vino text-blanco shadow-sm'
                    : 'border-dorado/65 bg-blanco text-vino hover:bg-rosa-suave/50'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mapa del mundo ({visitedSet.size}/10)</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('passport')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  tab === 'passport'
                    ? 'border-vino bg-vino text-blanco shadow-sm'
                    : 'border-dorado/65 bg-blanco text-vino hover:bg-rosa-suave/50'
                }`}
              >
                <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pasaporte de nuestros sueños</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('itinerary')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  tab === 'itinerary'
                    ? 'border-vino bg-vino text-blanco shadow-sm'
                    : 'border-dorado/65 bg-blanco text-vino hover:bg-rosa-suave/50'
                }`}
              >
                <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Nuestro itinerario soñado</span>
              </button>
            </div>

            {tab === 'atlas' && (
              <div className="space-y-3">
                <p className="text-center text-sm text-tinta-suave">
                  Toca cualquier marcador en el mapa 3D o elige un destino para abrir la historia completa de cómo sueño vivirlo contigo:
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {DAY_22_ATLAS_DATA.destinations.map((dest) => {
                    const visited = visitedSet.has(dest.id)
                    const fav = favoriteSet.has(dest.id)
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => openDestination(dest.id)}
                        className={`group flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${
                          visited
                            ? 'border-dorado/85 bg-[#FFFDF8] text-vino'
                            : 'border-dorado/55 bg-blanco text-tinta hover:border-vino/45'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.12em] text-vino uppercase">
                            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{String(dest.order).padStart(2, '0')}</span>
                          </span>
                          <div className="flex items-center gap-1">
                            {fav && (
                              <Heart
                                className="h-3.5 w-3.5 fill-[#d6456c] text-[#d6456c]"
                                aria-label="Destino favorito"
                              />
                            )}
                            {visited && (
                              <Check className="h-3.5 w-3.5 text-pino" aria-label="Visitado" />
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="font-display text-base font-semibold leading-tight">
                            {dest.city}
                          </div>
                          <div className="text-[11px] text-tinta-suave">{dest.country}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {tab === 'passport' && (
              <div className="paper-artisan rounded-2xl border-2 border-dorado/80 bg-gradient-to-br from-[#FBF4E8] via-[#FFFDF8] to-[#F6E6EA] p-5 shadow-md sm:p-7">
                <div className="border-b border-dorado/45 pb-3 text-center">
                  <span className="text-[10px] font-bold tracking-[0.22em] text-vino uppercase">
                    República de Nosotros · Edición Limitada
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                    Pasaporte de nuestros sueños
                  </h3>
                  <p className="mt-0.5 text-xs text-tinta-suave">
                    {visitedSet.size} de 10 sellos coleccionados al recorrer cada destino
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {DAY_22_ATLAS_DATA.destinations.map((dest) => {
                    const stamped = visitedSet.has(dest.id)
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => openDestination(dest.id)}
                        className={`flex min-h-[108px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-3 text-center transition-all ${
                          stamped
                            ? 'bg-blanco/90 shadow-xs hover:scale-[1.02]'
                            : 'border-dorado/40 bg-crema/40 opacity-65 hover:opacity-90'
                        }`}
                        style={{
                          borderColor: stamped ? dest.stampColor : undefined,
                        }}
                      >
                        {stamped ? (
                          <>
                            <span
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold"
                              style={{
                                borderColor: dest.stampColor,
                                color: dest.stampColor,
                              }}
                            >
                              ✓
                            </span>
                            <span
                              className="mt-2 text-[10px] font-bold tracking-[0.12em] uppercase"
                              style={{ color: dest.stampColor }}
                            >
                              {dest.stampCode}
                            </span>
                            <span className="font-display text-xs font-semibold text-tinta">
                              {dest.city}
                            </span>
                          </>
                        ) : (
                          <>
                            <Stamp className="h-6 w-6 text-dorado-dark/50" aria-hidden="true" />
                            <span className="mt-1.5 text-[11px] font-medium text-tinta-suave">
                              {dest.city}
                            </span>
                            <span className="text-[10px] text-tinta-suave/75">Pendiente</span>
                          </>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {tab === 'itinerary' && (
              <div className="paper-artisan space-y-3 rounded-2xl border border-dorado/75 p-5 shadow-sm sm:p-6">
                <div className="border-b border-dorado/40 pb-3 text-center">
                  <h3 className="font-display text-xl font-semibold text-vino">
                    Nuestro itinerario soñado
                  </h3>
                  <p className="text-xs text-tinta-suave">
                    Todos los destinos guardados, tus favoritos y los recuerdos que imaginamos vivir juntos
                  </p>
                </div>

                <div className="space-y-2.5">
                  {DAY_22_ATLAS_DATA.destinations.map((dest) => {
                    const visited = visitedSet.has(dest.id)
                    const fav = favoriteSet.has(dest.id)
                    const imaginedCount = dest.activities.filter((_, idx) =>
                      activitySet.has(`${dest.id}:${idx}`),
                    ).length
                    return (
                      <div
                        key={dest.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-dorado/55 bg-blanco/90 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-base font-semibold text-vino">
                              {dest.order}. {dest.city}, {dest.country}
                            </span>
                            {fav && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rosa-suave px-2 py-0.5 text-[10px] font-semibold text-vino">
                                <Heart className="h-2.5 w-2.5 fill-vino" aria-hidden="true" />
                                Favorito
                              </span>
                            )}
                            {visited && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-pino/10 px-2 py-0.5 text-[10px] font-semibold text-pino">
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                Sello obtenido
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-tinta-suave">
                            {imaginedCount} de 3 experiencias imaginadas · {dest.introQuote}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(dest.id)}
                            aria-label={`Marcar ${dest.city} como favorito`}
                            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border ${
                              fav
                                ? 'border-vino bg-rosa-suave text-vino'
                                : 'border-dorado/60 text-tinta-suave hover:text-vino'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-vino' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDestination(dest.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dorado/75 bg-crema px-3 py-1.5 text-xs font-semibold text-vino hover:bg-rosa-suave/60"
                          >
                            <span>Explorar</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {allVisited && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={handleOpenFinalLetter}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>Abrir mi carta final de viajes ❤️</span>
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
