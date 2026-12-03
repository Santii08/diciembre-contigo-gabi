import { PERSONAL_CONFIG } from '../data/config'

const NOTIFIED_STORAGE_KEY = 'diciembre_gabi_notified_days_v1'

function getNotifiedDays(): number[] {
  try {
    const raw = window.localStorage.getItem(NOTIFIED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function markDayNotified(day: number) {
  try {
    const current = getNotifiedDays()
    if (!current.includes(day)) {
      window.localStorage.setItem(NOTIFIED_STORAGE_KEY, JSON.stringify([...current, day]))
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Envía una notificación automática silenciosa cuando Gabi abre por primera vez un día,
 * usando CallMeBot WhatsApp o un Webhook configurado en src/data/config.ts.
 */
export function notifyDanielGiftOpened(day: number, title: string, category: string) {
  if (typeof window === 'undefined') return
  const already = getNotifiedDays()
  if (already.includes(day)) return

  markDayNotified(day)

  const message = `🎁 ¡Hola Daniel! Gabi acaba de abrir el Día ${day} de diciembre (${title} · ${category}) en "Diciembre contigo, Gabi ♡".`
  const { whatsappNumber, callMeBotApiKey, webhookUrl } = PERSONAL_CONFIG.notifications

  if (callMeBotApiKey.trim()) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
      whatsappNumber,
    )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(callMeBotApiKey.trim())}`
    void fetch(url, { mode: 'no-cors' }).catch(() => {})
  }

  if (webhookUrl.trim()) {
    void fetch(webhookUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'gift_opened',
        day,
        title,
        category,
        phone: `+${whatsappNumber}`,
        message,
        openedAt: new Date().toISOString(),
      }),
    }).catch(() => {})
  }
}

/**
 * Genera el enlace directo de WhatsApp para que Gabi pueda escribirle a Daniel si lo desea.
 */
export function buildWhatsAppReplyLink(day: number, title: string): string {
  const text = `Hola Daniel ♡ Acabo de abrir el regalito del ${day} de diciembre (${title}) y me encantó.`
  return `https://wa.me/${PERSONAL_CONFIG.notifications.whatsappNumber}?text=${encodeURIComponent(
    text,
  )}`
}
