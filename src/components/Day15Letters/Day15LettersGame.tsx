import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, Heart, MailOpen, Sparkles } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import {
  DAY_15_LETTERS,
  DAY_15_TEXT,
  type Day15FSMState,
  type Day15IllustrationId,
} from '../../data/day15Letters'
import type { Day15LettersProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'
import type { LettersScenePhase } from './Letters3DScene'

const Letters3DScene = lazy(() =>
  import('./Letters3DScene').then((mod) => ({ default: mod.Letters3DScene })),
)

interface Day15LettersGameProps {
  lettersProgress: Day15LettersProgress
  onUpdateLetters: (patch: Partial<Day15LettersProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

function EnvelopeSealSVG({
  kind,
  className = 'h-7 w-7',
}: {
  kind: Day15IllustrationId
  className?: string
}) {
  switch (kind) {
    case 'cloud-heart':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M11 20h15a5 5 0 0 0 .6-9.96A6.5 6.5 0 0 0 14 8.5a5.5 5.5 0 0 0-3 11.5Z"
            fill="#F4E2E7"
            stroke="#7D354C"
            strokeWidth="1.6"
          />
          <path
            d="M18 29.5s-5.2-3.4-5.2-6.6c0-1.7 1.3-2.9 2.8-2.9 1 0 1.9.5 2.4 1.3.5-.8 1.4-1.3 2.4-1.3 1.5 0 2.8 1.2 2.8 2.9 0 3.2-5.2 6.6-5.2 6.6Z"
            fill="#B44664"
          />
        </svg>
      )
    case 'golden-sun':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="6.5" fill="#F2C86E" stroke="#9C6E21" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="18"
              y1="5.5"
              x2="18"
              y2="8.8"
              stroke="#B88940"
              strokeWidth="1.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 18 18)`}
            />
          ))}
        </svg>
      )
    case 'star-mirror':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <ellipse cx="18" cy="15.5" rx="7" ry="9" fill="#FFF7F0" stroke="#985A6E" strokeWidth="1.7" />
          <line x1="18" y1="24.5" x2="18" y2="31.5" stroke="#985A6E" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="9.5" cy="9.5" r="1.4" fill="#D9B166" />
          <circle cx="27" cy="11.5" r="1.5" fill="#D9B166" />
          <circle cx="25.5" cy="24" r="1.2" fill="#D9B166" />
        </svg>
      )
    case 'twin-stars':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M11 23 25 12" stroke="#C99E67" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
          <path d="M11 19l1.3 2.7 3 .4-2.1 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.1-2.1 3-.4L11 19Z" fill="#792D47" />
          <path d="M25 8l1.3 2.7 3 .4-2.1 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.1-2.1 3-.4L25 8Z" fill="#D9B166" />
        </svg>
      )
    case 'crescent-moon':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M23.5 24.5A9.2 9.2 0 0 1 13.8 9.2a9 9 0 1 0 9.7 15.3Z"
            fill="#F3D89A"
            stroke="#596485"
            strokeWidth="1.5"
          />
          <circle cx="24.5" cy="12" r="1.5" fill="#D9B166" />
          <circle cx="27" cy="18.5" r="1.1" fill="#596485" />
        </svg>
      )
    case 'golden-heart-bow':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M18 27s-8.5-5.6-8.5-11.2c0-2.9 2.2-5 4.8-5 1.6 0 3 .8 3.7 2 .7-1.2 2.1-2 3.7-2 2.6 0 4.8 2.1 4.8 5C26.5 21.4 18 27 18 27Z"
            fill="#E7BE73"
            stroke="#9C2E4A"
            strokeWidth="1.5"
          />
          <ellipse cx="14.5" cy="27.2" rx="3.4" ry="1.8" transform="rotate(-18 14.5 27.2)" stroke="#9C2E4A" strokeWidth="1.4" />
          <ellipse cx="21.5" cy="27.2" rx="3.4" ry="1.8" transform="rotate(18 21.5 27.2)" stroke="#9C2E4A" strokeWidth="1.4" />
        </svg>
      )
  }
}

function getLetterIdFromState(fsm: Day15FSMState): number | null {
  if (!fsm.startsWith('CARTA_')) return null
  const num = Number(fsm.replace('CARTA_', ''))
  return num >= 1 && num <= 6 ? num : null
}

function getStateFromLetterId(id: number): Day15FSMState {
  return `CARTA_${id}` as Day15FSMState
}

export function Day15LettersGame({
  lettersProgress,
  onUpdateLetters,
  onComplete,
  onReturn,
}: Day15LettersGameProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const didMountRef = useRef(false)

  const [fsmState, setFsmState] = useState<Day15FSMState>(() => {
    if (!lettersProgress.started) return 'INTRO'
    if (lettersProgress.allSixSaved) return 'SEIS_CARTAS_DESCUBIERTAS'
    if (lettersProgress.discoveredLetterIds.length >= 6) return 'SEIS_CARTAS_DESCUBIERTAS'
    if (lettersProgress.mailboxOpened) return 'BUZON_ABIERTO'
    return 'HABITACION'
  })

  const [openingLetterId, setOpeningLetterId] = useState<number | null>(null)
  const [introSettled, setIntroSettled] = useState(
    lettersProgress.started || Boolean(prefersReduced),
  )
  const [showFullImmediate, setShowFullImmediate] = useState(false)
  const [visibleParagraphCount, setVisibleParagraphCount] = useState(3)

  const discoveredSet = new Set(lettersProgress.discoveredLetterIds)
  const allSixDiscovered = discoveredSet.size >= DAY_15_LETTERS.length
  const activeLetterId = getLetterIdFromState(fsmState)
  const activeLetter =
    activeLetterId !== null ? DAY_15_LETTERS.find((l) => l.id === activeLetterId) ?? null : null

  // Sync smooth scroll to top on transitions
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    const scroller = rootRef.current?.closest('.dialog-scroll-body')
    if (scroller) {
      scroller.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  }, [fsmState, prefersReduced])

  // Gentle progressive paragraph reveal inside an opened letter (plus immediate reveal button)
  useEffect(() => {
    if (!activeLetter) return
    setShowFullImmediate(Boolean(prefersReduced))
    if (prefersReduced) {
      setVisibleParagraphCount(activeLetter.paragraphs.length)
      return
    }
    setVisibleParagraphCount(1)
    let count = 1
    const timer = window.setInterval(() => {
      count += 1
      setVisibleParagraphCount(count)
      if (count >= activeLetter.paragraphs.length) {
        window.clearInterval(timer)
      }
    }, 620)
    return () => window.clearInterval(timer)
  }, [activeLetter, prefersReduced])

  // Fallback timer so intro button always appears smoothly
  useEffect(() => {
    if (fsmState !== 'INTRO' || introSettled) return
    const timer = window.setTimeout(() => {
      setIntroSettled(true)
    }, 3600)
    return () => window.clearTimeout(timer)
  }, [fsmState, introSettled])

  const scenePhase: LettersScenePhase =
    openingLetterId !== null
      ? 'OPENING_LETTER'
      : activeLetterId !== null
        ? 'READING_LETTER'
        : fsmState === 'INTRO'
          ? 'INTRO'
          : fsmState === 'HABITACION'
            ? 'HABITACION'
            : allSixDiscovered
              ? 'SEIS_CARTAS_DESCUBIERTAS'
              : 'BUZON_ABIERTO'

  const handleOpenMailbox = () => {
    if (openingLetterId !== null) return
    soundEngine.playOpenGift()
    const nextState: Day15FSMState = allSixDiscovered ? 'SEIS_CARTAS_DESCUBIERTAS' : 'BUZON_ABIERTO'
    setFsmState(nextState)
    onUpdateLetters({
      started: true,
      mailboxOpened: true,
      fsmState: nextState,
    })
  }

  const handleSelectLetter = (letterId: number) => {
    if (openingLetterId !== null) return
    if (fsmState === getStateFromLetterId(letterId)) return
    soundEngine.playSoftTap()
    setOpeningLetterId(letterId)
  }

  const handleOpenAnimationComplete = (letterId: number) => {
    soundEngine.playHeartPop()
    setOpeningLetterId(null)
    const nextState = getStateFromLetterId(letterId)
    setFsmState(nextState)
    const nextDiscovered = discoveredSet.has(letterId)
      ? lettersProgress.discoveredLetterIds
      : [...lettersProgress.discoveredLetterIds, letterId].sort((a, b) => a - b)

    onUpdateLetters({
      started: true,
      mailboxOpened: true,
      discoveredLetterIds: nextDiscovered,
      fsmState: nextState,
    })
  }

  const handleBackToMailbox = () => {
    if (openingLetterId !== null) return
    soundEngine.playSoftTap()
    const target: Day15FSMState = allSixDiscovered ? 'SEIS_CARTAS_DESCUBIERTAS' : 'BUZON_ABIERTO'
    setFsmState(target)
    onUpdateLetters({ fsmState: target })
  }

  const handleStepLetter = (delta: number) => {
    if (!activeLetter || openingLetterId !== null) return
    const nextIdx =
      (activeLetter.id - 1 + delta + DAY_15_LETTERS.length) % DAY_15_LETTERS.length
    handleSelectLetter(DAY_15_LETTERS[nextIdx].id)
  }

  const handleSaveAllLetters = () => {
    soundEngine.playWinSparkle()
    setFsmState('COMPLETADO')
    onUpdateLetters({
      fsmState: 'COMPLETADO',
      allSixSaved: true,
    })
    onComplete()
  }

  const showingMailboxStage =
    fsmState === 'BUZON_ABIERTO' ||
    fsmState === 'SEIS_CARTAS_DESCUBIERTAS' ||
    fsmState === 'COMPLETADO'

  return (
    <div ref={rootRef} className="space-y-5">
      {/* 3D Cozy Refuge Scene */}
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dorado/55 bg-[#231926] text-sm text-dorado-light sm:h-[395px]">
              Preparando nuestro refugio de cartitas...
            </div>
          }
        >
          <Letters3DScene
            phase={scenePhase}
            discoveredIds={lettersProgress.discoveredLetterIds}
            openingLetterId={openingLetterId}
            activeLetterId={activeLetterId}
            prefersReduced={Boolean(prefersReduced)}
            onSelectLetter={handleSelectLetter}
            onOpenAnimationComplete={handleOpenAnimationComplete}
            onIntroSettled={() => setIntroSettled(true)}
          />
        </Suspense>

        {/* Top-left subtle progress pill when mailbox is open */}
        {(showingMailboxStage || activeLetter) && (
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/65 bg-[#241620]/80 px-3 py-1 text-[11px] font-medium text-crema backdrop-blur-xs">
              <MailOpen className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
              <span>
                {lettersProgress.discoveredLetterIds.length} de {DAY_15_LETTERS.length} cartitas
                descubiertas
              </span>
            </span>
          </div>
        )}

        {/* Opening envelope transition feedback */}
        {openingLetterId !== null && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3">
            <div className="rounded-full border border-dorado/75 bg-[#2a1924]/88 px-4 py-1.5 text-xs font-medium text-dorado-light shadow-md backdrop-blur-xs">
              Rompiendo el sello y desplegando tu carta {openingLetterId}...
            </div>
          </div>
        )}
      </div>

      {/* INTRO / HABITACION CARD */}
      <AnimatePresence mode="wait">
        {(fsmState === 'INTRO' || fsmState === 'HABITACION') && (
          <motion.section
            key="intro-panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
            className="paper-artisan rounded-2xl border border-dorado/60 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              «{DAY_15_TEXT.introLead}»
            </p>

            <h3 className="font-display mt-4 text-xl font-semibold text-vino sm:text-2xl">
              {DAY_15_TEXT.introTitle}
            </h3>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: introSettled ? 1 : 0.72 }}
              className="mt-5 flex justify-center"
            >
              <button
                type="button"
                onClick={handleOpenMailbox}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-medium tracking-wide text-blanco shadow-md transition-transform active:scale-95"
              >
                <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>{DAY_15_TEXT.introButton}</span>
              </button>
            </motion.div>
          </motion.section>
        )}

        {/* OPEN MAILBOX & INTERACTIVE 6 ENVELOPES */}
        {showingMailboxStage && (
          <motion.section
            key="mailbox-grid"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="space-y-5"
          >
            <p className="text-center text-sm text-tinta-suave">
              {DAY_15_TEXT.roomHint}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DAY_15_LETTERS.map((letter) => {
                const isDiscovered = discoveredSet.has(letter.id)
                return (
                  <button
                    key={letter.id}
                    type="button"
                    disabled={openingLetterId !== null}
                    onClick={() => handleSelectLetter(letter.id)}
                    className={`group relative flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md disabled:cursor-wait ${
                      isDiscovered
                        ? 'border-dorado/85 bg-gradient-to-br from-[#FFFDF8] via-[#FBF1EB] to-[#F7E6EA]'
                        : 'border-dorado/50 bg-[#FFFCF7]/95 hover:border-vino/45'
                    }`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dorado/55 bg-crema shadow-xs transition-transform group-hover:scale-105">
                      <EnvelopeSealSVG kind={letter.illustration} className="h-8 w-8" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold tracking-[0.16em] text-vino uppercase">
                          Sobre 0{letter.id}
                        </span>
                        {isDiscovered ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rosa-suave px-2 py-0.5 text-[10px] font-semibold text-vino">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Leída
                          </span>
                        ) : (
                          <span className="rounded-full bg-crema px-2 py-0.5 text-[10px] font-medium text-tinta-suave">
                            Por abrir
                          </span>
                        )}
                      </div>

                      <h4 className="font-display mt-1 text-sm font-semibold leading-snug text-vino">
                        {letter.title}
                      </h4>
                      <p className="font-letter mt-1 text-base leading-snug text-tinta-suave italic">
                        «{letter.exteriorLabel}»
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Special All-Six Discovered Celebration */}
            {allSixDiscovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="paper-artisan rounded-2xl border border-dorado/80 bg-gradient-to-b from-[#FFFDF9] via-[#FDF3EC] to-[#F9E6EA] px-5 py-6 text-center shadow-sm sm:px-8"
              >
                <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-dorado/65 bg-blanco px-3.5 py-1 text-[11px] font-semibold tracking-[0.15em] text-vino uppercase">
                  <Heart className="h-3.5 w-3.5 fill-vino text-vino" aria-hidden="true" />
                  <span>Las seis cartitas iluminadas</span>
                </div>

                <p className="font-letter mx-auto mt-3 max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
                  «{DAY_15_TEXT.allSixMessage}»
                </p>

                {!lettersProgress.allSixSaved ? (
                  <div className="mt-5 flex justify-center">
                    <button
                      type="button"
                      onClick={handleSaveAllLetters}
                      className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-medium tracking-wide text-blanco shadow-md"
                    >
                      <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                      <span>{DAY_15_TEXT.saveButton}</span>
                    </button>
                  </div>
                ) : (
                  <CelebrationBanner
                    day={15}
                    message={DAY_15_TEXT.savedBannerMessage}
                    onReturn={onReturn}
                  />
                )}
              </motion.div>
            )}
          </motion.section>
        )}

        {/* OPENED LETTER STATIONERY VIEW */}
        {activeLetter && (
          <motion.article
            key={`letter-${activeLetter.id}`}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.42 }}
            className="paper-artisan relative rounded-2xl border border-dorado/75 px-5 py-6 shadow-md sm:px-9 sm:py-8"
          >
            <div className="flex flex-col items-center border-b border-dorado/40 pb-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dorado/70 bg-rosa-suave/50 shadow-xs">
                <EnvelopeSealSVG kind={activeLetter.illustration} className="h-9 w-9" />
              </div>

              <span className="mt-2.5 text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                Carta {activeLetter.id} de {DAY_15_LETTERS.length} · {activeLetter.illustrationLabel}
              </span>

              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino sm:text-[26px]">
                {activeLetter.title}
              </h3>

              <p className="font-letter mt-1 text-lg text-tinta-suave italic">
                «{activeLetter.exteriorLabel}»
              </p>
            </div>

            {/* Optional skip to show all paragraphs immediately if progressive reveal is mid-way */}
            {!showFullImmediate && visibleParagraphCount < activeLetter.paragraphs.length && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowFullImmediate(true)
                    setVisibleParagraphCount(activeLetter.paragraphs.length)
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dorado/60 bg-blanco px-3 py-1 text-xs font-medium text-vino hover:bg-rosa-suave/50"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mostrar carta completa</span>
                </button>
              </div>
            )}

            <div className="mx-auto mt-5 max-w-2xl space-y-4">
              {activeLetter.paragraphs.map((paragraph, index) => {
                const visible = showFullImmediate || index < visibleParagraphCount
                return (
                  <motion.p
                    key={index}
                    initial={false}
                    animate={{
                      opacity: visible ? 1 : 0.16,
                      y: visible ? 0 : 4,
                    }}
                    transition={{ duration: 0.45 }}
                    className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]"
                  >
                    {paragraph}
                  </motion.p>
                )
              })}
            </div>

            {/* Bottom Letter Navigation */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-dorado/40 pt-5">
              <button
                type="button"
                disabled={openingLetterId !== null}
                onClick={() => handleStepLetter(-1)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave/55 disabled:opacity-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Carta anterior</span>
              </button>

              <button
                type="button"
                disabled={openingLetterId !== null}
                onClick={handleBackToMailbox}
                className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/70 px-6 py-2 text-xs font-semibold tracking-wide text-blanco shadow-sm"
              >
                <MailOpen className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                <span>{DAY_15_TEXT.backToLettersButton}</span>
              </button>

              <button
                type="button"
                disabled={openingLetterId !== null}
                onClick={() => handleStepLetter(1)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave/55 disabled:opacity-50"
              >
                <span>Carta siguiente</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  )
}
