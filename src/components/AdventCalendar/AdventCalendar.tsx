import { motion } from 'framer-motion'
import { Gift, Home, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CALENDAR_DAYS, type CalendarDayMeta } from '../../data/calendarDays'
import { formatBogotaNow, isDayUnlocked, isTodayAdventDay, TOTAL_DAYS } from '../../utils/dateUtils'
import { GiftCard } from '../GiftCard/GiftCard'

interface AdventCalendarProps {
  completedDays: number[]
  prizesCount: number
  muted: boolean
  animationsPaused: boolean
  onToggleMuted: () => void
  onToggleAnimations: () => void
  onSelectDay: (meta: CalendarDayMeta) => void
  onOpenVault: () => void
  onBackToCover: () => void
}

export function AdventCalendar({
  completedDays,
  prizesCount,
  muted,
  animationsPaused,
  onToggleMuted,
  onToggleAnimations,
  onSelectDay,
  onOpenVault,
  onBackToCover,
}: AdventCalendarProps) {
  const [now, setNow] = useState(() => new Date())

  // Keep Bogota clock current every 15s so midnight unlocks appear cleanly
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10"
    >
      {/* Top Toolbar */}
      <header className="paper-card mb-8 flex flex-col gap-4 rounded-3xl border border-dorado/40 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToCover}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rosa bg-blanco px-3 py-1 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Portada</span>
            </button>
            <span className="text-xs text-tinta-suave">
              Colombia: <strong className="font-medium text-vino">{formatBogotaNow(now)}</strong>
            </span>
          </div>
          <h1 className="font-display mt-2 text-2xl font-semibold text-vino sm:text-3xl">
            Diciembre contigo, Gabi ♡
          </h1>
          <p className="mt-0.5 text-sm text-tinta-suave">
            Has descubierto <strong className="text-vino">{completedDays.length}</strong> de{' '}
            {TOTAL_DAYS} regalos. Cada día a medianoche (hora Colombia) se abre uno nuevo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenVault}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-vino px-4 py-2 text-sm font-medium text-blanco shadow-sm transition-colors hover:bg-vino-dark"
          >
            <Gift className="h-4 w-4 text-dorado-light" aria-hidden="true" />
            <span>Mis premios y recuerdos</span>
            {prizesCount > 0 && (
              <span className="rounded-full bg-dorado px-2 py-0.5 text-xs font-bold text-tinta">
                {prizesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMuted}
            aria-label={muted ? 'Activar sonidos suaves' : 'Silenciar sonidos'}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/45 bg-blanco px-3.5 py-2 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{muted ? 'Silencio' : 'Sonido'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAnimations}
            aria-label={animationsPaused ? 'Reanudar nieve y brillos' : 'Pausar nieve y brillos'}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/45 bg-blanco px-3.5 py-2 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave"
          >
            {animationsPaused ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{animationsPaused ? 'Animar' : 'Pausar nieve'}</span>
          </button>
        </div>
      </header>

      {/* Progress bar */}
      <div className="mb-7 rounded-2xl border border-rosa/70 bg-blanco/80 px-5 py-3.5 shadow-xs">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-tinta-suave">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-dorado-dark" aria-hidden="true" />
            Camino a Navidad
          </span>
          <span className="font-semibold text-vino">
            {completedDays.length} / {TOTAL_DAYS} completados
          </span>
        </div>
        <div className="h-2 w-full overflow-clip rounded-full bg-rosa-suave">
          <div
            className="h-full rounded-full bg-gradient-to-r from-vino via-vino-light to-dorado transition-all duration-500"
            style={{ width: `${Math.round((completedDays.length / TOTAL_DAYS) * 100)}%` }}
          />
        </div>
      </div>

      {/* Grid of 22 Gifts */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-5">
        {CALENDAR_DAYS.map((meta) => {
          const unlocked = isDayUnlocked(meta.day, now)
          const completed = completedDays.includes(meta.day)
          const isToday = isTodayAdventDay(meta.day, now)
          return (
            <GiftCard
              key={meta.day}
              meta={meta}
              unlocked={unlocked}
              completed={completed}
              isToday={isToday}
              onSelect={onSelectDay}
            />
          )
        })}
      </div>

      {/* Footer note */}
      <footer className="mt-10 text-center text-xs text-tinta-suave">
        Hecho con muchísimo cariño por Daniel para Gabi · Diciembre 2026 ♡
      </footer>
    </motion.section>
  )
}
