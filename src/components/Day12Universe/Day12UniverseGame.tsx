import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Heart, Sparkles, Star } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { DAY_12_TEXT, UNIVERSE_PLANETS } from '../../data/day12Universe'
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
  const [stage, setStage] = useState<'intro' | 'planets' | 'constellation' | 'shootingStar' | 'letter'>(() => {
    if (!universeProgress.started) return 'intro'
    if (universeProgress.letterOpened) return 'letter'
    if (universeProgress.constellationDone) return 'shootingStar'
    return 'planets'
  })
  const [activePlanetId, setActivePlanetId] = useState<number | null>(1)
  const [litCount, setLitCount] = useState<number>(universeProgress.constellationDone ? 8 : 0)

  const exploredSet = new Set(universeProgress.exploredPlanetIds)
  const allExplored = exploredSet.size >= UNIVERSE_PLANETS.length
  const activePlanet = UNIVERSE_PLANETS.find((p) => p.id === activePlanetId) ?? UNIVERSE_PLANETS[0]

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

  const handleTapStar = () => {
    soundEngine.playHeartPop()
    const next = Math.min(8, litCount + 1)
    setLitCount(next)
    if (next >= 8 && !universeProgress.constellationDone) {
      onUpdateUniverse({ constellationDone: true })
    }
  }

  const handleFinishWish = () => {
    soundEngine.playWinSparkle()
    onUpdateUniverse({ wishMade: true, letterOpened: true })
    onComplete()
    setStage('letter')
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-[#070A16] text-[#FFF8F0] shadow-xl">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#050711] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-dorado" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider text-[#F7DC91]">
            {DAY_12_TEXT.title}
          </span>
        </div>

        <span className="rounded-full border border-dorado/45 bg-[#121833] px-3 py-1 text-[11px] font-medium text-[#FFE6B8]">
          {exploredSet.size} de {UNIVERSE_PLANETS.length} planetas explorados
        </span>
      </div>

      {/* 3D Observatory Viewport */}
      <div className="relative h-[325px] w-full overflow-hidden sm:h-[395px]">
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
            constellationNodesLit={litCount}
            onSelectPlanet={handleSelectPlanet}
            onTapConstellationStar={handleTapStar}
          />
        </Suspense>

        {/* Intro Quote Overlay */}
        {stage === 'intro' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#050711]/72 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-6 py-6 text-center text-tinta shadow-2xl"
            >
              <p className="text-[11px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                12 de diciembre · Planetario de nosotros
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold text-vino sm:text-3xl">
                {DAY_12_TEXT.title}
              </h2>
              <p className="font-letter mt-3 text-lg leading-relaxed text-vino-dark italic">
                “{DAY_12_TEXT.entryQuote}”
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  const initial = exploredSet.has(1)
                    ? universeProgress.exploredPlanetIds
                    : [...universeProgress.exploredPlanetIds, 1]
                  onUpdateUniverse({ started: true, exploredPlanetIds: initial })
                  setStage('planets')
                  setActivePlanetId(1)
                }}
                className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-lg"
              >
                <Sparkles className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_12_TEXT.enterButton}</span>
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Stage 1: Explore 5 Planets */}
      {stage === 'planets' && (
        <div className="border-t border-dorado/25 bg-[#090D1C] px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {UNIVERSE_PLANETS.map((planet) => {
              const visited = exploredSet.has(planet.id)
              const active = activePlanetId === planet.id
              return (
                <button
                  key={planet.id}
                  type="button"
                  onClick={() => handleSelectPlanet(planet.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-[#FFE0A3] bg-[#2D386B] text-[#FFF8F0] shadow-md'
                      : visited
                        ? 'border-[#6FA87C]/60 bg-[#1B312B] text-[#D7F0DD]'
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
            <div className="font-letter mt-3 space-y-3 text-[1.15rem] leading-[1.8] text-tinta sm:text-[1.2rem]">
              {activePlanet.dedication.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {allExplored && (
              <div className="mt-5 border-t border-[#E3CFAF] pt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playOpenGift()
                    setStage('constellation')
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-sm font-semibold text-[#2A0E17] shadow-lg"
                >
                  <Star className="h-4 w-4 text-vino" aria-hidden="true" />
                  <span>Construir nuestra constelación ✨</span>
                </button>
              </div>
            )}
          </motion.article>
        </div>
      )}

      {/* Stage 2: Build Heart Constellation */}
      {stage === 'constellation' && (
        <div className="border-t border-dorado/25 bg-[#090D1C] px-4 py-5 text-center sm:px-6">
          <div className="mx-auto max-w-xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-tinta shadow-xl sm:p-6">
            <h3 className="font-display text-xl font-semibold text-vino">
              Nuestra constelación en el cielo
            </h3>
            <p className="mt-2 text-sm text-tinta-suave">
              Toca las estrellas en el planetario o pulsa el botón para iluminar nuestro corazón.
            </p>
            <button
              type="button"
              disabled={litCount >= 8}
              onClick={handleTapStar}
              className="btn-artisan-wine mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-dorado px-5 py-2 text-xs font-semibold text-blanco disabled:opacity-50"
            >
              <Star className="h-3.5 w-3.5 text-[#FFE2A6]" aria-hidden="true" />
              <span>Conectar estrella ({litCount}/8)</span>
            </button>

            {litCount >= 8 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-xl border border-dorado/55 bg-[#FFFBF2] p-4"
              >
                <p className="font-display text-lg font-semibold text-vino">
                  {DAY_12_TEXT.constellationReveal}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setStage('shootingStar')
                  }}
                  className="btn-artisan-wine mt-3 cursor-pointer rounded-full border border-dorado px-6 py-2 text-xs font-semibold text-blanco"
                >
                  Mirar la estrella fugaz ✨
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Stage 3: Shooting Star Wish (Never auto-closes!) */}
      {stage === 'shootingStar' && (
        <div className="border-t border-dorado/25 bg-[#090D1C] px-4 py-5 text-center sm:px-6">
          <div className="mx-auto max-w-xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-tinta shadow-xl">
            <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase">
              Estrella fugaz en el cielo
            </p>
            <p className="font-letter mt-3 text-[1.2rem] leading-relaxed text-vino italic">
              “{DAY_12_TEXT.shootingStarText}”
            </p>
            <button
              type="button"
              onClick={handleFinishWish}
              className="inline-flex min-h-11 mt-5 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-sm font-semibold text-[#2A0E17] shadow-lg"
            >
              <Heart className="h-4 w-4 text-vino" aria-hidden="true" />
              <span>{DAY_12_TEXT.shootingStarContinue}</span>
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
                {DAY_12_TEXT.constellationReveal}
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
