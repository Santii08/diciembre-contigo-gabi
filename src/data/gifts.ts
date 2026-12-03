export interface SavedPrize {
  id: string
  day: number
  title: string
  description: string
  claimed: boolean
  earnedAt: string
}

export const DAY_7_WHEEL_PRIZES = [
  'Un postrecito elegido por Daniel.',
  'Una cajita de galletas Oreo de Navidad.',
  'Una hamburguesa de las que más te gusten.',
  'Una prenda de ropa que te guste y que yo te quiera regalar.',
  'Una tarde de películas, cobijita, comida rica y abrazos.',
  'Un día completo de consentimientos: tú eliges el plan y yo me encargo de hacerte feliz.',
] as const

export const DAY_12_MYSTERY_BOXES = [
  {
    id: 'rosa',
    label: 'Caja Rosa',
    color: '#E8B9C4',
    ribbonColor: '#762D45',
    prizeTitle: 'Postrecito Sorpresa',
    prizeText: 'Te ganaste un postrecito sorpresa',
  },
  {
    id: 'roja',
    label: 'Caja Vino',
    color: '#762D45',
    ribbonColor: '#D6B16D',
    prizeTitle: 'Salida Deliciosa',
    prizeText: 'Te ganaste una salida para comer algo delicioso',
  },
  {
    id: 'dorada',
    label: 'Caja Dorada',
    color: '#D6B16D',
    ribbonColor: '#762D45',
    prizeTitle: 'Día de Consentimientos',
    prizeText: 'Te ganaste un día en el que Daniel se encargará de consentirte',
  },
] as const
