import { motion, useReducedMotion } from 'framer-motion'
import {
  Archive,
  Backpack,
  CheckCircle2,
  Flower2,
  Heart,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Sparkles,
  Star,
  Undo2,
  X,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import {
  DAY_11_TEXT,
  HEART_TARGET_STARS,
  isPista1Valid,
  isPista3Valid,
  recoverStableFSMState,
  type Day11FSMState,
} from '../../data/day11Treasure'
import type { Day11TreasureProgress } from '../../hooks/useAdventProgress'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Treasure3DScene = lazy(() =>
  import('./Treasure3DScene').then((mod) => ({ default: mod.Treasure3DScene })),
)

interface Day11TreasureGameProps {
  treasureProgress: Day11TreasureProgress
  onUpdateTreasure: (patch: Partial<Day11TreasureProgress>) => void
  onSaveTreasurePrize: () => void
  onComplete: () => void
  onReturn: () => void
}

export function Day11TreasureGame({
  treasureProgress,
  onUpdateTreasure,
  onSaveTreasurePrize,
  onComplete,
  onReturn,
}: Day11TreasureGameProps) {
  const prefersReduced = useReducedMotion()

  const initialFSM = recoverStableFSMState(
    treasureProgress.fsmState,
    treasureProgress.solvedStep,
    treasureProgress.finaleOpened,
  )

  const [fsmState, setFsmState] = useState<Day11FSMState>(initialFSM)
  const [introDoorOpening, setIntroDoorOpening] = useState(false)
  const [chestOpening, setChestOpening] = useState(false)
  const [inventoryOpen, setInventoryOpen] = useState(false)
  const [paused, setPaused] = useState(false)

  // Local riddle / interaction feedback states
  const [answerInput, setAnswerInput] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [selectedFlowerId, setSelectedFlowerId] = useState<string | null>(null)
  const [starError, setStarError] = useState<string | null>(null)
  const [visibleLetterCount, setVisibleLetterCount] = useState(
    initialFSM === 'CARTA_FINAL' || initialFSM === 'COMPLETADO' ? DAY_11_TEXT.cartaFinal.paragraphs.length : 1,
  )

  // Re-entrancy lock so double clicks never fire overlapping transitions or chest openings
  const lockRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const clearScheduled = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearScheduled()
    }
  }, [])

  // Progressive paragraph reveal in CARTA_FINAL (never disappears, gentle pacing)
  useEffect(() => {
    if (fsmState !== 'CARTA_FINAL') return
    if (prefersReduced) {
      setVisibleLetterCount(DAY_11_TEXT.cartaFinal.paragraphs.length)
      return
    }
    setVisibleLetterCount(1)
    let count = 1
    const interval = window.setInterval(() => {
      count += 1
      setVisibleLetterCount(count)
      if (count >= DAY_11_TEXT.cartaFinal.paragraphs.length) {
        window.clearInterval(interval)
      }
    }, 550)
    return () => window.clearInterval(interval)
  }, [fsmState, prefersReduced])

  const keyObtained = treasureProgress.keyObtained || treasureProgress.solvedStep >= 1
  const gardenSolved = treasureProgress.discoveredFlowers.length >= 3 || treasureProgress.solvedStep >= 2
  const boxSolved = treasureProgress.boxSolved || treasureProgress.solvedStep >= 3
  const starCount =
    treasureProgress.connectedStarIndices.length > 0
      ? treasureProgress.connectedStarIndices.length
      : treasureProgress.connectedStarCount
  const starIndices =
    treasureProgress.connectedStarIndices.length > 0
      ? treasureProgress.connectedStarIndices
      : Array.from({ length: Math.min(8, treasureProgress.connectedStarCount) }, (_, i) => i)
  const constellationSolved = starIndices.length >= HEART_TARGET_STARS.length || treasureProgress.solvedStep >= 4
  const chestOpened = treasureProgress.chestOpened || treasureProgress.finaleOpened || treasureProgress.solvedStep >= 5

  const clueCount =
    (keyObtained ? 1 : 0) + (gardenSolved ? 1 : 0) + (boxSolved ? 1 : 0) + (constellationSolved ? 1 : 0)

  const setPersistentStage = (next: Day11FSMState, extraPatch?: Partial<Day11TreasureProgress>) => {
    setFsmState(next)
    setFeedback(null)
    setShowHint(false)
    setAnswerInput('')
    setStarError(null)
    onUpdateTreasure({ fsmState: next, ...extraPatch })
  }

  const runTransition = (
    transState: Day11FSMState,
    destState: Day11FSMState,
    durationMs: number,
    extraPatch?: Partial<Day11TreasureProgress>,
  ) => {
    if (lockRef.current) return
    lockRef.current = true
    clearScheduled()
    setPersistentStage(transState, extraPatch)
    const wait = prefersReduced ? 650 : durationMs
    timerRef.current = window.setTimeout(() => {
      lockRef.current = false
      setPersistentStage(destState)
    }, wait)
  }

  // INTRO: Begin Adventure -> Door Opens -> ESCENA_1
  const handleBeginAdventure = () => {
    if (lockRef.current || fsmState !== 'INTRO') return
    lockRef.current = true
    setIntroDoorOpening(true)
    clearScheduled()
    const wait = prefersReduced ? 550 : 2100
    timerRef.current = window.setTimeout(() => {
      setIntroDoorOpening(false)
      lockRef.current = false
      setPersistentStage('ESCENA_1', { started: true })
    }, wait)
  }

  // ESCENA 1: Inspect jacket + solve TU AROMA -> obtain golden key
  const handleInspectJacket = () => {
    if (fsmState !== 'ESCENA_1' || treasureProgress.jacketInteracted) return
    onUpdateTreasure({ jacketInteracted: true })
  }

  const handleSubmitPista1 = () => {
    if (fsmState !== 'ESCENA_1' || !treasureProgress.jacketInteracted || keyObtained) return
    if (isPista1Valid(answerInput)) {
      setFeedback(null)
      setShowHint(false)
      setAnswerInput('')
      onUpdateTreasure({
        keyObtained: true,
        solvedStep: Math.max(treasureProgress.solvedStep, 1),
      })
    } else {
      setFeedback('Casi, mi amor… son dos palabritas exactas: piensa en lo que dejas en mi ropa cuando me abrazas. ♡')
    }
  }

  const handleToGarden = () => {
    if (!keyObtained) return
    runTransition('TRANSICION_1', 'ESCENA_2', 3100)
  }

  // ESCENA 2: Discover 3 distinct non-rose flowers once each
  const handleDiscoverFlower = (flowerId: string) => {
    if (fsmState !== 'ESCENA_2') return
    setSelectedFlowerId(flowerId)
    if (treasureProgress.discoveredFlowers.includes(flowerId)) return
    const next = [...treasureProgress.discoveredFlowers, flowerId]
    const all3 = next.length >= 3
    onUpdateTreasure({
      discoveredFlowers: next,
      solvedStep: all3 ? Math.max(treasureProgress.solvedStep, 2) : treasureProgress.solvedStep,
    })
  }

  const handleToMemoryBox = () => {
    if (!gardenSolved) return
    runTransition('TRANSICION_2', 'ESCENA_3', 3100)
  }

  // ESCENA 3: Touch carved box + solve TUS RECUERDOS / LOS RECUERDOS
  const handleInspectBox = () => {
    if (fsmState !== 'ESCENA_3' || treasureProgress.boxInspected) return
    onUpdateTreasure({ boxInspected: true })
  }

  const handleSubmitPista3 = () => {
    if (fsmState !== 'ESCENA_3' || !treasureProgress.boxInspected || boxSolved) return
    if (isPista3Valid(answerInput)) {
      setFeedback(null)
      setShowHint(false)
      setAnswerInput('')
      onUpdateTreasure({
        boxSolved: true,
        solvedStep: Math.max(treasureProgress.solvedStep, 3),
      })
    } else {
      setFeedback('Casi, mi amor… piensa en esos momentos bonitos nuestros que siempre guardo conmigo aunque no los pueda tocar. ♡')
    }
  }

  const handleToSky = () => {
    if (!boxSolved) return
    runTransition('TRANSICION_3', 'ESCENA_4', 3300)
  }

  // ESCENA 4: Real interactive 8-star heart constellation (ordered connect + undo + wrong feedback)
  const handleClickTargetStar = (clickedIdx: number) => {
    if (fsmState !== 'ESCENA_4' || constellationSolved) return
    const expectedNext = starIndices.length
    if (clickedIdx === expectedNext) {
      const nextIndices = [...starIndices, clickedIdx]
      const done = nextIndices.length >= HEART_TARGET_STARS.length
      setStarError(null)
      onUpdateTreasure({
        connectedStarIndices: nextIndices,
        connectedStarCount: nextIndices.length,
        solvedStep: done ? Math.max(treasureProgress.solvedStep, 4) : treasureProgress.solvedStep,
      })
    } else if (starIndices.includes(clickedIdx)) {
      setStarError('Esa estrella ya la uniste, mi amor; busca la siguiente luz dorada. ♡')
    } else {
      setStarError(
        `Aún falta unir primero la estrella ${expectedNext + 1} (${HEART_TARGET_STARS[expectedNext].label}), mi amor.`,
      )
    }
  }

  const handleClickWrongStar = () => {
    if (fsmState !== 'ESCENA_4' || constellationSolved) return
    setStarError('Esa estrellita solo adorna nuestro cielo, mi amor; sigue las doradas del corazón. ♡')
  }

  const handleUndoStar = () => {
    if (fsmState !== 'ESCENA_4' || starIndices.length === 0 || constellationSolved) return
    const nextIndices = starIndices.slice(0, -1)
    setStarError(null)
    onUpdateTreasure({
      connectedStarIndices: nextIndices,
      connectedStarCount: nextIndices.length,
    })
  }

  const handleToFinalGlade = () => {
    if (!constellationSolved) return
    runTransition('TRANSICION_4', 'ESCENA_FINAL', 3300)
  }

  // ESCENA FINAL: Touch chest -> Key unlocks -> Lid lifts -> Warm Light -> Revelation -> CARTA FINAL
  const handleStartOpenChest = () => {
    if (fsmState !== 'ESCENA_FINAL' || chestOpened || lockRef.current || !keyObtained) return
    lockRef.current = true
    setChestOpening(true)
    clearScheduled()
    const wait = prefersReduced ? 650 : 2750
    timerRef.current = window.setTimeout(() => {
      setChestOpening(false)
      lockRef.current = false
      onUpdateTreasure({
        chestOpened: true,
        solvedStep: 5,
      })
      onSaveTreasurePrize()
    }, wait)
  }

  const handleReadCartaFinal = () => {
    if (!chestOpened || lockRef.current) return
    setPersistentStage('CARTA_FINAL', { finaleOpened: true })
    onComplete()
  }

  const handleCompleteExperience = () => {
    setPersistentStage('COMPLETADO', { finaleOpened: true, chestOpened: true })
    onComplete()
  }

  const handleResetAdventure = () => {
    clearScheduled()
    lockRef.current = false
    setIntroDoorOpening(false)
    setChestOpening(false)
    setSelectedFlowerId(null)
    setInventoryOpen(false)
    setPaused(false)
    setVisibleLetterCount(1)
    setPersistentStage('INTRO', {
      fsmState: 'INTRO',
      started: false,
      solvedStep: 0,
      jacketInteracted: false,
      keyObtained: false,
      discoveredFlowers: [],
      boxInspected: false,
      boxSolved: false,
      connectedStarIndices: [],
      connectedStarCount: 0,
      chestOpened: false,
      finaleOpened: false,
    })
  }

  // Completed stage navigator (strictly read-only review of ALREADY completed stages — cannot skip ahead!)
  const canJumpTo = (target: Day11FSMState): boolean => {
    if (lockRef.current) return false
    if (target === 'ESCENA_1') return treasureProgress.started
    if (target === 'ESCENA_2') return keyObtained
    if (target === 'ESCENA_3') return gardenSolved
    if (target === 'ESCENA_4') return boxSolved
    if (target === 'ESCENA_FINAL') return constellationSolved
    if (target === 'CARTA_FINAL') return chestOpened
    return false
  }

  const activeFlowerDetail = DAY_11_TEXT.escena2.flowers.find(
    (f) => f.id === (selectedFlowerId ?? treasureProgress.discoveredFlowers[treasureProgress.discoveredFlowers.length - 1]),
  )

  return (
    <div className="relative overflow-hidden rounded-2xl border border-dorado/65 bg-[#091219] text-[#FFF8F0] shadow-xl">
      {/* Top Bar (Zero Audio/Mic) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#060E14] px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-dorado" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider text-[#F7DC91]">
            {DAY_11_TEXT.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Collapsible Inventory Trigger */}
          <button
            type="button"
            onClick={() => setInventoryOpen((o) => !o)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/55 bg-[#12222C] px-3 py-1 text-[11px] font-semibold text-[#FFE6B8] hover:border-dorado"
            aria-expanded={inventoryOpen}
          >
            <Backpack className="h-3.5 w-3.5 text-dorado" aria-hidden="true" />
            <span>Inventario ({clueCount}/4)</span>
          </button>

          {/* Pause / Exit control */}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/40 bg-[#101C24] px-2.5 py-1 text-[11px] font-medium text-[#E9DEC8] hover:border-dorado"
            aria-label={paused ? 'Reanudar aventura' : 'Pausar aventura'}
          >
            {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
            <span className="hidden sm:inline">{paused ? 'Reanudar' : 'Pausar'}</span>
          </button>

          {fsmState !== 'INTRO' && (
            <button
              type="button"
              onClick={handleResetAdventure}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/35 bg-[#101C24] px-2.5 py-1 text-[11px] font-medium text-[#E9DEC8] hover:border-dorado"
              aria-label="Reiniciar aventura desde el inicio"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Inventory Drawer */}
      {inventoryOpen && (
        <div className="border-b border-dorado/30 bg-[#0D1A23] px-4 py-3.5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#F5D692] uppercase">
              Pistas reunidas en tu camino
            </p>
            <button
              type="button"
              onClick={() => setInventoryOpen(false)}
              className="cursor-pointer rounded-full p-1 text-[#D7CCB8] hover:text-blanco"
              aria-label="Cerrar inventario"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: KeyRound,
                name: '1. Llave del aroma',
                done: keyObtained,
                detail: keyObtained ? 'Guardada' : 'Pendiente',
              },
              {
                icon: Flower2,
                name: '2. Palabras del jardín',
                done: gardenSolved,
                detail: gardenSolved
                  ? 'TERNURA · ALEGRÍA · AMOR'
                  : `${treasureProgress.discoveredFlowers.length}/3 flores`,
              },
              {
                icon: Archive,
                name: '3. Fragmento de recuerdos',
                done: boxSolved,
                detail: boxSolved ? 'Guardado' : 'Pendiente',
              },
              {
                icon: Heart,
                name: '4. Corazón de estrellas',
                done: constellationSolved,
                detail: constellationSolved ? 'G + D iluminado' : `${starCount}/8 estrellas`,
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.name}
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs ${
                    item.done
                      ? 'border-[#73AA7F]/60 bg-[#162C22] text-[#E6F8EA]'
                      : 'border-dorado/25 bg-[#11202A] text-[#C9C1B0]'
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${item.done ? 'text-[#97DCA6]' : 'text-dorado/60'}`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-[11px] opacity-85">
                      {item.done ? `Encontrada · ${item.detail}` : `Pendiente (${item.detail})`}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Unlocked Chapter Review Bar (strictly completed chapters — never skips unsolved clues) */}
      {fsmState !== 'INTRO' && !fsmState.startsWith('TRANSICION_') && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 border-b border-dorado/20 bg-[#0B151D] px-3 py-2 text-[11px]">
          {(
            [
              { id: 'ESCENA_1', label: '1. Vestidor' },
              { id: 'ESCENA_2', label: '2. Jardín' },
              { id: 'ESCENA_3', label: '3. Caja' },
              { id: 'ESCENA_4', label: '4. Cielo' },
              { id: 'ESCENA_FINAL', label: '5. Cofre' },
            ] as const
          ).map((ch) => {
            const unlocked = canJumpTo(ch.id)
            const active = fsmState === ch.id
            return (
              <button
                key={ch.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && setPersistentStage(ch.id)}
                className={`rounded-full px-3 py-1 font-medium transition-colors ${
                  active
                    ? 'border border-dorado bg-vino text-blanco'
                    : unlocked
                      ? 'cursor-pointer border border-dorado/40 bg-[#14232E] text-[#F2DFB9] hover:border-dorado'
                      : 'cursor-not-allowed border border-blanco/10 bg-[#0D161E] text-blanco/35'
                }`}
              >
                {ch.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Interactive 3D Viewport */}
      <div className="relative h-[420px] w-full overflow-hidden sm:h-[410px]">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#091318] text-[#FFF8F0]">
              <p className="font-letter text-lg italic">Preparando los senderos del bosque...</p>
            </div>
          }
        >
          <Treasure3DScene
            fsmState={fsmState}
            introDoorOpening={introDoorOpening}
            jacketInteracted={treasureProgress.jacketInteracted}
            keyObtained={keyObtained}
            discoveredFlowers={treasureProgress.discoveredFlowers}
            boxInspected={treasureProgress.boxInspected}
            boxSolved={boxSolved}
            connectedStarIndices={starIndices}
            chestOpening={chestOpening}
            chestOpened={chestOpened}
            onInspectJacket={handleInspectJacket}
            onDiscoverFlower={handleDiscoverFlower}
            onInspectBox={handleInspectBox}
            onClickTargetStar={handleClickTargetStar}
            onClickWrongStar={handleClickWrongStar}
            onStartOpenChest={handleStartOpenChest}
          />
        </Suspense>

        {/* Paused curtain overlay */}
        {paused && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#060C12]/82 p-4 backdrop-blur-xs">
            <div className="max-w-sm rounded-2xl border border-dorado/65 bg-[#FAF4E8] p-6 text-center text-tinta shadow-2xl">
              <h3 className="font-display text-xl font-semibold text-vino">Aventura en pausa</h3>
              <p className="mt-2 text-sm text-tinta-suave">
                Tranquila, mi amor, tu progreso y tus pistas quedan guardaditos aquí.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-5 py-2 text-xs font-semibold text-blanco"
                >
                  Seguir explorando
                </button>
                <button
                  type="button"
                  onClick={onReturn}
                  className="min-h-11 cursor-pointer rounded-full border border-dorado/65 bg-blanco px-5 py-2 text-xs font-medium text-vino"
                >
                  Salir al calendario
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INTRO Curtain */}
        {fsmState === 'INTRO' && !introDoorOpening && !paused && (
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[#060E15]/68 p-3 backdrop-blur-[1.5px] sm:p-4">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="my-auto max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-4 py-4 text-center text-tinta shadow-2xl sm:px-6 sm:py-6"
            >
              <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase sm:text-[11px]">
                11 de diciembre · Aventura mágica
              </p>
              <h2 className="font-display mt-1 text-xl font-semibold text-vino sm:text-3xl">
                {DAY_11_TEXT.title}
              </h2>
              <div className="font-letter mt-2 space-y-1.5 text-[0.98rem] leading-snug text-tinta sm:mt-3 sm:space-y-2 sm:text-[1.14rem] sm:leading-relaxed">
                {DAY_11_TEXT.intro.text.split('\n\n').map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <button
                type="button"
                onClick={handleBeginAdventure}
                className="btn-artisan-wine mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/80 px-6 py-2 text-xs font-bold tracking-wider text-blanco shadow-lg sm:mt-5 sm:px-7 sm:py-2.5"
              >
                <KeyRound className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_11_TEXT.intro.button}</span>
              </button>
            </motion.div>
          </div>
        )}

        {/* TRANSITION OVERLAYS (1..4) */}
        {fsmState.startsWith('TRANSICION_') && (
          <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#060D15]/42 p-4 backdrop-blur-[1px]">
            <div className="max-w-md rounded-2xl border border-dorado/55 bg-[#0F1B26]/90 px-6 py-5 text-center text-[#FFF8F0] shadow-2xl">
              <Sparkles className="mx-auto h-6 w-6 text-[#FFE29C]" aria-hidden="true" />
              <p className="font-letter mt-2 text-lg leading-relaxed italic">
                {fsmState === 'TRANSICION_1' &&
                  'La llave gira despacio, mi amor, y abre la entrada a un jardín iluminado solo para ti...'}
                {fsmState === 'TRANSICION_2' &&
                  'Ternura, Alegría y Amor se encienden juntas y te guían hacia nuestros recuerdos, mi amor...'}
                {fsmState === 'TRANSICION_3' &&
                  'El fragmento del mapa brilla y abre sobre nosotros un cielo lleno de estrellas, mi amor...'}
                {fsmState === 'TRANSICION_4' &&
                  'Nuestro corazón de estrellas baja despacito hasta el claro donde te espera el cofre, mi amor...'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* ACTIVE SCENE INTERACTION PANEL BELOW VIEWPORT                          */}
      {/* ===================================================================== */}
      {!paused &&
        fsmState !== 'INTRO' &&
        !fsmState.startsWith('TRANSICION_') &&
        fsmState !== 'CARTA_FINAL' &&
        fsmState !== 'COMPLETADO' && (
          <div className="border-t border-dorado/25 bg-[#0B1720] px-4 py-5 sm:px-6">
            <div className="mx-auto max-w-2xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-left text-tinta shadow-xl sm:p-7">
              {/* ESCENA 1 — EL AROMA QUE SE QUEDA CONMIGO */}
              {fsmState === 'ESCENA_1' && (
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-vino">
                    {DAY_11_TEXT.escena1.title}
                  </h3>
                  <div className="font-letter space-y-2.5 text-[1.1rem] leading-relaxed text-tinta-suave">
                    {DAY_11_TEXT.escena1.initialText.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  {!treasureProgress.jacketInteracted ? (
                    <div className="rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                      <p className="text-sm text-tinta-suave">{DAY_11_TEXT.escena1.touchPrompt}</p>
                      <button
                        type="button"
                        onClick={handleInspectJacket}
                        className="btn-artisan-wine mt-3 min-h-11 cursor-pointer rounded-full border border-dorado px-5 py-2 text-xs font-semibold text-blanco"
                      >
                        Tocar la prenda del perchero
                      </button>
                    </div>
                  ) : !keyObtained ? (
                    <div className="space-y-4 rounded-xl border border-dorado/55 bg-[#FFFDF8] p-4">
                      <div className="font-letter space-y-2.5 text-[1.12rem] leading-relaxed text-tinta">
                        {DAY_11_TEXT.escena1.revealText.split('\n\n').map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                      <p className="text-sm font-semibold text-vino">
                        {DAY_11_TEXT.escena1.question}
                      </p>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          handleSubmitPista1()
                        }}
                        className="flex flex-col gap-2.5 sm:flex-row"
                      >
                        <input
                          type="text"
                          value={answerInput}
                          onChange={(e) => {
                            setAnswerInput(e.target.value)
                            setFeedback(null)
                          }}
                          placeholder="Escribe aquí (dos palabras)..."
                          aria-label="Respuesta escena 1"
                          className="min-h-11 flex-1 rounded-xl border border-dorado/75 bg-blanco px-4 py-2.5 text-sm text-tinta focus:border-vino focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="btn-artisan-wine min-h-11 cursor-pointer rounded-xl border border-dorado px-5 py-2.5 text-xs font-semibold text-blanco"
                        >
                          Revelar llave
                        </button>
                      </form>
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="cursor-pointer text-xs font-medium text-vino underline"
                      >
                        {showHint ? 'Ocultar pista' : 'Necesito una pista suave'}
                      </button>
                      {showHint && <p className="text-xs text-tinta-suave">{DAY_11_TEXT.escena1.hint}</p>}
                      {feedback && <p className="text-xs font-medium text-vino">{feedback}</p>}
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-[#73AA7F]/60 bg-[#F2FBF4] p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-pino">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{DAY_11_TEXT.escena1.successText}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleToGarden}
                        className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-6 py-2.5 text-xs font-bold tracking-wider text-blanco"
                      >
                        {DAY_11_TEXT.escena1.nextButton}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ESCENA 2 — EL JARDÍN SECRETO (ZERO ROSES) */}
              {fsmState === 'ESCENA_2' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-vino">
                      {DAY_11_TEXT.escena2.title}
                    </h3>
                    <span className="rounded-full border border-dorado/60 bg-[#FFF8E8] px-3 py-1 text-[11px] font-bold text-vino">
                      FLORES ENCONTRADAS: {treasureProgress.discoveredFlowers.length}/3
                    </span>
                  </div>

                  <div className="font-letter space-y-2 text-[1.08rem] leading-relaxed text-tinta-suave">
                    {DAY_11_TEXT.escena2.introText.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {DAY_11_TEXT.escena2.flowers.map((fl) => {
                      const found = treasureProgress.discoveredFlowers.includes(fl.id)
                      return (
                        <button
                          key={fl.id}
                          type="button"
                          onClick={() => handleDiscoverFlower(fl.id)}
                          className={`flex min-h-12 cursor-pointer flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                            found
                              ? 'border-pino bg-pino text-blanco shadow-sm'
                              : 'border-dorado/65 bg-blanco text-vino hover:bg-[#FFF6E5]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                            {found && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            {found ? fl.word : fl.species}
                          </span>
                          <span className="mt-0.5 text-[11px] opacity-85">{fl.locationLabel}</span>
                        </button>
                      )
                    })}
                  </div>

                  {activeFlowerDetail && treasureProgress.discoveredFlowers.includes(activeFlowerDetail.id) && (
                    <div className="rounded-xl border border-dorado/55 bg-[#FFFBF2] p-4">
                      <p className="text-xs font-bold tracking-[0.2em] text-vino uppercase">
                        {activeFlowerDetail.word}
                      </p>
                      <p className="font-letter mt-1 text-lg text-tinta italic">
                        “{activeFlowerDetail.dedication}”
                      </p>
                    </div>
                  )}

                  {gardenSolved && (
                    <div className="space-y-3 border-t border-[#E3CFAF] pt-4">
                      <p className="font-letter text-[1.1rem] text-tinta">
                        {DAY_11_TEXT.escena2.finalText}
                      </p>
                      <button
                        type="button"
                        onClick={handleToMemoryBox}
                        className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-6 py-2.5 text-xs font-bold tracking-wider text-blanco"
                      >
                        {DAY_11_TEXT.escena2.nextButton}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ESCENA 3 — LA CAJA DE RECUERDOS (ZERO AUDIO) */}
              {fsmState === 'ESCENA_3' && (
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-semibold text-vino">
                    {DAY_11_TEXT.escena3.title}
                  </h3>
                  <div className="font-letter space-y-2.5 text-[1.1rem] leading-relaxed text-tinta-suave">
                    {DAY_11_TEXT.escena3.introText.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  {!treasureProgress.boxInspected ? (
                    <div className="rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                      <p className="text-sm text-tinta-suave">{DAY_11_TEXT.escena3.touchPrompt}</p>
                      <button
                        type="button"
                        onClick={handleInspectBox}
                        className="btn-artisan-wine mt-3 min-h-11 cursor-pointer rounded-full border border-dorado px-5 py-2 text-xs font-semibold text-blanco"
                      >
                        Tocar la caja de recuerdos
                      </button>
                    </div>
                  ) : !boxSolved ? (
                    <div className="space-y-4 rounded-xl border border-dorado/55 bg-[#FFFDF8] p-4">
                      <p className="text-sm font-semibold text-vino">{DAY_11_TEXT.escena3.riddle}</p>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          handleSubmitPista3()
                        }}
                        className="flex flex-col gap-2.5 sm:flex-row"
                      >
                        <input
                          type="text"
                          value={answerInput}
                          onChange={(e) => {
                            setAnswerInput(e.target.value)
                            setFeedback(null)
                          }}
                          placeholder="Escribe tu respuesta..."
                          aria-label="Respuesta escena 3"
                          className="min-h-11 flex-1 rounded-xl border border-dorado/75 bg-blanco px-4 py-2.5 text-sm text-tinta focus:border-vino focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="btn-artisan-wine min-h-11 cursor-pointer rounded-xl border border-dorado px-5 py-2.5 text-xs font-semibold text-blanco"
                        >
                          Abrir cerradura
                        </button>
                      </form>
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="cursor-pointer text-xs font-medium text-vino underline"
                      >
                        {showHint ? 'Ocultar pista' : 'Necesito una pista suave'}
                      </button>
                      {showHint && <p className="text-xs text-tinta-suave">{DAY_11_TEXT.escena3.hint}</p>}
                      {feedback && <p className="text-xs font-medium text-vino">{feedback}</p>}
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-[#73AA7F]/60 bg-[#F2FBF4] p-4">
                      <p className="font-letter text-[1.12rem] font-medium text-pino">
                        “{DAY_11_TEXT.escena3.successText}”
                      </p>
                      <button
                        type="button"
                        onClick={handleToSky}
                        className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-6 py-2.5 text-xs font-bold tracking-wider text-blanco"
                      >
                        {DAY_11_TEXT.escena3.nextButton}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ESCENA 4 — NUESTRO CIELO (REAL INTERACTIVE CONSTELLATION) */}
              {fsmState === 'ESCENA_4' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-vino">
                      {DAY_11_TEXT.escena4.title}
                    </h3>
                    <span className="rounded-full border border-dorado/60 bg-[#FFF8E8] px-3 py-1 text-[11px] font-bold text-vino">
                      ESTRELLAS UNIDAS: {starCount}/8
                    </span>
                  </div>

                  <div className="font-letter space-y-1.5 text-[1.08rem] leading-relaxed text-tinta-suave">
                    {DAY_11_TEXT.escena4.introText.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  {!constellationSolved ? (
                    <div className="space-y-3 rounded-xl border border-dorado/45 bg-[#FFFBF3] p-4">
                      <p className="text-xs font-medium text-tinta-suave">
                        {DAY_11_TEXT.escena4.instruction}
                      </p>

                      {/* Accessible Touch / Tap Constellation Stars Grid (mirrors real 3D coordinates cleanly) */}
                      <div className="flex flex-wrap gap-2">
                        {HEART_TARGET_STARS.map((st) => {
                          const linked = starIndices.includes(st.index)
                          const isNext = st.index === starIndices.length
                          return (
                            <button
                              key={st.index}
                              type="button"
                              onClick={() => handleClickTargetStar(st.index)}
                              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                                linked
                                  ? 'border-pino bg-pino text-blanco'
                                  : isNext
                                    ? 'border-dorado bg-[#FFF3D6] text-vino ring-2 ring-dorado/45'
                                    : 'border-dorado/50 bg-blanco text-tinta-suave hover:bg-[#FFF9EB]'
                              }`}
                            >
                              <Star className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Estrella {st.index + 1}</span>
                            </button>
                          )
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={starIndices.length === 0}
                          onClick={handleUndoStar}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/50 bg-blanco px-3.5 py-1.5 text-xs font-medium text-vino disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Deshacer último trazo</span>
                        </button>
                      </div>

                      {starError && <p className="text-xs font-medium text-vino">{starError}</p>}
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-dorado/65 bg-[#FFFBF2] p-5 text-center">
                      <p className="font-letter text-lg text-vino italic">
                        “{DAY_11_TEXT.escena4.revealLine}”
                      </p>
                      <div>
                        <p className="font-display text-2xl font-bold tracking-[0.22em] text-vino">
                          {DAY_11_TEXT.escena4.signatureTitle}
                        </p>
                        <p className="font-letter text-sm text-dorado-dark italic">
                          {DAY_11_TEXT.escena4.signatureSubtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleToFinalGlade}
                        className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-6 py-2.5 text-xs font-bold tracking-wider text-blanco"
                      >
                        {DAY_11_TEXT.escena4.nextButton}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ESCENA 5 — EL COFRE FINAL */}
              {fsmState === 'ESCENA_FINAL' && (
                <div className="space-y-4 text-center">
                  <h3 className="font-display text-xl font-semibold text-vino">
                    {DAY_11_TEXT.escena5.title}
                  </h3>

                  {!chestOpened ? (
                    <>
                      <div className="font-letter space-y-2 text-[1.1rem] leading-relaxed text-tinta">
                        {DAY_11_TEXT.escena5.entryText.split('\n\n').map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                      <p className="text-xs text-tinta-suave">{DAY_11_TEXT.escena5.touchPrompt}</p>
                      <button
                        type="button"
                        disabled={chestOpening}
                        onClick={handleStartOpenChest}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-7 py-2.5 text-sm font-bold text-[#2A0E17] shadow-lg disabled:opacity-65"
                      >
                        <Sparkles className="h-4 w-4 text-vino" aria-hidden="true" />
                        <span>
                          {chestOpening ? 'Abriendo el cofre con tu llave...' : DAY_11_TEXT.escena5.openButton}
                        </span>
                      </button>
                    </>
                  ) : (
                    <div className="space-y-4 rounded-xl border border-dorado/65 bg-[#FFFDF7] p-5">
                      <div className="font-letter space-y-3 text-[1.15rem] leading-relaxed text-tinta">
                        {DAY_11_TEXT.escena5.revelationText.split('\n\n').map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleReadCartaFinal}
                        className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado px-7 py-2.5 text-xs font-bold tracking-wider text-blanco"
                      >
                        <ScrollText className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                        <span>{DAY_11_TEXT.escena5.toLetterButton}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

      {/* ===================================================================== */}
      {/* CARTA_FINAL & COMPLETADO                                              */}
      {/* ===================================================================== */}
      {!paused && (fsmState === 'CARTA_FINAL' || fsmState === 'COMPLETADO') && (
        <div className="border-t border-dorado/30 bg-[#081217] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-left text-tinta shadow-2xl sm:p-9"
          >
            <div className="border-b border-[#E3CFAF] pb-4 text-center">
              <p className="text-[10px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                Para ti, mi amor
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino">
                {DAY_11_TEXT.cartaFinal.heading}
              </h3>
            </div>

            <div className="font-letter mt-5 space-y-4 text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_11_TEXT.cartaFinal.paragraphs.slice(0, visibleLetterCount).map((para, idx) => (
                <motion.p
                  key={idx}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="whitespace-pre-line"
                >
                  {para}
                </motion.p>
              ))}
            </div>

            <div className="mt-7 border-t border-[#E3CFAF] pt-5 text-center">
              {fsmState === 'CARTA_FINAL' ? (
                <button
                  type="button"
                  onClick={handleCompleteExperience}
                  className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-7 py-2.5 text-xs font-bold tracking-wider text-blanco"
                >
                  {DAY_11_TEXT.cartaFinal.continueButton}
                </button>
              ) : (
                <div className="space-y-4">
                  <p className="inline-flex items-center gap-2 rounded-full border border-[#73AA7F] bg-[#EAF7ED] px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-pino uppercase">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{DAY_11_TEXT.cartaFinal.completedBadge}</span>
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={onReturn}
                      className="btn-artisan-wine min-h-11 cursor-pointer rounded-full border border-dorado px-7 py-2.5 text-xs font-bold tracking-wider text-blanco"
                    >
                      {DAY_11_TEXT.cartaFinal.returnButton}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.article>

          {fsmState === 'COMPLETADO' && (
            <div className="mx-auto mt-6 max-w-3xl">
              <CelebrationBanner day={11} onReturn={onReturn} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
