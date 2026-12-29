export type Day16DessertId = 'smores' | 'tiramisu' | 'torta_limon'

export type Day16FSMState =
  | 'INTRO_FACHADA'
  | 'ENTRADA_PASTELERIA'
  | 'SELECCION_POSTRE'
  | 'RECETA_SMORES'
  | 'RECETA_TIRAMISU'
  | 'RECETA_TORTA_LIMON'
  | 'PRESENTACION_POSTRE'
  | 'TRANSICION_MESA'
  | 'CARTA_FINAL'
  | 'INVITACION'
  | 'RECETARIO'
  | 'COMPLETADO'

export type SmoresSubStage = 'A1_INGREDIENTES' | 'A2_TOSTAR' | 'A3_MONTAR'

export type TiramisuSubStage =
  | 'B1_CREMA'
  | 'B2_BIZCOCHOS'
  | 'B3_CAPAS'
  | 'B4_CACAO'

export type LemonCakeSubStage =
  | 'C1_MASA'
  | 'C2_MOLDE'
  | 'C3_HORNEAR'
  | 'C4_COBERTURA'
  | 'C5_DECORAR'

export type LemonDecorKind =
  | 'rodaja_limon'
  | 'ralladura_decor'
  | 'pico_crema'
  | 'detalle_delicado'

export interface PlacedLemonDecor {
  id: string
  kind: LemonDecorKind
  x: number
  z: number
  rotation: number
}

export interface Day16RecipeIngredientDef {
  id: string
  name: string
  color: string
  accent: string
  targetHint: string
}

export interface Day16DessertOption {
  id: Day16DessertId
  name: string
  shortLabel: string
  description: string
  accentColor: string
  secondaryColor: string
}

export interface Day16SavedRecipe {
  id: string
  dessertId: Day16DessertId
  dessertName: string
  ingredients: string[]
  processSummary: string
  decorationsSummary: string
  toastLevel?: number
  cocoaCoverage?: number
  lemonDecor?: PlacedLemonDecor[]
  savedAt: string
}

export const DAY16_DESSERTS: Day16DessertOption[] = [
  {
    id: 'smores',
    name: "S'mores",
    shortLabel: "S'MORES",
    description: 'Un poquito de chocolate, malvaviscos y mucha dulzura',
    accentColor: '#6B3B2A',
    secondaryColor: '#F3D29D',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisú',
    shortLabel: 'TIRAMISÚ',
    description: 'Capitas de crema, café y algo delicioso para compartir',
    accentColor: '#563123',
    secondaryColor: '#F7E7D4',
  },
  {
    id: 'torta_limon',
    name: 'Torta de limón',
    shortLabel: 'TORTA DE LIMÓN',
    description: 'Un poquito de frescura y mucha dulzura',
    accentColor: '#E8D275',
    secondaryColor: '#FAF3CD',
  },
]

export const SMORES_INGREDIENTS: Day16RecipeIngredientDef[] = [
  {
    id: 'galleta',
    name: 'Galleta dorada',
    color: '#D59F62',
    accent: '#A9733C',
    targetHint: 'Bandeja',
  },
  {
    id: 'chocolate',
    name: 'Chocolate oscuro',
    color: '#593022',
    accent: '#3B1D13',
    targetHint: 'Sobre la galleta',
  },
  {
    id: 'malvavisco',
    name: 'Malvavisco suave',
    color: '#FFF9F2',
    accent: '#F1DFD6',
    targetHint: 'Zona de calentamiento',
  },
]

export const TIRAMISU_CREAM_INGREDIENTS: Day16RecipeIngredientDef[] = [
  {
    id: 'mascarpone',
    name: 'Mascarpone',
    color: '#FFF8EA',
    accent: '#EBD9BA',
    targetHint: 'Recipiente de mezcla',
  },
  {
    id: 'crema',
    name: 'Crema batida',
    color: '#FFFDF8',
    accent: '#F3E3D2',
    targetHint: 'Recipiente de mezcla',
  },
  {
    id: 'azucar',
    name: 'Azúcar suave',
    color: '#F7F1EB',
    accent: '#DFCDBA',
    targetHint: 'Recipiente de mezcla',
  },
]

export const LEMON_BATTER_INGREDIENTS: Day16RecipeIngredientDef[] = [
  { id: 'harina', name: 'Harina tamizada', color: '#FAF2E4', accent: '#DFCBB2', targetHint: 'Recipiente' },
  { id: 'huevos', name: 'Huevos frescos', color: '#F3BA52', accent: '#FFF4DF', targetHint: 'Recipiente' },
  { id: 'azucar', name: 'Azúcar', color: '#FFFDF9', accent: '#EADACB', targetHint: 'Recipiente' },
  { id: 'mantequilla', name: 'Mantequilla', color: '#F4D87E', accent: '#DFBB54', targetHint: 'Recipiente' },
  { id: 'leche', name: 'Leche tibia', color: '#FFFBF3', accent: '#E4D8C7', targetHint: 'Recipiente' },
  { id: 'limon', name: 'Jugo de limón', color: '#D7E066', accent: '#8EAD49', targetHint: 'Recipiente' },
  { id: 'ralladura', name: 'Ralladura de limón', color: '#E8CC48', accent: '#9CB847', targetHint: 'Recipiente' },
]

export const LEMON_FROSTING_INGREDIENTS: Day16RecipeIngredientDef[] = [
  { id: 'limon_cob', name: 'Jugo de limón', color: '#DFE670', accent: '#8EAD49', targetHint: 'Recipiente cobertura' },
  { id: 'crema_cob', name: 'Crema suave', color: '#FFFDF6', accent: '#EFE0CD', targetHint: 'Recipiente cobertura' },
  { id: 'azucar_cob', name: 'Azúcar pulverizada', color: '#FFFFFF', accent: '#E7D8C7', targetHint: 'Recipiente cobertura' },
]

export const LEMON_DECOR_OPTIONS: {
  id: LemonDecorKind
  label: string
  color: string
  accent: string
}[] = [
  { id: 'rodaja_limon', label: 'Rodaja de limón', color: '#EAD85D', accent: '#FFF7CE' },
  { id: 'ralladura_decor', label: 'Ralladura fresca', color: '#CFE056', accent: '#88AB3E' },
  { id: 'pico_crema', label: 'Detalle de crema', color: '#FFFBF2', accent: '#F2DC9F' },
  { id: 'detalle_delicado', label: 'Flor / perlita', color: '#F2B8C7', accent: '#F6DF98' },
]

export const DAY_16_MASTER_TEXT = {
  experienceTitle: 'Una receta contigo sabe mejor ❤️',
  signTitle: 'G + D — Nuestra pequeña pastelería',
  welcomeHeading: 'Bienvenida a nuestra pequeña pastelería, mi amor. ❤️',
  welcomeBody:
    'Hoy preparé un lugarcito especial para nosotros. Quería tener una cita diferente contigo, aunque esta vez sea a través de una pantallita. Porque si algo me encanta es encontrar cualquier excusa para compartir tiempo contigo. Y hoy, mi vida, vamos a preparar algo delicioso.',
  enterDateButton: 'ENTRAR A NUESTRA CITA ❤️',
  interiorIntro:
    'Escoge el que más se te antoje, mi niña. Hoy tú eres la chef y yo soy tu ayudante favorito. Aunque te advierto que probablemente me distraiga mirándote. JAJAJA. 🤭❤️',
  chosenMessage: '¡Esa es tu elección, mi chef favorita! Ahora sí, vamos a prepararla.',
  startRecipeButton: 'COMENZAR MI RECETA ❤️',
  smores: {
    a1Text: 'Vamos a preparar unos S\'mores, mi vida. Esta receta es pequeñita, pero promete estar deliciosa. ❤️',
    a1Done: 'Muy bien, chef. Ahora viene la parte más divertida.',
    a2ToastWarn:
      'JAJAJA, cuidado con ese malvavisco, mi amor, que no queremos quemar nuestra primera creación. 🤭',
    a3Done: '¡Esooo! Creo que ya tenemos algo bastante dulce por aquí.',
    presentButton: "PRESENTAR MIS S'MORES",
  },
  tiramisu: {
    b1Text: 'Vamos a preparar una cremita deliciosa. Quiero ver qué tan buena chef eres, mi vida. ❤️',
    b1Done: '¡Perfectooo! Esa crema tiene una pinta increíble.',
    b4Done:
      'Mi amor, creo que nos quedó precioso. Aunque todavía falta encontrar con quién compartirlo... y creo que ya sé con quién quiero hacerlo. ❤️',
    presentButton: 'PRESENTAR MI TIRAMISÚ',
  },
  lemonCake: {
    c1Text:
      'Hoy vamos a preparar una tortica de limón, mi vida. Algo tan dulce como tú, aunque no sé si eso sea posible. 🤭❤️',
    c5Done:
      '¡Qué bonita te quedó, mi niña! Aunque tengo que admitir que me gusta todavía más la chef que la preparó. JAJAJA. ❤️',
    presentButton: 'PRESENTAR MI TORTA',
  },
  presentationTitle: 'OBRA MAESTRA DE LA CHEF GABI ❤️',
  presentationSubtitle: 'Preparado por la niña más bonita de esta pastelería',
  tableTransitionText:
    'Bueno, mi amor... creo que después de tanto cocinar nos merecemos sentarnos un ratito. Pero antes quiero contarte algo.',
  finalLetterParagraphs: [
    'Mi amor, ¿sabes qué es lo bonito de todo esto? Que podría haber escogido cualquier actividad para este día, pero quise hacer algo que me recordara a nosotros.',
    'Me encanta compartir contigo esos momentos tan sencillos que terminan convirtiéndose en recuerdos que guardo con muchísimo cariño. Como cuando preparamos postrecitos juntos, hablamos de cualquier cosa y, sin darnos cuenta, hacemos que una tarde normal se convierta en una de mis favoritas.',
    'Quiero seguir teniendo muchos momentos así contigo, mi vida. Cocinar, salir, reírnos, inventarnos planes y disfrutar hasta de las cosas más pequeñas. Porque no necesito que todo sea perfecto ni extraordinario; cuando estoy contigo, hasta lo más sencillo tiene algo especial.',
    'Y aunque hoy te tocó preparar el postre solita, me queda pendiente darte muchos besitos mientras hacemos uno de verdad. Te quiero muchísimo, mi niña. ❤️',
  ],
  inviteTitle: 'NUESTRA PRÓXIMA CITA 🍰',
  inviteText: 'Una tarde de postrecitos juntos.',
  inviteSubtext: 'Tú y yo, algo delicioso y un montón de besitos pendientes.',
  saveButton: 'GUARDAR NUESTRA RECETA ❤️',
  closingQuote:
    'No importa qué receta elijamos, mi amor; cuando comparto algo contigo, siempre sabe un poquito mejor. ❤️',
} as const
