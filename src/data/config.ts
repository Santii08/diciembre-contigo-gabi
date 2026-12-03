/**
 * ARCHIVO DE CONFIGURACIÓN PERSONALIZABLE POR DANIEL
 * --------------------------------------------------
 * Edita aquí los enlaces de tu canción (Día 8), las rutas de tus fotografías (Días 6 y 19)
 * y la ruta de tu nota de voz (Día 10).
 */

const withBase = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export const PERSONAL_CONFIG = {
  // DÍA 8: Canción especial (pega tu enlace real de Spotify o YouTube aquí)
  song: {
    title: 'Nuestra canción especial',
    artist: 'Elegida especialmente para ti, Gabi',
    // Ejemplo Spotify: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT'
    // Ejemplo YouTube: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    externalUrl: '',
    // Opcional: si agregas un archivo mp3 propio en /public/music/nuestra-cancion.mp3
    localAudioPath: withBase('music/nuestra-cancion.mp3'),
    winningDiscIndex: 1, // 0, 1 o 2 (el segundo disco por defecto)
  },

  // DÍA 6: Rompecabezas (coloca tu foto en /public/images/recuerdos/foto-1.jpg)
  puzzleImage: withBase('images/recuerdos/foto-1.jpg'),

  // DÍA 10: Mensaje de voz (coloca tu grabación en /public/audio/mensaje-gabi.mp3)
  voiceMessagePath: withBase('audio/mensaje-gabi.mp3'),

  // DÍA 19: Fotomatón (coloca las 3 fotos en /public/images/recuerdos/)
  photoboothImages: [
    withBase('images/recuerdos/foto-1.jpg'),
    withBase('images/recuerdos/foto-2.jpg'),
    withBase('images/recuerdos/foto-3.jpg'),
  ] as const,
}
