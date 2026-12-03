import { Clock, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getLockedMessageForDay } from '../../data/calendarDays'
import { getCountdownToDay } from '../../utils/dateUtils'
import { Modal } from '../Modal/Modal'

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
    <Modal
      open={day !== null}
      onClose={onClose}
      title={day ? `Regalito del ${day} de diciembre` : ''}
      subtitle="Todavía está cerrado"
    >
      {day !== null && (
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-dorado/50 bg-rosa-suave text-vino shadow-inner">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="font-letter mx-auto max-w-md text-2xl leading-relaxed text-vino italic">
            “{getLockedMessageForDay(day)}”
          </p>

          <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-rosa/70 bg-blanco p-4">
            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-tinta-suave uppercase">
              <Clock className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
              Se desbloquea el {day} de diciembre a las 00:00 (Colombia)
            </p>
            <p className="font-display text-lg font-semibold text-vino tabular-nums">
              Faltan {countdown.days}d {String(countdown.hours).padStart(2, '0')}h{' '}
              {String(countdown.minutes).padStart(2, '0')}m{' '}
              {String(countdown.seconds).padStart(2, '0')}s
            </p>
          </div>
        </div>
      )}
    </Modal>
  )
}
