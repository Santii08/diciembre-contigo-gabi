export const BOGOTA_TIMEZONE = 'America/Bogota'
export const ADVENT_YEAR = 2026
export const ADVENT_MONTH = 12
export const ADVENT_FIRST_DAY = 2
export const ADVENT_LAST_DAY = 24
export const TOTAL_DAYS = 22

export function countCompletedGifts(completedDays: number[]): number {
  return completedDays.filter((d) => d >= 3 && d <= ADVENT_LAST_DAY).length
}

export interface BogotaDateParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

const bogotaFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: BOGOTA_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/**
 * Extracts exact calendar & wall-clock components in America/Bogota.
 */
export function getBogotaDateParts(now: Date = new Date()): BogotaDateParts {
  const parts = bogotaFormatter.formatToParts(now)
  const get = (type: Intl.DateTimeFormatPartTypes): number => {
    const found = parts.find((p) => p.type === type)
    return found ? Number.parseInt(found.value, 10) : 0
  }

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  }
}

/**
 * Maximum advent day currently released in production (Days 16-24 held locked for now).
 */
export const MAX_RELEASED_DAY = 15

/**
 * Effective unlock calendar day in December.
 */
export function getUnlockDayNumber(day: number): number {
  return day
}

/**
 * Returns the exact UTC epoch ms corresponding to 00:00:00 in America/Bogota (UTC-5)
 * for the given December 2026 day.
 */
export function getUnlockTimestampBogota(day: number): number {
  const effectiveDay = getUnlockDayNumber(day)
  const padded = String(effectiveDay).padStart(2, '0')
  return Date.parse(`${ADVENT_YEAR}-12-${padded}T00:00:00-05:00`)
}

/**
 * Checks in real time (America/Bogota) whether the given Advent day (3..24) is unlocked.
 * Days above MAX_RELEASED_DAY (16..24) remain locked regardless of calendar date.
 */
export function isDayUnlocked(day: number, now: Date = new Date()): boolean {
  if (day < ADVENT_FIRST_DAY || day > ADVENT_LAST_DAY) return false
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const previewParam = new URLSearchParams(window.location.search).get('previewDay')
    if (previewParam !== null) {
      const previewDay = Number(previewParam)
      if (Number.isInteger(previewDay) && day <= previewDay) return true
    } else {
      return true
    }
  }
  if (day > MAX_RELEASED_DAY) return false
  // Special one-time early-open exceptions for Days 5 & 6
  if ((day === 5 || day === 6) && now.getTime() >= getUnlockTimestampBogota(4)) return true
  return now.getTime() >= getUnlockTimestampBogota(day)
}

export function isDay5EarlyException(now: Date = new Date()): boolean {
  const t = now.getTime()
  return t >= getUnlockTimestampBogota(4) && t < getUnlockTimestampBogota(5)
}

export function isDay6EarlyException(now: Date = new Date()): boolean {
  const t = now.getTime()
  return t >= getUnlockTimestampBogota(4) && t < getUnlockTimestampBogota(6)
}

/**
 * Returns true if the given day matches today's date in Bogota during Dec 2026.
 */
export function isTodayAdventDay(day: number, now: Date = new Date()): boolean {
  if (day > MAX_RELEASED_DAY) return false
  const parts = getBogotaDateParts(now)
  return parts.year === ADVENT_YEAR && parts.month === ADVENT_MONTH && parts.day === day
}

/**
 * Special Christmas popup shown during the night of Dec 3 and throughout Dec 4 (Bogota).
 */
export function isSpecialLoveQuestionNight(now: Date = new Date()): boolean {
  const parts = getBogotaDateParts(now)
  return (
    parts.year === ADVENT_YEAR &&
    parts.month === ADVENT_MONTH &&
    (parts.day === 3 || parts.day === 4)
  )
}

export interface CountdownBreakdown {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
  reached: boolean
}

export function getCountdownToTimestamp(targetMs: number, now: Date = new Date()): CountdownBreakdown {
  const diff = targetMs - now.getTime()
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, reached: true }
  }

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds, totalMs: diff, reached: false }
}

/**
 * Countdown until Christmas (25 Dec 2026 00:00:00 America/Bogota).
 */
export function getCountdownToChristmas(now: Date = new Date()): CountdownBreakdown {
  const christmasMs = Date.parse(`${ADVENT_YEAR}-12-25T00:00:00-05:00`)
  return getCountdownToTimestamp(christmasMs, now)
}

export function getCountdownToDay(day: number, now: Date = new Date()): CountdownBreakdown {
  return getCountdownToTimestamp(getUnlockTimestampBogota(day), now)
}

export function formatBogotaNow(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: BOGOTA_TIMEZONE,
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(now)
}
