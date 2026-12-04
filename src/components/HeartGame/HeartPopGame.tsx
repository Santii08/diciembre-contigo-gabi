import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Heart, RotateCcw, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DAY_4_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import { HeartBalloonSvg } from './HeartBalloonSvg'
import { KeyAndChestScene } from './KeyAndChestScene'

interface HeartPopGameProps {
  discoveredHearts: number[]
  alreadyCompleted: boolean
  onDiscoverHeart: (heartId: number) => void
  onComplete: () => void
  onReturn: () => void
}

interface BalloonSpec {
  uid: string
  isSpecial: boolean
  specialIndex?: number
  variant: 'special' | 'deco-rose' | 'deco-champagne' | 'deco-wine' | 'deco-ivory'
  leftPct: number
  topPct: number
  size: number
  floatDuration: number
  driftX: number
  driftY: number
  delay: number
}

interface PopBurst {
  id: number
  leftPct: number
  topPct: number
  isSpecial: boolean
}

// 20 Heart Balloons total: 6 Special + 14 Decorative
const BALLOONS: BalloonSpec[] = [
  // 6 Special Heart Balloons (well spaced across the sky)
  { uid: 'sp-0', isSpecial: true, specialIndex: 0, variant: 'special', leftPct: 14, topPct: 22, size: 54, floatDuration: 4.9, driftX: 9, driftY: 13, delay: 0 },
  { uid: 'sp-1', isSpecial: true, specialIndex: 1, variant: 'special', leftPct: 48, topPct: 20, size: 56, floatDuration: 5.3, driftX: -10, driftY: 11, delay: 0.4 },
  { uid: 'sp-2', isSpecial: true, specialIndex: 2, variant: 'special', leftPct: 82, topPct: 24, size: 54, floatDuration: 4.7, driftX: -9, driftY: 13, delay: 0.7 },
  { uid: 'sp-3', isSpecial: true, specialIndex: 3, variant: 'special', leftPct: 20, topPct: 68, size: 56, floatDuration: 5.5, driftX: 10, driftY: -12, delay: 0.2 },
  { uid: 'sp-4', isSpecial: true, specialIndex: 4, variant: 'special', leftPct: 52, topPct: 58, size: 58, floatDuration: 5.0, driftX: -11, driftY: -11, delay: 0.6 },
  { uid: 'sp-5', isSpecial: true, specialIndex: 5, variant: 'special', leftPct: 82, topPct: 68, size: 54, floatDuration: 5.2, driftX: -8, driftY: -13, delay: 0.3 },

  // 14 Decorative Heart Balloons
  { uid: 'dc-0', isSpecial: false, variant: 'deco-rose', leftPct: 30, topPct: 16, size: 40, floatDuration: 5.8, driftX: -8, driftY: 10, delay: 0.2 },
  { uid: 'dc-1', isSpecial: false, variant: 'deco-champagne', leftPct: 66, topPct: 16, size: 42, floatDuration: 6.1, driftX: 8, driftY: 10, delay: 0.8 },
  { uid: 'dc-2', isSpecial: false, variant: 'deco-ivory', leftPct: 91, topPct: 40, size: 38, floatDuration: 5.4, driftX: -7, driftY: 11, delay: 0.1 },
  { uid: 'dc-3', isSpecial: false, variant: 'deco-wine', leftPct: 9, topPct: 44, size: 42, floatDuration: 6.0, driftX: 8, driftY: -9, delay: 0.5 },
  { uid: 'dc-4', isSpecial: false, variant: 'deco-champagne', leftPct: 33, topPct: 42, size: 38, floatDuration: 5.2, driftX: -9, driftY: 10, delay: 1.0 },
  { uid: 'dc-5', isSpecial: false, variant: 'deco-rose', leftPct: 67, topPct: 41, size: 41, floatDuration: 5.7, driftX: 9, driftY: -10, delay: 0.4 },
  { uid: 'dc-6', isSpecial: false, variant: 'deco-ivory', leftPct: 10, topPct: 82, size: 36, floatDuration: 5.5, driftX: 7, driftY: -9, delay: 0.9 },
  { uid: 'dc-7', isSpecial: false, variant: 'deco-wine', leftPct: 37, topPct: 79, size: 41, floatDuration: 6.2, driftX: 9, driftY: -10, delay: 0.3 },
  { uid: 'dc-8', isSpecial: false, variant: 'deco-rose', leftPct: 67, topPct: 80, size: 39, floatDuration: 5.4, driftX: -8, driftY: -10, delay: 0.7 },
  { uid: 'dc-9', isSpecial: false, variant: 'deco-champagne', leftPct: 90, topPct: 82, size: 37, floatDuration: 5.9, driftX: -7, driftY: -8, delay: 0.5 },
  { uid: 'dc-10', isSpecial: false, variant: 'deco-ivory', leftPct: 22, topPct: 45, size: 36, floatDuration: 5.8, driftX: 8, driftY: 9, delay: 1.1 },
  { uid: 'dc-11', isSpecial: false, variant: 'deco-champagne', leftPct: 50, topPct: 84, size: 38, floatDuration: 6.0, driftX: -8, driftY: -9, delay: 0.6 },
  { uid: 'dc-12', isSpecial: false, variant: 'deco-rose', leftPct: 78, topPct: 46, size: 36, floatDuration: 5.6, driftX: 7, driftY: 9, delay: 1.2 },
  { uid: 'dc-13', isSpecial: false, variant: 'deco-wine', leftPct: 48, topPct: 37, size: 36, floatDuration: 6.3, driftX: 8, driftY: -8, delay: 0.9 },
]

export function HeartPopGame({
  discoveredHearts,
  alreadyCompleted,
  onDiscoverHeart,
  onComplete,
  onReturn,
}: HeartPopGameProps) {
  const prefersReduced = useReducedMotion()

  const [replayHearts, setReplayHearts] = useState<number[] | null>(null)
  const activeHearts = replayHearts ?? discoveredHearts
  const isReplayMode = replayHearts !== null

  const [stage, setStage] = useState<'welcome' | 'balloons' | 'key-chest' | 'letter' | 'closing'>(
    () => {
      if (alreadyCompleted) return 'letter'
      if (discoveredHearts.length >= 6) return 'key-chest'
      return 'welcome'
    },
  )

  const [poppedDeco, setPoppedDeco] = useState<string[]>([])
  const [bursts, setBursts] = useState<PopBurst[]>([])
  // Active floating message card shown right in view (plus subtle hint if any card is open)
  const [activeCardId, setActiveCardId] = useState<number | null>(null)
  const [freezeBalloons, setFreezeBalloons] = useState(false)

  const stars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        top: `${(i * 17 + 7) % 92}%`,
        left: `${(i * 23 + 11) % 94}%`,
        size: i % 3 === 0 ? 3 : 2,
        delay: `${(i % 6) * 0.45}s`,
      })),
    [],
  )

  const spawnBurst = (leftPct: number, topPct: number, isSpecial: boolean) => {
    const id = Date.now() + Math.random()
    setBursts((prev) => [...prev, { id, leftPct, topPct, isSpecial }])
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id))
    }, 950)
  }

  const handleTapBalloon = (b: BalloonSpec) => {
    if (!b.isSpecial) {
      if (poppedDeco.includes(b.uid)) return
      soundEngine.playSoftTap()
      setPoppedDeco((prev) => [...prev, b.uid])
      spawnBurst(b.leftPct, b.topPct, false)
      return
    }

    const heartId = b.specialIndex!
    if (activeHearts.includes(heartId)) return

    soundEngine.playHeartPop()
    spawnBurst(b.leftPct, b.topPct, true)

    const nextCount = activeHearts.length + 1
    if (isReplayMode) {
      setReplayHearts((prev) => [...(prev ?? []), heartId])
    } else {
      onDiscoverHeart(heartId)
    }

    // Immediately show this heart's floating message card right in view
    setActiveCardId(heartId)

    if (nextCount >= 6) {
      setFreezeBalloons(true)
    }
  }

  const handleDismissCard = () => {
    setActiveCardId(null)
  }

  const handleInspectFoundSlot = (heartId: number) => {
    setActiveCardId(heartId)
  }

  const handleStartReplay = () => {
    setReplayHearts([])
    setPoppedDeco([])
    setActiveCardId(null)
    setFreezeBalloons(false)
    setStage('welcome')
  }

  // === STAGE 1: WELCOME WARM CHAMPAGNE & DUSTY ROSE SKY ===
  if (stage === 'welcome') {
    return (
      <div className="relative flex min-h-[430px] flex-col items-center justify-center overflow-clip rounded-2xl border border-dorado/65 bg-[radial-gradient(ellipse_at_top,#FFFDF9_0%,#FCECED_45%,#EFCFD4_100%)] px-6 py-10 text-center text-tinta shadow-inner sm:min-h-[470px] sm:px-10">
        {/* Soft stars & warm champagne light */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {stars.map((s) => (
            <span
              key={s.id}
              className="animate-twinkle absolute rounded-full bg-dorado"
              style={{
                top: s.top,
                left: s.left,
                width: `${s.size + 1}px`,
                height: `${s.size + 1}px`,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>

        {/* Slow floating heart balloons */}
        <div className="pointer-events-none absolute inset-0 opacity-75" aria-hidden="true">
          <div className="animate-float-slow absolute top-5 left-[8%]">
            <HeartBalloonSvg variant="deco-rose" size={40} />
          </div>
          <div className="animate-float-slow absolute top-8 right-[9%]" style={{ animationDelay: '1.1s' }}>
            <HeartBalloonSvg variant="deco-champagne" size={44} />
          </div>
          <div className="animate-float-slow absolute bottom-8 left-[12%]" style={{ animationDelay: '0.6s' }}>
            <HeartBalloonSvg variant="deco-ivory" size={36} />
          </div>
          <div className="animate-float-slow absolute right-[12%] bottom-6" style={{ animationDelay: '1.6s' }}>
            <HeartBalloonSvg variant="special" size={42} specialIndex={99} />
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <p className="inline-flex items-center gap-2 border-y border-dorado/65 bg-blanco/65 px-4 py-1 text-[10px] font-semibold tracking-[0.2em] text-vino uppercase">
            <Sparkles className="h-3 w-3 text-dorado-dark" aria-hidden="true" />
            <span>{DAY_4_CONTENT.conceptTitle}</span>
          </p>

          <p className="font-letter whitespace-pre-line text-[1.26rem] leading-[1.74] text-tinta italic sm:text-[1.42rem]">
            “{DAY_4_CONTENT.welcomeText}”
          </p>

          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              soundEngine.playOpenGift()
              setStage('balloons')
            }}
            className="btn-artisan-wine inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-3 text-sm font-semibold text-blanco shadow-lg"
          >
            <span>
              {activeHearts.length > 0 && activeHearts.length < 6
                ? `Continuar (${activeHearts.length}/6 corazones) ❤️`
                : DAY_4_CONTENT.welcomeButton}
            </span>
          </motion.button>
        </div>
      </div>
    )
  }

  // === STAGE 2: 20 FLOATING BALLOONS + VISIBLE IN-VIEW CARDS + 6-HEART PROGRESS ===
  if (stage === 'balloons') {
    const allSixFound = activeHearts.length >= 6
    const activeMessage =
      activeCardId !== null
        ? DAY_4_CONTENT.specialHearts.find((h) => h.id === activeCardId) ?? null
        : null

    return (
      <div className="space-y-3">
        {/* Interactive Floating Balloons Sky (cards & final CTA appear right in view!) */}
        <div className="relative h-[410px] w-full overflow-clip rounded-2xl border border-dorado/60 bg-[radial-gradient(ellipse_at_top,#792D47_0%,#531B2F_58%,#310D1B_100%)] shadow-inner sm:h-[450px]">
          {/* Twinkling stars */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {stars.map((s) => (
              <span
                key={s.id}
                className="animate-twinkle absolute rounded-full bg-dorado-light"
                style={{
                  top: s.top,
                  left: s.left,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  animationDelay: s.delay,
                }}
              />
            ))}
          </div>

          {/* 20 Heart Balloons (6 special + 14 decorative) */}
          {BALLOONS.map((b) => {
            const isFoundSpecial =
              b.isSpecial && b.specialIndex !== undefined && activeHearts.includes(b.specialIndex)
            const isPoppedDeco = !b.isSpecial && poppedDeco.includes(b.uid)
            if (isFoundSpecial || isPoppedDeco) return null

            const isPaused = freezeBalloons || activeMessage !== null || allSixFound

            return (
              <motion.button
                key={b.uid}
                type="button"
                disabled={isPaused}
                onClick={() => handleTapBalloon(b)}
                aria-label={
                  b.isSpecial
                    ? 'Atrapar globo de corazón brillante'
                    : 'Explotar globo decorativo de corazón'
                }
                style={{
                  left: `${b.leftPct}%`,
                  top: `${b.topPct}%`,
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={
                  isPaused || prefersReduced
                    ? { opacity: 0.25, scale: 0.85, x: 0, y: 0 }
                    : {
                        opacity: 1,
                        scale: 1,
                        x: [0, b.driftX, -b.driftX * 0.6, 0],
                        y: [0, -b.driftY, b.driftY * 0.5, 0],
                      }
                }
                transition={{
                  x: { repeat: Infinity, duration: b.floatDuration * 1.15, ease: 'easeInOut', delay: b.delay },
                  y: { repeat: Infinity, duration: b.floatDuration, ease: 'easeInOut', delay: b.delay },
                  opacity: { duration: 0.5 },
                  scale: { duration: 0.45 },
                }}
                whileHover={isPaused ? undefined : { scale: 1.15 }}
                whileTap={{ scale: 1.3, opacity: 0.1 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-1 focus-visible:outline-dorado-light disabled:cursor-default"
              >
                <HeartBalloonSvg
                  variant={b.variant}
                  size={b.size}
                  specialIndex={b.specialIndex}
                />
              </motion.button>
            )
          })}

          {/* Particle Explosion Bursts */}
          {bursts.map((burst) => (
            <div
              key={burst.id}
              aria-hidden="true"
              style={{ left: `${burst.leftPct}%`, top: `${burst.topPct}%` }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
            >
              {Array.from({ length: burst.isSpecial ? 10 : 6 }, (_, i) => {
                const angle = (i / (burst.isSpecial ? 10 : 6)) * Math.PI * 2
                const dist = burst.isSpecial ? 50 : 34
                return (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.5 }}
                    animate={{
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist,
                      opacity: 0,
                      scale: burst.isSpecial ? 1.25 : 0.9,
                    }}
                    transition={{ duration: 0.78, ease: 'easeOut' }}
                    className="absolute"
                  >
                    {burst.isSpecial ? (
                      <Heart className="h-3.5 w-3.5 fill-rosa text-dorado-light" />
                    ) : (
                      <span className="block h-2 w-2 rounded-full bg-dorado-light" />
                    )}
                  </motion.span>
                )
              })}
            </div>
          ))}

          {/* Floating Message Card Overlay right in view when a Special Heart pops */}
          <AnimatePresence>
            {activeMessage && (
              <motion.div
                key={activeMessage.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, delay: prefersReduced ? 0 : 0.2 }}
                className="absolute inset-0 z-30 flex items-center justify-center bg-[#210712]/55 p-3 backdrop-blur-[2px] sm:p-5"
              >
                <motion.article
                  initial={{ opacity: 0, y: 18, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="paper-artisan relative max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-dorado/80 p-5 text-left text-tinta shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] sm:p-6"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Heart
                        className="h-4 w-4 shrink-0 fill-rosa text-vino"
                        aria-hidden="true"
                      />
                      <span className="text-[10px] font-semibold tracking-[0.18em] text-dorado-dark uppercase">
                        Corazón {activeMessage.id + 1} de 6
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDismissCard}
                      aria-label="Cerrar tarjeta"
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-rosa bg-crema text-vino hover:bg-rosa-suave"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Title animates in first, then message fades in gently */}
                  <motion.h3
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="font-display mt-2 text-lg font-semibold text-vino sm:text-xl"
                  >
                    {activeMessage.title}
                  </motion.h3>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.25 }}
                    className="mt-2.5 text-sm leading-relaxed text-tinta sm:text-[0.95rem]"
                  >
                    {activeMessage.body}
                  </motion.p>

                  <div className="mt-4 flex items-center justify-end border-t border-rosa/55 pt-3">
                    <button
                      type="button"
                      onClick={handleDismissCard}
                      className="btn-artisan-wine inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 px-5 py-1.5 text-xs font-semibold text-blanco shadow-sm"
                    >
                      <span>{allSixFound ? 'Continuar ❤️' : 'vamooos por el siguiente gabi ❤️'}</span>
                    </button>
                  </div>
                </motion.article>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Centered Prompt to Form the Key & Open the Chest once all 6 are found and no card is open */}
          <AnimatePresence>
            {allSixFound && !activeMessage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0 z-20 flex items-center justify-center bg-[#210712]/50 p-4 backdrop-blur-[2px]"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-dorado/75 bg-[#3B1020]/90 px-6 py-7 text-center shadow-2xl"
                >
                  <div className="flex items-center gap-2">
                    {DAY_4_CONTENT.specialHearts.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => handleInspectFoundSlot(h.id)}
                        title={`Volver a leer: ${h.title}`}
                        aria-label={`Volver a leer Corazón ${h.id + 1}: ${h.title}`}
                        className="cursor-pointer transition-transform hover:scale-115"
                      >
                        <Heart className="h-5 w-5 fill-[#F09BB0] text-[#EED5A8] drop-shadow-[0_0_8px_rgba(240,155,176,0.8)]" />
                      </button>
                    ))}
                  </div>

                  <p className="font-letter text-lg leading-relaxed text-crema italic sm:text-xl">
                    “{DAY_4_CONTENT.allFoundText}”
                  </p>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      soundEngine.playOpenGift()
                      setActiveCardId(null)
                      setStage('key-chest')
                    }}
                    className="btn-artisan-wine inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-dorado px-7 py-3 text-sm font-semibold text-blanco shadow-lg"
                  >
                    <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                    <span>Descubrir lo que sigue ♡</span>
                  </motion.button>

                  <span className="text-[11px] text-rosa-suave/80">
                    Toca cualquier corazón arriba si quieres volver a leerlo
                  </span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Progress Bar inside the sky */}
          {!allSixFound && (
            <div className="pointer-events-auto absolute inset-x-3 bottom-2.5 z-20 flex flex-col items-center gap-1.5 rounded-xl border border-dorado/45 bg-[#300D1B]/80 px-3 py-2 text-center backdrop-blur-xs sm:inset-x-6">
              <div className="flex items-center gap-2">
                {DAY_4_CONTENT.specialHearts.map((h) => {
                  const found = activeHearts.includes(h.id)
                  return (
                    <button
                      key={h.id}
                      type="button"
                      disabled={!found}
                      onClick={() => found && handleInspectFoundSlot(h.id)}
                      aria-label={found ? `Ver Corazón ${h.id + 1}: ${h.title}` : `Corazón ${h.id + 1} por descubrir`}
                      title={found ? h.title : 'Por descubrir'}
                      className={`relative flex h-6 w-6 items-center justify-center transition-transform ${
                        found ? 'cursor-pointer hover:scale-115' : 'cursor-default'
                      }`}
                    >
                      <Heart
                        className={`h-5 w-5 transition-colors ${
                          found
                            ? 'fill-[#F09BB0] text-[#EED5A8] drop-shadow-[0_0_6px_rgba(240,155,176,0.75)]'
                            : 'fill-transparent text-[#D9B77E]'
                        }`}
                        aria-hidden="true"
                      />
                      {found && (
                        <span className="animate-twinkle absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-dorado-light" />
                      )}
                    </button>
                  )
                })}
              </div>
              <p className="text-[11px] font-medium text-crema sm:text-xs">
                Has encontrado {activeHearts.length} de 6 corazones
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  // === STAGE 3: KEY FORMATION & IVORY CHEST ===
  if (stage === 'key-chest') {
    return (
      <KeyAndChestScene
        onOpenLetter={() => {
          onComplete()
          setStage('letter')
        }}
      />
    )
  }

  // === STAGE 4: UNFOLDING PHYSICAL STATIONERY LETTER ON VINOTINTO VELVET ===
  if (stage === 'letter') {
    const paragraphs = DAY_4_CONTENT.letterBody.split('\n\n')
    const mainParagraphs = paragraphs.slice(0, -1)
    const signatureLine = paragraphs[paragraphs.length - 1] ?? ''

    return (
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scaleY: 0.88, y: 14 }}
        animate={{ opacity: 1, scaleY: 1, y: 0 }}
        transition={{ duration: prefersReduced ? 0.25 : 2.3, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'top center' }}
        className="rounded-2xl border border-dorado/55 bg-[radial-gradient(ellipse_at_top,#6E1A33_0%,#4A0F21_62%,#2D0713_100%)] p-3.5 shadow-inner sm:p-7"
      >
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={handleStartReplay}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-rosa-suave/85 underline underline-offset-4 transition-colors hover:text-crema"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Volver a empezar</span>
          </button>
        </div>

        {/* Physical Cotton Paper Letter Sheet */}
        <article
          className="relative mx-auto max-w-2xl rounded-[3px] border border-[#E4D1B4] bg-[#FCF7ED] px-5 py-7 text-left shadow-[inset_0_0_30px_rgba(217,183,126,0.16),0_22px_50px_-14px_rgba(10,2,5,0.72)] sm:px-11 sm:py-10"
          style={{
            backgroundImage:
              'radial-gradient(rgba(121,45,71,0.03) 1px, transparent 0), linear-gradient(180deg, rgba(255,253,248,0.65) 0%, rgba(250,241,226,0.5) 100%)',
            backgroundSize: '24px 24px, 100% 100%',
          }}
        >
          {/* Subtle paper fold crease across center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#C7AF8B]/45 to-transparent"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between text-[11px] font-medium tracking-wide text-[#8A5A66]">
              <span>4 de diciembre · Para ti, Gabi</span>
              <Heart className="h-3.5 w-3.5 fill-[#792D47]/80 text-[#792D47]" aria-hidden="true" />
            </div>

            <h2 className="font-letter mt-3 text-[1.72rem] leading-tight font-semibold text-[#691A32] sm:text-[2.1rem]">
              {DAY_4_CONTENT.letterTitle}
            </h2>
            <div className="mt-3 mb-5 h-px w-20 bg-[#792D47]/30" aria-hidden="true" />

            <div className="font-letter space-y-4 text-[1.2rem] leading-[1.82] text-[#2D141C] sm:text-[1.32rem]">
              {mainParagraphs.map((p, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>

            {/* Handwritten Signature & Small Wax Stamp */}
            <div className="mt-7 flex items-end justify-between gap-4 border-t border-[#E6D4BA]/70 pt-5">
              <p className="font-letter text-[1.35rem] font-semibold text-[#691A32] italic sm:text-[1.5rem]">
                {signatureLine}
              </p>

              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#AE874A]/80 bg-[radial-gradient(circle_at_35%_30%,#8D2543,#5A1228)] shadow-md"
              >
                <Heart className="h-4 w-4 fill-[#FFF8F0] text-[#FFF8F0]" />
              </div>
            </div>
          </div>
        </article>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSoftTap()
              setStage('closing')
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado bg-[linear-gradient(180deg,#EED5A8,#D9B77E)] px-7 py-2.5 text-sm font-semibold text-tinta shadow-[0_12px_26px_-8px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5"
          >
            <span>Continuar ♡</span>
          </button>
        </div>
      </motion.div>
    )
  }

  // === STAGE 5: CLOSING SCREEN WITH ROMANTIC PARTICLES ===
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7 }}
      className="space-y-4"
    >
      <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-clip rounded-2xl border border-dorado/65 bg-[radial-gradient(ellipse_at_top,#FFFDF9_0%,#FBEAED_48%,#EFCFD4_100%)] px-6 py-10 text-center text-tinta shadow-inner sm:px-10">
        {/* Gentle moving sparkle particles */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {stars.map((s) => (
            <span
              key={s.id}
              className="animate-twinkle absolute rounded-full bg-dorado"
              style={{
                top: s.top,
                left: s.left,
                width: `${s.size + 1}px`,
                height: `${s.size + 1}px`,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <Heart className="mx-auto h-8 w-8 fill-rosa text-vino" aria-hidden="true" />
          <p className="font-letter text-[1.34rem] leading-[1.74] text-vino italic sm:text-[1.5rem]">
            “{DAY_4_CONTENT.closingText}”
          </p>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSoftTap()
              setStage('letter')
            }}
            className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow"
          >
            <span>{DAY_4_CONTENT.closingButton}</span>
          </button>
        </div>
      </div>

      <CelebrationBanner day={4} onReturn={onReturn} />
    </motion.div>
  )
}
