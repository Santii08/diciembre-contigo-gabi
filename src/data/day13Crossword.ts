export interface CrosswordClue {
  id: number
  prompt: string
  answer: string
  dir: 'H' | 'V'
  row: number
  col: number
}

export const CROSSWORD_ROWS = 14
export const CROSSWORD_COLS = 12

export function normalizeCrosswordAnswer(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
}

export const DAY_13_TEXT = {
  title: 'Si supieras cuánto me fijo en ti… ❤️',
  intro: `Dicen que para conocer a alguien hay que prestar atención a las pequeñas cosas.

Así que hoy preparé un juego con algunas de ellas…

A ver cuántas logras descubrir, Gabi. ❤️`,
  enterButton: 'Empezar el crucigrama ❤️',
  completionDedication: `¿Ves, Gabi? No eran palabras escogidas al azar.

Cada una guarda algo que recuerdo de ti, algo que me encanta de ti o algo que sueño seguir viviendo contigo.

Y si algún día me preguntaran cuánto te conozco, espero que la respuesta no esté solamente en lo que sé decirte, sino en todas esas pequeñas cosas que nunca dejo de notar.`,
  finalLetter: `Mi Gabi, me gusta aprenderme tus pequeños detalles, descubrir qué te hace sonreír, qué cosas te emocionan y todas esas cositas que te hacen ser tú.

Porque quererte también es eso: prestar atención, conocerte cada día un poquito más y seguir encontrando razones para elegirte.

Y espero que nunca se me acaben las ganas de descubrirte.

Te quiero muchísimo. ❤️`,
} as const

export const CROSSWORD_CLUES: CrosswordClue[] = [
  {
    id: 1,
    prompt: '¿Cuál es tu flor favorita, esa que me hizo querer regalarte un jardín entero?',
    answer: 'TULIPANES',
    dir: 'V',
    row: 1,
    col: 2,
  },
  {
    id: 2,
    prompt: '¿Qué artista nos regaló un recuerdo especial en aquel concierto?',
    answer: 'OMARCOURTZ',
    dir: 'V',
    row: 0,
    col: 0,
  },
  {
    id: 3,
    prompt: '¿Qué detalle tuyo se queda conmigo incluso cuando ya no estás cerca?',
    answer: 'TUAROMA',
    dir: 'V',
    row: 4,
    col: 5,
  },
  {
    id: 4,
    prompt: '¿Qué parte de tu rostro podría mirar durante horas?',
    answer: 'TUSOJOS',
    dir: 'V',
    row: 7,
    col: 7,
  },
  {
    id: 5,
    prompt: '¿Qué es lo que más me gusta provocar en ti?',
    answer: 'SONRISAS',
    dir: 'V',
    row: 3,
    col: 11,
  },
  {
    id: 6,
    prompt: '¿Qué palabra describe eso que quiero construir contigo?',
    answer: 'FUTURO',
    dir: 'V',
    row: 6,
    col: 9,
  },
  {
    id: 7,
    prompt: '¿Qué es lo que siempre quiero encontrar cuando te miro?',
    answer: 'TUSONRISA',
    dir: 'H',
    row: 1,
    col: 2,
  },
  {
    id: 8,
    prompt: '¿Qué me gustaría que nunca nos faltara, sin importar dónde estemos?',
    answer: 'TIEMPOJUNTOS',
    dir: 'H',
    row: 8,
    col: 0,
  },
]

export interface CrosswordCellMeta {
  row: number
  col: number
  letter: string
  clueIds: number[]
  startClueIds: number[]
}

export function buildCrosswordCells(): CrosswordCellMeta[] {
  const map = new Map<string, CrosswordCellMeta>()
  CROSSWORD_CLUES.forEach((clue) => {
    const dr = clue.dir === 'V' ? 1 : 0
    const dc = clue.dir === 'H' ? 1 : 0
    for (let i = 0; i < clue.answer.length; i++) {
      const r = clue.row + dr * i
      const c = clue.col + dc * i
      const k = `${r},${c}`
      const existing = map.get(k)
      if (existing) {
        if (!existing.clueIds.includes(clue.id)) existing.clueIds.push(clue.id)
        if (i === 0 && !existing.startClueIds.includes(clue.id)) existing.startClueIds.push(clue.id)
      } else {
        map.set(k, {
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
