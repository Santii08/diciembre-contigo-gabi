export type CardMotif = 'box' | 'envelope' | 'heart' | 'star' | 'flower' | 'bell'

export interface CalendarDayMeta {
  day: number
  title: string
  category: string
  motif: CardMotif
  accentVariant: 'vino' | 'rosa' | 'dorado' | 'crema'
  instructions: string
}

export const CALENDAR_DAYS: CalendarDayMeta[] = [
  {
    day: 3,
    title: 'Raspa y gana',
    category: 'Primer regalito',
    motif: 'box',
    accentVariant: 'dorado',
    instructions: 'Desliza tu dedo o el cursor sobre la lámina dorada para descubrir tu primer premio.',
  },
  {
    day: 4,
    title: 'Explota los corazones',
    category: 'Minijuego y carta',
    motif: 'heart',
    accentVariant: 'vino',
    instructions: 'Toca cada uno de los cinco corazones flotantes para revelar un mensaje y abrir tu carta.',
  },
  {
    day: 5,
    title: 'Carta secreta',
    category: 'Sobre sellado',
    motif: 'envelope',
    accentVariant: 'rosa',
    instructions: 'Toca el sello de cera dorado para abrir este sobre y leer lo que guardé para ti.',
  },
  {
    day: 6,
    title: 'Rompecabezas de nuestro recuerdo',
    category: 'Puzzle de 9 piezas',
    motif: 'star',
    accentVariant: 'crema',
    instructions: 'Toca dos piezas para intercambiarlas (o arrastra una sobre otra) hasta armar la imagen completa.',
  },
  {
    day: 7,
    title: 'Ruleta de los mimos',
    category: 'Premio especial',
    motif: 'bell',
    accentVariant: 'vino',
    instructions: 'Pulsa «Girar ruleta» y deja que el destino elija cómo te voy a consentir.',
  },
  {
    day: 8,
    title: 'Una canción para ti',
    category: 'Vinilos musicales',
    motif: 'star',
    accentVariant: 'dorado',
    instructions: 'Explora los tres discos de vinilo y encuentra cuál guarda la canción que elegí para ti.',
  },
  {
    day: 9,
    title: 'Memoria y frase secreta',
    category: 'Juego de parejas',
    motif: 'flower',
    accentVariant: 'rosa',
    instructions: 'Encuentra las 8 parejas y luego ordena los fragmentos para revelar la frase completa.',
  },
  {
    day: 10,
    title: 'Un mensaje de voz',
    category: 'Audio dedicado',
    motif: 'envelope',
    accentVariant: 'vino',
    instructions: 'Ponte cómoda, sube un poquito el volumen y pulsa play para escuchar este mensaje.',
  },
  {
    day: 11,
    title: 'Búsqueda del tesoro',
    category: 'Escape room romántico',
    motif: 'box',
    accentVariant: 'dorado',
    instructions: 'Resuelve los 4 acertijos consecutivos para abrir el cofre del tesoro.',
  },
  {
    day: 12,
    title: 'Tres regalos misteriosos',
    category: 'Elige una caja',
    motif: 'box',
    accentVariant: 'rosa',
    instructions: 'Escoge una de las tres cajas misteriosas y descubre el detalle que esconde para ti.',
  },
  {
    day: 13,
    title: 'Crucigrama especial',
    category: 'Palabras bonitas',
    motif: 'star',
    accentVariant: 'crema',
    instructions: 'Completa las casillas del crucigrama usando las pistas. Toca una pista o casilla para escribir.',
  },
  {
    day: 14,
    title: 'Abre cuando me extrañes',
    category: 'Sobre interactivo',
    motif: 'envelope',
    accentVariant: 'vino',
    instructions: 'Arrastra el sobre hacia el centro iluminado (o mantenlo deslizado) para abrirlo.',
  },
  {
    day: 15,
    title: 'Jardín de tulipanes',
    category: 'Flores interactivas',
    motif: 'flower',
    accentVariant: 'rosa',
    instructions: 'Cuida el jardín paso a paso: riega, da luz y haz florecer los tres tulipanes.',
  },
  {
    day: 16,
    title: 'Conecta nuestras estrellas',
    category: 'Constelación',
    motif: 'star',
    accentVariant: 'vino',
    instructions: 'Une las 5 estrellas del cielo nocturno siguiendo el orden numérico del 1 al 5.',
  },
  {
    day: 17,
    title: 'Galleta de la fortuna',
    category: 'Dulce sorpresa',
    motif: 'bell',
    accentVariant: 'dorado',
    instructions: 'Toca la galleta de la fortuna para partirla en dos y leer el papelito que esconde.',
  },
  {
    day: 18,
    title: 'Segundo raspa y gana',
    category: 'Cupón dorado',
    motif: 'box',
    accentVariant: 'vino',
    instructions: 'Raspa esta nueva tarjeta dorada con tu dedo o cursor para descubrir tu premio.',
  },
  {
    day: 19,
    title: 'Nuestro pequeño fotomatón',
    category: 'Tres Polaroids',
    motif: 'flower',
    accentVariant: 'crema',
    instructions: 'Pulsa «Revelar nuestros recuerdos» para capturar e imprimir tus tres fotografías.',
  },
  {
    day: 20,
    title: 'Ruleta de preguntas',
    category: 'Nuestra historia',
    motif: 'heart',
    accentVariant: 'rosa',
    instructions: 'Gira la ruleta, lee la pregunta que te tocó y guarda tu respuesta para compartirla juntos.',
  },
  {
    day: 21,
    title: 'La llave del corazón',
    category: 'Cofre y poema',
    motif: 'heart',
    accentVariant: 'dorado',
    instructions: 'Prueba las cinco llaves mágicas hasta encontrar la única que abre este cofre.',
  },
  {
    day: 22,
    title: 'Tu pequeña burbuja de Navidad',
    category: 'Globo de nieve',
    motif: 'bell',
    accentVariant: 'crema',
    instructions: 'Agita suavemente el globo de nieve pulsando el botón o deslizándolo para despertar la magia.',
  },
  {
    day: 23,
    title: 'Si la naturaleza pudiera hablarte',
    category: 'Tres regalos en orden',
    motif: 'flower',
    accentVariant: 'vino',
    instructions: 'Abre los tres regalos en orden (estrella, flor y corazón) para leer toda la carta.',
  },
  {
    day: 24,
    title: 'Gran Final Navideño',
    category: 'La última sorpresa',
    motif: 'box',
    accentVariant: 'dorado',
    instructions: 'Disfruta la escena de Nochebuena y abre tu último regalo de este diciembre.',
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
