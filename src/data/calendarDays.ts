export type MosaicColorTheme =
  | 'vino'
  | 'cereza'
  | 'rosa'
  | 'pastel'
  | 'crema'
  | 'marron'
  | 'dorado'
  | 'pino'

export type MosaicIllustration =
  | 'christmas-eve-scene'
  | 'welcome-letter'
  | 'gift-bow'
  | 'hearts'
  | 'wax-envelope'
  | 'hot-cocoa'
  | 'wreath'
  | 'bauble'
  | 'tulip-bouquet'
  | 'candy-canes'
  | 'gingerbread-house'
  | 'stacked-gifts'
  | 'reindeer'
  | 'penguin'
  | 'three-tulips'
  | 'constellation'
  | 'gingerbread-cookie'
  | 'mittens'
  | 'snowman'
  | 'bells'
  | 'santa-hat'
  | 'stocking'
  | 'pine-tree'

export interface MosaicPlacement {
  colStart: number
  colSpan: number
  rowStart: number
  rowSpan: number
  theme: MosaicColorTheme
  illustration: MosaicIllustration
}

export interface CalendarDayMeta {
  day: number
  title: string
  category: string
  instructions: string
  mosaic: MosaicPlacement
}

export const CALENDAR_DAYS: CalendarDayMeta[] = [
  {
    day: 2,
    title: 'Antes de que comience la magia...',
    category: 'Carta de bienvenida',
    instructions:
      '¡Bienvenida a diciembre, Gabi! Abre esta primera carta especial que preparé antes de comenzar los 22 regalitos.',
    mosaic: {
      colStart: 5,
      colSpan: 3,
      rowStart: 5,
      rowSpan: 3,
      theme: 'vino',
      illustration: 'welcome-letter',
    },
  },
  {
    day: 3,
    title: 'Raspa y gana',
    category: 'Primer regalito',
    instructions:
      'Desliza tu dedo o el cursor sobre la lámina dorada para descubrir tu primer premio.',
    mosaic: {
      colStart: 10,
      colSpan: 3,
      rowStart: 1,
      rowSpan: 3,
      theme: 'vino',
      illustration: 'gift-bow',
    },
  },
  {
    day: 4,
    title: 'Explota los corazones',
    category: 'Minijuego y carta',
    instructions:
      'Toca cada uno de los cinco corazones flotantes para revelar un mensaje y abrir tu carta.',
    mosaic: {
      colStart: 6,
      colSpan: 2,
      rowStart: 8,
      rowSpan: 2,
      theme: 'pastel',
      illustration: 'hearts',
    },
  },
  {
    day: 5,
    title: 'Carta secreta',
    category: 'Sobre sellado',
    instructions:
      'Toca el sello de cera dorado para abrir este sobre y leer lo que guardé para ti.',
    mosaic: {
      colStart: 11,
      colSpan: 2,
      rowStart: 7,
      rowSpan: 2,
      theme: 'vino',
      illustration: 'wax-envelope',
    },
  },
  {
    day: 6,
    title: 'Rompecabezas de nuestro recuerdo',
    category: 'Puzzle de 9 piezas',
    instructions:
      'Toca dos piezas para intercambiarlas (o arrastra una sobre otra) hasta armar la imagen completa.',
    mosaic: {
      colStart: 7,
      colSpan: 3,
      rowStart: 3,
      rowSpan: 2,
      theme: 'marron',
      illustration: 'hot-cocoa',
    },
  },
  {
    day: 7,
    title: 'Ruleta de los mimos',
    category: 'Premio especial',
    instructions:
      'Pulsa «Girar ruleta» y deja que el destino elija cómo te voy a consentir.',
    mosaic: {
      colStart: 1,
      colSpan: 3,
      rowStart: 8,
      rowSpan: 2,
      theme: 'marron',
      illustration: 'wreath',
    },
  },
  {
    day: 8,
    title: 'Una canción para ti',
    category: 'Vinilos musicales',
    instructions:
      'Explora los tres discos de vinilo y encuentra cuál guarda la canción que elegí para ti.',
    mosaic: {
      colStart: 3,
      colSpan: 2,
      rowStart: 6,
      rowSpan: 2,
      theme: 'dorado',
      illustration: 'bauble',
    },
  },
  {
    day: 9,
    title: 'Memoria y frase secreta',
    category: 'Juego de parejas',
    instructions:
      'Encuentra las 8 parejas y luego ordena los fragmentos para revelar la frase completa.',
    mosaic: {
      colStart: 5,
      colSpan: 3,
      rowStart: 1,
      rowSpan: 2,
      theme: 'crema',
      illustration: 'tulip-bouquet',
    },
  },
  {
    day: 10,
    title: 'Un mensaje de voz',
    category: 'Audio dedicado',
    instructions:
      'Ponte cómoda, sube un poquito el volumen y pulsa play para escuchar este mensaje.',
    mosaic: {
      colStart: 10,
      colSpan: 3,
      rowStart: 9,
      rowSpan: 2,
      theme: 'rosa',
      illustration: 'candy-canes',
    },
  },
  {
    day: 11,
    title: 'Búsqueda del tesoro',
    category: 'Escape room romántico',
    instructions: 'Resuelve los 4 acertijos consecutivos para abrir el cofre del tesoro.',
    mosaic: {
      colStart: 10,
      colSpan: 3,
      rowStart: 4,
      rowSpan: 3,
      theme: 'crema',
      illustration: 'gingerbread-house',
    },
  },
  {
    day: 12,
    title: 'Tres regalos misteriosos',
    category: 'Elige una caja',
    instructions:
      'Escoge una de las tres cajas misteriosas y descubre el detalle que esconde para ti.',
    mosaic: {
      colStart: 5,
      colSpan: 2,
      rowStart: 3,
      rowSpan: 2,
      theme: 'dorado',
      illustration: 'stacked-gifts',
    },
  },
  {
    day: 13,
    title: 'Crucigrama especial',
    category: 'Palabras bonitas',
    instructions:
      'Completa las casillas del crucigrama usando las pistas. Toca una pista o casilla para escribir.',
    mosaic: {
      colStart: 1,
      colSpan: 3,
      rowStart: 10,
      rowSpan: 3,
      theme: 'rosa',
      illustration: 'reindeer',
    },
  },
  {
    day: 14,
    title: 'Abre cuando me extrañes',
    category: 'Sobre interactivo',
    instructions:
      'Arrastra el sobre hacia el centro iluminado (o mantenlo deslizado) para abrirlo.',
    mosaic: {
      colStart: 8,
      colSpan: 3,
      rowStart: 7,
      rowSpan: 2,
      theme: 'crema',
      illustration: 'penguin',
    },
  },
  {
    day: 15,
    title: 'Jardín de tulipanes',
    category: 'Flores interactivas',
    instructions:
      'Cuida el jardín paso a paso: riega, da luz y haz florecer los tres tulipanes.',
    mosaic: {
      colStart: 8,
      colSpan: 2,
      rowStart: 1,
      rowSpan: 2,
      theme: 'rosa',
      illustration: 'three-tulips',
    },
  },
  {
    day: 16,
    title: 'Conecta nuestras estrellas',
    category: 'Constelación',
    instructions:
      'Une las 5 estrellas del cielo nocturno siguiendo el orden numérico del 1 al 5.',
    mosaic: {
      colStart: 10,
      colSpan: 3,
      rowStart: 11,
      rowSpan: 2,
      theme: 'pino',
      illustration: 'constellation',
    },
  },
  {
    day: 17,
    title: 'Galleta de la fortuna',
    category: 'Dulce sorpresa',
    instructions:
      'Toca la galleta de la fortuna para partirla en dos y leer el papelito que esconde.',
    mosaic: {
      colStart: 3,
      colSpan: 2,
      rowStart: 4,
      rowSpan: 2,
      theme: 'cereza',
      illustration: 'gingerbread-cookie',
    },
  },
  {
    day: 18,
    title: 'Segundo raspa y gana',
    category: 'Cupón dorado',
    instructions:
      'Raspa esta nueva tarjeta dorada con tu dedo o cursor para descubrir tu premio.',
    mosaic: {
      colStart: 4,
      colSpan: 2,
      rowStart: 11,
      rowSpan: 2,
      theme: 'dorado',
      illustration: 'mittens',
    },
  },
  {
    day: 19,
    title: 'Nuestro pequeño fotomatón',
    category: 'Tres Polaroids',
    instructions:
      'Pulsa «Revelar nuestros recuerdos» para capturar e imprimir tus tres fotografías.',
    mosaic: {
      colStart: 1,
      colSpan: 2,
      rowStart: 4,
      rowSpan: 4,
      theme: 'pastel',
      illustration: 'snowman',
    },
  },
  {
    day: 20,
    title: 'Ruleta de preguntas',
    category: 'Nuestra historia',
    instructions:
      'Gira la ruleta, lee la pregunta que te tocó y guarda tu respuesta para compartirla juntos.',
    mosaic: {
      colStart: 8,
      colSpan: 2,
      rowStart: 5,
      rowSpan: 2,
      theme: 'pino',
      illustration: 'bells',
    },
  },
  {
    day: 21,
    title: 'La llave del corazón',
    category: 'Cofre y poema',
    instructions:
      'Prueba las cinco llaves mágicas hasta encontrar la única que abre este cofre.',
    mosaic: {
      colStart: 4,
      colSpan: 2,
      rowStart: 8,
      rowSpan: 3,
      theme: 'crema',
      illustration: 'santa-hat',
    },
  },
  {
    day: 22,
    title: 'Tu pequeña burbuja de Navidad',
    category: 'Globo de nieve',
    instructions:
      'Agita suavemente el globo de nieve pulsando el botón o deslizándolo para despertar la magia.',
    mosaic: {
      colStart: 8,
      colSpan: 2,
      rowStart: 9,
      rowSpan: 4,
      theme: 'cereza',
      illustration: 'stocking',
    },
  },
  {
    day: 23,
    title: 'Si la naturaleza pudiera hablarte',
    category: 'Tres regalos en orden',
    instructions:
      'Abre los tres regalos en orden (estrella, flor y corazón) para leer toda la carta.',
    mosaic: {
      colStart: 6,
      colSpan: 2,
      rowStart: 10,
      rowSpan: 3,
      theme: 'cereza',
      illustration: 'pine-tree',
    },
  },
  {
    day: 24,
    title: 'Gran Final Navideño',
    category: 'La última sorpresa',
    instructions:
      'Disfruta la escena de Nochebuena y abre tu último regalo de este diciembre.',
    mosaic: {
      colStart: 1,
      colSpan: 4,
      rowStart: 1,
      rowSpan: 3,
      theme: 'pino',
      illustration: 'christmas-eve-scene',
    },
  },
]

export const LOCKED_DAY_MESSAGES: string[] = [
  '¡Ehhh, tramposa! Todavía no puedes abrir este regalito. Tendrás que esperar un poquito. ♡',
  '¡Quieta ahí, curiosa! Este detallito aún está envuelto esperando su día en Colombia. ♡',
  'Mmm... casi, pero no. Cada sorpresa tiene su momento perfecto, ten un poquito de paciencia. ♡',
  '¡Nada de hacer trampa, Gabi! Prometo que la espera va a valer muchísimo la pena. ♡',
  'Este sobre todavía tiene el sello fresco. Vuelve a medianoche de su día para abrirlo. ♡',
]

export function getLockedMessageForDay(day: number): string {
  return LOCKED_DAY_MESSAGES[day % LOCKED_DAY_MESSAGES.length]
}
