import { motion, useReducedMotion } from 'framer-motion'
import { Gift, Home, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CALENDAR_DAYS, type CalendarDayMeta } from '../../data/calendarDays'
import {
  countCompletedGifts,
  formatBogotaNow,
  isDayUnlocked,
  isTodayAdventDay,
  TOTAL_DAYS,
} from '../../utils/dateUtils'
import { MosaicTile } from './MosaicTile'
import { FloatingVoucherHearts } from './FloatingVoucherHearts'
import type { FloatingVoucher } from '../../data/floatingVouchers'

interface AdventCalendarProps {
  completedDays: number[]
  prizesCount: number
  collectedVoucherIds: string[]
  muted: boolean
  animationsPaused: boolean
  onToggleMuted: () => void
  onToggleAnimations: () => void
  onResetProgress?: () => void
  onCollectVoucher: (voucher: FloatingVoucher) => void
  onSelectDay: (meta: CalendarDayMeta) => void
  onOpenVault: () => void
  onBackToCover: () => void
}

export function AdventCalendar({
  completedDays,
  prizesCount,
  collectedVoucherIds,
  muted,
  animationsPaused,
  onToggleMuted,
  onToggleAnimations,
  onResetProgress,
  onCollectVoucher,
  onSelectDay,
  onOpenVault,
  onBackToCover,
}: AdventCalendarProps) {
  const [now, setNow] = useState(() => new Date())
  const prefersReduced = useReducedMotion()

  // Keep Bogota clock current every 15s so midnight unlocks appear automatically
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(id)
  }, [])

  const completedGiftCount = countCompletedGifts(completedDays)

  return (
    <motion.section
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative z-10 mx-auto flex min-h-[100dvh] max-w-5xl flex-col items-center px-3 py-4 sm:px-6 sm:py-6"
    >
      {/* Compact Editorial Header Bar (keeps Mosaic as absolute hero) */}
      <header className="mb-4 flex w-full max-w-[720px] flex-col gap-2.5 border-b border-dorado/40 pb-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3 sm:justify-start">
          <button
            type="button"
            onClick={onBackToCover}
            aria-label="Volver a la portada"
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/55 bg-blanco/85 px-3 py-1 text-xs font-medium text-vino transition-colors hover:bg-rosa-suave"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Portada</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display truncate text-lg font-semibold text-vino sm:text-xl">
              Diciembre contigo, Gabi ♡
            </h1>
            <p className="text-[11px] text-tinta-suave">
              <strong className="font-semibold text-vino">
                {completedGiftCount} de {TOTAL_DAYS}
              </strong>{' '}
              regalos descubiertos · {formatBogotaNow(now)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <button
            type="button"
            onClick={onOpenVault}
            className="btn-artisan-wine inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dorado/60 px-3.5 py-1.5 text-xs font-medium text-blanco"
          >
            <Gift className="h-3.5 w-3.5 text-dorado-light" aria-hidden="true" />
            <span>Premios y recuerdos</span>
            {prizesCount > 0 && (
              <span className="rounded-full bg-dorado px-1.5 py-0.2 text-[10px] font-bold text-tinta">
                {prizesCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMuted}
              aria-label={muted ? 'Activar sonidos suaves' : 'Silenciar sonidos'}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/45 bg-blanco/85 px-2.5 py-1 text-[11px] font-medium text-vino transition-colors hover:bg-rosa-suave"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{muted ? 'Silencio' : 'Sonido'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAnimations}
              aria-label={animationsPaused ? 'Reanudar nieve' : 'Pausar nieve'}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-dorado/45 bg-blanco/85 px-2.5 py-1 text-[11px] font-medium text-vino transition-colors hover:bg-rosa-suave"
            >
              {animationsPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{animationsPaused ? 'Animar' : 'Nieve'}</span>
            </button>

            {onResetProgress && (
              <button
                type="button"
                onClick={onResetProgress}
                title="Reiniciar todas las actividades desde cero (solo modo pruebas)"
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-vino/35 bg-rosa-suave/65 px-2.5 py-1 text-[11px] font-semibold text-vino transition-colors hover:bg-rosa-suave"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reiniciar todo</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <p className="font-letter mb-3 max-w-xl px-2 text-center text-base leading-relaxed text-vino italic sm:text-lg">
        “Puede que sea el primer diciembre a tu lado, y con este te prometo que siempre encontraré una
        forma para que cada diciembre sea especial.”
      </p>

      {/* === FLOATING SURPRISE VOUCHER HEARTS === */}
      <FloatingVoucherHearts
        collectedVoucherIds={collectedVoucherIds}
        onCollectVoucher={onCollectVoucher}
      />

      {/* === ADVENT MOSAIC CENTERPIECE (12x12 Gap-Free Square Puzzle) === */}
      <div className="paper-artisan relative w-full max-w-[700px] rounded-2xl border border-dorado/60 p-2 shadow-[0_24px_60px_-24px_rgba(121,45,71,0.34),0_4px_14px_-4px_rgba(121,45,71,0.1)] sm:rounded-3xl sm:p-3.5">
        {/* Delicate outer gallery hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-xl border border-rosa/50 sm:inset-2 sm:rounded-2xl"
        />

        <div
          className="relative z-10 grid aspect-square w-full grid-cols-12 grid-rows-12 gap-[4px] sm:gap-[7px]"
          role="region"
          aria-label="Mosaico de Adviento con 23 sorpresas del 2 al 24 de diciembre"
        >
          {CALENDAR_DAYS.map((meta) => {
            const unlocked = isDayUnlocked(meta.day, now)
            const completed = completedDays.includes(meta.day)
            const isToday = isTodayAdventDay(meta.day, now)
            return (
              <MosaicTile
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
      </div>

      {/* Subtle Storybook Footer Note */}
      <footer className="mt-5 flex max-w-xl flex-col items-center gap-1.5 px-2 pb-12 text-center sm:pb-4">
        <p className="font-letter text-base leading-snug text-vino italic sm:text-lg">
          Cada casilla se desbloquea a medianoche Gabii, y yo sé que aún estarás despierta para
          abrirlas a cada medianoche ♡
        </p>
        <p className="text-[11px] text-tinta-suave">
          © 2026 Todos los derechos reservados · Página hecha por{' '}
          <strong className="font-semibold text-vino">DanielQuiereAGaby S.A.S.</strong> jajaja ♡
        </p>
      </footer>
    </motion.section>
  )
}
