import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, Heart, Sparkles, Star } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import {
  DAY12_HEART_STARS,
  DAY_12_TEXT,
  UNIVERSE_PLANETS,
  type ConstellationFSMState,
} from '../../data/day12Universe'
import type { Day12UniverseProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { UniverseStageMode } from './Universe3DScene'

const Universe3DScene = lazy(() =>
  import('./Universe3DScene').then((mod) => ({ default: mod.Universe3DScene })),
)

interface Day12UniverseGameProps {
  universeProgress: Day12UniverseProgress
  onUpdateUniverse: (patch: Partial<Day12UniverseProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day12UniverseGame({
  universeProgress,
  onUpdateUniverse,
  onComplete,
  onReturn,
}: Day12UniverseGameProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const didMountRef = useRef(false)

  const [stage, setStage] = useState<'intro' | 'planets' | 'constellation' | 'shootingStar' | 'letter'>(() => {
    if (!universeProgress.started) return 'intro'
    if (universeProgress.letterOpened) return 'letter'
    if (universeProgress.constellationDone) return 'shootingStar'
    return 'planets'
  })
  const [activePlanetId, setActivePlanetId] = useState<number | null>(null)

  const initialStars =
    universeProgress.connectedStarIndices.length > 0
      ? universeProgress.connectedStarIndices
      : universeProgress.constellationDone
        ? DAY12_HEART_STARS.map((s) => s.index)
        : []

  const [fsmState, setFsmState] = useState<ConstellationFSMState>(() => {
    if (universeProgress.constellationDone || initialStars.length >= DAY12_HEART_STARS.length) {
      return 'COMPLETADO'
    }
    if (initialStars.length > 0) return 'CONECTANDO'
    return 'ESPERANDO_INICIO'
  })
  const [errorFlashTick, setErrorFlashTick] = useState(0)
  const [constFeedback, setConstFeedback] = useState<string | null>(null)

  const exploredSet = new Set(universeProgress.exploredPlanetIds)
  const allExplored = exploredSet.size >= UNIVERSE_PLANETS.length
  const activePlanet =
    activePlanetId !== null ? UNIVERSE_PLANETS.find((p) => p.id === activePlanetId) ?? null : null
  const starIndices = initialStars
  const totalStars = DAY12_HEART_STARS.length
  const constellationCompleted =
    universeProgress.constellationDone || starIndices.length >= totalStars

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const scroller = rootRef.current?.closest('.dialog-scroll-body')
    if (scroller) {
      scroller.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  }, [stage, activePlanetId, prefersReduced])

  const sceneMode: UniverseStageMode =
    stage === 'intro'
      ? 'intro'
      : stage === 'planets'
        ? 'planets'
        : stage === 'constellation'
          ? 'constellation'
          : stage === 'shootingStar'
            ? 'shootingStar'
            : 'letter'

  const handleSelectPlanet = (id: number) => {
    soundEngine.playSoftTap()
    setStage('planets')
    setActivePlanetId(id)
    if (!exploredSet.has(id)) {
      const next = [...universeProgress.exploredPlanetIds, id].sort((a, b) => a - b)
      onUpdateUniverse({ exploredPlanetIds: next })
    }
  }

  const handleNextPlanet = () => {
    if (activePlanetId === null) {
      handleSelectPlanet(1)
      return
    }
    const nextUnvisited = UNIVERSE_PLANETS.find((p) => !exploredSet.has(p.id) && p.id !== activePlanetId)
    if (nextUnvisited) {
      handleSelectPlanet(nextUnvisited.id)
    } else if (activePlanetId < UNIVERSE_PLANETS.length) {
      handleSelectPlanet(activePlanetId + 1)
    } else {
      setActivePlanetId(null)
    }
  }

  const handleTapTargetStar = (idx: number) => {
    if (constellationCompleted || fsmState === 'COMPLETADO') return
    const expected = starIndices.length

    if (idx === expected) {
      soundEngine.playHeartPop()
      const nextIndices = [...starIndices, idx]
      const done = nextIndices.length >= totalStars

      if (done) {
        setFsmState('COMPLETADO')
        setConstFeedback(null)
        soundEngine.playWinSparkle()
        onUpdateUniverse({
          connectedStarIndices: nextIndices,
          constellationDone: true,
        })
      } else {
        setFsmState('CONECTANDO')
        const stepIdx = Math.min(
          DAY_12_TEXT.feedbackSteps.length - 1,
          Math.floor((nextIndices.length / totalStars) * DAY_12_TEXT.feedbackSteps.length),
        )
        setConstFeedback(DAY_12_TEXT.feedbackSteps[stepIdx])
        onUpdateUniverse({ connectedStarIndices: nextIndices })
      }
    } else if (starIndices.includes(idx)) {
      soundEngine.playSoftTap()
      setFsmState('ERROR_RECUPERABLE')
      setErrorFlashTick((t) => t + 1)
      setConstFeedback(`Esa estrella ya está encendida. Busca ahora la estrella ${expected + 1} para seguir formando el corazón.`)
    } else {
      soundEngine.playSoftTap()
      setFsmState('ERROR_RECUPERABLE')
      setErrorFlashTick((t) => t + 1)
      setConstFeedback(
        expected === 0
          ? 'Comienza tocando la Estrella 1 (la punta luminosa del corazón) para iniciar el trazo.'
          : `Esa estrella viene después; conecta ahora la Estrella ${expected + 1} (${DAY12_HEART_STARS[expected].label}).`,
      )
    }
  }

  const handleTapDecorativeStar = () => {
    if (constellationCompleted || fsmState === 'COMPLETADO') return
    soundEngine.playSoftTap()
    setFsmState('ERROR_RECUPERABLE')
    setErrorFlashTick((t) => t + 1)
    const expected = starIndices.length
    setConstFeedback(
      `Esa estrellita adorna el espacio; busca la Estrella ${expected + 1} brillante del corazón.`,
    )
  }

  const handleSaveUniverse = () => {
    soundEngine.playWinSparkle()
    onUpdateUniverse({ wishMade: true, letterOpened: true })
    onComplete()
    setStage('letter')
  }

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-[#070A16] text-[#FFF8F0] shadow-xl"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#050711] px-3 py-2 sm:px-5 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-dorado" aria-hidden="true" />
          <span className="truncate text-xs font-semibold tracking-wider text-[#F7DC91]">
            <span className="sm:hidden">Observatorio · Día 12</span>
            <span className="hidden sm:inline">{DAY_12_TEXT.title}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-dorado/45 bg-[#121833] px-2.5 py-1 text-[11px] font-medium text-[#FFE6B8] sm:px-3">
            {exploredSet.size}/{UNIVERSE_PLANETS.length} planetas
          </span>
          {stage === 'planets' && activePlanet && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSoftTap()
                setActivePlanetId(null)
              }}
              className="min-h-8 cursor-pointer rounded-full border border-dorado/55 bg-[#1C244A] px-3 py-1 text-[11px] font-medium text-[#FFF8F0]"
            >
              Ver sistema
            </button>
          )}
        </div>
      </div>

      {/* 3D Observatory Viewport */}
      <div
        className={`relative w-full overflow-hidden ${
          stage === 'intro' ? 'h-[375px] sm:h-[420px]' : 'h-[325px] sm:h-[400px]'
        }`}
      >
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#060814] text-[#FFF8F0]">
              <p className="font-letter text-lg italic">Abriendo la cúpula del observatorio...</p>
            </div>
          }
        >
          <Universe3DScene
            mode={sceneMode}
            activePlanetId={activePlanetId}
            exploredPlanetIds={universeProgress.exploredPlanetIds}
            connectedStarIndices={starIndices}
            errorFlashTick={errorFlashTick}
            onSelectPlanet={handleSelectPlanet}
            onTapTargetStar={handleTapTargetStar}
            onTapDecorativeStar={handleTapDecorativeStar}
          />
        </Suspense>

        {/* Observatory Intro Overlay */}
        {stage === 'intro' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[#050711]/62 p-3 backdrop-blur-[1.5px] sm:p-4">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: prefersReduced ? 0 : 0.45, duration: 0.65 }}
              className="my-auto max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-4 py-4 text-center text-tinta shadow-2xl sm:px-6 sm:py-6"
            >
              <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase sm:text-[11px]">
                12 de diciembre · Observatorio astronómico
              </p>
              <h2 className="font-display mt-1 text-xl leading-snug font-semibold text-vino sm:mt-1.5 sm:text-3xl">
                {DAY_12_TEXT.title}
              </h2>
              <p className="font-letter mt-1.5 text-[0.95rem] leading-snug text-vino-dark italic sm:mt-2 sm:text-lg">
                “{DAY_12_TEXT.subtitle}”
              </p>
              <p className="mt-2 text-xs leading-relaxed text-tinta-suave sm:mt-3 sm:text-sm">
                {DAY_12_TEXT.introBody}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  onUpdateUniverse({ started: true })
                  setStage('planets')
                  setActivePlanetId(null)
                }}
                className="btn-artisan-wine mt-3.5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2 text-xs font-bold tracking-wider text-blanco shadow-lg sm:mt-5 sm:px-7 sm:py-2.5 sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_12_TEXT.enterButton}</span>
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Stage 1: Planetary System & Planet Detail */}
      {stage === 'planets' && (
        <div className="border-t border-dorado/25 bg-[#090D1C] px-4 py-4 sm:px-6">
          <p className="mb-3 text-center text-xs text-[#E3D4B8]">
            {activePlanet
              ? 'Explora cada planeta tocándolo en el espacio o seleccionando abajo:'
              : 'Toca un planeta directamente en el espacio o elige uno abajo para acercarte:'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {UNIVERSE_PLANETS.map((planet) => {
              const visited = exploredSet.has(planet.id)
              const active = activePlanetId === planet.id
              return (
                <button
                  key={planet.id}
                  type="button"
                  onClick={() => handleSelectPlanet(planet.id)}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-[#FFE0A3] bg-[#2D386B] text-[#FFF8F0] shadow-md'
                      : visited
                        ? 'border-[#6FA87C]/65 bg-[#1B312B] text-[#D7F0DD]'
                        : 'border-dorado/35 bg-[#121833] text-[#F2DFBE] hover:border-dorado'
                  }`}
                >
                  {visited && <CheckCircle2 className="h-3.5 w-3.5 text-[#8DD19D]" aria-hidden="true" />}
                  <span>
                    {planet.id}. {planet.title}
                  </span>
                </button>
              )
            })}
          </div>

          {activePlanet && (
            <motion.article
              key={activePlanet.id}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto mt-4 max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-left text-tinta shadow-xl sm:p-7"
            >
              <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase">
                {activePlanet.subtitle}
              </p>
              <h3 className="font-display mt-1 text-xl font-semibold text-vino sm:text-2xl">
                {activePlanet.title}
              </h3>
              <p className="font-letter mt-3 text-[1.15rem] leading-[1.8] text-tinta sm:text-[1.22rem]">
                {activePlanet.dedication}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E3CFAF] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setActivePlanetId(null)
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-vino"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Regresar al sistema planetario</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextPlanet}
                  className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado px-5 py-2 text-xs font-semibold text-blanco"
                >
                  <span>Siguiente planeta</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          )}

          {allExplored && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  setStage('constellation')
                }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-xs font-bold tracking-wider text-[#2A0E17] shadow-lg sm:text-sm"
              >
                <Star className="h-4 w-4 text-vino" aria-hidden="true" />
                <span>{DAY_12_TEXT.constellationHeading}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 2: Heart Constellation Real FSM Activity */}
      {stage === 'constellation' && (
        <div className="border-t border-dorado/25 bg-[#090D1C] px-4 py-5 text-center sm:px-6">
          <div className="mx-auto max-w-2xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-tinta shadow-xl sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-vino sm:text-xl">
                {DAY_12_TEXT.constellationHeading}
              </h3>
              <span className="rounded-full border border-dorado/60 bg-[#FFF8E8] px-3 py-1 text-[11px] font-bold text-vino">
                {starIndices.length}/{totalStars} estrellas
              </span>
            </div>

            <p className="font-letter mt-2 text-[1.06rem] leading-relaxed text-tinta-suave">
              {DAY_12_TEXT.constellationPrompt}
            </p>

            {!constellationCompleted ? (
              <div className="mt-4 space-y-3 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                <p className="text-xs font-medium text-vino">
                  Toca o arrastra sobre las estrellas doradas del espacio (en orden de la 1 a la {totalStars}):
                </p>

                <div className="flex flex-wrap justify-center gap-1.5">
                  {DAY12_HEART_STARS.map((st) => {
                    const linked = starIndices.includes(st.index)
                    const isNext = st.index === starIndices.length
                    return (
                      <button
                        key={st.index}
                        type="button"
                        onClick={() => handleTapTargetStar(st.index)}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                          linked
                            ? 'border-pino bg-pino text-blanco'
                            : isNext
                              ? 'border-dorado bg-[#FFF3D6] text-vino ring-2 ring-dorado/45'
                              : 'border-dorado/45 bg-blanco text-tinta-suave'
                        }`}
                      >
                        <Star className="h-3 w-3" aria-hidden="true" />
                        <span>{st.index + 1}</span>
                      </button>
                    )
                  })}
                </div>

                {constFeedback && (
                  <p
                    className={`text-xs font-semibold ${
                      fsmState === 'ERROR_RECUPERABLE' ? 'text-vino' : 'text-pino'
                    }`}
                  >
                    {constFeedback}
                  </p>
                )}
              </div>
            ) : (
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 space-y-3 rounded-xl border border-dorado/60 bg-[#FFFBF2] p-5"
              >
                <p className="font-display text-2xl font-bold tracking-[0.2em] text-vino">
                  {DAY_12_TEXT.signatureTitle}
                </p>
                <p className="font-letter text-sm text-dorado-dark italic">
                  {DAY_12_TEXT.signatureSubtitle}
                </p>
                <p className="font-letter text-[1.12rem] text-tinta">
                  “{DAY_12_TEXT.constellationCompleteLine}”
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setStage('shootingStar')
                  }}
                  className="btn-artisan-wine mt-2 min-h-11 cursor-pointer rounded-full border border-dorado px-6 py-2.5 text-xs font-bold tracking-wider text-blanco"
                >
                  Mirar la estrella fugaz ✨
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Stage 3: Shooting Star Wish & Save */}
      {stage === 'shootingStar' && (
        <div className="border-t border-dorado/25 bg-[#090D1C] px-4 py-5 text-center sm:px-6">
          <div className="mx-auto max-w-xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-tinta shadow-xl">
            <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase">
              Estrella fugaz en el cielo
            </p>
            <p className="font-letter mt-3 text-[1.18rem] leading-relaxed text-vino italic">
              “{DAY_12_TEXT.shootingStarText}”
            </p>
            <button
              type="button"
              onClick={handleSaveUniverse}
              className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-xs font-bold tracking-wider text-[#2A0E17] shadow-lg sm:text-sm"
            >
              <Heart className="h-4 w-4 text-vino" aria-hidden="true" />
              <span>{DAY_12_TEXT.saveButton}</span>
            </button>
          </div>
        </div>
      )}

      {/* Stage 4: Final Letter */}
      {stage === 'letter' && (
        <div className="border-t border-dorado/30 bg-[#070A16] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-left text-tinta shadow-2xl sm:p-9"
          >
            <div className="border-b border-[#E3CFAF] pb-4 text-center">
              <p className="text-[10px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                12 de diciembre · Un universo con tu nombre
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino">
                {DAY_12_TEXT.signatureTitle} — {DAY_12_TEXT.signatureSubtitle}
              </h3>
            </div>

            <div className="font-letter mt-5 space-y-4 text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_12_TEXT.finalLetter.split('\n\n').map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </motion.article>

          <div className="mx-auto mt-6 max-w-3xl">
            <CelebrationBanner day={12} onReturn={onReturn} />
          </div>
        </div>
      )}
    </div>
  )
}
