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
  subtitle: 'Un caminito de pistas hecho para ti, mi amor, hasta llegar a lo que más cuido.',
  intro: {
    text: `Mi amor hermoso, hoy te preparé una pequeña aventura solo para ti.

Escondí algo muy especial al final de este caminito y quiero que seas tú quien lo vaya descubriendo paso a paso.

¿Me acompañas a seguir las pistas, mi amor?`,
    button: 'COMENZAR AVENTURA',
  },
  escena1: {
    title: 'Escena 1 — El aroma que se queda conmigo',
    initialText: `¿Sabes qué me pasa contigo, mi amor? Que incluso cuando ya te vas y me toca despedirme de ti, hay algo tuyo que se queda aquí conmigo.

Y cada vez que lo siento sin esperarlo, es como si volvieras a estar cerquita de mí.`,
    touchPrompt: 'Toca la chaqueta colgada en el perchero (o el botón de aquí abajo), mi amor, para acercarte.',
    revealText: `No importa cuántas horas pasen desde que te abrazo, mi amor… siempre terminas dejando ese olor tan tuyo en mi ropa.

Y no te imaginas la sonrisa boba que se me sale cuando voy a buscar algo y me encuentro de repente con tu perfume ahí, como si me abrazaras otra vez.`,
    question: '¿Qué es eso tan tuyo que siempre se queda en mi ropa cuando te vas, mi amor?',
    hint: 'Son dos palabritas, mi amor: piensa en ese olor tuyo que se queda en mi buzo después de abrazarnos.',
    successText: '¡Eso, mi amor! Ya tienes la primera pista y la llave dorada. Tu olor siempre me deja pensando en ti. ♡',
    nextButton: 'CONTINUAR AL JARDÍN',
  },
  escena2: {
    title: 'Escena 2 — El jardín secreto',
    introText: `En este rinconcito escondí tres flores distintas para ti, mi amor.

Cada una guarda una palabra que pienso cada vez que te miro o que recuerdo por qué me tienes tan enamorado.`,
    flowers: [
      {
        id: 'ternura',
        word: 'TERNURA',
        locationLabel: 'Junto al sendero y el farol',
        species: 'Campanilla azul de luna',
        dedication: 'Por esa forma tan dulce que tienes de consentirme, hablarme bonito y hacerme sentir tan cuidado, mi amor.',
      },
      {
        id: 'alegria',
        word: 'ALEGRÍA',
        locationLabel: 'Junto a la fuente iluminada',
        species: 'Tulipán dorado de rocío',
        dedication: 'Por cómo me cambias el día entero en segundos, mi amor; contigo hasta cualquier plan sencillo se vuelve mi favorito.',
      },
      {
        id: 'amor',
        word: 'AMOR',
        locationLabel: 'Cerca del arco luminoso al fondo',
        species: 'Lirio estelar nacarado',
        dedication: 'Porque contigo aprendí lo bonito que es querer de verdad y cuidar a alguien con todo el corazón, mi amor.',
      },
    ],
    finalText:
      'Podría decirte mil cosas lindas hoy, mi amor, pero estas tres palabras resumen muchísimo de lo que siento por ti.',
    nextButton: 'CONTINUAR A LA CAJA DE RECUERDOS',
  },
  escena3: {
    title: 'Escena 3 — La caja de recuerdos',
    introText: `Hay momentos nuestros que guardo en fotos, mi amor, y otros que me llevo pegados en el corazón adonde vaya.

Pero hay algo tuyo que siempre quiero tener conmigo, incluso los días en los que no te tengo al lado para darte un abrazo.`,
    touchPrompt: 'Toca la cajita tallada sobre la mesa (o el botón de abajo), mi amor, para abrir su secreto.',
    riddle: '¿Qué es eso tan nuestro que siempre quiero llevar conmigo, mi amor, aunque no pueda agarrarlo con las manos?',
    hint: 'Empieza con "TUS..." o "LOS...", mi amor: son todos esos momentos bonitos que hemos vivido y que nunca se me olvidan.',
    successText: 'Exacto, mi amor… nuestros recuerdos nunca cabrían en una caja, porque viven todo el tiempo aquí conmigo.',
    nextButton: 'CONTINUAR A NUESTRO CIELO',
  },
  escena4: {
    title: 'Escena 4 — Nuestro cielo',
    introText: `Aunque haya miles de estrellas allá arriba, mi amor, esta noche quiero que formes conmigo nuestra propia constelación.`,
    instruction:
      'Une en orden del 1 al 8 las estrellas doradas del corazón, mi amor (si te equivocas puedes deshacer el último trazo).',
    revealLine: 'Entre tantas estrellas en el cielo, mi amor, mi lugar favorito en el mundo siempre va a ser a tu lado.',
    signatureTitle: 'G + D',
    signatureSubtitle: 'Tú y yo bajo el mismo cielo, mi amor.',
    nextButton: 'IR A BUSCAR EL TESORO',
  },
  escena5: {
    title: 'Escena 5 — El cofre final',
    entryText: `Llegaste hasta el final, mi amor hermoso.

Todas las pistas que fuiste encontrando te trajeron hasta aquí… pero antes de abrir el cofre, quiero decirte la verdad sobre lo que escondí.`,
    touchPrompt: 'Toca el cofre en el claro (o pulsa el botón), mi amor, para abrirlo con tu llave.',
    openButton: 'Abrir el cofre con tu llave 🗝️',
    revelationText: `¿Sabes qué es lo más bonito de todo esto, mi amor?

Que te puse a buscar pistas por todo este caminito… cuando el tesoro nunca estuvo escondido.

Porque si tengo algo en mi vida que de verdad cuido con el alma, mi amor, eres tú.`,
    toLetterButton: 'Leer la carta del tesoro ♡',
  },
  cartaFinal: {
    heading: 'Mi tesoro eres tú, mi amor',
    paragraphs: [
      '¿Sabes qué es lo más bonito de todo esto, mi amor? Que te hice recorrer un mapa entero buscando un tesoro, cuando en realidad lo tengo frente a mí cada vez que te veo.',
      'Porque desde que llegaste a mi vida entendí que las cosas que más valen la pena no se guardan en ningún cofre. Están en tu sonrisa, en tu voz, en tus abrazos largos y en esa paz tan linda que siento cuando estoy contigo.',
      'Me encantas completa, mi amor: tu forma de mirarme, tus ocurrencias, tus besitos, cómo me haces reír y hasta esos ratitos en los que solo estamos juntos sin hacer nada.',
      'Si pudiera elegir mil veces a quién cuidar, consentir y querer con todo lo que soy, mil veces volvería a escogerte a ti, Gabi.',
      'Gracias por existir y por ser mi tesoro más bonito, mi amor. Te quiero muchísimo. ❤️',
    ],
    continueButton: 'Continuar ♡',
    completedBadge: 'AVENTURA COMPLETADA',
    returnButton: 'VOLVER AL CALENDARIO',
  },
} as const
