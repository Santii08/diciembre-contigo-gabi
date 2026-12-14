export interface PlanetData {
  id: number
  title: string
  subtitle: string
  dedication: string
}

export const DAY_12_TEXT = {
  title: 'Un universo con tu nombre ✨',
  subtitle: 'Un observatorio creado especialmente para ti.',
  entryQuote:
    'Dicen que el universo es infinito, pero yo encontré algo que me parece todavía más extraordinario: la suerte de coincidir contigo.',
  enterButton: 'Abrir el observatorio ✨',
  constellationReveal: 'G + D — Una historia entre estrellas.',
  shootingStarText:
    'Cierra los ojitos un momentico y pide algo bonito para tu futuro. Ojalá algún día podamos mirar atrás y descubrir que algunos de esos deseos los cumplimos juntos.',
  shootingStarContinue: 'Ya pedí mi deseo, ver carta final ✨',
  finalLetter: `Mi Gabi, si pudiera regalarte un pedacito del universo, escogería uno en el que nunca te faltaran motivos para sonreír, en el que tus sueños siempre encontraran su camino y en el que pudieras recordar lo increíble que eres.

Pero como no puedo regalarte las estrellas, quiero recordarte que, desde que llegaste a mi vida, haces que hasta mis días más normales tengan algo extraordinario.

Y si algún día miramos el cielo juntos, quiero que sepas que entre todas esas estrellas, siempre voy a encontrar una excusa para pensar en ti.

Te quiero muchísimo. ❤️`,
} as const

export const UNIVERSE_PLANETS: PlanetData[] = [
  {
    id: 1,
    title: 'Tu sonrisa',
    subtitle: 'Planeta I · Luz dorada y cálida',
    dedication:
      'Tienes esa manera tan tuya de alegrarme incluso los días más normales. Y no sé cómo lo haces, pero muchas veces basta con verte sonreír para que todo se sienta un poquito mejor.',
  },
  {
    id: 2,
    title: 'Tus ojitos',
    subtitle: 'Planeta II · Brillo acompañado por dos pequeñas lunas',
    dedication:
      'Podría quedarme mirándolos muchísimo tiempo y aun así nunca cansarme. Hay algo en tus ojitos que siempre consigue llamar mi atención, incluso cuando intento concentrarme en cualquier otra cosa.',
  },
  {
    id: 3,
    title: 'Tu forma de ser',
    subtitle: 'Planeta III · Ocurrencias, colores y detalles únicos',
    dedication:
      'Me encanta descubrir tus ocurrencias, tus gustos, tus ideas y todas esas cositas que te hacen ser tú. Me gusta que siempre haya algo nuevo por conocer y que pueda seguir descubriendo pequeños detalles de la persona que eres.',
  },
  {
    id: 4,
    title: 'Tu corazón',
    subtitle: 'Planeta IV · Pequeñas luces que brillan con nobleza',
    dedication:
      'Me gusta la persona que eres y la manera en que puedes hacer sentir especial a alguien. Admiro muchas de tus pequeñas cualidades y espero que nunca olvides lo valiosa que eres.',
  },
  {
    id: 5,
    title: 'Lo que eres para mí',
    subtitle: 'Planeta V · El centro luminoso de mi universo',
    dedication: `Entre tantas personas y tantos caminos, qué bonito que seas tú con quien puedo compartir todo esto.

No necesito que seas perfecta. Me encanta que seas tú, con tus días buenos, tus días difíciles, tus ocurrencias y todo aquello que te hace única.`,
  },
]
