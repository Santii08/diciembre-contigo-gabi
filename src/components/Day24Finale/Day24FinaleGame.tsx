import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, Eye, Gift, Heart, MessageCircleHeart, Sparkles, X } from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { DAY_24_DATA } from '../../data/days17to24'
import type { Day24FinaleProgress } from '../../hooks/useAdventProgress'
import { buildWhatsAppReplyLink } from '../../utils/notifyDaniel'
import { soundEngine } from '../../utils/sound'

const Finale3DScene = lazy(() =>
  import('./Finale3DScene').then((m) => ({ default: m.Finale3DScene })),
)

interface Day24FinaleGameProps {
  finaleProgress: Day24FinaleProgress
  onUpdateFinale: (patch: Partial<Day24FinaleProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day24FinaleGame({
  finaleProgress,
  onUpdateFinale,
  onComplete,
  onReturn,
}: Day24FinaleGameProps) {
  const prefersReduced = useReducedMotion()
  const [activeOrnDay, setActiveOrnDay] = useState<number | null>(null)
  const [visibleParagraphCount, setVisibleParagraphCount] = useState(
    finaleProgress.finaleCompleted ? DAY_24_DATA.finalLetter.length : 1,
  )

  const ornSet = new Set(finaleProgress.discoveredOrnaments)
  const allOrnamentsLit = ornSet.size >= DAY_24_DATA.ornaments.length
  const activeOrnament =
    activeOrnDay !== null
      ? DAY_24_DATA.ornaments.find((o) => o.dayRef === activeOrnDay) ?? null
      : null

  useEffect(() => {
    if (!finaleProgress.boxOpened || finaleProgress.finaleCompleted) return
    if (prefersReduced) {
      setVisibleParagraphCount(DAY_24_DATA.finalLetter.length)
      return
    }
    setVisibleParagraphCount(1)
    let c = 1
    const timer = window.setInterval(() => {
      c += 1
      setVisibleParagraphCount(c)
      if (c >= DAY_24_DATA.finalLetter.length) {
        window.clearInterval(timer)
      }
    }, 680)
    return () => window.clearInterval(timer)
  }, [finaleProgress.boxOpened, finaleProgress.finaleCompleted, prefersReduced])

  const handleSelectOrnament = (dayRef: number) => {
    soundEngine.playHeartPop()
    setActiveOrnDay(dayRef)
    const next = ornSet.has(dayRef)
      ? finaleProgress.discoveredOrnaments
      : [...finaleProgress.discoveredOrnaments, dayRef].sort((a, b) => a - b)
    onUpdateFinale({ discoveredOrnaments: next })
    if (next.length >= DAY_24_DATA.ornaments.length) {
      soundEngine.playWinSparkle()
    }
  }

  const handleOpenGrandBox = () => {
    if (!allOrnamentsLit || finaleProgress.boxOpened) return
    soundEngine.playOpenGift()
    onUpdateFinale({ boxOpened: true, letterRevealed: true })
  }

  const handleCompleteChristmas = () => {
    soundEngine.playWinSparkle()
    onUpdateFinale({ finaleCompleted: true })
    onComplete()
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#28171f] text-sm text-dorado-light sm:h-[420px]">
              Preparando nuestra sala de Navidad...
            </div>
          }
        >
          <Finale3DScene
            started={finaleProgress.started}
            discoveredOrnaments={finaleProgress.discoveredOrnaments}
            allOrnamentsLit={allOrnamentsLit}
            boxOpened={finaleProgress.boxOpened}
            finaleCompleted={finaleProgress.finaleCompleted}
            onSelectOrnament={handleSelectOrnament}
            onTapGiftBox={handleOpenGrandBox}
          />
        </Suspense>

        {finaleProgress.started && !finaleProgress.boxOpened && (
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-[#291722]/88 px-3 py-1 text-[11px] font-semibold text-crema shadow-xs backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
              <span>
                {finaleProgress.discoveredOrnaments.length} de {DAY_24_DATA.ornaments.length}{' '}
                adornos encendidos
              </span>
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!finaleProgress.started ? (
          <motion.section
            key="d24-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_24_DATA.intro}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playOpenGift()
                onUpdateFinale({ started: true })
              }}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_24_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : !finaleProgress.boxOpened ? (
          <motion.section
            key="d24-ornaments"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <p className="text-center text-sm text-tinta-suave">
              Toca los ocho adornos de nuestro árbol (días 17 al 24) para encenderlo y recordar cada mensaje:
            </p>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DAY_24_DATA.ornaments.map((orn) => {
                const found = ornSet.has(orn.dayRef)
                const act = activeOrnDay === orn.dayRef
                return (
                  <button
                    key={orn.dayRef}
                    type="button"
                    onClick={() => handleSelectOrnament(orn.dayRef)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                      act
                        ? 'border-vino bg-rosa-suave/80 text-vino ring-2 ring-dorado/65'
                        : found
                          ? 'border-dorado/80 bg-[#FFFDF8] text-vino'
                          : 'border-dorado/55 bg-blanco text-tinta hover:border-vino/45'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-dorado/60"
                        style={{ backgroundColor: orn.color }}
                      />
                      <span>Adorno {orn.dayRef}</span>
                    </div>
                    {found && <Check className="h-3.5 w-3.5 shrink-0 text-vino" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeOrnament && (
                <motion.div
                  key={activeOrnament.dayRef}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  className="paper-card relative rounded-2xl border border-dorado/80 p-5 text-center shadow-md sm:p-6"
                >
                  <button
                    type="button"
                    aria-label="Cerrar tarjeta de adorno"
                    onClick={() => setActiveOrnDay(null)}
                    className="absolute top-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dorado/40 text-tinta-suave hover:bg-rosa-suave/60 hover:text-vino"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    Adorno del día {activeOrnament.dayRef}
                  </span>
                  <p className="font-letter mt-2.5 text-xl leading-relaxed text-tinta sm:text-2xl">
                    {activeOrnament.phrase}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {allOrnamentsLit && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="paper-artisan rounded-2xl border border-dorado/85 p-5 text-center shadow-sm"
              >
                <p className="font-letter text-xl text-vino">
                  Nuestro árbol ya brilla por completo. Ahora toca la caja de terciopelo con su tarjeta "Para Gabi" para abrir tu regalo de Navidad:
                </p>
                <button
                  type="button"
                  onClick={handleOpenGrandBox}
                  className="btn-artisan-wine mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/80 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <Gift className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>Abrir mi regalo de Navidad 🎁</span>
                </button>
              </motion.div>
            )}
          </motion.section>
        ) : !finaleProgress.finaleCompleted ? (
          <motion.article
            key="d24-letter"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="paper-artisan rounded-2xl border border-dorado/85 px-5 py-6 shadow-md sm:px-9 sm:py-8"
          >
            <div className="border-b border-dorado/40 pb-4 text-center">
              <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                24 de diciembre · Carta de Navidad
              </span>
              <h3 className="font-display mt-1 text-2xl font-semibold text-vino sm:text-[26px]">
                Para Gabi, mi regalo más bonito ♡
              </h3>
            </div>

            {visibleParagraphCount < DAY_24_DATA.finalLetter.length && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setVisibleParagraphCount(DAY_24_DATA.finalLetter.length)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dorado/60 bg-blanco px-3 py-1 text-xs font-medium text-vino hover:bg-rosa-suave/50"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mostrar carta completa</span>
                </button>
              </div>
            )}

            <div className="mx-auto mt-5 max-w-2xl space-y-4">
              {DAY_24_DATA.finalLetter.map((para, i) => {
                const shown = i < visibleParagraphCount
                return (
                  <motion.p
                    key={i}
                    initial={false}
                    animate={{ opacity: shown ? 1 : 0.16, y: shown ? 0 : 4 }}
                    transition={{ duration: 0.45 }}
                    className={`font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px] ${
                      i === DAY_24_DATA.finalLetter.length - 1 ? 'font-semibold text-vino' : ''
                    }`}
                  >
                    {para}
                  </motion.p>
                )
              })}
            </div>

            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={handleCompleteChristmas}
                className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/80 px-8 py-3 text-sm font-semibold text-blanco shadow-md"
              >
                <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                <span>Guardar nuestra Navidad ❤️</span>
              </button>
            </div>
          </motion.article>
        ) : (
          <motion.section
            key="d24-grand-finale"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="paper-artisan space-y-5 rounded-2xl border border-dorado/85 bg-gradient-to-b from-[#FFFDF9] via-[#FBF1EE] to-[#F7E3E7] px-5 py-7 text-center shadow-lg sm:px-9"
          >
            <div className="space-y-2">
              <span className="text-[11px] font-bold tracking-[0.2em] text-vino uppercase">
                Nochebuena juntos ♡
              </span>
              <h3 className="font-display text-2xl font-bold text-vino sm:text-3xl">
                {DAY_24_DATA.finaleHeadline}
              </h3>
              <p className="font-letter mx-auto max-w-xl text-xl text-tinta-suave italic sm:text-2xl">
                {DAY_24_DATA.finaleSubtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onUpdateFinale({ finaleCompleted: false })}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-5 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave/50"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a leer mi carta</span>
              </button>

              <button
                type="button"
                onClick={onReturn}
                className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2 text-xs font-semibold text-blanco shadow-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                <span>Volver al calendario</span>
              </button>

              <a
                href={buildWhatsAppReplyLink(24, 'Día 24 — Gran Final')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-5 py-2 text-xs font-semibold text-vino hover:bg-rosa-suave/60"
              >
                <MessageCircleHeart className="h-3.5 w-3.5 text-vino" aria-hidden="true" />
                <span>Contarle a Daniel ♡</span>
              </a>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
