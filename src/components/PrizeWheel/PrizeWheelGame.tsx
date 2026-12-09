import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Heart, RotateCcw, Sparkles } from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { DAY_7_LANTERNS, DAY_7_TEXT, type Day7LanternReason } from '../../data/day7Lanterns'
import type { Day7VelitasProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { VelitasStage } from './Velitas3DScene'

const Velitas3DScene = lazy(() =>
  import('./Velitas3DScene').then((mod) => ({ default: mod.Velitas3DScene })),
)

interface PrizeWheelGameProps {
  velitasProgress: Day7VelitasProgress
  onUpdateVelitas: (patch: Partial<Day7VelitasProgress>) => void
  onDiscoverLantern: (lanternId: number) => void
  onComplete: () => void
  onReturn: () => void
}

function getInitialVelitasStage(p: Day7VelitasProgress): VelitasStage {
  // Always let completed users relive the full visual journey from the sunset boat rather than jumping straight to the final letter
  if (!p.firstLanternReleased || p.letterOpened) return 'initial'
  if (p.discoveredIds.length < DAY_7_LANTERNS.length) return 'explore'
  if (!p.heartCompleted) return 'heart'
  if (!p.gabyCompleted) return 'gaby'
  return 'lastLantern'
}

/** Delicate SVG paper sky lantern crowning the ivory seven-wishes letter */
function SmallLanternIllustration() {
  return (
    <svg
      viewBox="0 0 64 76"
      className="mx-auto h-14 w-12 drop-shadow-[0_6px_16px_rgba(240,152,65,0.45)]"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="velitaBodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B84B32" />
          <stop offset="48%" stopColor="#F09A49" />
          <stop offset="100%" stopColor="#FFF0B8" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="40" rx="22" ry="26" fill="#FFB85C" fillOpacity="0.22" />
      <path
        d="M16 14 C16 8, 48 8, 48 14 L43 54 C42 57, 22 57, 21 54 Z"
        fill="url(#velitaBodyGrad)"
        stroke="#8C4E22"
        strokeWidth="1.2"
      />
      <ellipse cx="32" cy="54.5" rx="11" ry="2.6" stroke="#6B3715" strokeWidth="1.3" fill="#46200D" />
      <path d="M32 45 C35 49, 34 53, 32 53.5 C30 53, 29 49, 32 45 Z" fill="#FFFDF0" />
      <line x1="25" y1="11" x2="26" y2="54" stroke="#8C4E22" strokeOpacity="0.25" strokeWidth="0.9" />
      <line x1="39" y1="11" x2="38" y2="54" stroke="#8C4E22" strokeOpacity="0.25" strokeWidth="0.9" />
    </svg>
  )
}

export function PrizeWheelGame({
  velitasProgress,
  onUpdateVelitas,
  onDiscoverLantern,
  onComplete,
  onReturn,
}: PrizeWheelGameProps) {
  const prefersReduced = useReducedMotion()

  const [stage, setStage] = useState<VelitasStage>(() => getInitialVelitasStage(velitasProgress))
  const [localDiscoveredIds, setLocalDiscoveredIds] = useState<number[]>(
    velitasProgress.discoveredIds,
  )
  const [activeLantern, setActiveLantern] = useState<Day7LanternReason | null>(null)
  const [closingLetterStep, setClosingLetterStep] = useState(false)

  const timersRef = useRef<number[]>([])
  const actionLockRef = useRef(false)
  const letterContainerRef = useRef<HTMLDivElement>(null)
  const onUpdateVelitasRef = useRef(onUpdateVelitas)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onUpdateVelitasRef.current = onUpdateVelitas
    onCompleteRef.current = onComplete
  }, [onUpdateVelitas, onComplete])

  const clearTimers = useCallback(() => {
    while (timersRef.current.length > 0) {
      const id = timersRef.current.pop()
      if (id !== undefined) window.clearTimeout(id)
    }
  }, [])

  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  useEffect(() => {
    if (velitasProgress.discoveredIds.length > localDiscoveredIds.length) {
      setLocalDiscoveredIds(velitasProgress.discoveredIds)
    }
  }, [velitasProgress.discoveredIds, localDiscoveredIds.length])

  // Stage-driven choreography timers (deps strictly [stage, prefersReduced, clearTimers] using refs for callbacks)
  useEffect(() => {
    clearTimers()
    actionLockRef.current = false

    if (stage === 'releasing') {
      const t = window.setTimeout(
        () => setStage('skyFill'),
        prefersReduced ? 400 : 2500,
      )
      timersRef.current.push(t)
    } else if (stage === 'skyFill') {
      const t = window.setTimeout(
        () => setStage('explore'),
        prefersReduced ? 600 : 8100,
      )
      timersRef.current.push(t)
    } else if (stage === 'heart') {
      const dur = prefersReduced ? 1800 : 8800
      const t = window.setTimeout(() => {
        onUpdateVelitasRef.current({ heartCompleted: true })
        setStage('gaby')
      }, dur)
      timersRef.current.push(t)
    } else if (stage === 'gaby') {
      const dur = prefersReduced ? 1800 : 8800
      const t = window.setTimeout(() => {
        onUpdateVelitasRef.current({ gabyCompleted: true })
        soundEngine.playSoftTap()
        setStage('lastLantern')
      }, dur)
      timersRef.current.push(t)
    } else if (stage === 'lastTriggered') {
      const t = window.setTimeout(() => {
        onUpdateVelitasRef.current({ letterOpened: true })
        onCompleteRef.current()
        setClosingLetterStep(false)
        setStage('letter')
      }, prefersReduced ? 350 : 2200)
      timersRef.current.push(t)
    }
  }, [stage, prefersReduced, clearTimers])

  // Action 1: Release the very first sky lantern manually
  const handleReleaseFirstLantern = () => {
    if (actionLockRef.current || stage !== 'initial') return
    actionLockRef.current = true
    soundEngine.playOpenGift()

    // If replaying after completing previously, start a fresh run through all acts cleanly
    if (velitasProgress.letterOpened) {
      setLocalDiscoveredIds([])
      setActiveLantern(null)
      onUpdateVelitas({
        firstLanternReleased: true,
        discoveredIds: [],
        heartCompleted: false,
        gabyCompleted: false,
        letterOpened: false,
      })
    } else {
      onUpdateVelitas({ firstLanternReleased: true })
    }

    if (prefersReduced) {
      setStage('explore')
      return
    }
    setStage('releasing')
  }

  // Action 2: Inspect any of the 6 special glowing lanterns (raycasting OR tactile orb)
  const handleSelectSpecialLantern = useCallback(
    (lantern: Day7LanternReason) => {
      if (actionLockRef.current) return
      if (stage !== 'explore' && stage !== 'calmView') return
      if (activeLantern?.id === lantern.id) return
      soundEngine.playSoftTap()
      setActiveLantern(lantern)
    },
    [stage, activeLantern],
  )

  // Action 3: Close current wish modal manually via "Seguir descubriendo ❤️"
  const handleContinueDiscovering = () => {
    if (!activeLantern || actionLockRef.current) return
    actionLockRef.current = true
    soundEngine.playSoftTap()

    const lanternId = activeLantern.id
    const updatedList = localDiscoveredIds.includes(lanternId)
      ? localDiscoveredIds
      : [...localDiscoveredIds, lanternId].sort((a, b) => a - b)

    setLocalDiscoveredIds(updatedList)
    onDiscoverLantern(lanternId)
    setActiveLantern(null)

    if (stage === 'explore' && updatedList.length >= DAY_7_LANTERNS.length) {
      window.setTimeout(() => {
        soundEngine.playWinSparkle()
        setStage('heart')
        actionLockRef.current = false
      }, 450)
      return
    }

    window.setTimeout(() => {
      actionLockRef.current = false
    }, 280)
  }

  // Action 4: Touch the final radiant lantern ("Tócame")
  const handleTouchLastLantern = useCallback(() => {
    if (actionLockRef.current || stage !== 'lastLantern') return
    actionLockRef.current = true
    soundEngine.playWinSparkle()

    if (prefersReduced) {
      onUpdateVelitas({ letterOpened: true })
      onComplete()
      setClosingLetterStep(false)
      setStage('letter')
      return
    }
    setStage('lastTriggered')
  }, [stage, prefersReduced, onUpdateVelitas, onComplete])

  // Replay visual sky sequence (without wiping saved progress!)
  const handleReplaySkyFormation = () => {
    if (actionLockRef.current) return
    setActiveLantern(null)
    setStage('heart')
  }

  // Full restart back to the sunset boat (Act 1)
  const handleRestartFromBoat = () => {
    clearTimers()
    actionLockRef.current = false
    setActiveLantern(null)
    setLocalDiscoveredIds([])
    onUpdateVelitas({
      firstLanternReleased: false,
      discoveredIds: [],
      heartCompleted: false,
      gabyCompleted: false,
      letterOpened: false,
    })
    setStage('initial')
  }

  const discoveredCount = localDiscoveredIds.length

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#D9B77E]/65 bg-[#12081E] text-[#FFF8F0] shadow-2xl">
      {/* === CINEMATIC 3D STAGE (ACTIVE BEHIND OR FOREGROUND ACROSS EVERY ACT) === */}
      {stage !== 'letter' && (
        <div className="relative flex flex-col">
          {/* Top Progress & Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9B77E]/25 bg-[#160A24]/90 px-3.5 py-2.5 sm:px-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#FFD27D]" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-wider text-[#F7DC91]">
                7 de diciembre · Noche de las Velitas
              </span>
            </div>

            {stage === 'initial' && velitasProgress.letterOpened && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveLantern(null)
                    setStage('explore')
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9B77E]/40 bg-[#231033] px-2.5 py-1 text-[11px] text-[#EED5A8] hover:border-[#EED5A8]"
                >
                  <span>Ir a las 6 luces</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClosingLetterStep(false)
                    setStage('letter')
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#EED5A8]/65 bg-[#5E1A2D] px-3 py-1 text-[11px] font-medium text-[#FFF8F0] transition-colors hover:bg-[#7A243B]"
                >
                  <Heart className="h-3 w-3 text-[#F7DC91]" aria-hidden="true" />
                  <span>Ir directo a la carta</span>
                </button>
              </div>
            )}

            {(stage === 'explore' || stage === 'calmView') && (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  aria-live="polite"
                  className="rounded-full border border-[#EED5A8]/55 bg-[#2D143E] px-3 py-0.5 text-[11px] font-semibold text-[#FFF4DC]"
                >
                  {discoveredCount} de {DAY_7_LANTERNS.length} luces descubiertas
                </span>

                {stage === 'calmView' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLantern(null)
                        setClosingLetterStep(false)
                        setStage('letter')
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#EED5A8]/65 bg-[#5E1A2D] px-3 py-1 text-[11px] font-medium text-[#FFF8F0] transition-colors hover:bg-[#7A243B]"
                    >
                      <Heart className="h-3 w-3 text-[#F7DC91]" aria-hidden="true" />
                      <span>Leer carta</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReplaySkyFormation}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9B77E]/40 bg-[#231033] px-2.5 py-1 text-[11px] text-[#EED5A8] hover:border-[#EED5A8]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Ver cielo completo</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleRestartFromBoat}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9B77E]/30 bg-[#1C0D29] px-2.5 py-1 text-[11px] text-[#EED5A8]/85 hover:border-[#EED5A8]"
                >
                  <span>Reiniciar</span>
                </button>
              </div>
            )}

            {stage === 'lastLantern' && (
              <button
                type="button"
                onClick={handleRestartFromBoat}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9B77E]/35 bg-[#231033] px-2.5 py-1 text-[11px] text-[#EED5A8] hover:border-[#EED5A8]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Volver al inicio</span>
              </button>
            )}
          </div>

          {/* 3D WebGL Canvas Viewport */}
          <div className="relative h-[410px] w-full overflow-hidden sm:h-[455px] lg:h-[480px]">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(180deg,#1B0D2C_0%,#7A2E4B_52%,#E5824B_90%)]">
                  <p className="font-letter text-lg text-[#FFF8F0] italic">
                    Encendiendo el cielo sobre el lago...
                  </p>
                </div>
              }
            >
              <Velitas3DScene
                stage={stage}
                specialLanterns={DAY_7_LANTERNS}
                discoveredIds={localDiscoveredIds}
                focusedLanternId={activeLantern?.id ?? null}
                onSelectSpecialLantern={handleSelectSpecialLantern}
                onTouchLastLantern={handleTouchLastLantern}
              />
            </Suspense>

            {/* Subtle top/bottom atmospheric vignette for crisp text readability */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0E0618]/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0D0516]/85 via-[#0D0516]/35 to-transparent"
            />

            {/* === OVERLAYS PER STAGE === */}

            {/* 1. INITIAL STAGE: Boat at Sunset + Manual Release CTA */}
            {stage === 'initial' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 py-6 text-center sm:px-8 sm:py-8">
                <motion.div
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.0 }}
                  className="max-w-lg rounded-2xl border border-[#F7DC91]/40 bg-[#1B0924]/65 px-5 py-3.5 backdrop-blur-sm"
                >
                  <p className="font-letter text-lg leading-relaxed text-[#FFF6E5] sm:text-xl">
                    {DAY_7_TEXT.introLine1}
                  </p>
                </motion.div>

                <motion.div
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.35 }}
                  className="pointer-events-auto flex flex-col items-center gap-2.5"
                >
                  <p className="font-letter text-lg font-medium text-[#FFE6B3] drop-shadow sm:text-xl">
                    {DAY_7_TEXT.introLine2}
                  </p>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleReleaseFirstLantern}
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#FFE5A8] bg-[linear-gradient(180deg,#FFE29E_0%,#E2AA5B_100%)] px-8 py-3 text-sm font-semibold text-[#2A0E17] shadow-[0_14px_34px_rgba(255,188,88,0.45)]"
                  >
                    <span>{DAY_7_TEXT.releaseButton}</span>
                  </motion.button>
                </motion.div>
              </div>
            )}

            {/* 2. RELEASING & SKY BLOOM: Smooth Rising Captions (>=8s readable duration) */}
            {(stage === 'releasing' || stage === 'skyFill') && (
              <div className="pointer-events-none absolute inset-x-4 top-6 flex flex-col items-center gap-2.5 text-center sm:top-8">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9 }}
                  className="max-w-lg rounded-2xl border border-[#F7DC91]/45 bg-[#1B0924]/70 px-6 py-3.5 shadow-xl backdrop-blur-sm"
                >
                  <p className="font-letter text-xl text-[#FFF6E3] sm:text-2xl">
                    {DAY_7_TEXT.thisLightForYou}
                  </p>
                  <AnimatePresence>
                    {stage === 'skyFill' && (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9 }}
                        className="font-letter mt-1.5 text-lg text-[#FFD98E] italic sm:text-xl"
                      >
                        {DAY_7_TEXT.andTheseToo}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            )}

            {/* 3. EXPLORE & CALM VIEW: Instruction Caption + 6 Interactive Starlight Selector Dots */}
            {(stage === 'explore' || stage === 'calmView') && !activeLantern && (
              <>
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  className="pointer-events-none absolute inset-x-3 top-3 flex justify-center sm:inset-x-8 sm:top-4"
                >
                  <p className="max-w-xl rounded-2xl border border-[#F7DC91]/40 bg-[#180A23]/75 px-4 py-2.5 text-center font-letter text-base leading-snug text-[#FFF5E2] shadow-lg backdrop-blur-sm sm:text-lg">
                    {stage === 'explore' ? DAY_7_TEXT.explorePrompt : DAY_7_TEXT.closingLine}
                  </p>
                </motion.div>

                {/* Tactile bottom helper bar so every wish is effortless on touchscreens alongside 3D tapping */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center gap-2 sm:bottom-4">
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#EED5A8]/45 bg-[#180822]/82 px-3 py-1.5 shadow-xl backdrop-blur-sm">
                    <span className="hidden text-[10.5px] font-medium text-[#EED5A8]/85 sm:inline">
                      Toca un farol arriba o elige su luz:
                    </span>
                    {DAY_7_LANTERNS.map((item) => {
                      const isDone = localDiscoveredIds.includes(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectSpecialLantern(item)}
                          aria-label={`Abrir farol ${item.numberLabel}: ${item.title}${isDone ? ' (Descubierto)' : ''}`}
                          className={`inline-flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1 rounded-full border px-2 text-xs font-semibold transition-all ${
                            isDone
                              ? 'border-[#9CF0C8]/75 bg-[#1E4F3D]/90 text-[#F4FFF9]'
                              : 'border-[#FFD584] bg-[#4D1F34]/90 text-[#FFE5AA] shadow-[0_0_12px_rgba(255,195,105,0.45)] hover:scale-105 hover:bg-[#6A2B47]'
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3" aria-hidden="true" />}
                          <span>{item.numberLabel}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}

            {/* 4. SPECIAL LANTERN WISH MODAL OVERLAY (Waits manually for "Seguir descubriendo ❤️") */}
            <AnimatePresence>
              {activeLantern && (
                <motion.div
                  key={`wish-${activeLantern.id}`}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 z-20 flex items-center justify-center bg-[#0C0515]/55 px-4 py-4 backdrop-blur-[2px]"
                >
                  <article className="w-full max-w-lg rounded-2xl border border-[#F7DC91]/75 bg-[#1D0B28]/92 p-5 text-left shadow-[0_24px_65px_rgba(0,0,0,0.85)] backdrop-blur-md sm:p-7">
                    <div className="flex items-center justify-between border-b border-[#EED5A8]/25 pb-2.5">
                      <span className="text-[10.5px] font-bold tracking-[0.2em] text-[#FFD98E] uppercase">
                        Luz {activeLantern.numberLabel} de 06
                      </span>
                      <span aria-hidden="true" className="text-base text-[#FF9DB4]">
                        ♡
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-lg font-semibold leading-snug text-[#FFF8EA] sm:text-xl">
                      {activeLantern.title}
                    </h3>

                    <p className="font-letter mt-3.5 text-[1.18rem] leading-[1.78] text-[#F9EAD6] sm:text-[1.26rem]">
                      {activeLantern.message}
                    </p>

                    <div className="mt-6 flex justify-end border-t border-[#EED5A8]/20 pt-4">
                      <button
                        type="button"
                        onClick={handleContinueDiscovering}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#FFE5A8] bg-[linear-gradient(180deg,#FFE29E_0%,#E2AA5B_100%)] px-6 py-2 text-xs font-semibold text-[#2A0E17] shadow-lg transition-transform hover:-translate-y-0.5"
                      >
                        <span>{DAY_7_TEXT.continueButton}</span>
                      </button>
                    </div>
                  </article>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 5. HEART FORMATION OVERLAY */}
            {stage === 'heart' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0 }}
                className="pointer-events-none absolute inset-x-4 bottom-5 flex justify-center sm:bottom-7"
              >
                <div className="max-w-xl rounded-2xl border border-[#F7DC91]/45 bg-[#1B0924]/75 px-5 py-3 text-center shadow-xl backdrop-blur-sm">
                  <p className="font-letter text-lg text-[#FFF5E2] sm:text-xl">
                    {DAY_7_TEXT.heartLine}
                  </p>
                </div>
              </motion.div>
            )}

            {/* 6. GABY NAME FORMATION OVERLAY */}
            {stage === 'gaby' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0 }}
                className="pointer-events-none absolute inset-x-4 bottom-5 flex justify-center sm:bottom-7"
              >
                <div className="max-w-xl rounded-2xl border border-[#F7DC91]/55 bg-[#1B0924]/78 px-5 py-3 text-center shadow-xl backdrop-blur-sm">
                  <p className="font-letter text-lg text-[#FFE8B8] sm:text-xl">
                    {DAY_7_TEXT.gabyLine}
                  </p>
                </div>
              </motion.div>
            )}

            {/* 7. LAST RADIANT LANTERN ("Hay un último deseo... Tócame") */}
            {stage === 'lastLantern' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 py-6 text-center sm:py-8">
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9 }}
                  className="max-w-lg rounded-2xl border border-[#FFE5A8]/55 bg-[#1B0924]/78 px-5 py-3.5 shadow-xl backdrop-blur-sm"
                >
                  <p className="font-letter text-lg text-[#FFF6E3] sm:text-xl">
                    {DAY_7_TEXT.lastLanternLine}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.35 }}
                  className="pointer-events-auto"
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleTouchLastLantern}
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#FFF0BF] bg-[linear-gradient(180deg,#FFE8AB_0%,#E2AA5B_100%)] px-9 py-3 text-sm font-semibold text-[#2A0E17] shadow-[0_0_32px_rgba(255,216,125,0.65)]"
                  >
                    <Sparkles className="h-4 w-4 text-[#6B2036]" aria-hidden="true" />
                    <span>{DAY_7_TEXT.touchMeButton}</span>
                  </motion.button>
                </motion.div>
              </div>
            )}

            {/* Warm Golden Transition into Ivory Letter */}
            {stage === 'lastTriggered' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.8 }}
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,244,214,0.92)_0%,rgba(255,212,138,0.65)_48%,rgba(28,10,36,0.85)_100%)]"
              />
            )}
          </div>

          {/* Closing Celebration Footer once Letter has been opened and returned to Calm View */}
          {stage === 'calmView' && (
            <div className="space-y-4 border-t border-[#D9B77E]/30 bg-[#1B0A24]/92 px-4 py-5 text-center sm:px-6">
              <div className="mx-auto max-w-xl space-y-2">
                <p className="font-letter text-lg text-[#FFF3DA] italic sm:text-xl">
                  {DAY_7_TEXT.closingLine}
                </p>
                <div className="flex justify-center pt-1">
                  <Heart
                    className="h-7 w-7 animate-pulse fill-[#FF8DA6] text-[#FFE29E] drop-shadow-[0_0_12px_rgba(255,141,166,0.75)]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <CelebrationBanner day={7} onReturn={onReturn} />
            </div>
          )}
        </div>
      )}

      {/* === ACT 8: IVORY SEVEN-WISHES LETTER (2.2s ANIMATED ENTRANCE, STAYS UNTIL USER RETURNS) === */}
      {stage === 'letter' && (
        <div
          ref={letterContainerRef}
          className="relative flex min-h-[540px] flex-col items-center justify-center overflow-hidden px-4 py-7 sm:min-h-[610px] sm:px-8 sm:py-10"
        >
          {/* Tranquil sunset-dusk 3D sky softly shining behind the ivory parchment */}
          <div className="pointer-events-none absolute inset-0">
            <Suspense
              fallback={
                <div className="h-full w-full bg-[linear-gradient(180deg,#1B0D2C_0%,#6A2A48_65%,#1F0E2E_100%)]" />
              }
            >
              <Velitas3DScene
                stage="letter"
                specialLanterns={DAY_7_LANTERNS}
                discoveredIds={localDiscoveredIds}
                focusedLanternId={null}
              />
            </Suspense>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,8,34,0.42)_0%,rgba(12,5,20,0.78)_100%)]"
          />

          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReduced ? 0.2 : 2.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto w-full max-w-3xl rounded-[10px] border border-[#DEC89F] bg-[#FAF4E8] px-5 py-6 text-left text-[#2B171D] shadow-[inset_0_0_34px_rgba(217,183,126,0.22),0_28px_75px_rgba(0,0,0,0.85)] sm:px-11 sm:py-9"
            style={{
              backgroundImage:
                'radial-gradient(rgba(121,45,71,0.035) 1px, transparent 0), linear-gradient(180deg, rgba(255,253,247,0.94) 0%, rgba(248,239,221,0.92) 100%)',
              backgroundSize: '22px 22px, 100% 100%',
            }}
          >
            {/* Golden inner frame + small lantern header */}
            <div className="border-b border-[#DFC9A4] pb-4 text-center">
              <SmallLanternIllustration />
              <p className="mt-1.5 text-[10px] font-bold tracking-[0.22em] text-[#8E662C] uppercase">
                Noche de las Velitas · 7 de diciembre
              </p>
              <h3 className="font-display mt-1 text-xl font-semibold text-[#4B1829] sm:text-2xl">
                {DAY_7_TEXT.letterHeading}
              </h3>
            </div>

            {/* Exact 12-paragraph Verbatim Letter (scrollable comfortably on small phones) */}
            <div className="font-letter mt-5 max-h-[380px] space-y-4 overflow-y-auto pr-2 text-[1.14rem] leading-[1.82] text-[#2D171E] sm:max-h-[430px] sm:pr-3 sm:text-[1.22rem]">
              {DAY_7_TEXT.finalLetterBody.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Post-Letter Romantic Closing & Return to Sky View */}
            <div className="mt-6 border-t border-[#DFC9A4] pt-5 text-center">
              {!closingLetterStep ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setClosingLetterStep(true)
                  }}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#D9B77E] px-7 py-2.5 text-sm font-semibold text-[#FFFDF9] shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  <Heart className="h-4 w-4 text-[#FFD68A]" aria-hidden="true" />
                  <span>Cerrar mi carta con amor ♡</span>
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  className="space-y-4"
                >
                  <p className="font-letter mx-auto max-w-xl text-lg leading-relaxed text-[#4E1B2B] italic sm:text-xl">
                    {DAY_7_TEXT.closingLine}
                  </p>

                  <div className="flex justify-center">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#E5C996] bg-[#FFF8EB] shadow-[0_0_24px_rgba(235,168,94,0.45)]">
                      <Heart
                        className="h-6 w-6 animate-pulse fill-[#9B2948] text-[#9B2948]"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playSoftTap()
                        setStage('calmView')
                      }}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#D9B77E] px-7 py-2.5 text-sm font-semibold text-[#FFFDF9] shadow-lg transition-transform hover:-translate-y-0.5"
                    >
                      <span>{DAY_7_TEXT.returnButton}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.article>
        </div>
      )}
    </div>
  )
}
