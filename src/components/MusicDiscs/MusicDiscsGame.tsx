import { motion, useReducedMotion } from 'framer-motion'
import { Flame, Heart, RotateCcw } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { DAY_8_BIRTHDAY_TEXT } from '../../data/day8Birthday'
import type { Day8BirthdayProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { BirthdayScene } from './BirthdayRoom3DScene'

const BirthdayRoom3DScene = lazy(() =>
  import('./BirthdayRoom3DScene').then((mod) => ({ default: mod.BirthdayRoom3DScene })),
)

interface MusicDiscsGameProps {
  birthdayProgress: Day8BirthdayProgress
  onUpdateBirthday: (patch: Partial<Day8BirthdayProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

/** Minimalist champagne-gold & dark chocolate "21" crest crowning the ivory birthday parchment */
function BirthdayLetterCrest() {
  return (
    <svg
      viewBox="0 0 64 58"
      className="mx-auto h-12 w-14 drop-shadow-[0_4px_12px_rgba(182,139,76,0.28)]"
      fill="none"
      aria-hidden="true"
    >
      <path d="M32 4 C34.5 7.5, 33.8 11, 32 12 C30.2 11, 29.5 7.5, 32 4 Z" fill="#E89D46" />
      <rect x="30.6" y="13" width="2.8" height="11" rx="1.2" fill="#DEC084" stroke="#8E6B32" strokeWidth="0.9" />
      <rect x="19" y="24" width="26" height="10" rx="2.5" fill="#1E1A18" stroke="#C9A462" strokeWidth="1.2" />
      <rect x="13" y="34" width="38" height="12" rx="3" fill="#151210" stroke="#C9A462" strokeWidth="1.2" />
      <line x1="11" y1="47.5" x2="53" y2="47.5" stroke="#9A7742" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function MusicDiscsGame({
  birthdayProgress,
  onUpdateBirthday,
  onComplete,
  onReturn,
}: MusicDiscsGameProps) {
  const prefersReduced = useReducedMotion()

  // Always launch directly into Escena 1 so entering Day 8 reliably plays the birthday wish animation
  const [sceneStage, setSceneStage] = useState<BirthdayScene>('scene1')

  const rootRef = useRef<HTMLDivElement>(null)
  const reducedRef = useRef(prefersReduced)
  const onUpdateBirthdayRef = useRef(onUpdateBirthday)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    reducedRef.current = prefersReduced
    onUpdateBirthdayRef.current = onUpdateBirthday
    onCompleteRef.current = onComplete
  }, [prefersReduced, onUpdateBirthday, onComplete])

  // Pure autonomous cinema timeline: Escena 1 -> 2 -> 3 (soplo) -> 4 -> 5 (deseo) -> auto-open letter
  useEffect(() => {
    const reduced = Boolean(reducedRef.current)

    if (sceneStage === 'scene5Ready') {
      const t = window.setTimeout(() => {
        soundEngine.playOpenGift()
        onUpdateBirthdayRef.current({ animationWatched: true, watched21: true, letterOpened: true })
        onCompleteRef.current()
        setSceneStage('letter')
      }, reduced ? 1400 : 3600)
      return () => window.clearTimeout(t)
    }

    const stageTransitions: Partial<Record<BirthdayScene, { next: BirthdayScene; delay: number }>> = {
      scene1: { next: 'scene2', delay: 3800 },
      scene2: { next: 'scene3', delay: 4200 },
      scene3: { next: 'scene4a', delay: 4000 },
      scene4a: { next: 'scene4b', delay: 2300 },
      scene4b: { next: 'scene4c', delay: 2500 },
      scene4c: { next: 'scene5Ready', delay: 2800 },
    }

    const transition = stageTransitions[sceneStage]
    if (!transition) return

    const t = window.setTimeout(() => {
      setSceneStage(transition.next)
    }, reduced ? 1000 : transition.delay)

    return () => window.clearTimeout(t)
  }, [sceneStage])

  const handleOpenLetter = () => {
    soundEngine.playOpenGift()
    onUpdateBirthdayRef.current({ animationWatched: true, watched21: true, letterOpened: true })
    onCompleteRef.current()
    setSceneStage('letter')
  }

  const handleFinishReading = () => {
    soundEngine.playSoftTap()
    onUpdateBirthdayRef.current({ closingReached: true })
    setSceneStage('closing')
    rootRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })
  }

  const handleReplayCinema = () => {
    soundEngine.playSoftTap()
    setSceneStage('scene1')
  }

  const showRevealLines =
    sceneStage === 'scene4a' ||
    sceneStage === 'scene4b' ||
    sceneStage === 'scene4c' ||
    sceneStage === 'scene5Ready'

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden rounded-2xl border border-[#D4B47A]/45 bg-[#0F1115] text-[#F5EFE6] shadow-2xl"
    >
      {/* === PERSISTENT CINEMATIC STAGE (SCENES 1–6 + OVERLAID PHYSICAL LETTER) === */}
      <div className="flex flex-col">
        {/* Top Subtle Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4B47A]/20 bg-[#14161C]/95 px-3.5 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <Flame className="h-3.5 w-3.5 text-[#E8B86B]" aria-hidden="true" />
            <span className="text-[11px] font-semibold tracking-wider text-[#E9CE99]">
              8 de diciembre · 21 años · {DAY_8_BIRTHDAY_TEXT.experienceTitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {((sceneStage === 'closing') ||
              (birthdayProgress.letterOpened && sceneStage !== 'letter' && sceneStage !== 'scene5Ready')) && (
              <button
                type="button"
                onClick={handleOpenLetter}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9BA82]/55 bg-[#20232C] px-3 py-1 text-[11px] font-medium text-[#F5EFE6] transition-colors hover:bg-[#2B2F3B]"
              >
                <Heart className="h-3 w-3 text-[#E8C88E]" aria-hidden="true" />
                <span>Leer mi carta ♡</span>
              </button>
            )}
            {(sceneStage === 'scene5Ready' || sceneStage === 'closing' || sceneStage === 'letter') && (
              <button
                type="button"
                onClick={handleReplayCinema}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D4B47A]/35 bg-[#191C22] px-2.5 py-1 text-[11px] text-[#E6CFA2] transition-colors hover:border-[#E6CFA2]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Volver a ver la escena</span>
              </button>
            )}
          </div>
        </div>

        {/* 3D Cinema Viewport (kept persistently mounted so opening/closing the letter never flashes) */}
        <div
          className={`relative w-full overflow-hidden transition-[height] duration-500 ${
            sceneStage === 'letter'
              ? 'min-h-[540px] sm:min-h-[610px]'
              : 'h-[410px] sm:h-[455px] lg:h-[485px]'
          }`}
        >
          <div className="absolute inset-0">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#23262E_0%,#0C0D11_100%)]">
                  <p className="font-letter text-lg text-[#F5EFE6] italic">
                    Preparando esta noche especial...
                  </p>
                </div>
              }
            >
              <BirthdayRoom3DScene sceneStage={sceneStage} />
            </Suspense>
          </div>

          {/* Delicate top/bottom cinema matte vignettes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#090A0D]/70 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090A0D]/80 via-[#090A0D]/28 to-transparent"
          />

          {/* ESCENA 1 SUBTITLE */}
          {sceneStage === 'scene1' && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="pointer-events-none absolute inset-x-4 top-4 flex justify-center sm:top-5"
            >
              <p className="max-w-lg rounded-2xl border border-[#D4B47A]/35 bg-[#111318]/84 px-5 py-2.5 text-center font-letter text-base leading-relaxed text-[#F5EFE6] shadow-lg backdrop-blur-sm sm:text-lg">
                {DAY_8_BIRTHDAY_TEXT.scene1Line}
              </p>
            </motion.div>
          )}

          {/* ESCENA 2 SUBTITLE */}
          {sceneStage === 'scene2' && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="pointer-events-none absolute inset-x-4 top-4 flex justify-center sm:top-5"
            >
              <p className="max-w-md rounded-2xl border border-[#D4B47A]/40 bg-[#111318]/86 px-5 py-2.5 text-center font-letter text-base leading-relaxed text-[#EED7A8] shadow-lg backdrop-blur-sm sm:text-lg">
                {DAY_8_BIRTHDAY_TEXT.scene2Line}
              </p>
            </motion.div>
          )}

          {/* ESCENA 4 & 5: PROGRESSIVE REVELATION + DISCREET LETTER BUTTON */}
          {showRevealLines && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-4 py-4 text-center sm:px-8 sm:py-5">
              <div className="flex max-w-xl flex-col items-center gap-1 rounded-2xl border border-[#D4B47A]/38 bg-[#111318]/86 px-5 py-3 shadow-xl backdrop-blur-sm">
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85 }}
                  className="font-letter text-base text-[#F5EFE6] sm:text-lg"
                >
                  {DAY_8_BIRTHDAY_TEXT.scene4Line1}
                </motion.p>

                {(sceneStage === 'scene4b' ||
                  sceneStage === 'scene4c' ||
                  sceneStage === 'scene5Ready') && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85 }}
                    className="font-letter text-base text-[#E6CFB0] sm:text-lg"
                  >
                    {DAY_8_BIRTHDAY_TEXT.scene4Line2}
                  </motion.p>
                )}

                {(sceneStage === 'scene4c' || sceneStage === 'scene5Ready') && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.96, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display mt-0.5 text-lg font-semibold text-[#F0D399] drop-shadow-[0_2px_10px_rgba(216,178,108,0.45)] sm:text-xl"
                  >
                    {DAY_8_BIRTHDAY_TEXT.scene4Line3}
                  </motion.p>
                )}
              </div>

              {sceneStage === 'scene5Ready' && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85 }}
                  className="pointer-events-auto flex flex-col items-center gap-2.5"
                >
                  <p className="max-w-md rounded-2xl border border-[#D4B47A]/45 bg-[#111318]/90 px-5 py-2.5 font-letter text-base text-[#F5EFE6] shadow-xl backdrop-blur-sm sm:text-lg">
                    {DAY_8_BIRTHDAY_TEXT.scene5WishLine}
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenLetter}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[#F0D7A6] bg-[linear-gradient(180deg,#EAD19C_0%,#C39B56_100%)] px-6 py-2 text-xs font-semibold text-[#15120E] shadow-[0_12px_28px_rgba(205,165,92,0.38)] transition-transform hover:-translate-y-0.5 sm:text-sm"
                  >
                    <Heart className="h-3.5 w-3.5 text-[#2C2115]" aria-hidden="true" />
                    <span>{DAY_8_BIRTHDAY_TEXT.readLetterButton}</span>
                  </button>
                </motion.div>
              )}
            </div>
          )}

          {/* ESCENA 6: CLOSING COMPOSITION */}
          {sceneStage === 'closing' && (
            <div className="pointer-events-none absolute inset-x-4 top-4 flex justify-center sm:top-5">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                className="max-w-xl space-y-1 rounded-2xl border border-[#D4B47A]/40 bg-[#111318]/86 px-5 py-3 text-center shadow-xl backdrop-blur-sm"
              >
                <p className="font-letter text-base text-[#F5EFE6] sm:text-lg">
                  {DAY_8_BIRTHDAY_TEXT.closing1}
                </p>
                <p className="font-letter text-base font-medium text-[#EBD09B] sm:text-lg">
                  {DAY_8_BIRTHDAY_TEXT.closing2}
                </p>
              </motion.div>
            </div>
          )}

          {/* ESCENA 5 OVERLAID PHYSICAL IVORY LETTER */}
          {sceneStage === 'letter' && (
            <div className="relative z-20 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(24,26,32,0.5)_0%,rgba(10,11,14,0.88)_100%)] px-4 py-7 sm:px-8 sm:py-10">
              <motion.article
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: prefersReduced ? 0.2 : 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto w-full max-w-3xl rounded-[10px] border border-[#D5BC90] bg-[#FAF4E8] px-5 py-6 text-left text-[#221D19] shadow-[inset_0_0_34px_rgba(198,164,108,0.18),0_28px_75px_rgba(0,0,0,0.88)] sm:px-11 sm:py-9"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(36,30,24,0.035) 1px, transparent 0), linear-gradient(180deg, rgba(255,253,247,0.96) 0%, rgba(246,238,224,0.94) 100%)',
                  backgroundSize: '22px 22px, 100% 100%',
                }}
              >
                <div className="border-b border-[#DCC7A0] pb-4 text-center">
                  <BirthdayLetterCrest />
                  <p className="mt-1.5 text-[10px] font-bold tracking-[0.22em] text-[#8B6A32] uppercase">
                    {DAY_8_BIRTHDAY_TEXT.letterSubtitle}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-semibold text-[#1D1916] sm:text-2xl">
                    {DAY_8_BIRTHDAY_TEXT.letterHeading}
                  </h3>
                </div>

                {/* Full 12-paragraph birthday letter verbatim */}
                <div className="font-letter mt-5 max-h-[380px] space-y-4 overflow-y-auto pr-2 text-[1.14rem] leading-[1.82] text-[#221D19] sm:max-h-[430px] sm:pr-3 sm:text-[1.22rem]">
                  {DAY_8_BIRTHDAY_TEXT.letterBody.split('\n\n').map((paragraph, idx, arr) => {
                    const isBoldClosingWish = idx === arr.length - 2
                    return (
                      <p
                        key={idx}
                        className={`whitespace-pre-line ${
                          isBoldClosingWish ? 'font-semibold text-[#161310]' : ''
                        }`}
                      >
                        {paragraph}
                      </p>
                    )
                  })}
                </div>

                <div className="mt-6 flex flex-col items-center gap-3 border-t border-[#DCC7A0] pt-5 text-center">
                  <Heart className="h-5 w-5 fill-[#9A7742]/15 text-[#8B6A32]" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={handleFinishReading}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#D4B47A] bg-[linear-gradient(180deg,#23262E_0%,#14161C_100%)] px-7 py-2.5 text-sm font-semibold text-[#F5EFE6] shadow-lg transition-transform hover:-translate-y-0.5 hover:border-[#EED29B]"
                  >
                    <span>{DAY_8_BIRTHDAY_TEXT.continueButton}</span>
                  </button>
                </div>
              </motion.article>
            </div>
          )}
        </div>

        {sceneStage === 'closing' && (
          <div className="border-t border-[#D4B47A]/25 bg-[#12141A]/96 px-4 py-4 sm:px-6">
            <CelebrationBanner day={8} onReturn={onReturn} />
          </div>
        )}
      </div>
    </div>
  )
}
