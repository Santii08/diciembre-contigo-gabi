import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpen, Check, Heart, Sparkles } from 'lucide-react'
import { Suspense, lazy, useRef, useState } from 'react'
import { DAY_21_DATA } from '../../data/days17to24'
import type { Day21BookProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Book3DScene = lazy(() => import('./Book3DScene').then((m) => ({ default: m.Book3DScene })))

interface Day21BookGameProps {
  bookProgress: Day21BookProgress
  onUpdateBook: (patch: Partial<Day21BookProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day21BookGame({
  bookProgress,
  onUpdateBook,
  onComplete,
  onReturn,
}: Day21BookGameProps) {
  const swipeStartX = useRef<number | null>(null)
  const [closingBook, setClosingBook] = useState(false)

  const pageIdx = Math.max(0, Math.min(DAY_21_DATA.pages.length - 1, bookProgress.currentPage - 1))
  const page = DAY_21_DATA.pages[pageIdx]
  const visitedSet = new Set(bookProgress.visitedPageIds)
  const allVisited = visitedSet.size >= DAY_21_DATA.pages.length

  const goToPage = (num: number) => {
    const clamped = Math.max(1, Math.min(DAY_21_DATA.pages.length, num))
    soundEngine.playSoftTap()
    setClosingBook(false)
    const nextVisited = visitedSet.has(clamped)
      ? bookProgress.visitedPageIds
      : [...bookProgress.visitedPageIds, clamped].sort((a, b) => a - b)
    onUpdateBook({
      started: true,
      bookOpened: true,
      currentPage: clamped,
      visitedPageIds: nextVisited,
    })
  }

  const handleOpenBook = () => {
    soundEngine.playOpenGift()
    setClosingBook(false)
    const nextVisited = visitedSet.has(1)
      ? bookProgress.visitedPageIds
      : [...bookProgress.visitedPageIds, 1].sort((a, b) => a - b)
    onUpdateBook({
      started: true,
      bookOpened: true,
      currentPage: bookProgress.currentPage || 1,
      visitedPageIds: nextVisited,
    })
  }

  const handleCloseBook = () => {
    soundEngine.playWinSparkle()
    setClosingBook(true)
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Suspense
          fallback={
            <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-[#2c1921] text-sm text-dorado-light sm:h-[420px]">
              Abriendo nuestro libro de terciopelo...
            </div>
          }
        >
          <Book3DScene
            started={bookProgress.started}
            bookOpened={bookProgress.bookOpened}
            closingBook={closingBook}
            currentPage={bookProgress.currentPage}
            onTapBook={() => {
              if (!bookProgress.bookOpened) handleOpenBook()
              else if (closingBook) setClosingBook(false)
              else goToPage(page.id < 10 ? page.id + 1 : 1)
            }}
          />
        </Suspense>

        {bookProgress.bookOpened && !closingBook && (
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dorado/75 bg-[#2a1920]/90 px-3 py-1 text-[11px] font-semibold text-crema shadow-xs backdrop-blur-xs">
              <BookOpen className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
              <span>
                Razón {page.id} de {DAY_21_DATA.pages.length} ({bookProgress.visitedPageIds.length}/10 leídas)
              </span>
            </span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!bookProgress.started ? (
          <motion.section
            key="d21-intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="paper-artisan rounded-2xl border border-dorado/65 px-5 py-6 text-center shadow-sm sm:px-8"
          >
            <p className="font-letter mx-auto max-w-2xl text-xl leading-relaxed text-tinta sm:text-2xl">
              {DAY_21_DATA.intro}
            </p>
            <button
              type="button"
              onClick={handleOpenBook}
              className="btn-artisan-wine mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
            >
              <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
              <span>{DAY_21_DATA.startButton}</span>
            </button>
          </motion.section>
        ) : closingBook ? (
          <motion.section
            key="d21-closing"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-5"
          >
            <div className="paper-card rounded-2xl border border-dorado/80 px-5 py-6 text-center shadow-md sm:px-8">
              <span className="text-[11px] font-bold tracking-[0.18em] text-vino uppercase">
                El libro se cierra despacio
              </span>
              <p className="font-letter mx-auto mt-3 max-w-2xl text-2xl leading-relaxed text-vino sm:text-[26px]">
                {DAY_21_DATA.finalBookQuote}
              </p>
              <button
                type="button"
                onClick={() => setClosingBook(false)}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dorado/65 bg-blanco px-4 py-1.5 text-xs font-semibold text-vino hover:bg-rosa-suave/50"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a abrir las páginas</span>
              </button>
            </div>

            <article className="paper-artisan rounded-2xl border border-dorado/85 px-5 py-6 shadow-md sm:px-9 sm:py-8">
              <div className="border-b border-dorado/40 pb-3 text-center">
                <span className="text-[11px] font-semibold tracking-[0.18em] text-vino uppercase">
                  Las razones por las que te elijo
                </span>
                <h3 className="font-display mt-1 text-2xl font-semibold text-vino">
                  Para volver a leerlas siempre ♡
                </h3>
              </div>
              <div className="mx-auto mt-4 max-w-2xl space-y-3.5">
                {DAY_21_DATA.finalLetter.map((p, i) => (
                  <p key={i} className="font-letter text-[20px] leading-[1.68] text-tinta sm:text-[22px]">
                    {p}
                  </p>
                ))}
              </div>
              {!bookProgress.completed ? (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playWinSparkle()
                      onUpdateBook({ completed: true })
                      onComplete()
                    }}
                    className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                  >
                    <Heart className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                    <span>Guardar este libro ❤️</span>
                  </button>
                </div>
              ) : (
                <CelebrationBanner day={21} onReturn={onReturn} />
              )}
            </article>
          </motion.section>
        ) : (
          <motion.section
            key="d21-pages"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Tactile double-page manuscript spread with swipe or arrow turn */}
            <div
              onTouchStart={(e) => {
                swipeStartX.current = e.touches[0].clientX
              }}
              onTouchEnd={(e) => {
                if (swipeStartX.current === null) return
                const dx = e.changedTouches[0].clientX - swipeStartX.current
                swipeStartX.current = null
                if (dx < -45 && page.id < 10) goToPage(page.id + 1)
                else if (dx > 45 && page.id > 1) goToPage(page.id - 1)
              }}
              className="paper-artisan rounded-2xl border border-dorado/80 p-5 shadow-md sm:p-7"
            >
              <div className="grid gap-5 md:grid-cols-12 md:items-center">
                <div className="flex flex-col items-center justify-center rounded-xl border border-dorado/55 bg-[#FFF9EF] p-5 text-center md:col-span-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-dorado/70 bg-rosa-suave/65 text-lg font-bold text-vino shadow-xs">
                    {page.id}
                  </span>
                  <span className="mt-3 text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    Razón {page.id} de 10
                  </span>
                  <p className="mt-1.5 text-xs text-tinta-suave">
                    Escultura pop-up desplegada en el libro
                  </p>
                </div>

                <div className="space-y-3 md:col-span-8">
                  <span className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                    Página {page.id} · {DAY_21_DATA.coverTitle}
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-tinta">{page.title}</h3>
                  <p className="font-letter text-[20px] leading-[1.66] text-tinta sm:text-[22px]">
                    {page.text}
                  </p>
                </div>
              </div>

              {/* Page navigation controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dorado/40 pt-4">
                <button
                  type="button"
                  disabled={page.id <= 1}
                  onClick={() => goToPage(page.id - 1)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/70 bg-blanco px-4 py-1.5 text-xs font-semibold text-vino disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                <div className="flex flex-wrap justify-center gap-1.5">
                  {DAY_21_DATA.pages.map((p) => {
                    const visited = visitedSet.has(p.id)
                    const current = page.id === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-label={`Ir a la razón ${p.id}`}
                        onClick={() => goToPage(p.id)}
                        className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                          current
                            ? 'bg-vino text-blanco ring-2 ring-dorado'
                            : visited
                              ? 'border border-dorado bg-rosa-suave/70 text-vino'
                              : 'border border-dorado/50 bg-blanco text-tinta-suave'
                        }`}
                      >
                        {visited && !current ? <Check className="h-3 w-3" aria-hidden="true" /> : p.id}
                      </button>
                    )
                  })}
                </div>

                {page.id < 10 ? (
                  <button
                    type="button"
                    onClick={() => goToPage(page.id + 1)}
                    className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 px-4 py-1.5 text-xs font-semibold text-blanco"
                  >
                    <span>Siguiente</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCloseBook}
                    className="btn-artisan-wine inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/75 px-4 py-1.5 text-xs font-semibold text-blanco"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
                    <span>Cerrar el libro ♡</span>
                  </button>
                )}
              </div>
            </div>

            {allVisited && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleCloseBook}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-7 py-2.5 text-sm font-semibold text-blanco shadow-md"
                >
                  <Sparkles className="h-4 w-4 text-dorado-light" aria-hidden="true" />
                  <span>Cerrar el libro y leer mi carta final ❤️</span>
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
