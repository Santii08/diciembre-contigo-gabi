/**
 * ARCHIVO DE CONFIGURACIÓN PERSONALIZABLE POR DANIEL
 * --------------------------------------------------
 * Edita aquí los enlaces de tu canción (Día 8), las rutas de tus fotografías (Días 6 y 19),
 * la ruta de tu nota de voz (Día 10) y las notificaciones automáticas a tu WhatsApp.
 */

const withBase = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export const PERSONAL_CONFIG = {
  // MÚSICA DE FONDO: Frank Sinatra - Jingle Bells
  backgroundMusic: {
    title: 'Jingle Bells',
    artist: 'Frank Sinatra',
    youtubeVideoId: '-aQw3DoGuqs',
    // Si subes un MP3 en /public/music/frank-sinatra-jingle-bells.mp3, cambia esto a true:
    useLocalMp3: false,
    localMp3Path: withBase('music/frank-sinatra-jingle-bells.mp3'),
  },

  // NOTIFICACIONES A DANIEL (+57 3013453853) cuando Gabi abre un regalo (sin que ella tenga que hacer clic en nada)
  notifications: {
    whatsappNumber: '573013453853',
    // Canal instantáneo gratuito (sin registro): instala la app "ntfy" en tu celular y suscríbete a este tema:
    ntfyTopic: 'diciembre-gabi-2026-real-7m3p9x',
    // Para recibirlo directamente como mensaje de WhatsApp en +57 3013453853:
    // 1. Guarda +34 644 52 74 88 (CallMeBot) y envíale: "I allow callmebot to send me messages"
    // 2. Pega aquí el apikey que te responda el bot:
    callMeBotApiKey: '',
    // URL de tu puente Google Apps Script para reenviar a ntfy sin bloqueo del navegador:
    webhookUrl:
      'https://script.google.com/macros/s/AKfycbzAJMyD7TIaqQ50J_2xnC6BsiikNJPjkeDc2iueVPuYBEuED9lbeldYuzT6WATGBoYA/exec',
  },

  // DÍA 8: Canción especial (pega tu enlace real de Spotify o YouTube aquí)
  song: {
    title: 'Nuestra canción especial',
    artist: 'Elegida especialmente para ti, Gabi',
    externalUrl: '',
    localAudioPath: withBase('music/nuestra-cancion.mp3'),
    winningDiscIndex: 1,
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
