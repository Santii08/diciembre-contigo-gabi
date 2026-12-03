# Diciembre contigo, Gabi ♡

Calendario de Adviento romántico e interactivo de 22 días (del **3 al 24 de diciembre de 2026**), con horario oficial de Colombia (`America/Bogota`).

## Iniciar localmente

```bash
npm install
npm run dev
```

Luego abre la URL que muestra Vite en tu navegador (por defecto `http://localhost:5173`).

Para compilar para producción:

```bash
npm run build
```

## Personalizar tus fotos, audio y canción

1. **Fotografías (Días 6 y 19):**
   Coloca tus tres fotos reales dentro de `public/images/recuerdos/` con estos nombres exactos:
   - `public/images/recuerdos/foto-1.jpg` (se usa también en el rompecabezas del Día 6)
   - `public/images/recuerdos/foto-2.jpg`
   - `public/images/recuerdos/foto-3.jpg`

2. **Mensaje de voz (Día 10):**
   Coloca tu grabación en formato MP3 en:
   - `public/audio/mensaje-gabi.mp3`

3. **Canción especial (Día 8):**
   Abre `src/data/config.ts` y pega tu enlace de Spotify o YouTube en `PERSONAL_CONFIG.song.externalUrl` (o coloca un archivo MP3 en `public/music/nuestra-cancion.mp3`).

4. **Textos y premios:**
   - Textos y cartas: `src/data/messages.ts`
   - Premios de la ruleta y cajas: `src/data/gifts.ts`
   - Títulos e instrucciones de cada día: `src/data/calendarDays.ts`

## Desplegar para compartir el enlace con Gabi

### Opción 1: Vercel (muy rápida)
1. Sube esta carpeta a un repositorio privado o público en GitHub (o instala Vercel CLI con `npm i -g vercel`).
2. Si usas la CLI, ejecuta dentro de la carpeta del proyecto:
   ```bash
   vercel --prod
   ```
3. Copia la URL generada y compártela con Gabi.

### Opción 2: Netlify Drop (sin usar Git)
1. Ejecuta `npm run build` para generar la carpeta `dist/`.
2. Entra a [app.netlify.com/drop](https://app.netlify.com/drop) y arrastra la carpeta `dist/`.
3. Netlify te dará un enlace HTTPS listo para abrir en iPhone, Android o computador.
