export interface CrosswordClue {
  id: number
  prompt: string
  answer: string
  dir: 'H' | 'V'
  row: number
  col: number
  biblicalRef?: {
    citation: string
    maskedVerse: string
    fullVerse: string
  }
}

export const CROSSWORD_ROWS = 11
export const CROSSWORD_COLS = 14

export function normalizeCrosswordAnswer(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
}

export const DAY_13_TEXT = {
  title: 'Las palabras que te describen ❤️',
  subtitle:
    'Si intentara poner en palabras todo lo bonito que veo en ti, mi amor, me faltaría espacio. Pero hoy quise intentarlo.',
  introBody:
    'Hay tantas cositas que me encantan de ti que no caben en una sola hoja, mi amor. Por eso te armé este crucigrama: cada palabra es algo muy tuyo que admiro de corazón.',
  enterButton: 'DESCUBRIR MIS PALABRAS',
  completedHeading: '¡Descubriste todas las palabras, mi amor! ❤️',
  finalLetter: `Mi amor hermoso, la verdad es que podría hacer mil crucigramas intentando poner en palabras todo lo que me gusta de ti, y ni así me alcanzaría.

A veces me pongo a pensar en cómo eres y me encanta todo: lo linda que eres, lo inteligente que eres, ese corazón tan generoso que tienes, lo dulce que eres conmigo y esa forma tan bonita en la que buscas a Dios y lo pones primero en tu vida.

No quiero que nunca te olvides de lo valiosa que eres, mi amor. Ni en los días buenos ni en esos días pesados en los que te cansas o te cuesta verte tan increíble como yo te veo. Para esos días también quiero estar ahí contigo, abrazarte fuerte y recordártelo.

Me encanta ir conociéndote cada vez más, reírme contigo, escucharte hablar de tus cosas y darme cuenta de que en serio eres una mujer demasiado especial, mi amor.

Le doy muchas gracias a Dios por ponerte en mi camino y dejarme coincidir contigo. Te amo muchísimo, mi amor. ❤️`,
  saveButton: 'GUARDAR ESTAS PALABRAS ❤️',
} as const

/**
 * Validated 11x14 intersecting crossword containing the 8 definitive qualities
 * numbered 1..8 matching the prompt order (each clue owns a unique start cell).
 */
export const CROSSWORD_CLUES: CrosswordClue[] = [
  {
    id: 1,
    answer: 'HERMOSA',
    dir: 'H',
    row: 10,
    col: 5,
    prompt:
      'Así describe Cantares 4:7 a una mujer a quien contempla con admiración: “Toda tú eres ___, amiga mía”.',
    biblicalRef: {
      citation: 'Cantares 4:7',
      maskedVerse: '«Toda tú eres _______, amiga mía, y en ti no hay mancha».',
      fullVerse: '«Toda tú eres hermosa, amiga mía, y en ti no hay mancha».',
    },
  },
  {
    id: 2,
    answer: 'GENEROSA',
    dir: 'H',
    row: 6,
    col: 6,
    prompt:
      'Es la cualidad de quien sabe dar, compartir y ayudar sin esperar recibir algo a cambio.',
  },
  {
    id: 3,
    answer: 'INTELIGENTE',
    dir: 'V',
    row: 0,
    col: 6,
    prompt:
      'Es lo que admiro de tu capacidad para aprender, razonar y comprender el mundo.',
  },
  {
    id: 4,
    answer: 'DULCE',
    dir: 'V',
    row: 0,
    col: 9,
    prompt:
      'Es esa manera tan dulce y delicada que tienes de expresar cariño y hacer sentir especial a alguien.',
  },
  {
    id: 5,
    answer: 'ESPIRITUAL',
    dir: 'V',
    row: 0,
    col: 1,
    prompt:
      'Describe a alguien que cultiva su relación con Dios, confía en Él y procura mantenerlo presente en su vida.',
  },
  {
    id: 6,
    answer: 'RESPETUOSA',
    dir: 'V',
    row: 0,
    col: 4,
    prompt:
      'Es la cualidad de quien trata a los demás con consideración, reconoce sus opiniones y valora sus sentimientos.',
  },
  {
    id: 7,
    answer: 'SINCERA',
    dir: 'H',
    row: 8,
    col: 4,
    prompt:
      'Es la cualidad de quien habla desde la verdad, expresa lo que siente y no necesita aparentar algo que no es.',
  },
  {
    id: 8,
    answer: 'DETERMINADA',
    dir: 'H',
    row: 0,
    col: 0,
    prompt:
      'Es lo que demuestras cuando tienes un sueño, sabes lo que quieres y sigues adelante para conseguirlo.',
  },
]

export interface CrosswordCellMeta {
  key: string
  row: number
  col: number
  letter: string
  clueIds: number[]
  startClueIds: number[]
}

export function cellKey(row: number, col: number): string {
  return `${row},${col}`
}

export function getClueCells(
  clue: CrosswordClue,
): Array<{ row: number; col: number; key: string; letter: string }> {
  const dr = clue.dir === 'V' ? 1 : 0
  const dc = clue.dir === 'H' ? 1 : 0
  return Array.from({ length: clue.answer.length }, (_, i) => {
    const r = clue.row + dr * i
    const c = clue.col + dc * i
    return { row: r, col: c, key: cellKey(r, c), letter: clue.answer[i] }
  })
}

export function buildCrosswordCells(): CrosswordCellMeta[] {
  const map = new Map<string, CrosswordCellMeta>()
  CROSSWORD_CLUES.forEach((clue) => {
    const dr = clue.dir === 'V' ? 1 : 0
    const dc = clue.dir === 'H' ? 1 : 0
    for (let i = 0; i < clue.answer.length; i++) {
      const r = clue.row + dr * i
      const c = clue.col + dc * i
      if (r < 0 || r >= CROSSWORD_ROWS || c < 0 || c >= CROSSWORD_COLS) {
        throw new Error(`Crossword clue ${clue.answer} exceeds grid bounds at (${r}, ${c})`)
      }
      const k = cellKey(r, c)
      const existing = map.get(k)
      if (existing) {
        if (existing.letter !== clue.answer[i]) {
          throw new Error(
            `Crossword intersection mismatch at (${r}, ${c}): ${existing.letter} vs ${clue.answer[i]}`,
          )
        }
        if (!existing.clueIds.includes(clue.id)) existing.clueIds.push(clue.id)
        if (i === 0 && !existing.startClueIds.includes(clue.id)) existing.startClueIds.push(clue.id)
      } else {
        map.set(k, {
          key: k,
          row: r,
          col: c,
          letter: clue.answer[i],
          clueIds: [clue.id],
          startClueIds: i === 0 ? [clue.id] : [],
        })
      }
    }
  })
  return Array.from(map.values())
}
