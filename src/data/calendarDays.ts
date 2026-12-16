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
    instructions: 'Mueve tu dedo sobre la tarjeta dorada para que puedas rasparlo.',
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
    title: 'Seis corazones, una llave y una carta',
    category: 'Con cariño para ti',
    instructions:
      'Encuentra los seis globos especiales de corazón para descubrir lo que siento por ti.',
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
    title: 'Arma el arbolito y abre tu cartita',
    category: 'Detalle navideño',
    instructions:
      'Armemos juntos nuestro arbolito de Navidad para que lleguen más regaloos ♡',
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
    title: 'Seis canciones, seis razones para pensar en ti',
    category: 'Noche junto al fuego',
    instructions:
      'Ponte cómoda frente a la chimenea y escucha seis canciones elegidas especialmente para ti.',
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
    title: 'Siete velitas, mil deseos y tú',
    category: 'Noche de las Velitas',
    instructions:
      'Una noche especial junto al lago: suelta tu farol al cielo y descubre doce deseos dedicados para ti.',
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
    title: 'Mi deseo de cumpleaños',
    category: '8 de diciembre',
    instructions:
      'Hoy me toca celebrar mi cumpleaños... pasa y mira cuál fue el deseo que pedí este año.',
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
    title: 'Museo de nosotros',
    category: '9 de diciembre',
    instructions:
      'Siete recuerdos nuestros, siete pedacitos de mi corazón y la mujer que hace que todo valga la pena, mi amor.',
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
    title: 'Los lugares donde quiero perderme contigo',
    category: '10 de diciembre',
    instructions:
      'No son solamente lugares que quiero conocer. Son lugares en los que me imagino contigo.',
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
    title: 'El tesoro que escondí para ti',
    category: '11 de diciembre',
    instructions: 'Un caminito de pistas hecho para ti, mi amor, hasta encontrar lo que más cuido.',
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
    title: 'Un universo con tu nombre',
    category: '12 de diciembre',
    instructions:
      'Observatorio 3D con cinco planetas dedicados a ti y una constelación de corazón.',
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
    title: 'Las palabras que te describen',
    category: '13 de diciembre',
    instructions:
      'Un crucigrama romántico con ocho palabras que describen todo lo bonito que admiro de ti.',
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
    title: 'Un regalito para mi niña',
    category: '14 de diciembre',
    instructions:
      'Un regalo 3D travieso que salta por la pantalla hasta dejarse atrapar y revelar una sorpresa.',
    mosaic: {
      colStart: 8,
      colSpan: 3,
      rowStart: 7,
      rowSpan: 2,
      theme: 'crema',
      illustration: 'gift-bow',
    },
  },
  {
    day: 15,
    title: 'Por si algún día necesitas un abrazo mío',
    category: 'Buzón secreto',
    instructions:
      'Un refugio secreto con un buzón antiguo y seis cartitas escritas para acompañarte en cualquier momento.',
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
    title: 'Nuestra pequeña pastelería',
    category: 'Pastelería 3D',
    instructions:
      'Prepara, hornea y decora un postrecito único en nuestra pastelería 3D para descubrir nuestra próxima cita.',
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
  'Gabii no te afaneeees, confía en miii, ¿cuándo te he defraudado?, cuando llegue el diaa sé que te va a encantar lo que tenga preparado para ti... te quiero muchooo ♡',
]

export function getLockedMessageForDay(_day: number): string {
  return LOCKED_DAY_MESSAGES[0]
}
