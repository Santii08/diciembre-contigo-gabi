import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, CheckCircle2, Edit3, Gift, Heart, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { DAY14_CHASE_MESSAGES, DAY_14_TEXT } from '../../data/day14Gift'
import type { Day14DreamDateProgress, Day14ShoppingItem } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Gift3DScene = lazy(() =>
  import('./Gift3DScene').then((mod) => ({ default: mod.Gift3DScene })),
)

interface Day14DreamDateGameProps {
  dreamProgress: Day14DreamDateProgress
  onUpdateDream: (patch: Partial<Day14DreamDateProgress>) => void
  onSaveDreamPrize: () => void
  onComplete: () => void
  onReturn: () => void
}

export function Day14DreamDateGame({
  dreamProgress,
  onUpdateDream,
  onSaveDreamPrize,
  onComplete,
  onReturn,
}: Day14DreamDateGameProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const openTimerRef = useRef<number | null>(null)
  const openingLockRef = useRef(false)

  const [openingAnim, setOpeningAnim] = useState(false)
  const [chaseMsgIdx, setChaseMsgIdx] = useState<number | null>(null)
  const [showListPanel, setShowListPanel] = useState(
    () => dreamProgress.shoppingList.length > 0 || dreamProgress.finaleSaved,
  )
  const [newItemText, setNewItemText] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState('')
  const [visibleDreamCount, setVisibleDreamCount] = useState(
    dreamProgress.opened ? DAY_14_TEXT.dreamParagraphs.length : 1,
  )

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current)
    }
  }, [])

  // Progressive invitation reveal when boutique opens (always remains permanently visible)
  useEffect(() => {
    if (!dreamProgress.opened) return
    if (prefersReduced) {
      setVisibleDreamCount(DAY_14_TEXT.dreamParagraphs.length)
      return
    }
    setVisibleDreamCount(1)
    let count = 1
    const timer = window.setInterval(() => {
      count += 1
      setVisibleDreamCount(count)
      if (count >= DAY_14_TEXT.dreamParagraphs.length) {
        window.clearInterval(timer)
      }
    }, 520)
    return () => window.clearInterval(timer)
  }, [dreamProgress.opened, prefersReduced])

  // Scroll modal to top cleanly when Boutique opens
  useEffect(() => {
    if (!dreamProgress.opened) return
    const scroller = rootRef.current?.closest('.dialog-scroll-body')
    if (scroller) scroller.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }, [dreamProgress.opened, prefersReduced])

  const pickNextChaseMessage = (attemptCount: number) => {
    if (attemptCount >= 5) {
      // Near catch -> tease "Creo que ya se está dejando atrapar..."
      if (chaseMsgIdx !== DAY14_CHASE_MESSAGES.length - 1) {
        return DAY14_CHASE_MESSAGES.length - 1
      }
    }
    const poolSize = DAY14_CHASE_MESSAGES.length - 1
    let candidate = attemptCount % poolSize
    if (candidate === chaseMsgIdx) {
      candidate = (candidate + 1) % poolSize
    }
    return candidate
  }

  const handleAttemptTouchGift = (caughtNow: boolean) => {
    if (dreamProgress.caught || openingAnim || dreamProgress.opened) return
    if (caughtNow) {
      soundEngine.playWinSparkle()
      setChaseMsgIdx(null)
      onUpdateDream({
        chaseStarted: true,
        attempts: Math.max(6, dreamProgress.attempts + 1),
        caught: true,
      })
    } else {
      soundEngine.playHeartPop()
      const nextAttempts = dreamProgress.attempts + 1
      setChaseMsgIdx(pickNextChaseMessage(nextAttempts))
      onUpdateDream({
        chaseStarted: true,
        attempts: nextAttempts,
      })
    }
  }

  const handleKeyboardChaseStep = () => {
    if (dreamProgress.caught || openingAnim || dreamProgress.opened) return
    const willCatch = dreamProgress.attempts >= 6
    handleAttemptTouchGift(willCatch)
  }

  const handleOpenGift = () => {
    if (!dreamProgress.caught || dreamProgress.opened || openingLockRef.current) return
    openingLockRef.current = true
    soundEngine.playOpenGift()
    setOpeningAnim(true)
    const wait = prefersReduced ? 550 : 2100
    openTimerRef.current = window.setTimeout(() => {
      openingLockRef.current = false
      setOpeningAnim(false)
      onUpdateDream({ opened: true })
    }, wait)
  }

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newItemText.trim()
    if (!clean) return
    soundEngine.playHeartPop()
    const nextItem: Day14ShoppingItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: clean,
    }
    onUpdateDream({ shoppingList: [...dreamProgress.shoppingList, nextItem] })
    setNewItemText('')
  }

  const handleStartEdit = (item: Day14ShoppingItem) => {
    setEditingId(item.id)
    setEditingText(item.text)
  }

  const handleSaveEdit = (id: string) => {
    const clean = editingText.trim()
    if (!clean) return
    soundEngine.playSoftTap()
    onUpdateDream({
      shoppingList: dreamProgress.shoppingList.map((it) =>
        it.id === id ? { ...it, text: clean } : it,
      ),
    })
    setEditingId(null)
    setEditingText('')
  }

  const handleDeleteItem = (id: string) => {
    soundEngine.playSoftTap()
    onUpdateDream({
      shoppingList: dreamProgress.shoppingList.filter((it) => it.id !== id),
    })
  }

  const handleSaveDreamDate = () => {
    soundEngine.playWinSparkle()
    onUpdateDream({ finaleSaved: true })
    onSaveDreamPrize()
    onComplete()
  }

  const difficultyLabel = !dreamProgress.chaseStarted
    ? 'Regalo esperando tu toque'
    : dreamProgress.caught
      ? '¡Regalito atrapado!'
      : dreamProgress.attempts < 3
        ? 'Nivel 1 · Regalo travieso'
        : dreamProgress.attempts < 6
          ? 'Nivel 2 · Ya casi lo tienes'
          : 'Nivel 3 · Se está dejando atrapar...'

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-gradient-to-b from-[#FAF0F3] via-[#FFF8F2] to-[#F7E3E9] text-tinta shadow-xl"
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/30 bg-[#FFFDF9]/90 px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <Gift className="h-4 w-4 text-vino" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider text-vino">
            {DAY_14_TEXT.title}
          </span>
        </div>
        <span className="rounded-full border border-dorado/55 bg-[#FFF6EC] px-3 py-1 text-[11px] font-medium text-vino">
          {dreamProgress.opened ? 'Dream Date desbloqueado 💗' : difficultyLabel}
        </span>
      </div>

      {/* Above-Canvas Chase Message Strip (NEVER covers the 3D gift!) */}
      {!dreamProgress.opened && (
        <div className="border-b border-rosa/50 bg-[#FFF7F9] px-4 py-3 text-center">
          {!dreamProgress.caught ? (
            <div className="space-y-1">
              <p className="font-letter text-base leading-snug text-vino sm:text-lg">
                {DAY_14_TEXT.introLine}
              </p>
              <AnimatePresence mode="wait">
                {chaseMsgIdx !== null ? (
                  <motion.p
                    key={chaseMsgIdx}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="text-xs font-bold tracking-wide text-vino-dark sm:text-sm"
                  >
                    {DAY14_CHASE_MESSAGES[chaseMsgIdx]}
                  </motion.p>
                ) : (
                  <motion.p
                    key="initial-sub"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs font-bold tracking-wide text-dorado-dark sm:text-sm"
                  >
                    {DAY_14_TEXT.introSubline}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="font-display text-lg font-bold text-vino sm:text-xl">
                {DAY_14_TEXT.caughtHeading}
              </p>
              <p className="font-letter text-base text-tinta-suave italic">
                {DAY_14_TEXT.caughtPrompt}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3D Interactive Gift / Boutique Stage */}
      <div className="relative h-[335px] w-full overflow-hidden sm:h-[400px]">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#f7e8eb] text-vino">
              <p className="font-letter text-lg italic">Preparando tu regalito especial...</p>
            </div>
          }
        >
          <Gift3DScene
            attempts={dreamProgress.attempts}
            caught={dreamProgress.caught}
            opening={openingAnim}
            boutiqueMode={dreamProgress.opened}
            onAttemptTouchGift={handleAttemptTouchGift}
          />
        </Suspense>
      </div>

      {/* Controls Below 3D Stage Before Opening */}
      {!dreamProgress.opened && (
        <div className="border-t border-rosa/50 bg-[#FFFBF7] px-4 py-4 text-center">
          {!dreamProgress.caught ? (
            <div className="space-y-2">
              <p className="text-xs text-tinta-suave">
                Toca el regalito rosado en la escena 3D para intentar atraparlo ({dreamProgress.attempts}{' '}
                {dreamProgress.attempts === 1 ? 'intento' : 'intentos'}).
              </p>
              <button
                type="button"
                onClick={handleKeyboardChaseStep}
                className="cursor-pointer rounded-full border border-dorado/60 bg-blanco px-4 py-1.5 text-[11px] font-medium text-vino hover:bg-rosa-suave/40"
              >
                {dreamProgress.attempts >= 6
                  ? '¡Atrapar regalito ahora! 🎁'
                  : 'Intentar atraparlo con teclado / toque asistido'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={openingAnim}
              onClick={handleOpenGift}
              className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado px-7 py-2.5 text-sm font-bold tracking-wider text-blanco shadow-lg disabled:opacity-65"
            >
              <Sparkles className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
              <span>{openingAnim ? 'Desatando cinta dorada...' : DAY_14_TEXT.openGiftButton}</span>
            </button>
          )}
        </div>
      )}

      {/* FINAL DREAM DATE INVITATION + SHOPPING LIST */}
      {dreamProgress.opened && (
        <div className="space-y-6 border-t border-dorado/35 bg-[#FFFDF9] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-2xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-center text-tinta shadow-xl sm:p-8"
          >
            <p className="inline-flex items-center gap-1.5 rounded-full border border-vino/30 bg-[#FFF3F6] px-4 py-1 text-xs font-bold tracking-[0.16em] text-vino uppercase">
              {DAY_14_TEXT.dreamBadge}
            </p>
            <h3 className="font-display mt-3 text-2xl font-bold text-vino sm:text-3xl">
              {DAY_14_TEXT.dreamHeading}
            </h3>

            <div className="font-letter mt-5 space-y-4 text-left text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_14_TEXT.dreamParagraphs.slice(0, visibleDreamCount).map((para, idx) => (
                <motion.p
                  key={idx}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {para}
                </motion.p>
              ))}
            </div>

            {!showListPanel && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSoftTap()
                    setShowListPanel(true)
                  }}
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado px-6 py-2.5 text-xs font-bold tracking-wider text-blanco shadow-md sm:text-sm"
                >
                  <ShoppingBag className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                  <span>{DAY_14_TEXT.listButton}</span>
                </button>
              </div>
            )}
          </motion.article>

          {/* MI LISTA DE COMPRITAS */}
          {showListPanel && (
            <motion.section
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              aria-label="Mi lista de compritas"
              className="mx-auto max-w-3xl rounded-2xl border border-dorado/70 bg-gradient-to-b from-[#FFF9FB] to-[#FAF0E8] p-5 text-left shadow-xl sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/35 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-vino" aria-hidden="true" />
                  <h4 className="font-display text-lg font-semibold text-vino sm:text-xl">
                    Mi lista de compritas 🛍️
                  </h4>
                </div>
                <span className="text-xs font-medium text-tinta-suave">
                  {dreamProgress.shoppingList.length}{' '}
                  {dreamProgress.shoppingList.length === 1 ? 'cosita guardada' : 'cositas guardadas'}
                </span>
              </div>

              <p className="font-letter mt-3 text-base text-vino-dark italic">
                {DAY_14_TEXT.listPrompt}
              </p>

              <form onSubmit={handleAddItem} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  placeholder="Ej: Un vestidito lindo, un perfume, un bolso..."
                  aria-label="Agregar cosita a mi lista"
                  className="min-h-11 flex-1 rounded-xl border border-dorado/75 bg-blanco px-4 py-2 text-sm text-tinta focus:border-vino focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-artisan-wine inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dorado px-5 py-2 text-xs font-bold tracking-wider text-blanco"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Agregar a mi lista</span>
                </button>
              </form>

              {dreamProgress.shoppingList.length > 0 && (
                <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <AnimatePresence initial={false}>
                    {dreamProgress.shoppingList.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-dorado/55 bg-blanco px-3.5 py-2.5 shadow-xs"
                      >
                        {editingId === item.id ? (
                          <div className="flex flex-1 items-center gap-1.5">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              aria-label="Editar elemento de lista"
                              className="min-h-9 flex-1 rounded-lg border border-vino/45 bg-[#FFFDF9] px-2.5 py-1 text-xs text-tinta focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(item.id)}
                              aria-label="Guardar cambios"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-pino text-blanco"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="font-letter flex-1 text-base text-tinta">
                              ♡ {item.text}
                            </span>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(item)}
                                aria-label={`Editar ${item.text}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-dorado/45 text-vino hover:bg-rosa-suave/40"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id)}
                                aria-label={`Eliminar ${item.text}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-rosa text-vino hover:bg-rosa-suave/50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </>
                        )}
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </motion.section>
          )}

          {/* Closing Dedication & Save Dream Date Button */}
          <div className="mx-auto max-w-3xl rounded-2xl border border-[#DFC79F] bg-[#FAF4E8] p-5 text-center shadow-lg sm:p-7">
            <div className="font-letter space-y-3 text-[1.12rem] leading-[1.8] text-vino-dark italic">
              {DAY_14_TEXT.closingDedication.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>

            {!dreamProgress.finaleSaved ? (
              <button
                type="button"
                onClick={handleSaveDreamDate}
                className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-xs font-bold tracking-wider text-[#2A0E17] shadow-lg sm:text-sm"
              >
                <Heart className="h-4 w-4 text-vino" aria-hidden="true" />
                <span>{DAY_14_TEXT.saveButton}</span>
              </button>
            ) : (
              <div className="mt-5 space-y-2">
                <p className="inline-flex items-center gap-1.5 rounded-full border border-[#73AA7F] bg-[#EAF7ED] px-4 py-1.5 text-xs font-bold tracking-[0.16em] text-pino uppercase">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Dream Date guardado ♡</span>
                </p>
              </div>
            )}
          </div>

          {dreamProgress.finaleSaved && (
            <div className="mx-auto max-w-3xl">
              <CelebrationBanner day={14} onReturn={onReturn} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
