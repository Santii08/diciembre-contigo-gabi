import { PERSONAL_CONFIG } from '../data/config'

const NOTIFIED_STORAGE_KEY = 'diciembre_gabi_notified_events_v3'
const sessionSentTimestamps = new Map<string, number>()

function getNotifiedKeys(): string[] {
  try {
    const raw = window.localStorage.getItem(NOTIFIED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function markEventNotified(key: string) {
  try {
    const current = getNotifiedKeys()
    if (!current.includes(key)) {
      window.localStorage.setItem(NOTIFIED_STORAGE_KEY, JSON.stringify([...current, key]))
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clears notification dedupe flags for a specific day when Gabi replays it
 * so opening and finishing it again notifies Daniel cleanly.
 */
export function clearDayNotificationKeys(day: number) {
  sessionSentTimestamps.delete(`open-${day}`)
  sessionSentTimestamps.delete(`done-${day}`)
  try {
    const next = getNotifiedKeys().filter((k) => k !== `open-${day}` && k !== `done-${day}`)
    window.localStorage.setItem(NOTIFIED_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}

export function clearAllNotificationKeys() {
  sessionSentTimestamps.clear()
  try {
    window.localStorage.removeItem(NOTIFIED_STORAGE_KEY)
    window.localStorage.removeItem('diciembre_gabi_notified_events_v2')
  } catch {
    // Ignore storage errors
  }
}

function dispatchNotification(
  eventKey: string,
  titleText: string,
  message: string,
  payload: Record<string, unknown>,
  persistDedupe = false,
) {
  if (typeof window === 'undefined') return

  const now = Date.now()
  const lastSessionAt = sessionSentTimestamps.get(eventKey)
  if (lastSessionAt !== undefined && now - lastSessionAt < 8000) return
  if (persistDedupe && getNotifiedKeys().includes(eventKey)) return

  sessionSentTimestamps.set(eventKey, now)
  if (persistDedupe) {
    markEventNotified(eventKey)
  }

  const { whatsappNumber, ntfyTopic, callMeBotApiKey, webhookUrl } = PERSONAL_CONFIG.notifications

  // 1. Puente Cloudflare Worker -> ntfy.sh (recomendado: evita el bloqueo 40399 de ntfy.sh al navegador)
  if (webhookUrl.trim()) {
    const body = JSON.stringify({
      ...payload,
      topic: ntfyTopic.trim(),
      title: titleText,
      phone: `+${whatsappNumber}`,
      message,
      timestamp: new Date().toISOString(),
    })
    void fetch(webhookUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body,
    }).catch(() => {
      try {
        navigator.sendBeacon?.(
          webhookUrl.trim(),
          new Blob([body], { type: 'text/plain;charset=UTF-8' }),
        )
      } catch {
        // Ignore beacon fallback errors
      }
    })
  } else if (ntfyTopic.trim()) {
    // Respaldo directo si aún no se ha configurado webhookUrl
    const params = new URLSearchParams({
      title: titleText,
      priority: 'high',
      tags: 'gift,heart',
    })
    const ntfyUrl = `https://ntfy.sh/${encodeURIComponent(ntfyTopic.trim())}?${params.toString()}`
    void fetch(ntfyUrl, {
      method: 'POST',
      mode: 'no-cors',
      body: message,
    }).catch(() => {})
  }

  // 2. WhatsApp automático silencioso vía CallMeBot
  if (callMeBotApiKey.trim()) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
      whatsappNumber,
    )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(callMeBotApiKey.trim())}`
    void fetch(url, { mode: 'no-cors', keepalive: true }).catch(() => {})
  }
}

/**
 * Se dispara automáticamente en silencio en cuanto Gabi abre un día del calendario.
 */
export function notifyDanielGiftOpened(day: number, title: string, category: string) {
  const message = `¡Hola Daniel! Gabi acaba de abrir el Día ${day} de diciembre (${title} · ${category}) en "Diciembre contigo, Gabi ♡".`
  dispatchNotification(
    `open-${day}`,
    `Gabi abrio el Dia ${day}`,
    message,
    { event: 'gift_opened', day, title, category },
    false,
  )
}

/**
 * Se dispara automáticamente en silencio cuando Gabi completa la actividad o gana un premio.
 */
export function notifyDanielGiftCompleted(day: number, extraDetail?: string) {
  const detailText = extraDetail ? ` Detalle: ${extraDetail}` : ''
  const message = `Gabi completó el regalo del Día ${day} de diciembre.${detailText}`
  dispatchNotification(
    `done-${day}`,
    `Gabi completo el Dia ${day}`,
    message,
    { event: 'gift_completed', day, extraDetail },
    false,
  )
}

/**
 * Se dispara cuando Gabi atrapa uno de los corazones flotantes de vales sorpresa.
 */
export function notifyDanielVoucherCollected(voucherId: string, voucherTitle: string) {
  const message = `¡Hola Daniel! Gabi explotó un corazoncito sorpresa y reclamó: "${voucherTitle}". ♡`
  dispatchNotification(
    `voucher-${voucherId}`,
    'Gabi atrapo un vale sorpresa',
    message,
    { event: 'voucher_collected', voucherId, voucherTitle },
    true,
  )
}

/**
 * Genera el enlace directo de WhatsApp para que Gabi pueda escribirle a Daniel al terminar un día.
 */
export function buildWhatsAppReplyLink(day: number, title: string): string {
  const text = `Hola Daniel ♡ Ya terminé el regalito del ${day} de diciembre (${title}) y me encantó.`
  return `https://wa.me/${PERSONAL_CONFIG.notifications.whatsappNumber}?text=${encodeURIComponent(
    text,
  )}`
}
