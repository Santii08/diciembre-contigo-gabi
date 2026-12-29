import { PERSONAL_CONFIG } from '../data/config'

const NOTIFIED_STORAGE_KEY = 'diciembre_gabi_notified_events_v2'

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
 * Clears the per-day notification dedupe flags when Gabi chooses to replay a day
 * so opening and finishing it again notifies Daniel cleanly.
 */
export function clearDayNotificationKeys(day: number) {
  try {
    const next = getNotifiedKeys().filter((k) => k !== `open-${day}` && k !== `done-${day}`)
    window.localStorage.setItem(NOTIFIED_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}

export function clearAllNotificationKeys() {
  try {
    window.localStorage.removeItem(NOTIFIED_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

function dispatchNotification(
  eventKey: string,
  titleText: string,
  message: string,
  payload: Record<string, unknown>,
) {
  if (typeof window === 'undefined' || import.meta.env.DEV) return
  const already = getNotifiedKeys()
  if (already.includes(eventKey)) return

  markEventNotified(eventKey)

  const { whatsappNumber, ntfyTopic, callMeBotApiKey, webhookUrl } = PERSONAL_CONFIG.notifications

  // 1. Canal automático gratuito e inmediato (ntfy.sh push al celular sin requerir API keys)
  if (ntfyTopic.trim()) {
    void fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic.trim())}`, {
      method: 'POST',
      headers: {
        Title: titleText,
        Priority: 'high',
        Tags: 'gift,heart',
      },
      body: message,
    }).catch(() => {})
  }

  // 2. WhatsApp automático silencioso vía CallMeBot
  if (callMeBotApiKey.trim()) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
      whatsappNumber,
    )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(callMeBotApiKey.trim())}`
    void fetch(url, { mode: 'no-cors' }).catch(() => {})
  }

  // 3. Webhook personalizado (Make / Zapier / Twilio / Pipedream)
  if (webhookUrl.trim()) {
    void fetch(webhookUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        phone: `+${whatsappNumber}`,
        message,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {})
  }
}

/**
 * Se dispara automáticamente en silencio en cuanto Gabi abre un día del calendario.
 */
export function notifyDanielGiftOpened(day: number, title: string, category: string) {
  const message = `¡Hola Daniel! Gabi acaba de abrir el Día ${day} de diciembre (${title} · ${category}) en "Diciembre contigo, Gabi ♡".`
  dispatchNotification(`open-${day}`, `Gabi abrio el Dia ${day}`, message, {
    event: 'gift_opened',
    day,
    title,
    category,
  })
}

/**
 * Se dispara automáticamente en silencio cuando Gabi completa la actividad o gana un premio.
 */
export function notifyDanielGiftCompleted(day: number, extraDetail?: string) {
  const detailText = extraDetail ? ` Detalle: ${extraDetail}` : ''
  const message = `Gabi completó el regalo del Día ${day} de diciembre.${detailText}`
  dispatchNotification(`done-${day}`, `Gabi completo el Dia ${day}`, message, {
    event: 'gift_completed',
    day,
    extraDetail,
  })
}

/**
 * Se dispara cuando Gabi atrapa uno de los corazones flotantes de vales sorpresa.
 */
export function notifyDanielVoucherCollected(voucherId: string, voucherTitle: string) {
  const message = `¡Hola Daniel! Gabi explotó un corazoncito sorpresa y reclamó: "${voucherTitle}". ♡`
  dispatchNotification(`voucher-${voucherId}`, 'Gabi atrapo un vale sorpresa', message, {
    event: 'voucher_collected',
    voucherId,
    voucherTitle,
  })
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
