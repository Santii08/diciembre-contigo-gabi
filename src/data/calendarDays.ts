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
    title: 'Una receta contigo sabe mejor',
    category: 'Pastelería 3D',
    instructions:
      'Escoge entre S’mores, Tiramisú o Torta de limón en nuestra pastelería 3D, prepáralo paso a paso y comparte una mesa romántica para dos.',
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
    title: 'El espejo que ve lo que yo veo',
    category: 'Tocador mágico',
    instructions:
      'Toca las seis estrellas que rodean el espejo para descubrir todo lo que admiro de ti.',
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
    title: 'El jardín de todas las cosas bonitas que hay en ti',
    category: 'Jardín 3D',
    instructions:
      'Planta y riega las seis semillas luminosas para hacer florecer nuestro jardín.',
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
    title: 'La boutique de los regalos que no se compran',
    category: 'Boutique 3D',
    instructions:
      'Abre cada caja de terciopelo para descubrir los cinco regalos que siempre quiero darte.',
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
    title: 'El cielo de todos tus sueños',
    category: 'Observatorio',
    instructions:
      'Explora el cielo nocturno con el telescopio y enciende las ocho estrellas de deseos.',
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
    title: 'Las páginas de las mil razones por las que te elijo',
    category: 'Libro romántico',
    instructions:
      'Abre el libro y recorre las diez páginas que guardan por qué te elijo todos los días.',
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
    title: 'Los lugares del mundo que sueño descubrir contigo',
    category: 'Atlas de sueños',
    instructions:
      'Recorre el atlas interactivo con diez destinos por el mundo, guarda tus favoritos, colecciona los sellos del pasaporte y descubre mi carta final.',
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
    title: 'Todo lo que despiertas en mi corazón',
    category: 'Corazón de cristal',
    instructions:
      'Enciende las seis luces alrededor del corazón de cristal para iluminarlo por completo.',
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
    title: 'Mi regalo más bonito eres tú',
    category: 'Gran Final',
    instructions:
      'Descubre los ocho adornos del árbol y abre tu último gran regalo de Nochebuena.',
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
