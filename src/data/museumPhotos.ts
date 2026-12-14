/**
 * Configuración independiente de las fotografías reales del Museo de Nosotros (Día 9).
 *
 * Cada espacio conserva la proporción original de la fotografía sin recortarla ni deformarla.
 */

export type MuseumPhotoKey =
  | 'museo_01'
  | 'museo_02'
  | 'museo_03'
  | 'museo_04'
  | 'museo_05'
  | 'museo_05_extra'
  | 'museo_06'
  | 'museo_07'

export interface MuseumPhotoSlotConfig {
  id: MuseumPhotoKey
  url: string | null
  alt: string
  caption: string
}

const MUSEUM_BASE = `${import.meta.env.BASE_URL}museum/`

export const MUSEUM_PHOTOS: Record<MuseumPhotoKey, MuseumPhotoSlotConfig> = {
  museo_01: {
    id: 'museo_01',
    url: `${MUSEUM_BASE}museo_01.jpg`,
    alt: 'Recuerdo 1: Ramo de tulipanes rosados con sobre de cera de cumpleaños',
    caption: 'museo_01 · La primavera que llegó a tu vida',
  },
  museo_02: {
    id: 'museo_02',
    url: `${MUSEUM_BASE}museo_02.jpg`,
    alt: 'Recuerdo 2: Tulipanes hechos a mano con limpiapipas',
    caption: 'museo_02 · Tulipanes que no se marchitan',
  },
  museo_03: {
    id: 'museo_03',
    url: `${MUSEUM_BASE}museo_03.jpg`,
    alt: 'Recuerdo 3: Historia inolvidable de nuestra aventura debajo de la cama',
    caption: 'museo_03 · Una aventura debajo de la cama',
  },
  museo_04: {
    id: 'museo_04',
    url: `${MUSEUM_BASE}museo_04.jpg`,
    alt: 'Recuerdo 4: Nosotros juntos frente al corazón luminoso en el concierto de Omar Courtz',
    caption: 'museo_04 · La música que ahora me recuerda a ti',
  },
  museo_05: {
    id: 'museo_05',
    url: `${MUSEUM_BASE}museo_05.jpg`,
    alt: 'Recuerdo 5 (Foto 1): Preparando postrecitos juntos en nuestro fin de semana',
    caption: 'museo_05 · Nuestro pequeño mundo (Foto 1)',
  },
  museo_05_extra: {
    id: 'museo_05_extra',
    url: `${MUSEUM_BASE}museo_05_extra.jpg`,
    alt: 'Recuerdo 5 (Foto 2): Creando a nuestro pequeño Copito juntos',
    caption: 'museo_05_extra · Nuestro pequeño mundo (Copito)',
  },
  museo_06: {
    id: 'museo_06',
    url: `${MUSEUM_BASE}museo_06.jpg`,
    alt: 'Recuerdo 6: Ramo de lirios rosados en el carro recorriendo Bogotá',
    caption: 'museo_06 · Lirios para mis delirios',
  },
  museo_07: {
    id: 'museo_07',
    url: `${MUSEUM_BASE}museo_07.jpg`,
    alt: 'Recuerdo 7: Tu sonrisa en la mesa con el dado cuando ganamos el almuerzo',
    caption: 'museo_07 · La suerte también nos sonríe',
  },
}
