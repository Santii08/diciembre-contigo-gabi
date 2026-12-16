export type Day16FSMState =
  | 'INTRO'
  | 'FACHADA'
  | 'PASTELERIA'
  | 'INGREDIENTES'
  | 'MEZCLA'
  | 'FORMA'
  | 'HORNO'
  | 'DECORACION'
  | 'PRESENTACION'
  | 'INVITACION'
  | 'COMPLETADO'

export type BakeryIngredientCategory = 'frutas' | 'dulces' | 'bases' | 'decoraciones'

export interface BakeryIngredientOption {
  id: string
  name: string
  emoji: string
  category: BakeryIngredientCategory
  color: string
  accentColor: string
  batterTint: string
}

export type CakeShapeId = 'corazon' | 'redondo' | 'cuadrado'

export type CakeFrostingId = 'crema_blanca' | 'crema_rosa' | 'chocolate_derretido'

export type CakeToppingId =
  | 'fresas'
  | 'arandanos'
  | 'cerezas'
  | 'galletas'
  | 'chispas_chocolate'
  | 'corazones_pequenos'
  | 'perlas_comestibles'
  | 'flores_comestibles'

export interface PlacedCakeTopping {
  id: string
  kind: CakeToppingId
  x: number
  z: number
  rotation: number
  scale: number
}

export const BAKERY_CATEGORY_LABELS: Record<BakeryIngredientCategory, string> = {
  frutas: 'Frutas frescas',
  dulces: 'Dulces y antojos',
  bases: 'Bases y cremas',
  decoraciones: 'Toques y decoraciones',
}

export const DAY16_INGREDIENTS: BakeryIngredientOption[] = [
  // Frutas
  {
    id: 'fresas',
    name: 'Fresas',
    emoji: '🍓',
    category: 'frutas',
    color: '#D6384E',
    accentColor: '#5B9A48',
    batterTint: '#F2B8C2',
  },
  {
    id: 'banano',
    name: 'Banano',
    emoji: '🍌',
    category: 'frutas',
    color: '#F2D06B',
    accentColor: '#C59A38',
    batterTint: '#F6E6B4',
  },
  {
    id: 'arandanos',
    name: 'Arándanos',
    emoji: '🫐',
    category: 'frutas',
    color: '#465896',
    accentColor: '#2B3563',
    batterTint: '#C8C5E2',
  },
  // Dulces
  {
    id: 'chocolate',
    name: 'Chocolate',
    emoji: '🍫',
    category: 'dulces',
    color: '#5A3324',
    accentColor: '#7D4B36',
    batterTint: '#9C6B54',
  },
  {
    id: 'chispas_chocolate',
    name: 'Chispas de chocolate',
    emoji: '🍪',
    category: 'dulces',
    color: '#46261B',
    accentColor: '#704535',
    batterTint: '#BA8B6E',
  },
  {
    id: 'galletas_trituradas',
    name: 'Galletas trituradas',
    emoji: '🥨',
    category: 'dulces',
    color: '#C7925B',
    accentColor: '#8F5E34',
    batterTint: '#E2C39C',
  },
  {
    id: 'arequipe',
    name: 'Arequipe',
    emoji: '🍯',
    category: 'dulces',
    color: '#B56E2C',
    accentColor: '#7E4718',
    batterTint: '#DFB07D',
  },
  // Bases y cremas
  {
    id: 'crema_batida',
    name: 'Crema batida',
    emoji: '🥛',
    category: 'bases',
    color: '#FFF9F0',
    accentColor: '#F3E5D0',
    batterTint: '#FFF5E6',
  },
  {
    id: 'masa_vainilla',
    name: 'Masa de vainilla',
    emoji: '🧁',
    category: 'bases',
    color: '#F5DFB0',
    accentColor: '#D6B16A',
    batterTint: '#F5E1B8',
  },
  {
    id: 'masa_chocolate',
    name: 'Masa de chocolate',
    emoji: '🍰',
    category: 'bases',
    color: '#6B3E2E',
    accentColor: '#48261B',
    batterTint: '#7C4B38',
  },
  {
    id: 'galletas',
    name: 'Galletas',
    emoji: '🧈',
    category: 'bases',
    color: '#D8A66C',
    accentColor: '#A87542',
    batterTint: '#EAC99B',
  },
  // Decoraciones
  {
    id: 'corazones_azucar',
    name: 'Corazones de azúcar',
    emoji: '💗',
    category: 'decoraciones',
    color: '#EA7A96',
    accentColor: '#FFF3F6',
    batterTint: '#F7D2DC',
  },
  {
    id: 'pequenas_perlas',
    name: 'Pequeñas perlas',
    emoji: '🤍',
    category: 'decoraciones',
    color: '#FFFDF9',
    accentColor: '#E5D3B3',
    batterTint: '#FAF2E8',
  },
  {
    id: 'virutas_chocolate',
    name: 'Virutas de chocolate',
    emoji: '✨',
    category: 'decoraciones',
    color: '#522C20',
    accentColor: '#8B5742',
    batterTint: '#BA8B74',
  },
  {
    id: 'cerezas',
    name: 'Cerezas',
    emoji: '🍒',
    category: 'decoraciones',
    color: '#B81D3A',
    accentColor: '#568C44',
    batterTint: '#EDBAC4',
  },
  {
    id: 'flores_comestibles',
    name: 'Flores comestibles',
    emoji: '🌸',
    category: 'decoraciones',
    color: '#F09BB4',
    accentColor: '#F6D67B',
    batterTint: '#F7D8E2',
  },
]

export const DAY16_SHAPES: {
  id: CakeShapeId
  label: string
  subtitle: string
  emoji: string
}[] = [
  { id: 'corazon', label: 'Corazón', subtitle: 'Romántico y tierno', emoji: '💗' },
  { id: 'redondo', label: 'Redondo', subtitle: 'Clásico de pastelería', emoji: '🎂' },
  { id: 'cuadrado', label: 'Cuadrado', subtitle: 'Suave y artesanal', emoji: '🍰' },
]

export const DAY16_FROSTINGS: {
  id: CakeFrostingId
  label: string
  color: string
  swatchBorder: string
}[] = [
  { id: 'crema_blanca', label: 'Crema blanca', color: '#FFFBF3', swatchBorder: '#DFC9AA' },
  { id: 'crema_rosa', label: 'Crema rosa', color: '#F3BBCB', swatchBorder: '#D4859B' },
  { id: 'chocolate_derretido', label: 'Chocolate derretido', color: '#5D3122', swatchBorder: '#3C1D13' },
]

export const DAY16_TOPPINGS: {
  id: CakeToppingId
  label: string
  emoji: string
  color: string
}[] = [
  { id: 'fresas', label: 'Fresas', emoji: '🍓', color: '#D6384E' },
  { id: 'arandanos', label: 'Arándanos', emoji: '🫐', color: '#465896' },
  { id: 'cerezas', label: 'Cerezas', emoji: '🍒', color: '#B81D3A' },
  { id: 'galletas', label: 'Galletas', emoji: '🍪', color: '#C8925C' },
  { id: 'chispas_chocolate', label: 'Chispas de chocolate', emoji: '🍫', color: '#4B2A1E' },
  { id: 'corazones_pequenos', label: 'Corazones pequeños', emoji: '💗', color: '#E87393' },
  { id: 'perlas_comestibles', label: 'Perlas comestibles', emoji: '🤍', color: '#FFF8F0' },
  { id: 'flores_comestibles', label: 'Flores comestibles', emoji: '🌸', color: '#EE9BB4' },
]

export const DAY_16_TEXT = {
  signTitle: 'G + D — Nuestra pequeña pastelería',
  introBanner: 'BIENVENIDA A NUESTRA PEQUEÑA PASTELERÍA 🍰',
  introBody:
    'Hoy quiero invitarte a una cita diferente, mi vida. Esta vez no vamos a salir a ningún restaurante... porque hoy tenemos nuestra propia pastelería. Y la chef principal eres tú. JAJAJA ❤️',
  introQuestion: '¿PREPARADA PARA CREAR ALGO DELICIOSO?',
  introButton: '¡VAMOS A COCINAR! 👩🏻🍳',
  continueRecipeButton: 'CONTINUAR CON MI RECETA ❤️',
  mixHoldButton: 'MANTÉN PRESIONADO PARA MEZCLAR',
  mixCompleteMessage: '¡Esooo, chef! JAJAJA. Creo que tenemos algo bastante delicioso por aquí.',
  mixNextButton: 'SIGUIENTE PASO 🍰',
  bakedMessage: 'Huele bastante bien desde aquí... aunque creo que todavía le falta un poquito de amor.',
  decorateButton: 'VAMOS A DECORARLO ✨',
  finishDecorateButton: '¡ASÍ ME ENCANTA!',
  plaqueTitle: 'CREACIÓN EXCLUSIVA DE GABI ❤️',
  plaqueSubtitle: 'Preparado por la chef más bonita de esta pastelería',
  presentationComment:
    'JAJAJA, mi vida, con razón se ve tan rico, si lo preparó la chef más linda. Aunque te confieso algo: esta receta todavía nos falta hacerla juntos en una cocina de verdad.',
  discoverInviteButton: 'DESCUBRIR MI INVITACIÓN ❤️',
  invitationParagraphs: [
    'Mi amor, hay algo que disfruto demasiado contigo y son esos momentos tan sencillos que terminan siendo mis favoritos, sin tener que hacer nada del otro mundo.',
    'Por eso se me ocurrió hacerte nuestra propia pastelería, porque me acordé de las veces que hemos hecho postres juntos y de lo feliz que me hace compartir hasta lo más simple contigo.',
    'Pero esto no se va a quedar solo en la pantalla, mi vida. Quiero que hagamos una tarde así de verdad, nos pongamos a preparar algo rico, nos ensuciemos las manos, nos riamos si algo sale mal jajaja y al final nos sentemos abrazados a comernos lo que hicimos.',
    'La verdad es que contigo cualquier plan me parece perfecto, porque con solo tenerte cerca ya me haces el día.',
    'Te amo muchísimo, mi amor. ❤️',
  ],
  nextDateTitle: 'NUESTRA PRÓXIMA CITA: UNA TARDE DE POSTRECITOS JUNTOS 🍓',
  saveRecipeButton: 'GUARDAR NUESTRA RECETA ❤️',
} as const
