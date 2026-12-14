import { useEffect, useState } from 'react'
import { getLockedMessageForDay } from '../../data/calendarDays'
import { getCountdownToDay, getUnlockDayNumber, MAX_RELEASED_DAY } from '../../utils/dateUtils'
import { EditorialModal } from './EditorialModal'

interface LockedDayModalProps {
  day: number | null
  onClose: () => void
}

export function LockedDayModal({ day, onClose }: LockedDayModalProps) {
  const [countdown, setCountdown] = useState(() =>
    day ? getCountdownToDay(day) : { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, reached: false },
  )

  useEffect(() => {
    if (!day) return
    setCountdown(getCountdownToDay(day))
    const id = window.setInterval(() => {
      setCountdown(getCountdownToDay(day))
    }, 1000)
    return () => window.clearInterval(id)
  }, [day])

  return (
    <EditorialModal
      open={day !== null}
      onClose={onClose}
      dayNumber={day ?? undefined}
      title={day ? `Regalito del ${day} de diciembre` : ''}
      subtitle="Aún guardado bajo sello"
      template="locked"
    >
      {day !== null && (
        <div className="flex flex-col items-center py-2 text-center">
          {/* Illustrated Sealed Gift & Envelope Scene (no generic lock-in-circle) */}
          <svg
            viewBox="0 0 260 175"
            className="h-40 w-60 drop-shadow-[0_10px_20px_rgba(121,45,71,0.14)] sm:h-44 sm:w-64"
            fill="none"
            role="img"
            aria-label="Ilustración de un regalo sellado con cinta color vino y ramas de pino"
          >
            {/* Warm soft shadow */}
            <ellipse cx="130" cy="152" rx="92" ry="10" fill="#EFCFD4" fillOpacity="0.55" />

            {/* Botanical pine & tulip sprigs behind */}
            <path d="M52 136 C42 114, 48 92, 60 76" stroke="#456556" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M60 76 C50 80, 48 70, 54 62 C59 66, 60 71, 60 76 Z" fill="#EFCFD4" stroke="#792D47" strokeWidth="1" />
            <path d="M204 136 C214 114, 210 96, 198 82" stroke="#456556" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="196" cy="96" r="3.5" fill="#792D47" fillOpacity="0.55" />

            {/* Sealed Envelope resting behind left */}
            <g transform="rotate(-8 92 100)">
              <rect x="44" y="64" width="96" height="68" rx="6" fill="#FFFDF8" stroke="#D9B77E" strokeWidth="1.8" />
              <path d="M46 66 L92 102 L138 66" fill="#F8E2E6" stroke="#D9B77E" strokeWidth="1.5" />
              <circle cx="92" cy="100" r="10" fill="#792D47" stroke="#D9B77E" strokeWidth="1.3" />
              <path d="M92 104 C92 104 87 100.5 87 97 C87 95 88.5 94 90 94 C91 94 91.6 94.6 92 95.2 C92.4 94.6 93 94 94 94 C95.5 94 97 95 97 97 C97 100.5 92 104 92 104 Z" fill="#FFF8F0" />
            </g>

            {/* Tied Cream Gift Box in front right */}
            <rect x="116" y="72" width="84" height="68" rx="5" fill="#FFF8F0" stroke="#D9B77E" strokeWidth="1.8" />
            <rect x="111" y="58" width="94" height="16" rx="4" fill="#F7E4E7" stroke="#D9B77E" strokeWidth="1.8" />
            <rect x="151" y="58" width="14" height="82" fill="#792D47" />
            <rect x="116" y="102" width="84" height="11" fill="#792D47" />
            {/* Bow */}
            <path d="M157 58 C142 38, 124 44, 132 56 C138 62, 150 58, 157 58 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
            <path d="M159 58 C174 38, 192 44, 184 56 C178 62, 166 58, 159 58 Z" fill="#792D47" stroke="#D9B77E" strokeWidth="1.2" />
            <circle cx="158" cy="58" r="5" fill="#5B1E33" stroke="#D9B77E" strokeWidth="1.2" />

            {/* Twinkling brass stars */}
            <path d="M132 22 L134 28 L140 30 L134 32 L132 38 L130 32 L124 30 L130 28 Z" fill="#D9B77E" className="animate-star-glint" />
            <circle cx="78" cy="36" r="2.2" fill="#D9B77E" />
            <circle cx="198" cy="40" r="2" fill="#D9B77E" />
          </svg>

          {/* Romantic Playful Message */}
          <p className="font-letter mx-auto mt-2 max-w-[36ch] text-[1.42rem] leading-relaxed text-vino italic sm:text-[1.6rem]">
            “{getLockedMessageForDay(day)}”
          </p>

          {/* Printed Hanging Gift Tag for Countdown (replaces app-like card) */}
          <div className="relative mt-6 flex flex-col items-center">
            {/* Hanging gold twine */}
            <div className="h-5 w-px bg-dorado-dark/70" aria-hidden="true" />
            <div className="paper-artisan relative w-full max-w-xs rounded-xl border border-dorado/75 px-6 py-4 shadow-[0_12px_24px_-14px_rgba(121,45,71,0.3)]">
              {/* Tag punch hole */}
              <span
                aria-hidden="true"
                className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-dorado-dark bg-crema"
              />
              <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-tinta-suave uppercase">
                {day > MAX_RELEASED_DAY && countdown.reached
                  ? 'Preparando tu sorpresa con cariño'
                  : `Abrir el ${getUnlockDayNumber(day)} de diciembre · 00:00 Colombia`}
              </p>
              <div className="my-2 h-px w-full bg-rosa/75" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-vino tabular-nums sm:text-xl">
                {day > MAX_RELEASED_DAY && countdown.reached
                  ? 'Disponible muy pronto para ti ♡'
                  : `Faltan ${countdown.days}d · ${String(countdown.hours).padStart(2, '0')}h · ${String(countdown.minutes).padStart(2, '0')}m · ${String(countdown.seconds).padStart(2, '0')}s`}
              </p>
            </div>
          </div>
        </div>
      )}
    </EditorialModal>
  )
}
