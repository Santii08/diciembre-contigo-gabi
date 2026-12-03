import { motion } from 'framer-motion'
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { DAY_13_CONTENT } from '../../data/messages'
import { soundEngine } from '../../utils/sound'
import { CelebrationBanner } from '../CelebrationBanner/CelebrationBanner'

interface CrosswordGameProps {
  alreadyCompleted: boolean
  onComplete: () => void
  onReturn: () => void
}

interface WordDef {
  number: number
  direction: 'H' | 'V'
  row: number
  col: number
  answer: string
  clue: string
}

const GRID_ROWS = 13
const GRID_COLS = 12

const WORDS: WordDef[] = [
  {
    number: 1,
    direction: 'H',
    row: 10,
    col: 1,
    answer: 'TULIPAN',
    clue: '¿Cuál es una de las flores que más te gustan?',
  },
  {
    number: 2,
    direction: 'V',
    row: 0,
    col: 5,
    answer: 'LUNA',
    clue: '¿Qué aparece en el cielo cuando llega la noche y se hace visible?',
  },
  {
    number: 3,
    direction: 'H',
    row: 0,
    col: 4,
    answer: 'ALEGRIA',
    clue: '¿Qué palabra utilizamos para describir algo que nos hace reír?',
  },
  {
    number: 4,
    direction: 'V',
    row: 7,
    col: 6,
    answer: 'ABRAZO',
    clue: '¿Qué nos damos cuando queremos demostrar afecto?',
  },
  {
    number: 5,
    direction: 'V',
    row: 2,
    col: 3,
    answer: 'CUIDAR',
    clue: '¿Qué palabra describe algo que hacemos cuando queremos a alguien?',
  },
  {
    number: 6,
    direction: 'H',
    row: 7,
    col: 0,
    answer: 'SONRISA',
    clue: '¿Qué puede iluminar hasta el día más gris?',
  },
  {
    number: 7,
    direction: 'H',
    row: 12,
    col: 5,
    answer: 'COLORES',
    clue: '¿Qué se encuentra al final de un arcoíris?',
  },
  {
    number: 8,
    direction: 'H',
    row: 2,
    col: 3,
    answer: 'CONEXION',
    clue: '¿Qué nace cuando dos personas empiezan a conocerse?',
  },
]

function cellKey(r: number, c: number): string {
  return `${r}-${c}`
}

function normalizeChar(ch: string): string {
  return ch
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z]/g, '')
    .slice(-1)
}

export function CrosswordGame({
  alreadyCompleted,
  onComplete,
  onReturn,
}: CrosswordGameProps) {
  const cellMeta = useMemo(() => {
    const map = new Map<string, { expected: string; numbers: number[]; words: WordDef[] }>()
    for (const w of WORDS) {
      for (let i = 0; i < w.answer.length; i++) {
        const r = w.direction === 'H' ? w.row : w.row + i
        const c = w.direction === 'H' ? w.col + i : w.col
        const key = cellKey(r, c)
        const existing = map.get(key)
        if (existing) {
          if (i === 0) existing.numbers.push(w.number)
          existing.words.push(w)
        } else {
          map.set(key, {
            expected: w.answer[i],
            numbers: i === 0 ? [w.number] : [],
            words: [w],
          })
        }
      }
    }
    return map
  }, [])

  const [values, setValues] = useState<Record<string, string>>(() => {
    if (!alreadyCompleted) return {}
    const solvedMap: Record<string, string> = {}
    cellMeta.forEach((meta, key) => {
      solvedMap[key] = meta.expected
    })
    return solvedMap
  })
  const [activeWordNum, setActiveWordNum] = useState<number>(3)
  const [solved, setSolved] = useState(alreadyCompleted)
  const [feedback, setFeedback] = useState<string | null>(null)
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const activeWord = WORDS.find((w) => w.number === activeWordNum) ?? WORDS[0]

  const isCellInActiveWord = (r: number, c: number) => {
    const meta = cellMeta.get(cellKey(r, c))
    return meta?.words.some((w) => w.number === activeWordNum) ?? false
  }

  const checkSolved = (nextValues: Record<string, string>) => {
    for (const [key, meta] of cellMeta.entries()) {
      if ((nextValues[key] ?? '') !== meta.expected) return false
    }
    return true
  }

  const focusCell = (r: number, c: number) => {
    const el = inputRefs.current[cellKey(r, c)]
    el?.focus()
  }

  const handleCellChange = (r: number, c: number, raw: string) => {
    if (solved) return
    const char = normalizeChar(raw)
    const key = cellKey(r, c)
    const next = { ...values, [key]: char }
    setValues(next)
    setFeedback(null)

    if (char) {
      soundEngine.playSoftTap()
      // Move focus to next cell in activeWord if possible
      const dr = activeWord.direction === 'V' ? 1 : 0
      const dc = activeWord.direction === 'H' ? 1 : 0
      const nr = r + dr
      const nc = c + dc
      if (cellMeta.has(cellKey(nr, nc))) {
        focusCell(nr, nc)
      }
    }

    if (checkSolved(next)) {
      setSolved(true)
      soundEngine.playWinSparkle()
      onComplete()
    }
  }

  const handleKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !values[cellKey(r, c)]) {
      const dr = activeWord.direction === 'V' ? -1 : 0
      const dc = activeWord.direction === 'H' ? -1 : 0
      const pr = r + dr
      const pc = c + dc
      if (cellMeta.has(cellKey(pr, pc))) {
        focusCell(pr, pc)
      }
    }
  }

  const handleVerifyButton = () => {
    if (checkSolved(values)) {
      setSolved(true)
      setFeedback(null)
      soundEngine.playWinSparkle()
      onComplete()
    } else {
      let missing = 0
      let wrong = 0
      for (const [key, meta] of cellMeta.entries()) {
        const v = values[key] ?? ''
        if (!v) missing++
        else if (v !== meta.expected) wrong++
      }
      soundEngine.playLockedBump()
      setFeedback(
        wrong > 0
          ? `Tienes ${wrong} letra(s) por corregir y ${missing} casilla(s) vacía(s). ¡Tú puedes! ♡`
          : `Aún te faltan ${missing} casilla(s) por llenar. ♡`,
      )
    }
  }

  const handleSelectClue = (w: WordDef) => {
    setActiveWordNum(w.number)
    // Focus first empty cell in word or start of word
    for (let i = 0; i < w.answer.length; i++) {
      const r = w.direction === 'H' ? w.row : w.row + i
      const c = w.direction === 'H' ? w.col + i : w.col
      if (!values[cellKey(r, c)]) {
        focusCell(r, c)
        return
      }
    }
    focusCell(w.row, w.col)
  }

  const handleReset = () => {
    setValues({})
    setSolved(false)
    setFeedback(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-vino">
          Pista activa (#{activeWord.number} {activeWord.direction === 'H' ? 'Horizontal' : 'Vertical'}):{' '}
          <span className="font-normal text-tinta">{activeWord.clue}</span>
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-vino underline"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Limpiar</span>
        </button>
      </div>

      {/* Crossword Grid */}
      <div className="overflow-x-auto pb-2">
        <div
          className="mx-auto grid w-fit gap-1 rounded-2xl border border-dorado/40 bg-rosa-suave/30 p-2.5"
          style={{
            gridTemplateColumns: `repeat(${GRID_COLS}, minmax(24px, 32px))`,
          }}
        >
          {Array.from({ length: GRID_ROWS }).map((_, r) =>
            Array.from({ length: GRID_COLS }).map((__, c) => {
              const key = cellKey(r, c)
              const meta = cellMeta.get(key)
              if (!meta) {
                return <div key={key} className="aspect-square" aria-hidden="true" />
              }
              const val = values[key] ?? ''
              const isInWord = isCellInActiveWord(r, c)
              const isCorrect = solved || (val !== '' && val === meta.expected)

              return (
                <div key={key} className="relative aspect-square">
                  {meta.numbers.length > 0 && (
                    <span className="pointer-events-none absolute top-0.5 left-0.5 z-10 text-[9px] leading-none font-bold text-vino">
                      {meta.numbers.join('/')}
                    </span>
                  )}
                  <input
                    ref={(el) => {
                      inputRefs.current[key] = el
                    }}
                    type="text"
                    inputMode="text"
                    maxLength={2}
                    value={val}
                    readOnly={solved}
                    aria-label={`Fila ${r + 1}, columna ${c + 1}${
                      meta.numbers.length ? `, inicio palabra ${meta.numbers.join(' y ')}` : ''
                    }`}
                    onFocus={() => {
                      if (!meta.words.some((w) => w.number === activeWordNum)) {
                        setActiveWordNum(meta.words[0].number)
                      }
                    }}
                    onChange={(e) => handleCellChange(r, c, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(r, c, e)}
                    className={`h-full w-full rounded-md border text-center text-sm font-bold uppercase transition-colors ${
                      solved
                        ? 'border-dorado bg-rosa-suave/60 text-vino'
                        : isInWord
                          ? 'border-vino bg-blanco text-tinta ring-1 ring-vino/30'
                          : isCorrect
                            ? 'border-dorado/70 bg-crema text-vino'
                            : 'border-rosa bg-blanco text-tinta'
                    }`}
                  />
                </div>
              )
            }),
          )}
        </div>
      </div>

      {/* Verify Button */}
      {!solved && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleVerifyButton}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-vino px-5 py-2 text-xs font-semibold text-blanco hover:bg-vino-dark"
          >
            <CheckCircle2 className="h-4 w-4 text-dorado-light" aria-hidden="true" />
            <span>Comprobar crucigrama</span>
          </button>
          {feedback && <p className="text-xs font-medium text-vino">{feedback}</p>}
        </div>
      )}

      {/* Clues List */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {WORDS.map((w) => (
          <button
            key={w.number}
            type="button"
            onClick={() => handleSelectClue(w)}
            className={`cursor-pointer rounded-xl border p-3 text-left text-xs transition-colors ${
              activeWordNum === w.number
                ? 'border-vino bg-rosa-suave/50 text-tinta'
                : 'border-rosa/60 bg-blanco text-tinta-suave hover:bg-crema'
            }`}
          >
            <span className="font-bold text-vino">
              {w.number}. ({w.direction === 'H' ? 'Horizontal' : 'Vertical'} · {w.answer.length}{' '}
              letras):
            </span>{' '}
            {w.clue}
          </button>
        ))}
      </div>

      {solved && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 text-center"
        >
          <div className="paper-card rounded-2xl border-2 border-dorado p-5">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-dorado-dark" aria-hidden="true" />
            <p className="font-letter text-xl leading-relaxed text-vino italic">
              “{DAY_13_CONTENT.finalMessage}”
            </p>
          </div>
          <CelebrationBanner day={13} onReturn={onReturn} />
        </motion.div>
      )}
    </div>
  )
}
