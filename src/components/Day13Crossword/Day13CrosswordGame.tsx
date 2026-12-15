import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeftRight, BookOpen, CheckCircle2, Delete, Grid3x3, Heart, RotateCcw, Sparkles } from 'lucide-react'
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildCrosswordCells,
  cellKey,
  CROSSWORD_CLUES,
  CROSSWORD_COLS,
  CROSSWORD_ROWS,
  DAY_13_TEXT,
  getClueCells,
  normalizeCrosswordAnswer,
} from '../../data/day13Crossword'
import type { Day13CrosswordProgress } from '../../hooks/useAdventProgress'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

const Crossword3DScene = lazy(() =>
  import('./Crossword3DScene').then((mod) => ({ default: mod.Crossword3DScene })),
)

const VIRTUAL_KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
]

interface Day13CrosswordGameProps {
  crosswordProgress: Day13CrosswordProgress
  onUpdateCrossword: (patch: Partial<Day13CrosswordProgress>) => void
  onComplete: () => void
  onReturn: () => void
}

export function Day13CrosswordGame({
  crosswordProgress,
  onUpdateCrossword,
  onComplete,
  onReturn,
}: Day13CrosswordGameProps) {
  const prefersReduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const gridContainerRef = useRef<HTMLDivElement>(null)
  const didMountRef = useRef(false)

  const cellMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildCrosswordCells>[number]>()
    buildCrosswordCells().forEach((c) => map.set(c.key, c))
    return map
  }, [])

  const [activeClueId, setActiveClueId] = useState<number>(() => {
    const firstUnsolved = CROSSWORD_CLUES.find((c) => !crosswordProgress.solvedClueIds.includes(c.id))
    return firstUnsolved?.id ?? 1
  })
  const [cursorKey, setCursorKey] = useState<string>(() => {
    const firstClue =
      CROSSWORD_CLUES.find((c) => !crosswordProgress.solvedClueIds.includes(c.id)) ?? CROSSWORD_CLUES[0]
    return cellKey(firstClue.row, firstClue.col)
  })
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [justSolvedId, setJustSolvedId] = useState<number | null>(null)
  const [savedCardClicked, setSavedCardClicked] = useState(false)

  const solvedSet = new Set(crosswordProgress.solvedClueIds)
  const allSolved = solvedSet.size >= CROSSWORD_CLUES.length
  const activeClue = CROSSWORD_CLUES.find((c) => c.id === activeClueId) ?? CROSSWORD_CLUES[0]
  const activeClueCells = useMemo(() => getClueCells(activeClue), [activeClue])
  const activeCursorCell = cellMap.get(cursorKey)
  const hasIntersectionDir = (activeCursorCell?.clueIds.length ?? 0) > 1

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    if (crosswordProgress.finaleOpened) {
      const scroller = rootRef.current?.closest('.dialog-scroll-body')
      if (scroller) scroller.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
    }
  }, [crosswordProgress.finaleOpened, prefersReduced])

  const selectClue = (clueId: number, focusCellKey?: string) => {
    const clue = CROSSWORD_CLUES.find((c) => c.id === clueId)
    if (!clue) return
    setActiveClueId(clueId)
    setFeedback(null)
    if (focusCellKey) {
      setCursorKey(focusCellKey)
      return
    }
    const cells = getClueCells(clue)
    const hasEditableTyped = cells.some(
      (c) => !isCellLockedSolved(c.key) && Boolean(crosswordProgress.gridLetters[c.key]),
    )
    const firstEmptyEditable = hasEditableTyped
      ? cells.find((c) => !isCellLockedSolved(c.key) && !crosswordProgress.gridLetters[c.key])
      : undefined
    setCursorKey((firstEmptyEditable ?? cells[0]).key)
  }

  const isCellLockedSolved = (key: string): boolean => {
    const meta = cellMap.get(key)
    if (!meta) return false
    return meta.clueIds.some((id) => solvedSet.has(id))
  }

  const checkWordAndUpdate = (lettersMap: Record<string, string>, clueId: number, explicitAttempt: boolean) => {
    const clue = CROSSWORD_CLUES.find((c) => c.id === clueId)
    if (!clue) return false

    const cells = getClueCells(clue)
    const typedWord = cells
      .map((c) => {
        const meta = cellMap.get(c.key)
        const lockedByOther = meta?.clueIds.some((id) => id !== clue.id && solvedSet.has(id))
        return lockedByOther ? c.letter : (lettersMap[c.key] ?? '')
      })
      .join('')

    if (typedWord.length < clue.answer.length) {
      if (explicitAttempt) {
        soundEngine.playSoftTap()
        setFeedback({
          type: 'err',
          text: 'Todavía faltan algunas letras en esta palabra. Complétala despacito, mi amor. ♡',
        })
      }
      return false
    }

    if (typedWord === clue.answer) {
      soundEngine.playHeartPop()
      const filledLetters = { ...lettersMap }
      cells.forEach((c) => {
        filledLetters[c.key] = c.letter
      })
      const nextSolved = solvedSet.has(clue.id)
        ? crosswordProgress.solvedClueIds
        : [...crosswordProgress.solvedClueIds, clue.id].sort((a, b) => a - b)

      onUpdateCrossword({
        gridLetters: filledLetters,
        solvedClueIds: nextSolved,
      })
      setJustSolvedId(clue.id)
      setFeedback({
        type: 'ok',
        text: `¡Exacto! "${clue.answer}" encajó perfecto en nuestro crucigrama. ♡`,
      })

      if (nextSolved.length >= CROSSWORD_CLUES.length) {
        soundEngine.playWinSparkle()
        onComplete()
      } else {
        const nextUnsolved = CROSSWORD_CLUES.find((c) => !nextSolved.includes(c.id))
        if (nextUnsolved) {
          window.setTimeout(() => {
            setActiveClueId(nextUnsolved.id)
            setCursorKey(cellKey(nextUnsolved.row, nextUnsolved.col))
          }, 380)
        }
      }
      return true
    }

    if (explicitAttempt) {
      soundEngine.playSoftTap()
      setFeedback({
        type: 'err',
        text: 'Alguna letrica aún no coincide… puedes tocar las casillas y corregirla cuando quieras. ♡',
      })
    }
    return false
  }

  const handleInputLetter = (rawChar: string) => {
    if (allSolved || crosswordProgress.finaleOpened) return
    const char = normalizeCrosswordAnswer(rawChar).slice(0, 1)
    if (!char) return

    const idx = activeClueCells.findIndex((c) => c.key === cursorKey)
    const targetIdx = idx >= 0 ? idx : 0
    const target = activeClueCells[targetIdx]
    if (!target) return

    const nextLetters = { ...crosswordProgress.gridLetters }
    let landedIdx = targetIdx

    if (!isCellLockedSolved(target.key)) {
      nextLetters[target.key] = char
      onUpdateCrossword({ gridLetters: nextLetters })
    } else if (char === target.letter) {
      // User naturally typed the crossing solved letter -> consume & step forward seamlessly
      landedIdx = targetIdx
    } else {
      // User visually skipped the locked crossing letter -> place into next editable cell
      const nextOpenIdx = activeClueCells.findIndex(
        (c, j) => j > targetIdx && !isCellLockedSolved(c.key),
      )
      if (nextOpenIdx >= 0) {
        nextLetters[activeClueCells[nextOpenIdx].key] = char
        onUpdateCrossword({ gridLetters: nextLetters })
        landedIdx = nextOpenIdx
      }
    }
    setFeedback(null)

    const nextIdx = Math.min(activeClueCells.length - 1, landedIdx + 1)
    setCursorKey(activeClueCells[nextIdx].key)

    // Automatically confirm ONLY if every letter of active word now matches answer
    checkWordAndUpdate(nextLetters, activeClue.id, false)
  }

  const handleBackspace = () => {
    if (allSolved || crosswordProgress.finaleOpened) return
    const idx = activeClueCells.findIndex((c) => c.key === cursorKey)
    const curIdx = idx >= 0 ? idx : 0
    const cur = activeClueCells[curIdx]
    const nextLetters = { ...crosswordProgress.gridLetters }

    if (cur && !isCellLockedSolved(cur.key) && nextLetters[cur.key]) {
      delete nextLetters[cur.key]
      onUpdateCrossword({ gridLetters: nextLetters })
      setFeedback(null)
      return
    }

    // Move back to previous editable cell and clear it
    for (let j = curIdx - 1; j >= 0; j--) {
      const prev = activeClueCells[j]
      setCursorKey(prev.key)
      if (!isCellLockedSolved(prev.key)) {
        delete nextLetters[prev.key]
        onUpdateCrossword({ gridLetters: nextLetters })
        setFeedback(null)
        break
      }
    }
  }

  const handleCellClick = (row: number, col: number) => {
    const key = cellKey(row, col)
    const meta = cellMap.get(key)
    if (!meta) return
    soundEngine.playSoftTap()
    setFeedback(null)

    if ((key === cursorKey || solvedSet.has(activeClueId)) && meta.clueIds.length > 1) {
      // Switch to an unsolved crossing clue (or toggle between crossing clues)
      const unsolvedOther = meta.clueIds.find((id) => id !== activeClueId && !solvedSet.has(id))
      const other = unsolvedOther ?? meta.clueIds.find((id) => id !== activeClueId) ?? meta.clueIds[0]
      setActiveClueId(other)
    } else if (!meta.clueIds.includes(activeClueId)) {
      const firstUnsolved = meta.clueIds.find((id) => !solvedSet.has(id))
      setActiveClueId(firstUnsolved ?? meta.clueIds[0])
    }
    setCursorKey(key)
    gridContainerRef.current?.focus({ preventScroll: true })
  }

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (allSolved || crosswordProgress.finaleOpened) return
    if (e.key === 'Enter') {
      e.preventDefault()
      checkWordAndUpdate(crosswordProgress.gridLetters, activeClue.id, true)
      return
    }
    if (e.key === 'Backspace') {
      e.preventDefault()
      handleBackspace()
      return
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const curMeta = cellMap.get(cursorKey)
      if (!curMeta) return
      const dr = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
      const dc = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      const nk = cellKey(curMeta.row + dr, curMeta.col + dc)
      const nextMeta = cellMap.get(nk)
      if (nextMeta) {
        setCursorKey(nk)
        if (!nextMeta.clueIds.includes(activeClueId)) {
          setActiveClueId(nextMeta.clueIds[0])
        }
      }
      return
    }
    if (e.key.length === 1 && /[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]/.test(e.key)) {
      e.preventDefault()
      handleInputLetter(e.key)
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative overflow-hidden rounded-2xl border border-dorado/60 bg-[#221319] text-[#FFF8F0] shadow-xl"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dorado/25 bg-[#1B0E14] px-3.5 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <Grid3x3 className="h-4 w-4 shrink-0 text-dorado" aria-hidden="true" />
          <span className="truncate text-xs font-semibold tracking-wider text-[#F7DC91]">
            <span className="sm:hidden">Crucigrama · Día 13</span>
            <span className="hidden sm:inline">{DAY_13_TEXT.title}</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-dorado/45 bg-[#361B24] px-3 py-1 text-[11px] font-medium text-[#FFE6B8]">
            {solvedSet.size} de {CROSSWORD_CLUES.length} palabras descubiertas
          </span>
          {crosswordProgress.started && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSoftTap()
                setFeedback(null)
                setJustSolvedId(null)
                setSavedCardClicked(false)
                setActiveClueId(1)
                setCursorKey(cellKey(CROSSWORD_CLUES[0].row, CROSSWORD_CLUES[0].col))
                onUpdateCrossword({
                  gridLetters: {},
                  solvedClueIds: [],
                  finaleOpened: false,
                })
              }}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-dorado/45 bg-[#2A151C] px-2.5 py-1 text-[11px] font-medium text-[#FFE6B8] hover:border-dorado"
              aria-label="Reiniciar crucigrama"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          )}
        </div>
      </div>

      {/* 3D Writing Study Viewport */}
      <div
        className={`relative w-full overflow-hidden ${
          !crosswordProgress.started ? 'h-[375px] sm:h-[400px]' : 'h-[240px] sm:h-[300px]'
        }`}
      >
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#221319] text-[#FFF8F0]">
              <p className="font-letter text-lg italic">Preparando tu estudio romántico...</p>
            </div>
          }
        >
          <Crossword3DScene
            started={crosswordProgress.started}
            solvedClueIds={crosswordProgress.solvedClueIds}
            gridLetters={crosswordProgress.gridLetters}
            activeClueId={crosswordProgress.finaleOpened ? null : activeClueId}
            allSolved={allSolved}
            onSelectClue={(id) => {
              soundEngine.playSoftTap()
              selectClue(id)
            }}
          />
        </Suspense>

        {/* Intro Screen */}
        {!crosswordProgress.started && (
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[#180C11]/72 p-3 backdrop-blur-[1.5px] sm:p-4">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="my-auto max-w-lg rounded-2xl border border-dorado/65 bg-[#FAF4E8]/96 px-4 py-4 text-center text-tinta shadow-2xl sm:px-6 sm:py-6"
            >
              <p className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase sm:text-[11px]">
                13 de diciembre · Estudio de palabras
              </p>
              <h2 className="font-display mt-1 text-xl leading-snug font-semibold text-vino sm:mt-1.5 sm:text-3xl">
                {DAY_13_TEXT.title}
              </h2>
              <p className="font-letter mt-1.5 text-[0.96rem] leading-snug text-vino-dark italic sm:mt-2 sm:text-lg">
                “{DAY_13_TEXT.subtitle}”
              </p>
              <p className="mt-2 text-xs leading-relaxed text-tinta-suave sm:mt-3 sm:text-sm">
                {DAY_13_TEXT.introBody}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playOpenGift()
                  onUpdateCrossword({ started: true })
                }}
                className="btn-artisan-wine mt-3.5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dorado/75 px-6 py-2 text-xs font-bold tracking-wider text-blanco shadow-lg sm:mt-5 sm:px-7 sm:py-2.5 sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-[#FFE2A6]" aria-hidden="true" />
                <span>{DAY_13_TEXT.enterButton}</span>
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Real Interactive 2D Crossword Board + Clues */}
      {crosswordProgress.started && !crosswordProgress.finaleOpened && (
        <div className="border-t border-dorado/25 bg-[#241319] px-3 py-4 sm:px-6 sm:py-5">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
            {/* LEFT COLUMN: Real 11x12 Intersecting Grid */}
            <div className="rounded-2xl border border-[#DFC79F]/55 bg-[#FAF4E8] p-3 text-tinta shadow-xl sm:p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold tracking-[0.16em] text-vino uppercase">
                  Crucigrama · Toca una casilla y escribe
                </p>
                {hasIntersectionDir && (
                  <button
                    type="button"
                    onClick={() => {
                      const other = activeCursorCell?.clueIds.find((id) => id !== activeClueId)
                      if (other) setActiveClueId(other)
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dorado/70 bg-blanco px-2.5 py-1 text-[11px] font-semibold text-vino"
                  >
                    <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                    <span>{activeClue.dir === 'H' ? 'Cambiar a Vertical' : 'Cambiar a Horizontal'}</span>
                  </button>
                )}
              </div>

              <div
                ref={gridContainerRef}
                tabIndex={0}
                onKeyDown={handleGridKeyDown}
                role="grid"
                aria-label="Cuadrícula del crucigrama de 8 palabras"
                className="mx-auto grid max-w-[460px] gap-[1.5px] rounded-xl border border-[#D4BC93] bg-[#311A22] p-1.5 outline-none focus:ring-2 focus:ring-dorado sm:gap-1 sm:p-2"
                style={{ gridTemplateColumns: `repeat(${CROSSWORD_COLS}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: CROSSWORD_ROWS * CROSSWORD_COLS }, (_, idx) => {
                  const r = Math.floor(idx / CROSSWORD_COLS)
                  const c = idx % CROSSWORD_COLS
                  const key = cellKey(r, c)
                  const meta = cellMap.get(key)

                  if (!meta) {
                    return (
                      <div
                        key={key}
                        aria-hidden="true"
                        className="aspect-square rounded-[3px] bg-[#221117]"
                      />
                    )
                  }

                  const solved = meta.clueIds.some((id) => solvedSet.has(id))
                  const inActiveClue = meta.clueIds.includes(activeClue.id)
                  const isCursor = cursorKey === key
                  const badge = meta.startClueIds.length > 0 ? meta.startClueIds.join('/') : null
                  const displayLetter = solved ? meta.letter : (crosswordProgress.gridLetters[key] ?? '')

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      aria-label={`Fila ${r + 1} columna ${c + 1}${badge ? `, inicio pista ${badge}` : ''}${displayLetter ? `, letra ${displayLetter}` : ', vacía'}`}
                      className={`relative flex aspect-square cursor-pointer items-center justify-center rounded-[3px] border text-[10px] font-bold uppercase transition-all select-none sm:rounded-[4px] sm:text-sm ${
                        isCursor
                          ? 'z-10 border-vino bg-[#FFE9B8] text-vino ring-2 ring-vino/65'
                          : solved
                            ? 'border-[#6FA87C] bg-[#EAF7ED] text-[#21512C]'
                            : inActiveClue
                              ? 'border-dorado bg-[#FFF5DF] text-vino'
                              : 'border-[#DCC6A1] bg-[#FFFDF9] text-tinta hover:bg-[#FFF6E5]'
                      } ${
                        justSolvedId && meta.clueIds.includes(justSolvedId) ? 'scale-[1.04]' : ''
                      }`}
                    >
                      {badge && (
                        <span className="pointer-events-none absolute top-[1px] left-[2px] text-[7px] leading-none font-bold text-vino/80 sm:text-[8px]">
                          {badge}
                        </span>
                      )}
                      <span className="leading-none">{displayLetter}</span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-2 text-center text-[11px] text-tinta-suave">
                En computadora puedes escribir directo con tu teclado (flechas, borrar y Enter).
              </p>
            </div>

            {/* RIGHT COLUMN: Active Clue + Bible Reference + Virtual Keyboard + All Clues */}
            <div className="space-y-4">
              {/* Active Clue Box */}
              <div className="rounded-2xl border border-[#DFC79F] bg-[#FAF4E8] p-4 text-left text-tinta shadow-xl sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-dorado-dark uppercase">
                    Pista {activeClue.id} · {activeClue.dir === 'H' ? 'Horizontal' : 'Vertical'} (
                    {activeClue.answer.length} letras)
                  </span>
                  {solvedSet.has(activeClue.id) && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-pino">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Completada
                    </span>
                  )}
                </div>

                {/* Special Cantares 4:7 Bible Page Card for HERMOSA */}
                {activeClue.biblicalRef && (
                  <div className="mt-3 rounded-xl border border-dorado/75 bg-gradient-to-b from-[#FFFDF7] to-[#F7ECDA] p-3.5 shadow-xs">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-vino uppercase">
                      <BookOpen className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
                      <span>{activeClue.biblicalRef.citation}</span>
                    </div>
                    <p className="font-letter mt-1 text-base leading-snug text-vino italic">
                      {solvedSet.has(activeClue.id)
                        ? activeClue.biblicalRef.fullVerse
                        : activeClue.biblicalRef.maskedVerse}
                    </p>
                  </div>
                )}

                <p className="font-letter mt-2.5 text-[1.12rem] leading-relaxed text-vino">
                  {activeClue.prompt}
                </p>

                {!allSolved && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={solvedSet.has(activeClue.id)}
                      onClick={() => checkWordAndUpdate(crosswordProgress.gridLetters, activeClue.id, true)}
                      className="btn-artisan-wine min-h-9 cursor-pointer rounded-full border border-dorado px-4 py-1.5 text-xs font-semibold text-blanco disabled:opacity-45"
                    >
                      Comprobar palabra
                    </button>
                  </div>
                )}

                {feedback && (
                  <p
                    className={`mt-2.5 text-xs font-semibold ${
                      feedback.type === 'ok' ? 'text-pino' : 'text-vino'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                {/* Completion Banner inside Clue Card */}
                {allSolved && (
                  <div className="mt-4 space-y-3 border-t border-[#E3CFAF] pt-4 text-center">
                    <p className="font-display text-lg font-semibold text-vino">
                      {DAY_13_TEXT.completedHeading}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playWinSparkle()
                        onUpdateCrossword({ finaleOpened: true })
                      }}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-xs font-bold tracking-wider text-[#2A0E17] shadow-lg sm:text-sm"
                    >
                      <Heart className="h-4 w-4 text-vino" aria-hidden="true" />
                      <span>Leer la carta de tus palabras ❤️</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Integrated Virtual Keyboard (comfortable on mobile, never covers grid or clue) */}
              {!allSolved && (
                <div className="rounded-2xl border border-dorado/40 bg-[#1B0E14] p-2.5 sm:p-3">
                  <div className="space-y-1.5">
                    {VIRTUAL_KEY_ROWS.map((row, rIdx) => (
                      <div key={rIdx} className="flex justify-center gap-1">
                        {row.map((letter) => (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => handleInputLetter(letter)}
                            className="flex h-9 min-w-[27px] flex-1 max-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-dorado/35 bg-[#331A23] text-xs font-bold text-[#FFF6E5] active:bg-vino"
                          >
                            {letter}
                          </button>
                        ))}
                        {rIdx === 2 && (
                          <button
                            type="button"
                            onClick={handleBackspace}
                            aria-label="Borrar letra"
                            className="flex h-9 min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-dorado/50 bg-[#4A2230] px-2 text-xs font-bold text-[#FFE3A8] active:bg-vino"
                          >
                            <Delete className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* All 8 Clues Selector List (shows full clue text directly) */}
              <div className="rounded-2xl border border-dorado/30 bg-[#1B0E14] p-3.5">
                <p className="mb-2.5 text-[10px] font-bold tracking-[0.18em] text-[#E6C78A] uppercase">
                  Todas las pistas ({solvedSet.size}/{CROSSWORD_CLUES.length})
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {CROSSWORD_CLUES.map((clue) => {
                    const solved = solvedSet.has(clue.id)
                    const active = activeClueId === clue.id
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playSoftTap()
                          selectClue(clue.id)
                        }}
                        className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                          active
                            ? 'border-[#FFE0A3] bg-[#5E2235] text-[#FFF8F0] shadow-xs'
                            : solved
                              ? 'border-[#6FA87C]/65 bg-[#1D3225] text-[#DCF5E2]'
                              : 'border-dorado/30 bg-[#2C161F] text-[#F2DFBE] hover:border-dorado'
                        }`}
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                          {solved ? <CheckCircle2 className="h-3.5 w-3.5 text-[#8DD19D]" aria-hidden="true" /> : clue.id}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold tracking-wider uppercase opacity-85">
                            Pista {clue.id} · {clue.dir === 'H' ? 'Horizontal' : 'Vertical'} ({clue.answer.length} letras)
                          </p>
                          <p className="mt-0.5 leading-snug opacity-95">{clue.prompt}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Final Letter & Save */}
      {crosswordProgress.finaleOpened && (
        <div className="border-t border-dorado/30 bg-[#1B0E14] px-4 py-6 sm:px-8 sm:py-8">
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl rounded-xl border border-[#DFC79F] bg-[#FAF4E8] p-6 text-left text-tinta shadow-2xl sm:p-9"
          >
            <div className="border-b border-[#E3CFAF] pb-4 text-center">
              <p className="text-[10px] font-bold tracking-[0.22em] text-dorado-dark uppercase">
                13 de diciembre · Para ti, mi amor
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-semibold text-vino">
                {DAY_13_TEXT.completedHeading}
              </h3>
            </div>

            <div className="font-letter mt-5 space-y-4 text-[1.15rem] leading-[1.82] text-tinta sm:text-[1.22rem]">
              {DAY_13_TEXT.finalLetter.split('\n\n').map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-[#E3CFAF] pt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSoftTap()
                  onUpdateCrossword({ finaleOpened: false })
                }}
                className="min-h-10 cursor-pointer rounded-full border border-dorado/65 bg-blanco px-4 py-2 text-xs font-medium text-vino hover:bg-rosa-suave/30"
              >
                Volver a ver el crucigrama y pistas
              </button>
              {!savedCardClicked ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWinSparkle()
                    setSavedCardClicked(true)
                    onComplete()
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#F0D49A] bg-[linear-gradient(180deg,#F5DC9F_0%,#D3A456_100%)] px-6 py-2.5 text-xs font-bold tracking-wider text-[#2A0E17] shadow-lg sm:text-sm"
                >
                  <Heart className="h-4 w-4 text-vino" aria-hidden="true" />
                  <span>{DAY_13_TEXT.saveButton}</span>
                </button>
              ) : (
                <p className="inline-flex items-center gap-1.5 rounded-full border border-[#73AA7F] bg-[#EAF7ED] px-4 py-1.5 text-xs font-bold tracking-[0.16em] text-pino uppercase">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Palabras guardadas con amor ♡</span>
                </p>
              )}
            </div>
          </motion.article>

          {savedCardClicked && (
            <div className="mx-auto mt-6 max-w-3xl">
              <CelebrationBanner day={13} onReturn={onReturn} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
