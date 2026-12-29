/**
 * Cloudflare Worker (Plan Gratuito) — Puente CORS -> ntfy.sh
 *
 * Pasos para activarlo en 2 minutos:
 * 1. Entra a https://dash.cloudflare.com -> Workers & Pages -> Create -> Create Worker
 * 2. Ponle un nombre (ej. "ntfy-gabi"), pulsa Deploy y luego "Edit code".
 * 3. Pega TODO este archivo reemplazando el código de ejemplo y pulsa "Deploy".
 * 4. Copia la URL de tu Worker (ej. https://ntfy-gabi.tu-usuario.workers.dev)
 *    y pégala en `webhookUrl` dentro de `src/data/config.ts`.
 */

const ALLOWED_TOPICS = new Set(['diciembre-gabi-2026-real-7m3p9x'])
const DEFAULT_TOPIC = 'diciembre-gabi-2026-real-7m3p9x'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS })
    }

    if (request.method === 'GET') {
      return new Response('Relay ntfy activo para Diciembre contigo, Gabi ♡', {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: CORS_HEADERS })
    }

    try {
      const raw = await request.text()
      const data = raw ? JSON.parse(raw) : {}
      const topic =
        typeof data.topic === 'string' && ALLOWED_TOPICS.has(data.topic.trim())
          ? data.topic.trim()
          : DEFAULT_TOPIC
      const title =
        typeof data.title === 'string' && data.title.trim()
          ? data.title.trim()
          : 'Diciembre contigo, Gabi'
      const message =
        typeof data.message === 'string' && data.message.trim()
          ? data.message.trim()
          : 'Gabi abrio un regalito del calendario.'

      const ntfyRes = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
        method: 'POST',
        headers: {
          Title: title,
          Priority: 'high',
          Tags: 'gift,heart',
          'Content-Type': 'text/plain; charset=utf-8',
        },
        body: message,
      })

      return new Response(JSON.stringify({ ok: ntfyRes.ok, status: ntfyRes.status }), {
        status: ntfyRes.ok ? 200 : 502,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    } catch {
      return new Response(JSON.stringify({ ok: false }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }
  },
}
