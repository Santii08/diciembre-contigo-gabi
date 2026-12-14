import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Frame,
  Heart,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useId, useRef, useState } from 'react'
import { DAY_9_MUSEUM_TEXT, MUSEUM_EXHIBITS } from '../../data/day9Museum'
import { MUSEUM_PHOTOS, type MuseumPhotoSlotConfig } from '../../data/museumPhotos'
import type { Day9MuseumProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { MuseumCameraMode } from './Museum3DScene'

const Museum3DScene = lazy(() =>
  import('./Museum3DScene').then((mod) => ({ default: mod.Museum3DScene })),
)

interface Day9MuseumGameProps {
  museumProgress: Day9MuseumProgress
  onUpdateMuseum: (patch: Partial<Day9MuseumProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

function getInitialStage(p: Day9MuseumProgress): 'intro' | 'gallery' | 'finale' {
  if (!p.started) return 'intro'
  if (p.finaleOpened && p.visitedStationIds.length >= MUSEUM_EXHIBITS.length) return 'finale'
  return 'gallery'
}

export function Day9MuseumGame({
  museumProgress,
  onUpdateMuseum,
  onComplete,
  onReturn,
}: Day9MuseumGameProps) {
  const prefersReduced = useReducedMotion()
  const [stage, setStage] = useState<'intro' | 'gallery' | 'finale'>(() =>
    getInitialStage(museumProgress),
  )
  const [activeId, setActiveId] = useState<number>(() => {
    if (!museumProgress.started) return 1
    const firstUnvisited = MUSEUM_EXHIBITS.find(
      (e) => !museumProgress.visitedStationIds.includes(e.id),
    )
    if (firstUnvisited) return firstUnvisited.id
    return museumProgress.visitedStationIds[museumProgress.visitedStationIds.length - 1] ?? 1
  })
  const [navDirection, setNavDirection] = useState<1 | -1>(1)
  const [zoomSlot, setZoomSlot] = useState<MuseumPhotoSlotConfig | null>(null)
  const zoomDialogRef = useRef<HTMLDialogElement>(null)
  const zoomTitleId = useId()

  const totalExhibits = MUSEUM_EXHIBITS.length
  const visitedSet = new Set(museumProgress.visitedStationIds)
  const allVisited = visitedSet.size >= totalExhibits

  const activeExhibit =
    MUSEUM_EXHIBITS.find((e) => e.id === activeId) ?? MUSEUM_EXHIBITS[0]

  const cameraMode: MuseumCameraMode =
    stage === 'intro' ? 'intro' : stage === 'finale' ? 'finale' : 'exhibit'

  // Native <dialog> top-layer handling + light-dismiss fallback for zoom lightbox
  useEffect(() => {
    const dlg = zoomDialogRef.current
    if (!dlg) return

    if (zoomSlot) {
      if (!dlg.open) {
        dlg.showModal()
      }
    } else if (dlg.open) {
      dlg.close()
    }
  }, [zoomSlot])

  useEffect(() => {
    const dlg = zoomDialogRef.current
    if (!dlg) return

    const handleClose = () => setZoomSlot(null)
    dlg.addEventListener('close', handleClose)

    let cleanupFallback: (() => void) | undefined
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const rect = dlg.getBoundingClientRect()
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
      }
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dlg.close()
        pressedOutside = false
      }
      dlg.addEventListener('pointerdown', onDown)
      dlg.addEventListener('pointerup', onUp)
      cleanupFallback = () => {
        dlg.removeEventListener('pointerdown', onDown)
        dlg.removeEventListener('pointerup', onUp)
      }
    }

    return () => {
      dlg.removeEventListener('close', handleClose)
      cleanupFallback?.()
    }
  }, [])

  const recordVisit = (exhibitId: number, extraPatch?: Partial<Day9MuseumProgress>) => {
    const nextVisited = visitedSet.has(exhibitId)
      ? museumProgress.visitedStationIds
      : [...museumProgress.visitedStationIds, exhibitId].sort((a, b) => a - b)

    if (!visitedSet.has(exhibitId) || extraPatch) {
      onUpdateMuseum({
        ...extraPatch,
        visitedStationIds: nextVisited,
      })
    }
  }

  const handleEnterMuseum = () => {
    soundEngine.playOpenGift()
    setStage('gallery')
    setNavDirection(1)
    setActiveId(1)
    recordVisit(1, { started: true })
  }

  const handleSelectExhibit = (exhibitId: number, explicitDir?: 1 | -1) => {
    soundEngine.playSoftTap()
    setStage('gallery')
    if (explicitDir) {
      setNavDirection(explicitDir)
    } else if (exhibitId !== activeId) {
      setNavDirection(exhibitId > activeId ? 1 : -1)
    }
    setActiveId(exhibitId)
    recordVisit(exhibitId)
  }

  // Circular navigation between memories 1..6
  const handlePrevExhibit = () => {
    const prevId = activeId <= 1 ? totalExhibits : activeId - 1
    handleSelectExhibit(prevId, -1)
  }

  const handleNextExhibit = () => {
    const nextId = activeId >= totalExhibits ? 1 : activeId + 1
    handleSelectExhibit(nextId, 1)
  }

  const handleOpenFinale = () => {
    soundEngine.playWinSparkle()
    setStage('finale')
    onUpdateMuseum({ finaleOpened: true })
    onComplete()
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-[#2C1A20] text-[#FFF8F0] shadow-xl">
      {/* Persistent Top Museum HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#241319]/95 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Frame className="h-4 w-4 text-dorado" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider text-[#F7DC91]">
            {DAY_9_MUSEUM_TEXT.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-dorado/45 bg-[#361B24] px-3 py-1 text-[11px] font-medium text-[#FFE6B8]">
            {visitedSet.size} de {totalExhibits} recuerdos visitados
          </span>
          {stage === 'finale' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSoftTap()
                setStage('gallery')
                setActiveId(1)
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dorado/55 bg-[#4B1D2D] px-3 py-1 text-[11px] font-medium text-[#FFF8F0] hover:bg-[#612539]"
            >
              <span>Volver a las salas</span>
            </button>
          )}
        </div>
      </div>

      {/* 3D Gallery Viewport (kept intact cleanly at top of gallery) */}
      <div
        className={`relative w-full overflow-hidden ${
          stage === 'gallery' ? 'h-[215px] sm:h-[265px]' : 'h-[315px] sm:h-[385px]'
        }`}
      >
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#EFE4D2] text-vino">
              <p className="font-letter text-lg italic">Abriendo las puertas del museo...</p>
            </div>
          }
        >
          <Museum3DScene
            mode={cameraMode}
            activeExhibitId={stage === 'gallery' ? activeId : null}
            visitedIds={museumProgress.visitedStationIds}
            onSelectExhibit={(id) => handleSelectExhibit(id)}
          />
        </Suspense>

        {/* Intro Narrative Curtain */}
        {stage === 'intro' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#231218]/65 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-6 py-6 text-center text-tinta shadow-2xl"
            >
              <p className="text-[11px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                9 de diciembre · Galería privada
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold text-vino sm:text-3xl">
                {DAY_9_MUSEUM_TEXT.title}
              </h2>
              <p className="font-letter mt-2 text-lg leading-relaxed text-vino-dark italic">
                “{DAY_9_MUSEUM_TEXT.subtitle}”
              </p>
              <p className="mt-3 text-sm leading-relaxed text-tinta-suave">
                {DAY_9_MUSEUM_TEXT.introNarrative}
              </p>
              <button
                type="button"
                onClick={handleEnterMuseum}
                className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <Sparkles className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_9_MUSEUM_TEXT.enterButton}</span>
              </button>
            </motion.div>
          </div>
        )}

        {/* Active 3D room ambient badge */}
        {stage === 'gallery' && (
          <div className="pointer-events-none absolute inset-x-4 bottom-2.5 flex justify-center">
            <div className="flex items-center gap-2 rounded-full border border-dorado/55 bg-[#1F1016]/84 px-4 py-1 text-[11px] text-[#FFF8F0] shadow-lg backdrop-blur-sm">
              <span className="font-semibold tracking-wider text-[#F5D69B]">
                RECUERDO {activeExhibit.id} DE {totalExhibits}
              </span>
              <span aria-hidden="true">·</span>
              <span className="max-w-[190px] truncate sm:max-w-xs">{activeExhibit.title}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Exhibition Plaque: Photo(s) + Dedication Always Simultaneously Visible */}
      {stage === 'gallery' && (
        <div className="border-t border-dorado/30 bg-[#251319] px-2.5 py-3.5 sm:px-6 sm:py-5">
          <AnimatePresence mode="wait" custom={navDirection}>
            <motion.section
              key={activeExhibit.id}
              custom={navDirection}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 0, x: navDirection > 0 ? 22 : -22 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: navDirection > 0 ? -22 : 22 }
              }
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              aria-label={`Recuerdo ${activeExhibit.id} de ${totalExhibits}: ${activeExhibit.title}`}
              className="rounded-2xl border border-[#DFC79F] bg-gradient-to-b from-[#FCF7EE] to-[#F7EFE0] p-3 text-tinta shadow-2xl sm:p-6"
            >
              {/* Responsive Grid:
                  Mobile vertical order: 1. Número y título -> 2. Fotografía(s) -> 3. Dedicatoria -> 4. Navegación
                  Desktop 2 columns: Left (Photo frame / diptych) | Right (Exhibit # + Title + Dedication), Bottom (Navigation) */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start md:gap-7">
                {/* 1. TITLE HEADER (Mobile: #1 | Desktop: Top of Right Column) */}
                <header className="order-1 border-b border-[#E3CFAF] pb-3.5 md:col-span-7 md:col-start-6 md:row-start-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/70 bg-blanco px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] text-vino uppercase">
                      RECUERDO {activeExhibit.id} DE {totalExhibits}
                    </span>
                    <span className="font-mono text-[11px] font-semibold tracking-wide text-dorado-dark">
                      {activeExhibit.code}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[11px] font-semibold tracking-[0.16em] text-dorado-dark uppercase">
                    {activeExhibit.subtitle}
                  </p>
                  <h3 className="font-display mt-1 text-2xl leading-tight font-semibold text-vino sm:text-[1.75rem]">
                    {activeExhibit.title}
                  </h3>
                </header>

                {/* 2. FRAMED PHOTOGRAPH(S) (Mobile: #2 | Desktop: Left Column) */}
                <div className="order-2 md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1">
                  <div
                    className={
                      activeExhibit.photoKeys.length > 1
                        ? 'rounded-2xl border border-[#D4B47B]/70 bg-gradient-to-b from-[#FAF3E6] to-[#EFE2CC] p-2.5 shadow-inner'
                        : ''
                    }
                  >
                    {activeExhibit.photoKeys.length > 1 && (
                      <p className="mb-2 text-center text-[10px] font-bold tracking-[0.18em] text-vino/80 uppercase">
                        Díptico · Nuestro pequeño mundo
                      </p>
                    )}
                    <div
                      className={`grid gap-3 ${
                        activeExhibit.photoKeys.length > 1
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-1'
                      }`}
                    >
                      {activeExhibit.photoKeys.map((photoKey) => {
                        const slot = MUSEUM_PHOTOS[photoKey]
                        const isRealPhoto = Boolean(slot.url)
                        return (
                          <figure
                            key={photoKey}
                            className="group relative flex flex-col items-center rounded-xl border-2 border-[#C8A15A]/75 bg-gradient-to-b from-[#FFFDF9] via-[#FBF5EA] to-[#F1E4CF] p-3 text-center shadow-[0_12px_28px_-14px_rgba(70,28,42,0.35)]"
                          >
                            {/* Subtle museum spotlight warmth + gold passe-partout hairline */}
                            <div className="relative flex w-full items-center justify-center overflow-hidden rounded-lg border border-[#D8BE92] bg-[#FAF4E7] p-1.5">
                              {slot.url ? (
                                <button
                                  type="button"
                                  onClick={() => setZoomSlot(slot)}
                                  aria-label={`Ampliar fotografía: ${slot.alt}`}
                                  className="relative flex w-full cursor-zoom-in items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-vino"
                                >
                                  <img
                                    src={slot.url}
                                    alt={slot.alt}
                                    className={`${
                                      activeExhibit.photoKeys.length > 1
                                        ? 'max-h-[260px]'
                                        : 'max-h-[380px]'
                                    } w-auto max-w-full rounded object-contain shadow-sm transition-transform duration-300 group-hover:scale-[1.01]`}
                                  />
                                </button>
                              ) : (
                                <div className="flex min-h-[190px] w-full flex-col items-center justify-center rounded-md border border-dashed border-[#C79F5B]/80 bg-gradient-to-b from-[#FDF9F1] to-[#F4EAD8] px-4 py-6">
                                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dorado/60 bg-blanco/90 shadow-xs">
                                    <Frame className="h-5 w-5 text-vino/80" aria-hidden="true" />
                                  </div>
                                  <p className="mt-2.5 rounded-full border border-dorado/55 bg-blanco px-2.5 py-0.5 font-mono text-[11px] font-semibold text-vino">
                                    {slot.id}
                                  </p>
                                  <p className="font-letter mt-2 max-w-[200px] text-sm leading-snug text-tinta-suave italic">
                                    Espacio listo para la segunda fotografía aquí
                                  </p>
                                </div>
                              )}
                            </div>

                            <figcaption className="mt-2.5 flex w-full flex-wrap items-center justify-between gap-2 px-1">
                              <span className="font-letter text-left text-xs text-tinta-suave italic sm:text-sm">
                                {slot.caption}
                              </span>
                              <button
                                type="button"
                                onClick={() => setZoomSlot(slot)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dorado/65 bg-blanco px-2.5 py-1 text-[11px] font-medium text-vino shadow-xs transition-colors hover:bg-[#F7EBDC]"
                              >
                                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                                <span>{isRealPhoto ? 'Ampliar foto' : 'Ver marco'}</span>
                              </button>
                            </figcaption>
                          </figure>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. FULL VERBATIM DEDICATION (Mobile: #3 right after Photo | Desktop: Right Column under Title) */}
                <div className="order-3 md:col-span-7 md:col-start-6 md:row-start-2">
                  <div className="font-letter space-y-4 text-[1.14rem] leading-[1.82] text-tinta sm:text-[1.18rem]">
                    {activeExhibit.dedication.split('\n\n').map((para, idx) => (
                      <p key={idx} className="whitespace-pre-line">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>

                {/* 4. ARROWS & 7 PROGRESS INDICATORS (Mobile: #4 at bottom | Desktop: Bottom spanning gallery plaque) */}
                <nav
                  aria-label="Navegación entre los recuerdos"
                  className="order-4 flex flex-col gap-3 rounded-xl border border-[#DFC79F] bg-[#F4EAD8]/80 px-2.5 py-3 sm:px-3.5 md:col-span-12 md:row-start-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handlePrevExhibit}
                      aria-label={`Recuerdo anterior (${activeId <= 1 ? totalExhibits : activeId - 1} de ${totalExhibits})`}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 bg-blanco px-3.5 py-2 text-xs font-semibold text-vino shadow-xs transition-all hover:border-vino hover:bg-[#FAF0E4] active:scale-[0.98] sm:px-4"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Anterior</span>
                    </button>

                    <div className="order-first w-full text-center sm:order-none sm:w-auto">
                      <p className="text-[11px] font-bold tracking-[0.2em] text-vino uppercase">
                        RECUERDO {activeExhibit.id} DE {totalExhibits}
                      </p>
                      <p className="hidden text-[11px] text-tinta-suave sm:block">
                        Recorre con las flechas o elige un número abajo
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextExhibit}
                      aria-label={`Siguiente recuerdo (${activeId >= totalExhibits ? 1 : activeId + 1} de ${totalExhibits})`}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-dorado px-3.5 py-2 text-xs font-semibold text-blanco shadow-md transition-all hover:brightness-105 active:scale-[0.98] sm:px-4"
                    >
                      <span>Siguiente</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Seven Direct Progress Indicators */}
                  <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[#DEC8A4]/75 pt-2.5">
                    {MUSEUM_EXHIBITS.map((exhibit) => {
                      const isCurrent = exhibit.id === activeId
                      const isVisited = visitedSet.has(exhibit.id)
                      return (
                        <button
                          key={exhibit.id}
                          type="button"
                          onClick={() => handleSelectExhibit(exhibit.id)}
                          aria-current={isCurrent ? 'step' : undefined}
                          aria-label={`Ir al recuerdo ${exhibit.id}: ${exhibit.title}`}
                          className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                            isCurrent
                              ? 'border-vino bg-vino text-blanco shadow-sm ring-2 ring-dorado/70'
                              : isVisited
                                ? 'border-[#5E8D68]/60 bg-[#EAF3EC] text-[#284B31] hover:border-vino/60'
                                : 'border-dorado/60 bg-blanco text-vino hover:border-vino'
                          }`}
                        >
                          {isVisited && !isCurrent && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#3F7A4D]" aria-hidden="true" />
                          )}
                          <span>{exhibit.id}</span>
                          <span className="hidden max-w-[115px] truncate sm:inline">
                            · {exhibit.title}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </nav>
              </div>
            </motion.section>
          </AnimatePresence>

          {/* End-of-tour invitation: shown after visiting the 7th memory or all 7, NEVER auto-opening the letter */}
          {(activeExhibit.id === totalExhibits || allVisited) && (
            <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-xl border border-dorado/55 bg-[#331922] px-4 py-3.5 text-center sm:flex-row sm:px-6 sm:text-left">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#F5D69B] uppercase">
                  {allVisited ? `Ya recorriste nuestros ${totalExhibits} recuerdos, mi amor ♡` : 'Último recuerdo de la galería'}
                </p>
                <p className="font-letter mt-0.5 text-base text-[#F7ECE6] sm:text-lg">
                  {allVisited
                    ? 'Cuando termines de leer con calma, mi vida, pasa a leer nuestra carta final.'
                    : 'Cuando termines este último recuerdo o termines de verlos todos, aquí te espera la carta final.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenFinale}
                disabled={!allVisited}
                title={
                  allVisited
                    ? 'Abrir la carta final del museo'
                    : `Visita primero los ${totalExhibits} recuerdos para desbloquear la sala final`
                }
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-5 py-2.5 text-xs font-semibold text-[#2A0E17] shadow-md transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Heart className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
                <span>
                  {allVisited
                    ? 'Entrar a la sala final ❤️'
                    : `Te faltan ${totalExhibits - visitedSet.size} recuerdos por leer`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Closing Museum Sanctuary Letter */}
      {stage === 'finale' && (
        <div className="border-t border-dorado/30 bg-[#231117] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-left text-tinta shadow-2xl sm:p-9"
          >
            <div className="border-b border-[#E3CFAF] pb-4 text-center">
              <p className="text-[10px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                Sala final · Museo de nosotros
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino">
                {DAY_9_MUSEUM_TEXT.finalTitle}
              </h3>
            </div>

            <div className="font-letter mt-5 space-y-4 text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_9_MUSEUM_TEXT.finalLetter.split('\n\n').map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-6 flex justify-center border-t border-[#E3CFAF] pt-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSoftTap()
                  setStage('gallery')
                  setActiveId(1)
                }}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/70 bg-blanco px-4 py-2 text-xs font-medium text-vino hover:bg-[#FAF0E4]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a recorrer las fotos</span>
              </button>
            </div>
          </motion.article>

          <div className="mx-auto mt-6 max-w-3xl">
            <CelebrationBanner day={9} onReturn={onReturn} />
          </div>
        </div>
      )}

      {/* Native <dialog> Top-Layer Photo Zoom Lightbox */}
      <dialog
        ref={zoomDialogRef}
        aria-labelledby={zoomTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="dialog-wide w-[min(94vw,860px)] rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
      >
        {zoomSlot && (
          <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-dorado/75 bg-[#201016] text-[#FFF8F0]">
            <div className="flex items-center justify-between gap-3 border-b border-dorado/30 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-semibold text-[#F5D69B]">{zoomSlot.id}</p>
                <h4 id={zoomTitleId} className="font-letter truncate text-base text-[#FFF8F0]">
                  {zoomSlot.caption}
                </h4>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Cerrar vista ampliada"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-dorado/55 bg-[#3A1B26] text-[#FFF8F0] hover:bg-[#522435]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="flex max-h-[76dvh] items-center justify-center overflow-auto bg-[#150A0E] p-4 sm:p-6">
              {zoomSlot.url ? (
                <img
                  src={zoomSlot.url}
                  alt={zoomSlot.alt}
                  className="max-h-[68dvh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                />
              ) : (
                <div className="flex min-h-[260px] w-full max-w-md flex-col items-center justify-center rounded-xl border border-dashed border-dorado/70 bg-[#FAF4E8] px-6 py-10 text-center text-tinta shadow-inner">
                  <Frame className="h-10 w-10 text-vino/80" aria-hidden="true" />
                  <p className="mt-3 rounded-full border border-dorado/60 bg-blanco px-3.5 py-1 font-mono text-xs font-semibold text-vino">
                    {zoomSlot.id}
                  </p>
                  <p className="font-letter mt-3 text-lg text-vino-dark italic">
                    {zoomSlot.alt}
                  </p>
                  <p className="mt-2 text-xs text-tinta-suave">
                    Cuando agregues esta fotografía en <code>museumPhotos.ts</code>, aquí podrás ampliarla completa y en alta calidad sin recortes.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
