export type Day11FSMState =
  | 'INTRO'
  | 'ESCENA_1'
  | 'TRANSICION_1'
  | 'ESCENA_2'
  | 'TRANSICION_2'
  | 'ESCENA_3'
  | 'TRANSICION_3'
  | 'ESCENA_4'
  | 'TRANSICION_4'
  | 'ESCENA_FINAL'
  | 'CARTA_FINAL'
  | 'COMPLETADO'

/**
 * Normalizes Spanish text preserving interior word separation:
 * trims edges, collapses repeated spaces, removes accents, upper-cases.
 * Ensures "TUA ROMA" is NOT accepted for "TU AROMA".
 */
export function normalizeAnswerPreserveSpaces(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
}

export function isPista1Valid(input: string): boolean {
  return normalizeAnswerPreserveSpaces(input) === 'TU AROMA'
}

export function isPista3Valid(input: string): boolean {
  const norm = normalizeAnswerPreserveSpaces(input)
  return norm === 'TUS RECUERDOS' || norm === 'LOS RECUERDOS'
}

export function recoverStableFSMState(rawState?: string, legacySolvedStep = 0, finaleOpened = false): Day11FSMState {
  if (finaleOpened || legacySolvedStep >= 5) return 'COMPLETADO'
  switch (rawState) {
    case 'INTRO':
      return 'INTRO'
    case 'ESCENA_1':
      return 'ESCENA_1'
    case 'TRANSICION_1':
    case 'ESCENA_2':
      return 'ESCENA_2'
    case 'TRANSICION_2':
    case 'ESCENA_3':
      return 'ESCENA_3'
    case 'TRANSICION_3':
    case 'ESCENA_4':
      return 'ESCENA_4'
    case 'TRANSICION_4':
    case 'ESCENA_FINAL':
      return 'ESCENA_FINAL'
    case 'CARTA_FINAL':
      return 'CARTA_FINAL'
    case 'COMPLETADO':
      return 'COMPLETADO'
    default:
      if (legacySolvedStep === 1) return 'ESCENA_2'
      if (legacySolvedStep === 2) return 'ESCENA_3'
      if (legacySolvedStep === 3) return 'ESCENA_4'
      if (legacySolvedStep === 4) return 'ESCENA_FINAL'
      return 'INTRO'
  }
}

export interface HeartStarPoint {
  index: number
  label: string
  pos: [number, number, number]
}

export const HEART_TARGET_STARS: HeartStarPoint[] = [
  { index: 0, label: 'Base del corazón', pos: [0, 1.05, -2.5] },
  { index: 1, label: 'Curva izquierda baja', pos: [-1.05, 1.85, -2.5] },
  { index: 2, label: 'Ala izquierda', pos: [-1.62, 2.75, -2.5] },
  { index: 3, label: 'Cima izquierda', pos: [-0.95, 3.45, -2.5] },
  { index: 4, label: 'Centro superior', pos: [0, 2.95, -2.5] },
  { index: 5, label: 'Cima derecha', pos: [0.95, 3.45, -2.5] },
  { index: 6, label: 'Ala derecha', pos: [1.62, 2.75, -2.5] },
  { index: 7, label: 'Curva derecha baja', pos: [1.05, 1.85, -2.5] },
]

export const DECORATIVE_SKY_STARS: Array<[number, number, number]> = [
  [-2.65, 3.45, -3.1],
  [-2.5, 1.45, -2.9],
  [2.55, 3.35, -3.0],
  [2.45, 1.35, -2.9],
  [-1.8, 3.95, -3.2],
  [1.75, 3.9, -3.2],
  [-0.02, 4.15, -3.3],
]

export const DAY_11_TEXT = {
  title: 'El tesoro que escondí para ti 🗝️',
  subtitle: 'Cinco escenarios mágicos, cuatro pistas guardadas y un cofre esperando por ti.',
  intro: {
    text: `Hoy tengo una pequeña aventura preparada para ti, Gabi.

Hay algo que escondí al final de este camino y quiero que seas tú quien lo encuentre.

Pero para llegar hasta él tendrás que seguir algunas pistas...`,
    button: 'COMENZAR AVENTURA',
  },
  escena1: {
    title: 'Escena 1 — El aroma que se queda conmigo',
    initialText: `Hay cosas que se quedan contigo incluso cuando una persona ya se ha ido.

Y algunas veces, sin darte cuenta, un pequeño detalle puede hacerte sentir que está cerquita.`,
    touchPrompt: 'Toca la prenda colgada en el perchero (o usa el botón discreto) para acercarte.',
    revealText: `Hay algo tuyo que a veces se queda conmigo incluso cuando ya te has ido.

No es una fotografía ni un regalo. Es ese olor tan tuyo que permanece impregnado en mi ropa y que, cuando lo encuentro, inevitablemente me hace pensar en ti.`,
    question: '¿Qué es eso tuyo que puede quedarse conmigo incluso cuando ya no estás cerca?',
    hint: 'No es algo que pueda guardar en una caja, pero a veces permanece en mi ropa.',
    successText: 'Primera pista encontrada. Hay detalles tuyos que siempre se quedan conmigo. ❤️',
    nextButton: 'CONTINUAR AL JARDÍN',
  },
  escena2: {
    title: 'Escena 2 — El jardín secreto',
    introText: `En este jardín hay tres pequeñas cosas que quiero que encuentres.

No están escondidas para hacerte perder el tiempo, sino porque cada una guarda una palabra que tiene un significado especial.`,
    flowers: [
      {
        id: 'ternura',
        word: 'TERNURA',
        locationLabel: 'Junto al sendero y el farol',
        species: 'Campanilla azul de luna',
        dedication: 'Por esas pequeñas maneras tuyas de hacer que alguien se sienta querido.',
      },
      {
        id: 'alegria',
        word: 'ALEGRÍA',
        locationLabel: 'Junto a la fuente iluminada',
        species: 'Tulipán dorado de rocío',
        dedication: 'Por esa forma tan tuya de llenar de momentos bonitos hasta los días más normales.',
      },
      {
        id: 'amor',
        word: 'AMOR',
        locationLabel: 'Cerca del arco luminoso al fondo',
        species: 'Lirio estelar nacarado',
        dedication: 'Porque es lo que quiero seguir construyendo y cuidando contigo.',
      },
    ],
    finalText:
      'Hay muchas cosas bonitas que podría decir de ti, pero estas tres palabras guardan un poquito de lo que veo cuando pienso en ti.',
    nextButton: 'CONTINUAR A LA CAJA DE RECUERDOS',
  },
  escena3: {
    title: 'Escena 3 — La caja de recuerdos',
    introText: `Hay recuerdos que uno puede guardar en fotografías, otros en pequeños objetos y otros simplemente en el corazón.

Pero hay algo que siempre quiero llevar conmigo, incluso cuando no puedo tenerlo entre mis manos.`,
    touchPrompt: 'Toca la caja antigua sobre la mesa central para examinar su cerradura.',
    riddle: 'Hay algo que siempre quiero llevar conmigo, aunque no pueda tenerlo entre mis manos.',
    hint: 'No es un objeto que puedas tocar, pero puedes volver a él cada vez que lo recuerdas.',
    successText: 'Hay recuerdos que no caben en ninguna caja, porque su lugar está en nosotros.',
    nextButton: 'CONTINUAR A NUESTRO CIELO',
  },
  escena4: {
    title: 'Escena 4 — Nuestro cielo',
    introText: `Dicen que hay muchísimas estrellas en el cielo.

Hoy quiero que encuentres una constelación muy especial.`,
    instruction:
      'Toca las 8 estrellas iluminadas del corazón en orden para unir nuestra constelación (también puedes deshacer el último trazo).',
    revealLine: 'Hay muchas estrellas en el cielo, pero mi lugar favorito siempre será a tu lado.',
    signatureTitle: 'G + D',
    signatureSubtitle: 'Una historia entre estrellas.',
    nextButton: 'IR A BUSCAR EL TESORO',
  },
  escena5: {
    title: 'Escena 5 — El cofre final',
    entryText: `Has llegado hasta el final del camino, Gabi.

Todas las pistas que encontraste tienen un lugar aquí. Pero antes de abrir el cofre, quiero que veas algo.`,
    touchPrompt: 'Toca el cofre en el claro (o pulsa el botón) para usar la llave dorada.',
    openButton: 'Abrir el cofre con tu llave 🗝️',
    revelationText: `¿Sabes qué es lo curioso de todo esto, Gabi?

Que te hice recorrer un mapa entero para encontrar un tesoro que nunca estuvo escondido.

Porque si hay algo que considero realmente valioso en mi vida, es haberte encontrado a ti.`,
    toLetterButton: 'Leer la carta del tesoro ♡',
  },
  cartaFinal: {
    heading: 'El verdadero tesoro',
    paragraphs: [
      '¿Sabes qué es lo curioso de todo esto, Gabi? Que te hice recorrer un mapa entero para encontrar un tesoro que nunca estuvo escondido.',
      'Porque si hay algo que considero realmente valioso en mi vida, es haberte encontrado a ti.',
      'A veces los tesoros no son cosas que uno guarda en una caja. Son personas, momentos y sentimientos que llegan a la vida y hacen que todo tenga un significado diferente.',
      'Y tú eres una de esas cosas bonitas que quiero cuidar muchísimo.',
      'Gracias por ser mi aventura favorita. ❤️',
    ],
    continueButton: 'Continuar ♡',
    completedBadge: 'AVENTURA COMPLETADA',
    returnButton: 'VOLVER AL CALENDARIO',
  },
} as const
