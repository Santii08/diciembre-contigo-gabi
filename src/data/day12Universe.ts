export interface PlanetData {
  id: number
  title: string
  emoji: string
  subtitle: string
  dedication: string
}

export type ConstellationFSMState =
  | 'ESPERANDO_INICIO'
  | 'CONECTANDO'
  | 'ERROR_RECUPERABLE'
  | 'COMPLETADO'

export interface ConstellationStarNode {
  index: number
  label: string
  /** Normalized 3D coordinate in centered [-1.75..1.75] space */
  pos: [number, number, number]
}

/**
 * Symmetric 10-star heart outline:
 * tip -> left bottom -> left bulge -> left crown -> center cleft ->
 * right crown -> right bulge -> right bottom -> closes back to tip.
 */
export const DAY12_HEART_STARS: ConstellationStarNode[] = [
  { index: 0, label: 'Punta del corazón', pos: [0, 0.05, 0] },
  { index: 1, label: 'Curva izquierda baja', pos: [-0.95, 0.78, 0] },
  { index: 2, label: 'Lateral izquierdo', pos: [-1.72, 1.62, 0] },
  { index: 3, label: 'Lóbulo izquierdo exterior', pos: [-1.45, 2.48, 0] },
  { index: 4, label: 'Cima izquierda', pos: [-0.62, 2.75, 0] },
  { index: 5, label: 'Hendidura central', pos: [0, 2.18, 0] },
  { index: 6, label: 'Cima derecha', pos: [0.62, 2.75, 0] },
  { index: 7, label: 'Lóbulo derecho exterior', pos: [1.45, 2.48, 0] },
  { index: 8, label: 'Lateral derecho', pos: [1.72, 1.62, 0] },
  { index: 9, label: 'Curva derecha baja', pos: [0.95, 0.78, 0] },
]

export const DAY12_DECORATIVE_STARS: Array<[number, number, number]> = [
  [-2.6, 2.95, -0.8],
  [-2.55, 0.75, -0.7],
  [-2.1, -0.25, -0.9],
  [2.65, 2.85, -0.8],
  [2.5, 0.72, -0.7],
  [2.15, -0.22, -0.9],
  [-1.25, 3.28, -0.8],
  [1.25, 3.28, -0.8],
  [0, 3.38, -0.9],
  [-2.95, 1.85, -1.0],
  [2.95, 1.85, -1.0],
  [0, -0.58, -0.8],
]

export const DAY_12_TEXT = {
  title: 'Un universo con tu nombre ✨',
  subtitle:
    'Dicen que el universo es infinito, pero yo encontré algo que me parece todavía más extraordinario: la suerte de coincidir contigo.',
  introBody:
    'Hoy quiero enseñarte un pequeño universo que preparé para ti. Cada planeta guarda algo que me encanta de ti y que quiero que nunca olvides',
  enterButton: 'EXPLORAR MI UNIVERSO',
  constellationPrompt:
    'Ahora quiero que construyas algo que representa lo que siento por ti. Busca las estrellas y conéctalas para descubrir nuestra constelación',
  constellationHeading: 'CONSTRUYE NUESTRO CORAZÓN ❤️',
  feedbackSteps: [
    '¡Muy bien, mi vida!',
    'Cada vez falta menos',
    'Ya casi descubrimos nuestra constelación',
  ],
  signatureTitle: 'G + D',
  signatureSubtitle: 'Una historia entre estrellas.',
  constellationCompleteLine:
    'Hay muchas estrellas en el cielo, pero mi lugar favorito siempre será a tu lado',
  shootingStarText:
    'Cierra los ojitos un momentico y pide algo bonito para tu futuro. Ojalá algún día podamos mirar este mismo cielo juntos y descubrir que algunos de esos deseos los cumplimos',
  saveButton: 'GUARDAR ESTE UNIVERSO ❤️',
  finalLetter: `Mi Gabi, si pudiera regalarte un pedacito del universo, escogería uno en el que nunca te faltaran motivos para sonreír, en el que tus sueños siempre encontraran su camino y en el que pudieras recordar lo increíble que eres.

Pero como no puedo regalarte las estrellas, quiero recordarte que, desde que llegaste a mi vida, haces que hasta mis días más normales tengan algo extraordinario.

Y si algún día miramos este mismo cielo juntos, quiero que sepas que entre todas esas estrellas siempre voy a encontrar una excusa para pensar en ti.

Te amo muchísimo, mi amor. ❤️`,
} as const

export const UNIVERSE_PLANETS: PlanetData[] = [
  {
    id: 1,
    title: 'Tu sonrisa ☀️',
    emoji: '☀️',
    subtitle: 'Planeta I · Luz dorada y cálida',
    dedication:
      'Tienes esa manera tan tuya de alegrarme incluso los días más normales. A veces basta con verte sonreír para que todo se sienta un poquito mejor.',
  },
  {
    id: 2,
    title: 'Tus ojitos ✨',
    emoji: '✨',
    subtitle: 'Planeta II · Azul profundo y reflejos violetas',
    dedication:
      'Podría quedarme mirándolos muchísimo tiempo y aun así nunca cansarme. Hay algo en tus ojitos que siempre consigue llamar mi atención.',
  },
  {
    id: 3,
    title: 'Tu forma de ser 🌈',
    emoji: '🌈',
    subtitle: 'Planeta III · Continentes de colores y cielo vivo',
    dedication:
      'Me encanta descubrir tus ocurrencias, tus gustos, tus ideas y todas esas cositas que te hacen ser tú. Me gusta conocerte cada día un poquito más.',
  },
  {
    id: 4,
    title: 'Tu corazón ❤️',
    emoji: '❤️',
    subtitle: 'Planeta IV · Resplandor rosa, rojo suave y dorado',
    dedication:
      'Me gusta la persona que eres, tu manera de querer y la forma en que puedes hacer sentir especial a alguien. Hay muchas cosas bonitas en ti que van mucho más allá de lo que se ve.',
  },
  {
    id: 5,
    title: 'Lo que eres para mí 🌌',
    emoji: '🌌',
    subtitle: 'Planeta V · El corazón luminoso de este universo',
    dedication:
      'Entre tantas personas y tantos caminos, qué bonito que seas tú con quien puedo compartir todo esto. Me encanta tenerte en mi vida y pensar en todas las cosas que todavía podemos vivir juntos.',
  },
]
